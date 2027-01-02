import type { RssDragDirective } from '../directives/rss-drag/rss-drag.directive';
import type { RssDropListDirective } from '../directives/rss-drop-list/rss-drop-list.directive';
import type { RssDragPoint } from './rss-drag-point.model';

/**
 * Snapshot of the currently active drag operation tracked by `RssDragDropService`.
 */
export interface RssDragActiveState<T = unknown> {
  readonly item: RssDragDirective<T>;
  readonly sourceContainer: RssDropListDirective<T> | null;
  readonly sourceIndex: number;
  readonly hoveredContainer: RssDropListDirective<T> | null;
  readonly dropIndex: number;
  readonly pointerPosition: RssDragPoint;
}
