import {
  RssMediaBreakpointPreset,
  RssMediaBreakpointsMap,
  RssMediaFeature,
  RssMediaQuery,
  RssMediaQueryConfig,
  RssMediaQueryInput,
  RssMediaQuerySnapshot,
} from '../models';

/**
 * Pure static utilities for resolving breakpoint presets, CSS media queries, ranges, and legacy listeners.
 */
export class RssMediaQueryUtils {
  public static readonly BREAKPOINT_ORDER: readonly RssMediaQuery[] = [
    RssMediaQuery.XSmall,
    RssMediaQuery.Small,
    RssMediaQuery.Medium,
    RssMediaQuery.Large,
    RssMediaQuery.XLarge,
  ];

  public static readonly PRESET_BREAKPOINTS: Readonly<
    Record<RssMediaBreakpointPreset, RssMediaBreakpointsMap>
  > = {
    material: {
      [RssMediaQuery.XSmall]: '(max-width: 599.98px)',
      [RssMediaQuery.Small]: '(min-width: 600px) and (max-width: 959.98px)',
      [RssMediaQuery.Medium]: '(min-width: 960px) and (max-width: 1279.98px)',
      [RssMediaQuery.Large]: '(min-width: 1280px) and (max-width: 1919.98px)',
      [RssMediaQuery.XLarge]: '(min-width: 1920px)',
    },
    tailwind: {
      [RssMediaQuery.XSmall]: '(max-width: 639.98px)',
      [RssMediaQuery.Small]: '(min-width: 640px) and (max-width: 767.98px)',
      [RssMediaQuery.Medium]: '(min-width: 768px) and (max-width: 1023.98px)',
      [RssMediaQuery.Large]: '(min-width: 1024px) and (max-width: 1279.98px)',
      [RssMediaQuery.XLarge]: '(min-width: 1280px)',
    },
    bootstrap: {
      [RssMediaQuery.XSmall]: '(max-width: 575.98px)',
      [RssMediaQuery.Small]: '(min-width: 576px) and (max-width: 767.98px)',
      [RssMediaQuery.Medium]: '(min-width: 768px) and (max-width: 991.98px)',
      [RssMediaQuery.Large]: '(min-width: 992px) and (max-width: 1199.98px)',
      [RssMediaQuery.XLarge]: '(min-width: 1200px)',
    },
  };

  public static readonly FEATURE_QUERIES: Readonly<Record<string, string>> = {
    [RssMediaFeature.Handset]:
      '(max-width: 599.98px) and (orientation: portrait), (max-width: 959.98px) and (orientation: landscape)',
    [RssMediaFeature.HandsetPortrait]: '(max-width: 599.98px) and (orientation: portrait)',
    [RssMediaFeature.HandsetLandscape]: '(max-width: 959.98px) and (orientation: landscape)',
    [RssMediaFeature.TabletPortrait]:
      '(min-width: 600px) and (max-width: 839.98px) and (orientation: portrait)',
    [RssMediaFeature.TabletLandscape]:
      '(min-width: 960px) and (max-width: 1279.98px) and (orientation: landscape)',
    [RssMediaFeature.Web]:
      '(min-width: 840px) and (orientation: portrait), (min-width: 1280px) and (orientation: landscape)',
    [RssMediaFeature.WebPortrait]: '(min-width: 840px) and (orientation: portrait)',
    [RssMediaFeature.WebLandscape]: '(min-width: 1280px) and (orientation: landscape)',
    [RssMediaFeature.Portrait]: '(orientation: portrait)',
    [RssMediaFeature.Landscape]: '(orientation: landscape)',
    [RssMediaFeature.Touch]: '(pointer: coarse), (any-pointer: coarse)',
    [RssMediaFeature.CoarsePointer]: '(pointer: coarse)',
    [RssMediaFeature.FinePointer]: '(pointer: fine)',
    [RssMediaFeature.CanHover]: '(hover: hover)',
    [RssMediaFeature.NoHover]: '(hover: none)',
    [RssMediaFeature.Retina]: '(min-resolution: 2dppx)',
    [RssMediaFeature.PrefersDark]: '(prefers-color-scheme: dark)',
    [RssMediaFeature.PrefersLight]: '(prefers-color-scheme: light)',
    [RssMediaFeature.ReducedMotion]: '(prefers-reduced-motion: reduce)',
    [RssMediaFeature.HighContrast]: '(prefers-contrast: more)',
    [RssMediaFeature.Print]: 'print',
  };

