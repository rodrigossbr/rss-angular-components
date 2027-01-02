import type { RssDragDirective } from '../directives/rss-drag/rss-drag.directive';
import type { RssDropListDirective } from '../directives/rss-drop-list/rss-drop-list.directive';
import type { RssDragPoint } from './rss-drag-point.model';

/**
 * Payload emitted by `[rssDropList]` when an item is dropped inside it.
 */
export interface RssDragDropEvent<T = unknown> {
  readonly item: RssDragDirective<T>;
  readonly data: T | undefined;
  readonly previousContainer: RssDropListDirective<T> | null;
  readonly container: RssDropListDirective<T>;
  readonly previousIndex: number;
  readonly currentIndex: number;
  readonly isPointerOverContainer: boolean;
  readonly distance: RssDragPoint;
  readonly dropPoint: RssDragPoint;
}
