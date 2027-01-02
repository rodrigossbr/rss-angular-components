import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  DEFAULT_RSS_MEDIA_QUERY_CONFIG,
  RssMediaFeature,
  RssMediaQuery,
  RssMediaQueryInput,
} from '../../models';
import { RssMediaQueryUtils } from '../../utils/media-query.utils';
import { RssMediaIfDirective } from './rss-media-if.directive';

class MediaIfMock {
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
  selector: 'rss-test-media-if',
  imports: [RssMediaIfDirective],
  template: `
    <div *rssMediaIf="query(); else fallback" class="matched-block">Matched!</div>
    <ng-template #fallback><div class="else-block">Fallback!</div></ng-template>
    <div *rssMediaIf="'touch'" class="touch-block">Touch Controls</div>
  `,
})
class TestMediaIfHostComponent {
  public readonly query = signal<RssMediaQueryInput>([RssMediaQuery.XSmall, RssMediaQuery.Small]);
}

describe('RssMediaIfDirective', () => {
  let mock: MediaIfMock;

  beforeEach(async () => {
    mock = new MediaIfMock();
    mock.install();
    mock.setBreakpoint(RssMediaQuery.Large);

    await TestBed.configureTestingModule({
      imports: [TestMediaIfHostComponent],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should conditionally render primary, else, touch, and dynamically updated queries', () => {
    const fixture = TestBed.createComponent(TestMediaIfHostComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.matched-block')).toBeNull();
    expect(el.querySelector('.else-block')?.textContent).toBe('Fallback!');
    expect(el.querySelector('.touch-block')).toBeNull();

    // Match mobile array and touch
    mock.setBreakpoint(RssMediaQuery.XSmall);
    mock.setMatch(RssMediaQueryUtils.FEATURE_QUERIES[RssMediaFeature.Touch], true);
    fixture.detectChanges();
    expect(el.querySelector('.matched-block')?.textContent).toBe('Matched!');
    expect(el.querySelector('.else-block')).toBeNull();
    expect(el.querySelector('.touch-block')?.textContent).toBe('Touch Controls');

    // Trigger no-op change (same template)
    mock.setBreakpoint(RssMediaQuery.Small);
    fixture.detectChanges();
    expect(el.querySelector('.matched-block')).toBeTruthy();

    // Update query input dynamically to raw CSS query
    comp.query.set('(min-width: 1500px)');
    fixture.detectChanges();
    expect(el.querySelector('.matched-block')).toBeNull();
    expect(el.querySelector('.else-block')).toBeTruthy();

    mock.setMatch('(min-width: 1500px)', true);
    fixture.detectChanges();
    expect(el.querySelector('.matched-block')).toBeTruthy();
  });
});
