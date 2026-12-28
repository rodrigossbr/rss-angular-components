import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RssCameraOverlayComponent } from './rss-camera-overlay.component';

describe('RssCameraOverlayComponent', () => {
  it('should render built-in SVG overlays (document, card, selfie, grid), custom overlayUrl, and hints', () => {
    TestBed.configureTestingModule({ imports: [RssCameraOverlayComponent] });
    const fixture = TestBed.createComponent(RssCameraOverlayComponent);
    const el = fixture.nativeElement as HTMLElement;

    // Default 'none' renders nothing
    fixture.detectChanges();
    expect(el.querySelector('.rss-cam-overlay-layer')).toBeNull();

    // Document overlay + default hint
    fixture.componentRef.setInput('overlay', 'document');
    fixture.detectChanges();
    expect(el.querySelector('svg')).toBeTruthy();
    expect(el.textContent).toContain('documento');

    // Card overlay + default hint
    fixture.componentRef.setInput('overlay', 'card');
    fixture.detectChanges();
    expect(el.textContent).toContain('cartão');

    // Selfie overlay + default hint
    fixture.componentRef.setInput('overlay', 'selfie');
    fixture.detectChanges();
    expect(el.textContent).toContain('rosto');

    // Grid overlay (no default hint)
    fixture.componentRef.setInput('overlay', 'grid');
    fixture.detectChanges();
    expect(el.querySelector('.rss-cam-overlay-hint')).toBeNull();

    // Explicit custom hint + custom overlayUrl
    fixture.componentRef.setInput('overlayUrl', '/assets/custom-frame.png');
    fixture.componentRef.setInput('hintText', 'Dica customizada');
    fixture.detectChanges();
    expect(el.querySelector<HTMLImageElement>('.rss-cam-overlay-custom')?.src).toContain(
      'custom-frame.png',
    );
    expect(el.textContent).toContain('Dica customizada');
  });
});
