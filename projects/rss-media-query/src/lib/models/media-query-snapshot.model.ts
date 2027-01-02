import { RssMediaOrientation } from './media-orientation.model';
import { RssMediaQuery } from './media-query.model';

/**
 * Immutable snapshot of all reactive viewport, device, input, orientation, and preference signals.
 */
export interface RssMediaQuerySnapshot {
  readonly breakpoint: RssMediaQuery;
  readonly isXSmall: boolean;
  readonly isSmall: boolean;
  readonly isMedium: boolean;
  readonly isLarge: boolean;
  readonly isXLarge: boolean;
  readonly isMobile: boolean;
  readonly isTablet: boolean;
  readonly isDesktop: boolean;
  readonly isTouch: boolean;
  readonly isFinePointer: boolean;
  readonly canHover: boolean;
  readonly isRetina: boolean;
  readonly orientation: RssMediaOrientation;
  readonly isPortrait: boolean;
  readonly isLandscape: boolean;
  readonly prefersDark: boolean;
  readonly prefersLight: boolean;
  readonly prefersReducedMotion: boolean;
  readonly prefersHighContrast: boolean;
  readonly isPrint: boolean;
}
