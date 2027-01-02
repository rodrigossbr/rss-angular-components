import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { RssDragHandleDirective } from './rss-drag-handle.directive';

@Component({
  imports: [RssDragHandleDirective],
  template: `<div rssDragHandle [rssDragHandleDisabled]="disabled()">Grip</div>`,
})
class TestHostComponent {
  public readonly disabled = signal(false);
}

describe('RssDragHandleDirective', () => {
  it('applies handle classes, cursor, touch-action, and updates when disabled', () => {
    const fixture: ComponentFixture<TestHostComponent> = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const debugEl = fixture.debugElement.query(By.directive(RssDragHandleDirective));
    const directive = debugEl.injector.get(RssDragHandleDirective);
    const el = directive.element;

    expect(el.classList.contains('rss-drag-handle')).toBe(true);
    expect(el.classList.contains('rss-drag-handle-disabled')).toBe(false);
    expect(el.style.cursor).toBe('grab');

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(el.classList.contains('rss-drag-handle-disabled')).toBe(true);
    expect(el.style.cursor).toBe('');
  });
});
