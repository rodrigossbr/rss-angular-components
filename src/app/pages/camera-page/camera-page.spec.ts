import { TestBed } from '@angular/core/testing';
import { CameraPage } from './camera-page';

describe('CameraPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CameraPage],
    }).compileComponents();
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
  });
});
