import { RssMediaFeature } from './media-feature.model';
import { RssMediaQuery } from './media-query.model';

/**
 * Single query token accepted by `RssMediaQueryService` and `*rssMediaIf`:
 * a named `RssMediaQuery`, a predefined `RssMediaFeature`, or any raw CSS media query string.
 */
export type RssMediaQuerySingle = RssMediaQuery | RssMediaFeature | (string & {});

/**
 * Single query token or list of tokens (matched with logical OR).
 */
export type RssMediaQueryInput = RssMediaQuerySingle | readonly RssMediaQuerySingle[];
