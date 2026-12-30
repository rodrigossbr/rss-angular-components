import { RssI18nPlaceholderMismatch } from './i18n-placeholder-mismatch.model';

export interface RssI18nIntegrityIssue {
  readonly lang: string;
  readonly missingKeys: readonly string[];
  readonly extraKeys: readonly string[];
  readonly placeholderMismatches: readonly RssI18nPlaceholderMismatch[];
}
