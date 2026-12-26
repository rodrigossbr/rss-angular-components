import { SynthSound } from './synth-sound.model';

export interface FileAudioAction<T extends string> {
  readonly action: T;
  readonly path: string;
  readonly volume?: number;
  readonly loop?: boolean;
  readonly throttleMs?: number;
}

export interface SynthAudioAction<T extends string> {
  readonly action: T;
  readonly synth: SynthSound;
  readonly throttleMs?: number;
}

export type AudioAction<T extends string> = FileAudioAction<T> | SynthAudioAction<T>;

export interface AudioDefinitions<T extends string> {
  readonly actions: readonly AudioAction<T>[];
}
