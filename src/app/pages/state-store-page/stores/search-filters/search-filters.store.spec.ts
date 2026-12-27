import { TestBed } from '@angular/core/testing';
import { FILTERS_DEMO_TTL_MS, SearchFiltersStore } from './search-filters.store';

describe('SearchFiltersStore', () => {
  let store: SearchFiltersStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(SearchFiltersStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should expose default initial state and persist updates with TTL', () => {
    expect(FILTERS_DEMO_TTL_MS).toBe(15_000);
    expect(store.state()).toEqual({
      query: '',
      category: 'all',
      onlyActive: true,
    });

    store.updatePartialState({ query: 'angular', onlyActive: false });
    expect(store.state()).toEqual({
      query: 'angular',
      category: 'all',
      onlyActive: false,
    });
    expect(store.hasCustomKey('')).toBe(true);
  });
});
