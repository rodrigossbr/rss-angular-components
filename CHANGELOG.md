# Changelog
Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [2.2.1] - 2026-12-28 (`@rssbr/camera@1.0.1`)
### Adicionado
- Portfólio expandido para **11 molduras proporcionais embutidas** em `RssCameraOverlayComponent` (**Documentos & KYC:** `document`, `cnh`, `card`, `passport`, `selfie`, `selfie-document`; **Dispositivos & Eletrônicos:** `smartphone`, `tablet`, `notebook`; **Utilitários:** `qrcode`, `grid`) e constante `RSS_CAMERA_OVERLAY_SPECS` com as especificações técnicas para molduras cadastráveis (`overlayUrl`).
- Novo output `(stopped)` em `RssCameraComponent`, suporte a moldura cadastrável ao vivo e alternância (toggle) do Modo Câmera Simulada com suporte a Tela Cheia e download de fotos no playground `/camera`.

### Corrigido
- Corrigida proporção das molduras no modo tela cheia widescreen (guias proporcionais em porcentagem sem corte nem distorção) e bloqueio de scroll do `body` enquanto `[fullscreen]="true"` está ativo.
- Corrigida sincronização reativa de `[(facingMode)]` com câmera ativa, proteção contra retorno não-Promise em `videoEl.play()` e proteção de teclado (`Space`/`Enter`) sobre botões focados em fullscreen.

## [2.2.0] - 2026-12-28 (`@rssbr/camera@1.0.0`)
### Adicionado
- Nova biblioteca **`@rssbr/camera` (`v1.0.0`)** em `projects/rss-camera`: câmera WebRTC inline e tela cheia zero-dependency e SSR-safe com Signals (`RssCameraComponent`, `RssCameraOverlayComponent`, `RssCameraService`, `RssImageProcessorService`).
- Recursos completos: troca real de câmeras frontal/traseira e seleção por `deviceId`, fallback automático em `OverconstrainedError`, **11 molduras proporcionais embutidas** (**Documentos & KYC:** `document`, `cnh`, `card`, `passport`, `selfie`, `selfie-document`; **Dispositivos & Eletrônicos:** `smartphone`, `tablet`, `notebook`; **Utilitários:** `qrcode`, `grid`), molduras cadastráveis (`overlayUrl` + `overlayHint` + `RSS_CAMERA_OVERLAY_SPECS`) e projeção `ng-content`, temporizador com contagem regressiva, flash visual, lanterna (`torch`), pré-visualização com confirmação/refazer, espelhamento de selfie e processamento Canvas (`jpeg`/`png`/`webp` + `Blob`).
- Ícone (`public/img/camera-icon.png`) e logo transparente (`public/img/camera-logo.png` e `projects/rss-camera/logo.png`) exclusivos na identidade visual da suíte RSS.
- Nova página de demonstração **`/camera`** com câmera real, **Modo Câmera Simulada (Canvas Stream)** para testar sem webcam, som de obturador integrado ao `@rssbr/audio`, galeria das capturas no `<rss-image-viewer>` e novo card na página inicial.
- Integração completa de `@rssbr/camera` em `angular.json`, `tsconfig.json`, `package.json`, `eslint.config.mjs`, `.github/workflows/ci.yml`, `.github/workflows/publish-lib.yml` e documentação bilíngue.

## [2.1.2] - 2026-12-28 (`@rssbr/image-viewer@1.0.2`)
### Adicionado
- Novo input configurável **`magnifierPosition`** (`'right' | 'left' | 'top' | 'bottom' | 'inside'`) em `RssImageViewerComponent`, permitindo escolher onde o quadro de zoom da lupa aparece no modo normal (incluindo zoom interno `inside`), com seletor ao vivo no playground `/image-viewer`.
- Diretiva **`[rssDraggable]`** evoluída no estilo **`cdkDrag`** com **zero dependência de `@angular/cdk` / `@angular/material`** e nova diretiva **`[rssDraggableHandle]`**: auto-transform `translate3d` (`rssDraggableAutoTransform`), contenção por limites (`rssDraggableBoundary`), trava de eixo (`rssDraggableLockAxis`), `setPointerCapture`/`releasePointerCapture`, `setPosition()`, eventos de ciclo de vida (`dragStarted`, `dragMoved`, `dragEnded`, `positionChange`) e sandbox interativo ao vivo no playground `/image-viewer`.

