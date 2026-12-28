import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  RSS_CAMERA_DEFAULTS,
  RssCameraCapture,
  RssCameraError,
  RssCameraFacingMode,
  RssCameraImageFormat,
  RssCameraOverlay,
} from '../../models/camera.models';
import { RssCameraService } from '../../services/rss-camera/rss-camera.service';
import { RssImageProcessorService } from '../../services/rss-image-processor/rss-image-processor.service';
import { RssCameraOverlayComponent } from '../rss-camera-overlay/rss-camera-overlay.component';

@Component({
  selector: 'rss-camera',
  imports: [RssCameraOverlayComponent],
  providers: [RssCameraService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKeyDown($event)',
  },
  template: `
    <div
      class="rss-cam-shell"
      [class.rss-cam-fullscreen]="fullscreen()"
      [attr.role]="fullscreen() ? 'dialog' : 'region'"
      [attr.aria-modal]="fullscreen() ? 'true' : null"
      aria-label="Câmera de captura"
    >
      <div class="rss-cam-viewport">
        <video
          #videoRef
          class="rss-cam-video"
          [class.rss-cam-mirrored]="isMirrored()"
          [class.rss-cam-hidden]="!cameraService.isActive() || previewCapture() !== null"
          autoplay
          muted
          playsinline
        ></video>

        @if (cameraService.isActive() && previewCapture() === null) {
          <rss-camera-overlay
            [overlay]="overlay()"
            [overlayUrl]="overlayUrl()"
            [hintText]="overlayHint()"
          />
          <ng-content />
        }

        @if (previewCapture(); as shot) {
          <div class="rss-cam-preview">
            <img [src]="shot.dataUrl" alt="Pré-visualização da foto capturada" />
          </div>
        }

        @if (flashing()) {
          <div class="rss-cam-flash" aria-hidden="true"></div>
        }

        @if (countdownRemaining() > 0) {
          <div class="rss-cam-countdown" aria-live="assertive">
            <span>{{ countdownRemaining() }}</span>
          </div>
        }

        @if (!cameraService.isActive() && previewCapture() === null) {
          <div class="rss-cam-state">
            @if (cameraService.status() === 'requesting') {
              <div class="rss-cam-spinner" aria-hidden="true"></div>
              <p>Solicitando acesso à câmera...</p>
            } @else if (cameraService.error(); as err) {
              <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#f59e0b" stroke-width="1.8">
                <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <p class="rss-cam-error-msg">{{ err.message }}</p>
              <button type="button" class="rss-cam-btn-primary" (click)="startCamera()">
                Tentar novamente
              </button>
            } @else {
              <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.7">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke-linecap="round" stroke-linejoin="round" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <p>Câmera pronta para iniciar</p>
              <button type="button" class="rss-cam-btn-primary" (click)="startCamera()">
                Ativar Câmera
              </button>
            }
          </div>
        }

        <div class="rss-cam-top-bar">
          @if (cameraService.isActive() && previewCapture() === null) {
            <span class="rss-cam-live-badge">
              <span class="rss-cam-live-dot"></span>
              LIVE &bull; {{ cameraService.orientation() }}
            </span>
          } @else {
            <span></span>
          }

          <div class="rss-cam-top-actions">
            @if (cameraService.torchSupported() && cameraService.isActive() && previewCapture() === null) {
              <button
                type="button"
                class="rss-cam-icon-btn"
                [class.rss-cam-icon-active]="cameraService.torchEnabled()"
                (click)="toggleTorch()"
                aria-label="Alternar lanterna"
                title="Alternar lanterna"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            }

            @if (fullscreen() || showCloseButton()) {
              <button
                type="button"
                class="rss-cam-icon-btn"
                (click)="close()"
                aria-label="Fechar câmera"
                title="Fechar (Esc)"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" />
                </svg>
              </button>
            }
          </div>
        </div>
      </div>

      @if (showControls()) {
        <footer class="rss-cam-controls">
          @if (previewCapture() !== null) {
            <button
              type="button"
              class="rss-cam-action-btn rss-cam-retake"
              (click)="retake()"
              aria-label="Descartar e tirar outra foto"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              Refazer
            </button>

            <button
              type="button"
              class="rss-cam-action-btn rss-cam-confirm"
              (click)="confirmCapture()"
              aria-label="Confirmar foto capturada"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4">
                <path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              Confirmar
            </button>
          } @else {
            <button
              type="button"
              class="rss-cam-icon-btn"
              [disabled]="!cameraService.isActive()"
              (click)="stopCamera()"
              aria-label="Desligar câmera"
              title="Desligar câmera"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            </button>

            <button
              type="button"
              class="rss-cam-shutter"
              [disabled]="!cameraService.isActive() || countdownRemaining() > 0"
              (click)="triggerCapture()"
              aria-label="Tirar foto"
              title="Tirar foto (Espaço)"
            >
              <span class="rss-cam-shutter-inner"></span>
            </button>

            <button
              type="button"
              class="rss-cam-icon-btn"
              [disabled]="!cameraService.isActive()"
              (click)="switchCamera()"
              aria-label="Alternar câmera frontal e traseira"
              title="Alternar câmera"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          }
        </footer>
      }
    </div>
  `,
  styles: [
    `
      :host { display: block; }
      .rss-cam-shell { display: flex; flex-direction: column; border-radius: 16px; overflow: hidden; background: var(--rss-cam-surface, #0b1120); border: 1px solid var(--rss-cam-border, rgba(148, 163, 184, 0.25)); color: var(--rss-cam-text, #f8fafc); }
      .rss-cam-fullscreen { position: fixed; inset: 0; z-index: 9999; border-radius: 0; border: none; }
      .rss-cam-viewport { position: relative; width: 100%; min-height: 360px; aspect-ratio: 16/10; background: #020617; overflow: hidden; }
      .rss-cam-fullscreen .rss-cam-viewport { flex: 1; aspect-ratio: auto; min-height: 0; }
      .rss-cam-viewport, .rss-cam-preview, .rss-cam-countdown, .rss-cam-controls { display: flex; align-items: center; justify-content: center; }
      .rss-cam-preview, .rss-cam-flash, .rss-cam-countdown { position: absolute; inset: 0; }
      .rss-cam-video, .rss-cam-preview img { width: 100%; height: 100%; display: block; object-fit: cover; }
      .rss-cam-preview img { object-fit: contain; }
      .rss-cam-mirrored { transform: scaleX(-1); }
      .rss-cam-hidden { display: none; }
      .rss-cam-preview { background: #020617; }
      .rss-cam-flash { background: #fff; opacity: 0.82; pointer-events: none; z-index: 15; }
      .rss-cam-countdown { background: rgba(2, 6, 23, 0.42); z-index: 12; }
      .rss-cam-countdown span { width: 92px; height: 92px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: rgba(14, 165, 233, 0.9); color: #fff; font-size: 2.8rem; font-weight: 800; }
      .rss-cam-state { position: relative; z-index: 5; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 24px; text-align: center; color: #cbd5e1; }
      .rss-cam-state p { margin: 0; max-width: 320px; font-size: 0.92rem; line-height: 1.5; }
      .rss-cam-error-msg { color: #fde68a; }
      .rss-cam-spinner { width: 34px; height: 34px; border-radius: 50%; border: 3px solid rgba(56, 189, 248, 0.25); border-top-color: var(--rss-cam-accent, #38bdf8); animation: rss-cam-spin 0.8s linear infinite; }
      @keyframes rss-cam-spin { to { transform: rotate(360deg); } }
      .rss-cam-top-bar { position: absolute; top: 12px; left: 14px; right: 14px; z-index: 20; display: flex; align-items: center; justify-content: space-between; pointer-events: none; }
      .rss-cam-top-actions { display: flex; gap: 8px; pointer-events: auto; }
      .rss-cam-live-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; background: rgba(15, 23, 42, 0.78); border: 1px solid rgba(16, 185, 129, 0.4); color: #e2e8f0; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; }
      .rss-cam-live-dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
      .rss-cam-controls { gap: 24px; padding: 14px 20px; background: var(--rss-cam-toolbar, rgba(15, 23, 42, 0.96)); border-top: 1px solid var(--rss-cam-border, rgba(148, 163, 184, 0.2)); }
      .rss-cam-shutter, .rss-cam-icon-btn { border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
      .rss-cam-shutter { width: 62px; height: 62px; padding: 4px; border: 3px solid #f8fafc; background: transparent; }
      .rss-cam-shutter:hover:not(:disabled) { transform: scale(1.05); border-color: var(--rss-cam-accent, #38bdf8); }
      .rss-cam-shutter:disabled, .rss-cam-icon-btn:disabled { opacity: 0.35; cursor: not-allowed; }
      .rss-cam-shutter-inner { width: 100%; height: 100%; border-radius: 50%; background: linear-gradient(135deg, #1d4ed8, #0ea5e9, #10b981); }
      .rss-cam-icon-btn { width: 40px; height: 40px; border: 1px solid rgba(148, 163, 184, 0.3); background: rgba(15, 23, 42, 0.85); color: #f8fafc; }
      .rss-cam-icon-btn:hover:not(:disabled), .rss-cam-icon-active { border-color: var(--rss-cam-accent, #38bdf8); color: var(--rss-cam-accent, #38bdf8); }
      .rss-cam-btn-primary, .rss-cam-action-btn { display: inline-flex; align-items: center; gap: 8px; padding: 9px 18px; border-radius: 999px; border: none; font-size: 0.88rem; font-weight: 700; cursor: pointer; color: #fff; }
      .rss-cam-btn-primary { background: linear-gradient(135deg, #1d4ed8, #0ea5e9); }
      .rss-cam-retake { background: rgba(148, 163, 184, 0.2); border: 1px solid rgba(148, 163, 184, 0.35); }
      .rss-cam-confirm { background: linear-gradient(135deg, #0ea5e9, #10b981); }
    `,
  ],
})
export class RssCameraComponent implements OnInit {
  public readonly fullscreen = input<boolean>(false);
  public readonly autoStart = input<boolean>(false);
  public readonly facingMode = model<RssCameraFacingMode>('environment');
  public readonly overlay = input<RssCameraOverlay>('none');
  public readonly overlayUrl = input<string | null>(null);
  public readonly overlayHint = input<string | null>(null);
  public readonly mirrorFrontCamera = input<boolean>(true);
  public readonly requireConfirmation = input<boolean>(true);
  public readonly countdownSeconds = input<number>(0);
  public readonly imageFormat = input<RssCameraImageFormat>(RSS_CAMERA_DEFAULTS.format);
  public readonly imageQuality = input<number>(RSS_CAMERA_DEFAULTS.quality);
  public readonly maxWidth = input<number>(RSS_CAMERA_DEFAULTS.maxWidth);
  public readonly maxHeight = input<number>(RSS_CAMERA_DEFAULTS.maxHeight);
  public readonly showControls = input<boolean>(true);
  public readonly showCloseButton = input<boolean>(false);

