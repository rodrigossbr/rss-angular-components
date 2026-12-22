# AGENTS.md — rss-angular-components

Stack: Angular 21 (`@angular/core@^21.1.0`), RxJS 7.8, TypeScript 5.9 (strict), SCSS, Vitest (`projects/rss-state-store/` library `@rssbr/state-store` + `src/` demo app).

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
- Library (`projects/rss-state-store/src/`): keep API minimal, SSR-safe, exported via `public-api.ts`; ESLint enforces explicit member accessibility (including constructors) and strict `member-ordering`.
- Validate after edits: `npm run lint:lib:rss-state-store && npm run test:lib:rss-state-store && npm run build:lib:rss-state-store` (plus `npm run build` for demo changes).
