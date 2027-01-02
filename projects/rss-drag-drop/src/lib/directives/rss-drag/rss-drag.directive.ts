import { isPlatformBrowser } from '@angular/common';
import {
  computed,
  contentChildren,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import {
  RssDragAxis,
  RssDragBounds,
  RssDragEvent,
  RssDragPoint,
  RssDropListRef,
} from '../../models';
import { RssDragDropService } from '../../services/rss-drag-drop/rss-drag-drop.service';
import { RssDragDropUtils } from '../../utils/rss-drag-drop.utils';
import { RssDragHandleDirective } from '../rss-drag-handle/rss-drag-handle.directive';
import { RssDropListDirective } from '../rss-drop-list/rss-drop-list.directive';

/**
 * Zero-dependency pointer-driven drag directive. Works standalone for free dragging
 * or inside `[rssDropList]` / connected via `rssDragConnectTo` for drop zones, sortable lists, and Kanban boards.
 */
@Directive({
  selector: '[rssDrag]',
  exportAs: 'rssDrag',
  host: {
    '[class.rss-drag]': 'true',
    '[class.rss-dragging]': 'isDragging()',
    '[class.rss-drag-disabled]': 'rssDragDisabled()',
    '[style.touch-action]': 'hostTouchAction()',
    '[style.user-select]': 'isDragging() ? "none" : null',
    '[style.cursor]': 'hostCursor()',
    '[style.z-index]': 'isDragging() ? 1000 : null',
    '[style.transform]': 'transformStyle()',
    '(dragstart)': '$event.preventDefault()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'onPointerCancel($event)',
  },
})
export class RssDragDirective<T = unknown> implements OnDestroy {
  public readonly rssDragData = input<T | undefined>(undefined);
  public readonly rssDragDisabled = input<boolean>(false);
  public readonly rssDragLockAxis = input<RssDragAxis | null>(null);
  /**
   * Boundary constraint accepting `'viewport'`, a CSS selector, or an `HTMLElement`.
   */
  public readonly rssDragBoundary = input<string | HTMLElement | null>(null);
  public readonly rssDragGrid = input<number | RssDragPoint | null>(null);
  public readonly rssDragThreshold = input<number>(0);
  public readonly rssDragAutoTransform = input<boolean>(true);
  public readonly rssDragResetOnDrop = input<boolean | null>(null);
  public readonly rssDragConnectTo = input<readonly (string | RssDropListRef)[] | '*' | null>(null);
  public readonly rssDragInitialPosition = input<RssDragPoint | null>(null);

  public readonly dragStarted = output<RssDragEvent<T>>();
  public readonly dragMoved = output<RssDragEvent<T>>();
  public readonly dragEnded = output<RssDragEvent<T>>();
  public readonly positionChange = output<RssDragPoint>();

  public readonly position = computed<RssDragPoint>(() => this.positionState());
  public readonly isDragging = computed<boolean>(() => this.isDraggingState());

  protected readonly handles = contentChildren(RssDragHandleDirective, { descendants: true });
  protected readonly hostTouchAction = computed<string | null>(() =>
    !this.rssDragDisabled() && this.handles().length === 0 ? 'none' : null,
  );
  protected readonly hostCursor = computed<string | null>(() => {
    if (this.isDraggingState()) {
      return 'grabbing';
    }
    if (!this.rssDragDisabled() && this.handles().length === 0) {
      return 'grab';
    }
    return null;
  });
  protected readonly transformStyle = computed<string | null>(() => {
    if (!this.rssDragAutoTransform()) {
      return null;
    }
    const pos = this.positionState();
    return pos.x !== 0 || pos.y !== 0 ? `translate3d(${pos.x}px, ${pos.y}px, 0)` : null;
  });

  private readonly platformId = inject(PLATFORM_ID);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly dragDropService = inject(RssDragDropService);
  private readonly dropList = inject(RssDropListDirective, { optional: true });

  private readonly positionState = signal<RssDragPoint>({ x: 0, y: 0 });
  private readonly isDraggingState = signal<boolean>(false);

  private activePointerId: number | null = null;
  private startPointer: RssDragPoint = { x: 0, y: 0 };
  private startPosition: RssDragPoint = { x: 0, y: 0 };
  private lastAppliedInitial: RssDragPoint | null = null;
  private activeBounds: RssDragBounds | null = null;
  private pendingThreshold = false;

  public constructor() {
    this.dropList?.registerItem(this as unknown as RssDragDirective);

    effect(() => {
      const initial = this.rssDragInitialPosition();
      const unchanged =
        initial !== null &&
        this.lastAppliedInitial?.x === initial.x &&
        this.lastAppliedInitial.y === initial.y;
      if (initial !== null && !unchanged && !untracked(() => this.isDraggingState())) {
        const next: RssDragPoint = { x: initial.x, y: initial.y };
        this.lastAppliedInitial = next;
        this.positionState.set(next);
      }
    });
  }

  public get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }

  public ngOnDestroy(): void {
    if (this.isDraggingState()) {
      const currentPos = this.positionState();
      const delta: RssDragPoint = {
        x: currentPos.x - this.startPosition.x,
        y: currentPos.y - this.startPosition.y,
      };
      this.dragDropService.endDrag(this.startPointer, delta, true);
      this.isDraggingState.set(false);
    }
    this.dropList?.unregisterItem(this as unknown as RssDragDirective);
  }

  /**
   * Programmatically moves the element to a specific `(x, y)` offset.
   */
  public setPosition(point: RssDragPoint): void {
    const next: RssDragPoint = { x: point.x, y: point.y };
    this.positionState.set(next);
    this.positionChange.emit(next);
  }

  /**
   * Resets the element back to `{ x: 0, y: 0 }`.
   */
  public reset(): void {
    this.setPosition({ x: 0, y: 0 });
  }

  protected onPointerDown(event: PointerEvent): void {
    if (!isPlatformBrowser(this.platformId) || this.rssDragDisabled()) {
      return;
    }

    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    if (!this.canStartFromTarget(event.target)) {
      return;
    }

    this.activePointerId = event.pointerId;
    this.startPointer = { x: event.clientX, y: event.clientY };
    this.startPosition = { ...this.positionState() };
    this.activeBounds = this.computeBounds();
    this.pendingThreshold = this.rssDragThreshold() > 0;

    this.capturePointer(event.pointerId);

    if (!this.pendingThreshold) {
      this.activateDrag(event);
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.activePointerId === null || event.pointerId !== this.activePointerId) {
      return;
    }

    const pointerPosition: RssDragPoint = { x: event.clientX, y: event.clientY };

    if (this.pendingThreshold) {
      if (RssDragDropUtils.getDistance(this.startPointer, pointerPosition) < this.rssDragThreshold()) {
        return;
      }
      this.pendingThreshold = false;
      this.activateDrag(event);
    }

    const rawDelta: RssDragPoint = {
      x: pointerPosition.x - this.startPointer.x,
      y: pointerPosition.y - this.startPointer.y,
    };

    const axis = this.rssDragLockAxis();
    const rawTarget: RssDragPoint = {
      x: axis === 'y' ? this.startPosition.x : this.startPosition.x + rawDelta.x,
      y: axis === 'x' ? this.startPosition.y : this.startPosition.y + rawDelta.y,
    };

    const snapped = RssDragDropUtils.snapToGrid(rawTarget, this.rssDragGrid());
    const nextPosition = RssDragDropUtils.clampPoint(snapped, this.activeBounds);
    const delta: RssDragPoint = {
      x: nextPosition.x - this.startPosition.x,
      y: nextPosition.y - this.startPosition.y,
    };

    this.positionState.set(nextPosition);
    this.positionChange.emit(nextPosition);
    this.dragMoved.emit(this.buildEventPayload(nextPosition, delta, pointerPosition, event));
    this.dragDropService.updateDrag(pointerPosition);
  }

  protected onPointerUp(event: PointerEvent): void {
    this.finishPointer(event, false);
  }

  protected onPointerCancel(event: PointerEvent): void {
    this.finishPointer(event, true);
  }

  private activateDrag(event: PointerEvent): void {
    const pos = this.positionState();
    const pointerPosition: RssDragPoint = { x: event.clientX, y: event.clientY };
    this.isDraggingState.set(true);
    this.dragDropService.startDrag(
      this as unknown as RssDragDirective,
      this.dropList,
      pointerPosition,
    );
    this.dragStarted.emit(this.buildEventPayload(pos, { x: 0, y: 0 }, pointerPosition, event));
  }

  private finishPointer(event: PointerEvent, cancelled: boolean): void {
    if (this.activePointerId === null || event.pointerId !== this.activePointerId) {
      return;
    }

    const pointerId = this.activePointerId;
    this.releasePointer(pointerId);

    const wasDragging = this.isDraggingState();
    this.activePointerId = null;
    this.pendingThreshold = false;
    this.activeBounds = null;

    if (!wasDragging) {
      return;
    }

    const currentPosition = this.positionState();
    const pointerPosition: RssDragPoint = { x: event.clientX, y: event.clientY };
    const delta: RssDragPoint = {
      x: currentPosition.x - this.startPosition.x,
      y: currentPosition.y - this.startPosition.y,
    };

    this.isDraggingState.set(false);
    this.dragDropService.endDrag(pointerPosition, delta, cancelled);
    this.dragEnded.emit(this.buildEventPayload(currentPosition, delta, pointerPosition, event));

    const shouldReset = this.rssDragResetOnDrop() ?? this.dropList !== null;
    if (shouldReset) {
      this.reset();
    }
  }

  private canStartFromTarget(target: EventTarget | null): boolean {
    const handleList = this.handles();
    if (handleList.length === 0) {
      return true;
    }

    if (!(target instanceof Node)) {
      return false;
    }

    return handleList.some(
      (handle) => !handle.rssDragHandleDisabled() && handle.element.contains(target),
    );
  }

  private computeBounds(): RssDragBounds | null {
    const boundary = this.rssDragBoundary();
    if (boundary === null) {
      return null;
    }

    const elementRect = this.element.getBoundingClientRect();
    let boundaryRect: DOMRect;

    if (boundary === 'viewport') {
      boundaryRect = {
        left: 0,
        top: 0,
        right: window.innerWidth,
        bottom: window.innerHeight,
        width: window.innerWidth,
        height: window.innerHeight,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      };
    } else {
      const boundaryEl =
        typeof boundary === 'string' ? this.element.closest<HTMLElement>(boundary) ?? document.querySelector<HTMLElement>(boundary) : boundary;
      if (!boundaryEl) {
        return null;
      }
      boundaryRect = boundaryEl.getBoundingClientRect();
    }

    return RssDragDropUtils.computeBoundaryLimits(
      elementRect,
      boundaryRect,
      this.positionState(),
    );
  }

  private capturePointer(pointerId: number): void {
    try {
      this.element.setPointerCapture(pointerId);
    } catch {
      // Synthetic pointer events in headless tests may not support capture.
    }
  }

  private releasePointer(pointerId: number): void {
    try {
      if (this.element.hasPointerCapture(pointerId)) {
        this.element.releasePointerCapture(pointerId);
      }
    } catch {
      // Synthetic pointer events in headless tests may not support capture release.
    }
  }

  private buildEventPayload(
    position: RssDragPoint,
    delta: RssDragPoint,
    pointerPosition: RssDragPoint,
    event: PointerEvent,
  ): RssDragEvent<T> {
    return {
      source: this,
      data: this.rssDragData(),
      position,
      delta,
      pointerPosition,
      event,
    };
  }
}