  public readonly captured = output<RssCameraCapture>();
  public readonly shutter = output();
  public readonly stopped = output();
  public readonly cameraError = output<RssCameraError>();
  public readonly closed = output();

  public readonly cameraService = inject(RssCameraService);
  public readonly previewCapture = signal<RssCameraCapture | null>(null);
  public readonly countdownRemaining = signal<number>(0);

  protected readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('videoRef');
  protected readonly flashing = signal<boolean>(false);
  protected readonly isMirrored = computed(
    () => this.mirrorFrontCamera() && this.cameraService.facingMode() === 'user',
  );

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly imageProcessor = inject(RssImageProcessorService);
  private readonly destroyRef = inject(DestroyRef);
  private externalStreamActive = false;
  private previousBodyOverflow: string | null = null;
  private countdownTimerId: ReturnType<typeof setInterval> | null = null;
  private flashTimerId: ReturnType<typeof setTimeout> | null = null;

  public constructor() {
    effect(() => {
      const activeStream = this.cameraService.stream();
      const videoEl = this.videoRef().nativeElement;
      if (activeStream) {
        videoEl.srcObject = activeStream;
        const playResult = videoEl.play() as Promise<void> | undefined;
        if (playResult && typeof playResult.catch === 'function') {
          void playResult.catch(() => undefined);
        }
      } else {
        videoEl.srcObject = null;
      }
    });

    effect(() => {
      const desiredFacing = this.facingMode();
      untracked(() => {
        if (this.cameraService.facingMode() === desiredFacing) {
          return;
        }
        if (this.cameraService.isActive() && !this.externalStreamActive) {
          void this.cameraService.start({ facingMode: desiredFacing });
        } else {
          this.cameraService.facingMode.set(desiredFacing);
        }
      });
    });

    effect(() => {
      const err = this.cameraService.error();
      if (err) {
        this.cameraError.emit(err);
      }
    });

    effect(() => {
      this.syncBodyScrollLock(this.fullscreen());
    });

    this.destroyRef.onDestroy(() => {
      this.clearTimers();
      this.syncBodyScrollLock(false);
    });
  }

