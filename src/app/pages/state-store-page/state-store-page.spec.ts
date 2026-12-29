import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { StateStorePage } from './state-store-page';

describe('StateStorePage', () => {
  let component: StateStorePage;
  let fixture: ComponentFixture<StateStorePage>;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [StateStorePage],
    }).compileComponents();

    TestBed.inject(PlaygroundI18nService).setLang('pt');
    fixture = TestBed.createComponent(StateStorePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should create and render preferences tab with Signal and RxJS metrics', () => {
    expect(component).toBeTruthy();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Preferências do Usuário');
    expect(host.textContent).toContain('user-settings.store.ts');

    const initialThemeEmissions = component.themeEmissions();
    component.settingsStore.updatePartialState({ username: 'Rodrigo' });
    expect(component.themeEmissions()).toBe(initialThemeEmissions);

    component.settingsStore.toggleTheme();
    expect(component.themeEmissions()).toBe(initialThemeEmissions + 1);
  });

  it('should switch to cart tab and isolate carts per customKey', () => {
    component.selectTab('cart');
    fixture.detectChanges();

    const product = component.catalog[0];
    component.addToCart(product);
    expect(component.cartStore.totalItems()).toBe(1);
    expect(component.activeCartStorageKey()).toBe('rss-app:1:shopping-cart');
    expect(component.savedCartUsers()['1']).toBe(true);
    expect(component.savedCartUsers()['2']).toBe(false);

    component.switchCartUser('2');
    expect(component.activeCartStorageKey()).toBe('rss-app:2:shopping-cart');
    expect(component.cartStore.totalItems()).toBe(0);

    // Nova customKey dinâmica via input
    component.customKeyInput.set('10');
    component.applyCustomKeyInput();
    expect(component.activeCartStorageKey()).toBe('rss-app:10:shopping-cart');
    expect(component.savedCartUsers()['10']).toBe(false);

    component.switchCartUser('1');
    expect(component.cartStore.totalItems()).toBe(1);

    component.removeFromCart(product.id);
    expect(component.cartStore.totalItems()).toBe(0);

    component.removeActiveUserCart();
    expect(component.savedCartUsers()['1']).toBe(false);

    // Entradas vazias devem ser ignoradas
    component.switchCartUser('   ');
    component.customKeyInput.set('   ');
    component.applyCustomKeyInput();
    expect(component.activeCartUser()).toBe('1');

    component.addToCart(product);
    component.clearAllAppPrefix();
    expect(component.cartStore.totalItems()).toBe(0);
  });

  it('should switch to ttl tab, persist filters with TTL envelope, and inspect status', () => {
    component.selectTab('ttl');
    component.updateFilters({ query: 'signals', category: 'courses' });
    fixture.detectChanges();

    expect(component.filtersStore.state().query).toBe('signals');
    expect(component.rawTtlStoragePayload()).toBeTruthy();

    component.checkTtlStatus();
    expect(component.ttlStatusMessage()).toContain('válido');

    component.clearFilters();
    expect(component.filtersStore.state().query).toBe('');

    component.checkTtlStatus();
    expect(component.ttlStatusMessage()).toContain('expirado');

    localStorage.setItem('rss-app:search-filters', '{invalid-json');
    component.refreshTtlInspection();
    expect(component.rawTtlStoragePayload()).toBe('{invalid-json');
  });

  it('should switch to memory tab and demonstrate initialEmit=false, silent updates, and primitive guard', () => {
    component.selectTab('memory');
    fixture.detectChanges();

    expect(component.counterStore.state()).toBe(0);
    expect(component.counterEmissionsLog()).toEqual([]);

    component.counterStore.increment(true);
    expect(component.counterStore.state()).toBe(1);
    expect(component.counterEmissionsLog()).toEqual([]);

    component.counterStore.increment(false);
    expect(component.counterStore.state()).toBe(2);
    expect(component.counterEmissionsLog()).toEqual([2]);

    component.testPrimitivePartialGuard();
    expect(component.primitiveGuardMessage()).toContain('plain object states');

    component.clearCounterLog();
    expect(component.counterEmissionsLog()).toEqual([]);
    expect(component.primitiveGuardMessage()).toBeNull();
  });
});
