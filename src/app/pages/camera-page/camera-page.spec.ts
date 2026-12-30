import { TestBed } from '@angular/core/testing';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { CameraPage } from './camera-page';

describe('CameraPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CameraPage],
    }).compileComponents();
    TestBed.inject(PlaygroundI18nService).setLang('pt');
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render interactive @rssbr/camera playground and toggle fullscreen mode', () => {
    const fixture = TestBed.createComponent(CameraPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('@rssbr/camera');
    expect(el.querySelector('rss-camera')).toBeTruthy();

    const fullscreenBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent.includes('Tela Cheia'),
    );
    fullscreenBtn?.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('rss-camera').length).toBe(2);

    const closeBtn = el.querySelector<HTMLButtonElement>('[aria-label="Fechar câmera"]');
    closeBtn?.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('rss-camera').length).toBe(1);

    // Custom / dynamic overlay sample button applies & clears overlayUrl
    const sampleBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent.includes('Crachá/CNH'),
    );
    sampleBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Limpar Moldura Custom');

    const clearBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent.includes('Limpar Moldura Custom'),
    );
    clearBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Limpar Moldura Custom');

    // Signal Forms & Reactive Forms KYC integration
    expect(el.querySelector('#cam-sf-name')).toBeTruthy();
    const attachSampleBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent.includes('Anexar Foto de Exemplo'),
    );
    attachSampleBtn?.click();
    fixture.detectChanges();
    el.querySelector<HTMLFormElement>('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(el.textContent).toContain('Signal Forms');

    const formTabs = Array.from(el.querySelectorAll<HTMLButtonElement>('.forms-mode-tabs button'));
    formTabs[1]?.click();
    fixture.detectChanges();
    expect(el.querySelector('#cam-rf-name')).toBeTruthy();
    el.querySelector<HTMLFormElement>('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(el.textContent).toContain('Reactive Forms');
  });
});
