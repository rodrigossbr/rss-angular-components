import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { RssImageProcessorService } from './rss-image-processor.service';

describe('RssImageProcessorService', () => {
  it('should compute centered crop & resize dimensions for landscape, portrait, and null aspect ratios', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(RssImageProcessorService);

    // Wide source cropped to 1:1 and scaled down to maxWidth 500
    const wideCrop = service.computeDimensions(1600, 900, 500, 500, 1);
    expect(wideCrop.sw).toBe(900);
    expect(wideCrop.sh).toBe(900);
    expect(wideCrop.sx).toBe(350);
    expect(wideCrop.sy).toBe(0);
    expect(wideCrop.targetWidth).toBe(500);
    expect(wideCrop.targetHeight).toBe(500);

    // Tall source cropped to 16:9
    const tallCrop = service.computeDimensions(800, 1200, 1280, 1280, 16 / 9);
    expect(tallCrop.sw).toBe(800);
    expect(tallCrop.sh).toBeCloseTo(450, 1);
    expect(tallCrop.sy).toBeCloseTo(375, 1);

    // Exact ratio / no crop without upscaling
    const exact = service.computeDimensions(400, 400, 1280, 1280, 1);
    expect(exact.targetWidth).toBe(400);
    expect(exact.targetHeight).toBe(400);

    // Null aspect ratio keeps source dimensions
    const noCrop = service.computeDimensions(640, 480, 1280, 1280, null);
    expect(noCrop).toEqual({
      sx: 0,
      sy: 0,
      sw: 640,
      sh: 480,
      targetWidth: 640,
      targetHeight: 480,
    });
  });

  it('should capture from video and canvas with mirror, formats, quality clamping, and blob fallback', async () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(RssImageProcessorService);

    const mockCtx = {
      fillStyle: '',
      fillRect: vi.fn(),
      save: vi.fn(),
      translate: vi.fn(),
      scale: vi.fn(),
      drawImage: vi.fn(),
      restore: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    const fakeBlob = new Blob(['img'], { type: 'image/jpeg' });
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => mockCtx),
      toDataURL: vi.fn((mime: string) => `data:${mime};base64,AAA`),
      toBlob: vi.fn((cb: BlobCallback) => {
        cb(fakeBlob);
      }),
    } as unknown as HTMLCanvasElement;

    const createSpy = vi.spyOn(document, 'createElement').mockReturnValue(mockCanvas);

    const videoEl = { videoWidth: 1280, videoHeight: 720, clientWidth: 640, clientHeight: 480 } as HTMLVideoElement;
    const jpegShot = await service.captureFromVideo(videoEl, {
      format: 'image/jpeg',
      quality: Number.NaN,
      mirror: true,
    });
    expect(jpegShot.dataUrl).toBe('data:image/jpeg;base64,AAA');
    expect(jpegShot.blob).toBe(fakeBlob);
    expect(mockCtx.fillRect).toHaveBeenCalled();
    expect(mockCtx.scale).toHaveBeenCalledWith(-1, 1);

    // PNG without mirror and without toBlob support
    const canvasNoBlob = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => mockCtx),
      toDataURL: vi.fn((mime: string) => `data:${mime};base64,AAA`),
      toBlob: undefined,
    } as unknown as HTMLCanvasElement;
    createSpy.mockReturnValueOnce(canvasNoBlob);
    const sourceCanvas = { width: 0, height: 0 } as HTMLCanvasElement;
    const pngShot = await service.captureFromCanvas(sourceCanvas, {
      format: 'image/png',
      quality: 5,
      mirror: false,
    });
    expect(pngShot.mimeType).toBe('image/png');
    expect(pngShot.blob).toBeNull();

    // Missing 2D context throws descriptive error
    createSpy.mockReturnValueOnce({
      width: 0,
      height: 0,
      getContext: vi.fn(() => null),
    } as unknown as HTMLCanvasElement);
    await expect(
      service.captureFromVideo({ videoWidth: 0, videoHeight: 0, clientWidth: 0, clientHeight: 0 } as HTMLVideoElement),
    ).rejects.toThrow('2D canvas context');

    createSpy.mockRestore();
  });

  it('should reject capture in SSR server platform', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const service = TestBed.inject(RssImageProcessorService);

    await expect(service.captureFromVideo({} as HTMLVideoElement)).rejects.toThrow('browser');
    await expect(service.captureFromCanvas({} as HTMLCanvasElement)).rejects.toThrow('browser');
  });
});
