import { describe, expect, it, vi } from 'vitest';
import type { RssDragDirective } from '../../directives/rss-drag/rss-drag.directive';
import type { RssDropListDirective } from '../../directives/rss-drop-list/rss-drop-list.directive';
import { RssDragDropService } from './rss-drag-drop.service';

class MockFactory {
  public static createDrag(
    data: unknown,
    connectTo: readonly (string | RssDropListDirective)[] | '*' | null = null,
  ): RssDragDirective {
    return {
      rssDragData: () => data,
      rssDragConnectTo: () => connectTo,
    } as unknown as RssDragDirective;
  }

  public static createDropList(
    id: string,
    rect: DOMRect,
    options: {
      connectedTo?: readonly (string | RssDropListDirective)[] | '*';
      canEnter?: boolean;
      dropIndex?: number;
      itemIndex?: number;
    } = {},
  ): {
    list: RssDropListDirective;
    setHoverState: ReturnType<typeof vi.fn>;
    emitEnter: ReturnType<typeof vi.fn>;
    emitExit: ReturnType<typeof vi.fn>;
    emitDrop: ReturnType<typeof vi.fn>;
  } {
    const setHoverState = vi.fn();
    const emitEnter = vi.fn();
    const emitExit = vi.fn();
    const emitDrop = vi.fn();
    const list = {
      id: () => id,
      element: { getBoundingClientRect: () => rect },
      rssDropListConnectedTo: () => options.connectedTo ?? [],
      getItemIndex: () => options.itemIndex ?? 0,
      canEnter: () => options.canEnter ?? true,
      computeDropIndex: () => options.dropIndex ?? 0,
      setHoverState,
      emitEnter,
      emitExit,
      emitDrop,
    } as unknown as RssDropListDirective;

    return { list, setHoverState, emitEnter, emitExit, emitDrop };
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

describe('RssDragDropService', () => {
  it('registers, queries, and unregisters drop lists cleanly', () => {
    const service = new RssDragDropService();
    const a = MockFactory.createDropList('list-a', MockFactory.rect(0, 0, 100, 100));

    service.registerDropList(a.list);
    expect(service.getDropLists()).toEqual([a.list]);
    expect(service.getDropListById('list-a')).toBe(a.list);
    expect(service.getDropListById('missing')).toBeUndefined();

    service.unregisterDropList(a.list);
    expect(service.getDropLists()).toEqual([]);
  });

  it('tracks pure free drag without reading drop list rects', () => {
    const service = new RssDragDropService();
    const drag = MockFactory.createDrag('payload', null);
    const rectSpy = vi.fn(() => MockFactory.rect(0, 0, 200, 200));
    const list = {
      id: () => 'a',
      element: { getBoundingClientRect: rectSpy },
      rssDropListConnectedTo: () => [],
      getItemIndex: () => 0,
      canEnter: () => true,
      computeDropIndex: () => 0,
      setHoverState: vi.fn(),
      emitEnter: vi.fn(),
      emitExit: vi.fn(),
      emitDrop: vi.fn(),
    } as unknown as RssDropListDirective;

    service.registerDropList(list);
    service.startDrag(drag, null, { x: 10, y: 10 });
    expect(service.isDragging()).toBe(true);

    service.updateDrag({ x: 40, y: 50 });
    expect(rectSpy).not.toHaveBeenCalled();
    expect(service.activeDrag()?.pointerPosition).toEqual({ x: 40, y: 50 });

    expect(service.endDrag({ x: 40, y: 50 }, { x: 30, y: 40 }, false)).toBe(false);
    expect(service.isDragging()).toBe(false);
    expect(service.endDrag({ x: 0, y: 0 }, { x: 0, y: 0 }, false)).toBe(false);
  });

  it('handles updateDrag gracefully when idle', () => {
    const service = new RssDragDropService();
    service.updateDrag({ x: 10, y: 20 });
    expect(service.activeDrag()).toBeNull();
  });

  it('coordinates enter, index update, exit, and drop across connected lists', () => {
    const service = new RssDragDropService();
    const source = MockFactory.createDropList('source', MockFactory.rect(0, 0, 100, 200), {
      connectedTo: ['target', 'missing-id'],
      itemIndex: 1,
      dropIndex: 1,
    });
    const target = MockFactory.createDropList('target', MockFactory.rect(120, 0, 100, 200), {
      dropIndex: 2,
    });
    const drag = MockFactory.createDrag({ id: 42 });

    service.registerDropList(source.list);
    service.registerDropList(target.list);

    service.startDrag(drag, source.list, { x: 50, y: 50 });
    expect(source.emitEnter).toHaveBeenCalledTimes(1);
    expect(source.setHoverState).toHaveBeenLastCalledWith(true, 1);

    // Move inside same container with updated index
    target.list.computeDropIndex = () => 3;
    source.list.computeDropIndex = () => 0;
    service.updateDrag({ x: 50, y: 10 });
    expect(source.setHoverState).toHaveBeenLastCalledWith(true, 0);

    // Move into connected target list
    service.updateDrag({ x: 150, y: 60 });
    expect(source.emitExit).toHaveBeenCalledTimes(1);
    expect(source.setHoverState).toHaveBeenLastCalledWith(false, -1);
    expect(target.emitEnter).toHaveBeenCalledTimes(1);
    expect(target.setHoverState).toHaveBeenLastCalledWith(true, 3);

    // Drop on target
    const dropped = service.endDrag({ x: 150, y: 60 }, { x: 100, y: 10 }, false);
    expect(dropped).toBe(true);
    expect(target.emitDrop).toHaveBeenCalledWith({
      item: drag,
      data: { id: 42 },
      previousContainer: source.list,
      container: target.list,
      previousIndex: 1,
      currentIndex: 3,
      isPointerOverContainer: true,
      distance: { x: 100, y: 10 },
      dropPoint: { x: 150, y: 60 },
    });
    expect(target.setHoverState).toHaveBeenLastCalledWith(false, -1);
  });

  it('prefers the smallest overlapping container and respects canEnter and wildcard connectTo', () => {
    const service = new RssDragDropService();
    const outer = MockFactory.createDropList('outer', MockFactory.rect(0, 0, 300, 300), {
      dropIndex: 0,
    });
    const inner = MockFactory.createDropList('inner', MockFactory.rect(20, 20, 80, 80), {
      dropIndex: 1,
    });
    const blocked = MockFactory.createDropList('blocked', MockFactory.rect(30, 30, 40, 40), {
      canEnter: false,
    });
    const drag = MockFactory.createDrag('item', '*');

    service.registerDropList(outer.list);
    service.registerDropList(inner.list);
    service.registerDropList(blocked.list);

    service.startDrag(drag, null, { x: 40, y: 40 });
    expect(blocked.emitEnter).not.toHaveBeenCalled();
    expect(inner.emitEnter).toHaveBeenCalledTimes(1);
    expect(outer.emitEnter).not.toHaveBeenCalled();

    // Cancelled drop emits no dropped event
    expect(service.endDrag({ x: 40, y: 40 }, { x: 0, y: 0 }, true)).toBe(false);
    expect(inner.emitDrop).not.toHaveBeenCalled();
    expect(inner.setHoverState).toHaveBeenLastCalledWith(false, -1);
  });

  it('supports direct directive refs in connectTo and cleans active references on unregister', () => {
    const service = new RssDragDropService();
    const target = MockFactory.createDropList('ref-target', MockFactory.rect(0, 0, 100, 100));
    const drag = MockFactory.createDrag('x', [target.list]);

    service.registerDropList(target.list);
    service.startDrag(drag, null, { x: 20, y: 20 });
    expect(service.activeDrag()?.hoveredContainer).toBe(target.list);

    service.unregisterDropList(target.list);
    expect(service.activeDrag()?.hoveredContainer).toBeNull();
    expect(service.activeDrag()?.dropIndex).toBe(-1);

    const source = MockFactory.createDropList('src', MockFactory.rect(0, 0, 100, 100));
    service.registerDropList(source.list);
    service.startDrag(drag, source.list, { x: 20, y: 20 });
    service.unregisterDropList(source.list);
    expect(service.activeDrag()?.sourceContainer).toBeNull();
  });
});
