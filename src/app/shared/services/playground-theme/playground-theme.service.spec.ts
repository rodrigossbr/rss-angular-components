import { TestBed } from '@angular/core/testing';
import { PlaygroundThemeService } from './playground-theme.service';

describe('PlaygroundThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('light-theme');
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('light-theme');
  });

  it('should default to dark theme and toggle to light theme on documentElement', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(PlaygroundThemeService);
    TestBed.tick();

    expect(service.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('light-theme')).toBe(false);

    service.toggleTheme();
    TestBed.tick();
    expect(service.isDark()).toBe(false);
    expect(document.documentElement.classList.contains('light-theme')).toBe(true);

    service.toggleTheme();
    TestBed.tick();
    expect(service.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('light-theme')).toBe(false);
  });
});
