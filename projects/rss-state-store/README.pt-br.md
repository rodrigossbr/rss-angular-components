<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-state-store/logo.png" alt="@rssbr/state-store" width="220" />
</div>

# @rssbr/state-store 🚀

![npm version](https://img.shields.io/badge/version-2.0.3-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/state--store-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/state-store)
[![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/state-store?lang=pt)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-state-store/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-state-store/README.md">Read in English</a></p>

Biblioteca leve, **segura para SSR** e sem boilerplate para gerenciamento de estado reativo em **Angular 17+** (pronta para Zoneless e Signals), combinando **Angular Signals + RxJS** com persistência automática, expiração (TTL), imutabilidade profunda e sincronização entre abas.

---

## ✨ Características

- **Signals + RxJS de primeira classe:** Signal reativo `state()`, seletores computados `select()` (100% lazy), Observable `state$` e `select$()` com `distinctUntilChanged`.
- **Segura para SSR e Modo Privado:** Fallback automático para `MemoryStorageAdapter` quando `window` ou Web Storage não estão acessíveis (`@angular/ssr`, `SecurityError`, iframes restritos).
- **Storage Plugável (`StorageAdapter`):** Suporte nativo a `'session'`, `'local'`, `'memory'` ou adaptadores customizados (criptografia, cookies, mocks).
- **Persistência Inteligente com TTL Padrão de 7 Dias:** Preenche automaticamente novos campos a partir de `initialState()` e expira dados antigos após 7 dias por padrão (`DEFAULT_STATE_STORE_TTL_MS`), ou use `ttlMs: null` para persistência permanente em JSON puro.
- **Sincronização entre Abas (`syncTabs`):** Atualiza automaticamente o estado em todas as abas abertas quando o `localStorage` muda.
- **Imutabilidade por Padrão (`DeepReadonly<T>`):** Clone profundo + `Object.freeze` recursivo evita mutações acidentais em tempo de compilação e execução.
- **Configuração Global via DI (`provideStateStoreConfig`):** Defina padrões globais (`storage`, `initialEmit`, `syncTabs`, `onError`) uma única vez no `app.config.ts` e sobrescreva por store.
- **Isolamento Estrito de Prefixo e Limpeza Segura:** Correspondência exata em `hasCustomKey`, além de `clearStore()` e `clearPrefix()`.

---

## 📦 Instalação

```bash
npm install @rssbr/state-store
```

### Matriz de Compatibilidade Angular

| `@rssbr/state-store` | Versão do Angular | Branch | Comando de Instalação | Status |
| :--- | :---: | :---: | :--- | :--- |
| **`2.x`** (`latest`) | `>= 17.0.0 < 23.0.0` | `master` | `npm install @rssbr/state-store` | Ativa (Signals + RxJS, SSR-safe) |
| **`1.x`** (`v1-lts`) | `13.x – 21.x` | `v1.x` | `npm install @rssbr/state-store@^1.2.1` | Manutenção / Legado (RxJS) |

---

## 🚀 Como Usar

### 1. Defina o Modelo de Estado

```typescript
export interface UserSettings {
  theme: 'light' | 'dark';
  username: string;
  notificationsEnabled: boolean;
}
```

### 2. Crie a sua Store

Estenda `StateStoreService<T>` e implemente `initialState()`:

```typescript
import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';

@Injectable({ providedIn: 'root' })
export class UserSettingsStore extends StateStoreService<UserSettings> {
  // Seletor Signal computado, memoizado e lazy
  public readonly theme = this.select((state) => state.theme);

  public constructor() {
    super('my-app', 'user-settings', {
      storage: 'local',
      syncTabs: true,
    });
  }

  public override initialState(): UserSettings {
    return {
      theme: 'light',
      username: 'Visitante',
      notificationsEnabled: true,
    };
  }

  public toggleTheme(): void {
    this.update((current) => ({
      ...current,
      theme: current.theme === 'light' ? 'dark' : 'light',
    }));
  }
}
```

### 3. Consuma no Componente (Signals ou RxJS)

**Com Angular Signals (recomendado):**

```html
@let settings = settingsStore.state();

<div [class.dark]="settingsStore.theme() === 'dark'">
  <h1>Olá, {{ settings.username }}!</h1>
  <button (click)="settingsStore.toggleTheme()">Trocar Tema</button>
</div>
```

**Ou com RxJS (`state$` / `select$`):**

```html
@if (settingsStore.state$ | async; as settings) {
  <h1>Olá, {{ settings.username }}!</h1>
}
```

---

## ⚙️ Opções de Configuração (`OptionStateStore`)

| Opção | Tipo | Padrão | Descrição |
| :--- | :--- | :---: | :--- |
| `storage` | `'session' \| 'local' \| 'memory' \| StorageAdapter` | `'session'` | Mecanismo de persistência ou `StorageAdapter` customizado. |
| `initialEmit` | `boolean` | `true` | Emite o estado inicial imediatamente no `state$` (`state()` e `getState()` sempre permanecem hidratados). |
| `ttlMs` | `number \| null` | `604800000` *(7 dias)* | Tempo de vida em milissegundos antes de expirar (`DEFAULT_STATE_STORE_TTL_MS`), ou `null` para nunca expirar. |
| `syncTabs` | `boolean` | `false` | Sincroniza o estado entre abas via eventos `storage` da `window` (`storage: 'local'`). |
| `onError` | `(error: unknown, context: StorageErrorContext) => void` | `console.error` | Callback customizado para erros (ex.: Sentry/telemetria). |

---

## 🛠️ Referência da API (`StateStoreService<T>`)

| Membro | Retorno | Descrição |
| :--- | :--- | :--- |
| `state` | `Signal<DeepReadonly<T>>` | Signal somente leitura com o estado atual profundamente imutável. |
| `state$` | `Observable<DeepReadonly<T>>` | Observable reativo que emite atualizações do estado. |
| `getState()` | `DeepReadonly<T>` | Snapshot síncrono profundamente imutável do estado atual. |
| `select(selector)` | `Signal<R>` | Signal derivado e memoizado via `computed`. |
| `select$(selector, comparator?)` | `Observable<R>` | Observable derivado com `distinctUntilChanged`. |
| `updateState(newState, options?)` | `void` | Substitui o estado completo (`{ emit?: boolean; persist?: boolean }`). |
| `updatePartialState(partial, options?)` | `void` | Mescla propriedades parciais em um estado de objeto plano. |
| `update(updater, options?)` | `void` | Atualização funcional `(current) => next`. |
| `resetState(options?)` | `void` | Redefine o estado para `initialState()` e persiste. |
| `clearStore(options?)` | `void` | Remove apenas a chave desta store do storage e restaura `initialState()`. |
| `clearPrefix(options?)` | `void` | Remove todas as chaves do `prefixKey` da aplicação e restaura `initialState()`. |
| `setCustomKey(key)` | `void` | Altera a chave de contexto (ex.: ID de usuário) e recarrega do storage. |
| `getCustomKey()` | `string` | Retorna a chave customizada ativa. |
| `hasCustomKey(key)` | `boolean` | Verifica com correspondência exata se há estado não expirado salvo para a chave. |
| `removeCustomKey(key)` | `void` | Remove os dados salvos da chave customizada (e reseta se for a ativa). |

---

## 🧩 Exemplos Avançados

### Configuração Global via DI (`app.config.ts`)

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideStateStoreConfig } from '@rssbr/state-store';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStateStoreConfig({
      storage: 'local',
      syncTabs: true,
      onError: (error, context) => console.warn('[StateStore]', context, error),
    }),
  ],
};
```

### Chaves Dinâmicas por Contexto (`customKey`)

Segmente o estado por usuário, tenant ou ID de registro com chaves no formato `rss-app:1:user-settings`, `rss-app:2:user-settings`, `rss-app:3:user-settings`:

```typescript
// Persiste em "rss-app:1:user-settings"
settingsStore.setCustomKey('1');
settingsStore.updatePartialState({ theme: 'dark', username: 'Alice' });

// Troca o contexto para "rss-app:2:user-settings" (estado isolado)
settingsStore.setCustomKey('2');
settingsStore.updatePartialState({ theme: 'light', username: 'Bob' });

// Verificação exata (não gera falso positivo com "10" ou "12")
settingsStore.hasCustomKey('1'); // true
settingsStore.hasCustomKey('3'); // false

// Remove apenas "rss-app:1:user-settings"
settingsStore.removeCustomKey('1');
```

### TTL Customizado ou Persistência Permanente

```typescript
// Expiração customizada de 30 minutos
super('my-app', 'search-filters', {
  storage: 'local',
  ttlMs: 1000 * 60 * 30,
});

// Persistência permanente (nunca expira, grava JSON puro)
super('my-app', 'user-preferences', {
  storage: 'local',
  ttlMs: null,
});
```

### `StorageAdapter` Customizado (ex.: Criptografia ou Testes em Memória)

```typescript
import { MemoryStorageAdapter } from '@rssbr/state-store';

const store = new MyStore({ storage: new MemoryStorageAdapter() });
```

---

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-state-store/LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
