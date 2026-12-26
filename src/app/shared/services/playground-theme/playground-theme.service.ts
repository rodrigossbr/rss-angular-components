import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable } from '@angular/core';
import { StateStoreService } from 'rss-state-store';

export type PlaygroundTheme = 'dark' | 'light';

interface PlaygroundThemeState {
  theme: PlaygroundTheme;
}

@Injectable({
  providedIn: 'root',
})
export class PlaygroundThemeService extends StateStoreService<PlaygroundThemeState> {
  private readonly document = inject(DOCUMENT);

  public readonly theme = computed(() => this.state().theme);
  public readonly isDark = computed(() => this.theme() === 'dark');

  public constructor() {
    super('rss-playground', 'theme', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });

    effect(() => {
      const isLight = this.theme() === 'light';
      this.document.documentElement.classList.toggle('light-theme', isLight);
    });
  }

  public override initialState(): PlaygroundThemeState {
    return { theme: 'dark' };
  }

  public toggleTheme(): void {
    const next: PlaygroundTheme = this.isDark() ? 'light' : 'dark';
    this.updatePartialState({ theme: next });
  }
}
