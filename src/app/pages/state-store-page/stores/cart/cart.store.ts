import { Injectable } from '@angular/core';
import { StateStoreService } from 'rss-state-store';
import { CartItem, CartState } from '../../models/cart.model';

@Injectable({
  providedIn: 'root',
})
export class CartStore extends StateStoreService<CartState> {
  public readonly items = this.select((state) => state.items);
  public readonly totalItems = this.select((state) =>
    state.items.reduce((acc, item) => acc + item.quantity, 0),
  );
  public readonly totalAmount = this.select((state) =>
    state.items.reduce((acc, item) => acc + item.price * item.quantity, 0),
  );

  public constructor() {
    // Herda `storage: 'session'` e `onError` configurados globalmente via `provideStateStoreConfig()`
    super('rss-app', 'shopping-cart');
  }

  public override initialState(): CartState {
    return { items: [] };
  }

  public addItem(product: Omit<CartItem, 'quantity'>): void {
    this.update((current) => {
      const existing = current.items.find((i) => i.id === product.id);
      if (existing) {
        return {
          items: current.items.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + 1 } : { ...i },
          ),
        };
      }
      return {
        items: [...current.items.map((i) => ({ ...i })), { ...product, quantity: 1 }],
      };
    });
  }

  public removeItem(productId: string): void {
    this.update((current) => ({
      items: current.items.filter((i) => i.id !== productId).map((i) => ({ ...i })),
    }));
  }
}
