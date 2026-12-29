<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-state-store/logo.png" alt="@rssbr/state-store" width="220" />
</div>

# @rssbr/state-store 🚀

![npm version](https://img.shields.io/badge/version-2.0.3-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/state--store-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/state-store)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/state-store?lang=en)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-state-store/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-state-store/README.pt-br.md">Leia em Português (PT-BR)</a></p>

A lightweight, **SSR-safe**, zero-boilerplate reactive state management library for **Angular 17+** (Zoneless & Signals ready), combining **Angular Signals + RxJS** with automatic persistence, TTL expiration, deep immutability, and cross-tab synchronization.

---

## ✨ Features

- **Signals + RxJS First-Class:** Reactive `state()` Signal, lazy memoized `select()` computed signals, `state$` Observable, and `select$()` with `distinctUntilChanged`.
- **SSR & Private-Mode Safe:** Automatic fallback to `MemoryStorageAdapter` when `window` or Web Storage is unavailable (`@angular/ssr`, `SecurityError`, restricted iframes).
- **Pluggable Storage (`StorageAdapter`):** Built-in `'session'`, `'local'`, `'memory'` or custom adapters (encrypted storage, cookies, mocks).
- **Smart Persistence & Default 7-Day TTL:** Automatically fills in newly added fields from `initialState()` and expires stale data after 7 days by default (`DEFAULT_STATE_STORE_TTL_MS`), or pass `ttlMs: null` for permanent storage with clean raw JSON.
- **Cross-Tab Sync (`syncTabs`):** Synchronizes `localStorage` changes automatically across open browser tabs.
- **Immutability by Default (`DeepReadonly<T>`):** Deep clone + recursive `Object.freeze` prevents accidental compile-time and runtime mutations.
- **Global DI Defaults (`provideStateStoreConfig`):** Configure `storage`, `initialEmit`, `syncTabs`, or `onError` once in `app.config.ts` and override per store.
- **Strict Prefix Isolation & Scoped Cleanup:** Exact key matching for `hasCustomKey`, plus safe `clearStore()` and `clearPrefix()` methods.

---

## 📦 Installation

```bash
npm install @rssbr/state-store
```

### Angular Compatibility Matrix

| `@rssbr/state-store` | Angular Version | Branch | Install Command | Status |
| :--- | :---: | :---: | :--- | :--- |
| **`2.x`** (`latest`) | `>= 17.0.0 < 23.0.0` | `master` | `npm install @rssbr/state-store` | Active (Signals + RxJS, SSR-safe) |
| **`1.x`** (`v1-lts`) | `13.x – 21.x` | `v1.x` | `npm install @rssbr/state-store@^1.2.1` | Maintenance / Legacy (RxJS) |

---

## 🚀 Quick Start

### 1. Define Your State Model

```typescript
export interface UserSettings {
  theme: 'light' | 'dark';
  username: string;
  notificationsEnabled: boolean;
}
```

### 2. Create Your Store

Extend `StateStoreService<T>` and implement `initialState()`:

```typescript
import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';

@Injectable({ providedIn: 'root' })
export class UserSettingsStore extends StateStoreService<UserSettings> {
  // Lazy memoized derived Signal selector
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
      username: 'Guest',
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

### 3. Consume in a Component (Signals or RxJS)

**With Angular Signals (recommended):**

```html
@let settings = settingsStore.state();

<div [class.dark]="settingsStore.theme() === 'dark'">
  <h1>Hello, {{ settings.username }}!</h1>
  <button (click)="settingsStore.toggleTheme()">Toggle Theme</button>
</div>
```

**Or with RxJS (`state$` / `select$`):**

```html
@if (settingsStore.state$ | async; as settings) {
  <h1>Hello, {{ settings.username }}!</h1>
}
```

---

## ⚙️ Configuration Options (`OptionStateStore`)

| Option | Type | Default | Description |
| :--- | :--- | :---: | :--- |
| `storage` | `'session' \| 'local' \| 'memory' \| StorageAdapter` | `'session'` | Storage mechanism or custom `StorageAdapter`. |
| `initialEmit` | `boolean` | `true` | Emits initial state immediately on `state$` (`state()` and `getState()` are always hydrated). |
| `ttlMs` | `number \| null` | `604800000` *(7 days)* | Time-to-live in milliseconds before persisted data expires (`DEFAULT_STATE_STORE_TTL_MS`), or `null` to disable expiration. |
| `syncTabs` | `boolean` | `false` | Syncs state across tabs via `window` `storage` events (when `storage: 'local'`). |
| `onError` | `(error: unknown, context: StorageErrorContext) => void` | `console.error` | Custom error handler (e.g., Sentry/telemetry). |

---

## 🛠️ API Reference (`StateStoreService<T>`)

| Member | Return Type | Description |
| :--- | :--- | :--- |
| `state` | `Signal<DeepReadonly<T>>` | Readonly Signal holding the current deeply immutable state. |
| `state$` | `Observable<DeepReadonly<T>>` | Reactive Observable emitting state updates. |
| `getState()` | `DeepReadonly<T>` | Synchronous deeply immutable snapshot of the current state. |
| `select(selector)` | `Signal<R>` | Memoized `computed` Signal for a slice of state. |
| `select$(selector, comparator?)` | `Observable<R>` | Observable slice with `distinctUntilChanged`. |
| `updateState(newState, options?)` | `void` | Replaces the full state (`{ emit?: boolean; persist?: boolean }`). |
| `updatePartialState(partial, options?)` | `void` | Shallow-merges partial properties into a plain-object state. |
| `update(updater, options?)` | `void` | Functional state update `(current) => next`. |
| `resetState(options?)` | `void` | Resets state to `initialState()` and persists. |
| `clearStore(options?)` | `void` | Removes only this store's persisted key and resets memory to `initialState()`. |
| `clearPrefix(options?)` | `void` | Removes all persisted keys belonging to this store's `prefixKey` and resets memory. |
| `setCustomKey(key)` | `void` | Switches context key (e.g., user ID) and reloads state from storage. |
| `getCustomKey()` | `string` | Returns the active custom key. |
| `hasCustomKey(key)` | `boolean` | Exact check if non-expired state is persisted for the given custom key. |
| `removeCustomKey(key)` | `void` | Deletes persisted state for a custom key (and resets if active). |

---

## 🧩 Advanced Examples

### Global Configuration via Angular DI (`app.config.ts`)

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

### Custom TTL or Permanent Persistence

```typescript
// Custom 30-minute expiration
super('my-app', 'search-filters', {
  storage: 'local',
  ttlMs: 1000 * 60 * 30,
});

// Permanent storage (never expires, stores raw JSON)
super('my-app', 'user-preferences', {
  storage: 'local',
  ttlMs: null,
});
```

### Dynamic Context Keys (`customKey`)

Segment state per user, tenant, or record ID under keys like `rss-app:1:user-settings`, `rss-app:2:user-settings`, `rss-app:3:user-settings`:

```typescript
// Persists under "rss-app:1:user-settings"
settingsStore.setCustomKey('1');
settingsStore.updatePartialState({ theme: 'dark', username: 'Alice' });

// Switches context to "rss-app:2:user-settings" (isolated state)
settingsStore.setCustomKey('2');
settingsStore.updatePartialState({ theme: 'light', username: 'Bob' });

// Exact key check (does not false-match "10" or "12")
settingsStore.hasCustomKey('1'); // true
settingsStore.hasCustomKey('3'); // false

// Deletes only "rss-app:1:user-settings"
settingsStore.removeCustomKey('1');
```

### Custom `StorageAdapter` (e.g., Encrypted or In-Memory Tests)

```typescript
import { MemoryStorageAdapter } from '@rssbr/state-store';

const store = new MyStore({ storage: new MemoryStorageAdapter() });
```

---

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-state-store/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
