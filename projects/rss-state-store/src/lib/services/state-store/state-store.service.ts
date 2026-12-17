import {
  Injectable,
  OnDestroy,
  Signal,
  WritableSignal,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Observable, ReplaySubject } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { DeepReadonly } from '../../models/deep-readonly.model';
import {
  DEFAULT_STATE_STORE_TTL_MS,
  OptionStateStore,
} from '../../models/option-state-store.model';
import { StateStoreGlobalConfig } from '../../models/state-store-global-config.model';
import { StateUpdateOptions } from '../../models/state-update-options.model';
import { StorageAdapter } from '../../models/storage-adapter.model';
import { StorageErrorHandler } from '../../models/storage-service-options.model';
import { StorageType } from '../../models/storage-type.model';
import { RSS_STATE_STORE_CONFIG } from '../../providers/state-store.providers';
import { StateCloneUtil } from '../../utils/state-clone/state-clone.util';
import { StorageService } from '../storage/storage.service';

interface ResolvedStoreOptions {
  readonly storage: StorageType | StorageAdapter;
  readonly initialEmit: boolean;
  readonly ttlMs: number | null;
  readonly syncTabs: boolean;
  readonly onError: StorageErrorHandler;
}

interface TtlEnvelope<T> {
  readonly __rssTtl: true;
  readonly expiresAt: number;
  readonly data: T;
}

const DEFAULT_STORE_ERROR_HANDLER: StorageErrorHandler = (error, context) => {
  console.error(`[rss-state-store] StateStore ${context} error:`, error);
};

/**
 * Abstract base class for reactive state management (Angular Signals + RxJS)
 * with SSR-safe persistence, TTL expiration, deep immutability,
 * global DI defaults, and optional cross-tab synchronization.
 *
 * @template T Type describing the shape of the managed state.
 */
@Injectable()
export abstract class StateStoreService<T> implements OnDestroy {
  private readonly stateSubject = new ReplaySubject<DeepReadonly<T>>(1);
  private readonly stateStore$: Observable<DeepReadonly<T>> = this.stateSubject.asObservable();
  private readonly storageKey: string;
  private readonly storageService: StorageService;
  private readonly stateOptions: ResolvedStoreOptions;
  private readonly removeStorageListener?: () => void;

  private customStorageKey = '';
  private stateSignals:
    | {
        readonly writable: WritableSignal<DeepReadonly<T>>;
        readonly readonly: Signal<DeepReadonly<T>>;
      }
    | undefined;

  /**
   * @param prefixKey Non-empty application prefix for namespacing storage keys.
   * @param key Non-empty unique key for this store within the prefix.
   * @param options Store-level options (override global defaults provided via `provideStateStoreConfig`).
   */
  protected constructor(prefixKey: string, key: string, options: OptionStateStore = {}) {
    StateStoreService.validateKeys(prefixKey, key);

    this.storageKey = key;
    this.stateOptions = StateStoreService.resolveOptions(options);
    this.storageService = new StorageService(prefixKey, this.stateOptions.storage, {
      onError: this.stateOptions.onError,
    });
    this.removeStorageListener = this.setupCrossTabSync();
  }

  /**
   * Readonly Signal holding the current deeply immutable state snapshot.
   */
  public get state(): Signal<DeepReadonly<T>> {
    return this.ensureInitialized().readonly;
  }

  /**
   * Reactive Observable emitting the current state and all subsequent updates.
   */
  public get state$(): Observable<DeepReadonly<T>> {
    this.ensureInitialized();
    return this.stateStore$;
  }

  /**
   * Returns the default initial state for this store. Must be implemented by subclasses.
   */
  public abstract initialState(): T;

  /**
   * Synchronously returns the current deeply immutable state snapshot.
   */
  public getState(): DeepReadonly<T> {
    return this.ensureInitialized().writable();
  }

  /**
   * Creates a lazily evaluated, memoized `computed` Signal for a derived slice of state.
   * Safe to declare as a subclass field initializer.
   */
  public select<R>(selector: (state: DeepReadonly<T>) => R): Signal<R> {
    return computed(() => selector(this.state()));
  }

  /**
   * Creates a derived Observable emitting only when the selected slice changes.
   */
  public select$<R>(
    selector: (state: DeepReadonly<T>) => R,
    comparator?: (previous: R, current: R) => boolean,
  ): Observable<R> {
    return this.state$.pipe(map(selector), distinctUntilChanged(comparator));
  }

  /**
   * Switches the active context key (e.g., logged-in user ID) and reloads state from storage.
   */
  public setCustomKey(key: string): void {
    this.customStorageKey = key;
    const loaded = this.resolveInitialState();
    this.applyState(loaded, { emit: true, persist: false });
  }

