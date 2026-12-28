import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RssPoint } from '../../models/image-viewer.models';
import { RssDraggableDirective } from './rss-draggable.directive';

@Component({
  imports: [RssDraggableDirective],
  template: `
    <div
      class="drag-target"
      rssDraggable
      #drag="rssDraggable"
      [rssDraggableDisabled]="disabled()"
      (positionChange)="lastPos.set($event)"
    ></div>
  `,
})
class DraggableHostComponent {
  public readonly disabled = signal(false);
  public readonly lastPos = signal<RssPoint | null>(null);
}

describe('RssDraggableDirective', () => {
  it('should track pointer drag, emit position changes, ignore non-primary buttons, and reset when disabled', () => {
    TestBed.configureTestingModule({ imports: [DraggableHostComponent] });
    const fixture = TestBed.createComponent(DraggableHostComponent);
    fixture.detectChanges();

    const target = (fixture.nativeElement as HTMLElement).querySelector<HTMLDivElement>(
      '.drag-target',
    );
    expect(target).toBeTruthy();

    // Pointer move before down does nothing
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 50, clientY: 60 }));
    expect(fixture.componentInstance.lastPos()).toBeNull();

    // Right click (button 2) is ignored
    target?.dispatchEvent(new MouseEvent('pointerdown', { button: 2, clientX: 10, clientY: 10 }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 50, clientY: 60 }));
    expect(fixture.componentInstance.lastPos()).toBeNull();

    // Primary button drag updates position
    target?.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 20 }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 45, clientY: 70 }));
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 35, y: 50 });

    // Pointer up ends drag; subsequent move does nothing
    document.dispatchEvent(new MouseEvent('pointerup'));
    document.dispatchEvent(new MouseEvent('pointercancel'));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 100, clientY: 100 }));
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 35, y: 50 });

    // Disabling resets position to (0, 0)
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 0, y: 0 });

    // Pointer down while disabled is ignored
    target?.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10 }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 30, clientY: 30 }));
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 0, y: 0 });
  });
});
