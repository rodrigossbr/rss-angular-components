import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';
import {
  RssDragDropEvent,
  RssDragEnterEvent,
  RssDragOrientation,
  RssDropListEnterPredicate,
} from '../../models';
import { RssDragDropUtils } from '../../utils/rss-drag-drop.utils';
import { RssDragDirective } from '../rss-drag/rss-drag.directive';
import { RssDropListDirective } from './rss-drop-list.directive';

interface TaskItem {
  readonly id: string;
  readonly priority: 'high' | 'low';
}

class DropTestHelper {
  public static pointer(
    type: string,
    clientX: number,
    clientY: number,
    pointerId = 1,
  ): PointerEvent {
    const EventCtor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent;
    const ev = new EventCtor(type, {
      bubbles: true,
      cancelable: true,
      clientX,
      clientY,
      button: 0,
    });
    Object.defineProperty(ev, 'pointerId', { value: pointerId });
    Object.defineProperty(ev, 'pointerType', { value: 'mouse' });
    return ev as PointerEvent;
  }

  public static rect(left: number, top: number, width: number, height: number): DOMRect {
    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({}),
    };
  }
}

@Component({
  imports: [RssDropListDirective, RssDragDirective],
  template: `
    <div
      #listA="rssDropList"
      class="list-a"
      rssDropList
      [rssDropListId]="listAId()"
      [rssDropListData]="itemsA()"
      [rssDropListConnectedTo]="['list-b']"
      [rssDropListOrientation]="orientation()"
      [rssDropListSortingDisabled]="sortingDisabled()"
      (dropped)="onDropA($event)"
      (dragEntered)="entersA.push($event)"
      (dragExited)="exitsA.push($event)"
    >
      @for (item of itemsA(); track item.id) {
        <div class="item-a" rssDrag [rssDragData]="item">{{ item.id }}</div>
      }
    </div>

    <div
      #listB="rssDropList"
      class="list-b"
      rssDropList
      rssDropListId="list-b"
      [rssDropListData]="itemsB()"
      [rssDropListConnectedTo]="[listA]"
      [rssDropListDisabled]="disabledB()"
      [rssDropListEnterPredicate]="predicateB()"
      (dropped)="onDropB($event)"
    >
      @for (item of itemsB(); track item.id) {
        <div class="item-b" rssDrag [rssDragData]="item">{{ item.id }}</div>
      }
    </div>

    <div
      class="standalone"
      rssDrag
      [rssDragData]="{ id: 'free-1', priority: 'high' }"
      [rssDragConnectTo]="['list-b']"
    >
      Standalone
    </div>
  `,
})
class DropListHostComponent {
  public readonly listAId = signal('');
  public readonly orientation = signal<RssDragOrientation>('vertical');
  public readonly sortingDisabled = signal(false);
  public readonly disabledB = signal(false);
  public readonly predicateB = signal<RssDropListEnterPredicate<TaskItem> | null>(null);

  public readonly itemsA = signal<TaskItem[]>([
    { id: 'a1', priority: 'high' },
    { id: 'a2', priority: 'low' },
    { id: 'a3', priority: 'high' },
  ]);
  public readonly itemsB = signal<TaskItem[]>([{ id: 'b1', priority: 'high' }]);

  public readonly entersA: RssDragEnterEvent<TaskItem>[] = [];
  public readonly exitsA: RssDragEnterEvent<TaskItem>[] = [];
  public readonly dropsA: RssDragDropEvent<TaskItem>[] = [];
  public readonly dropsB: RssDragDropEvent<TaskItem>[] = [];

  public onDropA(event: RssDragDropEvent<TaskItem>): void {
    this.dropsA.push(event);
    const next = [...this.itemsA()];
    RssDragDropUtils.moveItemInArray(next, event.previousIndex, event.currentIndex);
    this.itemsA.set(next);
  }