  /**
   * Returns the currently active custom context key (or `''` if none is set).
   */
  public getCustomKey(): string {
    return this.customStorageKey;
  }

  /**
   * Checks with exact key matching whether non-expired state is persisted for the given custom key.
   * Expired TTL entries are automatically purged and reported as `false`.
   */
  public hasCustomKey(key: string): boolean {
    const storeKey = key ? `${key}:${this.storageKey}` : this.storageKey;
    const raw = this.storageService.getItem(storeKey);
    if (raw === null) {
      return false;
    }
    if (StateStoreService.isTtlEnvelope<T>(raw) && Date.now() > raw.expiresAt) {
      this.storageService.removeItem(storeKey);
      return false;
    }
    return true;
  }

  /**
   * Deletes persisted state for a specific custom key.
   * If the removed key is currently active, resets in-memory state to `initialState()`.
   */
  public removeCustomKey(key: string): void {
    const storeKey = key ? `${key}:${this.storageKey}` : this.storageKey;
    this.storageService.removeItem(storeKey);
    if (key === this.customStorageKey) {
      this.applyState(StateStoreService.prepareState(this.initialState()), {
        emit: true,
        persist: false,
      });
    }
  }

  /**
   * Replaces the full state with a new value.
   */
  public updateState(newState: T | DeepReadonly<T>, options: StateUpdateOptions = {}): void {
    this.applyState(StateStoreService.prepareState(newState), options);
  }

  /**
   * Shallow-merges partial properties into a plain-object state.
   * Throws a `TypeError` if the current state is not a plain object.
   */
  public updatePartialState(
    partialState: Partial<T> | Partial<DeepReadonly<T>>,
    options: StateUpdateOptions = {},
  ): void {
    const current = this.getState();
    if (!StateCloneUtil.isPlainObject(current)) {
      throw new TypeError(
        '[rss-state-store] updatePartialState() can only be used with plain object states. Use updateState() or update() instead.',
      );
    }
    const merged = { ...current, ...partialState } as T;
    this.applyState(StateStoreService.prepareState(merged), options);
  }

  /**
   * Functionally computes the next state from the current immutable snapshot.
   */
  public update(
    updater: (current: DeepReadonly<T>) => T | DeepReadonly<T>,
    options: StateUpdateOptions = {},
  ): void {
    const next = updater(this.getState());
    this.applyState(StateStoreService.prepareState(next), options);
  }

  /**
   * Resets state to `initialState()` and persists it (unless `persist: false`).
   */
  public resetState(options: StateUpdateOptions = {}): void {
    this.updateState(this.initialState(), options);
  }

  /**
   * Removes only this store's persisted entry (active key) and restores in-memory state to `initialState()`.
   */
  public clearStore(options: Pick<StateUpdateOptions, 'emit'> = {}): void {
    this.storageService.removeItem(this.getStoreKey());
    this.applyState(StateStoreService.prepareState(this.initialState()), {
      emit: options.emit ?? true,
      persist: false,
    });
  }

  /**
   * Removes all persisted entries under this store's `prefixKey` and restores in-memory state to `initialState()`.
   */
  public clearPrefix(options: Pick<StateUpdateOptions, 'emit'> = {}): void {
    this.storageService.clear();
    this.applyState(StateStoreService.prepareState(this.initialState()), {
      emit: options.emit ?? true,
      persist: false,
    });
  }

  /**
   * Cleans up cross-tab storage event listeners and completes the internal RxJS Subject.
   */
  public ngOnDestroy(): void {
    this.removeStorageListener?.();
    this.stateSubject.complete();
  }

  private ensureInitialized(): {
    readonly writable: WritableSignal<DeepReadonly<T>>;
    readonly readonly: Signal<DeepReadonly<T>>;
  } {
    if (!this.stateSignals) {
      const initial = this.resolveInitialState();
      const writable = signal<DeepReadonly<T>>(initial);
      this.stateSignals = { writable, readonly: writable.asReadonly() };
      if (this.stateOptions.initialEmit) {
        this.stateSubject.next(initial);
      }
    }
    return this.stateSignals;
  }

  private applyState(nextState: DeepReadonly<T>, options: StateUpdateOptions): void {
    const emit = options.emit ?? true;
    const persist = options.persist ?? true;

    if (!this.stateSignals) {
      const writable = signal<DeepReadonly<T>>(nextState);
      this.stateSignals = { writable, readonly: writable.asReadonly() };
    } else {
      this.stateSignals.writable.set(nextState);
    }

    if (persist) {
      this.saveToStorage(nextState);
    }

    if (emit) {
      this.stateSubject.next(nextState);
    }
  }

