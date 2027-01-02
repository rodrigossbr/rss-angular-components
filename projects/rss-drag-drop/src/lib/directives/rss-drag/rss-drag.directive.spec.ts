import { Component, PLATFORM_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';
import { RssDragAxis, RssDragEvent, RssDragPoint } from '../../models';
import { RssDragHandleDirective } from '../rss-drag-handle/rss-drag-handle.directive';
import { RssDragDirective } from './rss-drag.directive';

class PointerEventHelper {
  public static create(
    type: string,
    options: {
      clientX?: number;
      clientY?: number;
      pointerId?: number;
      pointerType?: string;
      button?: number;
    } = {},
  ): PointerEvent {
    const EventCtor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent;
    const ev = new EventCtor(type, {
      bubbles: true,
      cancelable: true,
      clientX: options.clientX ?? 0,
      clientY: options.clientY ?? 0,
      button: options.button ?? 0,
    });
    Object.defineProperty(ev, 'pointerId', { value: options.pointerId ?? 1 });
    Object.defineProperty(ev, 'pointerType', { value: options.pointerType ?? 'mouse' });
    return ev as PointerEvent;
  }

  public static rect(left: number, top: number, width: number, height: number): DOMRect {
    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({}),
    };
  }
}

@Component({
  imports: [RssDragDirective],
  template: `
    <div class="boundary" style="width: 300px; height: 200px;">
      <div
        rssDrag
        [rssDragData]="data()"
        [rssDragDisabled]="disabled()"
        [rssDragLockAxis]="lockAxis()"
        [rssDragBoundary]="boundary()"
        [rssDragGrid]="grid()"
        [rssDragThreshold]="threshold()"
        [rssDragAutoTransform]="autoTransform()"
        [rssDragResetOnDrop]="resetOnDrop()"
        [rssDragInitialPosition]="initialPosition()"
        (dragStarted)="startedEvents.push($event)"
        (dragMoved)="movedEvents.push($event)"
        (dragEnded)="endedEvents.push($event)"
        (positionChange)="positions.push($event)"
      >
        Box
      </div>
    </div>
  `,
})
class FreeDragHostComponent {
  public readonly data = signal<string>('card-1');
  public readonly disabled = signal(false);
  public readonly lockAxis = signal<RssDragAxis | null>(null);
  public readonly boundary = signal<string | HTMLElement | null>(null);
  public readonly grid = signal<number | RssDragPoint | null>(null);
  public readonly threshold = signal(0);
  public readonly autoTransform = signal(true);
  public readonly resetOnDrop = signal<boolean | null>(null);
  public readonly initialPosition = signal<RssDragPoint | null>(null);

  public readonly startedEvents: RssDragEvent<string>[] = [];
  public readonly movedEvents: RssDragEvent<string>[] = [];
  public readonly endedEvents: RssDragEvent<string>[] = [];
  public readonly positions: RssDragPoint[] = [];
}

@Component({
  imports: [RssDragDirective, RssDragHandleDirective],
  template: `
    <div rssDrag>
      <div class="handle" rssDragHandle [rssDragHandleDisabled]="handleDisabled()">
        <span class="handle-icon">::</span>
      </div>
      <div class="body">Body</div>
    </div>
  `,
})
class HandleHostComponent {
  public readonly handleDisabled = signal(false);
}

