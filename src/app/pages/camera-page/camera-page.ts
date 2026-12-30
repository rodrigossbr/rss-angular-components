import { isPlatformBrowser, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { AudioPlayerService, SynthSound } from 'rss-audio';
import {
  RSS_CAMERA_OVERLAY_SPECS,
  RssCameraCapture,
  RssCameraComponent,
  RssCameraError,
  RssCameraFacingMode,
  RssCameraImageFormat,
  RssCameraOverlay,
} from 'rss-camera';
import { RssImageItem, RssImageViewerComponent } from 'rss-image-viewer';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';

type CameraFormMode = 'signal-forms' | 'reactive-forms';

type CameraEvent =
  | { readonly kind: 'initial' }
  | { readonly kind: 'shutter' }
  | { readonly kind: 'confirmed'; readonly width: number; readonly height: number; readonly mimeType: string }
  | { readonly kind: 'error'; readonly code: string; readonly message: string }
  | { readonly kind: 'stopped' }
  | { readonly kind: 'fullscreenOpen' }
  | { readonly kind: 'fullscreenClosed' }
  | { readonly kind: 'backToReal' }
  | { readonly kind: 'noCaptureStream' }
  | { readonly kind: 'simulatedActive' }
  | { readonly kind: 'downloadStarted'; readonly filename: string }
  | { readonly kind: 'sampleApplied' }
  | { readonly kind: 'customCleared' }
  | { readonly kind: 'galleryCleared' }
  | { readonly kind: 'signalSubmitted'; readonly fullName: string; readonly overlay: RssCameraOverlay }
  | { readonly kind: 'reactiveSubmitted'; readonly fullName: string; readonly overlay: RssCameraOverlay };

@Component({
  selector: 'app-camera-page',
  imports: [
    NgOptimizedImage,
    FormsModule,
    ReactiveFormsModule,
    FormField,
    RssCameraComponent,
    RssImageViewerComponent,
    CodeSnippet,
    JsonSection,
  ],
  templateUrl: './camera-page.html',
  styleUrl: './camera-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CameraPage {
  protected readonly i18n = inject(PlaygroundI18nService);
  protected readonly cameraRef = viewChild<RssCameraComponent>('cameraCmp');
  protected readonly fullscreenCameraRef = viewChild<RssCameraComponent>('fullscreenCameraCmp');

  protected readonly facingMode = signal<RssCameraFacingMode>('environment');
  protected readonly overlay = signal<RssCameraOverlay>('document');
  protected readonly customOverlayUrl = signal<string>('');
  protected readonly customOverlayHint = signal<string>('');
  protected readonly countdownSeconds = signal<number>(0);
  protected readonly imageFormat = signal<RssCameraImageFormat>('image/jpeg');
  protected readonly requireConfirmation = signal<boolean>(true);
  protected readonly mirrorFrontCamera = signal<boolean>(true);
  protected readonly shutterSoundEnabled = signal<boolean>(true);
  protected readonly fullscreenOpen = signal<boolean>(false);
  protected readonly fullscreenSimulated = signal<boolean>(false);
  protected readonly simulatedActive = signal<boolean>(false);
  protected readonly captures = signal<readonly RssCameraCapture[]>([]);
  protected readonly selectedCaptureIndex = signal<number>(0);
  protected readonly formMode = signal<CameraFormMode>('signal-forms');

  // Angular 21 Signal Forms (@angular/forms/signals)
  protected readonly kycSignalModel = signal<{
    readonly fullName: string;
    readonly documentOverlay: RssCameraOverlay;
    readonly photoDataUrl: string;
  }>({
    fullName: 'Rodrigo S. Santos',
    documentOverlay: 'cnh',
    photoDataUrl: '',
  });

  protected readonly kycSignalForm = form(this.kycSignalModel, (f) => {
    required(f.fullName);
    required(f.photoDataUrl);
  });

  // Angular Reactive Forms (@angular/forms)
  protected readonly kycReactiveForm = new FormGroup({
    fullName: new FormControl('Rodrigo S. Santos', {
      nonNullable: true,
      validators: [(control) => Validators.required(control)],
    }),
    documentOverlay: new FormControl<RssCameraOverlay>('cnh', { nonNullable: true }),
    photoDataUrl: new FormControl('', {
      nonNullable: true,
      validators: [(control) => Validators.required(control)],
    }),
  });

  private readonly kycReactiveValue = toSignal(this.kycReactiveForm.valueChanges, {
    initialValue: this.kycReactiveForm.getRawValue(),
  });

  private readonly kycReactiveStatus = toSignal(this.kycReactiveForm.statusChanges, {
    initialValue: this.kycReactiveForm.status,
  });

  protected readonly kycDocOptions: readonly RssCameraOverlay[] = [
    'cnh',
    'document',
    'passport',
    'card',
    'selfie-document',
  ];

  protected readonly boundPhotoDataUrl = computed<string>(() =>
    this.formMode() === 'signal-forms'
      ? this.kycSignalModel().photoDataUrl
      : (this.kycReactiveValue().photoDataUrl ?? ''),
  );

  protected readonly isKycFormValid = computed<boolean>(() =>
    this.formMode() === 'signal-forms'
      ? this.kycSignalForm().valid()
      : this.kycReactiveStatus() === 'VALID',
  );

  private readonly eventState = signal<CameraEvent>({ kind: 'initial' });
  protected readonly lastEvent = computed<string>(() => {
    const t = this.i18n.t().camera;
    const evt = this.eventState();
    switch (evt.kind) {
      case 'shutter':
        return t.evtShutter;
      case 'confirmed':
        return `${t.evtConfirmed} ${evt.width}×${evt.height} (${evt.mimeType})`;
      case 'error':
        return `${t.evtWarning} [${evt.code}]: ${evt.message}`;
      case 'stopped':
        return t.evtStopped;
      case 'fullscreenOpen':
        return t.evtFullscreenOpen;
      case 'fullscreenClosed':
        return t.evtFullscreenClosed;
      case 'backToReal':
        return t.evtBackToReal;
      case 'noCaptureStream':
        return t.evtNoCaptureStream;
      case 'simulatedActive':
        return t.evtSimulatedActive;
      case 'downloadStarted':
        return `${t.evtDownloadStarted} ${evt.filename}`;
      case 'sampleApplied':
        return t.evtSampleApplied;
      case 'customCleared':
        return t.evtCustomCleared;
      case 'galleryCleared':
        return t.evtGalleryCleared;
      case 'signalSubmitted':
        return `${t.evtSignalSubmitted} ${evt.fullName} (${evt.overlay})`;
      case 'reactiveSubmitted':
        return `${t.evtReactiveSubmitted} ${evt.fullName} (${evt.overlay})`;
      default:
        return t.initialEvent;
    }
  });

  protected readonly overlaySpecs = RSS_CAMERA_OVERLAY_SPECS;

  protected readonly overlayGroups = computed<
    readonly {
      readonly label: string;
      readonly items: readonly { readonly value: RssCameraOverlay; readonly label: string }[];
    }[]
  >(() => {
    const g = this.i18n.t().camera.overlayGroups;
    return [
      {
        label: g.docs,
        items: [
          { value: 'document', label: g.items.document },
          { value: 'cnh', label: g.items.cnh },
          { value: 'card', label: g.items.card },
          { value: 'passport', label: g.items.passport },
          { value: 'selfie', label: g.items.selfie },
          { value: 'selfie-document', label: g.items.selfieDocument },
        ],
      },
      {
        label: g.devices,
        items: [
          { value: 'smartphone', label: g.items.smartphone },
          { value: 'tablet', label: g.items.tablet },
          { value: 'notebook', label: g.items.notebook },
        ],
      },
      {
        label: g.utils,
        items: [
          { value: 'qrcode', label: g.items.qrcode },
          { value: 'grid', label: g.items.grid },
          { value: 'none', label: g.items.none },
        ],
      },
    ];
  });

  protected readonly facingModes: readonly RssCameraFacingMode[] = ['environment', 'user'];
  protected readonly countdownOptions: readonly number[] = [0, 3, 5];
  protected readonly formats: readonly RssCameraImageFormat[] = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  protected readonly capturedGallery = computed<readonly RssImageItem[]>(() => {
    const t = this.i18n.t().camera;
    return this.captures().map((shot, idx) => ({
      src: shot.dataUrl,
      title: `${t.captureTitlePrefix} #${idx + 1} (${shot.width}×${shot.height} · ${shot.mimeType})`,
      alt: `${t.captureAltPrefix} ${idx + 1}`,
    }));
  });

  protected readonly resolvedOverlayUrl = computed<string | null>(() => {
    const trimmed = this.customOverlayUrl().trim();
    return trimmed.length > 0 ? trimmed : null;
  });

  protected readonly resolvedOverlayHint = computed<string | null>(() => {
    const trimmed = this.customOverlayHint().trim();
    return trimmed.length > 0 ? trimmed : null;
  });

  protected readonly cameraStateSnapshot = computed(() => ({
    facingMode: this.facingMode(),
    overlay: this.overlay(),
    overlayUrl: this.resolvedOverlayUrl(),
    overlayHint: this.resolvedOverlayHint(),
    countdownSeconds: this.countdownSeconds(),
    imageFormat: this.imageFormat(),
    requireConfirmation: this.requireConfirmation(),
    mirrorFrontCamera: this.mirrorFrontCamera(),
    shutterSoundEnabled: this.shutterSoundEnabled(),
    simulatedStream: this.simulatedActive(),
    capturedCount: this.captures().length,
    formMode: this.formMode(),
    kycFormValid: this.isKycFormValid(),
    kycHasPhoto: this.boundPhotoDataUrl().length > 0,
  }));

  protected readonly componentSnippet = `import { Component, signal } from '@angular/core';
import { RssCameraCapture, RssCameraComponent } from '@rssbr/camera';

@Component({
  selector: 'app-document-capture',
  imports: [RssCameraComponent],
  template: \`
    <rss-camera
      [fullscreen]="false"
      [(facingMode)]="facingMode"
      overlay="document"
      [countdownSeconds]="3"
      [requireConfirmation]="true"
      imageFormat="image/jpeg"
      (captured)="onCaptured($event)"
      (cameraError)="onError($event)"
    />
  \`,
})
export class DocumentCaptureComponent {
  protected readonly facingMode = signal<'environment' | 'user'>('environment');

  protected onCaptured(shot: RssCameraCapture): void {
    console.log('Photo ready:', shot.width, shot.height, shot.blob);
  }
}`;

  protected readonly signalFormsSnippet = `import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { RssCameraCapture, RssCameraComponent, RssCameraOverlay } from '@rssbr/camera';

@Component({
  selector: 'app-kyc-signal-form',
  imports: [FormField, RssCameraComponent],
  template: \`
    <rss-camera
      [overlay]="model().documentOverlay"
      (captured)="onCaptured($event)"
    />

    <form (submit)="onSubmit($event)" novalidate>
      <input type="text" [formField]="kycForm.fullName" />
      <select [formField]="kycForm.documentOverlay">
        <option value="cnh">CNH / Driver License</option>
        <option value="passport">Passport</option>
      </select>
      <button type="submit" [disabled]="!kycForm().valid()">Submit KYC</button>
    </form>
  \`,
})
export class KycSignalFormComponent {
  protected readonly model = signal({
    fullName: 'Rodrigo S. Santos',
    documentOverlay: 'cnh' as RssCameraOverlay,
    photoDataUrl: '',
  });

  protected readonly kycForm = form(this.model, (f) => {
    required(f.fullName);
    required(f.photoDataUrl);
  });

  protected onCaptured(shot: RssCameraCapture): void {
    this.kycForm.photoDataUrl().value.set(shot.dataUrl);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.kycForm().valid()) console.log(this.model());
  }
}`;

  protected readonly reactiveFormsSnippet = `import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RssCameraCapture, RssCameraComponent, RssCameraOverlay } from '@rssbr/camera';

@Component({
  selector: 'app-kyc-reactive-form',
  imports: [ReactiveFormsModule, RssCameraComponent],
  template: \`
    <rss-camera
      [overlay]="kycForm.controls.documentOverlay.value"
      (captured)="onCaptured($event)"
    />

    <form [formGroup]="kycForm" (ngSubmit)="onSubmit()">
      <input type="text" formControlName="fullName" />
      <select formControlName="documentOverlay">
        <option value="cnh">CNH / Driver License</option>
        <option value="passport">Passport</option>
      </select>
      <button type="submit" [disabled]="kycForm.invalid">Submit KYC</button>
    </form>
  \`,
})
export class KycReactiveFormComponent {
  protected readonly kycForm = new FormGroup({
    fullName: new FormControl('Rodrigo S. Santos', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    documentOverlay: new FormControl<RssCameraOverlay>('cnh', { nonNullable: true }),
    photoDataUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected onCaptured(shot: RssCameraCapture): void {
    this.kycForm.controls.photoDataUrl.setValue(shot.dataUrl);
    this.kycForm.controls.photoDataUrl.markAsTouched();
  }

  protected onSubmit(): void {
    if (this.kycForm.valid) console.log(this.kycForm.getRawValue());
  }
}`;

  protected readonly customOverlaySnippet = `<!-- 1) Registerable overlay (PNG/SVG from backend, CDN, or assets) -->
<rss-camera
  [overlayUrl]="selectedDocument.overlayUrl"
  [overlayHint]="selectedDocument.hint"
  (captured)="onCaptured($event)"
/>

<!-- 2) 100% custom overlay via content projection (ng-content) -->
<rss-camera overlay="none" (captured)="onCaptured($event)">
  <div class="my-custom-overlay">
    <span>Align barcode inside this guide</span>
  </div>
</rss-camera>`;

  protected readonly serviceSnippet = `import { Component, inject } from '@angular/core';
import { RssCameraService } from '@rssbr/camera';

@Component({
  selector: 'app-headless-camera',
  providers: [RssCameraService],
  template: \`
    <button (click)="camera.start({ facingMode: 'user' })">Start</button>
    <button (click)="camera.switchCamera()">Switch</button>
    <p>Status: {{ camera.status() }} · Orientation: {{ camera.orientation() }}</p>
  \`,
})
export class HeadlessCameraComponent {
  protected readonly camera = inject(RssCameraService);
}`;

  private readonly audioPlayer = inject(AudioPlayerService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private simulationTimerId: ReturnType<typeof setInterval> | null = null;

  private readonly shutterSound: SynthSound = {
    tones: [
      {
        type: 'triangle',
        frequency: 1100,
        endFrequency: 260,
        duration: 0.055,
        volume: 0.22,
      },
      {
        type: 'sine',
        frequency: 520,
        endFrequency: 160,
        delay: 0.045,
        duration: 0.05,
        volume: 0.16,
      },
    ],
  };

  public constructor() {
    this.destroyRef.onDestroy(() => {
      this.stopSimulationLoop();
    });
  }

  protected onShutter(): void {
    if (this.shutterSoundEnabled()) {
      this.audioPlayer.playSynth(this.shutterSound);
    }
    this.eventState.set({ kind: 'shutter' });
  }

  protected onCaptured(capture: RssCameraCapture): void {
    this.captures.update((list) => [capture, ...list]);
    this.selectedCaptureIndex.set(0);
    this.kycSignalForm.photoDataUrl().value.set(capture.dataUrl);
    this.kycReactiveForm.controls.photoDataUrl.setValue(capture.dataUrl);
    this.eventState.set({
      kind: 'confirmed',
      width: capture.width,
      height: capture.height,
      mimeType: capture.mimeType,
    });
    if (this.fullscreenOpen()) {
      this.closeFullscreen();
    }
  }

  protected onKycOverlayChange(nextOverlay: RssCameraOverlay): void {
    this.overlay.set(nextOverlay);
    this.kycSignalForm.documentOverlay().value.set(nextOverlay);
    this.kycReactiveForm.controls.documentOverlay.setValue(nextOverlay);
  }

  protected attachSampleFormPhoto(): void {
    const sampleDocSvg = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">',
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs>',
      '<rect width="320" height="200" rx="16" fill="#0f172a"/>',
      '<rect x="12" y="12" width="296" height="176" rx="12" fill="none" stroke="url(#g)" stroke-width="3"/>',
      '<rect x="28" y="42" width="76" height="96" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>',
      '<circle cx="66" cy="76" r="18" fill="#38bdf8" opacity="0.8"/>',
      '<rect x="42" y="102" width="48" height="24" rx="10" fill="#38bdf8" opacity="0.5"/>',
      '<rect x="122" y="52" width="160" height="14" rx="4" fill="#e2e8f0" opacity="0.85"/>',
      '<rect x="122" y="78" width="128" height="10" rx="4" fill="#94a3b8" opacity="0.7"/>',
      '<rect x="122" y="102" width="144" height="10" rx="4" fill="#94a3b8" opacity="0.7"/>',
      '<text x="122" y="154" fill="#10b981" font-family="sans-serif" font-size="13" font-weight="700">KYC VERIFIED SAMPLE</text>',
      '</svg>',
    ].join('');
    const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(sampleDocSvg)}`;
    this.kycSignalForm.photoDataUrl().value.set(dataUrl);
    this.kycReactiveForm.controls.photoDataUrl.setValue(dataUrl);
  }

  protected clearFormPhoto(): void {
    this.kycSignalForm.photoDataUrl().value.set('');
    this.kycReactiveForm.controls.photoDataUrl.setValue('');
  }

  protected onSignalKycSubmit(event: Event): void {
    event.preventDefault();
    this.kycSignalForm.fullName().markAsTouched();
    this.kycSignalForm.photoDataUrl().markAsTouched();
    if (!this.kycSignalForm().valid()) {
      return;
    }
    const { fullName, documentOverlay } = this.kycSignalModel();
    this.eventState.set({ kind: 'signalSubmitted', fullName, overlay: documentOverlay });
  }

  protected onReactiveKycSubmit(): void {
    this.kycReactiveForm.markAllAsTouched();
    if (this.kycReactiveForm.invalid) {
      return;
    }
    const { fullName, documentOverlay } = this.kycReactiveForm.getRawValue();
    this.eventState.set({ kind: 'reactiveSubmitted', fullName, overlay: documentOverlay });
  }

  protected onCameraError(err: RssCameraError): void {
    this.eventState.set({ kind: 'error', code: err.code, message: err.message });
  }

  protected onCameraStopped(): void {
    this.stopSimulationLoop();
    this.eventState.set({ kind: 'stopped' });
  }

  protected openFullscreen(): void {
    const keepSimulated = this.simulatedActive();
    this.stopSimulationLoop();
    this.cameraRef()?.stopCamera();
    this.fullscreenSimulated.set(keepSimulated);
    this.fullscreenOpen.set(true);
    this.eventState.set({ kind: 'fullscreenOpen' });

    if (keepSimulated) {
      setTimeout(() => {
        if (this.fullscreenOpen()) {
          this.startSimulatedCamera();
        }
      }, 0);
    }
  }

  protected closeFullscreen(): void {
    this.stopSimulationLoop();
    this.fullscreenSimulated.set(false);
    this.fullscreenOpen.set(false);
    this.eventState.set({ kind: 'fullscreenClosed' });
  }

  protected toggleSimulatedCamera(): void {
    if (this.simulatedActive()) {
      this.stopSimulationLoop();
      const target = this.fullscreenOpen() ? this.fullscreenCameraRef() : this.cameraRef();
      target?.stopCamera();
      void target?.startCamera();
      this.eventState.set({ kind: 'backToReal' });
      return;
    }

    this.startSimulatedCamera();
  }

  protected startSimulatedCamera(): void {
    if (!this.isBrowser) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx || typeof canvas.captureStream !== 'function') {
      this.eventState.set({ kind: 'noCaptureStream' });
      return;
    }

    this.stopSimulationLoop();
    let frame = 0;
    const drawFrame = (): void => {
      frame += 1;
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#0b1120');
      grad.addColorStop(0.5, '#0f294a');
      grad.addColorStop(1, '#064e3b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const angle = (frame * 0.05) % (Math.PI * 2);
      const orbX = canvas.width / 2 + Math.cos(angle) * 180;
      const orbY = canvas.height / 2 + Math.sin(angle) * 70;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.72)';
      ctx.fill();

      ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(210, 145, 540, 310);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.i18n.t().camera.simulatedCanvasTitle, canvas.width / 2, 270);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 22px monospace';
      const locale = this.i18n.isPt() ? 'pt-BR' : 'en-US';
      ctx.fillText(
        `${new Date().toLocaleTimeString(locale)}  ·  Frame #${frame}`,
        canvas.width / 2,
        320,
      );
    };

    drawFrame();
    this.simulationTimerId = setInterval(drawFrame, 100);
    const stream = canvas.captureStream(20);
    const target = this.fullscreenOpen() ? this.fullscreenCameraRef() : this.cameraRef();
    target?.startWithStream(stream);
    this.simulatedActive.set(true);
    this.eventState.set({ kind: 'simulatedActive' });
  }

  protected downloadActiveCapture(): void {
    if (!this.isBrowser) {
      return;
    }
    const active = this.captures().at(this.selectedCaptureIndex());
    if (!active) {
      return;
    }

    const ext = active.mimeType.split('/')[1] || 'jpg';
    const filename = `rss-camera-${active.timestamp}.${ext}`;
    const link = document.createElement('a');
    link.href = active.dataUrl;
    link.download = filename;
    link.click();
    this.eventState.set({ kind: 'downloadStarted', filename });
  }

  protected applySampleCustomOverlay(): void {
    const sampleSvg = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380">',
      '<rect x="70" y="40" width="460" height="300" rx="22" fill="none" stroke="#10b981" stroke-width="5" stroke-dasharray="14 10"/>',
      '<rect x="105" y="95" width="130" height="165" rx="12" fill="none" stroke="#38bdf8" stroke-width="4"/>',
      '<line x1="265" y1="125" x2="485" y2="125" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>',
      '<line x1="265" y1="170" x2="445" y2="170" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>',
      '<line x1="265" y1="215" x2="405" y2="215" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>',
      '</svg>',
    ].join('');
    this.customOverlayUrl.set(`data:image/svg+xml;utf8,${encodeURIComponent(sampleSvg)}`);
    this.customOverlayHint.set(this.i18n.t().camera.sampleHintText);
    this.eventState.set({ kind: 'sampleApplied' });
  }

  protected clearCustomOverlay(): void {
    this.customOverlayUrl.set('');
    this.customOverlayHint.set('');
    this.eventState.set({ kind: 'customCleared' });
  }

  protected clearCaptures(): void {
    this.captures.set([]);
    this.selectedCaptureIndex.set(0);
    this.eventState.set({ kind: 'galleryCleared' });
  }

  private stopSimulationLoop(): void {
    if (this.simulationTimerId !== null) {
      clearInterval(this.simulationTimerId);
      this.simulationTimerId = null;
    }
    this.simulatedActive.set(false);
  }
}
