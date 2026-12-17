import { describe, expect, it } from 'vitest';
import { MemoryStorageAdapter } from './memory-storage.adapter';

describe('MemoryStorageAdapter', () => {
  it('deve armazenar, recuperar, listar, remover e limpar itens em memória', () => {
    const adapter = new MemoryStorageAdapter();

    expect(adapter.getItem('missing')).toBeNull();
    expect(adapter.keys()).toEqual([]);

    adapter.setItem('a', '1');
    adapter.setItem('b', '');

    expect(adapter.getItem('a')).toBe('1');
    expect(adapter.getItem('b')).toBe('');
    expect(adapter.keys()).toEqual(['a', 'b']);

    adapter.removeItem('a');
    expect(adapter.getItem('a')).toBeNull();
    expect(adapter.keys()).toEqual(['b']);

    adapter.clear();
    expect(adapter.keys()).toEqual([]);
  });
});
