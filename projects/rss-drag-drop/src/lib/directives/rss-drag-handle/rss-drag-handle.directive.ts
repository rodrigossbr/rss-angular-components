import { Directive, ElementRef, inject, input } from '@angular/core';

/**
 * Restricts drag initiation on an `[rssDrag]` element to this handle element.
 */
@Directive({
  selector: '[rssDragHandle]',
  exportAs: 'rssDragHandle',
  host: {
    '[class.rss-drag-handle]': 'true',
    '[class.rss-drag-handle-disabled]': 'rssDragHandleDisabled()',
    '[style.touch-action]': 'rssDragHandleDisabled() ? null : "none"',
    '[style.cursor]': 'rssDragHandleDisabled() ? null : "grab"',
  },
})
export class RssDragHandleDirective {
  public readonly rssDragHandleDisabled = input<boolean>(false);

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  public get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }
}
