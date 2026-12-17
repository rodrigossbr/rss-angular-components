import { afterEach, describe, expect, it, vi } from 'vitest';
import { StateCloneUtil } from './state-clone.util';

describe('StateCloneUtil', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('deve retornar primitivos e null diretamente no clone', () => {
    expect(StateCloneUtil.clone(null)).toBeNull();
    expect(StateCloneUtil.clone(42)).toBe(42);
    expect(StateCloneUtil.clone('abc')).toBe('abc');
    expect(StateCloneUtil.clone(false)).toBe(false);
  });

  it('deve clonar objetos e arrays profundamente isolando referências', () => {
    const original = { user: { name: 'Ana' }, tags: ['a', 'b'] };
    const cloned = StateCloneUtil.clone(original);

    cloned.user.name = 'Bia';
    cloned.tags.push('c');

    expect(original.user.name).toBe('Ana');
    expect(original.tags).toEqual(['a', 'b']);
  });

  it('deve usar fallbackClone quando structuredClone falhar (ex.: contendo função ou objeto não clonável)', () => {
    const fn = () => 'ok';
    const date = new Date('2026-01-01T00:00:00Z');
    const weak = new WeakMap<object, number>();
    const obj = { nested: { items: [1, 2] }, callback: fn, createdAt: date, weak };

    const cloned = StateCloneUtil.clone(obj);

    expect(cloned).not.toBe(obj);
    expect(cloned.nested).not.toBe(obj.nested);
    expect(cloned.nested.items).toEqual([1, 2]);
    expect(cloned.callback).toBe(fn);
    expect(cloned.createdAt).toEqual(date);
    expect(cloned.weak).toBe(weak);

    const arrWithFn = [fn, { a: 1 }];
    const clonedArr = StateCloneUtil.clone(arrWithFn);
    expect(clonedArr).not.toBe(arrWithFn);
    expect(clonedArr[0]).toBe(fn);
    expect(clonedArr[1]).toEqual({ a: 1 });
  });

  it('deve congelar objetos e arrays recursivamente com deepFreeze', () => {
    const data = { a: { b: [1, 2] }, n: null as null | { x: number } };
    const frozen = StateCloneUtil.deepFreeze(data);

    expect(Object.isFrozen(frozen)).toBe(true);
    expect(Object.isFrozen(frozen.a)).toBe(true);
    expect(Object.isFrozen(frozen.a.b)).toBe(true);

    // Chamar novamente em objeto já congelado retorna imediatamente
    expect(StateCloneUtil.deepFreeze(frozen)).toBe(frozen);
    expect(StateCloneUtil.deepFreeze(123)).toBe(123);
  });

  it('deve identificar corretamente objetos planos com isPlainObject', () => {
    expect(StateCloneUtil.isPlainObject({ a: 1 })).toBe(true);
    expect(StateCloneUtil.isPlainObject(Object.create(null))).toBe(true);
    expect(StateCloneUtil.isPlainObject(null)).toBe(false);
    expect(StateCloneUtil.isPlainObject([1, 2])).toBe(false);
    expect(StateCloneUtil.isPlainObject(new Date())).toBe(false);
    expect(StateCloneUtil.isPlainObject('str')).toBe(false);
  });
});
