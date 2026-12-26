import { Injectable } from '@angular/core';
import { AudioDefinitions } from '../../models/audio-action.model';
import { AUDIO_PRESETS, AudioPresetName } from '../../presets/audio-presets/audio-presets';
import { AudioService } from '../audio/audio.service';

@Injectable({
  providedIn: 'root',
})
export class AudioPlayerService extends AudioService<AudioPresetName> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<AudioPresetName> {
    const presetEntries = Object.entries(AUDIO_PRESETS) as [
      AudioPresetName,
      (typeof AUDIO_PRESETS)[AudioPresetName],
    ][];

    return {
      actions: presetEntries.map(([action, synth]) => ({
        action,
        synth,
      })),
    };
  }
}
