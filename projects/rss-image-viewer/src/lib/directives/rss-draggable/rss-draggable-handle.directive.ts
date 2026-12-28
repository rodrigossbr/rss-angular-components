import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: '[rssDraggableHandle]',
  host: {
    '[class.rss-draggable-handle]': 'true',
  },
})
export class RssDraggableHandleDirective {
  public readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
}
