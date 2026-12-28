import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import {
  RSS_CAMERA_DEFAULTS,
  RssCameraDeviceInfo,
  RssCameraError,
  RssCameraFacingMode,
  RssCameraOrientation,
  RssCameraStartOptions,
  RssCameraStatus,
} from '../../models/camera.models';

interface ExtendedTrackCapabilities extends MediaTrackCapabilities {
  torch?: boolean;
}

interface ExtendedConstraintSet extends MediaTrackConstraintSet {
  torch?: boolean;
}

@Injectable()
export class RssCameraService {
  public readonly status = signal<RssCameraStatus>('idle');
  public readonly facingMode = signal<RssCameraFacingMode>('environment');
  public readonly devices = signal<readonly RssCameraDeviceInfo[]>([]);
  public readonly activeDeviceId = signal<string | null>(null);
  public readonly orientation = signal<RssCameraOrientation>('portrait');
  public readonly torchSupported = signal<boolean>(false);
  public readonly torchEnabled = signal<boolean>(false);
  public readonly error = signal<RssCameraError | null>(null);
  public readonly stream = signal<MediaStream | null>(null);

  public readonly hasMultipleCameras = computed(() => this.devices().length > 1);
  public readonly isActive = computed(() => this.status() === 'active');

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private orientationQuery: MediaQueryList | null = null;
  private orientationListener: ((event: MediaQueryListEvent) => void) | null = null;

  public constructor() {
    this.initOrientationWatcher();
    this.destroyRef.onDestroy(() => {
      this.stop();
      this.cleanupOrientationWatcher();
    });
  }

