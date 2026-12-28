import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RssCameraOverlay } from '../../models/camera.models';

@Component({
  selector: 'rss-camera-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (hasOverlay()) {
      <div class="rss-cam-overlay-layer" aria-hidden="true">
        @if (overlayUrl(); as customUrl) {
          <img class="rss-cam-overlay-custom" [src]="customUrl" alt="" />
        } @else if (overlay() === 'document') {
          <svg class="rss-cam-overlay-svg" viewBox="0 0 400 300" preserveAspectRatio="none">
            <defs>
              <mask id="rss-cam-doc-mask">
                <rect width="400" height="300" fill="#fff" />
                <rect x="44" y="34" width="312" height="232" rx="14" fill="#000" />
              </mask>
            </defs>
            <rect width="400" height="300" fill="rgba(2, 6, 23, 0.56)" mask="url(#rss-cam-doc-mask)" />
            <rect
              x="44"
              y="34"
              width="312"
              height="232"
              rx="14"
              fill="none"
              stroke="rgba(56, 189, 248, 0.72)"
              stroke-width="2"
              stroke-dasharray="8 6"
            />
            <path
              d="M44 66 V48 Q44 34 58 34 H76 M324 34 H342 Q356 34 356 48 V66 M356 234 V252 Q356 266 342 266 H324 M76 266 H58 Q44 266 44 252 V234"
              fill="none"
              stroke="#10b981"
              stroke-width="4"
              stroke-linecap="round"
            />
          </svg>
        } @else if (overlay() === 'card') {
          <svg class="rss-cam-overlay-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
            <defs>
              <mask id="rss-cam-card-mask">
                <rect width="400" height="300" fill="#fff" />
                <rect x="42" y="50" width="316" height="200" rx="18" fill="#000" />
              </mask>
            </defs>
            <rect width="400" height="300" fill="rgba(2, 6, 23, 0.62)" mask="url(#rss-cam-card-mask)" />
            <rect
              x="42"
              y="50"
              width="316"
              height="200"
              rx="18"
              fill="none"
              stroke="#38bdf8"
              stroke-width="2.5"
            />
            <rect
              x="68"
              y="108"
              width="42"
              height="32"
              rx="6"
              fill="none"
              stroke="rgba(16, 185, 129, 0.8)"
              stroke-width="2"
            />
          </svg>
        } @else if (overlay() === 'selfie') {
          <svg class="rss-cam-overlay-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
            <defs>
              <mask id="rss-cam-selfie-mask">
                <rect width="400" height="300" fill="#fff" />
                <ellipse cx="200" cy="142" rx="76" ry="102" fill="#000" />
              </mask>
            </defs>
            <rect width="400" height="300" fill="rgba(2, 6, 23, 0.58)" mask="url(#rss-cam-selfie-mask)" />
            <ellipse
              cx="200"
              cy="142"
              rx="76"
              ry="102"
              fill="none"
              stroke="#38bdf8"
              stroke-width="2.8"
              stroke-dasharray="10 6"
            />
          </svg>
        } @else if (overlay() === 'grid') {
          <svg class="rss-cam-overlay-svg" viewBox="0 0 300 300" preserveAspectRatio="none">
            <line x1="100" y1="0" x2="100" y2="300" stroke="rgba(248, 250, 252, 0.45)" stroke-width="1" />
            <line x1="200" y1="0" x2="200" y2="300" stroke="rgba(248, 250, 252, 0.45)" stroke-width="1" />
            <line x1="0" y1="100" x2="300" y2="100" stroke="rgba(248, 250, 252, 0.45)" stroke-width="1" />
            <line x1="0" y1="200" x2="300" y2="200" stroke="rgba(248, 250, 252, 0.45)" stroke-width="1" />
          </svg>
        }

        @if (resolvedHint(); as hint) {
          <span class="rss-cam-overlay-hint">{{ hint }}</span>
        }
      </div>
    }
  `,
  styles: [
    `
      :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
        display: block;
      }

      .rss-cam-overlay-layer {
        position: relative;
        width: 100%;
        height: 100%;
      }

      .rss-cam-overlay-svg,
      .rss-cam-overlay-custom {
        width: 100%;
        height: 100%;
        display: block;
        object-fit: contain;
      }

      .rss-cam-overlay-hint {
        position: absolute;
        left: 50%;
        top: 14px;
        transform: translateX(-50%);
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(56, 189, 248, 0.35);
        color: #f8fafc;
        font-size: 0.78rem;
        font-weight: 600;
        white-space: nowrap;
        backdrop-filter: blur(6px);
      }
    `,
  ],
})
export class RssCameraOverlayComponent {
  public readonly overlay = input<RssCameraOverlay>('none');
  public readonly overlayUrl = input<string | null>(null);
  public readonly hintText = input<string | null>(null);

  protected readonly hasOverlay = computed(
    () => this.overlayUrl() !== null || this.overlay() !== 'none',
  );

  protected readonly resolvedHint = computed<string | null>(() => {
    const explicit = this.hintText();
    if (explicit !== null) {
      return explicit;
    }

    switch (this.overlay()) {
      case 'document':
        return 'Posicione o documento dentro da moldura';
      case 'card':
        return 'Alinhe o cartão dentro dos guias';
      case 'selfie':
        return 'Centralize seu rosto no contorno oval';
      default:
        return null;
    }
  });
}
