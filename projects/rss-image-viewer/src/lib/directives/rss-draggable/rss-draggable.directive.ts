import {
  Directive,
  ElementRef,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { RssDragAxis, RssDragEvent, RssPoint } from '../../models/image-viewer.models';
import { RssDraggableHandleDirective } from './rss-draggable-handle.directive';

@Directive({
  selector: '[rssDraggable]',
  exportAs: 'rssDraggable',
  host: {
    '[class.rss-draggable]': 'true',
    '[class.rss-draggable-active]': 'isDragging()',
    '[class.rss-draggable-disabled]': 'rssDraggableDisabled()',
    '[style.transform]': 'hostTransform()',
    '[style.touch-action]': 'rssDraggableDisabled() ? null : "none"',
    '[style.user-select]': 'isDragging() ? "none" : null',
    '(dragstart)': '$event.preventDefault()',
    '(pointerdown)': 'onPointerDown($event)',
    '(document:pointermove)': 'onPointerMove($event)',
    '(document:pointerup)': 'onPointerUp($event)',
    '(document:pointercancel)': 'onPointerUp($event)',
  },
})
export class RssDraggableDirective {
  public readonly rssDraggableDisabled = input<boolean>(false);
  public readonly rssDraggableBoundary = input<string | HTMLElement | null>(null);
  public readonly rssDraggableLockAxis = input<RssDragAxis | null>(null);
  public readonly rssDraggableAutoTransform = input<boolean>(true);

  public readonly positionChange = output<RssPoint>();
  public readonly dragStarted = output<RssDragEvent>();
  public readonly dragMoved = output<RssDragEvent>();
  public readonly dragEnded = output<RssDragEvent>();

  public readonly position = signal<RssPoint>({ x: 0, y: 0 });
  public readonly isDragging = signal<boolean>(false);

  protected readonly handles = contentChildren(RssDraggableHandleDirective, { descendants: true });

  protected readonly hostTransform = computed<string | null>(() => {
    if (!this.rssDraggableAutoTransform()) {
      return null;
    }
    const pos = this.position();
    if (pos.x === 0 && pos.y === 0) {
      return null;
    }
    return `translate3d(${pos.x}px, ${pos.y}px, 0)`;
  });

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private startPointer: RssPoint = { x: 0, y: 0 };
  private originPosition: RssPoint = { x: 0, y: 0 };
  private activePointerId: number | null = null;
  private boundsLimits: { minX: number; maxX: number; minY: number; maxY: number } | null = null;

  public constructor() {
    effect(() => {
      if (this.rssDraggableDisabled()) {
        untracked(() => {
          this.reset();
        });
      }
    });
  }

  public setPosition(next: RssPoint): void {
    const current = this.position();
    if (current.x !== next.x || current.y !== next.y) {
      this.position.set(next);
      this.positionChange.emit(next);
    }
  }

  public reset(): void {
    this.isDragging.set(false);
    this.activePointerId = null;
    this.boundsLimits = null;
    this.setPosition({ x: 0, y: 0 });
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.rssDraggableDisabled() || event.button !== 0 || !this.isTargetWithinHandle(event)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const hostEl = this.elementRef.nativeElement;
    this.activePointerId = typeof event.pointerId === 'number' ? event.pointerId : null;
    if (this.activePointerId !== null && typeof hostEl.setPointerCapture === 'function') {
      try {
        hostEl.setPointerCapture(this.activePointerId);
      } catch {
        // Ignore capture failures for synthetic test events.
      }
    }

    this.isDragging.set(true);
    this.startPointer = { x: event.clientX, y: event.clientY };
    this.originPosition = this.position();
    this.boundsLimits = this.computeBoundaryLimits();

    this.dragStarted.emit({ position: this.originPosition, delta: { x: 0, y: 0 } });
  }

  protected onPointerMove(event: PointerEvent): void {
    if (
      !this.isDragging() ||
      this.rssDraggableDisabled() ||
      this.isDifferentActivePointer(event)
    ) {
      return;
    }

    const axis = this.rssDraggableLockAxis();
    const rawDeltaX = axis === 'y' ? 0 : event.clientX - this.startPointer.x;
    const rawDeltaY = axis === 'x' ? 0 : event.clientY - this.startPointer.y;

    let nextX = this.originPosition.x + rawDeltaX;
    let nextY = this.originPosition.y + rawDeltaY;

    if (this.boundsLimits) {
      nextX = Math.min(this.boundsLimits.maxX, Math.max(this.boundsLimits.minX, nextX));
      nextY = Math.min(this.boundsLimits.maxY, Math.max(this.boundsLimits.minY, nextY));
    }

    const next: RssPoint = { x: nextX, y: nextY };
    const delta: RssPoint = {
      x: next.x - this.originPosition.x,
      y: next.y - this.originPosition.y,
    };

    this.position.set(next);
    this.positionChange.emit(next);
    this.dragMoved.emit({ position: next, delta });
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.isDragging() || this.isDifferentActivePointer(event)) {
      return;
    }

    const hostEl = this.elementRef.nativeElement;
    if (
      this.activePointerId !== null &&
      typeof hostEl.releasePointerCapture === 'function' &&
      typeof event.pointerId === 'number'
    ) {
      try {
        hostEl.releasePointerCapture(this.activePointerId);
      } catch {
        // Ignore release errors when pointer was not captured.
      }
    }

    this.isDragging.set(false);
    this.activePointerId = null;
    this.boundsLimits = null;

    const current = this.position();
    this.dragEnded.emit({
      position: current,
      delta: {
        x: current.x - this.originPosition.x,
        y: current.y - this.originPosition.y,
      },
    });
  }

  private isDifferentActivePointer(event: PointerEvent): boolean {
    return (
      this.activePointerId !== null &&
      typeof event.pointerId === 'number' &&
      event.pointerId !== this.activePointerId
    );
  }

  private isTargetWithinHandle(event: PointerEvent): boolean {
    const handleList = this.handles();
    if (handleList.length === 0) {
      return true;
    }

    const target = event.target;
    if (!(target instanceof Node)) {
      return false;
    }

    return handleList.some((handle) => handle.elementRef.nativeElement.contains(target));
  }

  private computeBoundaryLimits(): {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null {
    const boundaryInput = this.rssDraggableBoundary();
    if (!boundaryInput) {
      return null;
    }

    const hostEl = this.elementRef.nativeElement;
    const boundaryEl =
      typeof boundaryInput === 'string' ? hostEl.closest<HTMLElement>(boundaryInput) : boundaryInput;
    if (!boundaryEl) {
      return null;
    }

    const hostRect = hostEl.getBoundingClientRect();
    const boundaryRect = boundaryEl.getBoundingClientRect();
    if (boundaryRect.width === 0 && boundaryRect.height === 0) {
      return null;
    }

    const origin = this.originPosition;
    return {
      minX: origin.x + (boundaryRect.left - hostRect.left),
      maxX: origin.x + (boundaryRect.right - hostRect.right),
      minY: origin.y + (boundaryRect.top - hostRect.top),
      maxY: origin.y + (boundaryRect.bottom - hostRect.bottom),
    };
  }
}
