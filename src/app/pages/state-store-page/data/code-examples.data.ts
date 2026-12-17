export interface TabCodeExample {
  readonly storeTitle: string;
  readonly storeCode: string;
  readonly usageTitle: string;
  readonly usageCode: string;
  readonly usageLanguage: string;
}

export const STATE_STORE_CODE_EXAMPLES = {
  settings: {
    storeTitle: 'user-settings.store.ts — localStorage permanente + syncTabs + Signal selector',
    storeCode: `import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';

export interface UserSettings {
  theme: 'light' | 'dark';
  username: string;
  notificationsEnabled: boolean;
}

@Injectable({ providedIn: 'root' })
export class UserSettingsStore extends StateStoreService<UserSettings> {
  // Seletor Signal computado e 100% lazy
  public readonly theme = this.select((state) => state.theme);

  public constructor() {
    super('rss-app', 'user-settings', {
      storage: 'local',
      ttlMs: null,    // Permanente (grava JSON puro sem envelope)
      syncTabs: true, // Sincroniza automaticamente entre abas
    });
  }

  public override initialState(): UserSettings {
    return { theme: 'light', username: 'Visitante', notificationsEnabled: true };
  }

  public toggleTheme(): void {
    this.update((curr) => ({
      ...curr,
      theme: curr.theme === 'light' ? 'dark' : 'light',
    }));
  }
}`,
    usageTitle: 'Uso no Componente — Signals (state / select) + RxJS (select$)',
    usageCode: `// No componente TypeScript:
public readonly settingsStore = inject(UserSettingsStore);

// RxJS com distinctUntilChanged: só emite quando \`theme\` mudar!
this.settingsStore.select$((s) => s.theme)
  .pipe(takeUntilDestroyed())
  .subscribe((theme) => console.log('Tema alterado:', theme));

// Atualização parcial / reset / limpeza da store:
this.settingsStore.updatePartialState({ username: 'Maria' });
this.settingsStore.resetState();
this.settingsStore.clearStore();

// No template HTML:
// @let settings = settingsStore.state();
// <div [class.dark]="settingsStore.theme() === 'dark'">{{ settings.username }}</div>`,
    usageLanguage: 'typescript',
  },

  cart: {
    storeTitle: 'app.config.ts + cart.store.ts — Config Global via DI + customKey dinâmico',
    storeCode: `// 1. Configuração global em app.config.ts:
import { provideStateStoreConfig } from '@rssbr/state-store';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStateStoreConfig({
      storage: 'session',
      onError: (err, ctx) => console.warn('[StateStore]', ctx, err),
    }),
  ],
};

// 2. Store herdando storage/onError globais automaticamente:
@Injectable({ providedIn: 'root' })
export class CartStore extends StateStoreService<CartState> {
  public readonly totalItems = this.select((s) =>
    s.items.reduce((acc, i) => acc + i.quantity, 0),
  );

  public constructor() {
    super('rss-app', 'shopping-cart'); // Herda storage: 'session'
  }

  public override initialState(): CartState {
    return { items: [] };
  }
}`,
    usageTitle: 'Uso do customKey — rss-app:1:shopping-cart, rss-app:2:shopping-cart...',
    usageCode: `// Persiste em "rss-app:1:shopping-cart"
cartStore.setCustomKey('1');
cartStore.addItem({ id: 'book', name: 'Guia Angular 21', price: 89.9 });

// Troca contexto para "rss-app:2:shopping-cart" (estado isolado!)
cartStore.setCustomKey('2');

// Checagem exata (não dá falso positivo entre "1" e "10"):
cartStore.hasCustomKey('1');  // true
cartStore.hasCustomKey('10'); // false

// Remove apenas a chave "1" ou todo o prefixo "rss-app:*":
cartStore.removeCustomKey('1');
cartStore.clearPrefix();`,
    usageLanguage: 'typescript',
  },

  ttl: {
    storeTitle: 'search-filters.store.ts — Expiração Automática (TTL)',
    storeCode: `import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';

export interface SearchFiltersState {
  query: string;
  category: 'all' | 'books' | 'courses' | 'tools';
  onlyActive: boolean;
}

@Injectable({ providedIn: 'root' })
export class SearchFiltersStore extends StateStoreService<SearchFiltersState> {
  public constructor() {
    // Se omitir \`ttlMs\`, o padrão da lib é 7 dias (DEFAULT_STATE_STORE_TTL_MS)
    super('rss-app', 'search-filters', {
      storage: 'local',
      ttlMs: 15_000, // Expira em 15 segundos
    });
  }

  public override initialState(): SearchFiltersState {
    return { query: '', category: 'all', onlyActive: true };
  }
}`,
    usageTitle: 'Uso — Salvando, verificando expiração e limpando',
    usageCode: `// Salva no localStorage com envelope { __rssTtl: true, expiresAt, data }
filtersStore.updatePartialState({ query: 'angular signals' });

// Após 15s, hasCustomKey('') expurga o item expirado e retorna false:
if (!filtersStore.hasCustomKey('')) {
  filtersStore.setCustomKey(''); // Restaura initialState() em memória
}

// Remoção manual da store:
filtersStore.clearStore();`,
    usageLanguage: 'typescript',
  },

  memory: {
    storeTitle: 'volatile-counter.store.ts — Memória, Primitivo e initialEmit: false',
    storeCode: `import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';

@Injectable({ providedIn: 'root' })
export class VolatileCounterStore extends StateStoreService<number> {
  public readonly isEven = this.select((value) => value % 2 === 0);

  public constructor() {
    super('rss-app', 'volatile-counter', {
      storage: 'memory',  // Apenas RAM (não grava no navegador)
      initialEmit: false, // state$ só emite após a primeira atualização
      ttlMs: null,
    });
  }

  public override initialState(): number {
    return 0;
  }

  public increment(silent = false): void {
    // { emit: false } atualiza o Signal state() sem disparar state$
    this.update((current) => current + 1, { emit: !silent });
  }
}`,
    usageTitle: 'Uso — Emissão silenciosa e proteção em estados primitivos',
    usageCode: `// Mesmo com initialEmit: false, state() e getState() já retornam 0:
console.log(counterStore.state()); // 0

// Atualiza state() silenciosamente (não dispara inscritos de state$):
counterStore.increment(true);

// Emite normalmente para inscritos de state$:
counterStore.increment(false);

// updatePartialState() lança TypeError para primitivos (use update/updateState):
counterStore.update((n) => n + 5);`,
    usageLanguage: 'typescript',
  },
} as const satisfies Record<string, TabCodeExample>;