  public static readonly STATE_CLASSES = {
    mobile: 'mobile',
    tablet: 'tablet',
    desktop: 'desktop',
    touch: 'touch',
    portrait: 'portrait',
    landscape: 'landscape',
  } as const;

  private static readonly RANGE_BOUNDS: Readonly<
    Record<string, readonly RssMediaQuery[]>
  > = {
    [RssMediaFeature.SmUp]: [
      RssMediaQuery.Small,
      RssMediaQuery.Medium,
      RssMediaQuery.Large,
      RssMediaQuery.XLarge,
    ],
    [RssMediaFeature.MdUp]: [RssMediaQuery.Medium, RssMediaQuery.Large, RssMediaQuery.XLarge],
    [RssMediaFeature.LgUp]: [RssMediaQuery.Large, RssMediaQuery.XLarge],
    [RssMediaFeature.XlUp]: [RssMediaQuery.XLarge],
    [RssMediaFeature.SmDown]: [RssMediaQuery.XSmall, RssMediaQuery.Small],
    [RssMediaFeature.MdDown]: [RssMediaQuery.XSmall, RssMediaQuery.Small, RssMediaQuery.Medium],
    [RssMediaFeature.LgDown]: [
      RssMediaQuery.XSmall,
      RssMediaQuery.Small,
      RssMediaQuery.Medium,
      RssMediaQuery.Large,
    ],
  };

  public static resolveBreakpoints(config: RssMediaQueryConfig): RssMediaBreakpointsMap {
    const base = RssMediaQueryUtils.PRESET_BREAKPOINTS[config.preset];
    if (!config.breakpoints) {
      return base;
    }
    return {
      ...base,
      ...config.breakpoints,
    };
  }

  public static isBreakpoint(value: string): value is RssMediaQuery {
    return Object.prototype.hasOwnProperty.call(RssMediaQuery, value);
  }

  public static isAtLeast(current: RssMediaQuery, min: RssMediaQuery): boolean {
    return (
      RssMediaQueryUtils.BREAKPOINT_ORDER.indexOf(current) >=
      RssMediaQueryUtils.BREAKPOINT_ORDER.indexOf(min)
    );
  }

  public static isAtMost(current: RssMediaQuery, max: RssMediaQuery): boolean {
    return (
      RssMediaQueryUtils.BREAKPOINT_ORDER.indexOf(current) <=
      RssMediaQueryUtils.BREAKPOINT_ORDER.indexOf(max)
    );
  }

  public static resolveCssQuery(
    token: string,
    breakpoints: RssMediaBreakpointsMap,
    config: RssMediaQueryConfig,
  ): string {
    if (RssMediaQueryUtils.isBreakpoint(token)) {
      return breakpoints[token];
    }

    if (token === (RssMediaFeature.Mobile as string)) {
      return config.mobileBreakpoints.map((bp) => breakpoints[bp]).join(', ');
    }
    if (token === (RssMediaFeature.Tablet as string)) {
      return config.tabletBreakpoints.map((bp) => breakpoints[bp]).join(', ');
    }
    if (token === (RssMediaFeature.Desktop as string)) {
      return config.desktopBreakpoints.map((bp) => breakpoints[bp]).join(', ');
    }

    if (Object.prototype.hasOwnProperty.call(RssMediaQueryUtils.RANGE_BOUNDS, token)) {
      return RssMediaQueryUtils.RANGE_BOUNDS[token].map((bp) => breakpoints[bp]).join(', ');
    }

    if (Object.prototype.hasOwnProperty.call(RssMediaQueryUtils.FEATURE_QUERIES, token)) {
      return RssMediaQueryUtils.FEATURE_QUERIES[token];
    }

    return token.trim();
  }