  public async enumerateVideoDevices(): Promise<readonly RssCameraDeviceInfo[]> {
    const mediaDevices = this.getMediaDevices();
    if (!mediaDevices || typeof mediaDevices.enumerateDevices !== 'function') {
      this.devices.set([]);
      return [];
    }

    try {
      const allDevices = await mediaDevices.enumerateDevices();
      const videoInputs: RssCameraDeviceInfo[] = allDevices
        .filter((device) => device.kind === 'videoinput')
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `Câmera ${index + 1}`,
        }));

      this.devices.set(videoInputs);
      return videoInputs;
    } catch {
      this.devices.set([]);
      return [];
    }
  }

  public async start(options: RssCameraStartOptions = {}): Promise<MediaStream | null> {
    const mediaDevices = this.getMediaDevices();
    if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') {
      this.setFailure({
        code: 'unsupported',
        message: 'A API de câmera (MediaDevices) não está disponível neste ambiente ou navegador.',
      });
      return null;
    }

    const nextFacing = options.facingMode ?? this.facingMode();
    this.facingMode.set(nextFacing);
    this.stop();
    this.error.set(null);
    this.status.set('requesting');

    try {
      const mediaStream = await this.acquireStream(
        { ...options, facingMode: nextFacing },
        true,
      );
      this.applyActiveStream(mediaStream);
      await this.enumerateVideoDevices();
      return mediaStream;
    } catch (caughtError: unknown) {
      const mapped = this.mapMediaError(caughtError);
      this.setFailure(mapped);
      return null;
    }
  }

  public attachExternalStream(mediaStream: MediaStream): void {
    this.stop();
    this.error.set(null);
    this.applyActiveStream(mediaStream);
  }

  public stop(): void {
    const activeStream = this.stream();
    if (activeStream) {
      for (const track of activeStream.getTracks()) {
        track.stop();
      }
    }

    this.stream.set(null);
    this.torchSupported.set(false);
    this.torchEnabled.set(false);
    if (this.status() === 'active' || this.status() === 'requesting') {
      this.status.set('idle');
    }
  }

  public async switchCamera(): Promise<MediaStream | null> {
    const list = this.devices();
    const currentId = this.activeDeviceId();

    if (list.length > 1 && currentId) {
      const currentIdx = list.findIndex((d) => d.deviceId === currentId);
      const nextDevice = list[(currentIdx + 1) % list.length];
      const toggledFacing: RssCameraFacingMode =
        this.facingMode() === 'environment' ? 'user' : 'environment';
      return this.start({ deviceId: nextDevice.deviceId, facingMode: toggledFacing });
    }

    const nextFacing: RssCameraFacingMode =
      this.facingMode() === 'environment' ? 'user' : 'environment';
    return this.start({ facingMode: nextFacing });
  }

  public async selectDevice(deviceId: string): Promise<MediaStream | null> {
    return this.start({ deviceId, facingMode: this.facingMode() });
  }

  public async toggleTorch(): Promise<boolean> {
    const track = this.getActiveVideoTrack();
    if (!track || !this.torchSupported() || typeof track.applyConstraints !== 'function') {
      return false;
    }

    const nextState = !this.torchEnabled();
    try {
      const constraints: MediaTrackConstraints = {
        advanced: [{ torch: nextState } as ExtendedConstraintSet],
      };
      await track.applyConstraints(constraints);
      this.torchEnabled.set(nextState);
      return nextState;
    } catch {
      return this.torchEnabled();
    }
  }

  private async acquireStream(
    options: RssCameraStartOptions,
    enforceMinConstraints: boolean,
  ): Promise<MediaStream> {
    const videoConstraints: MediaTrackConstraints = options.deviceId
      ? {
          deviceId: { exact: options.deviceId },
          width: { ideal: options.idealWidth ?? RSS_CAMERA_DEFAULTS.idealWidth },
          height: { ideal: options.idealHeight ?? RSS_CAMERA_DEFAULTS.idealHeight },
        }
      : {
          facingMode: options.facingMode ?? 'environment',
          width: {
            min: enforceMinConstraints
              ? (options.minWidth ?? RSS_CAMERA_DEFAULTS.minWidth)
              : undefined,
            ideal: options.idealWidth ?? RSS_CAMERA_DEFAULTS.idealWidth,
          },
          height: {
            min: enforceMinConstraints
              ? (options.minHeight ?? RSS_CAMERA_DEFAULTS.minHeight)
              : undefined,
            ideal: options.idealHeight ?? RSS_CAMERA_DEFAULTS.idealHeight,
          },
        };

    try {
      return await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false,
      });
    } catch (caughtError: unknown) {
      if (enforceMinConstraints && this.getErrorName(caughtError) === 'OverconstrainedError') {
        return this.acquireStream({ ...options, deviceId: null }, false);
      }
      throw caughtError;
    }
  }

  private applyActiveStream(mediaStream: MediaStream): void {
    this.stream.set(mediaStream);
    this.status.set('active');

    const tracks = mediaStream.getVideoTracks();
    const track = tracks.length > 0 ? tracks[0] : null;
    if (!track) {
      this.activeDeviceId.set(null);
      this.torchSupported.set(false);
      return;
    }

    const settings = typeof track.getSettings === 'function' ? track.getSettings() : undefined;
    this.activeDeviceId.set(settings?.deviceId ?? null);

    if (typeof track.getCapabilities === 'function') {
      const capabilities = track.getCapabilities() as ExtendedTrackCapabilities;
      this.torchSupported.set(Boolean(capabilities.torch));
    } else {
      this.torchSupported.set(false);
    }
  }

  private getActiveVideoTrack(): MediaStreamTrack | null {
    const activeStream = this.stream();
    if (!activeStream) {
      return null;
    }
    return activeStream.getVideoTracks()[0] ?? null;
  }

  private setFailure(err: RssCameraError): void {
    this.error.set(err);
    if (err.code === 'permission-denied') {
      this.status.set('denied');
    } else if (err.code === 'not-found' || err.code === 'unsupported') {
      this.status.set('unavailable');
    } else {
      this.status.set('error');
    }
  }

  private mapMediaError(caughtError: unknown): RssCameraError {
    const name = this.getErrorName(caughtError);
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return {
        code: 'permission-denied',
        message: 'Permissão de acesso à câmera negada pelo navegador ou usuário.',
        cause: caughtError,
      };
    }

    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return {
        code: 'not-found',
        message: 'Nenhuma câmera disponível foi encontrada neste dispositivo.',
        cause: caughtError,
      };
    }

    if (name === 'OverconstrainedError') {
      return {
        code: 'overconstrained',
        message: 'A resolução ou câmera solicitada não é suportada pelo dispositivo.',
        cause: caughtError,
      };
    }

    return {
      code: 'unknown',
      message: 'Não foi possível inicializar a câmera.',
      cause: caughtError,
    };
  }

  private getErrorName(caughtError: unknown): string {
    if (caughtError && typeof caughtError === 'object' && 'name' in caughtError) {
      const candidate = (caughtError as { name?: unknown }).name;
      return typeof candidate === 'string' ? candidate : '';
    }
    return '';
  }

  private getMediaDevices(): MediaDevices | null {
    if (!this.isBrowser) {
      return null;
    }
    return (navigator as { mediaDevices?: MediaDevices }).mediaDevices ?? null;
  }

  private initOrientationWatcher(): void {
    if (!this.isBrowser || typeof window.matchMedia !== 'function') {
      return;
    }

    const query = window.matchMedia('(orientation: portrait)');
    this.orientationQuery = query;
    this.orientation.set(query.matches ? 'portrait' : 'landscape');

    const listener = (event: MediaQueryListEvent): void => {
      this.orientation.set(event.matches ? 'portrait' : 'landscape');
    };
    this.orientationListener = listener;
    query.addEventListener('change', listener);
  }

  private cleanupOrientationWatcher(): void {
    if (this.orientationQuery && this.orientationListener) {
      this.orientationQuery.removeEventListener('change', this.orientationListener);
      this.orientationQuery = null;
      this.orientationListener = null;
    }
  }
}
