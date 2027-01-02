import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { WelcomePage } from './welcome-page';

describe('WelcomePage', () => {
  let component: WelcomePage;
  let fixture: ComponentFixture<WelcomePage>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [WelcomePage],
      providers: [provideRouter([])],
    }).compileComponents();

    TestBed.inject(PlaygroundI18nService).setLang('pt');
    fixture = TestBed.createComponent(WelcomePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should render hero, pillars, library cards, and copy install command with auto-reset', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockRejectedValueOnce(new Error('denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    expect(component).toBeTruthy();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('RSS Angular Libs');
    expect(el.textContent).toContain('@rssbr/state-store');
    expect(el.textContent).toContain('@rssbr/audio');
    expect(el.textContent).toContain('@rssbr/image-viewer');
    expect(el.textContent).toContain('@rssbr/camera');
    expect(el.textContent).toContain('@rssbr/credit-card');
    expect(el.textContent).toContain('@rssbr/i18n-translate');
    expect(el.textContent).toContain('@rssbr/media-query');
    expect(el.textContent).toContain('@rssbr/drag-drop');
    expect(el.querySelectorAll('.library-card')).toHaveLength(8);
    expect(el.querySelectorAll('.pillar-card')).toHaveLength(4);

    const copyBtn = el.querySelector<HTMLButtonElement>('.copy-btn');
    copyBtn?.click();
    fixture.detectChanges();
    expect(writeText).toHaveBeenCalledWith('npm install @rssbr/state-store');
    expect(copyBtn?.textContent.trim()).toBe('Copiado!');

    await vi.advanceTimersByTimeAsync(1800);
    fixture.detectChanges();
    expect(copyBtn?.textContent.trim()).toBe('Copiar');
  });
});
