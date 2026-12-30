import { RssCameraFacingMode } from './camera-facing-mode.model';
import { RssCameraImageFormat } from './camera-status.model';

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
