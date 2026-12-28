import { Directive, effect, input, output, signal } from '@angular/core';
import { RssPoint } from '../../models/image-viewer.models';

@Directive({
  selector: '[rssDraggable]',
  exportAs: 'rssDraggable',
  host: {
    '[class.rss-draggable]': 'true',
    '[class.rss-draggable-active]': 'isDragging()',
    '[class.rss-draggable-disabled]': 'rssDraggableDisabled()',
    '(pointerdown)': 'onPointerDown($event)',
    '(document:pointermove)': 'onPointerMove($event)',
    '(document:pointerup)': 'onPointerUp()',
    '(document:pointercancel)': 'onPointerUp()',
  },
})
export class RssDraggableDirective {
  public readonly rssDraggableDisabled = input<boolean>(false);
  public readonly positionChange = output<RssPoint>();
  public readonly position = signal<RssPoint>({ x: 0, y: 0 });
  public readonly isDragging = signal<boolean>(false);

  private startPointer: RssPoint = { x: 0, y: 0 };
  private originPosition: RssPoint = { x: 0, y: 0 };

  public constructor() {
    effect(() => {
      if (this.rssDraggableDisabled()) {
        this.reset();
      }
    });
  }

  public reset(): void {
    this.isDragging.set(false);
    const current = this.position();
    if (current.x !== 0 || current.y !== 0) {
      const zero: RssPoint = { x: 0, y: 0 };
      this.position.set(zero);
      this.positionChange.emit(zero);
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.rssDraggableDisabled() || event.button !== 0) {
      return;
    }

    event.preventDefault();
    this.isDragging.set(true);
    this.startPointer = { x: event.clientX, y: event.clientY };
    this.originPosition = this.position();
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.isDragging() || this.rssDraggableDisabled()) {
      return;
    }

    const next: RssPoint = {
      x: this.originPosition.x + (event.clientX - this.startPointer.x),
      y: this.originPosition.y + (event.clientY - this.startPointer.y),
    };
    this.position.set(next);
    this.positionChange.emit(next);
  }

  protected onPointerUp(): void {
    if (this.isDragging()) {
      this.isDragging.set(false);
    }
  }
}