  public ngOnInit(): void {
    if (this.autoStart()) {
      void this.startCamera();
    }
  }

  public async startCamera(): Promise<void> {
    this.externalStreamActive = false;
    this.previewCapture.set(null);
    await this.cameraService.start({ facingMode: this.facingMode() });
  }

  public startWithStream(stream: MediaStream): void {
    this.externalStreamActive = true;
    this.previewCapture.set(null);
    this.cameraService.facingMode.set(this.facingMode());
    this.cameraService.attachExternalStream(stream);
  }

  public stopCamera(): void {
    const wasActive = this.cameraService.isActive();
    this.externalStreamActive = false;
    this.clearTimers();
    this.previewCapture.set(null);
    this.cameraService.stop();
    if (wasActive) {
      this.stopped.emit();
    }
  }

  public async switchCamera(): Promise<void> {
    if (this.externalStreamActive) {
      const toggled: RssCameraFacingMode =
        this.facingMode() === 'environment' ? 'user' : 'environment';
      this.facingMode.set(toggled);
      this.cameraService.facingMode.set(toggled);
      return;
    }

    const stream = await this.cameraService.switchCamera();
    if (stream) {
      this.facingMode.set(this.cameraService.facingMode());
    }
  }

  public async toggleTorch(): Promise<void> {
    await this.cameraService.toggleTorch();
  }

