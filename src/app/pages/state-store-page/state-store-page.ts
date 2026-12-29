import { CurrencyPipe, NgOptimizedImage, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { STATE_STORE_CODE_EXAMPLES, TabCodeExample } from './data/code-examples.data';
import { CartItem } from './models/cart.model';
import { SearchFiltersState } from './models/search-filters.model';
import { CartStore } from './stores/cart/cart.store';
import { FILTERS_DEMO_TTL_MS, SearchFiltersStore } from './stores/search-filters/search-filters.store';
import { UserSettingsStore } from './stores/user-settings/user-settings.store';
import { VolatileCounterStore } from './stores/volatile-counter/volatile-counter.store';

export type DemoTab = 'settings' | 'cart' | 'ttl' | 'memory';
type TtlStatusKey = 'initial' | 'saved' | 'expired' | 'valid' | 'cleared';

@Component({
  selector: 'app-state-store-page',
  imports: [NgOptimizedImage, TitleCasePipe, CurrencyPipe, FormsModule, JsonSection, CodeSnippet],
  templateUrl: './state-store-page.html',
  styleUrl: './state-store-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StateStorePage {
  protected readonly i18n = inject(PlaygroundI18nService);
  public readonly settingsStore = inject(UserSettingsStore);
  public readonly cartStore = inject(CartStore);
  public readonly filtersStore = inject(SearchFiltersStore);
  public readonly counterStore = inject(VolatileCounterStore);

  public readonly activeTab = signal<DemoTab>('settings');
  public readonly currentCodeExample = computed<TabCodeExample>(() => {
    const tab = this.activeTab();
    const base = STATE_STORE_CODE_EXAMPLES[tab];
    const titles = this.i18n.t().stateStore.codeTitles;
    const titleMap: Record<DemoTab, { storeTitle: string; usageTitle: string }> = {
      settings: { storeTitle: titles.settingsStore, usageTitle: titles.settingsUsage },
      cart: { storeTitle: titles.cartStore, usageTitle: titles.cartUsage },
      ttl: { storeTitle: titles.ttlStore, usageTitle: titles.ttlUsage },
      memory: { storeTitle: titles.memoryStore, usageTitle: titles.memoryUsage },
    };
    return {
      ...base,
      storeTitle: titleMap[tab].storeTitle,
      usageTitle: titleMap[tab].usageTitle,
    };
  });

  // Reactive metrics demonstrating `state$` vs `select$()` on tab 1
  public readonly stateEmissions = signal(0);
  public readonly themeEmissions = signal(0);

  // Dynamic contexts for tab 2 (`rss-app:1:shopping-cart`, `rss-app:2:shopping-cart`, ...)
  public readonly demoUsers = signal<string[]>(['1', '2', '3']);
  public readonly customKeyInput = signal('');
  public readonly catalog: readonly Omit<CartItem, 'quantity'>[] = [
    { id: 'angular-book', name: 'Guia Angular 21', price: 89.9 },
    { id: 'rxjs-course', name: 'Curso RxJS + Signals', price: 149.0 },
    { id: 'ts-stickers', name: 'Kit Adesivos TypeScript', price: 24.5 },
  ];
  protected readonly localizedCatalog = computed<readonly Omit<CartItem, 'quantity'>[]>(
    () => this.i18n.t().stateStore.cart.products,
  );
  public readonly activeCartUser = signal<string>('1');
  public readonly activeCartStorageKey = computed(
    () => `rss-app:${this.activeCartUser()}:shopping-cart`,
  );
  public readonly cartStorageRevision = signal(0);
  public readonly savedCartUsers = computed<Record<string, boolean>>(() => {
    this.cartStorageRevision();
    return Object.fromEntries(
      this.demoUsers().map((user) => [user, this.cartStore.hasCustomKey(user)]),
    );
  });

  // Helper state for tab 3 (15-second TTL)
  public readonly filtersTtlSeconds = FILTERS_DEMO_TTL_MS / 1000;
  public readonly filtersActiveInStorage = signal(false);
  private readonly ttlStatusKey = signal<TtlStatusKey>('initial');
  public readonly ttlStatusMessage = computed<string>(() => {
    const ttl = this.i18n.t().stateStore.ttl;
    switch (this.ttlStatusKey()) {
      case 'saved':
        return `${ttl.msgSavedPrefix} ${this.filtersTtlSeconds}${ttl.msgSavedSuffix}`;
      case 'expired':
        return ttl.msgExpired;
      case 'valid':
        return ttl.msgValid;
      case 'cleared':
        return ttl.msgCleared;
      default:
        return ttl.msgInitial;
    }
  });
  public readonly rawTtlStoragePayload = signal<unknown>(null);

  // Helper log for tab 4 (`storage: 'memory'` + `initialEmit: false` + `emit: false`)
  public readonly counterEmissionsLog = signal<number[]>([]);
  public readonly primitiveGuardMessage = signal<string | null>(null);

  public constructor() {
    this.cartStore.setCustomKey(this.activeCartUser());

    this.settingsStore.state$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.stateEmissions.update((count) => count + 1);
    });

    this.settingsStore
      .select$((state) => state.theme)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.themeEmissions.update((count) => count + 1);
      });

    this.counterStore.state$.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.counterEmissionsLog.update((log) => [...log, value]);
    });

    this.refreshTtlInspection();
  }

  public selectTab(tab: DemoTab): void {
    this.activeTab.set(tab);
    if (tab === 'ttl') {
      this.refreshTtlInspection();
    }
  }

  // --- Tab 2: Per-Context Cart (`customKey`) ---
  public switchCartUser(userId: string): void {
    const normalized = userId.trim();
    if (!normalized) {
      return;
    }
    if (!this.demoUsers().includes(normalized)) {
      this.demoUsers.update((list) => [...list, normalized]);
    }
    this.activeCartUser.set(normalized);
    this.cartStore.setCustomKey(normalized);
    this.cartStorageRevision.update((v) => v + 1);
  }

  public applyCustomKeyInput(): void {
    const nextKey = this.customKeyInput().trim();
    if (!nextKey) {
      return;
    }
    this.switchCartUser(nextKey);
    this.customKeyInput.set('');
  }

  public addToCart(product: Omit<CartItem, 'quantity'>): void {
    this.cartStore.addItem(product);
    this.cartStorageRevision.update((v) => v + 1);
  }

  public removeFromCart(productId: string): void {
    this.cartStore.removeItem(productId);
    this.cartStorageRevision.update((v) => v + 1);
  }

  public removeActiveUserCart(): void {
    this.cartStore.removeCustomKey(this.activeCartUser());
    this.cartStorageRevision.update((v) => v + 1);
  }

  public clearAllAppPrefix(): void {
    this.cartStore.clearPrefix();
    this.cartStorageRevision.update((v) => v + 1);
  }

  // --- Tab 3: Short TTL Filters ---
  public updateFilters(patch: Partial<SearchFiltersState>): void {
    this.filtersStore.updatePartialState(patch);
    this.ttlStatusKey.set('saved');
    this.refreshTtlInspection();
  }

  public checkTtlStatus(): void {
    const valid = this.filtersStore.hasCustomKey('');
    if (!valid) {
      this.filtersStore.setCustomKey('');
      this.ttlStatusKey.set('expired');
    } else {
      this.ttlStatusKey.set('valid');
    }
    this.refreshTtlInspection();
  }

  public clearFilters(): void {
    this.filtersStore.clearStore();
    this.ttlStatusKey.set('cleared');
    this.refreshTtlInspection();
  }

  public refreshTtlInspection(): void {
    this.filtersActiveInStorage.set(this.filtersStore.hasCustomKey(''));
    if (typeof window === 'undefined') {
      this.rawTtlStoragePayload.set(null);
      return;
    }
    const raw = window.localStorage.getItem('rss-app:search-filters');
    if (!raw) {
      this.rawTtlStoragePayload.set(null);
      return;
    }
    try {
      this.rawTtlStoragePayload.set(JSON.parse(raw) as unknown);
    } catch {
      this.rawTtlStoragePayload.set(raw);
    }
  }

  // --- Tab 4: In-Memory Volatile & Primitive State ---
  public testPrimitivePartialGuard(): void {
    try {
      this.counterStore.updatePartialState({} as Partial<number>);
    } catch (error) {
      this.primitiveGuardMessage.set(
        error instanceof Error
          ? error.message
          : this.i18n.t().stateStore.memory.primitiveGuardFallback,
      );
    }
  }

  public clearCounterLog(): void {
    this.counterEmissionsLog.set([]);
    this.primitiveGuardMessage.set(null);
  }
}
