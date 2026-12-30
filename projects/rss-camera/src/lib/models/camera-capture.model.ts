import { RssCameraImageFormat } from './camera-status.model';

export interface RssCameraCapture {
  readonly dataUrl: string;
  readonly blob: Blob | null;
  readonly width: number;
  readonly height: number;
  readonly mimeType: RssCameraImageFormat;
  readonly timestamp: number;
}