  public triggerCapture(): void {
    if (!this.cameraService.isActive() || this.countdownRemaining() > 0) {
      return;
    }

    const seconds = Math.max(0, Math.floor(this.countdownSeconds()));
    if (seconds === 0) {
      void this.executeCapture();
      return;
    }

    this.countdownRemaining.set(seconds);
    this.countdownTimerId = setInterval(() => {
      const next = this.countdownRemaining() - 1;
      if (next <= 0) {
        this.clearCountdownTimer();
        void this.executeCapture();
      } else {
        this.countdownRemaining.set(next);
      }
    }, 1000);
  }

  public async executeCapture(): Promise<RssCameraCapture | null> {
    if (!this.cameraService.isActive()) {
      return null;
    }

    this.shutter.emit();
    this.triggerFlashEffect();

    const videoEl = this.videoRef().nativeElement;
    const capture = await this.imageProcessor.captureFromVideo(videoEl, {
      format: this.imageFormat(),
      quality: this.imageQuality(),
      maxWidth: this.maxWidth(),
      maxHeight: this.maxHeight(),
      mirror: this.isMirrored(),
    });

    if (this.requireConfirmation()) {
      this.previewCapture.set(capture);
    } else {
      this.captured.emit(capture);
    }

    return capture;
  }

  public retake(): void {
    this.previewCapture.set(null);
  }

  public confirmCapture(): void {
    const pending = this.previewCapture();
    if (!pending) {
      return;
    }

    this.previewCapture.set(null);
    this.captured.emit(pending);
  }

  public close(): void {
    this.stopCamera();
    this.closed.emit();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && (this.fullscreen() || this.showCloseButton())) {
      this.close();
      return;
    }

    if (
      (event.key === ' ' || event.key === 'Enter') &&
      this.fullscreen() &&
      this.cameraService.isActive() &&
      this.previewCapture() === null &&
      !this.isInteractiveTarget(event.target)
    ) {
      event.preventDefault();
      this.triggerCapture();
    }
  }

  private isInteractiveTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }
    return Boolean(target.closest('button, a, input, select, textarea'));
  }

  private triggerFlashEffect(): void {
    this.flashing.set(true);
    if (this.flashTimerId !== null) {
      clearTimeout(this.flashTimerId);
    }
    this.flashTimerId = setTimeout(() => {
      this.flashing.set(false);
      this.flashTimerId = null;
    }, 180);
  }

  private clearCountdownTimer(): void {
    if (this.countdownTimerId !== null) {
      clearInterval(this.countdownTimerId);
      this.countdownTimerId = null;
    }
    this.countdownRemaining.set(0);
  }

  private syncBodyScrollLock(locked: boolean): void {
    if (!this.isBrowser) {
      return;
    }

    if (locked && this.previousBodyOverflow === null) {
      this.previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    } else if (!locked && this.previousBodyOverflow !== null) {
      document.body.style.overflow = this.previousBodyOverflow;
      this.previousBodyOverflow = null;
    }
  }

  private clearTimers(): void {
    this.clearCountdownTimer();
    if (this.flashTimerId !== null) {
      clearTimeout(this.flashTimerId);
      this.flashTimerId = null;
    }
    this.flashing.set(false);
  }
}
