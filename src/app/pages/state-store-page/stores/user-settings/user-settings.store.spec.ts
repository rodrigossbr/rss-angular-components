import { TestBed } from '@angular/core/testing';
import { UserSettingsStore } from './user-settings.store';

describe('UserSettingsStore', () => {
  let service: UserSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should toggle theme between light and dark', () => {
    expect(service.theme()).toBe('light');
    service.toggleTheme();
    expect(service.theme()).toBe('dark');
    service.toggleTheme();
    expect(service.theme()).toBe('light');
  });
});
