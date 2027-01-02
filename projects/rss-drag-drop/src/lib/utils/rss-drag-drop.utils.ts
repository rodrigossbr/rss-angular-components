import { RssDragBounds, RssDragOrientation, RssDragPoint } from '../models';

/**
 * Pure static utilities for array reordering, cross-list transfers, snapping, clamping, and drop hit-testing.
 */
export class RssDragDropUtils {
  /**
   * Moves an item inside the same array in place, clamping indices to valid bounds.
   */
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
  public static moveItemInArray<T>(array: T[], fromIndex: number, toIndex: number): void {
    if (array.length === 0) {
      return;
    }

    const from = RssDragDropUtils.clampIndex(fromIndex, array.length - 1);
    const to = RssDragDropUtils.clampIndex(toIndex, array.length - 1);
    if (from === to) {
      return;
    }

    const [item] = array.splice(from, 1);
    array.splice(to, 0, item);
  }

  /**
   * Transfers an item from one array to another in place, clamping indices to valid bounds.
   */
  public static transferArrayItem<T>(
    currentArray: T[],
    targetArray: T[],
    currentIndex: number,
    targetIndex: number,
  ): void {
    if (currentArray.length === 0) {
      return;
    }

    const from = RssDragDropUtils.clampIndex(currentIndex, currentArray.length - 1);
    const to = RssDragDropUtils.clampIndex(targetIndex, targetArray.length);
    const [item] = currentArray.splice(from, 1);
    targetArray.splice(to, 0, item);
  }

  /**
   * Copies an item from a source array into a target array without removing it from the source.
   */
  public static copyArrayItem<T>(
    currentArray: readonly T[],
    targetArray: T[],
    currentIndex: number,
    targetIndex: number,
  ): void {
    if (currentArray.length === 0) {
      return;
    }

    const from = RssDragDropUtils.clampIndex(currentIndex, currentArray.length - 1);
    const to = RssDragDropUtils.clampIndex(targetIndex, targetArray.length);
    targetArray.splice(to, 0, currentArray[from]);
  }

  /**
   * Snaps a point to the nearest grid increment along X and Y.
   */
  public static snapToGrid(
    point: RssDragPoint,
    grid: number | RssDragPoint | null,
  ): RssDragPoint {
    if (grid === null) {
      return point;
    }

    const stepX = typeof grid === 'number' ? grid : grid.x;
    const stepY = typeof grid === 'number' ? grid : grid.y;

    return {
      x: stepX > 0 ? Math.round(point.x / stepX) * stepX : point.x,
      y: stepY > 0 ? Math.round(point.y / stepY) * stepY : point.y,
    };
  }

  /**
   * Clamps a point within the provided minimum/maximum translation bounds.
   */
  public static clampPoint(point: RssDragPoint, bounds: RssDragBounds | null): RssDragPoint {
    if (bounds === null) {
      return point;
    }

    return {
      x: Math.min(Math.max(point.x, bounds.minX), bounds.maxX),
      y: Math.min(Math.max(point.y, bounds.minY), bounds.maxY),
    };
  }

  /**
   * Computes allowed translation limits so `elementRect` stays inside `boundaryRect`.
   * If the element is larger than the boundary on an axis, it locks that axis to `currentPosition`.
   */
  public static computeBoundaryLimits(
    elementRect: DOMRect,
    boundaryRect: DOMRect,
    currentPosition: RssDragPoint,
  ): RssDragBounds {
    const rawMinX = currentPosition.x + (boundaryRect.left - elementRect.left);
    const rawMaxX = currentPosition.x + (boundaryRect.right - elementRect.right);
    const rawMinY = currentPosition.y + (boundaryRect.top - elementRect.top);
    const rawMaxY = currentPosition.y + (boundaryRect.bottom - elementRect.bottom);

    return {
      minX: rawMinX <= rawMaxX ? rawMinX : currentPosition.x,
      maxX: rawMinX <= rawMaxX ? rawMaxX : currentPosition.x,
      minY: rawMinY <= rawMaxY ? rawMinY : currentPosition.y,
      maxY: rawMinY <= rawMaxY ? rawMaxY : currentPosition.y,
    };
  }

  /**
   * Returns `true` when the pointer coordinate falls inside the given bounding rectangle.
   */
  public static isPointInsideRect(point: RssDragPoint, rect: DOMRect): boolean {
    return (
      point.x >= rect.left &&
      point.x <= rect.right &&
      point.y >= rect.top &&
      point.y <= rect.bottom
    );
  }

  /**
   * Computes the insertion index among resting item rects based on the pointer position and list orientation.
   */
  public static computeInsertIndex(
    pointer: RssDragPoint,
    itemRects: readonly DOMRect[],
    orientation: RssDragOrientation,
  ): number {
    for (let i = 0; i < itemRects.length; i++) {
      const rect = itemRects[i];
      if (orientation === 'horizontal') {
        const centerX = rect.left + rect.width / 2;
        if (pointer.x < centerX) {
          return i;
        }
      } else {
        const centerY = rect.top + rect.height / 2;
        if (pointer.y < centerY) {
          return i;
        }
      }
    }

    return itemRects.length;
  }

  /**
   * Computes the Euclidean distance between two points.
   */
  public static getDistance(from: RssDragPoint, to: RssDragPoint): number {
    return Math.hypot(to.x - from.x, to.y - from.y);
  }

  private static clampIndex(index: number, max: number): number {
    return Math.max(0, Math.min(index, max));
  }
}
