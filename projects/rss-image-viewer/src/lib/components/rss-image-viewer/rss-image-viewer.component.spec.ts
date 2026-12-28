import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { RssImageItem } from '../../models/image-viewer.models';
import { RssImageViewerComponent } from './rss-image-viewer.component';

const IMAGES: readonly RssImageItem[] = [
  { src: '/img/1.jpg', title: 'Moto 1', alt: 'Moto 1' },
  { src: '/img/2.jpg', title: 'Moto 2' },
];

describe('RssImageViewerComponent', () => {
  it('should select images, drive hover magnifier, open/close lightbox, and support sizes & thumbnail positions', () => {
    TestBed.configureTestingModule({ imports: [RssImageViewerComponent] });
    const fixture = TestBed.createComponent(RssImageViewerComponent);
    const cmp = fixture.componentInstance;

    const selectedSpy = vi.fn();
    const openedSpy = vi.fn();
    const closedSpy = vi.fn();
    cmp.imageSelected.subscribe(selectedSpy);
    cmp.lightboxOpened.subscribe(openedSpy);
    cmp.lightboxClosed.subscribe(closedSpy);

    // Empty state
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Nenhuma imagem disponível',
    );
    cmp.openLightbox();
    expect(openedSpy).not.toHaveBeenCalled();

    // Load images + test bounds guard on selectImageByIndex
    fixture.componentRef.setInput('images', IMAGES);
    fixture.detectChanges();
    cmp.selectImageByIndex(-1);
    cmp.selectImageByIndex(5);
    expect(selectedSpy).not.toHaveBeenCalled();

    const el = fixture.nativeElement as HTMLElement;
    // Click thumbnail before stage (left rail)
    el.querySelectorAll<HTMLButtonElement>('.rss-thumb-card')[1].click();
    fixture.detectChanges();
    expect(cmp.selectedIndex()).toBe(1);
    expect(selectedSpy).toHaveBeenLastCalledWith(IMAGES[1]);

    // Hover magnifier with mocked getBoundingClientRect
    const stage = el.querySelector<HTMLDivElement>('.rss-iv-stage');
    if (!stage) {
      throw new Error('Expected .rss-iv-stage element');
    }
    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 600,
      height: 400,
      right: 700,
      bottom: 450,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });

    stage.dispatchEvent(new MouseEvent('mousemove', { clientX: 300, clientY: 200 }));
    fixture.detectChanges();
    expect(el.querySelector('.rss-iv-lens')).toBeTruthy();
    expect(el.querySelector('.rss-iv-zoom-preview.rss-iv-zoom-right')).toBeTruthy();

    // Test configurable magnifier positions: left, top, bottom, and inside
    fixture.componentRef.setInput('magnifierPosition', 'left');
    fixture.detectChanges();
    expect(el.querySelector('.rss-iv-zoom-preview.rss-iv-zoom-left')).toBeTruthy();

    fixture.componentRef.setInput('magnifierPosition', 'top');
    fixture.detectChanges();
    expect(el.querySelector('.rss-iv-zoom-preview.rss-iv-zoom-top')).toBeTruthy();

    fixture.componentRef.setInput('magnifierPosition', 'bottom');
    fixture.detectChanges();
    expect(el.querySelector('.rss-iv-zoom-preview.rss-iv-zoom-bottom')).toBeTruthy();

    fixture.componentRef.setInput('magnifierPosition', 'inside');
    fixture.detectChanges();
    expect(el.querySelector('.rss-iv-zoom-inside')).toBeTruthy();
    expect(el.querySelector('.rss-iv-lens')).toBeNull();

    fixture.componentRef.setInput('magnifierPosition', 'right');
    stage.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(el.querySelector('.rss-iv-lens')).toBeNull();

    // Responsive size + fallback rect dimensions (0x0 in jsdom) + thumbnail positions (right/bottom/top/none)
    fixture.componentRef.setInput('size', 'responsive');
    fixture.componentRef.setInput('thumbnailPosition', 'bottom');
    fixture.detectChanges();
    el.querySelectorAll<HTMLButtonElement>('.rss-thumb-card')[0].click();
    fixture.detectChanges();
    expect(cmp.selectedIndex()).toBe(0);

    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      right: 0,
      bottom: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    stage.dispatchEvent(new MouseEvent('mousemove', { clientX: 50, clientY: 50 }));
    fixture.detectChanges();

    fixture.componentRef.setInput('thumbnailPosition', 'right');
    fixture.detectChanges();
    fixture.componentRef.setInput('thumbnailPosition', 'top');
    fixture.detectChanges();
    fixture.componentRef.setInput('thumbnailPosition', 'none');
    fixture.detectChanges();

    // Click stage in DOM to open lightbox, navigate inside lightbox, and close via button
    stage.click();
    fixture.detectChanges();
    expect(cmp.lightboxOpen()).toBe(true);
    expect(openedSpy).toHaveBeenCalledWith(IMAGES[0]);

    el.querySelector<HTMLButtonElement>('.rss-lightbox-next')?.click();
    fixture.detectChanges();
    expect(cmp.selectedIndex()).toBe(1);

    el.querySelector<HTMLButtonElement>('.rss-lightbox-close')?.click();
    fixture.detectChanges();
    expect(cmp.lightboxOpen()).toBe(false);
    expect(closedSpy).toHaveBeenCalledTimes(1);

    // Keyboard activation (Enter & Space) on stage opens lightbox
    stage.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(cmp.lightboxOpen()).toBe(true);
    cmp.closeLightbox();
    fixture.detectChanges();

    stage.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }));
    fixture.detectChanges();
    expect(cmp.lightboxOpen()).toBe(true);
    cmp.closeLightbox();
    fixture.detectChanges();
    expect(closedSpy).toHaveBeenCalledTimes(3);

    // Calling closeLightbox while closed is a no-op
    cmp.closeLightbox();
    expect(closedSpy).toHaveBeenCalledTimes(3);

    // Disabled magnifier & lightbox do nothing
    fixture.componentRef.setInput('enableMagnifier', false);
    fixture.componentRef.setInput('enableLightbox', false);
    fixture.detectChanges();
    stage.dispatchEvent(new MouseEvent('mousemove', { clientX: 50, clientY: 50 }));
    cmp.openLightbox();
    expect(cmp.lightboxOpen()).toBe(false);
  });

  it('should remain SSR-safe when PLATFORM_ID is server', () => {
    TestBed.configureTestingModule({
      imports: [RssImageViewerComponent],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const fixture = TestBed.createComponent(RssImageViewerComponent);
    fixture.componentRef.setInput('images', IMAGES);
    fixture.detectChanges();

    const stage = (fixture.nativeElement as HTMLElement).querySelector<HTMLDivElement>(
      '.rss-iv-stage',
    );
    stage?.dispatchEvent(new MouseEvent('mousemove', { clientX: 100, clientY: 100 }));
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.rss-iv-lens')).toBeNull();
  });
});
