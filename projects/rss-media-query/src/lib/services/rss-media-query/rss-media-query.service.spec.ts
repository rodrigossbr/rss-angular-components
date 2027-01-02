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

  it('should expose reactive signals for breakpoints, device groups, input, orientation, and preferences', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(RssMediaQueryService);

    expect(service.current()).toBe(RssMediaQuery.Large);
    expect(service.isLarge()).toBe(true);
    expect(service.isDesktop()).toBe(true);
    expect(service.isMobile()).toBe(false);
    expect(service.isTablet()).toBe(false);
    expect(service.isLandscape()).toBe(true);
    expect(service.orientation()).toBe('landscape');
    expect(service.getClassName()).toBe('rss-mq-lg');
    expect(service.getConfig().preset).toBe('material');

    mock.setBreakpoint(RssMediaQuery.XSmall);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Touch], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Portrait], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.PrefersDark], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.ReducedMotion], true);

    expect(service.current()).toBe(RssMediaQuery.XSmall);
    expect(service.isXSmall()).toBe(true);
    expect(service.isMobile()).toBe(true);
    expect(service.isDesktop()).toBe(false);
    expect(service.isTouch()).toBe(true);
    expect(service.isPortrait()).toBe(true);
    expect(service.orientation()).toBe('portrait');
    expect(service.prefersDark()).toBe(true);
    expect(service.prefersReducedMotion()).toBe(true);
    expect(service.snapshot().breakpoint).toBe(RssMediaQuery.XSmall);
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
    expect(document.body.classList.contains('rss-mq-lg')).toBe(true);
    expect(document.body.classList.contains('rss-mq-desktop')).toBe(true);
    expect(document.body.classList.contains('rss-mq-landscape')).toBe(true);

    const customEl = document.createElement('div');
    mock.setBreakpoint(RssMediaQuery.Medium, 'tailwind');
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Touch], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Portrait], true);
    service.startMonitoring(customEl);
    TestBed.tick();

    expect(document.body.classList.contains('rss-mq-lg')).toBe(false);
    expect(customEl.classList.contains('rss-mq-md')).toBe(true);
    expect(customEl.classList.contains('rss-mq-tablet')).toBe(true);
    expect(customEl.classList.contains('rss-mq-touch')).toBe(true);
    expect(customEl.classList.contains('rss-mq-portrait')).toBe(true);

    mock.setBreakpoint(RssMediaQuery.XSmall, 'tailwind');
    TestBed.tick();
    expect(customEl.classList.contains('rss-mq-md')).toBe(false);
    expect(customEl.classList.contains('rss-mq-xs')).toBe(true);
    expect(customEl.classList.contains('rss-mq-mobile')).toBe(true);

    service.stopMonitoring();
    expect(service.monitoring()).toBe(false);
    expect(customEl.classList.contains('rss-mq-xs')).toBe(false);
    expect(customEl.classList.contains('rss-mq-mobile')).toBe(false);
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
    expect(service.isTablet()).toBe(true);
    expect(service.isTouch()).toBe(false);
    expect(service.isLandscape()).toBe(true);
    expect(service.matches('(min-width: 500px)')()).toBe(false);
  });
});
