import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { RssImageItem } from '../../models/image-viewer.models';
import { RssImageLightboxComponent } from './rss-image-lightbox.component';

const GALLERY: readonly RssImageItem[] = [
  { src: '/img/1.jpg', title: 'Moto 1' },
  { src: '/img/2.jpg', title: 'Moto 2' },
];

describe('RssImageLightboxComponent', () => {
  it('should navigate images, zoom via wheel/keyboard, rotate, pan, and close via backdrop/Esc', () => {
    TestBed.configureTestingModule({ imports: [RssImageLightboxComponent] });
    const fixture = TestBed.createComponent(RssImageLightboxComponent);
    const cmp = fixture.componentInstance;

    const closedSpy = vi.fn();
    const indexSpy = vi.fn();
    cmp.closed.subscribe(closedSpy);
    cmp.indexChange.subscribe(indexSpy);

    fixture.componentRef.setInput('images', GALLERY);
    fixture.componentRef.setInput('initialIndex', 0);
    fixture.detectChanges();

    expect(cmp.activeIndex()).toBe(0);

    const el = fixture.nativeElement as HTMLElement;
    // Click prev/next buttons in DOM + keyboard navigation
    el.querySelector<HTMLButtonElement>('.rss-lightbox-next')?.click();
    expect(cmp.activeIndex()).toBe(1);
    expect(indexSpy).toHaveBeenLastCalledWith(1);

    el.querySelector<HTMLButtonElement>('.rss-lightbox-prev')?.click();
    expect(cmp.activeIndex()).toBe(0);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(cmp.activeIndex()).toBe(1);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(cmp.activeIndex()).toBe(0);

    // Click embedded zoom controls in DOM (scaleChange, rotate, resetZoom)
    el.querySelector<HTMLButtonElement>('[aria-label="Aumentar zoom"]')?.click();
    fixture.detectChanges();
    expect(cmp.scale()).toBe(125);
    el.querySelector<HTMLButtonElement>('[aria-label="Diminuir zoom"]')?.click();
    fixture.detectChanges();
    expect(cmp.scale()).toBe(100);
    el.querySelector<HTMLButtonElement>('[aria-label="Girar 90 graus à direita"]')?.click();
    expect(cmp.rotation()).toBe(90);
    el.querySelector<HTMLButtonElement>('[aria-label="Resetar zoom e rotação"]')?.click();
    expect(cmp.rotation()).toBe(0);

    // Keyboard zoom +, =, -, 0, r/R, and ignored key
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }));
    expect(cmp.scale()).toBe(125);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '=' }));
    expect(cmp.scale()).toBe(150);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '-' }));
    expect(cmp.scale()).toBe(125);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }));
    expect(cmp.rotation()).toBe(90);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    expect(cmp.rotation()).toBe(90);

    // Drag pan while zoomed in (must preserve scale & pan across change detection / effects!)
    fixture.detectChanges();
    const media = el.querySelector<HTMLDivElement>('.rss-lightbox-media');
    media?.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 0, clientY: 0 }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 25, clientY: -15 }));
    fixture.detectChanges();
    expect(cmp.scale()).toBe(125);
    expect(cmp.pan()).toEqual({ x: 25, y: -15 });
    document.dispatchEvent(new MouseEvent('pointerup'));
    fixture.detectChanges();
    expect(cmp.scale()).toBe(125);
    expect(cmp.pan()).toEqual({ x: 25, y: -15 });

    // Wheel zoom in & out
    const stage = el.querySelector<HTMLDivElement>('.rss-lightbox-stage');
    stage?.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, cancelable: true }));
    expect(cmp.scale()).toBe(150);
    stage?.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true }));
    expect(cmp.scale()).toBe(125);

    // Keyboard reset '0'
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '0' }));
    expect(cmp.scale()).toBe(100);
    expect(cmp.rotation()).toBe(0);
    expect(cmp.pan()).toEqual({ x: 0, y: 0 });

    // Disable rotate ignores 'R'
    fixture.componentRef.setInput('enableRotate', false);
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'R' }));
    expect(cmp.rotation()).toBe(0);

    // Clicking inner element does NOT close; clicking close button, backdrop & Escape DO close
    const backdrop = el.querySelector<HTMLDivElement>('.rss-lightbox-backdrop');
    stage?.click();
    expect(closedSpy).not.toHaveBeenCalled();

    el.querySelector<HTMLButtonElement>('.rss-lightbox-close')?.click();
    expect(closedSpy).toHaveBeenCalledTimes(1);

    backdrop?.click();
    expect(closedSpy).toHaveBeenCalledTimes(2);

    // Escape closes
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closedSpy).toHaveBeenCalledTimes(3);
  });

  it('should handle empty and single-image galleries safely', () => {
    TestBed.configureTestingModule({ imports: [RssImageLightboxComponent] });
    const fixture = TestBed.createComponent(RssImageLightboxComponent);
    const cmp = fixture.componentInstance;

    fixture.componentRef.setInput('images', []);
    fixture.detectChanges();
    cmp.previous();
    cmp.next();
    expect(cmp.activeIndex()).toBe(0);

    fixture.componentRef.setInput('images', [{ src: '/only.jpg' }]);
    fixture.detectChanges();
    cmp.previous();
    cmp.next();
    expect(cmp.activeIndex()).toBe(0);
  });
});
