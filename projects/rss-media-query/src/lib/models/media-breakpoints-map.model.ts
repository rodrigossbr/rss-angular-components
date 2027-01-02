import { RssMediaQuery } from './media-query.model';

/**
 * Mapping from each `RssMediaQuery` breakpoint to its CSS media query string.
 */
export type RssMediaBreakpointsMap = Readonly<Record<RssMediaQuery, string>>;

/**
 * Mapping from each `RssMediaQuery` breakpoint to the CSS class applied on host/body elements.
 */
export type RssMediaClassMap = Readonly<Record<RssMediaQuery, string>>;
