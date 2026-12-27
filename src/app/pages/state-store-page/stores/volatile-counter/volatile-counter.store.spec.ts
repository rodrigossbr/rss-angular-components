import { TestBed } from '@angular/core/testing';
import { VolatileCounterStore } from './volatile-counter.store';

describe('VolatileCounterStore', () => {
  let store: VolatileCounterStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(VolatileCounterStore);
    store.resetState();
  });

  it('should increment (normal and silent), decrement with floor at 0, and compute isEven', () => {
    expect(store.state()).toBe(0);
    expect(store.isEven()).toBe(true);

    store.decrement();
    expect(store.state()).toBe(0);

    store.increment();
    expect(store.state()).toBe(1);
    expect(store.isEven()).toBe(false);

    store.increment(true);
    expect(store.state()).toBe(2);
    expect(store.isEven()).toBe(true);

    store.decrement();
    expect(store.state()).toBe(1);
  });
});
