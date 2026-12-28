import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { RssDragAxis, RssDragEvent, RssPoint } from '../../models/image-viewer.models';
import { RssDraggableHandleDirective } from './rss-draggable-handle.directive';
import { RssDraggableDirective } from './rss-draggable.directive';

@Component({
  imports: [RssDraggableDirective],
  template: `
    <div class="boundary-box">
      <div
        class="drag-target"
        rssDraggable
        #drag="rssDraggable"
        [rssDraggableDisabled]="disabled()"
        [rssDraggableBoundary]="boundary()"
        [rssDraggableLockAxis]="lockAxis()"
        [rssDraggableAutoTransform]="autoTransform()"
        (positionChange)="lastPos.set($event)"
        (dragStarted)="startedEvents.push($event)"
        (dragMoved)="movedEvents.push($event)"
        (dragEnded)="endedEvents.push($event)"
      ></div>
    </div>
  `,
})
class DraggableHostComponent {
  public readonly dragDir = viewChild.required<RssDraggableDirective>('drag');
  public readonly disabled = signal(false);
  public readonly boundary = signal<string | HTMLElement | null>(null);
  public readonly lockAxis = signal<RssDragAxis | null>(null);
  public readonly autoTransform = signal(true);
  public readonly lastPos = signal<RssPoint | null>(null);
  public readonly startedEvents: RssDragEvent[] = [];
  public readonly movedEvents: RssDragEvent[] = [];
  public readonly endedEvents: RssDragEvent[] = [];
}

@Component({
  imports: [RssDraggableDirective, RssDraggableHandleDirective],
  template: `
    <div class="drag-card" rssDraggable (positionChange)="lastPos.set($event)">
      <div class="grip" rssDraggableHandle>Handle</div>
      <div class="body">Body</div>
    </div>
  `,
})
class HandleHostComponent {
  public readonly lastPos = signal<RssPoint | null>(null);
}

