export interface SearchFiltersState {
  query: string;
  category: 'all' | 'books' | 'courses' | 'tools';
  onlyActive: boolean;
}
