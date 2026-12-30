import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import {
  RSS_CREDIT_CARD_LABELS_EN,
  RssCardBrand,
  RssCardBrandTheme,
  RssCardField,
  RssCreditCardLabels,
} from '../../models/credit-card.models';
import { RssCreditCardUtils } from '../../utils/credit-card.utils';

@Component({
  selector: 'rss-credit-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="rss-cc-scene"
      [class.rss-cc-interactive]="flipOnClick()"
      [attr.role]="flipOnClick() ? 'button' : 'img'"
      [attr.tabindex]="flipOnClick() ? 0 : null"
      [attr.aria-label]="resolvedLabels().flipAriaLabel + ' — ' + brandTheme().label"
      [attr.aria-pressed]="flipOnClick() ? flipped() : null"
      (click)="onCardClick()"
      (keydown.enter)="onCardClick()"
      (keydown.space)="onCardSpaceKey($event)"
    >
      <div class="rss-cc-card" [class.rss-cc-flipped]="flipped()">
        <div class="rss-cc-face rss-cc-front" [style.background]="resolvedGradient()" [attr.data-brand]="resolvedBrand()">
          <span class="sheen" aria-hidden="true"></span>
          <div class="row">
            <div class="hw">
              <svg viewBox="0 0 48 36" width="44" height="33" aria-hidden="true">
                <defs>
                  <linearGradient [attr.id]="chipGradientId" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#fef08a" />
                    <stop offset="50%" stop-color="#eab308" />
                    <stop offset="100%" stop-color="#a16207" />
                  </linearGradient>
                </defs>
                <rect x="1" y="1" width="46" height="34" rx="6" [attr.fill]="'url(#' + chipGradientId + ')'" stroke="rgba(255,255,255,0.45)" stroke-width="1" />
                <path d="M1 12h14v12H1M47 12H33v12h14M15 1v34M33 1v34M15 18h18" fill="none" stroke="rgba(66,32,6,0.42)" stroke-width="1.3" />
              </svg>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" style="opacity:.78" aria-hidden="true">
                <path d="M8.5 9.5a4 4 0 0 1 0 5M12 7a7.5 7.5 0 0 1 0 10M15.5 4.5a11 11 0 0 1 0 15" stroke-linecap="round" />
              </svg>
            </div>
            <div class="brand" [attr.aria-label]="brandTheme().label">
              @switch (resolvedBrand()) {
                @case ('visa') { <span style="font-size:1.35rem;font-style:italic">VISA</span> }
                @case ('mastercard') {
                  <span style="display:inline-flex" aria-hidden="true">
                    <span class="mc" style="background:#eb001b"></span>
                    <span class="mc" style="background:#f79e1b;margin-left:-10px;opacity:.92"></span>
                  </span>
                }
                @case ('amex') { <span class="amex">AMEX</span> }
                @case ('elo') {
                  <span style="display:inline-flex;align-items:center;gap:6px;font-size:1.2rem;text-transform:lowercase">
                    <span style="display:inline-flex;gap:3px" aria-hidden="true">
                      <span class="dot" style="background:#ef4444"></span>
                      <span class="dot" style="background:#facc15"></span>
                      <span class="dot" style="background:#38bdf8"></span>
                    </span>
                    <span>elo</span>
                  </span>
                }
                @case ('hipercard') { <span style="font-size:1.05rem;font-style:italic">Hipercard</span> }
                @default { <span style="font-size:.95rem;text-transform:uppercase;letter-spacing:.09em">{{ brandTheme().label }}</span> }
              }
            </div>
          </div>

          <div class="rss-cc-number mono" [class.rss-cc-field-active]="activeField() === 'number'">
            {{ formattedDisplayNumber() }}
          </div>

          <div class="row" style="align-items:flex-end">
            <div class="meta" style="flex:1" [class.rss-cc-field-active]="activeField() === 'holder'">
              <span class="cap">{{ resolvedLabels().cardHolderCaption }}</span>
              <span class="val">{{ displayHolder() }}</span>
            </div>
            <div class="meta" style="flex-shrink:0;text-align:right" [class.rss-cc-field-active]="activeField() === 'expiry'">
              <span class="cap">{{ resolvedLabels().expiresCaption }}</span>
              <span class="val mono">{{ displayExpiry() }}</span>
            </div>
          </div>
        </div>

        <div class="rss-cc-face back" [style.background]="resolvedGradient()" [attr.data-brand]="resolvedBrand()">
          <span class="sheen" aria-hidden="true"></span>
          <div class="mag" aria-hidden="true"></div>
          <div class="bbody">
            <div style="display:flex;gap:10px">
              <div class="sig"><span>{{ resolvedLabels().securityStripLabel }}</span></div>
              <div class="cvv" [class.cvv-on]="activeField() === 'cvv'">
                <span class="cvv-c">{{ resolvedLabels().cvvCaption }}</span>
                <span class="rss-cc-cvv-value mono">{{ displayCvv() }}</span>
              </div>
            </div>
            <div class="row" style="font-size:.68rem;opacity:.8">
              <span>{{ brandTheme().label }} &bull; {{ brandTheme().cvvLength }} {{ resolvedLabels().securityCodeHintSuffix ?? 'digit security code' }}</span>
              <span style="font-weight:800;text-transform:uppercase">{{ brandTheme().label }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host { display: block; width: 100%; max-width: var(--rss-cc-max-width, 380px); }
      .rss-cc-scene { width: 100%; aspect-ratio: 1.586/1; perspective: 1100px; user-select: none; outline: none; }
      .rss-cc-interactive { cursor: pointer; }
      .rss-cc-scene:focus-visible .rss-cc-card { box-shadow: 0 0 0 3px var(--rss-cc-focus-ring, rgba(56, 189, 248, 0.55)); }
      .rss-cc-card { position: relative; width: 100%; height: 100%; border-radius: var(--rss-cc-radius, 18px); transform-style: preserve-3d; transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1); box-shadow: var(--rss-cc-shadow, 0 20px 44px rgba(2, 6, 23, 0.42)); }
      .rss-cc-flipped { transform: rotateY(180deg); }
      .rss-cc-face { position: absolute; inset: 0; border-radius: var(--rss-cc-radius, 18px); backface-visibility: hidden; -webkit-backface-visibility: hidden; overflow: hidden; color: #f8fafc; border: 1px solid rgba(255, 255, 255, 0.18); transition: background 0.4s; font-family: var(--rss-cc-font, 'Inter', system-ui, sans-serif); display: flex; flex-direction: column; }
      .rss-cc-front { justify-content: space-between; padding: 20px 22px; }
      .back { transform: rotateY(180deg); }
      .sheen { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(circle 105px at 95% -5%, rgba(255, 255, 255, 0.2), transparent 70%), radial-gradient(circle 90px at 8% 108%, rgba(255, 255, 255, 0.16), transparent 70%), linear-gradient(115deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.04) 40%, transparent 62%, rgba(255, 255, 255, 0.1)); }
      .row { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .hw, .brand { display: inline-flex; align-items: center; gap: 10px; }
      .brand { font-weight: 800; letter-spacing: 0.04em; text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3); }
      .mc { width: 26px; height: 26px; border-radius: 50%; }
      .amex { padding: 3px 8px; border-radius: 6px; border: 1.5px solid rgba(255, 255, 255, 0.75); font-size: 0.85rem; }
      .dot { width: 7px; height: 7px; border-radius: 50%; }
      .mono { font-family: var(--rss-cc-mono, 'Fira Code', monospace); }
      .rss-cc-number { position: relative; z-index: 1; font-size: clamp(1rem, 4.4vw, 1.32rem); font-weight: 600; letter-spacing: 0.11em; padding: 6px 8px; margin: 0 -8px; border-radius: 10px; border: 1.5px solid transparent; transition: 0.2s; white-space: nowrap; }
      .meta { display: flex; flex-direction: column; gap: 3px; padding: 4px 7px; margin: -4px -7px; border-radius: 8px; border: 1.5px solid transparent; transition: 0.2s; min-width: 0; }
      .rss-cc-field-active { border-color: rgba(255, 255, 255, 0.72); background: rgba(255, 255, 255, 0.12); }
      .cap { font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.11em; opacity: 0.76; font-weight: 600; }
      .val { font-size: 0.88rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .mag { width: 100%; height: 44px; margin-top: 22px; background: linear-gradient(180deg, #090d16, #1e293b 50%, #090d16); }
      .bbody { position: relative; z-index: 1; flex: 1; display: flex; flex-direction: column; justify-content: space-between; padding: 16px 20px 18px; }
      .sig { flex: 1; height: 40px; border-radius: 6px; background: repeating-linear-gradient(-45deg, #e2e8f0, #e2e8f0 6px, #cbd5e1 6px, #cbd5e1 12px); display: flex; align-items: center; padding: 0 10px; font-size: 0.56rem; font-weight: 700; letter-spacing: 0.09em; color: #475569; }
      .cvv { min-width: 72px; height: 40px; padding: 0 10px; border-radius: 6px; background: #fff; color: #0f172a; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; border: 2px solid transparent; transition: 0.2s; }
      .cvv-on { border-color: #38bdf8; box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.38); }
      .cvv-c { font-size: 0.52rem; font-weight: 700; text-transform: uppercase; color: #64748b; }
      .rss-cc-cvv-value { font-size: 0.94rem; font-weight: 800; letter-spacing: 0.14em; font-style: italic; }
    `,
  ],
})
export class RssCreditCardComponent {
  private static nextId = 0;

  public readonly number = input<string>('');
  public readonly holderName = input<string>('');
  public readonly expiry = input<string>('');
  public readonly cvv = input<string>('');
  public readonly brand = input<RssCardBrand | null>(null);
  public readonly flipped = model<boolean>(false);
  public readonly activeField = input<RssCardField>(null);
  public readonly flipOnClick = input<boolean>(true);
  public readonly maskCvv = input<boolean>(false);
  public readonly labels = input<Partial<RssCreditCardLabels>>({});
  public readonly customGradient = input<string | null>(null);

  protected readonly chipGradientId = `rss-cc-chip-grad-${++RssCreditCardComponent.nextId}`;

  protected readonly resolvedBrand = computed<RssCardBrand>(
    () => this.brand() ?? RssCreditCardUtils.detectCardBrand(this.number()),
  );

  protected readonly brandTheme = computed<RssCardBrandTheme>(() =>
    RssCreditCardUtils.getCardBrandTheme(this.resolvedBrand()),
  );

  protected readonly resolvedGradient = computed<string>(
    () => this.customGradient() ?? this.brandTheme().gradient,
  );

  protected readonly resolvedLabels = computed<RssCreditCardLabels>(() => ({
    ...RSS_CREDIT_CARD_LABELS_EN,
    ...this.labels(),
  }));

  protected readonly formattedDisplayNumber = computed<string>(() =>
    RssCreditCardUtils.formatCardDisplayMask(this.number(), this.resolvedBrand()),
  );

  protected readonly displayHolder = computed<string>(() => {
    const trimmed = this.holderName().trim();
    return trimmed.length > 0 ? trimmed : this.resolvedLabels().cardHolderPlaceholder;
  });

  protected readonly displayExpiry = computed<string>(() => {
    const formatted = RssCreditCardUtils.formatCardExpiry(this.expiry());
    return formatted.length > 0 ? formatted : this.resolvedLabels().expiryPlaceholder;
  });

  protected readonly displayCvv = computed<string>(() => {
    const maxLen = this.brandTheme().cvvLength;
    const digits = RssCreditCardUtils.stripNonDigits(this.cvv()).slice(0, maxLen);
    if (!digits) {
      return '•'.repeat(maxLen);
    }
    return this.maskCvv() ? '•'.repeat(digits.length) : digits;
  });

  public toggleFlip(): void {
    this.flipped.update((current) => !current);
  }

  protected onCardClick(): void {
    if (this.flipOnClick()) {
      this.toggleFlip();
    }
  }

  protected onCardSpaceKey(event: Event): void {
    if (this.flipOnClick()) {
      event.preventDefault();
      this.toggleFlip();
    }
  }
}
