/**
 * Recursive key-value map supporting both flat keys (`'hud.score'`) and nested objects (`{ hud: { score: '...' } }`).
 */
export interface RssI18nValues {
  readonly [key: string]: string | RssI18nValues;
}

export type RssI18nFlatDictionary = Readonly<Record<string, string>>;
