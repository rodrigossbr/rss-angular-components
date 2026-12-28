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
import { FormsModule } from '@angular/forms';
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

@Component({
  selector: 'app-camera-page',
  imports: [
    NgOptimizedImage,
    FormsModule,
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
  protected readonly lastEvent = signal<string>(
    'Ative sua webcam ou use o Modo Câmera Simulada para testar sem hardware',
  );

  protected readonly overlaySpecs = RSS_CAMERA_OVERLAY_SPECS;

  protected readonly overlayGroups: readonly {
    readonly label: string;
    readonly items: readonly { readonly value: RssCameraOverlay; readonly label: string }[];
  }[] = [
    {
      label: 'Documentos & KYC',
      items: [
        { value: 'document', label: 'Documento / Comprovante (document)' },
        { value: 'cnh', label: 'CNH / RG com Foto (cnh)' },
        { value: 'card', label: 'Cartão / Crachá (card)' },
        { value: 'passport', label: 'Passaporte Aberto (passport)' },
        { value: 'selfie', label: 'Selfie / Biometria Facial (selfie)' },
        { value: 'selfie-document', label: 'Selfie + Documento KYC (selfie-document)' },
      ],
    },
    {
      label: 'Dispositivos & Eletrônicos',
      items: [
        { value: 'smartphone', label: 'Smartphone (smartphone)' },
        { value: 'tablet', label: 'Tablet (tablet)' },
        { value: 'notebook', label: 'Notebook / Laptop (notebook)' },
      ],
    },
    {
      label: 'Utilitários',
      items: [
        { value: 'qrcode', label: 'QR Code / Código de Barras (qrcode)' },
        { value: 'grid', label: 'Grade 3×3 / Terços (grid)' },
        { value: 'none', label: 'Sem Moldura (none)' },
      ],
    },
  ];

  protected readonly facingModes: readonly RssCameraFacingMode[] = ['environment', 'user'];
  protected readonly countdownOptions: readonly number[] = [0, 3, 5];
  protected readonly formats: readonly RssCameraImageFormat[] = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  protected readonly capturedGallery = computed<readonly RssImageItem[]>(() =>
    this.captures().map((shot, idx) => ({
      src: shot.dataUrl,
      title: `Captura #${idx + 1} (${shot.width}×${shot.height} · ${shot.mimeType})`,
      alt: `Foto capturada ${idx + 1}`,
    })),
  );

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
    console.log('Foto pronta:', shot.width, shot.height, shot.blob);
  }
}`;

  protected readonly customOverlaySnippet = `<!-- 1) Moldura cadastrável (PNG/SVG vindo do backend, CDN ou assets) -->
<rss-camera
  [overlayUrl]="documentoSelecionado.molduraUrl"
  [overlayHint]="documentoSelecionado.instrucao"
  (captured)="onCaptured($event)"
/>

<!-- 2) Moldura 100% customizada via projeção de conteúdo (ng-content) -->
<rss-camera overlay="none" (captured)="onCaptured($event)">
  <div class="minha-moldura-customizada">
    <span>Alinhe o código de barras aqui</span>
  </div>
</rss-camera>`;

  protected readonly serviceSnippet = `import { Component, inject } from '@angular/core';
import { RssCameraService } from '@rssbr/camera';

@Component({
  selector: 'app-headless-camera',
  providers: [RssCameraService],
  template: \`
    <button (click)="camera.start({ facingMode: 'user' })">Iniciar</button>
    <button (click)="camera.switchCamera()">Alternar</button>
    <p>Status: {{ camera.status() }} · Orientação: {{ camera.orientation() }}</p>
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
    this.lastEvent.set('Obturador disparado');
  }

  protected onCaptured(capture: RssCameraCapture): void {
    this.captures.update((list) => [capture, ...list]);
    this.selectedCaptureIndex.set(0);
    this.lastEvent.set(
      `Foto confirmada: ${capture.width}×${capture.height} (${capture.mimeType})`,
    );
    if (this.fullscreenOpen()) {
      this.closeFullscreen();
    }
  }

  protected onCameraError(err: RssCameraError): void {
    this.lastEvent.set(`Aviso de câmera [${err.code}]: ${err.message}`);
  }

  protected onCameraStopped(): void {
    this.stopSimulationLoop();
    this.lastEvent.set('Câmera desligada');
  }

  protected openFullscreen(): void {
    const keepSimulated = this.simulatedActive();
    this.stopSimulationLoop();
    this.cameraRef()?.stopCamera();
    this.fullscreenSimulated.set(keepSimulated);
    this.fullscreenOpen.set(true);
    this.lastEvent.set('Câmera aberta em modo Tela Cheia');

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
    this.lastEvent.set('Câmera em Tela Cheia fechada');
  }

  protected toggleSimulatedCamera(): void {
    if (this.simulatedActive()) {
      this.stopSimulationLoop();
      const target = this.fullscreenOpen() ? this.fullscreenCameraRef() : this.cameraRef();
      target?.stopCamera();
      void target?.startCamera();
      this.lastEvent.set('Voltando para câmera real');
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
      this.lastEvent.set('Canvas captureStream não suportado neste navegador');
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

      // Animated subtle orbital ring
      const angle = (frame * 0.05) % (Math.PI * 2);
      const orbX = canvas.width / 2 + Math.cos(angle) * 180;
      const orbY = canvas.height / 2 + Math.sin(angle) * 70;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.72)';
      ctx.fill();

      // Mock card silhouette for alignment testing
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(210, 145, 540, 310);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('@rssbr/camera — Feed Simulado ao Vivo', canvas.width / 2, 270);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 22px monospace';
      ctx.fillText(
        `${new Date().toLocaleTimeString('pt-BR')}  ·  Frame #${frame}`,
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
    this.lastEvent.set('Câmera Simulada ativa (Canvas Stream 20 FPS)');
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
    const link = document.createElement('a');
    link.href = active.dataUrl;
    link.download = `rss-camera-${active.timestamp}.${ext}`;
    link.click();
    this.lastEvent.set(`Download iniciado: rss-camera-${active.timestamp}.${ext}`);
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
    this.customOverlayHint.set('Exemplo de moldura cadastrável (Crachá / CNH)');
    this.lastEvent.set('Moldura customizada (overlayUrl) aplicada');
  }

  protected clearCustomOverlay(): void {
    this.customOverlayUrl.set('');
    this.customOverlayHint.set('');
    this.lastEvent.set('Moldura customizada removida (voltando para preset)');
  }

  protected clearCaptures(): void {
    this.captures.set([]);
    this.selectedCaptureIndex.set(0);
    this.lastEvent.set('Galeria de capturas limpa');
  }

  private stopSimulationLoop(): void {
    if (this.simulationTimerId !== null) {
      clearInterval(this.simulationTimerId);
      this.simulationTimerId = null;
    }
    this.simulatedActive.set(false);
  }
}