### Corrigido
- Corrigido o arraste (drag-to-pan) com zoom no `RssImageLightboxComponent`: envolvido `resetView()` em `untracked()` dentro do `effect()` de inicialização para evitar que o sinal `draggable.position()` disparasse reset de zoom/pan ao mover o mouse, adicionado bloqueio nativo de `dragstart` e filtro multi-touch por `pointerId` em `RssDraggableDirective`.
- Corrigido o alinhamento da lente da lupa em escalas altas (`3x–4x`) em `RssImageViewerComponent`, adicionada ativação por teclado (`Enter` / `Space`) no stage e substituídos `public/favicon.ico` e `public/favicon.png` pelo ícone oficial da suíte RSS com fundo de contraste `#0B1120`.

## [2.1.1] - 2026-12-28 (`@rssbr/image-viewer@1.0.1`)
### Adicionado
- Ícone (`public/img/image-viewer-icon.png`) e logo completo com fundo transparente (`public/img/image-viewer-logo.png` e `projects/rss-image-viewer/logo.png`) alinhados à identidade visual da suíte RSS (`state-store` e `audio`) para temas Dark e Light.
- Playground `/image-viewer` aprimorado com `<app-json-section>` (estado reativo ao vivo) e `<app-code-snippet>` copiáveis para `<rss-image-viewer>` e `[rssDraggable]`.

### Corrigido
- Adicionada responsividade mobile (`max-width: 768px`) em `RssImageViewerComponent` para evitar overflow horizontal em `size="medium"` / `size="large"`, além de remoção de branches mortos elevando a cobertura para **99.74% Lines**.

## [2.1.0] - 2026-12-27 (`@rssbr/image-viewer@1.0.0`)
### Adicionado
- Nova biblioteca **`@rssbr/image-viewer` (`v1.0.0`)** em `projects/rss-image-viewer`: visualizador de imagens e lightbox standalone zero-dependency e SSR-safe com Signals (`RssImageViewerComponent`, `RssThumbnailListComponent`, `RssImageLightboxComponent`, `RssZoomControlsComponent`, `RssDraggableDirective`).
- Recursos completos: lupa magnifier no hover via `getBoundingClientRect()`, miniaturas em 5 posições (`left`, `right`, `bottom`, `top`, `none`), perspectivas (`small`, `medium`, `large`, `responsive`), zoom por botão e scroll do mouse, rotação ±90°, pan a 60 FPS com Pointer Events (`translate3d`), atalhos de teclado (`Esc`, `←`, `→`, `+`, `-`, `R`, `0`) e estilização por variáveis CSS (`--rss-iv-*`).
- Nova página de demonstração interativa **`/image-viewer`** com galeria de imagens, controles ao vivo de perspectiva/miniaturas/lupa/rotação e novo card na página inicial.
- Integração de `@rssbr/image-viewer` no `.github/workflows/ci.yml`, `.github/workflows/publish-lib.yml` (publicação condicional no npm por versão), `package.json`, `angular.json`, `tsconfig.json`, `eslint.config.mjs` e documentação bilíngue.

## [2.0.2] - 2026-12-26 (`@rssbr/state-store@2.0.2` · `@rssbr/audio@1.0.2`)
### Adicionado
- ESLint estrito estendido para toda a aplicação demo (`src/**/*.ts`) com scripts `lint:demo` e `lint` unificado, integrados ao workflow `.github/workflows/ci.yml`.
- Padronização das stores da demo em pastas individuais (`stores/cart`, `stores/search-filters`, `stores/user-settings`, `stores/volatile-counter`) com testes unitários dedicados e cobertura ampliada dos componentes.

### Alterado
- `AudioService` (`@rssbr/audio`) refatorado internamente para `Map<T, RegisteredHtmlAudio>`, limpando corretamente elementos de áudio antigos ao sobrescrever uma ação de arquivo por síntese e atingindo **100% de cobertura** (Statements, Branches, Functions e Lines) nas duas bibliotecas.
- `App` configurado explicitamente com `ChangeDetectionStrategy.OnPush` e documentação raiz atualizada com os comandos completos de ambas as bibliotecas.

