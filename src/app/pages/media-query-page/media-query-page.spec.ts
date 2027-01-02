import { TestBed } from '@angular/core/testing';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { MediaQueryPage } from './media-query-page';

describe('MediaQueryPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.body.className = '';
    await TestBed.configureTestingModule({
      imports: [MediaQueryPage],
    }).compileComponents();
    TestBed.inject(PlaygroundI18nService).setLang('pt');
  });

  afterEach(() => {
    localStorage.clear();
    document.body.className = '';
  });

  it('should render live inspector, toggle body monitoring, and evaluate custom CSS queries', async () => {
    const fixture = TestBed.createComponent(MediaQueryPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('@rssbr/media-query');
    expect(el.querySelectorAll('.bp-tier')).toHaveLength(5);
    expect(el.querySelector('.directive-host')).toBeTruthy();
    expect(el.textContent).toContain('isAtLeast(Medium)');
    expect(el.textContent).toContain('isAtMost(Small)');
    expect(el.textContent).toContain('handset-landscape');
    expect(el.textContent).toContain('High Contrast:');
    expect(el.textContent).toContain('Print:');

    const quickBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.quick-queries button')).find(
      (btn) => btn.textContent.trim() === 'touch',
    );
    expect(quickBtn).toBeTruthy();
    quickBtn?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    const input = el.querySelector<HTMLInputElement>('#mq-custom-query');
    expect(input?.value).toBe('touch');

    const bpClasses = ['xsmall', 'small', 'medium', 'large', 'xlarge'];
    const monitorBtn = el.querySelector<HTMLButtonElement>('.btn-primary');
    monitorBtn?.click();
    fixture.detectChanges();
    expect(Array.from(document.body.classList).some((c) => bpClasses.includes(c))).toBe(true);

    monitorBtn?.click();
    fixture.detectChanges();
    expect(Array.from(document.body.classList).some((c) => bpClasses.includes(c))).toBe(false);
  });
});
