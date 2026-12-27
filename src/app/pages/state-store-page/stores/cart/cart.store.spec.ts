import { TestBed } from '@angular/core/testing';
import { CartStore } from './cart.store';

describe('CartStore', () => {
  let store: CartStore;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(CartStore);
    store.clearStore();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('should add, increment duplicate items, compute totals, and remove items', () => {
    const book = { id: 'book', name: 'Angular Guide', price: 100 };
    const sticker = { id: 'sticker', name: 'TS Sticker', price: 25 };

    store.addItem(book);
    store.addItem(sticker);
    store.addItem(book);

    expect(store.items()).toHaveLength(2);
    expect(store.totalItems()).toBe(3);
    expect(store.totalAmount()).toBe(225);

    store.removeItem('book');
    expect(store.items()).toHaveLength(1);
    expect(store.totalItems()).toBe(1);
    expect(store.totalAmount()).toBe(25);
  });
});
