import { TestBed } from '@angular/core/testing';
import { PlaygroundI18nService } from './playground-i18n.service';

describe('PlaygroundI18nService', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('should switch between PT-BR and EN, persist to localStorage, and update html lang', () => {
    const service = TestBed.inject(PlaygroundI18nService);

    service.setLang('pt');
    TestBed.tick();
    expect(service.lang()).toBe('pt');
    expect(service.isPt()).toBe(true);
    expect(service.t().common.copy).toBe('Copiar');
    expect(document.documentElement.lang).toBe('pt-BR');

    service.toggleLang();
    TestBed.tick();
    expect(service.lang()).toBe('en');
    expect(service.isPt()).toBe(false);
    expect(service.t().common.copy).toBe('Copy');
    expect(document.documentElement.lang).toBe('en');

    service.toggleLang();
    TestBed.tick();
    expect(service.lang()).toBe('pt');
  });

  it('should honor ?lang=en and ?lang=pt query params over cached preference and keep URL synced on toggle', () => {
    localStorage.setItem('rss-playground:lang', JSON.stringify({ lang: 'pt' }));
    window.history.replaceState(null, '', '/state-store?lang=en');

    const service = TestBed.inject(PlaygroundI18nService);
    TestBed.tick();
    expect(service.lang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');

    service.toggleLang();
    TestBed.tick();
    expect(service.lang()).toBe('pt');
    expect(new URLSearchParams(window.location.search).get('lang')).toBe('pt');
  });
});
