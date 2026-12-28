import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { RssImageItem } from '../../models/image-viewer.models';
import { RssThumbnailListComponent } from './rss-thumbnail-list.component';

const SAMPLE_IMAGES: readonly RssImageItem[] = [
  { src: '/img/a.jpg', title: 'Foto A' },
  { src: '/img/b.jpg', alt: 'Foto B', thumbnailSrc: '/img/b-thumb.jpg' },
  { src: '/img/c.jpg' },
];

describe('RssThumbnailListComponent', () => {
  it('should render thumbnails, navigate previous/next, scroll into view, and guard bounds', () => {
    TestBed.configureTestingModule({ imports: [RssThumbnailListComponent] });
    const fixture = TestBed.createComponent(RssThumbnailListComponent);
    const cmp = fixture.componentInstance;

    const selectSpy = vi.fn();
    cmp.selectIndex.subscribe(selectSpy);

    fixture.componentRef.setInput('images', SAMPLE_IMAGES);
    fixture.componentRef.setInput('selectedIndex', 0);
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    // Stub scrollIntoView in jsdom
    const buttons = el.querySelectorAll<HTMLButtonElement>('.rss-thumb-card');
    expect(buttons.length).toBe(3);
    const scrollSpy = vi.fn();
    buttons[1].scrollIntoView = scrollSpy;

    // Previous at index 0 is a no-op
    cmp.selectPrevious();
    expect(selectSpy).not.toHaveBeenCalled();

    // Out-of-bounds select is ignored
    cmp.select(-1);
    cmp.select(99);
    expect(selectSpy).not.toHaveBeenCalled();

    // Click next nav button in DOM -> selects index 1 and scrolls into view
    el.querySelector<HTMLButtonElement>('[aria-label="Próxima imagem"]')?.click();
    expect(selectSpy).toHaveBeenLastCalledWith(1);
    expect(scrollSpy).toHaveBeenCalledTimes(1);

    // Click thumbnail card directly in DOM -> selects index 2
    buttons[2].click();
    expect(selectSpy).toHaveBeenLastCalledWith(2);

    // Horizontal orientation + at last index next is a no-op, click previous nav button moves back
    fixture.componentRef.setInput('orientation', 'horizontal');
    fixture.componentRef.setInput('selectedIndex', 2);
    fixture.detectChanges();

    cmp.selectNext();
    expect(selectSpy).toHaveBeenCalledTimes(2);

    el.querySelector<HTMLButtonElement>('[aria-label="Imagem anterior"]')?.click();
    expect(selectSpy).toHaveBeenLastCalledWith(1);

    // Single image hides navigation buttons
    fixture.componentRef.setInput('images', [SAMPLE_IMAGES[0]]);
    fixture.detectChanges();
    expect(el.querySelector('.rss-thumb-nav')).toBeNull();
  });
});
