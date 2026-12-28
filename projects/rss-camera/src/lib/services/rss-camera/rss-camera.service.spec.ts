import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RssCameraService } from './rss-camera.service';

function createMockStream(options?: {
  deviceId?: string;
  torch?: boolean;
  withoutTrack?: boolean;
  withoutCapabilities?: boolean;
  applyConstraintsFail?: boolean;
}): { stream: MediaStream; stopSpy: ReturnType<typeof vi.fn>; applySpy: ReturnType<typeof vi.fn> } {
  const stopSpy = vi.fn();
  const applySpy = options?.applyConstraintsFail
    ? vi.fn().mockRejectedValue(new Error('torch failed'))
    : vi.fn().mockResolvedValue(undefined);

  const track = {
    stop: stopSpy,
    getSettings: () => ({ deviceId: options?.deviceId }),
    getCapabilities: options?.withoutCapabilities ? undefined : () => ({ torch: options?.torch ?? false }),
    applyConstraints: applySpy,
  } as unknown as MediaStreamTrack;

  const stream = {
    getTracks: () => (options?.withoutTrack ? [] : [track]),
    getVideoTracks: () => (options?.withoutTrack ? [] : [track]),
  } as unknown as MediaStream;

  return { stream, stopSpy, applySpy };
}

describe('RssCameraService', () => {
  const originalMediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    if (originalMediaDevices) {
      Object.defineProperty(navigator, 'mediaDevices', originalMediaDevices);
    } else {
      Reflect.deleteProperty(navigator, 'mediaDevices');
    }
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('should start camera, enumerate devices, switch cameras, toggle torch, watch orientation, and stop cleanly', async () => {
    const orientationCallbacks: ((event: MediaQueryListEvent) => void)[] = [];
    const removeListenerSpy = vi.fn();
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
        orientationCallbacks.push(cb);
      },
      removeEventListener: removeListenerSpy,
    });

    const first = createMockStream({ deviceId: 'cam-1', torch: true });
    const second = createMockStream({ deviceId: 'cam-2', torch: false, withoutCapabilities: true });
    const getUserMediaSpy = vi
      .fn()
      .mockResolvedValueOnce(first.stream)
      .mockResolvedValueOnce(second.stream)
      .mockResolvedValueOnce(first.stream);
    const enumerateSpy = vi.fn().mockResolvedValue([
      { kind: 'videoinput', deviceId: 'cam-1', label: 'Back Camera' },
      { kind: 'videoinput', deviceId: 'cam-2', label: '' },
      { kind: 'audioinput', deviceId: 'mic-1', label: 'Mic' },
    ]);

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: getUserMediaSpy, enumerateDevices: enumerateSpy },
    });

    TestBed.configureTestingModule({ providers: [RssCameraService] });
    const service = TestBed.inject(RssCameraService);

    expect(service.orientation()).toBe('portrait');
    orientationCallbacks.forEach((cb) => {
      cb({ matches: false } as MediaQueryListEvent);
    });
    expect(service.orientation()).toBe('landscape');
    orientationCallbacks.forEach((cb) => {
      cb({ matches: true } as MediaQueryListEvent);
    });
    expect(service.orientation()).toBe('portrait');

    // Idle toggleTorch returns false before stream starts
    expect(await service.toggleTorch()).toBe(false);

    // Start & check torch
    const active = await service.start({ facingMode: 'environment' });
    expect(active).toBe(first.stream);
    expect(service.isActive()).toBe(true);
    expect(service.hasMultipleCameras()).toBe(true);
    expect(service.devices()[1].label).toBe('Câmera 2');
    expect(service.torchSupported()).toBe(true);

    expect(await service.toggleTorch()).toBe(true);
    expect(service.torchEnabled()).toBe(true);
    expect(await service.toggleTorch()).toBe(false);

    // Switch camera cycles to cam-2
    await service.switchCamera();
    expect(first.stopSpy).toHaveBeenCalled();
    expect(service.activeDeviceId()).toBe('cam-2');
    expect(service.facingMode()).toBe('user');
    expect(service.torchSupported()).toBe(false);
    expect(await service.toggleTorch()).toBe(false);

    // Select specific device directly
    await service.selectDevice('cam-1');
    expect(service.activeDeviceId()).toBe('cam-1');

    // Attach external stream (including trackless and failing torch)
    const noTrack = createMockStream({ withoutTrack: true });
    service.attachExternalStream(noTrack.stream);
    expect(service.activeDeviceId()).toBeNull();
    expect(await service.toggleTorch()).toBe(false);

    const torchFail = createMockStream({ deviceId: 'cam-3', torch: true, applyConstraintsFail: true });
    service.attachExternalStream(torchFail.stream);
    expect(await service.toggleTorch()).toBe(false);

    // Destroy cleans up tracks and orientation listener
    TestBed.resetTestingModule();
    expect(torchFail.stopSpy).toHaveBeenCalled();
    expect(removeListenerSpy).toHaveBeenCalled();
  });

  it('should handle OverconstrainedError retry, permission/not-found/unknown errors, and single-camera switch', async () => {
    const overErr = { name: 'OverconstrainedError' };
    const fallback = createMockStream({ deviceId: 'fallback-cam' });
    const getUserMediaSpy = vi
      .fn()
      .mockRejectedValueOnce(overErr)
      .mockResolvedValueOnce(fallback.stream)
      .mockRejectedValueOnce({ name: 'NotAllowedError' })
      .mockRejectedValueOnce({ name: 'NotFoundError' })
      .mockRejectedValueOnce(overErr)
      .mockRejectedValueOnce(overErr)
      .mockRejectedValueOnce(new Error('unexpected'))
      .mockRejectedValueOnce('raw-string-error');

    const enumerateSpy = vi.fn().mockRejectedValue(new Error('enumerate blocked'));

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: getUserMediaSpy, enumerateDevices: enumerateSpy },
    });

    TestBed.configureTestingModule({ providers: [RssCameraService] });
    const service = TestBed.inject(RssCameraService);

    // OverconstrainedError triggers relaxed fallback and succeeds
    const recovered = await service.start({ facingMode: 'environment' });
    expect(recovered).toBe(fallback.stream);
    expect(service.devices()).toEqual([]);

    // Switch with single/empty device list toggles facingMode directly (hits NotAllowedError)
    const denied = await service.switchCamera();
    expect(denied).toBeNull();
    expect(service.status()).toBe('denied');
    expect(service.error()?.code).toBe('permission-denied');

    // NotFoundError -> unavailable
    await service.start({ facingMode: 'user' });
    expect(service.status()).toBe('unavailable');
    expect(service.error()?.code).toBe('not-found');

    // Double OverconstrainedError -> error
    await service.start();
    expect(service.status()).toBe('error');
    expect(service.error()?.code).toBe('overconstrained');

    // Unknown Error object and non-object string
    await service.start();
    expect(service.error()?.code).toBe('unknown');
    await service.start();
    expect(service.error()?.code).toBe('unknown');
  });

  it('should stay SSR-safe on server platform and when mediaDevices is missing', async () => {
    TestBed.configureTestingModule({
      providers: [RssCameraService, { provide: PLATFORM_ID, useValue: 'server' }],
    });
    const serverService = TestBed.inject(RssCameraService);
    expect(await serverService.enumerateVideoDevices()).toEqual([]);
    expect(await serverService.start()).toBeNull();
    expect(serverService.status()).toBe('unavailable');
    expect(serverService.error()?.code).toBe('unsupported');
  });
});
