import type { RssDragDirective } from '../directives/rss-drag/rss-drag.directive';
import type { RssDragPoint } from './rss-drag-point.model';

/**
 * Payload emitted for drag lifecycle events (`dragStarted`, `dragMoved`, `dragEnded`).
 */
export interface RssDragEvent<T = unknown> {
  readonly source: RssDragDirective<T>;
  readonly data: T | undefined;
  readonly position: RssDragPoint;
  readonly delta: RssDragPoint;
  readonly pointerPosition: RssDragPoint;
  readonly event: PointerEvent;
}