  public onDropB(event: RssDragDropEvent<TaskItem>): void {
    this.dropsB.push(event);
  }
}

describe('RssDropListDirective', () => {
  it('assigns auto id and switches to explicit id, orientation, and disabled classes', () => {
    const fixture: ComponentFixture<DropListHostComponent> =
      TestBed.createComponent(DropListHostComponent);
    fixture.detectChanges();

    const lists = fixture.debugElement.queryAll(By.directive(RssDropListDirective));
    const listA = lists[0].injector.get(RssDropListDirective<TaskItem>);
    const listB = lists[1].injector.get(RssDropListDirective<TaskItem>);

    expect(listA.id()).toMatch(/^rss-drop-list-\d+$/);
    expect(listA.element.getAttribute('id')).toBe(listA.id());
    expect(listB.id()).toBe('list-b');

    fixture.componentInstance.listAId.set('custom-a');
    fixture.componentInstance.orientation.set('horizontal');
    fixture.componentInstance.disabledB.set(true);
    fixture.detectChanges();

    expect(listA.id()).toBe('custom-a');
    expect(listA.element.classList.contains('rss-drop-list-horizontal')).toBe(true);
    expect(listB.element.classList.contains('rss-drop-list-disabled')).toBe(true);
  });

  it('reorders items within the same list and renders accurate visual drop indicators', () => {
    const fixture = TestBed.createComponent(DropListHostComponent);
    fixture.detectChanges();

    const listADebug = fixture.debugElement.query(By.css('.list-a'));
    const listA = listADebug.injector.get(RssDropListDirective<TaskItem>);
    const hostEl = fixture.nativeElement as HTMLElement;
    const itemEls = hostEl.querySelectorAll('.item-a');

    vi.spyOn(listA.element, 'getBoundingClientRect').mockReturnValue(
      DropTestHelper.rect(0, 0, 200, 300),
    );
    vi.spyOn(itemEls[0], 'getBoundingClientRect').mockReturnValue(
      DropTestHelper.rect(0, 0, 200, 50),
    );
    vi.spyOn(itemEls[1], 'getBoundingClientRect').mockReturnValue(
      DropTestHelper.rect(0, 60, 200, 50),
    );
    vi.spyOn(itemEls[2], 'getBoundingClientRect').mockReturnValue(
      DropTestHelper.rect(0, 120, 200, 50),
    );

    expect(listA.isDropIndicatorAt(0)).toBe(false);

    // Drag item 0 (a1) down past item 2 (a3)
    itemEls[0].dispatchEvent(DropTestHelper.pointer('pointerdown', 100, 20));
    fixture.detectChanges();
    expect(listA.isDragOver()).toBe(true);
    expect(listA.dropIndex()).toBe(0);
    expect(listA.isDropIndicatorAt(0)).toBe(true);

    itemEls[0].dispatchEvent(DropTestHelper.pointer('pointermove', 100, 200));
    fixture.detectChanges();
    expect(listA.dropIndex()).toBe(2);
    expect(listA.isDropIndicatorAt(3)).toBe(true);
    expect(listA.isDropIndicatorAt(1)).toBe(false);

    itemEls[0].dispatchEvent(DropTestHelper.pointer('pointerup', 100, 200));
    fixture.detectChanges();

    expect(fixture.componentInstance.itemsA().map((x) => x.id)).toEqual(['a2', 'a3', 'a1']);
    expect(fixture.componentInstance.entersA).toHaveLength(1);
    expect(listA.isDragOver()).toBe(false);
    expect(listA.dropIndex()).toBe(-1);

    // Inside drop list, drag resets translation back to (0, 0)
    const firstDrag = fixture.debugElement
      .query(By.css('.item-a'))
      .injector.get(RssDragDirective<TaskItem>);
    expect(firstDrag.position()).toEqual({ x: 0, y: 0 });
  });

  it('respects sortingDisabled, disabled list, and enterPredicate across connected lists', () => {
    const fixture = TestBed.createComponent(DropListHostComponent);
    fixture.componentInstance.sortingDisabled.set(true);
    fixture.componentInstance.predicateB.set((drag) => drag.rssDragData()?.priority === 'high');
    fixture.detectChanges();

    const listA = fixture.debugElement
      .query(By.css('.list-a'))
      .injector.get(RssDropListDirective<TaskItem>);
    const listB = fixture.debugElement
      .query(By.css('.list-b'))
      .injector.get(RssDropListDirective<TaskItem>);
    const hostEl = fixture.nativeElement as HTMLElement;
    const itemsA = hostEl.querySelectorAll('.item-a');
    const standalone = hostEl.querySelector<HTMLElement>('.standalone');
    if (!standalone) {
      throw new Error('Expected .standalone element');
    }

    vi.spyOn(listA.element, 'getBoundingClientRect').mockReturnValue(
      DropTestHelper.rect(0, 0, 200, 300),
    );
    vi.spyOn(listB.element, 'getBoundingClientRect').mockReturnValue(
      DropTestHelper.rect(250, 0, 200, 300),
    );

    // sortingDisabled keeps index unchanged
    itemsA[1].dispatchEvent(DropTestHelper.pointer('pointerdown', 100, 50));
    expect(listA.dropIndex()).toBe(1);

    // Low priority item rejected by listB predicate
    itemsA[1].dispatchEvent(DropTestHelper.pointer('pointermove', 300, 50));
    expect(listB.isDragOver()).toBe(false);
    itemsA[1].dispatchEvent(DropTestHelper.pointer('pointerup', 300, 50));
    expect(fixture.componentInstance.dropsB).toHaveLength(0);

    // High priority item accepted by listB
    itemsA[0].dispatchEvent(DropTestHelper.pointer('pointerdown', 100, 10));
    itemsA[0].dispatchEvent(DropTestHelper.pointer('pointermove', 300, 50));
    expect(listB.isDragOver()).toBe(true);
    expect(listB.isDropIndicatorAt(1)).toBe(true);
    itemsA[0].dispatchEvent(DropTestHelper.pointer('pointerup', 300, 50));
    expect(fixture.componentInstance.dropsB).toHaveLength(1);
    expect(fixture.componentInstance.dropsB[0].previousContainer).toBe(listA);
    expect(fixture.componentInstance.dropsB[0].container).toBe(listB);

    // Standalone item connected via rssDragConnectTo
    standalone.dispatchEvent(DropTestHelper.pointer('pointerdown', 0, 0));
    standalone.dispatchEvent(DropTestHelper.pointer('pointermove', 300, 50));
    expect(listB.isDragOver()).toBe(true);
    standalone.dispatchEvent(DropTestHelper.pointer('pointerup', 300, 50));
    expect(fixture.componentInstance.dropsB).toHaveLength(2);
    expect(fixture.componentInstance.dropsB[1].previousContainer).toBeNull();

    // Disabled listB rejects even high priority items
    fixture.componentInstance.disabledB.set(true);
    fixture.detectChanges();
    expect(listB.canEnter(listA.getItems()[0])).toBe(false);
  });

  it('orders items using DOM position and handles getItemIndex for unknown items', () => {
    const fixture = TestBed.createComponent(DropListHostComponent);
    fixture.detectChanges();

    const listA = fixture.debugElement
      .query(By.css('.list-a'))
      .injector.get(RssDropListDirective<TaskItem>);
    const listB = fixture.debugElement
      .query(By.css('.list-b'))
      .injector.get(RssDropListDirective<TaskItem>);

    expect(listA.getItems().map((d) => (d.rssDragData() as TaskItem).id)).toEqual([
      'a1',
      'a2',
      'a3',
    ]);
    expect(listA.getItemIndex(listB.getItems()[0])).toBe(-1);
  });
});