describe('RssDraggableDirective', () => {
  it('should auto-transform, support pointer capture, axis lock, boundary clamping, lifecycle outputs, and reset', () => {
    TestBed.configureTestingModule({ imports: [DraggableHostComponent] });
    const fixture = TestBed.createComponent(DraggableHostComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const boundaryEl = el.querySelector<HTMLDivElement>('.boundary-box');
    const target = el.querySelector<HTMLDivElement>('.drag-target');
    if (!target || !boundaryEl) {
      throw new Error('Expected host elements');
    }

    // Stub pointer capture (both success and throw branches)
    const captureSpy = vi.fn();
    const releaseSpy = vi.fn();
    target.setPointerCapture = captureSpy;
    target.releasePointerCapture = releaseSpy;

    // Pointer move before down does nothing
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 50, clientY: 60 }));
    expect(fixture.componentInstance.lastPos()).toBeNull();

    // Right click (button 2) is ignored
    target.dispatchEvent(new MouseEvent('pointerdown', { button: 2, clientX: 10, clientY: 10 }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 50, clientY: 60 }));
    expect(fixture.componentInstance.lastPos()).toBeNull();

    // Primary button drag updates position + auto-transform CSS style
    const dragStartEvent = new Event('dragstart', { cancelable: true });
    target.dispatchEvent(dragStartEvent);
    expect(dragStartEvent.defaultPrevented).toBe(true);

    const downEvent = new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 20 });
    Object.defineProperty(downEvent, 'pointerId', { value: 1 });
    target.dispatchEvent(downEvent);

    // Secondary pointer (multi-touch) move & up are ignored while pointerId 1 is active
    const otherMove = new MouseEvent('pointermove', { clientX: 999, clientY: 999 });
    Object.defineProperty(otherMove, 'pointerId', { value: 99 });
    document.dispatchEvent(otherMove);
    const otherUp = new MouseEvent('pointerup');
    Object.defineProperty(otherUp, 'pointerId', { value: 99 });
    document.dispatchEvent(otherUp);
    expect(fixture.componentInstance.lastPos()).toBeNull();

    const activeMove = new MouseEvent('pointermove', { clientX: 45, clientY: 70 });
    Object.defineProperty(activeMove, 'pointerId', { value: 1 });
    document.dispatchEvent(activeMove);
    fixture.detectChanges();

    expect(fixture.componentInstance.lastPos()).toEqual({ x: 35, y: 50 });
    expect(target.style.transform).toBe('translate3d(35px, 50px, 0)');
    expect(fixture.componentInstance.startedEvents).toHaveLength(1);
    expect(fixture.componentInstance.movedEvents).toHaveLength(1);
    expect(captureSpy).toHaveBeenCalledWith(1);

    const upEvent = new MouseEvent('pointerup');
    Object.defineProperty(upEvent, 'pointerId', { value: 1 });
    document.dispatchEvent(upEvent);
    document.dispatchEvent(new MouseEvent('pointercancel'));
    expect(fixture.componentInstance.endedEvents).toHaveLength(1);
    expect(releaseSpy).toHaveBeenCalledWith(1);

    // Axis lock X and Y
    fixture.componentInstance.dragDir().reset();
    fixture.detectChanges();
    expect(target.style.transform).toBe('');

    fixture.componentInstance.lockAxis.set('x');
    fixture.detectChanges();
    target.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 0, clientY: 0 }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 30, clientY: 80 }));
    document.dispatchEvent(new MouseEvent('pointerup'));
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 30, y: 0 });

    fixture.componentInstance.lockAxis.set('y');
    fixture.detectChanges();
    target.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 0, clientY: 0 }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 90, clientY: 25 }));
    document.dispatchEvent(new MouseEvent('pointerup'));
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 30, y: 25 });

    // Boundary clamping via CSS selector & HTMLElement + fallback for missing/zero boundary
    fixture.componentInstance.lockAxis.set(null);
    fixture.componentInstance.dragDir().reset();
    fixture.componentInstance.boundary.set('.non-existent');
    fixture.detectChanges();
    target.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 0, clientY: 0 }));
    document.dispatchEvent(new MouseEvent('pointerup'));

    // Zero-sized boundary rect
    fixture.componentInstance.boundary.set(boundaryEl);
    fixture.detectChanges();
    vi.spyOn(boundaryEl, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      width: 0,
      height: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    target.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 0, clientY: 0 }));
    document.dispatchEvent(new MouseEvent('pointerup'));

    // Real boundary rect (300x200) containing target (100x50 at 50,50)
    fixture.componentInstance.boundary.set('.boundary-box');
    fixture.detectChanges();
    vi.spyOn(boundaryEl, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 300,
      bottom: 200,
      width: 300,
      height: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: 50,
      top: 50,
      right: 150,
      bottom: 100,
      width: 100,
      height: 50,
      x: 50,
      y: 50,
      toJSON: () => ({}),
    });

    // Capture/release throwing errors are safely ignored
    target.setPointerCapture = () => {
      throw new Error('synthetic');
    };
    target.releasePointerCapture = () => {
      throw new Error('synthetic');
    };
    const boundedDown = new MouseEvent('pointerdown', { button: 0, clientX: 0, clientY: 0 });
    Object.defineProperty(boundedDown, 'pointerId', { value: 2 });
    target.dispatchEvent(boundedDown);
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 500, clientY: -500 }));
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 150, y: -50 });
    const boundedUp = new MouseEvent('pointerup');
    Object.defineProperty(boundedUp, 'pointerId', { value: 2 });
    document.dispatchEvent(boundedUp);

    // Programmatic setPosition & disabling autoTransform
    fixture.componentInstance.autoTransform.set(false);
    fixture.componentInstance.dragDir().setPosition({ x: 12, y: 18 });
    fixture.detectChanges();
    expect(target.style.transform).toBe('');
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 12, y: 18 });

    // Disabling resets position to (0, 0)
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 0, y: 0 });

    // Pointer down while disabled is ignored
    target.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10 }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 30, clientY: 30 }));
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 0, y: 0 });
  });

  it('should restrict drag initiation to [rssDraggableHandle] when present', () => {
    TestBed.configureTestingModule({ imports: [HandleHostComponent] });
    const fixture = TestBed.createComponent(HandleHostComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const body = el.querySelector<HTMLDivElement>('.body');
    const grip = el.querySelector<HTMLDivElement>('.grip');
    if (!body || !grip) {
      throw new Error('Expected handle elements');
    }

    // Dragging from body outside handle is ignored
    body.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 0, clientY: 0 }),
    );
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 40, clientY: 40 }));
    expect(fixture.componentInstance.lastPos()).toBeNull();

    // Dragging from handle works
    grip.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 0, clientY: 0 }),
    );
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 40, clientY: 20 }));
    document.dispatchEvent(new MouseEvent('pointerup'));
    expect(fixture.componentInstance.lastPos()).toEqual({ x: 40, y: 20 });
  });
});
