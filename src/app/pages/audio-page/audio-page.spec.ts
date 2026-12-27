import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AudioPlayerService } from 'rss-audio';
import { AudioPage } from './audio-page';

describe('AudioPage', () => {
  let fixture: ComponentFixture<AudioPage>;
  let player: AudioPlayerService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AudioPage],
    }).compileComponents();

    player = TestBed.inject(AudioPlayerService);
    vi.spyOn(player, 'play').mockImplementation(() => undefined);
    vi.spyOn(player, 'playSynth').mockImplementation(() => undefined);

    fixture = TestBed.createComponent(AudioPage);
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should render presets, play sounds, and update volume/mute', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const presetButtons = el.querySelectorAll<HTMLButtonElement>('button.preset-btn');
    expect(presetButtons.length).toBe(10);

    presetButtons[0].click();
    await fixture.whenStable();
    expect(player.play).toHaveBeenCalledWith('click');

    const synthBtn = el.querySelector<HTMLButtonElement>('button.btn-primary');
    synthBtn?.click();
    await fixture.whenStable();
    expect(player.playSynth).toHaveBeenCalledTimes(1);

    const muteBtn = el.querySelector<HTMLButtonElement>('button.btn-action');
    muteBtn?.click();
    await fixture.whenStable();
    expect(player.isMuted()).toBe(true);

    const slider = el.querySelector<HTMLInputElement>('input[type="range"]');
    if (slider) {
      slider.value = '0.4';
      slider.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    }
    expect(player.volume()).toBeCloseTo(0.4);
  });
});
