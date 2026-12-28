import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import {
  RSS_CAMERA_DEFAULTS,
  RssCameraCapture,
  RssCameraCaptureOptions,
  RssCameraImageFormat,
} from '../../models/camera.models';

export interface RssComputedCrop {
  readonly sx: number;
  readonly sy: number;
  readonly sw: number;
  readonly sh: number;
  readonly targetWidth: number;
  readonly targetHeight: number;
}

@Injectable({ providedIn: 'root' })
export class RssImageProcessorService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  public async captureFromVideo(
    video: HTMLVideoElement,
    options: RssCameraCaptureOptions = {},
  ): Promise<RssCameraCapture> {
    if (!this.isBrowser) {
      throw new Error('Camera capture is only available in browser environments.');
    }

    const sourceWidth = video.videoWidth || video.clientWidth || RSS_CAMERA_DEFAULTS.minWidth;
    const sourceHeight = video.videoHeight || video.clientHeight || RSS_CAMERA_DEFAULTS.minHeight;
    return this.renderToCapture(video, sourceWidth, sourceHeight, options);
  }

  public async captureFromCanvas(
    sourceCanvas: HTMLCanvasElement,
    options: RssCameraCaptureOptions = {},
  ): Promise<RssCameraCapture> {
    if (!this.isBrowser) {
      throw new Error('Camera capture is only available in browser environments.');
    }

    const sourceWidth = sourceCanvas.width || RSS_CAMERA_DEFAULTS.minWidth;
    const sourceHeight = sourceCanvas.height || RSS_CAMERA_DEFAULTS.minHeight;
    return this.renderToCapture(sourceCanvas, sourceWidth, sourceHeight, options);
  }

  public computeDimensions(
    sourceWidth: number,
    sourceHeight: number,
    maxWidth: number,
    maxHeight: number,
    targetAspectRatio: number | null,
  ): RssComputedCrop {
    const safeSourceW = Math.max(1, sourceWidth);
    const safeSourceH = Math.max(1, sourceHeight);

    let sw = safeSourceW;
    let sh = safeSourceH;

    if (targetAspectRatio !== null && targetAspectRatio > 0) {
      const sourceRatio = safeSourceW / safeSourceH;
      if (sourceRatio > targetAspectRatio) {
        sw = safeSourceH * targetAspectRatio;
      } else if (sourceRatio < targetAspectRatio) {
        sh = safeSourceW / targetAspectRatio;
      }
    }

    const sx = (safeSourceW - sw) / 2;
    const sy = (safeSourceH - sh) / 2;

    const scale = Math.min(1, maxWidth / sw, maxHeight / sh);
    const targetWidth = Math.max(1, Math.round(sw * scale));
    const targetHeight = Math.max(1, Math.round(sh * scale));

    return { sx, sy, sw, sh, targetWidth, targetHeight };
  }

  private async renderToCapture(
    source: CanvasImageSource,
    sourceWidth: number,
    sourceHeight: number,
    options: RssCameraCaptureOptions,
  ): Promise<RssCameraCapture> {
    const format: RssCameraImageFormat = options.format ?? RSS_CAMERA_DEFAULTS.format;
    const quality = this.clampQuality(options.quality ?? RSS_CAMERA_DEFAULTS.quality);
    const maxWidth = options.maxWidth ?? RSS_CAMERA_DEFAULTS.maxWidth;
    const maxHeight = options.maxHeight ?? RSS_CAMERA_DEFAULTS.maxHeight;
    const targetAspectRatio = options.targetAspectRatio ?? null;
    const mirror = options.mirror ?? false;

    const dims = this.computeDimensions(
      sourceWidth,
      sourceHeight,
      maxWidth,
      maxHeight,
      targetAspectRatio,
    );

    const canvas = document.createElement('canvas');
    canvas.width = dims.targetWidth;
    canvas.height = dims.targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context for camera capture.');
    }

    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, dims.targetWidth, dims.targetHeight);
    }

    if (mirror) {
      ctx.save();
      ctx.translate(dims.targetWidth, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(
        source,
        dims.sx,
        dims.sy,
        dims.sw,
        dims.sh,
        0,
        0,
        dims.targetWidth,
        dims.targetHeight,
      );
      ctx.restore();
    } else {
      ctx.drawImage(
        source,
        dims.sx,
        dims.sy,
        dims.sw,
        dims.sh,
        0,
        0,
        dims.targetWidth,
        dims.targetHeight,
      );
    }

    const dataUrl = canvas.toDataURL(format, quality);
    const blob = await this.canvasToBlob(canvas, format, quality);

    return {
      dataUrl,
      blob,
      width: dims.targetWidth,
      height: dims.targetHeight,
      mimeType: format,
      timestamp: Date.now(),
    };
  }

  private clampQuality(value: number): number {
    if (!Number.isFinite(value)) {
      return RSS_CAMERA_DEFAULTS.quality;
    }
    return Math.min(1, Math.max(0.1, value));
  }

  private canvasToBlob(
    canvas: HTMLCanvasElement,
    format: RssCameraImageFormat,
    quality: number,
  ): Promise<Blob | null> {
    if (typeof canvas.toBlob !== 'function') {
      return Promise.resolve(null);
    }

    return new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (blob) => {
          resolve(blob);
        },
        format,
        quality,
      );
    });
  }
}
