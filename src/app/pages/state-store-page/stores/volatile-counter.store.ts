import { Injectable } from '@angular/core';
import { StateStoreService } from 'rss-state-store';

@Injectable({
  providedIn: 'root',
})
export class VolatileCounterStore extends StateStoreService<number> {
  public readonly isEven = this.select((value) => value % 2 === 0);

  public constructor() {
    super('rss-app', 'volatile-counter', {
      storage: 'memory',
      initialEmit: false,
      ttlMs: null,
    });
  }

  public override initialState(): number {
    return 0;
  }

  public increment(silent = false): void {
    this.update((current) => current + 1, { emit: !silent });
  }

  public decrement(): void {
    this.update((current) => Math.max(0, current - 1));
  }
}
