import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  RSS_IMAGE_VIEWER_PRESETS,
  RssImageItem,
  RssImageViewerSize,
  RssMagnifierPosition,
  RssPoint,
  RssThumbnailPosition,
} from '../../models/image-viewer.models';
import { RssImageLightboxComponent } from '../rss-image-lightbox/rss-image-lightbox.component';
import { RssThumbnailListComponent } from '../rss-thumbnail-list/rss-thumbnail-list.component';

@Component({
  selector: 'rss-image-viewer',
  imports: [RssThumbnailListComponent, RssImageLightboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="rss-iv-container"
      [class.rss-iv-pos-left]="thumbnailPosition() === 'left'"
      [class.rss-iv-pos-right]="thumbnailPosition() === 'right'"
      [class.rss-iv-pos-top]="thumbnailPosition() === 'top'"
      [class.rss-iv-pos-bottom]="thumbnailPosition() === 'bottom'"
      [class.rss-iv-responsive]="size() === 'responsive'"
    >
      @if (showThumbnailsBefore()) {
        <rss-thumbnail-list
          class="rss-iv-thumbs"
          [style.height.px]="isVerticalRail() ? stageHeightPx() : null"
          [style.width.px]="!isVerticalRail() ? stageWidthPx() : null"
          [images]="images()"
          [selectedIndex]="safeSelectedIndex()"
          [orientation]="railOrientation()"
          (selectIndex)="selectImageByIndex($event)"
        />
      }

      <div class="rss-iv-stage-wrapper">
        <div
          #stageRef
          class="rss-iv-stage"
          [style.width.px]="stageWidthPx()"
          [style.height.px]="stageHeightPx()"
          [class.rss-iv-clickable]="enableLightbox() && activeImage() !== null"
          [attr.role]="enableLightbox() && activeImage() !== null ? 'button' : null"
          [attr.tabindex]="enableLightbox() && activeImage() !== null ? 0 : null"
          [attr.aria-label]="
            enableLightbox() && activeImage() !== null
              ? 'Expandir imagem: ' + (activeImage()?.title || activeImage()?.alt || 'galeria')
              : null
          "
          (click)="openLightbox()"
          (keydown.enter)="openLightbox()"
          (keydown.space)="onStageSpaceKey($event)"
          (mousemove)="onStageMouseMove($event)"
          (mouseleave)="onStageMouseLeave()"
        >
          @if (activeImage(); as img) {
            <img [src]="img.src" [alt]="img.alt || img.title || 'Imagem selecionada'" />

            @if (enableLightbox()) {
              <span class="rss-iv-expand-hint" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                Expandir
              </span>
            }

            @if (showMagnifier() && !isInsideMagnifier()) {
              <div
                class="rss-iv-lens"
                [style.width.px]="lensSize()"
                [style.height.px]="lensSize()"
                [style.left.px]="lensPos().x"
                [style.top.px]="lensPos().y"
                aria-hidden="true"
              ></div>
            }

            @if (showMagnifier() && isInsideMagnifier()) {
              <div class="rss-iv-zoom-inside" aria-hidden="true">
                <img
                  [src]="img.src"
                  [alt]="img.alt || img.title || ''"
                  [style.width.px]="stageRect().width * safeMagnifierScale()"
                  [style.height.px]="stageRect().height * safeMagnifierScale()"
                  [style.transform]="insideZoomTransform()"
                />
              </div>
            }
          } @else {
            <div class="rss-iv-empty">Nenhuma imagem disponível</div>
          }
        </div>

        @if (showMagnifier() && !isInsideMagnifier() && activeImage(); as img) {
          <div
            class="rss-iv-zoom-preview"
            [class.rss-iv-zoom-right]="magnifierPosition() === 'right'"
            [class.rss-iv-zoom-left]="magnifierPosition() === 'left'"
            [class.rss-iv-zoom-top]="magnifierPosition() === 'top'"
            [class.rss-iv-zoom-bottom]="magnifierPosition() === 'bottom'"
            [style.width.px]="previewSize()"
            [style.height.px]="previewSize()"
            aria-hidden="true"
          >
            <img
              [src]="img.src"
              [alt]="img.alt || img.title || ''"
              [style.width.px]="stageRect().width * safeMagnifierScale()"
              [style.height.px]="stageRect().height * safeMagnifierScale()"
              [style.transform]="zoomImageTransform()"
            />
          </div>
        }
      </div>

      @if (showThumbnailsAfter()) {
        <rss-thumbnail-list
          class="rss-iv-thumbs"
          [style.height.px]="isVerticalRail() ? stageHeightPx() : null"
          [style.width.px]="!isVerticalRail() ? stageWidthPx() : null"
          [images]="images()"
          [selectedIndex]="safeSelectedIndex()"
          [orientation]="railOrientation()"
          (selectIndex)="selectImageByIndex($event)"
        />
      }
    </div>

    @if (lightboxOpen() && images().length > 0) {
      <rss-image-lightbox
        [images]="images()"
        [initialIndex]="safeSelectedIndex()"
        [enableRotate]="enableRotate()"
        (indexChange)="selectImageByIndex($event)"
        (closed)="closeLightbox()"
      />
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .rss-iv-container {
        display: inline-flex;
        align-items: flex-start;
        gap: 12px;
        max-width: 100%;
      }

      .rss-iv-container.rss-iv-responsive {
        display: flex;
        width: 100%;
      }

      .rss-iv-container.rss-iv-pos-top,
      .rss-iv-container.rss-iv-pos-bottom {
        flex-direction: column;
      }

      .rss-iv-thumbs {
        flex-shrink: 0;
        max-width: 100%;
      }

      .rss-iv-container.rss-iv-responsive.rss-iv-pos-top .rss-iv-thumbs,
      .rss-iv-container.rss-iv-responsive.rss-iv-pos-bottom .rss-iv-thumbs {
        width: 100%;
      }

      .rss-iv-stage-wrapper {
        position: relative;
        flex: 1;
        min-width: 0;
      }

      .rss-iv-stage {
        position: relative;
        width: 100%;
        min-height: 260px;
        border-radius: 14px;
        overflow: hidden;
        background: var(--rss-iv-surface, #0f172a);
        border: 1px solid var(--rss-iv-border, rgba(148, 163, 184, 0.25));
        display: flex;
        align-items: center;
        justify-content: center;
        max-width: 100%;
      }

      .rss-iv-stage.rss-iv-clickable {
        cursor: zoom-in;
      }

      .rss-iv-stage img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        user-select: none;
      }

      .rss-iv-expand-hint {
        position: absolute;
        right: 12px;
        bottom: 12px;
        z-index: 15;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.78);
        color: #f8fafc;
        font-size: 0.75rem;
        font-weight: 600;
        backdrop-filter: blur(6px);
        pointer-events: none;
      }

      .rss-iv-lens {
        position: absolute;
        border: 2px solid var(--rss-iv-accent, #38bdf8);
        background: rgba(56, 189, 248, 0.16);
        border-radius: 8px;
        pointer-events: none;
        box-sizing: border-box;
      }

      .rss-iv-zoom-preview {
        position: absolute;
        z-index: 40;
        overflow: hidden;
        border-radius: 14px;
        border: 1px solid var(--rss-iv-border, rgba(148, 163, 184, 0.35));
        background: var(--rss-iv-surface, #0f172a);
        box-shadow: 0 20px 48px rgba(2, 6, 23, 0.45);
        pointer-events: none;
      }

      .rss-iv-zoom-preview.rss-iv-zoom-right {
        top: 0;
        left: calc(100% + 14px);
      }

      .rss-iv-zoom-preview.rss-iv-zoom-left {
        top: 0;
        right: calc(100% + 14px);
      }

      .rss-iv-zoom-preview.rss-iv-zoom-top {
        bottom: calc(100% + 14px);
        left: 50%;
        transform: translateX(-50%);
      }

      .rss-iv-zoom-preview.rss-iv-zoom-bottom {
        top: calc(100% + 14px);
        left: 50%;
        transform: translateX(-50%);
      }

      .rss-iv-zoom-preview img,
      .rss-iv-zoom-inside img {
        display: block;
        object-fit: cover;
        transform-origin: top left;
        max-width: none;
      }

      .rss-iv-zoom-inside {
        position: absolute;
        inset: 0;
        z-index: 10;
        overflow: hidden;
        pointer-events: none;
        background: var(--rss-iv-surface, #0f172a);
      }

      .rss-iv-empty {
        padding: 32px;
        color: var(--rss-iv-muted, #94a3b8);
        font-size: 0.9rem;
      }

      @media (max-width: 960px) {
        .rss-iv-zoom-preview {
          display: none;
        }
      }

      @media (max-width: 768px) {
        .rss-iv-container {
          flex-direction: column;
          width: 100%;
        }

        .rss-iv-thumbs {
          height: auto !important;
          width: 100% !important;
          max-height: 168px;
        }

        .rss-iv-stage {
          width: 100% !important;
        }
      }
    `,
  ],
})
export class RssImageViewerComponent {
  public readonly images = input<readonly RssImageItem[]>([]);
  public readonly selectedIndex = model<number>(0);
  public readonly size = input<RssImageViewerSize>('medium');
  public readonly thumbnailPosition = input<RssThumbnailPosition>('left');
  public readonly enableMagnifier = input<boolean>(true);
  public readonly magnifierPosition = input<RssMagnifierPosition>('right');
  public readonly magnifierScale = input<number>(2.5);
  public readonly enableLightbox = input<boolean>(true);
  public readonly enableRotate = input<boolean>(true);

  public readonly imageSelected = output<RssImageItem>();
  public readonly lightboxOpened = output<RssImageItem>();
  public readonly lightboxClosed = output();

  public readonly lightboxOpen = signal<boolean>(false);

  protected readonly stageRef = viewChild.required<ElementRef<HTMLDivElement>>('stageRef');
  protected readonly hovering = signal<boolean>(false);
  protected readonly lensPos = signal<RssPoint>({ x: 0, y: 0 });
  protected readonly cursorRatio = signal<RssPoint>({ x: 0, y: 0 });
  protected readonly stageRect = signal<{ readonly width: number; readonly height: number }>({
    width: 600,
    height: 400,
  });

  protected readonly safeSelectedIndex = computed(() => {
    const total = this.images().length;
    if (total === 0) {
      return 0;
    }
    return Math.min(total - 1, Math.max(0, this.selectedIndex()));
  });

  protected readonly activeImage = computed<RssImageItem | null>(() => {
    const list = this.images();
    const idx = this.safeSelectedIndex();
    return list[idx] ?? null;
  });

  protected readonly stageWidthPx = computed<number | null>(() => {
    const currentSize = this.size();
    return currentSize === 'responsive' ? null : RSS_IMAGE_VIEWER_PRESETS[currentSize].width;
  });

  protected readonly stageHeightPx = computed<number>(() => {
    const currentSize = this.size();
    return currentSize === 'responsive' ? 420 : RSS_IMAGE_VIEWER_PRESETS[currentSize].height;
  });

  protected readonly safeMagnifierScale = computed<number>(() =>
    Math.max(1, this.magnifierScale()),
  );

  protected readonly baseLensSize = computed<number>(() => {
    const currentSize = this.size();
    return currentSize === 'responsive' ? 160 : RSS_IMAGE_VIEWER_PRESETS[currentSize].lensSize;
  });

  protected readonly previewSize = computed<number>(() =>
    Math.min(420, Math.round(this.baseLensSize() * this.safeMagnifierScale())),
  );

  protected readonly lensSize = computed<number>(() =>
    Math.round(this.previewSize() / this.safeMagnifierScale()),
  );

  protected readonly showMagnifier = computed(
    () => this.isBrowser && this.enableMagnifier() && this.hovering() && this.activeImage() !== null,
  );

  protected readonly isInsideMagnifier = computed(() => this.magnifierPosition() === 'inside');

  protected readonly isVerticalRail = computed(() => {
    const pos = this.thumbnailPosition();
    return pos === 'left' || pos === 'right';
  });

  protected readonly railOrientation = computed<'vertical' | 'horizontal'>(() =>
    this.isVerticalRail() ? 'vertical' : 'horizontal',
  );

  protected readonly showThumbnailsBefore = computed(() => {
    const pos = this.thumbnailPosition();
    return this.images().length > 1 && (pos === 'left' || pos === 'top');
  });

  protected readonly showThumbnailsAfter = computed(() => {
    const pos = this.thumbnailPosition();
    return this.images().length > 1 && (pos === 'right' || pos === 'bottom');
  });

  protected readonly zoomImageTransform = computed(() => {
    const lens = this.lensPos();
    const scale = this.safeMagnifierScale();
    return `translate3d(${-lens.x * scale}px, ${-lens.y * scale}px, 0)`;
  });

  protected readonly insideZoomTransform = computed(() => {
    const ratio = this.cursorRatio();
    const rect = this.stageRect();
    const scale = this.safeMagnifierScale();
    const overflowX = Math.max(0, rect.width * (scale - 1));
    const overflowY = Math.max(0, rect.height * (scale - 1));
    return `translate3d(${-ratio.x * overflowX}px, ${-ratio.y * overflowY}px, 0)`;
  });

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  public selectImageByIndex(index: number): void {
    const list = this.images();
    if (index < 0 || index >= list.length) {
      return;
    }

    this.selectedIndex.set(index);
    this.imageSelected.emit(list[index]);
  }

  public openLightbox(): void {
    const active = this.activeImage();
    if (!this.enableLightbox() || !active) {
      return;
    }

    this.hovering.set(false);
    this.lightboxOpen.set(true);
    this.lightboxOpened.emit(active);
  }

  public closeLightbox(): void {
    if (this.lightboxOpen()) {
      this.lightboxOpen.set(false);
      this.lightboxClosed.emit();
    }
  }

  protected onStageMouseMove(event: MouseEvent): void {
    if (!this.isBrowser || !this.enableMagnifier() || !this.activeImage()) {
      return;
    }

    const rect = this.stageRef().nativeElement.getBoundingClientRect();
    const width = rect.width || (this.stageWidthPx() ?? 600);
    const height = rect.height || this.stageHeightPx();
    this.stageRect.set({ width, height });

    const half = this.lensSize() / 2;
    const maxX = Math.max(0, width - this.lensSize());
    const maxY = Math.max(0, height - this.lensSize());
    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;
    const clampedX = Math.min(maxX, Math.max(0, relX - half));
    const clampedY = Math.min(maxY, Math.max(0, relY - half));

    this.lensPos.set({ x: clampedX, y: clampedY });
    this.cursorRatio.set({
      x: Math.min(1, Math.max(0, relX / width)),
      y: Math.min(1, Math.max(0, relY / height)),
    });
    this.hovering.set(true);
  }

  protected onStageSpaceKey(event: Event): void {
    event.preventDefault();
    this.openLightbox();
  }

  protected onStageMouseLeave(): void {
    this.hovering.set(false);
  }
}