### Corrigido
- Corrigidos os links do site demo para a organização oficial no npm (`https://www.npmjs.com/org/rssbr`).
- Corrigido o link relativo `./LICENSE` no `README.md` de `@rssbr/state-store` para URL absoluta do GitHub (compatível com a página do pacote no `npmjs.com`).

## [2.0.1] - 2026-12-26 (`@rssbr/state-store@2.0.1` · `@rssbr/audio@1.0.1`)
### Adicionado
- Nova biblioteca **`@rssbr/audio` (`v1.0.0` → `v1.0.1`)** em `projects/rss-audio`: serviço de áudio híbrido (`HTMLAudioElement` + sintetizador Web Audio API) zero-dependency e SSR-safe com Signals (`AudioSettingsService`, `AudioService<T>`, `AudioPlayerService`, `provideRssAudio`, `AUDIO_PRESETS`), persistência de mute/volume com sincronização entre abas e throttling por ação.
- Workflow unificado `.github/workflows/publish-lib.yml` com detecção automática de versão no registro npm (publica somente a(s) biblioteca(s) cuja versão mudou ao criar uma tag `v*`) e integração da nova biblioteca no `.github/workflows/ci.yml` e em `scripts/update-readme-version.js`.
- Nova página de demonstração interativa **`/audio`** com soundboard de 10 presets, controles globais de volume/mute e laboratório de síntese customizada.
- Nova identidade visual **RSS** (paleta Cobalto → Ciano → Esmeralda com alternância de tema Escuro/Claro persistida via `@rssbr/state-store`), layout de documentação inspirado no Angular Material (navbar superior + sidebar contextual nas libs) e nova página inicial explicativa.
- Logos oficiais otimizados (`public/img/*`, `public/favicon.png`, `projects/rss-state-store/logo.png` e `projects/rss-audio/logo.png`) integrados a todos os READMEs bilíngues com URLs absolutas compatíveis com GitHub e npmjs.com.

### Corrigido
- Removido `README.pt-br.md` dos assets do tarball npm em `projects/rss-state-store/ng-package.json` e `projects/rss-audio/ng-package.json` para garantir renderização correta de `README.md` no `npmjs.com` (mantendo link direto para `README.pt-br.md` no GitHub).

## [2.0.0] - 2026-12-16
### Adicionado
- Suporte nativo a **Angular Signals** (`state: Signal<DeepReadonly<T>>` e `select(selector): Signal<R>` 100% lazy para campos de classe ES2022) e seletor RxJS `select$(selector, comparator?)` com `distinctUntilChanged`.
- Tipo `DeepReadonly<T>` alinhado ao congelamento recursivo interno (`Object.freeze`).
- Configuração global via DI com `RSS_STATE_STORE_CONFIG` e `provideStateStoreConfig(...)` (com sobrescrita por store e fallback seguro fora de contexto DI).
- Atualização funcional `update((current) => next)` e opções `{ emit, persist }` em `StateUpdateOptions`.
- Arquitetura plugável com `StorageAdapter`, `MemoryStorageAdapter` e `WebStorageAdapter.createSafe()` (100% seguro para SSR / `@angular/ssr` e navegadores com storage bloqueado).
- Expiração automática por TTL com padrão de 7 dias (`DEFAULT_STATE_STORE_TTL_MS`, desabilitável com `ttlMs: null` ou configurável globalmente em `provideStateStoreConfig`), sincronização entre abas (`syncTabs`), mesclagem automática de novos campos com `initialState()` e callback de erros (`onError`).
- Limpeza segura por escopo: `clearStore()`, `clearPrefix()`, `removeCustomKey()` e `StorageService.hasItem()`.
- Implementação de `OnDestroy` para remoção de listener de eventos `storage` e conclusão segura do `Subject`.
- Configuração estrita de ESLint (`eslint.config.mjs`), licença MIT (`LICENSE`) incluída no pacote publicado e workflow de CI (`.github/workflows/ci.yml`) com lint, cobertura mínima e build.

