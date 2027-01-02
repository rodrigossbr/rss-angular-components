import {
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  signal,
} from '@angular/core';
import type { RssDragDirective } from '../rss-drag/rss-drag.directive';
import {
  RssDragDropEvent,
  RssDragEnterEvent,
  RssDragOrientation,
  RssDragPoint,
  RssDropListEnterPredicate,
  RssDropListRef,
} from '../../models';
import { RssDragDropService } from '../../services/rss-drag-drop/rss-drag-drop.service';
import { RssDragDropUtils } from '../../utils/rss-drag-drop.utils';

/**
 * Container directive that accepts `[rssDrag]` items for drop zones, sortable lists, and connected Kanban boards.
 */
@Directive({
  selector: '[rssDropList]',
  exportAs: 'rssDropList',
  host: {
    '[class.rss-drop-list]': 'true',
    '[class.rss-drop-list-over]': 'isDragOver()',
    '[class.rss-drop-list-disabled]': 'rssDropListDisabled()',
    '[class.rss-drop-list-horizontal]': 'rssDropListOrientation() === "horizontal"',
    '[attr.id]': 'id()',
  },
})
export class RssDropListDirective<T = unknown> implements OnDestroy {
  private static nextId = 0;

  public readonly rssDropListId = input<string>('');
  public readonly rssDropListData = input<readonly T[]>([]);
  public readonly rssDropListConnectedTo = input<readonly (string | RssDropListRef)[] | '*'>([]);
  public readonly rssDropListOrientation = input<RssDragOrientation>('vertical');
  public readonly rssDropListDisabled = input<boolean>(false);
  public readonly rssDropListSortingDisabled = input<boolean>(false);
  public readonly rssDropListEnterPredicate = input<RssDropListEnterPredicate<T> | null>(null);

  public readonly dropped = output<RssDragDropEvent<T>>();
  public readonly dragEntered = output<RssDragEnterEvent<T>>();
  public readonly dragExited = output<RssDragEnterEvent<T>>();

  public readonly id = computed<string>(() => {
    const explicit = this.rssDropListId().trim();
    return explicit.length > 0 ? explicit : this.autoId;
  });
  public readonly isDragOver = computed<boolean>(() => this.isDragOverState());
  public readonly dropIndex = computed<number>(() => this.dropIndexState());

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly dragDropService = inject(RssDragDropService);
  private readonly autoId = `rss-drop-list-${++RssDropListDirective.nextId}`;
  private readonly items = new Set<RssDragDirective>();
  private readonly isDragOverState = signal<boolean>(false);
  private readonly dropIndexState = signal<number>(-1);

  public constructor() {
    this.dragDropService.registerDropList(this as unknown as RssDropListDirective);
  }

  public get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }

  public ngOnDestroy(): void {
    this.dragDropService.unregisterDropList(this as unknown as RssDropListDirective);
    this.items.clear();
  }

  /**
   * Registers a direct child `[rssDrag]` item inside this drop list.
   */
  public registerItem(item: RssDragDirective): void {
    this.items.add(item);
  }

  /**
   * Unregisters a child `[rssDrag]` item from this drop list.
   */
  public unregisterItem(item: RssDragDirective): void {
    this.items.delete(item);
  }

  /**
   * Returns all registered child items sorted in DOM order.
   */
  public getItems(): readonly RssDragDirective[] {
    return Array.from(this.items).sort((a, b) => {
      if (a === b) {
        return 0;
      }
      const position = a.element.compareDocumentPosition(b.element);
      return (position & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 ? -1 : 1;
    });
  }

  /**
   * Returns the index of `item` in DOM order within this drop list, or `-1` if absent.
   */
  public getItemIndex(item: RssDragDirective): number {
    return this.getItems().indexOf(item);
  }

  /**
   * Returns `true` when `item` is permitted to enter this drop list.
   */
  public canEnter(item: RssDragDirective): boolean {
    if (this.rssDropListDisabled()) {
      return false;
    }

    const predicate = this.rssDropListEnterPredicate();
    if (!predicate) {
      return true;
    }

    return predicate(item as RssDragDirective<T>, this);
  }

  /**
   * Computes the target insertion index based on the pointer coordinate and resting item rects.
   */
  public computeDropIndex(pointer: RssDragPoint, draggedItem: RssDragDirective): number {
    if (this.rssDropListSortingDisabled()) {
      const existingIndex = this.getItemIndex(draggedItem);
      return existingIndex >= 0 ? existingIndex : this.items.size;
    }

    const restingRects = this.getItems()
      .filter((item) => item !== draggedItem)
      .map((item) => item.element.getBoundingClientRect());

    return RssDragDropUtils.computeInsertIndex(pointer, restingRects, this.rssDropListOrientation());
  }

  /**
   * Returns `true` when the visual insertion indicator should be rendered at `visualIndex`
   * (before item `visualIndex`, or at the end when `visualIndex === items.length`).
   */
  public isDropIndicatorAt(visualIndex: number): boolean {
    if (!this.isDragOverState()) {
      return false;
    }

    const active = this.dragDropService.activeDrag();
    if (!active) {
      return false;
    }

    const isSameContainer = active.sourceContainer === (this as unknown as RssDropListDirective);
    const adjustedSlot =
      isSameContainer && active.dropIndex > active.sourceIndex
        ? active.dropIndex + 1
        : active.dropIndex;

    return visualIndex === adjustedSlot;
  }

  /**
   * Updates hover and insertion index signals (called by `RssDragDropService`).
   */
  public setHoverState(isOver: boolean, index: number): void {
    this.isDragOverState.set(isOver);
    this.dropIndexState.set(isOver ? index : -1);
  }

  /**
   * Emits a `dragEntered` event (called by `RssDragDropService`).
   */
  public emitEnter(event: RssDragEnterEvent): void {
    this.dragEntered.emit(event as RssDragEnterEvent<T>);
  }

  /**
   * Emits a `dragExited` event (called by `RssDragDropService`).
   */
  public emitExit(event: RssDragEnterEvent): void {
    this.dragExited.emit(event as RssDragEnterEvent<T>);
  }

  /**
   * Emits a `dropped` event (called by `RssDragDropService`).
   */
  public emitDrop(event: RssDragDropEvent): void {
    this.dropped.emit(event as RssDragDropEvent<T>);
  }
}
