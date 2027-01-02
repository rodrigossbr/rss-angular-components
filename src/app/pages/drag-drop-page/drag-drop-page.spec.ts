import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { DragDropPage } from './drag-drop-page';

class SpecPointerHelper {
  public static event(type: string, clientX: number, clientY: number): PointerEvent {
    const EventCtor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent;
    const ev = new EventCtor(type, {
      bubbles: true,
      cancelable: true,
      clientX,
      clientY,
      button: 0,
    });
    Object.defineProperty(ev, 'pointerId', { value: 1 });
    Object.defineProperty(ev, 'pointerType', { value: 'mouse' });
    return ev as PointerEvent;
  }
}

describe('DragDropPage', () => {
  it('renders full API playground controls, live service bar, and 4 code snippets', () => {
    const fixture = TestBed.createComponent(DragDropPage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const text = host.textContent;
    expect(text).toContain('@rssbr/drag-drop');
    expect(text).toContain('RssDragDropService');
    expect(text).toContain('Viewport');
    expect(text).toContain('40×20');
    expect(text).toContain('sortingDisabled');
    expect(text).toContain('copyArrayItem');
    expect(text).toContain('Hotfix');
    expect(text).toContain('Pointer Events engine (60 FPS)');
    expect(text).toContain('Publish @rssbr/drag-drop');
    expect(host.querySelectorAll('app-code-snippet')).toHaveLength(4);
  });

  it('moves the free drag tile, resets on config change, and works without autoTransform', () => {
    const fixture = TestBed.createComponent(DragDropPage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const stage = host.querySelector<HTMLElement>('.free-stage');
    const tile = host.querySelector<HTMLElement>('.drag-tile');
    if (!stage || !tile) {
      throw new Error('Expected .free-stage and .drag-tile elements');
    }

    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 600,
      bottom: 220,
      width: 600,
      height: 220,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(tile, 'getBoundingClientRect').mockReturnValue({
      left: 16,
      top: 16,
      right: 136,
      bottom: 76,
      width: 120,
      height: 60,
      x: 16,
      y: 16,
      toJSON: () => ({}),
    });

    expect(tile.style.transform).toBe('translate3d(16px, 16px, 0)');

    tile.dispatchEvent(SpecPointerHelper.event('pointerdown', 10, 10));
    tile.dispatchEvent(SpecPointerHelper.event('pointermove', 60, 40));
    tile.dispatchEvent(SpecPointerHelper.event('pointerup', 60, 40));
    fixture.detectChanges();
    expect(tile.style.transform).toBe('translate3d(66px, 46px, 0)');

    // Toggling autoTransform resets tile back to initial (16, 16) using left/top
    const checkboxes = Array.from(host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
    const autoTransformCheckbox = checkboxes.find((cb) =>
      cb.parentElement?.textContent.includes('Auto transform'),
    );
    if (!autoTransformCheckbox) {
      throw new Error('Expected Auto transform checkbox');
    }
    autoTransformCheckbox.click();
    fixture.detectChanges();

    expect(tile.style.transform).toBe('');
    expect(tile.style.left).toBe('16px');
    expect(tile.style.top).toBe('16px');

    // Dragging with autoTransform off updates left/top without transform
    tile.dispatchEvent(SpecPointerHelper.event('pointerdown', 10, 10));
    tile.dispatchEvent(SpecPointerHelper.event('pointermove', 60, 40));
    tile.dispatchEvent(SpecPointerHelper.event('pointerup', 60, 40));
    fixture.detectChanges();

    expect(tile.style.transform).toBe('');
    expect(tile.style.left).toBe('66px');
    expect(tile.style.top).toBe('46px');

    // Changing axis lock resets back to initial position (16, 16)
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('button'));
    const axisXBtn = buttons.find((btn) => btn.textContent.trim() === 'X');
    if (!axisXBtn) {
      throw new Error('Expected axis X button');
    }
    axisXBtn.click();
    fixture.detectChanges();

    expect(tile.style.left).toBe('16px');
    expect(tile.style.top).toBe('16px');
  });
});
