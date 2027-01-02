import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  DEFAULT_RSS_MEDIA_QUERY_CONFIG,
  RssMediaFeature,
  RssMediaOrientation,
  RssMediaQuery,
  RssMediaQuerySnapshot,
} from '../../models';
import { RssMediaQueryUtils } from '../../utils/media-query.utils';
import { RssMediaQueryDirective } from './rss-media-query.directive';

class DirectiveMediaMock {
  private readonly states = new Map<string, boolean>();
  private readonly listeners = new Map<string, Set<(event: MediaQueryListEvent) => void>>();

  public install(): void {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string): MediaQueryList => {
        const states = this.states;
        const listeners = this.listeners;
        return {
          get matches(): boolean {
            return states.get(query) ?? false;
          },
          media: query,
          onchange: null,
          addEventListener: (_type: string, cb: EventListenerOrEventListenerObject): void => {
            const set = listeners.get(query) ?? new Set();
            set.add(cb as (event: MediaQueryListEvent) => void);
            listeners.set(query, set);
          },
          removeEventListener: (_type: string, cb: EventListenerOrEventListenerObject): void => {
            listeners.get(query)?.delete(cb as (event: MediaQueryListEvent) => void);
          },
          dispatchEvent: vi.fn(),
        } as unknown as MediaQueryList;
      },
    });
  }

  public setMatch(query: string, matches: boolean): void {
    this.states.set(query, matches);
    const event = { matches, media: query } as MediaQueryListEvent;
    this.listeners.get(query)?.forEach((cb) => {
      cb(event);
    });
  }

  public setBreakpoint(bp: RssMediaQuery): void {
    const map = RssMediaQueryUtils.resolveBreakpoints(DEFAULT_RSS_MEDIA_QUERY_CONFIG);
    for (const candidate of RssMediaQueryUtils.BREAKPOINT_ORDER) {
      this.setMatch(map[candidate], candidate === bp);
    }
  }
}

@Component({
  selector: 'rss-test-mq-host',
  imports: [RssMediaQueryDirective],
  template: `
    <div
      class="mq-box"
      rssMediaQuery
      #mq="rssMediaQuery"
      [applyClasses]="applyClasses()"
      [applyStateClasses]="applyStateClasses()"
      (mediaQueryChange)="breakpoints.push($event)"
      (isMobileChange)="mobileEvents.push($event)"
      (isTouchChange)="touchEvents.push($event)"
      (orientationChange)="orientations.push($event)"
      (snapshotChange)="lastSnapshot = $event"
    >
      {{ mq.current() }}
    </div>
  `,
})
class TestMediaHostComponent {
  public readonly applyClasses = signal(true);
  public readonly applyStateClasses = signal<boolean | undefined>(undefined);
  public readonly breakpoints: RssMediaQuery[] = [];
  public readonly mobileEvents: boolean[] = [];
  public readonly touchEvents: boolean[] = [];
  public readonly orientations: RssMediaOrientation[] = [];
  public lastSnapshot: RssMediaQuerySnapshot | null = null;
}

describe('RssMediaQueryDirective', () => {
  let mock: DirectiveMediaMock;

  beforeEach(async () => {
    mock = new DirectiveMediaMock();
    mock.install();
    mock.setBreakpoint(RssMediaQuery.Large);

    await TestBed.configureTestingModule({
      imports: [TestMediaHostComponent],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should sync host CSS classes and emit outputs on breakpoint, touch, and orientation changes', () => {
    const fixture = TestBed.createComponent(TestMediaHostComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    const box = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.mq-box');
    expect(box).not.toBeNull();
    if (!box) {
      throw new Error('Expected .mq-box to be rendered');
    }
    expect(box.classList.contains('rss-mq-lg')).toBe(true);
    expect(box.classList.contains('rss-mq-desktop')).toBe(true);
    expect(box.classList.contains('rss-mq-landscape')).toBe(true);
    expect(comp.breakpoints).toEqual([RssMediaQuery.Large]);
    expect(comp.lastSnapshot?.breakpoint).toBe(RssMediaQuery.Large);

    mock.setBreakpoint(RssMediaQuery.XSmall);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Touch], true);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Portrait], true);
    fixture.detectChanges();

    expect(box.classList.contains('rss-mq-lg')).toBe(false);
    expect(box.classList.contains('rss-mq-xs')).toBe(true);
    expect(box.classList.contains('rss-mq-mobile')).toBe(true);
    expect(box.classList.contains('rss-mq-touch')).toBe(true);
    expect(box.classList.contains('rss-mq-portrait')).toBe(true);
    expect(comp.breakpoints).toEqual([RssMediaQuery.Large, RssMediaQuery.XSmall]);
    expect(comp.mobileEvents).toEqual([false, true]);
    expect(comp.touchEvents).toEqual([false, true]);
    expect(comp.orientations).toEqual(['landscape', 'portrait']);

    mock.setBreakpoint(RssMediaQuery.Medium);
    fixture.detectChanges();
    expect(box.classList.contains('rss-mq-md')).toBe(true);
    expect(box.classList.contains('rss-mq-tablet')).toBe(true);

    comp.applyStateClasses.set(false);
    fixture.detectChanges();
    expect(box.classList.contains('rss-mq-md')).toBe(true);
    expect(box.classList.contains('rss-mq-tablet')).toBe(false);

    comp.applyClasses.set(false);
    fixture.detectChanges();
    expect(box.classList.contains('rss-mq-md')).toBe(false);

    fixture.destroy();
  });
});
