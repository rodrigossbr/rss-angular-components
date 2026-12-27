import { Injectable } from '@angular/core';
import { StateStoreService } from 'rss-state-store';
import { SearchFiltersState } from '../../models/search-filters.model';

export const FILTERS_DEMO_TTL_MS = 15_000;

@Injectable({
  providedIn: 'root',
})
export class SearchFiltersStore extends StateStoreService<SearchFiltersState> {
  public constructor() {
    super('rss-app', 'search-filters', {
      storage: 'local',
      ttlMs: FILTERS_DEMO_TTL_MS,
    });
  }

  public override initialState(): SearchFiltersState {
    return {
      query: '',
      category: 'all',
      onlyActive: true,
    };
  }
}
