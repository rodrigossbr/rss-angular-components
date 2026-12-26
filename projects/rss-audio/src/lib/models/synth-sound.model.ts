export interface SynthTone {
  readonly type: OscillatorType;
  readonly frequency: number;
  readonly endFrequency?: number;
  readonly duration: number;
  readonly volume: number;
  readonly delay?: number;
}

export interface SynthNoise {
  readonly duration: number;
  readonly volume: number;
  readonly filterFrequency: number;
  readonly endFilterFrequency?: number;
  readonly delay?: number;
}

export interface SynthSound {
  readonly tones?: readonly SynthTone[];
  readonly noise?: SynthNoise;
}
