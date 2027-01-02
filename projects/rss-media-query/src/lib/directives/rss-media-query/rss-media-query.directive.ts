import {
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  Renderer2,
} from '@angular/core';
import { RssMediaOrientation, RssMediaQuery, RssMediaQuerySnapshot } from '../../models';
import { RssMediaQueryService } from '../../services/rss-media-query/rss-media-query.service';
import { RssMediaQueryUtils } from '../../utils/media-query.utils';

/**
 * Attribute directive that syncs responsive CSS classes onto its host element and emits change events
 * whenever breakpoint, mobile, touch, or orientation states change.
 */
@Directive({
  selector: '[rssMediaQuery]',
  exportAs: 'rssMediaQuery',
})
export class RssMediaQueryDirective implements OnDestroy {
  public readonly applyClasses = input<boolean>(true);
  public readonly applyStateClasses = input<boolean | undefined>(undefined);

  public readonly mediaQueryChange = output<RssMediaQuery>();
  public readonly isMobileChange = output<boolean>();
  public readonly isTouchChange = output<boolean>();
  public readonly orientationChange = output<RssMediaOrientation>();
  public readonly snapshotChange = output<RssMediaQuerySnapshot>();

  public readonly mediaQuery = inject(RssMediaQueryService);
  public readonly snapshot = this.mediaQuery.snapshot;
  public readonly current = this.mediaQuery.current;
  public readonly isMobile = this.mediaQuery.isMobile;
  public readonly isTouch = this.mediaQuery.isTouch;

  private readonly renderer = inject(Renderer2);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  private appliedClasses: string[] = [];
  private lastBreakpoint: RssMediaQuery | undefined;
  private lastMobile: boolean | undefined;
  private lastTouch: boolean | undefined;
  private lastOrientation: RssMediaOrientation | undefined;

  public constructor() {
    effect(() => {
      const snap = this.mediaQuery.snapshot();
      const shouldApplyClasses = this.applyClasses();
      const includeStateClasses =
        this.applyStateClasses() ?? this.mediaQuery.getConfig().applyStateClasses;

      this.clearAppliedClasses();
      if (shouldApplyClasses) {
        const next = this.collectClasses(snap, includeStateClasses);
        for (const cls of next) {
          this.renderer.addClass(this.elementRef.nativeElement, cls);
        }
        this.appliedClasses = next;
      }

      if (this.lastBreakpoint !== snap.breakpoint) {
        this.lastBreakpoint = snap.breakpoint;
        this.mediaQueryChange.emit(snap.breakpoint);
      }

      if (this.lastMobile !== snap.isMobile) {
        this.lastMobile = snap.isMobile;
        this.isMobileChange.emit(snap.isMobile);
      }

      if (this.lastTouch !== snap.isTouch) {
        this.lastTouch = snap.isTouch;
        this.isTouchChange.emit(snap.isTouch);
      }

      if (this.lastOrientation !== snap.orientation) {
        this.lastOrientation = snap.orientation;
        this.orientationChange.emit(snap.orientation);
      }

      this.snapshotChange.emit(snap);
    });
  }

  public ngOnDestroy(): void {
    this.clearAppliedClasses();
  }

  private collectClasses(snap: RssMediaQuerySnapshot, includeState: boolean): string[] {
    const classes: string[] = [this.mediaQuery.getClassName(snap.breakpoint)];
    if (includeState) {
      if (snap.isMobile) {
        classes.push(RssMediaQueryUtils.STATE_CLASSES.mobile);
      }
      if (snap.isTablet) {
        classes.push(RssMediaQueryUtils.STATE_CLASSES.tablet);
      }
      if (snap.isDesktop) {
        classes.push(RssMediaQueryUtils.STATE_CLASSES.desktop);
      }
      if (snap.isTouch) {
        classes.push(RssMediaQueryUtils.STATE_CLASSES.touch);
      }
      classes.push(
        snap.isPortrait
          ? RssMediaQueryUtils.STATE_CLASSES.portrait
          : RssMediaQueryUtils.STATE_CLASSES.landscape,
      );
    }
    return classes;
  }

  private clearAppliedClasses(): void {
    for (const cls of this.appliedClasses) {
      this.renderer.removeClass(this.elementRef.nativeElement, cls);
    }
    this.appliedClasses = [];
  }
}
