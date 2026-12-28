import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RssCameraCapture } from '../../models/camera.models';
import { RssImageProcessorService } from '../../services/rss-image-processor/rss-image-processor.service';
import { RssCameraComponent } from './rss-camera.component';

const MOCK_CAPTURE: RssCameraCapture = {
  dataUrl: 'data:image/jpeg;base64,MOCK',
  blob: new Blob(['mock'], { type: 'image/jpeg' }),
  width: 640,
  height: 480,
  mimeType: 'image/jpeg',
  timestamp: 1700000000000,
};

function createFakeStream(torch = true): MediaStream {
  const track = {
    stop: vi.fn(),
    getSettings: () => ({ deviceId: 'dev-1' }),
    getCapabilities: () => ({ torch }),
    applyConstraints: vi.fn().mockResolvedValue(undefined),
  } as unknown as MediaStreamTrack;
  return {
    getTracks: () => [track],
    getVideoTracks: () => [track],
  } as unknown as MediaStream;
}

describe('RssCameraComponent', () => {
  const originalMediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');

  afterEach(() => {
    vi.useRealTimers();
    if (originalMediaDevices) {
      Object.defineProperty(navigator, 'mediaDevices', originalMediaDevices);
    } else {
      Reflect.deleteProperty(navigator, 'mediaDevices');
    }
    vi.restoreAllMocks();
  });

  it('should drive camera lifecycle, countdown capture, preview confirm/retake, torch, switch, and keyboard shortcuts', async () => {
    vi.useFakeTimers();

    const stream = createFakeStream(true);
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue(stream),
        enumerateDevices: vi.fn().mockResolvedValue([
          { kind: 'videoinput', deviceId: 'dev-1', label: 'Front' },
          { kind: 'videoinput', deviceId: 'dev-2', label: 'Back' },
        ]),
      },
    });

    const processorMock = {
      captureFromVideo: vi.fn().mockResolvedValue(MOCK_CAPTURE),
    };

    TestBed.configureTestingModule({
      imports: [RssCameraComponent],
      providers: [{ provide: RssImageProcessorService, useValue: processorMock }],
    });

    const fixture = TestBed.createComponent(RssCameraComponent);
    const cmp = fixture.componentInstance;

    const capturedSpy = vi.fn();
    const shutterSpy = vi.fn();
    const stoppedSpy = vi.fn();
    const closedSpy = vi.fn();
    cmp.captured.subscribe(capturedSpy);
    cmp.shutter.subscribe(shutterSpy);
    cmp.stopped.subscribe(stoppedSpy);
    cmp.closed.subscribe(closedSpy);

    // Mock HTMLVideoElement.play
    const videoEl = (fixture.nativeElement as HTMLElement).querySelector('video');
    if (videoEl) {
      videoEl.play = vi.fn().mockRejectedValue(new Error('autoplay'));
    }

    // Idle state: trigger/execute/confirm are no-ops
    fixture.detectChanges();
    cmp.triggerCapture();
    expect(await cmp.executeCapture()).toBeNull();
    cmp.confirmCapture();
    expect(capturedSpy).not.toHaveBeenCalled();

    // Start via startWithStream (external/simulated) and exercise torch + switch + facingMode sync
    const el = fixture.nativeElement as HTMLElement;
    cmp.startWithStream(stream);
    fixture.detectChanges();
    expect(cmp.cameraService.isActive()).toBe(true);

    el.querySelector<HTMLButtonElement>('[aria-label="Alternar lanterna"]')?.click();
    await vi.advanceTimersByTimeAsync(0);
    expect(cmp.cameraService.torchEnabled()).toBe(true);

    el.querySelector<HTMLButtonElement>('[aria-label="Alternar câmera frontal e traseira"]')?.click();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(cmp.facingMode()).toBe('user');
    expect(cmp.cameraService.facingMode()).toBe('user');

    // External facingMode change updates mirror state without killing external stream
    fixture.componentRef.setInput('facingMode', 'environment');
    fixture.detectChanges();
    expect(cmp.cameraService.facingMode()).toBe('environment');

    // Countdown capture (2 seconds) via shutter DOM button with confirmation flow
    fixture.componentRef.setInput('countdownSeconds', 2);
    fixture.componentRef.setInput('requireConfirmation', true);
    fixture.detectChanges();

    el.querySelector<HTMLButtonElement>('[aria-label="Tirar foto"]')?.click();
    expect(cmp.countdownRemaining()).toBe(2);
    // Double trigger while counting down is ignored
    cmp.triggerCapture();

    await vi.advanceTimersByTimeAsync(1000);
    expect(cmp.countdownRemaining()).toBe(1);
    await vi.advanceTimersByTimeAsync(1000);
    fixture.detectChanges();

    expect(shutterSpy).toHaveBeenCalledTimes(1);
    expect(cmp.previewCapture()).toEqual(MOCK_CAPTURE);
    await vi.advanceTimersByTimeAsync(200);

    // Retake via DOM button clears preview, then capture again and confirm via DOM button
    el.querySelector<HTMLButtonElement>('[aria-label="Descartar e tirar outra foto"]')?.click();
    fixture.detectChanges();
    expect(cmp.previewCapture()).toBeNull();

    fixture.componentRef.setInput('countdownSeconds', 0);
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('[aria-label="Tirar foto"]')?.click();
    await Promise.resolve();
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('[aria-label="Confirmar foto capturada"]')?.click();
    fixture.detectChanges();
    expect(capturedSpy).toHaveBeenCalledWith(MOCK_CAPTURE);

    // Immediate capture (requireConfirmation = false) via fullscreen keyboard shortcut
    fixture.componentRef.setInput('requireConfirmation', false);
    fixture.componentRef.setInput('fullscreen', true);
    fixture.detectChanges();

    // Pressing Space/Enter while focused on a button must NOT hijack the button for capture
    const closeBtn = el.querySelector<HTMLButtonElement>('[aria-label="Fechar câmera"]');
    closeBtn?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await Promise.resolve();
    expect(capturedSpy).toHaveBeenCalledTimes(1);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }));
    await Promise.resolve();
    expect(capturedSpy).toHaveBeenCalledTimes(2);

    // Stop camera via DOM button emits stopped, restart real camera, test real switch & facingMode sync
    el.querySelector<HTMLButtonElement>('[aria-label="Desligar câmera"]')?.click();
    fixture.detectChanges();
    expect(cmp.cameraService.isActive()).toBe(false);
    expect(stoppedSpy).toHaveBeenCalledTimes(1);

    el.querySelector<HTMLButtonElement>('.rss-cam-btn-primary')?.click();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(cmp.cameraService.isActive()).toBe(true);

    // Real camera switch & reactive facingMode model change
    await cmp.switchCamera();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    fixture.componentRef.setInput('facingMode', 'environment');
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(0);

    closeBtn?.click();
    expect(closedSpy).toHaveBeenCalledTimes(1);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closedSpy).toHaveBeenCalledTimes(2);
    expect(cmp.cameraService.isActive()).toBe(false);
  });

  it('should autoStart and emit cameraError when device permission is denied', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue({ name: 'NotAllowedError' }),
        enumerateDevices: vi.fn().mockResolvedValue([]),
      },
    });

    TestBed.configureTestingModule({ imports: [RssCameraComponent] });
    const fixture = TestBed.createComponent(RssCameraComponent);
    const cmp = fixture.componentInstance;
    const errorSpy = vi.fn();
    cmp.cameraError.subscribe(errorSpy);

    fixture.componentRef.setInput('autoStart', true);
    fixture.detectChanges();
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();

    expect(errorSpy).toHaveBeenCalledWith(expect.objectContaining({ code: 'permission-denied' }));
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Tentar novamente');
  });
});