  private resolveInitialState(): DeepReadonly<T> {
    const baseInitial = this.initialState();
    const stored = this.loadFromStorage();

    if (stored === null) {
      return StateStoreService.prepareState<T>(baseInitial);
    }

    if (StateCloneUtil.isPlainObject(baseInitial) && StateCloneUtil.isPlainObject(stored)) {
      return StateStoreService.prepareState<T>({ ...baseInitial, ...stored });
    }

    return StateStoreService.prepareState<T>(stored);
  }

  private loadFromStorage(): T | null {
    const raw = this.storageService.getItem(this.getStoreKey());
    if (raw === null) {
      return null;
    }

    if (StateStoreService.isTtlEnvelope<T>(raw)) {
      if (Date.now() > raw.expiresAt) {
        this.storageService.removeItem(this.getStoreKey());
        return null;
      }
      return raw.data;
    }

    return raw as T;
  }

  private saveToStorage(state: DeepReadonly<T>): void {
    const payload =
      this.stateOptions.ttlMs !== null
        ? ({
            __rssTtl: true,
            expiresAt: Date.now() + this.stateOptions.ttlMs,
            data: state,
          } satisfies TtlEnvelope<DeepReadonly<T>>)
        : state;
    this.storageService.setItem(this.getStoreKey(), payload);
  }

  private setupCrossTabSync(): (() => void) | undefined {
    if (
      !this.stateOptions.syncTabs ||
      this.stateOptions.storage !== 'local' ||
      typeof window === 'undefined'
    ) {
      return undefined;
    }

    const listener = (event: StorageEvent): void => {
      this.handleCrossTabStorageEvent(event);
    };
    window.addEventListener('storage', listener);
    return () => {
      window.removeEventListener('storage', listener);
    };
  }

  private handleCrossTabStorageEvent(event: StorageEvent): void {
    if (event.storageArea && event.storageArea !== window.localStorage) {
      return;
    }

    const expectedFullKey = this.storageService.getFullKey(this.getStoreKey());
    if (event.key !== null && event.key !== expectedFullKey) {
      return;
    }

    try {
      const next = this.resolveInitialState();
      this.applyState(next, { emit: true, persist: false });
    } catch (error) {
      this.stateOptions.onError(error, 'sync');
    }
  }

  private getStoreKey(): string {
    return this.customStorageKey ? `${this.customStorageKey}:${this.storageKey}` : this.storageKey;
  }

  private static validateKeys(prefixKey: string, key: string): void {
    if (!prefixKey.trim()) {
      throw new Error('[rss-state-store] prefixKey must be a non-empty string.');
    }
    if (!key.trim()) {
      throw new Error('[rss-state-store] key must be a non-empty string.');
    }
  }

  private static resolveOptions(options: OptionStateStore): ResolvedStoreOptions {
    const globalConfig = StateStoreService.injectGlobalConfig();
    const ttlMs = StateStoreService.resolveTtlMs(options.ttlMs, globalConfig?.ttlMs);

    return {
      storage: options.storage ?? globalConfig?.storage ?? 'session',
      initialEmit: options.initialEmit ?? globalConfig?.initialEmit ?? true,
      ttlMs,
      syncTabs: options.syncTabs ?? globalConfig?.syncTabs ?? false,
      onError: options.onError ?? globalConfig?.onError ?? DEFAULT_STORE_ERROR_HANDLER,
    };
  }

  private static resolveTtlMs(
    storeTtlMs: number | null | undefined,
    globalTtlMs: number | null | undefined,
  ): number | null {
    const resolved =
      storeTtlMs !== undefined
        ? storeTtlMs
        : globalTtlMs !== undefined
          ? globalTtlMs
          : DEFAULT_STATE_STORE_TTL_MS;

    if (resolved !== null && (!Number.isFinite(resolved) || resolved <= 0)) {
      throw new RangeError('[rss-state-store] ttlMs must be a positive finite number or null.');
    }

    return resolved;
  }

  private static prepareState<U>(state: U | DeepReadonly<U>): DeepReadonly<U> {
    return StateCloneUtil.deepFreeze(StateCloneUtil.clone(state as U));
  }

  private static injectGlobalConfig(): StateStoreGlobalConfig | null {
    try {
      return inject(RSS_STATE_STORE_CONFIG, { optional: true });
    } catch {
      return null;
    }
  }

  private static isTtlEnvelope<U>(value: unknown): value is TtlEnvelope<U> {
    return (
      StateCloneUtil.isPlainObject(value) &&
      value['__rssTtl'] === true &&
      typeof value['expiresAt'] === 'number' &&
      'data' in value
    );
  }
}
