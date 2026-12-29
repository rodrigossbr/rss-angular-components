import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { HomePage } from './home-page';

@Component({ template: '' })
class DummyPage {}

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([
          { path: '', component: DummyPage },
          { path: 'audio', component: DummyPage },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render top navbar, theme toggle, sidebar on library routes, and footer', async () => {
    expect(component).toBeTruthy();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.top-navbar')).toBeTruthy();
    expect(el.querySelector('.app-footer')).toBeTruthy();
    expect(el.querySelector('.docs-sidebar')).toBeNull();
    expect(el.textContent).toContain('State Store');
    expect(el.textContent).toContain('Audio');

    const themeBtn = el.querySelector<HTMLButtonElement>('.navbar-right .icon-btn');
    themeBtn?.click();
    await fixture.whenStable();
    expect(document.documentElement.classList.contains('light-theme')).toBe(true);

    const langBtn = el.querySelector<HTMLButtonElement>('.navbar-right .lang-btn');
    expect(langBtn).toBeTruthy();
    const initialHomeLabel = el.querySelector('.nav-link')?.textContent.trim();
    langBtn?.click();
    await fixture.whenStable();
    const toggledHomeLabel = el.querySelector('.nav-link')?.textContent.trim();
    expect(toggledHomeLabel).not.toBe(initialHomeLabel);
    expect(['Início', 'Home']).toContain(toggledHomeLabel);

    await router.navigateByUrl('/audio');
    await fixture.whenStable();
    expect(el.querySelector('.docs-sidebar')).toBeTruthy();

    const menuBtn = el.querySelector<HTMLButtonElement>('.navbar-left .mobile-only');
    menuBtn?.click();
    await fixture.whenStable();
    expect(el.querySelector('.docs-sidebar.open')).toBeTruthy();

    const brandLink = el.querySelector<HTMLAnchorElement>('.brand-link');
    brandLink?.click();
    await fixture.whenStable();
    expect(el.querySelector('.docs-sidebar.open')).toBeNull();
  });
});
