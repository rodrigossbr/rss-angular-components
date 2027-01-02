import { describe, expect, it } from 'vitest';
import { RssDragDropUtils } from './rss-drag-drop.utils';

class TestRectFactory {
  public static create(left: number, top: number, width: number, height: number): DOMRect {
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

describe('RssDragDropUtils', () => {
  describe('moveItemInArray', () => {
    it('moves item forward and backward in place', () => {
      const items = ['a', 'b', 'c', 'd'];
      RssDragDropUtils.moveItemInArray(items, 0, 2);
      expect(items).toEqual(['b', 'c', 'a', 'd']);

      RssDragDropUtils.moveItemInArray(items, 3, 1);
      expect(items).toEqual(['b', 'd', 'c', 'a']);
    });

    it('clamps out-of-bounds indices and ignores empty or same-index moves', () => {
      const empty: string[] = [];
      RssDragDropUtils.moveItemInArray(empty, 0, 1);
      expect(empty).toEqual([]);

      const items = ['a', 'b', 'c'];
      RssDragDropUtils.moveItemInArray(items, 1, 1);
      expect(items).toEqual(['a', 'b', 'c']);

      RssDragDropUtils.moveItemInArray(items, -5, 99);
      expect(items).toEqual(['b', 'c', 'a']);
    });
  });

  describe('transferArrayItem', () => {
    it('transfers items between arrays and clamps indices', () => {
      const source = ['a', 'b', 'c'];
      const target = ['x'];

      RssDragDropUtils.transferArrayItem(source, target, 1, 0);
      expect(source).toEqual(['a', 'c']);
      expect(target).toEqual(['b', 'x']);

      RssDragDropUtils.transferArrayItem(source, target, 99, 99);
      expect(source).toEqual(['a']);
      expect(target).toEqual(['b', 'x', 'c']);
    });

    it('does nothing when source array is empty', () => {
      const source: string[] = [];
      const target = ['x'];
      RssDragDropUtils.transferArrayItem(source, target, 0, 0);
      expect(source).toEqual([]);
      expect(target).toEqual(['x']);
    });
  });

  describe('copyArrayItem', () => {
    it('copies item without mutating source array', () => {
      const source = ['a', 'b', 'c'];
      const target = ['x'];

      RssDragDropUtils.copyArrayItem(source, target, 2, 1);
      expect(source).toEqual(['a', 'b', 'c']);
      expect(target).toEqual(['x', 'c']);

      RssDragDropUtils.copyArrayItem([], target, 0, 0);
      expect(target).toEqual(['x', 'c']);
    });
  });

  describe('snapToGrid', () => {
    it('returns original point when grid is null or non-positive', () => {
      expect(RssDragDropUtils.snapToGrid({ x: 13, y: 27 }, null)).toEqual({ x: 13, y: 27 });
      expect(RssDragDropUtils.snapToGrid({ x: 13, y: 27 }, 0)).toEqual({ x: 13, y: 27 });
      expect(RssDragDropUtils.snapToGrid({ x: 13, y: 27 }, { x: -5, y: 10 })).toEqual({
        x: 13,
        y: 30,
      });
    });

    it('snaps with numeric and per-axis grid increments', () => {
      expect(RssDragDropUtils.snapToGrid({ x: 26, y: 34 }, 20)).toEqual({ x: 20, y: 40 });
      expect(RssDragDropUtils.snapToGrid({ x: 26, y: 34 }, { x: 10, y: 25 })).toEqual({
        x: 30,
        y: 25,
      });
    });
  });

  describe('clampPoint & computeBoundaryLimits', () => {
    it('clamps points within bounds and passes through when bounds is null', () => {
      expect(RssDragDropUtils.clampPoint({ x: 100, y: -50 }, null)).toEqual({ x: 100, y: -50 });
      expect(
        RssDragDropUtils.clampPoint({ x: 100, y: -50 }, { minX: 0, maxX: 50, minY: -20, maxY: 20 }),
      ).toEqual({ x: 50, y: -20 });
    });

    it('computes limits for normal and oversized elements', () => {
      const el = TestRectFactory.create(50, 60, 100, 40);
      const container = TestRectFactory.create(20, 20, 300, 200);
      expect(RssDragDropUtils.computeBoundaryLimits(el, container, { x: 10, y: 5 })).toEqual({
        minX: -20,
        maxX: 180,
        minY: -35,
        maxY: 125,
      });

      const oversized = TestRectFactory.create(0, 0, 500, 400);
      expect(RssDragDropUtils.computeBoundaryLimits(oversized, container, { x: 7, y: 9 })).toEqual(
        {
          minX: 7,
          maxX: 7,
          minY: 9,
          maxY: 9,
        },
      );
    });
  });

  describe('geometry helpers', () => {
    it('checks point containment inside a rect', () => {
      const rect = TestRectFactory.create(10, 20, 100, 50);
      expect(RssDragDropUtils.isPointInsideRect({ x: 10, y: 20 }, rect)).toBe(true);
      expect(RssDragDropUtils.isPointInsideRect({ x: 110, y: 70 }, rect)).toBe(true);
      expect(RssDragDropUtils.isPointInsideRect({ x: 9, y: 30 }, rect)).toBe(false);
      expect(RssDragDropUtils.isPointInsideRect({ x: 50, y: 71 }, rect)).toBe(false);
    });

    it('computes insert index for vertical and horizontal orientations', () => {
      const vertical = [
        TestRectFactory.create(0, 0, 100, 40),
        TestRectFactory.create(0, 50, 100, 40),
        TestRectFactory.create(0, 100, 100, 40),
      ];
      expect(RssDragDropUtils.computeInsertIndex({ x: 10, y: 10 }, vertical, 'vertical')).toBe(0);
      expect(RssDragDropUtils.computeInsertIndex({ x: 10, y: 60 }, vertical, 'vertical')).toBe(1);
      expect(RssDragDropUtils.computeInsertIndex({ x: 10, y: 110 }, vertical, 'vertical')).toBe(2);
      expect(RssDragDropUtils.computeInsertIndex({ x: 10, y: 200 }, vertical, 'vertical')).toBe(3);

      const horizontal = [
        TestRectFactory.create(0, 0, 80, 40),
        TestRectFactory.create(90, 0, 80, 40),
      ];
      expect(RssDragDropUtils.computeInsertIndex({ x: 20, y: 10 }, horizontal, 'horizontal')).toBe(
        0,
      );
      expect(RssDragDropUtils.computeInsertIndex({ x: 100, y: 10 }, horizontal, 'horizontal')).toBe(
        1,
      );
      expect(RssDragDropUtils.computeInsertIndex({ x: 200, y: 10 }, horizontal, 'horizontal')).toBe(
        2,
      );
      expect(RssDragDropUtils.computeInsertIndex({ x: 10, y: 10 }, [], 'vertical')).toBe(0);
    });

    it('computes Euclidean distance', () => {
      expect(RssDragDropUtils.getDistance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    });
  });
});
