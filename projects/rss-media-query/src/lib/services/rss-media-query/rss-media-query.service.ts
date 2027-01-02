import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  effect,
  inject,
  Injectable,
  OnDestroy,
  PLATFORM_ID,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { BehaviorSubject, combineLatest, distinctUntilChanged, map, Observable } from 'rxjs';
import {
  DEFAULT_RSS_MEDIA_QUERY_CONFIG,
  RSS_MEDIA_QUERY_CONFIG,
  RssMediaBreakpointsMap,
  RssMediaFeature,
  RssMediaQuery,
  RssMediaQueryConfig,
  RssMediaQueryInput,
  RssMediaQuerySnapshot,
} from '../../models';
import { RssMediaQueryUtils } from '../../utils/media-query.utils';

interface QueryEntry {
  readonly signal: WritableSignal<boolean>;
  readonly subject: BehaviorSubject<boolean>;
  readonly cleanup: () => void;
}

/**
 * Zero-dependency, SSR-safe reactive media query & breakpoint service powered by native `window.matchMedia()`.
 * Exposes minimal core Signals (`current`, `monitoring`, `snapshot`), a unified `matches()` / `observe()` API
 * for every breakpoint, `RssMediaFeature`, or custom CSS query, and optional body class monitoring.
 */
@Injectable({
  providedIn: 'root',
})
export class RssMediaQueryService implements OnDestroy {
  public readonly current: Signal<RssMediaQuery> = computed<RssMediaQuery>(() =>
    this.resolveCurrentBreakpoint(),
  );
  public readonly monitoring: Signal<boolean> = computed<boolean>(() => this.monitoringState());
  public readonly snapshot: Signal<RssMediaQuerySnapshot> = computed<RssMediaQuerySnapshot>(() =>
    this.buildSnapshot(),
  );

  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT, { optional: true });
  private readonly userConfig = inject(RSS_MEDIA_QUERY_CONFIG, { optional: true });

  private readonly config: RssMediaQueryConfig = this.buildConfig();
  private readonly breakpoints: RssMediaBreakpointsMap = RssMediaQueryUtils.resolveBreakpoints(
    this.config,
  );
  private readonly entries = new Map<string, QueryEntry>();
  private readonly currentSubject = new BehaviorSubject<RssMediaQuery>(
    this.config.ssrFallbackBreakpoint,
  );
  private readonly monitoringState = signal<boolean>(false);
  private readonly monitorTargetState = signal<HTMLElement | null>(null);
  private lastMonitorTarget: HTMLElement | null = null;
  private appliedClasses: string[] = [];

  public constructor() {
    this.registerEffects();
    if (this.config.autoStartBodyMonitoring) {
      this.startMonitoring();
    }
  }

  public ngOnDestroy(): void {
    this.stopMonitoring();
    for (const entry of this.entries.values()) {
      entry.cleanup();
      entry.subject.complete();
    }
    this.entries.clear();
    this.currentSubject.complete();
  }

  /**
   * Returns a reactive `Signal<boolean>` for any breakpoint, `RssMediaFeature`, array (OR), or raw CSS media query.
   */
  public matches(query: RssMediaQueryInput): Signal<boolean> {
    const cssQueries = RssMediaQueryUtils.resolveInputQueries(
      query,
      this.breakpoints,
      this.config,
    );
    if (cssQueries.length === 0) {
      return computed<boolean>(() => false);
    }
    const entries = cssQueries.map((q) => this.getOrCreateEntry(q, false));
    if (entries.length === 1) {
      return entries[0].signal.asReadonly();
    }
    return computed<boolean>(() => entries.some((entry) => entry.signal()));
  }

  /**
   * Returns a reactive `Signal<boolean>` that is `true` when the active breakpoint is at least `breakpoint`.
   */
  public isAtLeast(breakpoint: RssMediaQuery): Signal<boolean> {
    return computed<boolean>(() => RssMediaQueryUtils.isAtLeast(this.current(), breakpoint));
  }

  /**
   * Returns a reactive `Signal<boolean>` that is `true` when the active breakpoint is at most `breakpoint`.
   */
  public isAtMost(breakpoint: RssMediaQuery): Signal<boolean> {
    return computed<boolean>(() => RssMediaQueryUtils.isAtMost(this.current(), breakpoint));
  }

  /**
   * Returns an RxJS `Observable<boolean>` for any breakpoint, `RssMediaFeature`, array (OR), or raw CSS media query.
   */
  public observe(query: RssMediaQueryInput): Observable<boolean> {
    const cssQueries = RssMediaQueryUtils.resolveInputQueries(
      query,
      this.breakpoints,
      this.config,
    );
    if (cssQueries.length === 0) {
      return new BehaviorSubject<boolean>(false).asObservable();
    }
    const subjects = cssQueries.map((q) => this.getOrCreateEntry(q, false).subject);
    return combineLatest(subjects).pipe(
      map((values) => values.some(Boolean)),
      distinctUntilChanged(),
    );
  }

  /**
   * Returns an RxJS `Observable<RssMediaQuery>` emitting the active breakpoint whenever it changes.
   */
  public getMediaQuery(): Observable<RssMediaQuery> {
    this.syncCurrentSubject();
    return this.currentSubject.asObservable().pipe(distinctUntilChanged());
  }

  /**
   * Returns an RxJS `Observable<boolean>` matching a single breakpoint or list of breakpoints.
   */
  public isOnMediaQuery(types: RssMediaQuery | readonly RssMediaQuery[]): Observable<boolean> {
    return this.getMediaQuery().pipe(
      map((value) => (Array.isArray(types) ? types.includes(value) : value === types)),
      distinctUntilChanged(),
    );
  }

  /**
   * Returns the CSS class mapped to `breakpoint` (or the active breakpoint when omitted).
   */
  public getClassName(breakpoint?: RssMediaQuery): string {
    const target = breakpoint ?? this.current();
    return RssMediaQueryUtils.formatClassName(this.config.classMap[target], this.config.classPrefix);
  }

  /**
   * Returns the resolved immutable configuration used by this service instance.
   */
  public getConfig(): Readonly<RssMediaQueryConfig> {
    return this.config;
  }

  /**
   * Starts syncing the active breakpoint CSS class (and optional state classes) on `target` (defaults to `document.body`).
   * Safe to call multiple times or outside an injection context: previous monitoring is cleanly replaced.
   */
  public startMonitoring(target?: HTMLElement): void {
    const resolvedTarget = target ?? this.document?.body ?? null;
    if (!resolvedTarget) {
      return;
    }

    this.monitorTargetState.set(resolvedTarget);
    this.monitoringState.set(true);
    this.syncTargetClasses(resolvedTarget, this.snapshot());
  }

  /**
   * Stops body/target monitoring and removes all classes applied by `startMonitoring()`.
   */
  public stopMonitoring(): void {
    this.monitorTargetState.set(null);
    this.syncTargetClasses(null, this.snapshot());
    this.monitoringState.set(false);
  }

  private buildConfig(): RssMediaQueryConfig {
    return {
      ...DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      ...this.userConfig,
      classMap: {
        ...DEFAULT_RSS_MEDIA_QUERY_CONFIG.classMap,
        ...this.userConfig?.classMap,
      },
    };
  }

  private registerEffects(): void {
    effect(() => {
      this.syncCurrentSubject();
    });

    effect(() => {
      const snap = this.snapshot();
      const target = this.monitorTargetState();
      this.syncTargetClasses(target, snap);
    });
  }

  private resolveCurrentBreakpoint(): RssMediaQuery {
    for (const bp of RssMediaQueryUtils.BREAKPOINT_ORDER) {
      const entry = this.getOrCreateEntry(
        this.breakpoints[bp],
        bp === this.config.ssrFallbackBreakpoint,
      );
      if (entry.signal()) {
        return bp;
      }
    }
    return this.config.ssrFallbackBreakpoint;
  }

  private buildSnapshot(): RssMediaQuerySnapshot {
    const breakpoint = this.current();
    const isTouch = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Touch],
      false,
    ).signal();
    const isPortrait = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Portrait],
      false,
    ).signal();

    return {
      breakpoint,
      isMobile: this.config.mobileBreakpoints.includes(breakpoint),
      isTablet: this.config.tabletBreakpoints.includes(breakpoint),
      isDesktop: this.config.desktopBreakpoints.includes(breakpoint),
      isTouch,
      orientation: isPortrait ? 'portrait' : 'landscape',
    };
  }

  private syncCurrentSubject(): void {
    const active = this.current();
    if (this.currentSubject.value !== active) {
      this.currentSubject.next(active);
    }
  }

  private syncTargetClasses(target: HTMLElement | null, snapshot: RssMediaQuerySnapshot): void {
    if (this.lastMonitorTarget) {
      this.clearAppliedClasses(this.lastMonitorTarget);
    }
    this.lastMonitorTarget = target;
    if (!target) {
      return;
    }
    const next = RssMediaQueryUtils.collectClasses(
      snapshot,
      this.config,
      this.config.applyStateClasses,
    );
    for (const cls of next) {
      target.classList.add(cls);
    }
    this.appliedClasses = next;
  }

  private clearAppliedClasses(target: HTMLElement): void {
    for (const cls of this.appliedClasses) {
      target.classList.remove(cls);
    }
    this.appliedClasses = [];
  }

  private getOrCreateEntry(cssQuery: string, ssrDefault: boolean): QueryEntry {
    const existing = this.entries.get(cssQuery);
    if (existing) {
      return existing;
    }

    if (!this.canUseMatchMedia()) {
      const fallbackEntry: QueryEntry = {
        signal: signal<boolean>(ssrDefault),
        subject: new BehaviorSubject<boolean>(ssrDefault),
        cleanup: () => undefined,
      };
      this.entries.set(cssQuery, fallbackEntry);
      return fallbackEntry;
    }

    const mql = window.matchMedia(cssQuery);
    const state = signal<boolean>(mql.matches);
    const subject = new BehaviorSubject<boolean>(mql.matches);
    const cleanup = RssMediaQueryUtils.addMediaListener(mql, (event) => {
      state.set(event.matches);
      if (subject.value !== event.matches) {
        subject.next(event.matches);
      }
    });

    const entry: QueryEntry = {
      signal: state,
      subject,
      cleanup,
    };
    this.entries.set(cssQuery, entry);
    return entry;
  }

  private canUseMatchMedia(): boolean {
    return (
      isPlatformBrowser(this.platformId) &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    );
  }
}
