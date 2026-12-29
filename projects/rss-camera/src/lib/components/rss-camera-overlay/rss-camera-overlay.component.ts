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
          <div class="rss-cam-guide rss-cam-guide-document">
            <span class="rss-cam-corner tl"></span>
            <span class="rss-cam-corner tr"></span>
            <span class="rss-cam-corner bl"></span>
            <span class="rss-cam-corner br"></span>
          </div>
        } @else if (overlay() === 'cnh') {
          <div class="rss-cam-guide rss-cam-guide-cnh">
            <span class="rss-cam-corner tl"></span>
            <span class="rss-cam-corner tr"></span>
            <span class="rss-cam-corner bl"></span>
            <span class="rss-cam-corner br"></span>
            <svg class="rss-cam-inner-svg" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid meet">
              <rect x="20" y="34" width="84" height="108" rx="8" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4" />
              <circle cx="62" cy="74" r="18" fill="none" stroke="rgba(56,189,248,0.8)" stroke-width="2" />
              <path d="M36 124 C40 104, 84 104, 88 124" fill="none" stroke="rgba(56,189,248,0.8)" stroke-width="2" />
              <line x1="124" y1="48" x2="296" y2="48" stroke="rgba(248,250,252,0.55)" stroke-width="3" stroke-linecap="round" />
              <line x1="124" y1="78" x2="262" y2="78" stroke="rgba(248,250,252,0.45)" stroke-width="3" stroke-linecap="round" />
              <line x1="124" y1="108" x2="280" y2="108" stroke="rgba(248,250,252,0.45)" stroke-width="3" stroke-linecap="round" />
              <line x1="124" y1="138" x2="226" y2="138" stroke="rgba(16,185,129,0.75)" stroke-width="3" stroke-linecap="round" />
              <line x1="20" y1="176" x2="296" y2="176" stroke="rgba(56,189,248,0.45)" stroke-width="2" stroke-dasharray="8 6" />
            </svg>
          </div>
        } @else if (overlay() === 'card') {
          <div class="rss-cam-guide rss-cam-guide-card">
            <span class="rss-cam-card-chip"></span>
          </div>
        } @else if (overlay() === 'passport') {
          <div class="rss-cam-guide rss-cam-guide-passport">
            <span class="rss-cam-corner tl"></span>
            <span class="rss-cam-corner tr"></span>
            <span class="rss-cam-corner bl"></span>
            <span class="rss-cam-corner br"></span>
            <svg class="rss-cam-inner-svg" viewBox="0 0 360 250" preserveAspectRatio="xMidYMid meet">
              <line x1="180" y1="12" x2="180" y2="238" stroke="rgba(56,189,248,0.5)" stroke-width="2" stroke-dasharray="6 5" />
              <rect x="22" y="34" width="66" height="86" rx="6" fill="none" stroke="#38bdf8" stroke-width="2" />
              <line x1="100" y1="48" x2="164" y2="48" stroke="rgba(248,250,252,0.5)" stroke-width="2.5" stroke-linecap="round" />
              <line x1="100" y1="74" x2="156" y2="74" stroke="rgba(248,250,252,0.4)" stroke-width="2.5" stroke-linecap="round" />
              <line x1="100" y1="100" x2="160" y2="100" stroke="rgba(248,250,252,0.4)" stroke-width="2.5" stroke-linecap="round" />
              <rect x="20" y="182" width="320" height="44" rx="6" fill="none" stroke="rgba(16,185,129,0.7)" stroke-width="1.8" stroke-dasharray="5 4" />
            </svg>
          </div>
        } @else if (overlay() === 'selfie') {
          <div class="rss-cam-guide rss-cam-guide-selfie"></div>
        } @else if (overlay() === 'selfie-document') {
          <div class="rss-cam-guide rss-cam-guide-selfie-doc">
            <svg class="rss-cam-inner-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid meet">
              <ellipse cx="122" cy="128" rx="76" ry="96" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="9 6" />
              <rect x="228" y="68" width="166" height="122" rx="12" fill="none" stroke="#10b981" stroke-width="2.5" stroke-dasharray="8 5" />
              <rect x="244" y="88" width="44" height="54" rx="4" fill="none" stroke="rgba(56,189,248,0.8)" stroke-width="1.8" />
              <line x1="302" y1="100" x2="376" y2="100" stroke="rgba(248,250,252,0.55)" stroke-width="2.5" stroke-linecap="round" />
              <line x1="302" y1="122" x2="364" y2="122" stroke="rgba(248,250,252,0.45)" stroke-width="2.5" stroke-linecap="round" />
              <line x1="302" y1="144" x2="352" y2="144" stroke="rgba(248,250,252,0.45)" stroke-width="2.5" stroke-linecap="round" />
            </svg>
          </div>
        } @else if (overlay() === 'smartphone') {
          <div class="rss-cam-guide rss-cam-guide-smartphone">
            <span class="rss-cam-phone-island"></span>
            <span class="rss-cam-phone-bar"></span>
          </div>
        } @else if (overlay() === 'tablet') {
          <div class="rss-cam-guide rss-cam-guide-tablet">
            <span class="rss-cam-tablet-cam"></span>
          </div>
        } @else if (overlay() === 'notebook') {
          <div class="rss-cam-guide-wrap rss-cam-guide-notebook">
            <svg class="rss-cam-device-svg" viewBox="0 0 520 320" preserveAspectRatio="xMidYMid meet">
              <rect x="66" y="18" width="388" height="234" rx="14" fill="none" stroke="#38bdf8" stroke-width="3" />
              <rect x="82" y="34" width="356" height="202" rx="6" fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="1.8" stroke-dasharray="8 6" />
              <circle cx="260" cy="26" r="3" fill="#10b981" />
              <path d="M24 256 H496 L474 294 Q468 302 456 302 H64 Q52 302 46 294 Z" fill="none" stroke="#10b981" stroke-width="3" stroke-linejoin="round" />
              <line x1="216" y1="274" x2="304" y2="274" stroke="rgba(248,250,252,0.55)" stroke-width="3" stroke-linecap="round" />
            </svg>
          </div>
        } @else if (overlay() === 'qrcode') {
          <div class="rss-cam-guide rss-cam-guide-qrcode">
            <span class="rss-cam-corner tl"></span>
            <span class="rss-cam-corner tr"></span>
            <span class="rss-cam-corner bl"></span>
            <span class="rss-cam-corner br"></span>
            <span class="rss-cam-scan-line"></span>
          </div>
        } @else if (overlay() === 'grid') {
          <svg
            class="rss-cam-overlay-svg rss-cam-guide-grid"
            viewBox="0 0 300 300"
            preserveAspectRatio="none"
          >
            <line x1="100" y1="0" x2="100" y2="300" stroke="rgba(248, 250, 252, 0.4)" stroke-width="1" vector-effect="non-scaling-stroke" />
            <line x1="200" y1="0" x2="200" y2="300" stroke="rgba(248, 250, 252, 0.4)" stroke-width="1" vector-effect="non-scaling-stroke" />
            <line x1="0" y1="100" x2="300" y2="100" stroke="rgba(248, 250, 252, 0.4)" stroke-width="1" vector-effect="non-scaling-stroke" />
            <line x1="0" y1="200" x2="300" y2="200" stroke="rgba(248, 250, 252, 0.4)" stroke-width="1" vector-effect="non-scaling-stroke" />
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
      :host { position: absolute; inset: 0; pointer-events: none; display: block; overflow: hidden; }
      .rss-cam-overlay-layer { position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
      .rss-cam-overlay-svg, .rss-cam-overlay-custom, .rss-cam-inner-svg, .rss-cam-device-svg { width: 100%; height: 100%; display: block; }
      .rss-cam-overlay-custom { object-fit: contain; }
      .rss-cam-guide { position: relative; box-sizing: border-box; box-shadow: 0 0 0 9999px rgba(2, 6, 23, 0.56); }
      .rss-cam-guide-document { height: 74%; max-width: 82%; aspect-ratio: 4/3; border-radius: 16px; border: 2px dashed rgba(56, 189, 248, 0.78); }
      .rss-cam-guide-cnh, .rss-cam-guide-passport { height: 72%; max-width: 84%; aspect-ratio: 1.44/1; border-radius: 16px; border: 2px solid rgba(56, 189, 248, 0.8); }
      .rss-cam-guide-card { height: 68%; max-width: 82%; aspect-ratio: 1.586/1; border-radius: 18px; border: 2px solid #38bdf8; }
      .rss-cam-guide-selfie { height: 76%; max-width: 78%; aspect-ratio: 3/4; border-radius: 50%; border: 2.5px dashed #38bdf8; }
      .rss-cam-guide-selfie-doc { height: 72%; max-width: 86%; aspect-ratio: 1.62/1; border-radius: 20px; border: 2px dashed rgba(56, 189, 248, 0.45); }
      .rss-cam-guide-smartphone { height: 78%; max-width: 56%; aspect-ratio: 9/18.5; border-radius: 28px; border: 3px solid #38bdf8; }
      .rss-cam-phone-island { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); width: 28%; height: 8px; border-radius: 999px; background: rgba(16, 185, 129, 0.85); }
      .rss-cam-phone-bar { position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); width: 34%; height: 4px; border-radius: 999px; background: rgba(248, 250, 252, 0.6); }
      .rss-cam-guide-tablet { height: 74%; max-width: 82%; aspect-ratio: 4/3; border-radius: 22px; border: 3px solid #38bdf8; }
      .rss-cam-tablet-cam { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
      .rss-cam-guide-wrap { height: 78%; width: min(86%, 720px); display: flex; align-items: center; justify-content: center; }
      .rss-cam-guide-qrcode { height: 64%; max-width: 72%; aspect-ratio: 1/1; border-radius: 16px; border: 2px solid rgba(56, 189, 248, 0.55); }
      .rss-cam-scan-line { position: absolute; left: 10%; right: 10%; top: 50%; height: 2px; background: #10b981; box-shadow: 0 0 10px #10b981; }
      .rss-cam-card-chip { position: absolute; left: 10%; top: 34%; width: 13%; aspect-ratio: 1.3/1; border-radius: 6px; border: 2px solid rgba(16, 185, 129, 0.85); }
      .rss-cam-corner { position: absolute; width: 24px; height: 24px; border-color: #10b981; border-style: solid; }
      .rss-cam-corner.tl { top: -2px; left: -2px; border-width: 3.5px 0 0 3.5px; border-top-left-radius: 14px; }
      .rss-cam-corner.tr { top: -2px; right: -2px; border-width: 3.5px 3.5px 0 0; border-top-right-radius: 14px; }
      .rss-cam-corner.bl { bottom: -2px; left: -2px; border-width: 0 0 3.5px 3.5px; border-bottom-left-radius: 14px; }
      .rss-cam-corner.br { bottom: -2px; right: -2px; border-width: 0 3.5px 3.5px 0; border-bottom-right-radius: 14px; }
      .rss-cam-overlay-hint { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); z-index: 2; padding: 5px 14px; border-radius: 999px; background: rgba(15, 23, 42, 0.84); border: 1px solid rgba(56, 189, 248, 0.35); color: #f8fafc; font-size: 0.78rem; font-weight: 600; white-space: nowrap; }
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

    if (this.overlayUrl() !== null) {
      return null;
    }

    switch (this.overlay()) {
      case 'document':
        return 'Posicione o documento dentro da moldura';
      case 'cnh':
        return 'Enquadre a CNH / RG alinhando a foto à esquerda';
      case 'card':
        return 'Alinhe o cartão ou crachá dentro dos guias';
      case 'passport':
        return 'Posicione o passaporte aberto com a faixa MRZ abaixo';
      case 'selfie':
        return 'Centralize seu rosto no contorno oval';
      case 'selfie-document':
        return 'Posicione seu rosto à esquerda e o documento à direita';
      case 'smartphone':
        return 'Enquadre o smartphone por inteiro dentro do contorno';
      case 'tablet':
        return 'Enquadre o tablet dentro da moldura';
      case 'notebook':
        return 'Enquadre a tela e a base do notebook no guia';
      case 'qrcode':
        return 'Centralize o QR Code ou código de barras no quadrado';
      default:
        return null;
    }
  });
}
