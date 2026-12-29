import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RssCameraOverlay } from '../../models/camera.models';
import { RssCameraOverlayComponent } from './rss-camera-overlay.component';

describe('RssCameraOverlayComponent', () => {
  it('should render all 11 built-in overlays (documents, devices, utilities), custom overlayUrl, and hints', () => {
    TestBed.configureTestingModule({ imports: [RssCameraOverlayComponent] });
    const fixture = TestBed.createComponent(RssCameraOverlayComponent);
    const el = fixture.nativeElement as HTMLElement;

    // Default 'none' renders nothing
    fixture.detectChanges();
    expect(el.querySelector('.rss-cam-overlay-layer')).toBeNull();

    const cases: readonly { overlay: RssCameraOverlay; selector: string; hintPart: string }[] = [
      { overlay: 'document', selector: '.rss-cam-guide-document', hintPart: 'documento' },
      { overlay: 'cnh', selector: '.rss-cam-guide-cnh', hintPart: 'CNH' },
      { overlay: 'card', selector: '.rss-cam-guide-card', hintPart: 'cartão' },
      { overlay: 'passport', selector: '.rss-cam-guide-passport', hintPart: 'passaporte' },
      { overlay: 'selfie', selector: '.rss-cam-guide-selfie', hintPart: 'rosto' },
      { overlay: 'selfie-document', selector: '.rss-cam-guide-selfie-doc', hintPart: 'esquerda' },
      { overlay: 'smartphone', selector: '.rss-cam-guide-smartphone', hintPart: 'smartphone' },
      { overlay: 'tablet', selector: '.rss-cam-guide-tablet', hintPart: 'tablet' },
      { overlay: 'notebook', selector: '.rss-cam-guide-notebook', hintPart: 'notebook' },
      { overlay: 'qrcode', selector: '.rss-cam-guide-qrcode', hintPart: 'QR Code' },
    ];

    for (const item of cases) {
      fixture.componentRef.setInput('overlay', item.overlay);
      fixture.detectChanges();
      expect(el.querySelector(item.selector)).toBeTruthy();
      expect(el.textContent).toContain(item.hintPart);
    }

    // Grid overlay (no default hint)
    fixture.componentRef.setInput('overlay', 'grid');
    fixture.detectChanges();
    expect(el.querySelector('.rss-cam-guide-grid')).toBeTruthy();
    expect(el.querySelector('.rss-cam-overlay-hint')).toBeNull();

    // Custom overlayUrl without hintText must not leak built-in overlay default hint
    fixture.componentRef.setInput('overlay', 'document');
    fixture.componentRef.setInput('overlayUrl', '/assets/custom-frame.png');
    fixture.detectChanges();
    expect(el.querySelector<HTMLImageElement>('.rss-cam-overlay-custom')?.src).toContain(
      'custom-frame.png',
    );
    expect(el.querySelector('.rss-cam-overlay-hint')).toBeNull();

    // Explicit custom hint + custom overlayUrl
    fixture.componentRef.setInput('hintText', 'Dica customizada');
    fixture.detectChanges();
    expect(el.textContent).toContain('Dica customizada');
  });
});
