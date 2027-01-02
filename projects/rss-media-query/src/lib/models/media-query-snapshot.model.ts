import { RssMediaOrientation } from './media-orientation.model';
import { RssMediaQuery } from './media-query.model';

/**
 * Core immutable snapshot of the active viewport, device category, touch capability, and orientation.
 */
export interface RssMediaQuerySnapshot {
  readonly breakpoint: RssMediaQuery;
  readonly isMobile: boolean;
  readonly isTablet: boolean;
  readonly isDesktop: boolean;
  readonly isTouch: boolean;
  readonly orientation: RssMediaOrientation;
}
