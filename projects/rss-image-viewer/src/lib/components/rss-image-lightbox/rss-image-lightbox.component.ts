import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RssDraggableDirective } from '../../directives/rss-draggable/rss-draggable.directive';
import { RssImageItem, RssPoint } from '../../models/image-viewer.models';
import { RssZoomControlsComponent } from '../rss-zoom-controls/rss-zoom-controls.component';

@Component({
  selector: 'rss-image-lightbox',
  imports: [RssDraggableDirective, RssZoomControlsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKeyDown($event)',
  },
  template: `
    <div
      class="rss-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="activeImage()?.title || 'Visualizador de imagem expandida'"
      (click)="onBackdropClick($event)"
    >
      <header class="rss-lightbox-header">
        <div class="rss-lightbox-meta">
          <span class="rss-lightbox-counter">{{ activeIndex() + 1 }} / {{ images().length }}</span>
          @if (activeImage()?.title; as title) {
            <span class="rss-lightbox-title">{{ title }}</span>
          }
        </div>

        <button
          type="button"
          class="rss-lightbox-close"
          (click)="close()"
          aria-label="Fechar visualizador"
          title="Fechar (Esc)"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" />
          </svg>
        </button>
      </header>

      <div class="rss-lightbox-stage" (wheel)="onWheel($event)">
        @if (hasMultipleImages()) {
          <button
            type="button"
            class="rss-lightbox-arrow rss-lightbox-prev"
            (click)="previous()"
            aria-label="Imagem anterior"
            title="Anterior (←)"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        }

        @if (activeImage(); as img) {
          <div
            class="rss-lightbox-media"
            rssDraggable
            #draggable="rssDraggable"
            [rssDraggableDisabled]="!isPannable()"
            [rssDraggableAutoTransform]="false"
            (positionChange)="onPanChange($event)"
            [style.transform]="imageTransform()"
            [class.rss-pannable]="isPannable()"
          >
            <img [src]="img.src" [alt]="img.alt || img.title || 'Imagem ampliada'" draggable="false" />
          </div>
        }

        @if (hasMultipleImages()) {
          <button
            type="button"
            class="rss-lightbox-arrow rss-lightbox-next"
            (click)="next()"
            aria-label="Próxima imagem"
            title="Próxima (→)"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        }
      </div>

      <footer class="rss-lightbox-footer">
        <rss-zoom-controls
          [scale]="scale()"
          [minScale]="minScale()"
          [maxScale]="maxScale()"
          [step]="zoomStep()"
          [showRotate]="enableRotate()"
          (scaleChange)="setScale($event)"
          (rotate)="rotateBy($event)"
          (resetZoom)="resetView()"
        />
      </footer>
    </div>
  `,
  styles: [
    `
      .rss-lightbox-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        background: rgba(6, 10, 20, 0.92);
        backdrop-filter: blur(8px);
        color: #f8fafc;
        user-select: none;
      }

      .rss-lightbox-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 20px;
        gap: 12px;
      }

      .rss-lightbox-meta {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .rss-lightbox-counter {
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.16);
        color: #38bdf8;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.8rem;
        font-weight: 700;
      }

      .rss-lightbox-title {
        font-size: 0.95rem;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .rss-lightbox-close {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(148, 163, 184, 0.3);
        background: rgba(15, 23, 42, 0.85);
        color: #f8fafc;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: border-color 0.15s ease, color 0.15s ease;
      }

      .rss-lightbox-close:hover {
        border-color: #38bdf8;
        color: #38bdf8;
      }

      .rss-lightbox-stage {
        position: relative;
        flex: 1;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        padding: 16px 64px;
      }

      .rss-lightbox-media {
        max-width: 100%;
        max-height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.14s ease-out;
        touch-action: none;
      }

      .rss-lightbox-media.rss-pannable {
        cursor: grab;
      }

      .rss-lightbox-media.rss-draggable-active {
        cursor: grabbing;
        transition: none;
      }

      .rss-lightbox-media img {
        max-width: 82vw;
        max-height: 74vh;
        object-fit: contain;
        border-radius: 10px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
        pointer-events: none;
      }

      .rss-lightbox-arrow {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        z-index: 2;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 1px solid rgba(148, 163, 184, 0.3);
        background: rgba(15, 23, 42, 0.84);
        color: #f8fafc;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: border-color 0.15s ease, color 0.15s ease;
      }

      .rss-lightbox-arrow:hover {
        border-color: #38bdf8;
        color: #38bdf8;
      }

      .rss-lightbox-prev {
        left: 16px;
      }

      .rss-lightbox-next {
        right: 16px;
      }

      .rss-lightbox-footer {
        display: flex;
        justify-content: center;
        padding: 14px 20px 20px;
      }
    `,
  ],
})
export class RssImageLightboxComponent {
  public readonly images = input.required<readonly RssImageItem[]>();
  public readonly initialIndex = input<number>(0);
  public readonly minScale = input<number>(100);
  public readonly maxScale = input<number>(400);
  public readonly zoomStep = input<number>(25);
  public readonly enableRotate = input<boolean>(true);

