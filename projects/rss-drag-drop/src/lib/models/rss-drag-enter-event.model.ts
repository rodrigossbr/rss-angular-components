import type { RssDragDirective } from '../directives/rss-drag/rss-drag.directive';
import type { RssDropListDirective } from '../directives/rss-drop-list/rss-drop-list.directive';

/**
 * Payload emitted by `[rssDropList]` when a dragged item enters or leaves the container.
 */
export interface RssDragEnterEvent<T = unknown> {
  readonly item: RssDragDirective<T>;
  readonly container: RssDropListDirective<T>;
  readonly currentIndex: number;
}
