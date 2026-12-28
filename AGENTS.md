# AGENTS.md — rss-angular-libs

Stack: Angular 21 (`@angular/core@^21.1.0`), RxJS 7.8, TypeScript 5.9 (strict), SCSS, Vitest (`projects/rss-state-store/` `@rssbr/state-store`, `projects/rss-audio/` `@rssbr/audio`, `projects/rss-image-viewer/` `@rssbr/image-viewer`, `projects/rss-camera/` `@rssbr/camera`, and `src/` demo app).

## Angular v21 Rules
- Target Angular v21 only — do NOT use v22-only APIs (`@Service` decorator, stable Signal Forms).
- Standalone only; omit `standalone: true` (v20+ default); DO set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly.
- Signals for local UI state (`signal()`, `computed()`, `linkedSignal()`, `input()`, `output()`, `model()`); `set()`/`update()` only; RxJS streams for public store APIs.
- DI/Services: `@Injectable({ providedIn: 'root' })` for singletons; prefer `inject()` (preserve constructor ergonomics on abstract base classes like `StateStoreService<T>`).
- Templates: `@if`/`@for`/`@switch`, `class`/`style` bindings (no `ngClass`/`ngStyle`), `NgOptimizedImage` for static non-base64 images, `async` pipe, no `CommonModule`, no globals like `new Date()`.
- Host & Forms: decorator `host` object (no `@HostBinding`/`@HostListener`); Reactive Forms over Template-driven; lazy-load feature routes.
- TypeScript & A11y: strict types, no `any` (use `unknown`); WCAG AA (keyboard, focus, contrast, ARIA).
- Use the `angular-cli` MCP (`search_documentation`, `find_examples`, `get_best_practices`) on demand instead of guessing APIs.

## Project Conventions
- Libraries (`projects/rss-state-store/src/`, `projects/rss-audio/src/`, `projects/rss-image-viewer/src/`, `projects/rss-camera/src/`): keep APIs minimal, zero-dependency, SSR-safe, exported via `public-api.ts`; place every tested unit in its own dedicated folder; ESLint enforces explicit member accessibility (including constructors) and strict `member-ordering`; avoid standalone helper functions inside services/components (prefer `private` class methods).
- Validate after edits: `npm run lint` + coverage for affected libs (`npm run test:coverage:rss-state-store`, `npm run test:coverage:rss-audio`, `npm run test:coverage:rss-image-viewer`, `npm run test:coverage:rss-camera`) + `npx ng test --watch=false` + `npm run build:lib:<lib>` + `npm run build:gh-pages`.