### Alterado
- `OptionStateStore` simplificada para 5 opções diretas (`storage`, `initialEmit`, `ttlMs`, `syncTabs`, `onError`) sem genérico `<T>`.
- `state$` agora retorna `Observable<DeepReadonly<T>>` (sem `undefined` indevido) e `getState()` retorna `DeepReadonly<T>`.
- `peerDependencies` enxutas: `@angular/core` `>=17.0.0 <23.0.0` e `rxjs` `^7.5.0` (removida dependência não utilizada `@angular/common`).
- JSDocs públicos padronizados em inglês no bundle `.d.ts` e remoção de `StateCloneUtil` interno da API pública.
- `vitest.config.ts` movido para `projects/rss-state-store/vitest.config.ts` e atualização para Vitest 4 (`^4.0.8`), restaurando `ng test` para todo o workspace.
- Workflows `.github/workflows/ci.yml` e `.github/workflows/publish-lib.yml` em Node 22 executando lint, cobertura, `ng test`, `npm pack --dry-run` e builds.
- Documentação corrigida para refletir o nome real do pacote npm (`@rssbr/state-store`) e todos os novos recursos.

### Removido (Breaking Changes)
- Opção legada `useLocalStorage` em `OptionStateStore` e parâmetro booleano em `StorageService` (substituídos por `storage: 'local' | 'session' | 'memory' | StorageAdapter`).
- Método destrutivo global `clearAllStorages()` em `StateStoreService` e `StorageService` (substituído por `clearStore()`, `clearPrefix()` e `StorageService.clear()`).

### Corrigido
- Isolamento estrito de prefixo (`${prefix}:`) em `StorageService.getKeys()` e `clear()`, evitando colisão entre prefixos parecidos (ex.: `app` vs `app-admin`).
- Correspondência exata em `hasCustomKey()` (eliminando falsos positivos por `.includes()`).
- Preservação de valores *falsy* válidos (`0`, `false`, `""`) na leitura do storage e hidratação.
- `hasCustomKey()` agora respeita `ttlMs`, expurgando chaves expiradas e retornando `false`.
- `clearPrefix()` sincroniza o estado em memória para `initialState()`.
- `handleCrossTabStorageEvent()` valida `event.storageArea === window.localStorage` para ignorar eventos do `sessionStorage`.
- Validações de entrada no construtor (`prefixKey`, `key`, `ttlMs > 0`) e erro explícito (`TypeError`) ao chamar `updatePartialState()` em estados não-objeto.
- Inicialização preguiçosa segura que evita `undefined` com `initialEmit: false` e com campos de subclasse ES2022 usados em `initialState()`.

## [1.2.0] - 2026-03-27
### Adicionado
- Compatibilidade com Angular 13+ através de `peerDependencies` atualizadas.
- Relatório de cobertura de testes com Vitest.
- Script `update-readme:lib:rss-state-store` para automatizar a atualização de versões nos READMEs.
- Comando `test:coverage:open:rss-state-store` para abrir o relatório de cobertura HTML.
- Guia `CONTRIBUTING.md` para o processo de release.

### Alterado
- `vitest.config.ts` reestruturado para melhor compatibilidade e configuração de cobertura.
- `publish:lib:rss-state-store` no `package.json` para executar o script de atualização dos READMEs antes do publish.
- Workflow `.github/workflows/publish-lib.yml` para commitar e fazer push das alterações nos READMEs após o publish.
- Descrições nos READMEs principal e da biblioteca para refletir a compatibilidade com Angular 13+.

### Corrigido
- Erros de resolução de dependência (`ERESOLVE`) para `vitest` e `zone.js` usando `overrides`.
- Erros de configuração do Vitest (`defineWorkspace`, `coverage` no lugar errado, `setupFiles` incorreto).
- Erros de importação de `zone.js` e `@angular/platform-browser-dynamic/testing` no `test-setup.ts`.
- Teste `clearAllStorages` no `state-store.service.spec.ts` para espiar a instância correta do `StorageService`.
- Cobertura de código para o getter `state$` no `state-store.service.spec.ts`.

## [1.1.0] - 2026-03-26
### Adicionado
- Funcionalidade de documentação e publicação da biblioteca.
- Documentação inicial nos projetos.

### Alterado
- Scripts de publicação e arquivos relacionados para automação do processo.
- Atualizações nos READMEs para refletir o processo de publish automático.
- Documentação geral do projeto.

## [1.0.0] - 2026-03-06
### Adicionado
- Biblioteca `rss-state-store` para gerenciamento de estado.
- Documentação inicial da biblioteca.
- Aplicação modelo para demonstrações e exemplos.
- Commit inicial do projeto.
