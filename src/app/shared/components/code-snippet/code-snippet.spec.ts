import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CodeSnippet } from './code-snippet';

describe('CodeSnippet', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CodeSnippet],
    }).compileComponents();
  });

  it('should render title, language, code, and copy to clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const fixture = TestBed.createComponent(CodeSnippet);
    fixture.componentRef.setInput('title', 'Exemplo Store');
    fixture.componentRef.setInput('code', 'const x = 1;');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Exemplo Store');
    expect(host.textContent).toContain('const x = 1;');

    await fixture.componentInstance.copyCode();
    expect(writeText).toHaveBeenCalledWith('const x = 1;');
    expect(fixture.componentInstance.copied()).toBe(true);
  });
});
