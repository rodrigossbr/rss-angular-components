import { Injectable } from '@angular/core';
import { StateStoreService } from 'rss-state-store';
import { UserSettings } from '../../models/user-settings.model';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsStore extends StateStoreService<UserSettings> {
  public readonly theme = this.select((state) => state.theme);

  public constructor() {
    super('rss-app', 'user-settings', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): UserSettings {
    return {
      theme: 'light',
      username: 'Visitante',
      notificationsEnabled: true,
    };
  }

  public toggleTheme(): void {
    this.update((current) => ({
      ...current,
      theme: current.theme === 'light' ? 'dark' : 'light',
    }));
  }
}
