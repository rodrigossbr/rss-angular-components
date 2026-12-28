import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { WelcomePage } from './welcome-page';

describe('WelcomePage', () => {
  let component: WelcomePage;
  let fixture: ComponentFixture<WelcomePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WelcomePage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(WelcomePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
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
    expect(el.textContent).toContain('RSS Angular Components');
    expect(el.textContent).toContain('@rssbr/state-store');
    expect(el.textContent).toContain('@rssbr/audio');
    expect(el.textContent).toContain('@rssbr/image-viewer');
    expect(el.textContent).toContain('@rssbr/camera');
    expect(el.querySelectorAll('.library-card')).toHaveLength(4);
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
