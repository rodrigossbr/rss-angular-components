import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, take, toArray } from 'rxjs';
import {
  DEFAULT_RSS_MEDIA_QUERY_CONFIG,
  RssMediaBreakpointPreset,
  RssMediaFeature,
  RssMediaQuery,
} from '../../models';
import { provideRssMediaQuery } from '../../providers/provide-rss-media-query';
import { RssMediaQueryUtils } from '../../utils/media-query.utils';
import { RssMediaQueryService } from './rss-media-query.service';

class MediaQueryMockController {
  private readonly states = new Map<string, boolean>();
  private readonly listeners = new Map<string, Set<(event: MediaQueryListEvent) => void>>();

  public install(): void {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string): MediaQueryList => {
        const states = this.states;
        const listeners = this.listeners;
        return {
          get matches(): boolean {
            return states.get(query) ?? false;
          },
          media: query,
          onchange: null,
          addEventListener: (_type: string, cb: EventListenerOrEventListenerObject): void => {
            const set = listeners.get(query) ?? new Set();
            set.add(cb as (event: MediaQueryListEvent) => void);
            listeners.set(query, set);
          },
          removeEventListener: (_type: string, cb: EventListenerOrEventListenerObject): void => {
            listeners.get(query)?.delete(cb as (event: MediaQueryListEvent) => void);
          },
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          addListener: vi.fn(),
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        };
      },
    });
  }

  public setMatch(query: string, matches: boolean): void {
    this.states.set(query, matches);
    const event = { matches, media: query } as MediaQueryListEvent;
    this.listeners.get(query)?.forEach((cb) => {
      cb(event);
    });
  }

  public setBreakpoint(
    bp: RssMediaQuery,
    preset: RssMediaBreakpointPreset = 'material',
  ): void {
    const map = RssMediaQueryUtils.resolveBreakpoints({
      ...DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      preset,
    });
    for (const candidate of RssMediaQueryUtils.BREAKPOINT_ORDER) {
      this.setMatch(map[candidate], candidate === bp);
    }
  }
}

