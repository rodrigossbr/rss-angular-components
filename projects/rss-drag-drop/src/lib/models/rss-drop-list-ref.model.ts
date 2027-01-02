import type { Signal } from '@angular/core';

/**
 * Minimal structural reference accepted by `rssDropListConnectedTo` and `rssDragConnectTo`.
 * Avoids generic variance mismatches when connecting typed `RssDropListDirective<T>` instances.
 */
export interface RssDropListRef {
  readonly id: Signal<string>;
  readonly element: HTMLElement;
}
