import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CodeSnippet } from './code-snippet';

describe('CodeSnippet', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CodeSnippet],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should render title, language, code, copy to clipboard, and handle errors/missing clipboard', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('fail'));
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

    await vi.advanceTimersByTimeAsync(2000);
    expect(fixture.componentInstance.copied()).toBe(false);

    await fixture.componentInstance.copyCode();
    expect(fixture.componentInstance.copied()).toBe(false);

    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    await fixture.componentInstance.copyCode();
    expect(fixture.componentInstance.copied()).toBe(false);
  });
});
