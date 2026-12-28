import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'rss-zoom-controls',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rss-zoom-bar" role="toolbar" aria-label="Controles de zoom e rotação">
      <button
        type="button"
        class="rss-zoom-btn"
        [disabled]="!canZoomOut()"
        (click)="zoomOut()"
        aria-label="Diminuir zoom"
        title="Diminuir zoom (-)"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35M8 11h6" stroke-linecap="round" />
        </svg>
      </button>

      <span class="rss-zoom-readout" aria-live="polite">{{ scale() }}%</span>

      <button
        type="button"
        class="rss-zoom-btn"
        [disabled]="!canZoomIn()"
        (click)="zoomIn()"
        aria-label="Aumentar zoom"
        title="Aumentar zoom (+)"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" stroke-linecap="round" />
        </svg>
      </button>

      @if (showRotate()) {
        <span class="rss-zoom-divider" aria-hidden="true"></span>

        <button
          type="button"
          class="rss-zoom-btn"
          (click)="rotateLeft()"
          aria-label="Girar 90 graus à esquerda"
          title="Girar -90°"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M3 3v5h5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <button
          type="button"
          class="rss-zoom-btn"
          (click)="rotateRight()"
          aria-label="Girar 90 graus à direita"
          title="Girar +90° (R)"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12a9 9 0 1 1-3-6.7L21 8" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M21 3v5h-5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      }

      <span class="rss-zoom-divider" aria-hidden="true"></span>

      <button
        type="button"
        class="rss-zoom-btn"
        (click)="reset()"
        aria-label="Resetar zoom e rotação"
        title="Resetar (0)"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 12a9 9 0 0 1-15 6.7L3 16" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
  `,
  styles: [
    `
      .rss-zoom-bar {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 999px;
        background: var(--rss-iv-toolbar-bg, rgba(15, 23, 42, 0.88));
        border: 1px solid var(--rss-iv-border, rgba(148, 163, 184, 0.25));
        backdrop-filter: blur(10px);
        color: var(--rss-iv-toolbar-color, #f8fafc);
      }

      .rss-zoom-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: inherit;
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease;
      }

      .rss-zoom-btn:hover:not(:disabled) {
        background: rgba(56, 189, 248, 0.18);
        color: var(--rss-iv-accent, #38bdf8);
      }

      .rss-zoom-btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }

      .rss-zoom-readout {
        min-width: 48px;
        text-align: center;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.82rem;
        font-weight: 700;
      }

      .rss-zoom-divider {
        width: 1px;
        height: 18px;
        background: rgba(148, 163, 184, 0.3);
      }
    `,
  ],
})
export class RssZoomControlsComponent {
  public readonly scale = input<number>(100);
  public readonly minScale = input<number>(100);
  public readonly maxScale = input<number>(400);
  public readonly step = input<number>(25);
  public readonly showRotate = input<boolean>(true);

  public readonly scaleChange = output<number>();
  public readonly rotate = output<number>();
  public readonly resetZoom = output();

  protected readonly canZoomOut = computed(() => this.scale() > this.minScale());
  protected readonly canZoomIn = computed(() => this.scale() < this.maxScale());

  public zoomIn(): void {
    const next = Math.min(this.maxScale(), this.scale() + this.step());
    if (next !== this.scale()) {
      this.scaleChange.emit(next);
    }
  }

  public zoomOut(): void {
    const next = Math.max(this.minScale(), this.scale() - this.step());
    if (next !== this.scale()) {
      this.scaleChange.emit(next);
    }
  }

  public rotateLeft(): void {
    this.rotate.emit(-90);
  }

  public rotateRight(): void {
    this.rotate.emit(90);
  }

  public reset(): void {
    this.scaleChange.emit(this.minScale());
    this.resetZoom.emit();
  }
}
