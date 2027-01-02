import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  RssMediaFeature,
  RssMediaIfDirective,
  RssMediaOrientation,
  RssMediaQuery,
  RssMediaQueryDirective,
  RssMediaQueryService,
  RssMediaQuerySnapshot,
} from 'rss-media-query';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';

@Component({
  selector: 'app-media-query-page',
  imports: [
    NgOptimizedImage,
    FormsModule,
    RssMediaQueryDirective,
    RssMediaIfDirective,
    CodeSnippet,
    JsonSection,
  ],
  templateUrl: './media-query-page.html',
  styleUrl: './media-query-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaQueryPage {
  protected readonly i18n = inject(PlaygroundI18nService);
  protected readonly mq = inject(RssMediaQueryService);
  private readonly document = inject(DOCUMENT);

  protected readonly breakpoints: readonly {
    readonly key: RssMediaQuery;
    readonly range: string;
    readonly cssClass: string;
  }[] = [
    { key: RssMediaQuery.XSmall, range: '< 600px', cssClass: 'xsmall' },
    { key: RssMediaQuery.Small, range: '600–959px', cssClass: 'small' },
    { key: RssMediaQuery.Medium, range: '960–1279px', cssClass: 'medium' },
    { key: RssMediaQuery.Large, range: '1280–1919px', cssClass: 'large' },
    { key: RssMediaQuery.XLarge, range: '≥ 1920px', cssClass: 'xlarge' },
  ];

  private readonly managedBodyClasses = new Set<string>([
    'xsmall',
    'small',
    'medium',
    'large',
    'xlarge',
    'mobile',
    'tablet',
    'desktop',
    'touch',
    'portrait',
    'landscape',
  ]);

  protected readonly applyClasses = signal(true);
  protected readonly applyStateClasses = signal(true);
  protected readonly customQuery = signal('(min-width: 768px)');
  protected readonly quickQueries: readonly string[] = [
    RssMediaFeature.Handset,
    RssMediaFeature.MdUp,
    RssMediaFeature.Touch,
    '(min-width: 768px)',
    '(max-height: 700px)',
  ];
  protected readonly customQueryMatched = computed(() => {
    const q = this.customQuery().trim();
    return q.length > 0 ? this.mq.matches(q)() : false;
  });

  protected readonly statusChecks = (
    [
      { label: 'Mobile', query: RssMediaFeature.Mobile },
      { label: 'Tablet', query: RssMediaFeature.Tablet },
      { label: 'Desktop', query: RssMediaFeature.Desktop },
      { label: 'Touch', query: RssMediaFeature.Touch },
      { label: 'Fine Pointer', query: RssMediaFeature.FinePointer },
      { label: 'Hover', query: RssMediaFeature.CanHover },
      { label: 'Retina', query: RssMediaFeature.Retina },
      { label: 'Portrait', query: RssMediaFeature.Portrait },
      { label: 'Landscape', query: RssMediaFeature.Landscape },
      { label: 'Dark', query: RssMediaFeature.PrefersDark },
      { label: 'Light', query: RssMediaFeature.PrefersLight },
      { label: 'Reduced Motion', query: RssMediaFeature.ReducedMotion },
      { label: 'High Contrast', query: RssMediaFeature.HighContrast },
      { label: 'Print', query: RssMediaFeature.Print },
    ] as const
  ).map((item) => ({
    label: item.label,
    active: this.mq.matches(item.query),
  }));

  protected readonly rangeChecks = [
    { label: 'isAtLeast(Small)', active: this.mq.isAtLeast(RssMediaQuery.Small) },
    { label: 'isAtLeast(Medium)', active: this.mq.isAtLeast(RssMediaQuery.Medium) },
    { label: 'isAtLeast(Large)', active: this.mq.isAtLeast(RssMediaQuery.Large) },
    { label: 'isAtLeast(XLarge)', active: this.mq.isAtLeast(RssMediaQuery.XLarge) },
    { label: 'isAtMost(XSmall)', active: this.mq.isAtMost(RssMediaQuery.XSmall) },
    { label: 'isAtMost(Small)', active: this.mq.isAtMost(RssMediaQuery.Small) },
    { label: 'isAtMost(Medium)', active: this.mq.isAtMost(RssMediaQuery.Medium) },
    { label: 'isAtMost(Large)', active: this.mq.isAtMost(RssMediaQuery.Large) },
  ] as const;

  protected readonly featureChecks = (
    [
      RssMediaFeature.Handset,
      RssMediaFeature.HandsetPortrait,
      RssMediaFeature.HandsetLandscape,
      RssMediaFeature.TabletPortrait,
      RssMediaFeature.TabletLandscape,
      RssMediaFeature.Web,
      RssMediaFeature.SmUp,
      RssMediaFeature.MdUp,
      RssMediaFeature.LgUp,
      RssMediaFeature.XlUp,
      RssMediaFeature.SmDown,
      RssMediaFeature.MdDown,
      RssMediaFeature.LgDown,
      RssMediaFeature.CoarsePointer,
      RssMediaFeature.NoHover,
      RssMediaFeature.HighContrast,
      RssMediaFeature.Print,
    ] as const
  ).map((feature) => ({
    label: feature,
    active: this.mq.matches(feature),
  }));

  protected readonly lastBreakpoint = signal<RssMediaQuery | null>(null);
  protected readonly lastMobile = signal<boolean | null>(null);
  protected readonly lastTouch = signal<boolean | null>(null);
  protected readonly lastOrientation = signal<RssMediaOrientation | null>(null);
  protected readonly lastSnapshotAt = signal<string>('—');
  protected readonly hostClasses = signal<string>('');
  protected readonly bodyClasses = signal<string>('');

  protected readonly stateSnapshot = computed(() => ({
    monitoringBody: this.mq.monitoring(),
    activeBreakpointClass: this.mq.getClassName(),
    customQuery: {
      query: this.customQuery(),
      matches: this.customQueryMatched(),
    },
    snapshot: this.mq.snapshot(),
  }));

  protected readonly providerSnippet = `// 1. Optional global config in app.config.ts (zero Material/CDK dependency!)
import { ApplicationConfig } from '@angular/core';
import { provideRssMediaQuery, RssMediaQuery } from '@rssbr/media-query';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRssMediaQuery({
      preset: 'material',                    // 'material' | 'tailwind' | 'bootstrap'
      autoStartBodyMonitoring: true,         // Syncs xsmall..xlarge classes on <body>
      applyStateClasses: true,               // Adds mobile / tablet / desktop / touch / portrait / landscape
      classPrefix: '',                       // Optional prefix (e.g. 'mq-' to avoid Bootstrap .small collision)
      ssrFallbackBreakpoint: RssMediaQuery.Large,
      mobileBreakpoints: [RssMediaQuery.XSmall, RssMediaQuery.Small],
      tabletBreakpoints: [RssMediaQuery.Medium],
      desktopBreakpoints: [RssMediaQuery.Large, RssMediaQuery.XLarge],
      // Optional custom class names (e.g. migrating legacy Angular Material classes):
      classMap: {
        [RssMediaQuery.XSmall]: 'XSmall',
        [RssMediaQuery.Small]: 'Small',
        [RssMediaQuery.Medium]: 'Medium',
        [RssMediaQuery.Large]: 'Large',
        [RssMediaQuery.XLarge]: 'XLarge',
      },
      // Optional custom CSS query overrides:
      // breakpoints: { [RssMediaQuery.XLarge]: '(min-width: 1600px)' },
    }),
  ],
};`;

  protected readonly serviceSnippet = `// 2. Inject RssMediaQueryService anywhere — minimal core Signals + unified matches() + RxJS
import { Component, inject } from '@angular/core';
import { RssMediaFeature, RssMediaQuery, RssMediaQueryService } from '@rssbr/media-query';

@Component({
  selector: 'app-game-hud',
  template: \`
    <p>Breakpoint: {{ mq.current() }} ({{ mq.snapshot().orientation }}) — {{ activeClass }}</p>
    @if (isTouch() || isMobile()) {
      <app-touch-gamepad />
    }
  \`,
})
export class GameHudComponent {
  protected readonly mq = inject(RssMediaQueryService);
  protected readonly activeClass = this.mq.getClassName();

  // Unified matches() + range helpers (all lazy Signal<boolean>):
  protected readonly isTouch = this.mq.matches(RssMediaFeature.Touch);
  protected readonly isMobile = this.mq.matches(RssMediaFeature.Mobile);
  protected readonly isTabletUp = this.mq.isAtLeast(RssMediaQuery.Medium);
  protected readonly isMobileDown = this.mq.isAtMost(RssMediaQuery.Small);
  protected readonly isCompact = this.mq.matches([RssMediaQuery.XSmall, RssMediaQuery.Small]);
  protected readonly prefersDark = this.mq.matches(RssMediaFeature.PrefersDark);
  protected readonly wideScreen = this.mq.matches('(min-width: 1440px)');

  // RxJS Observables (compatible with existing codebases):
  protected readonly mq$ = this.mq.getMediaQuery();
  protected readonly isMobile$ = this.mq.isOnMediaQuery([RssMediaQuery.XSmall, RssMediaQuery.Small]);
  protected readonly isTouch$ = this.mq.observe(RssMediaFeature.Touch);

  // Manual monitoring on document.body (or any custom HTMLElement):
  protected enableBodyClasses(): void { this.mq.startMonitoring(); }
  protected disableBodyClasses(): void { this.mq.stopMonitoring(); }
}`;

  protected readonly directiveSnippet = `// 3. Attribute directive [rssMediaQuery] (syncs CSS classes & emits all 5 outputs)
import { Component } from '@angular/core';
import {
  RssMediaOrientation,
  RssMediaQuery,
  RssMediaQueryDirective,
  RssMediaQuerySnapshot,
} from '@rssbr/media-query';

@Component({
  selector: 'app-responsive-shell',
  imports: [RssMediaQueryDirective],
  template: \`
    <main
      rssMediaQuery
      #mq="rssMediaQuery"
      [applyClasses]="true"
      [applyStateClasses]="true"
      (mediaQueryChange)="onBreakpoint($event)"
      (isMobileChange)="onMobile($event)"
      (isTouchChange)="onTouch($event)"
      (orientationChange)="onOrientation($event)"
      (snapshotChange)="onSnapshot($event)"
    >
      Active: {{ mq.current() }} — Touch: {{ mq.snapshot().isTouch }}
    </main>
  \`,
})
export class ResponsiveShellComponent {
  protected onBreakpoint(bp: RssMediaQuery): void { console.log(bp); }
  protected onMobile(isMobile: boolean): void { console.log(isMobile); }
  protected onTouch(isTouch: boolean): void { console.log(isTouch); }
  protected onOrientation(orientation: RssMediaOrientation): void { console.log(orientation); }
  protected onSnapshot(snapshot: RssMediaQuerySnapshot): void { console.log(snapshot); }
}`;

  protected readonly mediaIfSnippet = `// 4. Structural directive *rssMediaIf (breakpoints, presets, touch, else template)
import { Component } from '@angular/core';
import { RssMediaIfDirective, RssMediaQuery } from '@rssbr/media-query';

@Component({
  selector: 'app-controls',
  imports: [RssMediaIfDirective],
  template: \`
    <!-- Show virtual joystick on touch devices (even in landscape!) -->
    <app-touch-gamepad *rssMediaIf="'touch'" />

    <!-- Render mobile or desktop navigation cleanly -->
    <nav *rssMediaIf="[RssMediaQuery.XSmall, RssMediaQuery.Small]; else desktopNav">
      Mobile Menu
    </nav>
    <ng-template #desktopNav><nav>Desktop Sidebar</nav></ng-template>

    <!-- Any raw CSS media query works too -->
    <aside *rssMediaIf="'(min-width: 1400px)'">Ultra-wide Panel</aside>
  \`,
})
export class ControlsComponent {
  protected readonly RssMediaQuery = RssMediaQuery;
}`;

  protected toggleBodyMonitoring(): void {
    if (this.mq.monitoring()) {
      this.mq.stopMonitoring();
    } else {
      this.mq.startMonitoring();
    }
    this.syncBodyClasses();
  }

  protected applyQuickQuery(query: string): void {
    this.customQuery.set(query);
  }

  protected onBreakpointChange(bp: RssMediaQuery, el: HTMLElement): void {
    this.lastBreakpoint.set(bp);
    this.syncHostClasses(el);
  }

  protected onMobileChange(val: boolean): void {
    this.lastMobile.set(val);
  }

  protected onTouchChange(val: boolean): void {
    this.lastTouch.set(val);
  }

  protected onOrientationChange(val: RssMediaOrientation): void {
    this.lastOrientation.set(val);
  }

  protected onSnapshotChange(snap: RssMediaQuerySnapshot, el: HTMLElement): void {
    this.lastSnapshotAt.set(`${snap.breakpoint} / ${snap.orientation}`);
    this.syncHostClasses(el);
    this.syncBodyClasses();
  }

  private syncHostClasses(el: HTMLElement): void {
    this.hostClasses.set(el.className);
  }

  private syncBodyClasses(): void {
    this.bodyClasses.set(
      Array.from(this.document.body.classList)
        .filter((cls) => this.managedBodyClasses.has(cls))
        .join(' '),
    );
  }
}
