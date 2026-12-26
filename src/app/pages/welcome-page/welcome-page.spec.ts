import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WelcomePage } from './welcome-page';

describe('WelcomePage', () => {
  let component: WelcomePage;
  let fixture: ComponentFixture<WelcomePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WelcomePage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(WelcomePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should render hero, pillars, and library playground cards', async () => {
    expect(component).toBeTruthy();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('RSS Angular Components');
    expect(el.textContent).toContain('@rssbr/state-store');
    expect(el.textContent).toContain('@rssbr/audio');
    expect(el.querySelectorAll('.library-card')).toHaveLength(2);
    expect(el.querySelectorAll('.pillar-card')).toHaveLength(4);

    const copyBtn = el.querySelector<HTMLButtonElement>('.copy-btn');
    copyBtn?.click();
    await fixture.whenStable();
    expect(copyBtn?.textContent?.trim()).toBe('Copiado!');
  });
});
