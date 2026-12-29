import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  viewChildren,
} from '@angular/core';
import { RssImageItem } from '../../models/image-viewer.models';

@Component({
  selector: 'rss-thumbnail-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="rss-thumb-rail"
      [class.rss-thumb-horizontal]="isHorizontal()"
      role="listbox"
      aria-label="Miniaturas da galeria"
    >
      @if (showNavButtons()) {
        <button
          type="button"
          class="rss-thumb-nav"
          [disabled]="!canGoPrevious()"
          (click)="selectPrevious()"
          aria-label="Imagem anterior"
        >
          @if (isHorizontal()) {
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          } @else {
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M18 15l-6-6-6 6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          }
        </button>
      }

      <div class="rss-thumb-track">
        @for (item of images(); track $index; let i = $index) {
          <button
            #thumbBtn
            type="button"
            class="rss-thumb-card"
            [class.rss-thumb-selected]="i === selectedIndex()"
            [attr.aria-selected]="i === selectedIndex()"
            [attr.aria-label]="item.title || item.alt || 'Imagem ' + (i + 1)"
            (click)="select(i)"
          >
            <img
              [src]="item.thumbnailSrc || item.src"
              [alt]="item.alt || item.title || 'Miniatura ' + (i + 1)"
              loading="lazy"
            />
          </button>
        }
      </div>

      @if (showNavButtons()) {
        <button
          type="button"
          class="rss-thumb-nav"
          [disabled]="!canGoNext()"
          (click)="selectNext()"
          aria-label="Próxima imagem"
        >
          @if (isHorizontal()) {
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          } @else {
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          }
        </button>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: flex;
        min-height: 0;
        min-width: 0;
        max-width: 100%;
        box-sizing: border-box;
      }

      .rss-thumb-rail {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        height: 100%;
        width: 100%;
        min-height: 0;
        min-width: 0;
      }

      .rss-thumb-rail.rss-thumb-horizontal {
        flex-direction: row;
        align-items: flex-start;
        width: 100%;
        height: auto;
      }

      .rss-thumb-track {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        flex: 1 1 auto;
        min-height: 0;
        min-width: 0;
        overflow-y: auto;
        overflow-x: hidden;
        scroll-behavior: smooth;
        scrollbar-width: thin;
        scrollbar-color: var(--rss-iv-scrollbar-thumb, rgba(148, 163, 184, 0.42)) transparent;
        padding: 3px 6px 3px 3px;
      }

      .rss-thumb-horizontal .rss-thumb-track {
        flex-direction: row;
        align-items: flex-start;
        overflow-x: auto;
        overflow-y: hidden;
        padding: 3px 3px 6px 3px;
      }

      .rss-thumb-track::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }

      .rss-thumb-track::-webkit-scrollbar-track {
        background: transparent;
        border-radius: 999px;
      }

      .rss-thumb-track::-webkit-scrollbar-thumb {
        background: var(--rss-iv-scrollbar-thumb, rgba(148, 163, 184, 0.38));
        border-radius: 999px;
        transition: background-color 0.16s ease;
      }

      .rss-thumb-track::-webkit-scrollbar-thumb:hover {
        background: var(--rss-iv-accent, #0ea5e9);
      }

      .rss-thumb-card {
        flex-shrink: 0;
        width: 72px;
        height: 56px;
        padding: 2px;
        border-radius: 10px;
        border: 2px solid var(--rss-iv-border, rgba(148, 163, 184, 0.25));
        background: var(--rss-iv-surface, #0f172a);
        cursor: pointer;
        overflow: hidden;
        transition: border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
      }

      .rss-thumb-card:hover {
        border-color: var(--rss-iv-accent, #0ea5e9);
      }

      .rss-thumb-card.rss-thumb-selected {
        border-color: var(--rss-iv-accent, #0ea5e9);
        box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.28);
      }

      .rss-thumb-card img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 6px;
        display: block;
      }

      .rss-thumb-nav {
        flex-shrink: 0;
        width: 72px;
        height: 26px;
        margin-left: 3px;
        border-radius: 8px;
        border: 1px solid var(--rss-iv-border, rgba(148, 163, 184, 0.25));
        background: var(--rss-iv-surface, #0f172a);
        color: var(--rss-iv-text, #e2e8f0);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
      }

      .rss-thumb-horizontal .rss-thumb-nav {
        width: 26px;
        height: 56px;
        margin-left: 0;
        margin-top: 3px;
      }

      .rss-thumb-nav:hover:not(:disabled) {
        border-color: var(--rss-iv-accent, #0ea5e9);
        color: var(--rss-iv-accent, #0ea5e9);
      }

      .rss-thumb-nav:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }
    `,
  ],
})
export class RssThumbnailListComponent {
  public readonly images = input.required<readonly RssImageItem[]>();
  public readonly selectedIndex = input<number>(0);
  public readonly orientation = input<'vertical' | 'horizontal'>('vertical');

  public readonly selectIndex = output<number>();

  protected readonly thumbButtons = viewChildren<ElementRef<HTMLButtonElement>>('thumbBtn');
  protected readonly isHorizontal = computed(() => this.orientation() === 'horizontal');
  protected readonly showNavButtons = computed(() => this.images().length > 1);
  protected readonly canGoPrevious = computed(() => this.selectedIndex() > 0);
  protected readonly canGoNext = computed(() => this.selectedIndex() < this.images().length - 1);

  public constructor() {
    effect(() => {
      this.scrollThumbIntoView(this.selectedIndex());
    });
  }

  public select(index: number): void {
    if (index < 0 || index >= this.images().length) {
      return;
    }

    this.selectIndex.emit(index);
    this.scrollThumbIntoView(index);
  }

  public selectPrevious(): void {
    if (this.canGoPrevious()) {
      this.select(this.selectedIndex() - 1);
    }
  }

  public selectNext(): void {
    if (this.canGoNext()) {
      this.select(this.selectedIndex() + 1);
    }
  }

  private scrollThumbIntoView(index: number): void {
    const btnRef = this.thumbButtons().at(index);
    if (btnRef && typeof btnRef.nativeElement.scrollIntoView === 'function') {
      btnRef.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }
}
