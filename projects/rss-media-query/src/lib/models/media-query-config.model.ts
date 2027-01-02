import { InjectionToken } from '@angular/core';
import { RssMediaBreakpointsMap, RssMediaClassMap } from './media-breakpoints-map.model';
import { RssMediaBreakpointPreset } from './media-preset-scale.model';
import { RssMediaQuery } from './media-query.model';

/**
 * Configuration options accepted by `provideRssMediaQuery()`.
 */
export interface RssMediaQueryConfig {
  /** Breakpoint scale preset (`'material'`, `'tailwind'`, or `'bootstrap'`). Defaults to `'material'`. */
  readonly preset: RssMediaBreakpointPreset;
  /** Optional partial overrides merged on top of the active preset's CSS media queries. */
  readonly breakpoints?: Partial<RssMediaBreakpointsMap>;
  /** Breakpoints classified as mobile (`isMobile()`). Defaults to `[XSmall, Small]`. */
  readonly mobileBreakpoints: readonly RssMediaQuery[];
  /** Breakpoints classified as tablet (`isTablet()`). Defaults to `[Medium]`. */
  readonly tabletBreakpoints: readonly RssMediaQuery[];
  /** Breakpoints classified as desktop (`isDesktop()`). Defaults to `[Large, XLarge]`. */
  readonly desktopBreakpoints: readonly RssMediaQuery[];
  /** CSS class name mapped to each `RssMediaQuery` breakpoint. */
  readonly classMap: RssMediaClassMap;
  /** Applies helper state classes (`rss-mq-mobile`, `rss-mq-tablet`, `rss-mq-desktop`, `rss-mq-touch`, `rss-mq-portrait`, `rss-mq-landscape`). */
  readonly applyStateClasses: boolean;
  /** Automatically invokes `startMonitoring()` on `document.body` during app bootstrap. */
  readonly autoStartBodyMonitoring: boolean;
  /** Fallback breakpoint used during SSR or environments without `window.matchMedia`. */
  readonly ssrFallbackBreakpoint: RssMediaQuery;
}

export const DEFAULT_RSS_MEDIA_QUERY_CLASS_MAP: RssMediaClassMap = {
  [RssMediaQuery.XSmall]: 'rss-mq-xs',
  [RssMediaQuery.Small]: 'rss-mq-sm',
  [RssMediaQuery.Medium]: 'rss-mq-md',
  [RssMediaQuery.Large]: 'rss-mq-lg',
  [RssMediaQuery.XLarge]: 'rss-mq-xl',
};

export const DEFAULT_RSS_MEDIA_QUERY_CONFIG: RssMediaQueryConfig = {
  preset: 'material',
  mobileBreakpoints: [RssMediaQuery.XSmall, RssMediaQuery.Small],
  tabletBreakpoints: [RssMediaQuery.Medium],
  desktopBreakpoints: [RssMediaQuery.Large, RssMediaQuery.XLarge],
  classMap: DEFAULT_RSS_MEDIA_QUERY_CLASS_MAP,
  applyStateClasses: true,
  autoStartBodyMonitoring: false,
  ssrFallbackBreakpoint: RssMediaQuery.Large,
};

export const RSS_MEDIA_QUERY_CONFIG = new InjectionToken<Partial<RssMediaQueryConfig>>(
  'RSS_MEDIA_QUERY_CONFIG',
);