describe('RssDragDirective', () => {
  it('drags freely with pointer events and applies translate3d', () => {
    const fixture: ComponentFixture<FreeDragHostComponent> =
      TestBed.createComponent(FreeDragHostComponent);
    fixture.detectChanges();

    const dragEl = fixture.debugElement.query(By.directive(RssDragDirective));
    const directive = dragEl.injector.get(RssDragDirective<string>);
    const el = directive.element;

    expect(el.classList.contains('rss-drag')).toBe(true);
    expect(el.style.cursor).toBe('grab');

    const dragStartEvent = new Event('dragstart', { bubbles: true, cancelable: true });
    el.dispatchEvent(dragStartEvent);
    expect(dragStartEvent.defaultPrevented).toBe(true);

    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 10, clientY: 20 }));
    fixture.detectChanges();
    expect(directive.isDragging()).toBe(true);
    expect(el.classList.contains('rss-dragging')).toBe(true);
    expect(el.style.cursor).toBe('grabbing');
    expect(el.style.userSelect).toBe('none');
    expect(el.style.zIndex).toBe('1000');

    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: 60, clientY: 90 }));
    fixture.detectChanges();
    expect(directive.position()).toEqual({ x: 50, y: 70 });
    expect(el.style.transform).toBe('translate3d(50px, 70px, 0)');

    // Mismatched pointer id is ignored
    el.dispatchEvent(
      PointerEventHelper.create('pointermove', { clientX: 200, clientY: 200, pointerId: 99 }),
    );
    expect(directive.position()).toEqual({ x: 50, y: 70 });

    el.dispatchEvent(
      PointerEventHelper.create('pointerup', { clientX: 60, clientY: 90, pointerId: 99 }),
    );
    expect(directive.isDragging()).toBe(true);

    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: 60, clientY: 90 }));
    fixture.detectChanges();
    expect(directive.isDragging()).toBe(false);
    expect(directive.position()).toEqual({ x: 50, y: 70 });
    expect(fixture.componentInstance.startedEvents).toHaveLength(1);
    expect(fixture.componentInstance.startedEvents[0].data).toBe('card-1');
    expect(fixture.componentInstance.movedEvents).toHaveLength(1);
    expect(fixture.componentInstance.endedEvents).toHaveLength(1);
    expect(fixture.componentInstance.endedEvents[0].delta).toEqual({ x: 50, y: 70 });
  });

  it('ignores disabled state, non-primary mouse button, and allows touch pointers', () => {
    const fixture = TestBed.createComponent(FreeDragHostComponent);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const directive = fixture.debugElement
      .query(By.directive(RssDragDirective))
      .injector.get(RssDragDirective<string>);
    const el = directive.element;

    expect(el.classList.contains('rss-drag-disabled')).toBe(true);
    expect(el.style.cursor).toBe('');

    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    expect(directive.isDragging()).toBe(false);

    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();

    // Right click ignored
    el.dispatchEvent(
      PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0, button: 2 }),
    );
    expect(directive.isDragging()).toBe(false);

    // Touch pointer allowed even with button !== 0
    el.dispatchEvent(
      PointerEventHelper.create('pointerdown', {
        clientX: 0,
        clientY: 0,
        pointerType: 'touch',
        button: -1,
      }),
    );
    expect(directive.isDragging()).toBe(true);

    el.dispatchEvent(
      PointerEventHelper.create('pointercancel', { clientX: 20, clientY: 20, pointerType: 'touch' }),
    );
    expect(directive.isDragging()).toBe(false);
  });

  it('supports lockAxis, grid snap, autoTransform false, resetOnDrop, and initialPosition', () => {
    const fixture = TestBed.createComponent(FreeDragHostComponent);
    fixture.componentInstance.initialPosition.set({ x: 10, y: 20 });
    fixture.componentInstance.lockAxis.set('x');
    fixture.componentInstance.grid.set(20);
    fixture.componentInstance.autoTransform.set(false);
    fixture.componentInstance.resetOnDrop.set(true);
    fixture.detectChanges();

    const directive = fixture.debugElement
      .query(By.directive(RssDragDirective))
      .injector.get(RssDragDirective<string>);
    const el = directive.element;

    expect(directive.position()).toEqual({ x: 10, y: 20 });
    expect(el.style.transform).toBe('');

    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: 27, clientY: 85 }));
    expect(directive.position()).toEqual({ x: 40, y: 20 });

    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: 27, clientY: 85 }));
    expect(directive.position()).toEqual({ x: 0, y: 0 });

    // Re-emitting a new object literal with identical coordinates must not overwrite dragged position
    directive.setPosition({ x: 35, y: 45 });
    fixture.componentInstance.initialPosition.set({ x: 10, y: 20 });
    fixture.detectChanges();
    expect(directive.position()).toEqual({ x: 35, y: 45 });

    // Changing initialPosition coordinates applies the new offset
    fixture.componentInstance.initialPosition.set({ x: 0, y: 0 });
    fixture.detectChanges();
    expect(directive.position()).toEqual({ x: 0, y: 0 });

    // Axis Y lock with point grid and programmatic setPosition / reset
    fixture.componentInstance.lockAxis.set('y');
    fixture.componentInstance.grid.set({ x: 10, y: 25 });
    fixture.componentInstance.resetOnDrop.set(false);
    fixture.detectChanges();

    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: 90, clientY: 38 }));
    expect(directive.position()).toEqual({ x: 0, y: 50 });
    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: 90, clientY: 38 }));
    expect(directive.position()).toEqual({ x: 0, y: 50 });

    directive.setPosition({ x: 12, y: 34 });
    expect(directive.position()).toEqual({ x: 12, y: 34 });
    directive.reset();
    expect(directive.position()).toEqual({ x: 0, y: 0 });
  });

  it('respects dragThreshold before activating drag', () => {
    const fixture = TestBed.createComponent(FreeDragHostComponent);
    fixture.componentInstance.threshold.set(10);
    fixture.detectChanges();

    const directive = fixture.debugElement
      .query(By.directive(RssDragDirective))
      .injector.get(RssDragDirective<string>);
    const el = directive.element;

    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    expect(directive.isDragging()).toBe(false);

    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: 3, clientY: 4 }));
    expect(directive.isDragging()).toBe(false);

    // Release before crossing threshold emits nothing
    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: 3, clientY: 4 }));
    expect(fixture.componentInstance.startedEvents).toHaveLength(0);
    expect(fixture.componentInstance.endedEvents).toHaveLength(0);

    // Crossing threshold activates drag and moves immediately
    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: 12, clientY: 0 }));
    expect(directive.isDragging()).toBe(true);
    expect(directive.position()).toEqual({ x: 12, y: 0 });
  });

  it('clamps movement against selector, HTMLElement, missing selector, and viewport boundaries', () => {
    const fixture = TestBed.createComponent(FreeDragHostComponent);
    fixture.componentInstance.boundary.set('.boundary');
    fixture.detectChanges();

    const hostEl = fixture.nativeElement as HTMLElement;
    const boundaryEl = hostEl.querySelector<HTMLElement>('.boundary');
    if (!boundaryEl) {
      throw new Error('Expected .boundary element');
    }
    const directive = fixture.debugElement
      .query(By.directive(RssDragDirective))
      .injector.get(RssDragDirective<string>);
    const el = directive.element;

    vi.spyOn(boundaryEl, 'getBoundingClientRect').mockReturnValue(
      PointerEventHelper.rect(0, 0, 200, 100),
    );
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(PointerEventHelper.rect(50, 20, 50, 40));

    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 50, clientY: 20 }));
    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: 400, clientY: -200 }));
    expect(directive.position()).toEqual({ x: 100, y: -20 });
    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: 400, clientY: -200 }));

    // HTMLElement boundary
    directive.reset();
    fixture.componentInstance.boundary.set(boundaryEl);
    fixture.detectChanges();
    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 50, clientY: 20 }));
    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: -200, clientY: 200 }));
    expect(directive.position()).toEqual({ x: -50, y: 40 });
    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: -200, clientY: 200 }));

    // Missing selector falls back to unbounded
    directive.reset();
    fixture.componentInstance.boundary.set('.does-not-exist');
    fixture.detectChanges();
    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: 999, clientY: 999 }));
    expect(directive.position()).toEqual({ x: 999, y: 999 });
    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: 999, clientY: 999 }));

    // Viewport boundary works without requiring a global DOMRect constructor
    directive.reset();
    fixture.componentInstance.boundary.set('viewport');
    fixture.detectChanges();
    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 50, clientY: 20 }));
    el.dispatchEvent(PointerEventHelper.create('pointermove', { clientX: -500, clientY: -500 }));
    expect(directive.position()).toEqual({ x: -50, y: -20 });
    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: -500, clientY: -500 }));
  });

  it('restricts drag initiation to enabled [rssDragHandle] elements', () => {
    const fixture = TestBed.createComponent(HandleHostComponent);
    fixture.detectChanges();

    const directive = fixture.debugElement
      .query(By.directive(RssDragDirective))
      .injector.get(RssDragDirective);
    const el = directive.element;
    const body = el.querySelector<HTMLElement>('.body');
    const icon = el.querySelector<HTMLElement>('.handle-icon');
    if (!body || !icon) {
      throw new Error('Expected .body and .handle-icon elements');
    }

    expect(el.style.cursor).toBe('');

    // Clicking outside handle does not drag
    body.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    expect(directive.isDragging()).toBe(false);

    // Direct non-Node target check via handler
    const directDown = PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 });
    (directive as unknown as { onPointerDown(e: PointerEvent): void }).onPointerDown(directDown);
    expect(directive.isDragging()).toBe(false);

    // Clicking inside handle icon starts drag
    icon.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    expect(directive.isDragging()).toBe(true);
    icon.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: 0, clientY: 0 }));

    // Disabled handle prevents dragging
    fixture.componentInstance.handleDisabled.set(true);
    fixture.detectChanges();
    icon.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }));
    expect(directive.isDragging()).toBe(false);
  });

  it('cleans up active drag on destroy and handles pointer capture APIs safely', () => {
    const fixture = TestBed.createComponent(FreeDragHostComponent);
    fixture.detectChanges();

    const directive = fixture.debugElement
      .query(By.directive(RssDragDirective))
      .injector.get(RssDragDirective<string>);
    const el = directive.element;

    const setCap = vi.fn();
    const hasCap = vi.fn(() => true);
    const relCap = vi.fn();
    el.setPointerCapture = setCap;
    el.hasPointerCapture = hasCap;
    el.releasePointerCapture = relCap;

    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 10, clientY: 10 }));
    expect(setCap).toHaveBeenCalledWith(1);
    el.dispatchEvent(PointerEventHelper.create('pointerup', { clientX: 10, clientY: 10 }));
    expect(relCap).toHaveBeenCalledWith(1);

    // Destroy while dragging cleanly cancels
    el.dispatchEvent(PointerEventHelper.create('pointerdown', { clientX: 10, clientY: 10 }));
    expect(directive.isDragging()).toBe(true);
    fixture.destroy();
    expect(directive.isDragging()).toBe(false);
  });

  it('is SSR-safe and ignores pointer events on the server', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const fixture = TestBed.createComponent(FreeDragHostComponent);
    fixture.detectChanges();

    const directive = fixture.debugElement
      .query(By.directive(RssDragDirective))
      .injector.get(RssDragDirective<string>);

    directive.element.dispatchEvent(
      PointerEventHelper.create('pointerdown', { clientX: 0, clientY: 0 }),
    );
    expect(directive.isDragging()).toBe(false);
  });
});
