<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-drag-drop/logo.png" alt="@rssbr/drag-drop Logo" width="200" />
  <h1>@rssbr/drag-drop</h1>
  <p><strong>Biblioteca Angular zero-dependency e SSR-safe de drag-and-drop e arraste livre baseada em Pointer Events e Signals — suporta arraste livre, handles, limites, snap em grade, drop zones, listas ordenáveis e quadros Kanban conectados</strong></p>

  <p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-drag-drop/README.md">Read in English</a></p>

  [![npm version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)](https://www.npmjs.com/package/@rssbr/drag-drop)
  [![npm](https://img.shields.io/badge/npm-@rssbr/drag--drop-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/drag-drop)
  [![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/drag-drop?lang=pt)
  [![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-drag-drop/LICENSE)
</div>

---

## ✨ Por que `@rssbr/drag-drop`?

- **Zero Dependências**: usa Pointer Events nativos (`mouse`, `touch`, `pen`) e `translate3d()` para movimento suave a 60 FPS — tree-shakeable (`sideEffects: false`) e 100% SSR-safe.
- **Arraste Livre de Primeira Classe**: use `[rssDrag]` isolado, sem nenhuma drop list, para painéis flutuantes, cards ou widgets — com `[rssDragHandle]`, limite (`selector | HTMLElement | 'viewport'`), trava de eixo (`'x' | 'y'`), snap em grade, threshold e métodos `setPosition()` / `reset()`.
- **Drop Zones, Listas Ordenáveis e Kanban**: combine `[rssDropList]` e `[rssDrag]` para reordenação vertical ou horizontal, arraste de itens soltos para zonas (`rssDragConnectTo`), transferência entre colunas conectadas (`rssDropListConnectedTo`), predicado de entrada e indicador visual (`isDropIndicatorAt()`).
- **Signals & Zoneless Ready**: signals reativos `position()`, `isDragging()`, `isDragOver()`, `dropIndex()` e `activeDrag()` — compatível com Angular 17 ao 22.
- **Utilitários Estáticos Limpos**: `RssDragDropUtils.moveItemInArray()`, `transferArrayItem()` e `copyArrayItem()` com clamp automático de índices.

---

## 📦 Instalação

```bash
npm install @rssbr/drag-drop
```

---

## 🚀 Início Rápido

### 1. Arraste Livre (`[rssDrag]` + `[rssDragHandle]` + Limite + Grade)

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
        <div class="card-header" rssDragHandle>⋮⋮ Arraste aqui</div>
        <p>Posição: {{ card.position().x }}, {{ card.position().y }}</p>
        <button type="button" (click)="card.reset()">Resetar</button>
      </div>
    </div>
  `,
})
export class FreeDragDemoComponent {}
```

### 2. Item Solto → Drop Zone (`rssDragConnectTo` + Predicado)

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
      Solte chips de alta prioridade aqui
    </div>
  `,
})
export class DropZoneDemoComponent {
  protected readonly chip: Chip = { id: 'URGENTE', priority: 'high' };
  protected readonly onlyHighPriority = (drag: RssDragDirective<Chip>): boolean =>
    drag.rssDragData()?.priority === 'high';

  protected onDrop(event: RssDragDropEvent<Chip>): void {
    console.log('Item solto:', event.data);
  }
}
```

### 3. Lista Ordenável (`[rssDropList]` + `RssDragDropUtils.moveItemInArray`)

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
  protected readonly items = signal(['Um', 'Dois', 'Três']);

  protected onReorder(event: RssDragDropEvent<string>): void {
    const next = [...this.items()];
    RssDragDropUtils.moveItemInArray(next, event.previousIndex, event.currentIndex);
    this.items.set(next);
  }
}
```

### 4. Quadro Kanban Conectado (`transferArrayItem`)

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
  protected readonly todoItems = signal(['Escrever testes', 'Publicar v1.0']);
  protected readonly doneItems = signal(['Definir API']);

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

## 📚 Referência da API

### `[rssDrag]` (`RssDragDirective<T>`, `exportAs: 'rssDrag'`)

| Input / Output / Membro | Tipo | Padrão | Descrição |
| :--- | :--- | :---: | :--- |
| `rssDragData` | `T \| undefined` | `undefined` | Payload opcional associado aos eventos |
| `rssDragDisabled` | `boolean` | `false` | Desabilita o arraste |
| `rssDragLockAxis` | `'x' \| 'y' \| null` | `null` | Trava o movimento em um eixo |
| `rssDragBoundary` | `string \| HTMLElement \| 'viewport' \| null` | `null` | Limita o movimento ao container ou viewport |
| `rssDragGrid` | `number \| RssDragPoint \| null` | `null` | Aplica snap em incrementos de grade |
| `rssDragThreshold` | `number` | `0` | Distância mínima em px antes de iniciar o arraste |
| `rssDragAutoTransform` | `boolean` | `true` | Aplica `translate3d(x, y, 0)` automaticamente |
| `rssDragResetOnDrop` | `boolean \| null` | `null` | Padrão `false` no modo livre e `true` dentro de `[rssDropList]` |
| `rssDragConnectTo` | `(string \| RssDropListRef)[] \| '*' \| null` | `null` | Conecta item solto a drop list(s) (`RssDropListDirective` implementa `RssDropListRef`) |
| `rssDragInitialPosition` | `RssDragPoint \| null` | `null` | Deslocamento `(x, y)` inicial |
| `dragStarted` / `dragMoved` / `dragEnded` | `OutputEmitterRef<RssDragEvent<T>>` | — | Eventos de ciclo de vida |
| `positionChange` | `OutputEmitterRef<RssDragPoint>` | — | Emitido quando `(x, y)` muda |
| `position()` / `isDragging()` | `Signal<RssDragPoint>` / `Signal<boolean>` | `{0,0}` / `false` | Signals de estado |
| `setPosition(point)` / `reset()` | `void` | — | Controle programático da posição |

### `[rssDragHandle]` (`RssDragHandleDirective`, `exportAs: 'rssDragHandle'`)

| Input / Membro | Tipo | Padrão | Descrição |
| :--- | :--- | :---: | :--- |
| `rssDragHandleDisabled` | `boolean` | `false` | Desabilita este handle como iniciador de arraste |
| `element` | `HTMLElement` | — | Elemento HTML do handle |

### `[rssDropList]` (`RssDropListDirective<T>`, `exportAs: 'rssDropList'`)

| Input / Output / Membro | Tipo | Padrão | Descrição |
| :--- | :--- | :---: | :--- |
| `rssDropListId` | `string` | gerado | Identificador usado em `connectedTo` |
| `rssDropListData` | `readonly T[]` | `[]` | Array de dados associado ao container |
| `rssDropListConnectedTo` | `(string \| RssDropListRef)[] \| '*'` | `[]` | Listas conectadas para transferência (`RssDropListDirective` implementa `RssDropListRef`) |
| `rssDropListOrientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Eixo usado no cálculo do índice de inserção |
| `rssDropListDisabled` | `boolean` | `false` | Bloqueia qualquer drop |
| `rssDropListSortingDisabled` | `boolean` | `false` | Mantém a ordem fixa enquanto aceita drops |
| `rssDropListEnterPredicate` | `(drag, drop) => boolean \| null` | `null` | Regra customizada para aceitar/rejeitar itens |
| `dropped` | `OutputEmitterRef<RssDragDropEvent<T>>` | — | Emitido quando um item é solto |
| `dragEntered` / `dragExited` | `OutputEmitterRef<RssDragEnterEvent<T>>` | — | Emitido ao entrar/sair do container |
| `id()` / `isDragOver()` / `dropIndex()` | `Signal` | — | Estado reativo do container |
| `isDropIndicatorAt(visualIndex)` | `boolean` | — | Auxilia a exibir a linha indicadora na posição exata |

### `RssDragDropService` & `RssDragDropUtils`

- `RssDragDropService`: `activeDrag()`, `isDragging()`, `registerDropList()`, `unregisterDropList()`, `getDropLists()`, `getDropListById()`.
- `RssDragDropUtils`: `moveItemInArray()`, `transferArrayItem()`, `copyArrayItem()`, `snapToGrid()`, `clampPoint()`, `computeBoundaryLimits()`, `isPointInsideRect()`, `computeInsertIndex()`, `getDistance()`.

---

## 📄 Licença

MIT © [Rodrigo S. Santos](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-drag-drop/LICENSE)
