import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-code-snippet',
  templateUrl: './code-snippet.html',
  styleUrl: './code-snippet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeSnippet {
  public readonly title = input.required<string>();
  public readonly code = input.required<string>();
  public readonly language = input('typescript');
  public readonly copied = signal(false);

  public async copyCode(): Promise<void> {
    const clipboard =
      typeof navigator !== 'undefined' ? (navigator as Partial<Navigator>).clipboard : undefined;
    if (!clipboard) {
      return;
    }
    try {
      await clipboard.writeText(this.code());
      this.copied.set(true);
      setTimeout(() => {
        this.copied.set(false);
      }, 2000);
    } catch {
      this.copied.set(false);
    }
  }
}