describe('RssMediaQueryService', () => {
  let mock: MediaQueryMockController;

  beforeEach(() => {
    mock = new MediaQueryMockController();
    mock.install();
    mock.setBreakpoint(RssMediaQuery.Large);
    document.body.className = '';
  });

  afterEach(() => {
    document.body.className = '';
    vi.restoreAllMocks();
  });

  it('should expose core signals and unified matches() for breakpoints, devices, input, orientation, and preferences', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(RssMediaQueryService);

    expect(service.current()).toBe(RssMediaQuery.Large);
    expect(service.matches(RssMediaQuery.Large)()).toBe(true);
    expect(service.matches(RssMediaFeature.Desktop)()).toBe(true);
    expect(service.matches(RssMediaFeature.Mobile)()).toBe(false);
    expect(service.matches(RssMediaFeature.Tablet)()).toBe(false);
    expect(service.snapshot().orientation).toBe('landscape');
    expect(service.getClassName()).toBe('large');
    expect(service.getConfig().preset).toBe('material');

    const prefersDark = service.matches(RssMediaFeature.PrefersDark);
    const reducedMotion = service.matches(RssMediaFeature.ReducedMotion);
    mock.setBreakpoint(RssMediaQuery.XSmall);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Touch], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Portrait], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.PrefersDark], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.ReducedMotion], true);

    expect(service.current()).toBe(RssMediaQuery.XSmall);
    expect(service.matches(RssMediaQuery.XSmall)()).toBe(true);
    expect(service.matches(RssMediaFeature.Mobile)()).toBe(true);
    expect(service.matches(RssMediaFeature.Desktop)()).toBe(false);
    expect(service.matches(RssMediaFeature.Touch)()).toBe(true);
    expect(service.matches(RssMediaFeature.Portrait)()).toBe(true);
    expect(service.snapshot()).toEqual({
      breakpoint: RssMediaQuery.XSmall,
      isMobile: true,
      isTablet: false,
      isDesktop: false,
      isTouch: true,
      orientation: 'portrait',
    });
    expect(prefersDark()).toBe(true);
    expect(reducedMotion()).toBe(true);
    expect(service.isAtMost(RssMediaQuery.Small)()).toBe(true);
    expect(service.isAtLeast(RssMediaQuery.Medium)()).toBe(false);
  });

  it('should support matches(), observe(), getMediaQuery(), and isOnMediaQuery()', async () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(RssMediaQueryService);

    const emptyMatch = service.matches('   ');
    expect(emptyMatch()).toBe(false);
    expect(await firstValueFrom(service.observe('   '))).toBe(false);

    const rawQuery = '(min-width: 777px)';
    const rawMatch = service.matches(rawQuery);
    expect(rawMatch()).toBe(false);
    mock.setMatch(rawQuery, true);
    expect(rawMatch()).toBe(true);

    const multiMatch = service.matches([RssMediaQuery.XSmall, RssMediaQuery.Small]);
    expect(multiMatch()).toBe(false);
    mock.setBreakpoint(RssMediaQuery.Small);
    TestBed.tick();
    expect(multiMatch()).toBe(true);

    const onSmallOrMedium$ = service.isOnMediaQuery([RssMediaQuery.Small, RssMediaQuery.Medium]);
    expect(await firstValueFrom(onSmallOrMedium$)).toBe(true);
    expect(await firstValueFrom(service.isOnMediaQuery(RssMediaQuery.Small))).toBe(true);
    expect(await firstValueFrom(service.isOnMediaQuery(RssMediaQuery.XLarge))).toBe(false);

    const observed$ = service.observe([RssMediaQuery.XSmall, RssMediaQuery.Small]).pipe(take(1));
    expect(await firstValueFrom(observed$)).toBe(true);

    const historyPromise = firstValueFrom(service.getMediaQuery().pipe(take(2), toArray()));
    mock.setBreakpoint(RssMediaQuery.Medium);
    TestBed.tick();
    expect(await historyPromise).toEqual([RssMediaQuery.Small, RssMediaQuery.Medium]);
  });

  it('should monitor document.body and custom targets and clean up classes', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRssMediaQuery({
          preset: 'tailwind',
          autoStartBodyMonitoring: true,
        }),
      ],
    });

    const service = TestBed.inject(RssMediaQueryService);
    expect(service.monitoring()).toBe(true);
    expect(document.body.classList.contains('large')).toBe(true);
    expect(document.body.classList.contains('desktop')).toBe(true);
    expect(document.body.classList.contains('landscape')).toBe(true);

    const customEl = document.createElement('div');
    mock.setBreakpoint(RssMediaQuery.Medium, 'tailwind');
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Touch], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Portrait], true);
    service.startMonitoring(customEl);
    TestBed.tick();

    expect(document.body.classList.contains('large')).toBe(false);
    expect(customEl.classList.contains('medium')).toBe(true);
    expect(customEl.classList.contains('tablet')).toBe(true);
    expect(customEl.classList.contains('touch')).toBe(true);
    expect(customEl.classList.contains('portrait')).toBe(true);

    mock.setBreakpoint(RssMediaQuery.XSmall, 'tailwind');
    TestBed.tick();
    expect(customEl.classList.contains('medium')).toBe(false);
    expect(customEl.classList.contains('xsmall')).toBe(true);
    expect(customEl.classList.contains('mobile')).toBe(true);

    service.stopMonitoring();
    expect(service.monitoring()).toBe(false);
    expect(customEl.classList.contains('xsmall')).toBe(false);
    expect(customEl.classList.contains('mobile')).toBe(false);
  });

  it('should support optional classPrefix to avoid CSS collisions (e.g. Bootstrap)', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRssMediaQuery({
          classPrefix: 'mq-',
          autoStartBodyMonitoring: true,
        }),
      ],
    });

    const service = TestBed.inject(RssMediaQueryService);
    expect(service.getClassName()).toBe('mq-large');
    expect(document.body.classList.contains('mq-large')).toBe(true);
    expect(document.body.classList.contains('mq-desktop')).toBe(true);
    expect(document.body.classList.contains('mq-landscape')).toBe(true);
  });

  it('should operate safely on SSR without window.matchMedia', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        provideRssMediaQuery({ ssrFallbackBreakpoint: RssMediaQuery.Medium }),
      ],
    });

    const service = TestBed.inject(RssMediaQueryService);
    expect(service.current()).toBe(RssMediaQuery.Medium);
    expect(service.snapshot()).toEqual({
      breakpoint: RssMediaQuery.Medium,
      isMobile: false,
      isTablet: true,
      isDesktop: false,
      isTouch: false,
      orientation: 'landscape',
    });
    expect(service.matches('(min-width: 500px)')()).toBe(false);
  });
});
