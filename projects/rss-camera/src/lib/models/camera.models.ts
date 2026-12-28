export type RssCameraFacingMode = 'environment' | 'user';

export type RssCameraOverlay = 'none' | 'document' | 'card' | 'selfie' | 'grid';

export type RssCameraOrientation = 'portrait' | 'landscape';

export type RssCameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'error';

export type RssCameraImageFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export type RssCameraErrorCode =
  | 'permission-denied'
  | 'not-found'
  | 'overconstrained'
  | 'unsupported'
  | 'unknown';

export interface RssCameraDeviceInfo {
  readonly deviceId: string;
  readonly label: string;
}

export interface RssCameraError {
  readonly code: RssCameraErrorCode;
  readonly message: string;
  readonly cause?: unknown;
}

export interface RssCameraStartOptions {
  readonly facingMode?: RssCameraFacingMode;
  readonly deviceId?: string | null;
  readonly idealWidth?: number;
  readonly idealHeight?: number;
  readonly minWidth?: number;
  readonly minHeight?: number;
}

export interface RssCameraCaptureOptions {
  readonly format?: RssCameraImageFormat;
  readonly quality?: number;
  readonly maxWidth?: number;
  readonly maxHeight?: number;
  readonly targetAspectRatio?: number | null;
  readonly mirror?: boolean;
}

export interface RssCameraCapture {
  readonly dataUrl: string;
  readonly blob: Blob | null;
  readonly width: number;
  readonly height: number;
  readonly mimeType: RssCameraImageFormat;
  readonly timestamp: number;
}

export const RSS_CAMERA_DEFAULTS = {
  idealWidth: 1280,
  idealHeight: 720,
  minWidth: 640,
  minHeight: 480,
  maxWidth: 1280,
  maxHeight: 1280,
  quality: 0.88,
  format: 'image/jpeg' as RssCameraImageFormat,
} as const;
