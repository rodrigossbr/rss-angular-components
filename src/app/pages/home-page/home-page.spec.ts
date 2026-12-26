import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomePage } from './home-page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render top navbar, theme toggle, and footer', async () => {
    expect(component).toBeTruthy();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.top-navbar')).toBeTruthy();
    expect(el.querySelector('.app-footer')).toBeTruthy();
    expect(el.textContent).toContain('State Store');
    expect(el.textContent).toContain('Audio');

    const themeBtn = el.querySelector<HTMLButtonElement>('.navbar-right .icon-btn');
    themeBtn?.click();
    await fixture.whenStable();
    expect(document.documentElement.classList.contains('light-theme')).toBe(true);
  });
});
