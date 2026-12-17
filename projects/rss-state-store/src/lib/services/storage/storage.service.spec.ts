import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryStorageAdapter } from '../../adapters/memory-storage/memory-storage.adapter';
import { StorageAdapter } from '../../models/storage-adapter.model';
import { StorageService } from './storage.service';

interface StorageModelTest {
  data: string;
}

describe('StorageService', () => {
  const runStorageSuite = (mode: 'session' | 'local' | 'memory') => {
    let storageService: StorageService;
    const prefix = 'testPrefix';

    beforeEach(() => {
      localStorage.clear();
      sessionStorage.clear();
      storageService = new StorageService(prefix, mode);
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
      localStorage.clear();
      sessionStorage.clear();
      vi.restoreAllMocks();
    });

    describe(`modo ${mode}`, () => {
      it('deve gravar, verificar existência, recuperar e remover itens com prefixo isolado', () => {
        const key = 'testKey';
        const value: StorageModelTest = { data: 'testData' };

        expect(storageService.hasItem(key)).toBe(false);
        expect(storageService.getItem<StorageModelTest>(key)).toBeNull();

        storageService.setItem(key, value);

        expect(storageService.hasItem(key)).toBe(true);
        expect(storageService.getItem<StorageModelTest>(key)).toEqual(value);
        expect(storageService.getFullKey(key)).toBe(`${prefix}:${key}`);
        expect(storageService.getKeys()).toEqual([`${prefix}:${key}`]);

        storageService.removeItem(key);
        expect(storageService.hasItem(key)).toBe(false);
        expect(storageService.getItem<StorageModelTest>(key)).toBeNull();
      });

      it('deve preservar valores falsy válidos (0, false, string vazia)', () => {
        storageService.setItem('zero', 0);
        storageService.setItem('bool', false);
        storageService.setItem('empty', '');

        expect(storageService.getItem<number>('zero')).toBe(0);
        expect(storageService.getItem<boolean>('bool')).toBe(false);
        expect(storageService.getItem<string>('empty')).toBe('');
      });

      it('deve limpar apenas itens do próprio prefixo sem afetar prefixos parecidos', () => {
        const otherPrefixService = new StorageService(`${prefix}-admin`, mode);

        storageService.setItem('k1', { data: '1' });
        storageService.setItem('k2', { data: '2' });
        otherPrefixService.setItem('k3', { data: '3' });

        storageService.clear();

        expect(storageService.getItem('k1')).toBeNull();
        expect(storageService.getItem('k2')).toBeNull();
        expect(otherPrefixService.getItem('k3')).toEqual({ data: '3' });
      });
    });
  };

  runStorageSuite('session');
  runStorageSuite('local');
  runStorageSuite('memory');

  describe('opções avançadas e tratamento de erros', () => {
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    it('deve lançar erro quando prefix for vazio ou apenas espaços', () => {
      expect(() => new StorageService('')).toThrow(
        '[rss-state-store] Storage prefix must be a non-empty string.',
      );
      expect(() => new StorageService('   ')).toThrow(
        '[rss-state-store] Storage prefix must be a non-empty string.',
      );
    });

    it('deve usar sessionStorage por padrão quando o segundo parâmetro for omitido', () => {
      sessionStorage.clear();
      const service = new StorageService('defaultPref');
      service.setItem('item', { ok: true });

      expect(sessionStorage.getItem('defaultPref:item')).toBe('{"ok":true}');
    });

    it('deve suportar StorageAdapter customizado e onError', () => {
      const adapter = new MemoryStorageAdapter();
      const onError = vi.fn();
      const service = new StorageService('custom', adapter, { onError });

      service.setItem('token', { id: 7 });
      expect(adapter.getItem('custom:token')).toBe('{"id":7}');
      expect(service.getItem<{ id: number }>('token')).toEqual({ id: 7 });
      expect(onError).not.toHaveBeenCalled();
    });

    it('deve capturar erros de read, write, remove, clear e keys via onError', () => {
      const errorSpy = vi.fn();
      const brokenAdapter: StorageAdapter = {
        getItem: () => {
          throw new Error('read-fail');
        },
        setItem: () => {
          throw new Error('write-fail');
        },
        removeItem: () => {
          throw new Error('remove-fail');
        },
        keys: () => {
          throw new Error('keys-fail');
        },
        clear: () => {
          throw new Error('clear-fail');
        },
      };

      const service = new StorageService('broken', brokenAdapter, { onError: errorSpy });

      expect(service.getItem('a')).toBeNull();
      expect(service.hasItem('a')).toBe(false);
      expect(service.getKeys()).toEqual([]);
      expect(() => {
        service.setItem('a', 1);
      }).not.toThrow();
      expect(() => {
        service.removeItem('a');
      }).not.toThrow();

      expect(errorSpy).toHaveBeenCalledWith(expect.any(Error), 'read');
      expect(errorSpy).toHaveBeenCalledWith(expect.any(Error), 'write');
      expect(errorSpy).toHaveBeenCalledWith(expect.any(Error), 'remove');
    });

    it('deve acionar onError("clear") quando removeItem falhar dentro de clear()', () => {
      const errorSpy = vi.fn();
      const adapter: StorageAdapter = {
        getItem: () => null,
        setItem: () => undefined,
        removeItem: () => {
          throw new Error('remove-in-clear-fail');
        },
        keys: () => ['p:k1'],
        clear: () => undefined,
      };

      const service = new StorageService('p', adapter, { onError: errorSpy });
      service.clear();
      expect(errorSpy).toHaveBeenCalledWith(expect.any(Error), 'clear');
    });

    it('deve logar via console.error quando JSON salvo estiver corrompido com handler padrão', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const adapter = new MemoryStorageAdapter();
      adapter.setItem('bad:json', '{invalid');

      const service = new StorageService('bad', adapter);
      expect(service.getItem('json')).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith(
        '[rss-state-store] Storage read error:',
        expect.any(SyntaxError),
      );
    });
  });
});
