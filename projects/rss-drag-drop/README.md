<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-drag-drop/logo.png" alt="@rssbr/drag-drop Logo" width="200" />
  <h1>@rssbr/drag-drop</h1>
  <p><strong>Zero-dependency, SSR-safe Angular drag-and-drop &amp; free-drag library powered by Pointer Events and Signals — supports free dragging, handles, boundaries, grid snapping, drop zones, sortable lists, and connected Kanban boards</strong></p>

  <p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-drag-drop/README.pt-br.md">Leia em Português (PT-BR)</a></p>

  [![npm version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)](https://www.npmjs.com/package/@rssbr/drag-drop)
  [![npm](https://img.shields.io/badge/npm-@rssbr/drag--drop-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/drag-drop)
  [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/drag-drop?lang=en)
  [![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-drag-drop/LICENSE)
</div>

---

## ✨ Why `@rssbr/drag-drop`?

- **Zero Dependencies**: built purely on native browser Pointer Events (`mouse`, `touch`, `pen`) and CSS `translate3d()` for smooth 60 FPS movement — tree-shakeable (`sideEffects: false`) and fully SSR-safe.
- **Free Drag First-Class**: use `[rssDrag]` standalone with zero drop lists for floating panels, stickers, canvases, or widgets — complete with `[rssDragHandle]`, boundary clamping (`selector | HTMLElement | 'viewport'`), axis lock (`'x' | 'y'`), grid snapping, drag threshold, and programmatic `setPosition()` / `reset()`.
- **Drop Zones, Sortable Lists & Kanban**: combine `[rssDropList]` and `[rssDrag]` for single-list reordering (`vertical` or `horizontal`), standalone-to-zone drops (`rssDragConnectTo`), connected multi-column Kanban transfers (`rssDropListConnectedTo`), enter predicates, and visual drop indicators (`isDropIndicatorAt()`).
- **Signals & Zoneless Ready**: reactive `position()`, `isDragging()`, `isDragOver()`, `dropIndex()`, and `activeDrag()` signals — compatible with Angular 17 through 22.
- **Clean Static Helpers**: `RssDragDropUtils.moveItemInArray()`, `transferArrayItem()`, and `copyArrayItem()` handle safe in-place updates with automatic index clamping.

---

## 📦 Installation

```bash
npm install @rssbr/drag-drop
```

---

## 🚀 Quick Start

### 1. Free Drag (`[rssDrag]` + `[rssDragHandle]` + Boundary + Grid)

```ts
import { Component } from '@angular/core';
import { RssDragDirective, RssDragHandleDirective } from '@rssbr/drag-drop';

@Component({
  selector: 'app-free-drag-demo',
  imports: [RssDragDirective, RssDragHandleDirective],
  template: `
    <div class="stage">
      <div
        #card="rssDrag"
        class="floating-card"
        rssDrag
        rssDragBoundary=".stage"
        [rssDragGrid]="20"
        [rssDragThreshold]="4"
      >
        <div class="card-header" rssDragHandle>⋮⋮ Drag here</div>
        <p>Position: {{ card.position().x }}, {{ card.position().y }}</p>
        <button type="button" (click)="card.reset()">Reset</button>
      </div>
    </div>
  `,
})
export class FreeDragDemoComponent {}
```

### 2. Standalone Item → Drop Zone (`rssDragConnectTo` + Enter Predicate)

```ts
import { Component } from '@angular/core';
import {
  RssDragDirective,
  RssDragDropEvent,
  RssDropListDirective,
} from '@rssbr/drag-drop';

interface Chip {
  readonly id: string;
  readonly priority: 'high' | 'low';
}

@Component({
  imports: [RssDragDirective, RssDropListDirective],
  template: `
    <div rssDrag [rssDragData]="chip" [rssDragConnectTo]="['priority-zone']">
      {{ chip.id }}
    </div>

    <div
      rssDropList
      rssDropListId="priority-zone"
      [rssDropListEnterPredicate]="onlyHighPriority"
      (dropped)="onDrop($event)"
    >
      Drop high priority chips here
    </div>
  `,
})
export class DropZoneDemoComponent {
  protected readonly chip: Chip = { id: 'URGENT', priority: 'high' };
  protected readonly onlyHighPriority = (drag: RssDragDirective<Chip>): boolean =>
    drag.rssDragData()?.priority === 'high';

  protected onDrop(event: RssDragDropEvent<Chip>): void {
    console.log('Dropped:', event.data);
  }
}
```

### 3. Sortable List (`[rssDropList]` + `RssDragDropUtils.moveItemInArray`)

```ts
import { Component, signal } from '@angular/core';
import {
  RssDragDirective,
  RssDragDropEvent,
  RssDragDropUtils,
  RssDropListDirective,
} from '@rssbr/drag-drop';

@Component({
  imports: [RssDragDirective, RssDropListDirective],
  template: `
    <div #list="rssDropList" rssDropList (dropped)="onReorder($event)">
      @for (item of items(); track item; let i = $index) {
        <div
          rssDrag
          [rssDragData]="item"
          [class.drop-before]="list.isDropIndicatorAt(i)"
          [class.drop-after]="i === items().length - 1 && list.isDropIndicatorAt(items().length)"
        >
          {{ item }}
        </div>
      }
    </div>
  `,
})
export class SortableDemoComponent {
  protected readonly items = signal(['One', 'Two', 'Three']);

  protected onReorder(event: RssDragDropEvent<string>): void {
    const next = [...this.items()];
    RssDragDropUtils.moveItemInArray(next, event.previousIndex, event.currentIndex);
    this.items.set(next);
  }
}
```

### 4. Connected Kanban Board (`transferArrayItem`)

```ts
import { Component, signal } from '@angular/core';
import {
  RssDragDirective,
  RssDragDropEvent,
  RssDragDropUtils,
  RssDropListDirective,
} from '@rssbr/drag-drop';

@Component({
  imports: [RssDragDirective, RssDropListDirective],
  template: `
    <div
      #todo="rssDropList"
      rssDropList
      rssDropListId="todo"
      [rssDropListData]="todoItems()"
      [rssDropListConnectedTo]="[done]"
      (dropped)="onBoardDrop($event)"
    >
      @for (item of todoItems(); track item) {
        <div rssDrag [rssDragData]="item">{{ item }}</div>
      }
    </div>

    <div
      #done="rssDropList"
      rssDropList
      rssDropListId="done"
      [rssDropListData]="doneItems()"
      [rssDropListConnectedTo]="[todo]"
      (dropped)="onBoardDrop($event)"
    >
      @for (item of doneItems(); track item) {
        <div rssDrag [rssDragData]="item">{{ item }}</div>
      }
    </div>
  `,
})
export class KanbanDemoComponent {
  protected readonly todoItems = signal(['Write specs', 'Ship v1.0']);
  protected readonly doneItems = signal(['Design API']);

  protected onBoardDrop(event: RssDragDropEvent<string>): void {
    const prevContainer = event.previousContainer;
    if (!prevContainer) {
      return;
    }

    const prevId = prevContainer.id();
    const nextId = event.container.id();
    const prevSignal = prevId === 'todo' ? this.todoItems : this.doneItems;
    const nextSignal = nextId === 'todo' ? this.todoItems : this.doneItems;

    if (prevSignal === nextSignal) {
      const updated = [...prevSignal()];
      RssDragDropUtils.moveItemInArray(updated, event.previousIndex, event.currentIndex);
      prevSignal.set(updated);
    } else {
      const from = [...prevSignal()];
      const to = [...nextSignal()];
      RssDragDropUtils.transferArrayItem(from, to, event.previousIndex, event.currentIndex);
      prevSignal.set(from);
      nextSignal.set(to);
    }
  }
}
```

---

## 📚 API Reference

### `[rssDrag]` (`RssDragDirective<T>`, `exportAs: 'rssDrag'`)

| Input / Output / Member | Type | Default | Description |
| :--- | :--- | :---: | :--- |
| `rssDragData` | `T \| undefined` | `undefined` | Optional payload attached to events |
| `rssDragDisabled` | `boolean` | `false` | Disables pointer dragging |
| `rssDragLockAxis` | `'x' \| 'y' \| null` | `null` | Locks movement to a single axis |
| `rssDragBoundary` | `string \| HTMLElement \| 'viewport' \| null` | `null` | Clamps movement inside the target element or viewport |
| `rssDragGrid` | `number \| RssDragPoint \| null` | `null` | Snaps translation to grid step(s) |
| `rssDragThreshold` | `number` | `0` | Minimum pointer distance in px before drag begins |
| `rssDragAutoTransform` | `boolean` | `true` | Applies inline `translate3d(x, y, 0)` automatically |
| `rssDragResetOnDrop` | `boolean \| null` | `null` | Defaults to `false` in free mode and `true` inside `[rssDropList]` |
| `rssDragConnectTo` | `(string \| RssDropListRef)[] \| '*' \| null` | `null` | Connects standalone drag item to drop list(s) (`RssDropListDirective` implements `RssDropListRef`) |
| `rssDragInitialPosition` | `RssDragPoint \| null` | `null` | Initial `(x, y)` offset |
| `dragStarted` / `dragMoved` / `dragEnded` | `OutputEmitterRef<RssDragEvent<T>>` | — | Drag lifecycle events |
| `positionChange` | `OutputEmitterRef<RssDragPoint>` | — | Emits whenever `(x, y)` changes |
| `position()` / `isDragging()` | `Signal<RssDragPoint>` / `Signal<boolean>` | `{0,0}` / `false` | Reactive state signals |
| `setPosition(point)` / `reset()` | `void` | — | Programmatic offset control |

### `[rssDragHandle]` (`RssDragHandleDirective`, `exportAs: 'rssDragHandle'`)

| Input / Member | Type | Default | Description |
| :--- | :--- | :---: | :--- |
| `rssDragHandleDisabled` | `boolean` | `false` | Disables this handle as a drag initiator |
| `element` | `HTMLElement` | — | Underlying host element |

### `[rssDropList]` (`RssDropListDirective<T>`, `exportAs: 'rssDropList'`)

| Input / Output / Member | Type | Default | Description |
| :--- | :--- | :---: | :--- |
| `rssDropListId` | `string` | auto-generated | Identifier for `connectedTo` lookups |
| `rssDropListData` | `readonly T[]` | `[]` | Associated data array |
| `rssDropListConnectedTo` | `(string \| RssDropListRef)[] \| '*'` | `[]` | Target drop lists allowed to receive items (`RssDropListDirective` implements `RssDropListRef`) |
| `rssDropListOrientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Hit-testing axis for insert index calculation |
| `rssDropListDisabled` | `boolean` | `false` | Rejects all incoming drops |
| `rssDropListSortingDisabled` | `boolean` | `false` | Keeps item order fixed while still accepting drops |
| `rssDropListEnterPredicate` | `(drag, drop) => boolean \| null` | `null` | Custom filter for accepting/rejecting drags |
| `dropped` | `OutputEmitterRef<RssDragDropEvent<T>>` | — | Emitted when an item is dropped |
| `dragEntered` / `dragExited` | `OutputEmitterRef<RssDragEnterEvent<T>>` | — | Emitted when pointer enters/exits container |
| `id()` / `isDragOver()` / `dropIndex()` | `Signal` | — | Reactive container state |
| `isDropIndicatorAt(visualIndex)` | `boolean` | — | Helper to position insertion indicator lines accurately |

### `RssDragDropService` & `RssDragDropUtils`

- `RssDragDropService`: `activeDrag()`, `isDragging()`, `registerDropList()`, `unregisterDropList()`, `getDropLists()`, `getDropListById()`.
- `RssDragDropUtils`: `moveItemInArray()`, `transferArrayItem()`, `copyArrayItem()`, `snapToGrid()`, `clampPoint()`, `computeBoundaryLimits()`, `isPointInsideRect()`, `computeInsertIndex()`, `getDistance()`.

---

## 📄 License

MIT © [Rodrigo S. Santos](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-drag-drop/LICENSE)
