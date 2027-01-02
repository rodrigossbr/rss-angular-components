import { computed, Injectable, Signal, signal } from '@angular/core';
import type { RssDragDirective } from '../../directives/rss-drag/rss-drag.directive';
import type { RssDropListDirective } from '../../directives/rss-drop-list/rss-drop-list.directive';
import { RssDragActiveState, RssDragPoint, RssDropListRef } from '../../models';
import { RssDragDropUtils } from '../../utils/rss-drag-drop.utils';

/**
 * Lightweight coordinator tracking the active drag operation and registered `[rssDropList]` containers.
 */
@Injectable({
  providedIn: 'root',
})
export class RssDragDropService {
  public readonly activeDrag: Signal<RssDragActiveState | null> = computed(() =>
    this.activeDragState(),
  );
  public readonly isDragging: Signal<boolean> = computed(() => this.activeDragState() !== null);

  private readonly dropLists = new Set<RssDropListDirective>();
  private readonly activeDragState = signal<RssDragActiveState | null>(null);

  /**
   * Registers a drop list instance for hit-testing and cross-list lookup.
   */
  public registerDropList(list: RssDropListDirective): void {
    this.dropLists.add(list);
  }

  /**
   * Unregisters a drop list instance and clears active references if it was hovered or source.
   */
  public unregisterDropList(list: RssDropListDirective): void {
    this.dropLists.delete(list);
    const active = this.activeDragState();
    if (active && (active.hoveredContainer === list || active.sourceContainer === list)) {
      this.activeDragState.set({
        ...active,
        hoveredContainer: active.hoveredContainer === list ? null : active.hoveredContainer,
        sourceContainer: active.sourceContainer === list ? null : active.sourceContainer,
        dropIndex: active.hoveredContainer === list ? -1 : active.dropIndex,
      });
    }
  }

  /**
   * Returns a snapshot of all currently registered drop lists.
   */
  public getDropLists(): readonly RssDropListDirective[] {
    return Array.from(this.dropLists);
  }

  /**
   * Finds a registered drop list by its explicit or auto-generated `id`.
   */
  public getDropListById(id: string): RssDropListDirective | undefined {
    for (const list of this.dropLists) {
      if (list.id() === id) {
        return list;
      }
    }
    return undefined;
  }

  /**
   * Marks the start of a drag operation and evaluates initial drop-list hover if connected.
   */
  public startDrag(
    item: RssDragDirective,
    sourceContainer: RssDropListDirective | null,
    pointerPosition: RssDragPoint,
  ): void {
    const sourceIndex = sourceContainer ? sourceContainer.getItemIndex(item) : -1;
    this.activeDragState.set({
      item,
      sourceContainer,
      sourceIndex,
      hoveredContainer: null,
      dropIndex: -1,
      pointerPosition,
    });

    if (sourceContainer !== null || item.rssDragConnectTo() !== null) {
      this.updateDrag(pointerPosition);
    }
  }

  /**
   * Updates the active drag pointer position and hit-tests eligible drop lists.
   * For pure free drags (no source container and no `rssDragConnectTo`), avoids all DOM rect reads.
   */
  public updateDrag(pointerPosition: RssDragPoint): void {
    const active = this.activeDragState();
    if (!active) {
      return;
    }

    if (active.sourceContainer === null && active.item.rssDragConnectTo() === null) {
      this.activeDragState.set({ ...active, pointerPosition });
      return;
    }

    const candidates = this.resolveCandidates(active.item, active.sourceContainer);
    const target = this.findTargetContainer(candidates, pointerPosition, active.item);
    const nextDropIndex = target ? target.computeDropIndex(pointerPosition, active.item) : -1;

    if (active.hoveredContainer !== target) {
      if (active.hoveredContainer) {
        active.hoveredContainer.setHoverState(false, -1);
        active.hoveredContainer.emitExit({
          item: active.item,
          container: active.hoveredContainer,
          currentIndex: active.dropIndex,
        });
      }

      if (target) {
        target.setHoverState(true, nextDropIndex);
        target.emitEnter({
          item: active.item,
          container: target,
          currentIndex: nextDropIndex,
        });
      }
    } else if (target && active.dropIndex !== nextDropIndex) {
      target.setHoverState(true, nextDropIndex);
    }

    this.activeDragState.set({
      ...active,
      hoveredContainer: target,
      dropIndex: nextDropIndex,
      pointerPosition,
    });
  }

  /**
   * Finishes the active drag operation, emitting `dropped` on the hovered container unless cancelled.
   * Returns `true` when a drop event was emitted.
   */
  public endDrag(pointerPosition: RssDragPoint, distance: RssDragPoint, cancelled: boolean): boolean {
    const active = this.activeDragState();
    if (!active) {
      return false;
    }

    let dropped = false;
    const target = active.hoveredContainer;

    if (target) {
      if (!cancelled) {
        target.emitDrop({
          item: active.item,
          data: active.item.rssDragData(),
          previousContainer: active.sourceContainer,
          container: target,
          previousIndex: active.sourceIndex,
          currentIndex: Math.max(0, active.dropIndex),
          isPointerOverContainer: true,
          distance,
          dropPoint: pointerPosition,
        });
        dropped = true;
      }
      target.setHoverState(false, -1);
    }

    this.activeDragState.set(null);
    return dropped;
  }

  private resolveCandidates(
    item: RssDragDirective,
    sourceContainer: RssDropListDirective | null,
  ): readonly RssDropListDirective[] {
    const result = new Set<RssDropListDirective>();
    if (sourceContainer) {
      result.add(sourceContainer);
      this.addConnectedTargets(sourceContainer.rssDropListConnectedTo(), result);
    } else {
      const connectTo = item.rssDragConnectTo();
      if (connectTo !== null) {
        this.addConnectedTargets(connectTo, result);
      }
    }

    return Array.from(result);
  }

  private addConnectedTargets(
    connectedTo: readonly (string | RssDropListRef)[] | '*',
    targetSet: Set<RssDropListDirective>,
  ): void {
    if (connectedTo === '*') {
      for (const list of this.dropLists) {
        targetSet.add(list);
      }
      return;
    }

    for (const ref of connectedTo) {
      const targetId = typeof ref === 'string' ? ref : ref.id();
      const found = this.getDropListById(targetId);
      if (found) {
        targetSet.add(found);
      }
    }
  }

  private findTargetContainer(
    candidates: readonly RssDropListDirective[],
    pointer: RssDragPoint,
    item: RssDragDirective,
  ): RssDropListDirective | null {
    let best: RssDropListDirective | null = null;
    let bestArea = Number.POSITIVE_INFINITY;

    for (const candidate of candidates) {
      if (!candidate.canEnter(item)) {
        continue;
      }
      const rect = candidate.element.getBoundingClientRect();
      if (!RssDragDropUtils.isPointInsideRect(pointer, rect)) {
        continue;
      }
      const area = Math.max(0, rect.width) * Math.max(0, rect.height);
      if (area < bestArea) {
        bestArea = area;
        best = candidate;
      }
    }

    return best;
  }
}