  public static resolveInputQueries(
    input: RssMediaQueryInput,
    breakpoints: RssMediaBreakpointsMap,
    config: RssMediaQueryConfig,
  ): readonly string[] {
    const tokens = Array.isArray(input) ? input : [input];
    const resolved = new Set<string>();
    for (const rawToken of tokens) {
      const token = String(rawToken);
      const group = RssMediaQueryUtils.resolveBreakpointGroup(token, config);
      if (group) {
        for (const bp of group) {
          resolved.add(breakpoints[bp]);
        }
        continue;
      }
      const cssQuery = RssMediaQueryUtils.resolveCssQuery(token, breakpoints, config);
      if (cssQuery.length > 0) {
        resolved.add(cssQuery);
      }
    }
    return Array.from(resolved);
  }

  public static formatClassName(name: string, prefix: string): string {
    return prefix ? `${prefix}${name}` : name;
  }

  public static collectClasses(
    snapshot: RssMediaQuerySnapshot,
    config: RssMediaQueryConfig,
    includeState: boolean,
  ): string[] {
    const classes: string[] = [
      RssMediaQueryUtils.formatClassName(config.classMap[snapshot.breakpoint], config.classPrefix),
    ];
    if (includeState) {
      if (snapshot.isMobile) {
        classes.push(
          RssMediaQueryUtils.formatClassName(
            RssMediaQueryUtils.STATE_CLASSES.mobile,
            config.classPrefix,
          ),
        );
      }
      if (snapshot.isTablet) {
        classes.push(
          RssMediaQueryUtils.formatClassName(
            RssMediaQueryUtils.STATE_CLASSES.tablet,
            config.classPrefix,
          ),
        );
      }
      if (snapshot.isDesktop) {
        classes.push(
          RssMediaQueryUtils.formatClassName(
            RssMediaQueryUtils.STATE_CLASSES.desktop,
            config.classPrefix,
          ),
        );
      }
      if (snapshot.isTouch) {
        classes.push(
          RssMediaQueryUtils.formatClassName(
            RssMediaQueryUtils.STATE_CLASSES.touch,
            config.classPrefix,
          ),
        );
      }
      classes.push(
        RssMediaQueryUtils.formatClassName(
          snapshot.orientation === 'portrait'
            ? RssMediaQueryUtils.STATE_CLASSES.portrait
            : RssMediaQueryUtils.STATE_CLASSES.landscape,
          config.classPrefix,
        ),
      );
    }
    return classes;
  }

  public static addMediaListener(
    mql: MediaQueryList,
    listener: (event: MediaQueryListEvent) => void,
  ): () => void {
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', listener);
      return () => {
        mql.removeEventListener('change', listener);
      };
    }

    // Legacy Safari / older WebView fallback
    const legacy = mql as {
      addListener?: (cb: (event: MediaQueryListEvent) => void) => void;
      removeListener?: (cb: (event: MediaQueryListEvent) => void) => void;
    };
    if (typeof legacy.addListener === 'function') {
      legacy.addListener(listener);
      return () => {
        legacy.removeListener?.(listener);
      };
    }

    return () => undefined;
  }

  private static resolveBreakpointGroup(
    token: string,
    config: RssMediaQueryConfig,
  ): readonly RssMediaQuery[] | null {
    if (token === (RssMediaFeature.Mobile as string)) {
      return config.mobileBreakpoints;
    }
    if (token === (RssMediaFeature.Tablet as string)) {
      return config.tabletBreakpoints;
    }
    if (token === (RssMediaFeature.Desktop as string)) {
      return config.desktopBreakpoints;
    }
    if (Object.prototype.hasOwnProperty.call(RssMediaQueryUtils.RANGE_BOUNDS, token)) {
      return RssMediaQueryUtils.RANGE_BOUNDS[token];
    }
    return null;
  }
}
