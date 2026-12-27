import { CurrencyPipe, NgOptimizedImage, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { STATE_STORE_CODE_EXAMPLES } from './data/code-examples.data';
import { CartItem } from './models/cart.model';
import { SearchFiltersState } from './models/search-filters.model';
import { CartStore } from './stores/cart/cart.store';
import { FILTERS_DEMO_TTL_MS, SearchFiltersStore } from './stores/search-filters/search-filters.store';
import { UserSettingsStore } from './stores/user-settings/user-settings.store';
import { VolatileCounterStore } from './stores/volatile-counter/volatile-counter.store';

export type DemoTab = 'settings' | 'cart' | 'ttl' | 'memory';

@Component({
  selector: 'app-state-store-page',
  imports: [NgOptimizedImage, TitleCasePipe, CurrencyPipe, FormsModule, JsonSection, CodeSnippet],
  templateUrl: './state-store-page.html',
  styleUrl: './state-store-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StateStorePage {
  public readonly settingsStore = inject(UserSettingsStore);
  public readonly cartStore = inject(CartStore);
  public readonly filtersStore = inject(SearchFiltersStore);
  public readonly counterStore = inject(VolatileCounterStore);

  public readonly activeTab = signal<DemoTab>('settings');
  public readonly currentCodeExample = computed(() => STATE_STORE_CODE_EXAMPLES[this.activeTab()]);

  // Métricas reativas para demonstrar `state$` vs `select$()` na aba 1
  public readonly stateEmissions = signal(0);
  public readonly themeEmissions = signal(0);

  // Contextos dinâmicos da aba 2 (`rss-app:1:shopping-cart`, `rss-app:2:shopping-cart`, ...)
  public readonly demoUsers = signal<string[]>(['1', '2', '3']);
  public readonly customKeyInput = signal('');
  public readonly catalog: readonly Omit<CartItem, 'quantity'>[] = [
    { id: 'angular-book', name: 'Guia Angular 21', price: 89.9 },
    { id: 'rxjs-course', name: 'Curso RxJS + Signals', price: 149.0 },
    { id: 'ts-stickers', name: 'Kit Adesivos TypeScript', price: 24.5 },
  ];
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

  // Estado auxiliar da aba 3 (TTL de 15 segundos)
  public readonly filtersTtlSeconds = FILTERS_DEMO_TTL_MS / 1000;
  public readonly filtersActiveInStorage = signal(false);
  public readonly ttlStatusMessage = signal(
    'Edite algum filtro para salvar no localStorage com expiração de 15 segundos.',
  );
  public readonly rawTtlStoragePayload = signal<unknown>(null);

  // Log auxiliar da aba 4 (`storage: 'memory'` + `initialEmit: false` + `emit: false`)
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

  // --- Aba 2: Carrinho por Contexto (`customKey`) ---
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

  // --- Aba 3: Filtros com TTL curto ---
  public updateFilters(patch: Partial<SearchFiltersState>): void {
    this.filtersStore.updatePartialState(patch);
    this.ttlStatusMessage.set(
      `Salvo no localStorage! Expira em ${this.filtersTtlSeconds}s a partir de agora.`,
    );
    this.refreshTtlInspection();
  }

  public checkTtlStatus(): void {
    const valid = this.filtersStore.hasCustomKey('');
    if (!valid) {
      // Recarrega o estado em memória para refletir o expurgo do item expirado
      this.filtersStore.setCustomKey('');
      this.ttlStatusMessage.set(
        'TTL expirado ou sem registro salvo — o dado foi purgado e o initialState() restaurado!',
      );
    } else {
      this.ttlStatusMessage.set('Registro ainda válido dentro do prazo de TTL!');
    }
    this.refreshTtlInspection();
  }

  public clearFilters(): void {
    this.filtersStore.clearStore();
    this.ttlStatusMessage.set('Store limpa do localStorage e restaurada para initialState().');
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

  // --- Aba 4: Estado Volátil em Memória & Primitivo ---
  public testPrimitivePartialGuard(): void {
    try {
      this.counterStore.updatePartialState({} as Partial<number>);
    } catch (error) {
      this.primitiveGuardMessage.set(
        error instanceof Error ? error.message : 'Erro capturado ao tentar merge em primitivo.',
      );
    }
  }

  public clearCounterLog(): void {
    this.counterEmissionsLog.set([]);
    this.primitiveGuardMessage.set(null);
  }
}
