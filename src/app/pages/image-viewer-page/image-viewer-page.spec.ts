import { TestBed } from '@angular/core/testing';
import { ImageViewerPage } from './image-viewer-page';

describe('ImageViewerPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImageViewerPage],
    }).compileComponents();
  });

  it('should render interactive @rssbr/image-viewer playground and update event status', () => {
    const fixture = TestBed.createComponent(ImageViewerPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('@rssbr/image-viewer');
    expect(el.querySelector('rss-image-viewer')).toBeTruthy();

    // Select second thumbnail and open/close lightbox
    el.querySelectorAll<HTMLButtonElement>('.rss-thumb-card')[1].click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Harley-Davidson Softail Standard');

    el.querySelector<HTMLDivElement>('.rss-iv-stage')?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Lightbox aberto');

    el.querySelector<HTMLButtonElement>('.rss-lightbox-close')?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Lightbox fechado');
  });
});
