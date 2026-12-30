import { RssI18nIntegrityIssue } from './i18n-integrity-issue.model';

export interface RssI18nIntegrityReport {
  readonly valid: boolean;
  readonly referenceLang: string;
  readonly checkedLangs: readonly string[];
  readonly issues: readonly RssI18nIntegrityIssue[];
}