  public readonly closed = output();
  public readonly indexChange = output<number>();

  public readonly activeIndex = signal<number>(0);
  public readonly scale = signal<number>(100);
  public readonly rotation = signal<number>(0);
  public readonly pan = signal<RssPoint>({ x: 0, y: 0 });

  protected readonly draggableDir = viewChild<RssDraggableDirective>('draggable');
  protected readonly hasMultipleImages = computed(() => this.images().length > 1);
  protected readonly isPannable = computed(() => this.scale() > this.minScale());
  protected readonly activeImage = computed<RssImageItem | null>(() => {
    const list = this.images();
    if (list.length === 0) {
      return null;
    }
    const clamped = this.clampIndex(this.activeIndex(), list.length);
    return list[clamped];
  });

  protected readonly imageTransform = computed(() => {
    const pos = this.pan();
    const factor = this.scale() / 100;
    const deg = this.rotation();
    return `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${factor}) rotate(${deg}deg)`;
  });

  public constructor() {
    effect(() => {
      const list = this.images();
      const idx = this.clampIndex(this.initialIndex(), list.length);
      untracked(() => {
        this.activeIndex.set(idx);
        this.resetView();
      });
    });
  }

  public previous(): void {
    const total = this.images().length;
    if (total <= 1) {
      return;
    }
    const nextIdx = (this.activeIndex() - 1 + total) % total;
    this.activeIndex.set(nextIdx);
    this.indexChange.emit(nextIdx);
    this.resetView();
  }

  public next(): void {
    const total = this.images().length;
    if (total <= 1) {
      return;
    }
    const nextIdx = (this.activeIndex() + 1) % total;
    this.activeIndex.set(nextIdx);
    this.indexChange.emit(nextIdx);
    this.resetView();
  }

  public setScale(nextScale: number): void {
    const clamped = Math.min(this.maxScale(), Math.max(this.minScale(), nextScale));
    this.scale.set(clamped);
    if (clamped <= this.minScale()) {
      this.pan.set({ x: 0, y: 0 });
      this.draggableDir()?.reset();
    }
  }

  public rotateBy(degrees: number): void {
    this.rotation.update((current) => current + degrees);
  }

  public resetView(): void {
    this.scale.set(this.minScale());
    this.rotation.set(0);
    this.pan.set({ x: 0, y: 0 });
    this.draggableDir()?.reset();
  }

  public close(): void {
    this.closed.emit();
  }

  protected onPanChange(point: RssPoint): void {
    this.pan.set(point);
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  protected onWheel(event: WheelEvent): void {
    event.preventDefault();
    const delta = event.deltaY < 0 ? this.zoomStep() : -this.zoomStep();
    this.setScale(this.scale() + delta);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'Escape':
        this.close();
        break;
      case 'ArrowLeft':
        this.previous();
        break;
      case 'ArrowRight':
        this.next();
        break;
      case '+':
      case '=':
        this.setScale(this.scale() + this.zoomStep());
        break;
      case '-':
        this.setScale(this.scale() - this.zoomStep());
        break;
      case '0':
        this.resetView();
        break;
      case 'r':
      case 'R':
        if (this.enableRotate()) {
          this.rotateBy(90);
        }
        break;
      default:
        break;
    }
  }

  private clampIndex(index: number, length: number): number {
    if (length <= 0) {
      return 0;
    }
    return Math.min(length - 1, Math.max(0, index));
  }
}
