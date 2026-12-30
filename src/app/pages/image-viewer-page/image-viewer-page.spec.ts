import { TestBed } from '@angular/core/testing';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { ImageViewerPage } from './image-viewer-page';

describe('ImageViewerPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ImageViewerPage],
    }).compileComponents();
    TestBed.inject(PlaygroundI18nService).setLang('pt');
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render interactive @rssbr/image-viewer playground and update event status', () => {
    const fixture = TestBed.createComponent(ImageViewerPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('@rssbr/image-viewer');
    expect(el.querySelector('rss-image-viewer')).toBeTruthy();

    // Select second thumbnail and open/close lightbox
    el.querySelectorAll<HTMLButtonElement>('.rss-thumb-card')[1].click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Harley-Davidson Softail Standard');

    el.querySelector<HTMLDivElement>('.rss-iv-stage')?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Lightbox aberto');

    el.querySelector<HTMLButtonElement>('.rss-lightbox-close')?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Lightbox fechado');

    // Interactive [rssDraggable] sandbox renders with handle and axis controls
    expect(el.querySelector('.drag-sandbox-card')).toBeTruthy();
    expect(el.querySelector('.drag-sandbox-handle')).toBeTruthy();
    const lockXBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.drag-toolbar button')).find(
      (btn) => btn.textContent.includes('Travar X'),
    );
    lockXBtn?.click();
    fixture.detectChanges();
    expect(lockXBtn?.classList.contains('chip-active')).toBe(true);

    // Signal Forms & Reactive Forms integration
    expect(el.querySelector('#iv-sf-name')).toBeTruthy();
    el.querySelector<HTMLFormElement>('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(el.textContent).toContain('Signal Forms');

    const formTabs = Array.from(el.querySelectorAll<HTMLButtonElement>('.forms-mode-tabs button'));
    formTabs[1]?.click();
    fixture.detectChanges();
    expect(el.querySelector('#iv-rf-name')).toBeTruthy();
    el.querySelector<HTMLFormElement>('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(el.textContent).toContain('Reactive Forms');
  });
});
