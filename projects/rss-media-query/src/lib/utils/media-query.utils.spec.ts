import {
  DEFAULT_RSS_MEDIA_QUERY_CONFIG,
  RssMediaFeature,
  RssMediaQuery,
  RssMediaQueryConfig,
  RssMediaQuerySnapshot,
} from '../models';
import { RssMediaQueryUtils } from './media-query.utils';

describe('RssMediaQueryUtils', () => {
  it('should resolve preset breakpoints and apply custom overrides', () => {
    const material = RssMediaQueryUtils.resolveBreakpoints(DEFAULT_RSS_MEDIA_QUERY_CONFIG);
    expect(material[RssMediaQuery.XSmall]).toBe('(max-width: 599.98px)');

    const tailwindConfig: RssMediaQueryConfig = {
      ...DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      preset: 'tailwind',
    };
    const tailwind = RssMediaQueryUtils.resolveBreakpoints(tailwindConfig);
    expect(tailwind[RssMediaQuery.Large]).toBe('(min-width: 1024px) and (max-width: 1279.98px)');

    const bootstrapConfig: RssMediaQueryConfig = {
      ...DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      preset: 'bootstrap',
      breakpoints: {
        [RssMediaQuery.XLarge]: '(min-width: 1400px)',
      },
    };
    const bootstrap = RssMediaQueryUtils.resolveBreakpoints(bootstrapConfig);
    expect(bootstrap[RssMediaQuery.XSmall]).toBe('(max-width: 575.98px)');
    expect(bootstrap[RssMediaQuery.XLarge]).toBe('(min-width: 1400px)');
  });

  it('should identify breakpoints and evaluate atLeast / atMost comparisons', () => {
    expect(RssMediaQueryUtils.isBreakpoint('XSmall')).toBe(true);
    expect(RssMediaQueryUtils.isBreakpoint('mobile')).toBe(false);
    expect(RssMediaQueryUtils.isBreakpoint('toString')).toBe(false);

    expect(RssMediaQueryUtils.isAtLeast(RssMediaQuery.Medium, RssMediaQuery.Small)).toBe(true);
    expect(RssMediaQueryUtils.isAtLeast(RssMediaQuery.Small, RssMediaQuery.Medium)).toBe(false);
    expect(RssMediaQueryUtils.isAtMost(RssMediaQuery.Small, RssMediaQuery.Medium)).toBe(true);
    expect(RssMediaQueryUtils.isAtMost(RssMediaQuery.Large, RssMediaQuery.Medium)).toBe(false);
  });

  it('should resolve breakpoints, device groups, range shortcuts, features, and raw CSS queries', () => {
    const bp = RssMediaQueryUtils.resolveBreakpoints(DEFAULT_RSS_MEDIA_QUERY_CONFIG);

    expect(
      RssMediaQueryUtils.resolveCssQuery(RssMediaQuery.Small, bp, DEFAULT_RSS_MEDIA_QUERY_CONFIG),
    ).toBe(bp[RssMediaQuery.Small]);

    expect(
      RssMediaQueryUtils.resolveCssQuery(RssMediaFeature.Mobile, bp, DEFAULT_RSS_MEDIA_QUERY_CONFIG),
    ).toBe(`${bp[RssMediaQuery.XSmall]}, ${bp[RssMediaQuery.Small]}`);

    expect(
      RssMediaQueryUtils.resolveCssQuery(RssMediaFeature.Tablet, bp, DEFAULT_RSS_MEDIA_QUERY_CONFIG),
    ).toBe(bp[RssMediaQuery.Medium]);

    expect(
      RssMediaQueryUtils.resolveCssQuery(
        RssMediaFeature.Desktop,
        bp,
        DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      ),
    ).toBe(`${bp[RssMediaQuery.Large]}, ${bp[RssMediaQuery.XLarge]}`);

    expect(
      RssMediaQueryUtils.resolveCssQuery(RssMediaFeature.LgUp, bp, DEFAULT_RSS_MEDIA_QUERY_CONFIG),
    ).toBe(`${bp[RssMediaQuery.Large]}, ${bp[RssMediaQuery.XLarge]}`);

    expect(
      RssMediaQueryUtils.resolveCssQuery(RssMediaFeature.SmDown, bp, DEFAULT_RSS_MEDIA_QUERY_CONFIG),
    ).toBe(`${bp[RssMediaQuery.XSmall]}, ${bp[RssMediaQuery.Small]}`);

    expect(
      RssMediaQueryUtils.resolveCssQuery(RssMediaFeature.Touch, bp, DEFAULT_RSS_MEDIA_QUERY_CONFIG),
    ).toBe('(pointer: coarse), (any-pointer: coarse)');

    expect(
      RssMediaQueryUtils.resolveCssQuery(
        '  (min-width: 700px)  ',
        bp,
        DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      ),
    ).toBe('(min-width: 700px)');

    expect(
      RssMediaQueryUtils.resolveInputQueries(
        [RssMediaQuery.XSmall, RssMediaQuery.XSmall, '   ', '(hover: none)'],
        bp,
        DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      ),
    ).toEqual([bp[RssMediaQuery.XSmall], '(hover: none)']);
  });

  it('should register and remove media query listeners via modern and legacy APIs', () => {
    const addEventListener = vi.fn();
    const removeEventListener = vi.fn();
    const modernMql = {
      matches: false,
      media: '(min-width: 600px)',
      onchange: null,
      addEventListener,
      removeEventListener,
      dispatchEvent: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as unknown as MediaQueryList;

    const cb = vi.fn();
    const modernCleanup = RssMediaQueryUtils.addMediaListener(modernMql, cb);
    expect(addEventListener).toHaveBeenCalledWith('change', cb);
    modernCleanup();
    expect(removeEventListener).toHaveBeenCalledWith('change', cb);

    const addListener = vi.fn();
    const removeListener = vi.fn();
    const legacyMql = {
      matches: false,
      media: '(min-width: 600px)',
      addListener,
      removeListener,
    } as unknown as MediaQueryList;

    const legacyCleanup = RssMediaQueryUtils.addMediaListener(legacyMql, cb);
    expect(addListener).toHaveBeenCalledWith(cb);
    legacyCleanup();
    expect(removeListener).toHaveBeenCalledWith(cb);

    const noopCleanup = RssMediaQueryUtils.addMediaListener(
      { matches: false, media: '' } as unknown as MediaQueryList,
      cb,
    );
    expect(() => {
      noopCleanup();
    }).not.toThrow();
  });

  it('should format and collect CSS classes with and without classPrefix', () => {
    expect(RssMediaQueryUtils.formatClassName('xsmall', '')).toBe('xsmall');
    expect(RssMediaQueryUtils.formatClassName('small', 'mq-')).toBe('mq-small');

    const snapshot: RssMediaQuerySnapshot = {
      breakpoint: RssMediaQuery.XSmall,
      isMobile: true,
      isTablet: false,
      isDesktop: false,
      isTouch: true,
      orientation: 'portrait',
    };

    expect(
      RssMediaQueryUtils.collectClasses(snapshot, DEFAULT_RSS_MEDIA_QUERY_CONFIG, true),
    ).toEqual(['xsmall', 'mobile', 'touch', 'portrait']);

    const prefixedConfig: RssMediaQueryConfig = {
      ...DEFAULT_RSS_MEDIA_QUERY_CONFIG,
      classPrefix: 'mq-',
    };
    expect(RssMediaQueryUtils.collectClasses(snapshot, prefixedConfig, true)).toEqual([
      'mq-xsmall',
      'mq-mobile',
      'mq-touch',
      'mq-portrait',
    ]);
    expect(RssMediaQueryUtils.collectClasses(snapshot, prefixedConfig, false)).toEqual([
      'mq-xsmall',
    ]);
  });
});
