import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { RssZoomControlsComponent } from './rss-zoom-controls.component';

describe('RssZoomControlsComponent', () => {
  it('should emit zoom, rotation, and reset events while respecting bounds', () => {
    TestBed.configureTestingModule({ imports: [RssZoomControlsComponent] });
    const fixture = TestBed.createComponent(RssZoomControlsComponent);
    const cmp = fixture.componentInstance;

    const scaleSpy = vi.fn();
    const rotateSpy = vi.fn();
    const resetSpy = vi.fn();
    cmp.scaleChange.subscribe(scaleSpy);
    cmp.rotate.subscribe(rotateSpy);
    cmp.resetZoom.subscribe(resetSpy);

    fixture.componentRef.setInput('scale', 100);
    fixture.componentRef.setInput('minScale', 100);
    fixture.componentRef.setInput('maxScale', 150);
    fixture.componentRef.setInput('step', 25);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;

    // At minScale, zoomOut does not emit
    cmp.zoomOut();
    expect(scaleSpy).not.toHaveBeenCalled();

    // Click zoomIn button in DOM -> emits 125
    el.querySelector<HTMLButtonElement>('[aria-label="Aumentar zoom"]')?.click();
    expect(scaleSpy).toHaveBeenLastCalledWith(125);

    // At maxScale, zoomIn does not emit
    fixture.componentRef.setInput('scale', 150);
    fixture.detectChanges();
    cmp.zoomIn();
    expect(scaleSpy).toHaveBeenCalledTimes(1);

    // Click zoomOut button in DOM -> emits 125
    el.querySelector<HTMLButtonElement>('[aria-label="Diminuir zoom"]')?.click();
    expect(scaleSpy).toHaveBeenLastCalledWith(125);

    // Click rotate left / right buttons in DOM
    el.querySelector<HTMLButtonElement>('[aria-label="Girar 90 graus à esquerda"]')?.click();
    expect(rotateSpy).toHaveBeenLastCalledWith(-90);
    el.querySelector<HTMLButtonElement>('[aria-label="Girar 90 graus à direita"]')?.click();
    expect(rotateSpy).toHaveBeenLastCalledWith(90);

    // Click reset button in DOM -> emits minScale and resetZoom
    el.querySelector<HTMLButtonElement>('[aria-label="Resetar zoom e rotação"]')?.click();
    expect(scaleSpy).toHaveBeenLastCalledWith(100);
    expect(resetSpy).toHaveBeenCalledTimes(1);

    // Hiding rotate controls works cleanly
    fixture.componentRef.setInput('showRotate', false);
    fixture.detectChanges();
    expect(el.querySelector('[aria-label="Girar 90 graus à direita"]')).toBeNull();
  });
});
