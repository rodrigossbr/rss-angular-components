import type { RssDragDirective } from '../directives/rss-drag/rss-drag.directive';
import type { RssDropListDirective } from '../directives/rss-drop-list/rss-drop-list.directive';

/**
 * Predicate function evaluated to determine whether a dragged item is allowed to enter a drop list.
 */
export type RssDropListEnterPredicate<T = unknown> = (
  drag: RssDragDirective<T>,
  drop: RssDropListDirective<T>,
) => boolean;
