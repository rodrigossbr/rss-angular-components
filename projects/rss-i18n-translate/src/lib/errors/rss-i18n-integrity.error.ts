import { RssI18nIntegrityReport } from '../models/i18n-integrity-report.model';

export class RssI18nIntegrityError extends Error {
  public readonly report: RssI18nIntegrityReport;

  public constructor(report: RssI18nIntegrityReport, message: string) {
    super(message);
    this.name = 'RssI18nIntegrityError';
    this.report = report;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
