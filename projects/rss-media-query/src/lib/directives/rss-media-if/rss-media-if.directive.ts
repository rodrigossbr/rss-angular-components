import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { RssMediaQueryInput } from '../../models';
import { RssMediaQueryService } from '../../services/rss-media-query/rss-media-query.service';

/**
 * Structural directive that renders its template only when the given breakpoint, `RssMediaFeature`,
 * array (logical OR), or raw CSS media query matches. Supports an optional `else` template.
 */
@Directive({
  selector: '[rssMediaIf]',
})
export class RssMediaIfDirective {
  public readonly rssMediaIf = input.required<RssMediaQueryInput>();
  public readonly rssMediaIfElse = input<TemplateRef<unknown> | null>(null);

  private readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly mediaQuery = inject(RssMediaQueryService);

  private activeTemplate: TemplateRef<unknown> | null = null;

  public constructor() {
    effect(() => {
      this.updateView();
    });
  }

  private updateView(): void {
    const matched = this.mediaQuery.matches(this.rssMediaIf())();
    const targetTemplate = matched ? this.templateRef : this.rssMediaIfElse();

    if (targetTemplate === this.activeTemplate) {
      return;
    }

    this.viewContainer.clear();
    this.activeTemplate = targetTemplate;
    if (targetTemplate) {
      this.viewContainer.createEmbeddedView(targetTemplate);
    }
  }
}
