import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import {
  RssDragAxis,
  RssDragDirective,
  RssDragDropEvent,
  RssDragDropService,
  RssDragDropUtils,
  RssDragEvent,
  RssDragHandleDirective,
  RssDragOrientation,
  RssDragPoint,
  RssDropListDirective,
  RssDropListEnterPredicate,
} from 'rss-drag-drop';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';

interface SandboxChip {
  readonly id: string;
  readonly label: string;
  readonly priority: 'high' | 'low';
}

interface SortableTask {
  readonly id: string;
  readonly label: string;
  readonly tag: string;
}

interface KanbanCard {
  readonly id: string;
  readonly title: string;
  readonly tag: string;
}

type BoundaryMode = 'stage' | 'viewport' | 'none';
type GridMode = 'off' | '20' | '40' | '40x20';

@Component({
  selector: 'app-drag-drop-page',
  imports: [
    NgOptimizedImage,
    RssDragDirective,
    RssDragHandleDirective,
    RssDropListDirective,
    CodeSnippet,
    JsonSection,
  ],
  templateUrl: './drag-drop-page.html',
  styleUrl: './drag-drop-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DragDropPage {
  private static readonly INITIAL_SORTABLE: readonly SortableTask[] = [
    { id: 's1', label: 'Pointer Events engine (60 FPS)', tag: 'Core' },
    { id: 's2', label: 'Free drag + boundary clamping', tag: 'Free' },
    { id: 's3', label: 'Drag handle & grid snapping', tag: 'UX' },
    { id: 's4', label: 'Drop zones & enter predicate', tag: 'Lists' },
    { id: 's5', label: 'Connected Kanban board transfers', tag: 'Board' },
  ];

  private static readonly INITIAL_BACKLOG: readonly KanbanCard[] = [
    { id: 'k1', title: 'Audit touch controls', tag: 'Mobile' },
    { id: 'k2', title: 'Add keyboard fallback docs', tag: 'Docs' },
    { id: 'k3', title: 'Benchmark 100-item list', tag: 'Perf' },
  ];

  private static readonly INITIAL_IN_PROGRESS: readonly KanbanCard[] = [
    { id: 'k4', title: 'Publish @rssbr/drag-drop', tag: 'Release' },
  ];

  private static readonly INITIAL_DONE: readonly KanbanCard[] = [
    { id: 'k5', title: 'Zero-dependency Pointer API', tag: 'Done' },
  ];

  protected readonly i18n = inject(PlaygroundI18nService);
  protected readonly dragDropService = inject(RssDragDropService);

  private readonly freeBoxRef = viewChild<RssDragDirective>('freeBox');
  private readonly handleCardRef = viewChild<RssDragDirective>('handleCard');

  // Free Drag controls
  protected readonly initialFreePosition: RssDragPoint = { x: 16, y: 16 };
  protected readonly lockAxis = signal<RssDragAxis | null>(null);
  protected readonly boundaryMode = signal<BoundaryMode>('stage');
  protected readonly gridMode = signal<GridMode>('off');
  protected readonly threshold = signal<number>(0);
  protected readonly freeDisabled = signal<boolean>(false);
  protected readonly autoTransform = signal<boolean>(true);
  protected readonly freePosition = signal<RssDragPoint>({ x: 16, y: 16 });
  protected readonly handlePosition = signal<RssDragPoint>({ x: 0, y: 0 });

  protected readonly activeBoundary = computed<string | null>(() => {
    const mode = this.boundaryMode();
    if (mode === 'stage') {
      return '.free-stage';
    }
    return mode === 'viewport' ? 'viewport' : null;
  });

  protected readonly activeGrid = computed<number | RssDragPoint | null>(() => {
    switch (this.gridMode()) {
      case '20':
        return 20;
      case '40':
        return 40;
      case '40x20':
        return { x: 40, y: 20 };
      default:
        return null;
    }
  });

  protected readonly stageGridBgSize = computed<string | null>(() => {
    switch (this.gridMode()) {
      case '20':
        return '20px 20px';
      case '40':
        return '40px 40px';
      case '40x20':
        return '40px 20px';
      default:
        return null;
    }
  });

  protected readonly customLeft = computed<number | null>(() =>
    this.autoTransform() ? null : this.freePosition().x,
  );
  protected readonly customTop = computed<number | null>(() =>
    this.autoTransform() ? null : this.freePosition().y,
  );
  protected readonly customRotate = computed<string | null>(() =>
    this.autoTransform() ? null : `${Math.round(this.freePosition().x / 20)}deg`,
  );

  // Lifecycle & service counters
  protected readonly dragStartCount = signal<number>(0);
  protected readonly dragMoveCount = signal<number>(0);
  protected readonly enterCount = signal<number>(0);
  protected readonly exitCount = signal<number>(0);
  protected readonly registeredListsCount = computed<number>(
    () => this.dragDropService.getDropLists().length,
  );

  // Standalone chip -> Drop Zone
  protected readonly onlyHighPriority = signal<boolean>(true);
  protected readonly droppedChips = signal<SandboxChip[]>([]);
  protected readonly sandboxChips: readonly SandboxChip[] = [
    { id: 'c1', label: 'Hotfix', priority: 'high' },
    { id: 'c2', label: 'Cleanup', priority: 'low' },
    { id: 'c3', label: 'Security', priority: 'high' },
  ];
  protected readonly chipPredicate = computed<RssDropListEnterPredicate<SandboxChip> | null>(() =>
    this.onlyHighPriority() ? (drag) => drag.rssDragData()?.priority === 'high' : null,
  );

  // Sortable List
  protected readonly listOrientation = signal<RssDragOrientation>('vertical');
  protected readonly sortingDisabled = signal<boolean>(false);
  protected readonly sortableDisabled = signal<boolean>(false);
  protected readonly sortableItems = signal<SortableTask[]>([...DragDropPage.INITIAL_SORTABLE]);

  // Kanban Board
  protected readonly enforceWipLimit = signal<boolean>(true);
  protected readonly copyMode = signal<boolean>(false);
  protected readonly backlog = signal<KanbanCard[]>([...DragDropPage.INITIAL_BACKLOG]);
  protected readonly inProgress = signal<KanbanCard[]>([...DragDropPage.INITIAL_IN_PROGRESS]);
  protected readonly done = signal<KanbanCard[]>([...DragDropPage.INITIAL_DONE]);
  protected readonly inProgressPredicate = computed<RssDropListEnterPredicate<KanbanCard> | null>(
    () =>
      this.enforceWipLimit()
        ? (drag, drop) =>
            drop.getItemIndex(drag as unknown as RssDragDirective) >= 0 ||
            this.inProgress().length < 3
        : null,
  );

  // Event Inspector
  protected readonly lastEvent = signal<Record<string, unknown>>({
    type: 'ready',
    hint: 'Drag any element above to inspect live coordinates & drop payloads.',
  });

  protected readonly snippetFreeDrag = `<div class="stage">
  <div
    #card="rssDrag"
    rssDrag
    [rssDragBoundary]="'.stage'"
    [rssDragInitialPosition]="initialPos"
    [rssDragLockAxis]="lockAxis()"
    [rssDragGrid]="{ x: 40, y: 20 }"
    [rssDragThreshold]="8"
    [rssDragAutoTransform]="autoTransform()"
    (dragStarted)="onStart($event)"
    (dragMoved)="onMove($event)"
    (positionChange)="pos.set($event)"
  >
    <div rssDragHandle>⋮⋮ Drag handle</div>
    <p>{{ card.position().x }}, {{ card.position().y }}</p>
    <button (click)="card.setPosition({ x: 120, y: 60 })">Preset</button>
    <button (click)="card.reset()">Reset</button>
  </div>
</div>`;

  protected readonly snippetSortable = `<div
  #list="rssDropList"
  rssDropList
  [rssDropListOrientation]="orientation()"
  [rssDropListSortingDisabled]="sortingDisabled()"
  [rssDropListDisabled]="disabled()"
  (dropped)="onReorder($event)"
>
  @for (item of items(); track item.id; let i = $index) {
    <div
      rssDrag
      [rssDragData]="item"
      [class.drop-before]="list.isDropIndicatorAt(i)"
      [class.drop-after]="i === items().length - 1 && list.isDropIndicatorAt(items().length)"
    >
      {{ item.label }}
    </div>
  }
</div>`;

  protected readonly snippetKanban = `if (prevSignal === nextSignal) {
  const copy = [...prevSignal()];
  RssDragDropUtils.moveItemInArray(copy, event.previousIndex, event.currentIndex);
  prevSignal.set(copy);
} else if (this.copyMode()) {
  const to = [...nextSignal()];
  RssDragDropUtils.copyArrayItem(prevSignal(), to, event.previousIndex, event.currentIndex);
  nextSignal.set(to);
} else {
  const from = [...prevSignal()];
  const to = [...nextSignal()];
  RssDragDropUtils.transferArrayItem(from, to, event.previousIndex, event.currentIndex);
  prevSignal.set(from);
  nextSignal.set(to);
}`;

  protected readonly snippetDropZone = `<div rssDrag [rssDragData]="chip" [rssDragConnectTo]="['priority-zone']">
  {{ chip.label }}
</div>

<div
  rssDropList
  rssDropListId="priority-zone"
  [rssDropListEnterPredicate]="onlyHighPriority"
  (dragEntered)="onEnter()"
  (dragExited)="onExit()"
  (dropped)="onChipDrop($event)"
></div>

// Live coordinator:
const dnd = inject(RssDragDropService);
dnd.isDragging();
dnd.activeDrag()?.hoveredContainer?.id();
dnd.activeDrag()?.dropIndex;`;

  private copyCounter = 0;

  protected setBoundaryMode(mode: BoundaryMode): void {
    this.boundaryMode.set(mode);
    this.resetFreeCards();
  }

  protected setLockAxis(axis: RssDragAxis | null): void {
    this.lockAxis.set(axis);
    this.resetFreeCards();
  }

  protected setGridMode(mode: GridMode): void {
    this.gridMode.set(mode);
    this.resetFreeCards();
  }

  protected toggleThreshold(): void {
    this.threshold.set(this.threshold() > 0 ? 0 : 8);
    this.resetFreeCards();
  }

  protected toggleAutoTransform(): void {
    this.autoTransform.update((enabled) => !enabled);
    this.resetFreeCards();
  }

  protected toggleFreeDisabled(): void {
    this.freeDisabled.update((disabled) => !disabled);
    this.resetFreeCards();
  }

  protected resetFreeCards(): void {
    this.freeBoxRef()?.setPosition(this.initialFreePosition);
    this.handleCardRef()?.reset();
  }

  protected toggleOnlyHighPriority(): void {
    const next = !this.onlyHighPriority();
    this.onlyHighPriority.set(next);
    if (next) {
      this.droppedChips.update((items) => items.filter((item) => item.priority === 'high'));
    }
  }

  protected moveFreeTilePreset(dragRef: RssDragDirective): void {
    dragRef.setPosition({ x: 120, y: 60 });
  }

  protected onDragStart(source: string, position: RssDragPoint): void {
    this.dragStartCount.update((c) => c + 1);
    this.lastEvent.set({
      type: 'drag-started',
      source,
      position,
    });
  }

  protected onDragMove(pos: RssDragPoint, target: 'free' | 'handle'): void {
    this.dragMoveCount.update((c) => c + 1);
    if (target === 'free') {
      this.freePosition.set(pos);
    } else {
      this.handlePosition.set(pos);
    }
  }

  protected onFreeEnd(label: string, event: RssDragEvent): void {
    this.lastEvent.set({
      type: 'free-drag-end',
      source: label,
      position: event.position,
      delta: event.delta,
    });
  }

  protected onContainerEnter(): void {
    this.enterCount.update((c) => c + 1);
  }

  protected onContainerExit(): void {
    this.exitCount.update((c) => c + 1);
  }

  protected onChipDrop(event: RssDragDropEvent<SandboxChip>): void {
    const chip = event.data;
    if (!chip) {
      return;
    }
    if (!this.droppedChips().some((item) => item.id === chip.id)) {
      this.droppedChips.update((items) => [...items, chip]);
    }
    this.lastEvent.set({
      type: 'drop-zone',
      item: chip.label,
      priority: chip.priority,
      target: event.container.id(),
    });
  }

  protected removeChip(id: string): void {
    this.droppedChips.update((items) => items.filter((item) => item.id !== id));
  }

  protected onSortableDrop(event: RssDragDropEvent<SortableTask>): void {
    if (this.sortingDisabled()) {
      this.lastEvent.set({
        type: 'sortable-locked',
        item: event.data?.label,
        index: event.previousIndex,
      });
      return;
    }
    const next = [...this.sortableItems()];
    RssDragDropUtils.moveItemInArray(next, event.previousIndex, event.currentIndex);
    this.sortableItems.set(next);
    this.lastEvent.set({
      type: 'sortable-reorder',
      from: event.previousIndex,
      to: event.currentIndex,
      item: event.data?.label,
    });
  }

  protected resetSortable(): void {
    this.sortableItems.set([...DragDropPage.INITIAL_SORTABLE]);
  }

  protected onKanbanDrop(event: RssDragDropEvent<KanbanCard>): void {
    const prevId = event.previousContainer?.id();
    const nextId = event.container.id();
    if (!prevId) {
      return;
    }

    const prevSignal = this.resolveColumnSignal(prevId);
    const nextSignal = this.resolveColumnSignal(nextId);
    if (!prevSignal || !nextSignal) {
      return;
    }

    if (prevSignal === nextSignal) {
      const copy = [...prevSignal()];
      RssDragDropUtils.moveItemInArray(copy, event.previousIndex, event.currentIndex);
      prevSignal.set(copy);
    } else if (this.copyMode()) {
      const source = prevSignal();
      const target = [...nextSignal()];
      RssDragDropUtils.copyArrayItem(source, target, event.previousIndex, event.currentIndex);
      const inserted = target[Math.min(event.currentIndex, target.length - 1)];
      const cloneIndex = target.indexOf(inserted);
      target[cloneIndex] = { ...inserted, id: `${inserted.id}-copy-${++this.copyCounter}` };
      nextSignal.set(target);
    } else {
      const from = [...prevSignal()];
      const to = [...nextSignal()];
      RssDragDropUtils.transferArrayItem(from, to, event.previousIndex, event.currentIndex);
      prevSignal.set(from);
      nextSignal.set(to);
    }

    const eventType =
      prevId === nextId ? 'kanban-reorder' : this.copyMode() ? 'kanban-copy' : 'kanban-transfer';
    this.lastEvent.set({
      type: eventType,
      fromColumn: prevId,
      toColumn: nextId,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
      card: event.data?.title,
    });
  }

  protected resetKanban(): void {
    this.backlog.set([...DragDropPage.INITIAL_BACKLOG]);
    this.inProgress.set([...DragDropPage.INITIAL_IN_PROGRESS]);
    this.done.set([...DragDropPage.INITIAL_DONE]);
  }

  private resolveColumnSignal(id: string) {
    switch (id) {
      case 'kanban-backlog':
        return this.backlog;
      case 'kanban-in-progress':
        return this.inProgress;
      case 'kanban-done':
        return this.done;
      default:
        return null;
    }
  }
}
