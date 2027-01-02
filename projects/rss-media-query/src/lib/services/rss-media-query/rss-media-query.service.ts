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
  RssMediaOrientation,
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
 * Provides Signals, RxJS observables, device/input/orientation/preference helpers, and optional body class monitoring.
 */
@Injectable({
  providedIn: 'root',
})
export class RssMediaQueryService implements OnDestroy {
  public readonly current: Signal<RssMediaQuery>;
  public readonly isXSmall: Signal<boolean>;
  public readonly isSmall: Signal<boolean>;
  public readonly isMedium: Signal<boolean>;
  public readonly isLarge: Signal<boolean>;
  public readonly isXLarge: Signal<boolean>;
  public readonly isMobile: Signal<boolean>;
  public readonly isTablet: Signal<boolean>;
  public readonly isDesktop: Signal<boolean>;
  public readonly isTouch: Signal<boolean>;
  public readonly isFinePointer: Signal<boolean>;
  public readonly canHover: Signal<boolean>;
  public readonly isRetina: Signal<boolean>;
  public readonly orientation: Signal<RssMediaOrientation>;
  public readonly isPortrait: Signal<boolean>;
  public readonly isLandscape: Signal<boolean>;
  public readonly prefersDark: Signal<boolean>;
  public readonly prefersLight: Signal<boolean>;
  public readonly prefersReducedMotion: Signal<boolean>;
  public readonly prefersHighContrast: Signal<boolean>;
  public readonly isPrint: Signal<boolean>;
  public readonly snapshot: Signal<RssMediaQuerySnapshot>;
  public readonly monitoring: Signal<boolean>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT, { optional: true });
  private readonly userConfig = inject(RSS_MEDIA_QUERY_CONFIG, { optional: true });

  private readonly config: RssMediaQueryConfig;
  private readonly breakpoints: RssMediaBreakpointsMap;
  private readonly entries = new Map<string, QueryEntry>();
  private readonly currentSubject: BehaviorSubject<RssMediaQuery>;
  private readonly monitoringState = signal<boolean>(false);
  private readonly monitorTargetState = signal<HTMLElement | null>(null);
  private lastMonitorTarget: HTMLElement | null = null;
  private appliedClasses: string[] = [];

  public constructor() {
    this.config = {
      ...DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      ...this.userConfig,
      classMap: {
        ...DEFAULT_RSS_MEDIA_QUERY_CONFIG.classMap,
        ...this.userConfig?.classMap,
      },
    };
    this.breakpoints = RssMediaQueryUtils.resolveBreakpoints(this.config);

    const bpSignals = RssMediaQueryUtils.BREAKPOINT_ORDER.map((bp) => ({
      bp,
      sig: this.getOrCreateEntry(this.breakpoints[bp], bp === this.config.ssrFallbackBreakpoint)
        .signal,
    }));

    this.current = computed<RssMediaQuery>(() => {
      for (const item of bpSignals) {
        if (item.sig()) {
          return item.bp;
        }
      }
      return this.config.ssrFallbackBreakpoint;
    });

    this.currentSubject = new BehaviorSubject<RssMediaQuery>(this.current());

    this.isXSmall = computed<boolean>(() => this.current() === RssMediaQuery.XSmall);
    this.isSmall = computed<boolean>(() => this.current() === RssMediaQuery.Small);
    this.isMedium = computed<boolean>(() => this.current() === RssMediaQuery.Medium);
    this.isLarge = computed<boolean>(() => this.current() === RssMediaQuery.Large);
    this.isXLarge = computed<boolean>(() => this.current() === RssMediaQuery.XLarge);

    this.isMobile = computed<boolean>(() => this.config.mobileBreakpoints.includes(this.current()));
    this.isTablet = computed<boolean>(() => this.config.tabletBreakpoints.includes(this.current()));
    this.isDesktop = computed<boolean>(() =>
      this.config.desktopBreakpoints.includes(this.current()),
    );

    this.isTouch = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Touch],
      false,
    ).signal.asReadonly();
    this.isFinePointer = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.FinePointer],
      true,
    ).signal.asReadonly();
    this.canHover = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.CanHover],
      true,
    ).signal.asReadonly();
    this.isRetina = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Retina],
      false,
    ).signal.asReadonly();

    this.isPortrait = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Portrait],
      false,
    ).signal.asReadonly();
    this.isLandscape = computed<boolean>(() => !this.isPortrait());
    this.orientation = computed<RssMediaOrientation>(() =>
      this.isPortrait() ? 'portrait' : 'landscape',
    );

    this.prefersDark = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.PrefersDark],
      false,
    ).signal.asReadonly();
    this.prefersLight = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.PrefersLight],
      true,
    ).signal.asReadonly();
    this.prefersReducedMotion = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.ReducedMotion],
      false,
    ).signal.asReadonly();
    this.prefersHighContrast = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.HighContrast],
      false,
    ).signal.asReadonly();
    this.isPrint = this.getOrCreateEntry(
      RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Print],
      false,
    ).signal.asReadonly();

    this.monitoring = this.monitoringState.asReadonly();

    this.snapshot = computed<RssMediaQuerySnapshot>(() => ({
      breakpoint: this.current(),
      isXSmall: this.isXSmall(),
      isSmall: this.isSmall(),
      isMedium: this.isMedium(),
      isLarge: this.isLarge(),
      isXLarge: this.isXLarge(),
      isMobile: this.isMobile(),
      isTablet: this.isTablet(),
      isDesktop: this.isDesktop(),
      isTouch: this.isTouch(),
      isFinePointer: this.isFinePointer(),
      canHover: this.canHover(),
      isRetina: this.isRetina(),
      orientation: this.orientation(),
      isPortrait: this.isPortrait(),
      isLandscape: this.isLandscape(),
      prefersDark: this.prefersDark(),
      prefersLight: this.prefersLight(),
      prefersReducedMotion: this.prefersReducedMotion(),
      prefersHighContrast: this.prefersHighContrast(),
      isPrint: this.isPrint(),
    }));

    effect(() => {
      const active = this.current();
      if (this.currentSubject.value !== active) {
        this.currentSubject.next(active);
      }
    });

    effect(() => {
      const snap = this.snapshot();
      const target = this.monitorTargetState();
      this.syncTargetClasses(target, snap);
    });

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
    return this.config.classMap[target];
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

  private syncTargetClasses(target: HTMLElement | null, snapshot: RssMediaQuerySnapshot): void {
    if (this.lastMonitorTarget) {
      this.clearAppliedClasses(this.lastMonitorTarget);
    }
    this.lastMonitorTarget = target;
    if (!target) {
      return;
    }
    const next = this.collectClasses(snapshot, this.config.applyStateClasses);
    for (const cls of next) {
      target.classList.add(cls);
    }
    this.appliedClasses = next;
  }

  private collectClasses(snapshot: RssMediaQuerySnapshot, includeState: boolean): string[] {
    const classes: string[] = [this.config.classMap[snapshot.breakpoint]];
    if (includeState) {
      if (snapshot.isMobile) {
        classes.push(RssMediaQueryUtils.STATE_CLASSES.mobile);
      }
      if (snapshot.isTablet) {
        classes.push(RssMediaQueryUtils.STATE_CLASSES.tablet);
      }
      if (snapshot.isDesktop) {
        classes.push(RssMediaQueryUtils.STATE_CLASSES.desktop);
      }
      if (snapshot.isTouch) {
        classes.push(RssMediaQueryUtils.STATE_CLASSES.touch);
      }
      classes.push(
        snapshot.isPortrait
          ? RssMediaQueryUtils.STATE_CLASSES.portrait
          : RssMediaQueryUtils.STATE_CLASSES.landscape,
      );
    }
    return classes;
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
      const fallbackSignal = signal<boolean>(ssrDefault);
      const fallbackEntry: QueryEntry = {
        signal: fallbackSignal,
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
