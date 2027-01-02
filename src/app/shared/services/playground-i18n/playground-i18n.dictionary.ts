export type PlaygroundLang = 'pt' | 'en';

export interface PlaygroundDictionary {
  readonly common: {
    readonly copy: string;
    readonly copied: string;
    readonly zeroDependency: string;
    readonly codeExamples: string;
    readonly lastEvent: string;
    readonly switchToLight: string;
    readonly switchToDark: string;
    readonly switchLanguage: string;
    readonly signalFormsTab: string;
    readonly reactiveFormsTab: string;
    readonly formValidBadge: string;
    readonly formInvalidBadge: string;
    readonly submitFormBtn: string;
    readonly requiredFieldErr: string;
  };
  readonly nav: {
    readonly mainNavAria: string;
    readonly toggleMenuAria: string;
    readonly home: string;
    readonly librariesSection: string;
    readonly linksSection: string;
    readonly backToHome: string;
    readonly packagesOnNpm: string;
    readonly allRightsReserved: string;
    readonly developedBy: string;
    readonly mitLicense: string;
  };
  readonly welcome: {
    readonly pill: string;
    readonly subtitle: string;
    readonly exploreBtn: string;
    readonly viewGithubBtn: string;
    readonly libsHeading: string;
    readonly libsLeadPrefix: string;
    readonly libsLeadSuffix: string;
    readonly npmBtn: string;
    readonly pillarsHeading: string;
    readonly pillarsLead: string;
    readonly pillars: readonly {
      readonly icon: string;
      readonly title: string;
      readonly description: string;
    }[];
    readonly libs: {
      readonly stateStore: { readonly summary: string; readonly highlights: readonly string[] };
      readonly audio: { readonly summary: string; readonly highlights: readonly string[] };
      readonly imageViewer: { readonly summary: string; readonly highlights: readonly string[] };
      readonly camera: { readonly summary: string; readonly highlights: readonly string[] };
      readonly creditCard: { readonly summary: string; readonly highlights: readonly string[] };
      readonly i18nTranslate: { readonly summary: string; readonly highlights: readonly string[] };
      readonly mediaQuery: { readonly summary: string; readonly highlights: readonly string[] };
      readonly dragDrop: { readonly summary: string; readonly highlights: readonly string[] };
    };
  };
  readonly stateStore: {
    readonly title: string;
    readonly leadPrefix: string;
    readonly leadAnd: string;
    readonly leadVia: string;
    readonly tabsAria: string;
    readonly tabs: {
      readonly settings: string;
      readonly cart: string;
      readonly ttl: string;
      readonly memory: string;
    };
    readonly settings: {
      readonly heading: string;
      readonly permanent: string;
      readonly notifOn: string;
      readonly notifOff: string;
      readonly usernameLabel: string;
      readonly usernamePlaceholder: string;
      readonly themeMetric: string;
      readonly stateEmissions: string;
      readonly selectEmissions: string;
      readonly hint1: string;
      readonly hint2: string;
      readonly hint3: string;
      readonly hint4: string;
      readonly switchTo: string;
      readonly toggleNotif: string;
      readonly jsonTitle: string;
    };
    readonly cart: {
      readonly heading: string;
      readonly inheritsPrefix: string;
      readonly inheritsMid: string;
      readonly activeKey: string;
      readonly itemsWord: string;
      readonly savedTag: string;
      readonly emptyTag: string;
      readonly customKeyLabel: string;
      readonly customKeyPlaceholder: string;
      readonly applyCustomKey: string;
      readonly emptyPrefix: string;
      readonly emptySuffix: string;
      readonly removeBtn: string;
      readonly clearPrefixNote: string;
      readonly jsonTitlePrefix: string;
      readonly products: readonly { readonly id: string; readonly name: string; readonly price: number }[];
    };
    readonly ttl: {
      readonly heading: string;
      readonly libDefault: string;
      readonly activeBadge: string;
      readonly expiredBadge: string;
      readonly queryLabel: string;
      readonly queryPlaceholder: string;
      readonly categoryLabel: string;
      readonly catAll: string;
      readonly catBooks: string;
      readonly catCourses: string;
      readonly catTools: string;
      readonly onlyActive: string;
      readonly yes: string;
      readonly no: string;
      readonly checkExpiry: string;
      readonly jsonTitle: string;
      readonly msgInitial: string;
      readonly msgSavedPrefix: string;
      readonly msgSavedSuffix: string;
      readonly msgExpired: string;
      readonly msgValid: string;
      readonly msgCleared: string;
    };
    readonly memory: {
      readonly heading: string;
      readonly primitiveState: string;
      readonly even: string;
      readonly odd: string;
      readonly currentValue: string;
      readonly emissionsReceived: string;
      readonly hint1: string;
      readonly hint2: string;
      readonly hint3: string;
      readonly hint4: string;
      readonly silentBtn: string;
      readonly testPartialGuard: string;
      readonly resetBtn: string;
      readonly jsonTitle: string;
      readonly primitiveGuardFallback: string;
    };
    readonly codeSectionTitle: string;
    readonly codeTitles: {
      readonly settingsStore: string;
      readonly settingsUsage: string;
      readonly cartStore: string;
      readonly cartUsage: string;
      readonly ttlStore: string;
      readonly ttlUsage: string;
      readonly memoryStore: string;
      readonly memoryUsage: string;
    };
  };
  readonly audio: {
    readonly title: string;
    readonly leadPrefix: string;
    readonly leadMid: string;
    readonly leadSuffix: string;
    readonly globalHeading: string;
    readonly globalSubtitlePrefix: string;
    readonly globalSubtitleSuffix: string;
    readonly mutedBadge: string;
    readonly activeBadge: string;
    readonly masterVolume: string;
    readonly unmute: string;
    readonly mute: string;
    readonly resetSettings: string;
    readonly lastAction: string;
    readonly initialLastPlayed: string;
    readonly presetPlayedPrefix: string;
    readonly customSynthPlayed: string;
    readonly soundboardHeading: string;
    readonly soundboardSubtitle: string;
    readonly synthHeading: string;
    readonly synthSubtitle: string;
    readonly waveLabel: string;
    readonly startFreqLabel: string;
    readonly endFreqLabel: string;
    readonly durationLabel: string;
    readonly playCustomBtn: string;
    readonly jsonTitle: string;
    readonly snippetProviderTitle: string;
    readonly snippetServiceTitle: string;
  };
  readonly imageViewer: {
    readonly title: string;
    readonly lead: string;
    readonly configHeading: string;
    readonly configSubtitle: string;
    readonly sizeLabel: string;
    readonly thumbsLabel: string;
    readonly magPosLabel: string;
    readonly magScaleLabel: string;
    readonly enableMag: string;
    readonly enableLightbox: string;
    readonly enableRotate: string;
    readonly initialEvent: string;
    readonly evtSelected: string;
    readonly evtLightboxOpened: string;
    readonly evtLightboxClosed: string;
    readonly viewerHeadingPrefix: string;
    readonly viewerSubtitle1: string;
    readonly viewerSubtitle2: string;
    readonly imageCounter: string;
    readonly dragHeadingPrefix: string;
    readonly dragHeadingMid: string;
    readonly dragHeadingSuffix: string;
    readonly dragSub1: string;
    readonly dragSub2: string;
    readonly dragSub3: string;
    readonly dragFreeAxis: string;
    readonly dragLockX: string;
    readonly dragLockY: string;
    readonly dragBoundary: string;
    readonly dragReset: string;
    readonly dragHandleText: string;
    readonly dragCardDescPrefix: string;
    readonly jsonTitle: string;
    readonly snippetUsageTitle: string;
    readonly snippetDragTitle: string;
    readonly formsHeading: string;
    readonly formsSubtitle: string;
    readonly productNameLabel: string;
    readonly skuLabel: string;
    readonly coverPhotoLabel: string;
    readonly selectedCoverPrefix: string;
    readonly evtSignalSubmitted: string;
    readonly evtReactiveSubmitted: string;
    readonly snippetSignalFormsTitle: string;
    readonly snippetReactiveFormsTitle: string;
  };
  readonly camera: {
    readonly title: string;
    readonly lead: string;
    readonly configHeading: string;
    readonly configSubtitle1: string;
    readonly configSubtitle2: string;
    readonly configSubtitle3: string;
    readonly overlayLabel: string;
    readonly facingLabel: string;
    readonly timerLabel: string;
    readonly immediate: string;
    readonly secondsSuffix: string;
    readonly formatLabel: string;
    readonly overlayGroups: {
      readonly docs: string;
      readonly devices: string;
      readonly utils: string;
      readonly items: {
        readonly document: string;
        readonly cnh: string;
        readonly card: string;
        readonly passport: string;
        readonly selfie: string;
        readonly selfieDocument: string;
        readonly smartphone: string;
        readonly tablet: string;
        readonly notebook: string;
        readonly qrcode: string;
        readonly grid: string;
        readonly none: string;
      };
    };
    readonly customBoxTitle: string;
    readonly customBoxSubPrefix: string;
    readonly customBoxSubSuffix: string;
    readonly sampleOverlayBtn: string;
    readonly clearOverlayBtn: string;
    readonly overlayUrlLabel: string;
    readonly overlayUrlPlaceholder: string;
    readonly overlayHintLabel: string;
    readonly overlayHintPlaceholder: string;
    readonly specFormatsLabel: string;
    readonly specFormatsValue: string;
    readonly specDimsLabel: string;
    readonly specDimsLandscape: string;
    readonly specDimsPortrait: string;
    readonly specSizeLabel: string;
    readonly specSizePrefix: string;
    readonly specSizeSuffix: string;
    readonly specContrastLabel: string;
    readonly specContrastPrefix: string;
    readonly toggleConfirm: string;
    readonly toggleMirror: string;
    readonly toggleShutter: string;
    readonly backToRealCam: string;
    readonly simulatedCamBtn: string;
    readonly openFullscreenBtn: string;
    readonly initialEvent: string;
    readonly stageHeadingPrefix: string;
    readonly stageSub1: string;
    readonly stageSubActivate: string;
    readonly stageSub2: string;
    readonly stageSubSim: string;
    readonly stageSub3: string;
    readonly capturesCount: string;
    readonly galleryHeadingPrefix: string;
    readonly gallerySubPrefix: string;
    readonly downloadBtn: string;
    readonly clearGalleryBtn: string;
    readonly jsonTitle: string;
    readonly snippetComponentTitle: string;
    readonly snippetCustomTitle: string;
    readonly snippetServiceTitle: string;
    readonly captureTitlePrefix: string;
    readonly captureAltPrefix: string;
    readonly evtShutter: string;
    readonly evtConfirmed: string;
    readonly evtWarning: string;
    readonly evtStopped: string;
    readonly evtFullscreenOpen: string;
    readonly evtFullscreenClosed: string;
    readonly evtBackToReal: string;
    readonly evtNoCaptureStream: string;
    readonly evtSimulatedActive: string;
    readonly evtDownloadStarted: string;
    readonly evtSampleApplied: string;
    readonly evtCustomCleared: string;
    readonly evtGalleryCleared: string;
    readonly sampleHintText: string;
    readonly simulatedCanvasTitle: string;
    readonly formsHeading: string;
    readonly formsSubtitle: string;
    readonly fullNameLabel: string;
    readonly docTypeLabel: string;
    readonly photoFieldTitle: string;
    readonly photoCapturedStatus: string;
    readonly photoMissingStatus: string;
    readonly attachSamplePhotoBtn: string;
    readonly clearPhotoBtn: string;
    readonly evtSignalSubmitted: string;
    readonly evtReactiveSubmitted: string;
    readonly snippetSignalFormsTitle: string;
    readonly snippetReactiveFormsTitle: string;
  };
  readonly creditCard: {
    readonly title: string;
    readonly lead: string;
    readonly configHeading: string;
    readonly configSubtitle: string;
    readonly presetsLabel: string;
    readonly clearBtn: string;
    readonly layoutHorizontal: string;
    readonly layoutVertical: string;
    readonly toggleMaskCvv: string;
    readonly toggleValidation: string;
    readonly toggleSubmit: string;
    readonly initialEvent: string;
    readonly evtPresetApplied: string;
    readonly evtBrandDetected: string;
    readonly evtSubmitted: string;
    readonly evtCleared: string;
    readonly formHeadingPrefix: string;
    readonly formSubtitle: string;
    readonly badgeValid: string;
    readonly badgePending: string;
    readonly standaloneHeadingPrefix: string;
    readonly standaloneSubtitle: string;
    readonly showFrontBtn: string;
    readonly showBackBtn: string;
    readonly jsonTitle: string;
    readonly snippetFormTitle: string;
    readonly snippetStandaloneTitle: string;
    readonly modeDirectSignal: string;
    readonly emailLabel: string;
    readonly emailError: string;
    readonly evtSignalSubmitted: string;
    readonly evtReactiveSubmitted: string;
    readonly snippetSignalFormsTitle: string;
    readonly snippetReactiveFormsTitle: string;
  };
  readonly i18nTranslate: {
    readonly title: string;
    readonly lead: string;
    readonly sandboxHeading: string;
    readonly sandboxSubtitle: string;
    readonly nextLangBtn: string;
    readonly toggleLangBtn: string;
    readonly nameParamLabel: string;
    readonly countParamLabel: string;
    readonly loadedFilesLabel: string;
    readonly validateIntegrityBtn: string;
    readonly registerDynamicBtn: string;
    readonly pluralHeading: string;
    readonly pluralSubtitle: string;
    readonly pluralCategoryLabel: string;
    readonly pluralResolvedKeyLabel: string;
    readonly jsonTitle: string;
    readonly snippetClassFilesTitle: string;
    readonly snippetProviderTitle: string;
    readonly snippetUsageTitle: string;
    readonly snippetPluralTitle: string;
    readonly snippetIntegrityTitle: string;
    readonly snippetAdvancedTitle: string;
  };
  readonly mediaQuery: {
    readonly title: string;
    readonly lead: string;
    readonly inspectorHeading: string;
    readonly inspectorSubtitle: string;
    readonly activeBreakpointLabel: string;
    readonly startMonitorBtn: string;
    readonly stopMonitorBtn: string;
    readonly bodyClassesLabel: string;
    readonly noClassesApplied: string;
    readonly directiveHeading: string;
    readonly directiveSubtitle: string;
    readonly applyClassesLabel: string;
    readonly applyStateLabel: string;
    readonly hostClassesLabel: string;
    readonly lastBreakpointLabel: string;
    readonly lastMobileLabel: string;
    readonly lastTouchLabel: string;
    readonly lastOrientationLabel: string;
    readonly lastSnapshotLabel: string;
    readonly featuresHeading: string;
    readonly featuresSubtitle: string;
    readonly rangesLabel: string;
    readonly presetsLabel: string;
    readonly structuralHeading: string;
    readonly structuralSubtitle: string;
    readonly mobileBlockText: string;
    readonly desktopBlockText: string;
    readonly touchDetectedText: string;
    readonly touchNotDetectedText: string;
    readonly customQueryLabel: string;
    readonly quickQueriesLabel: string;
    readonly customQueryResultLabel: string;
    readonly jsonTitle: string;
    readonly snippetProviderTitle: string;
    readonly snippetServiceTitle: string;
    readonly snippetDirectiveTitle: string;
    readonly snippetMediaIfTitle: string;
  };
  readonly dragDrop: {
    readonly title: string;
    readonly lead: string;
    readonly freeDragHeading: string;
    readonly freeDragSubtitle: string;
    readonly axisLabel: string;
    readonly axisFree: string;
    readonly gridLabel: string;
    readonly thresholdLabel: string;
    readonly disabledLabel: string;
    readonly resetBtn: string;
    readonly freeTileLabel: string;
    readonly handleLabel: string;
    readonly handleHint: string;
    readonly standaloneChipsLabel: string;
    readonly dropZoneTitle: string;
    readonly onlyHighLabel: string;
    readonly dropZoneEmpty: string;
    readonly sortableHeading: string;
    readonly sortableSubtitle: string;
    readonly kanbanHeading: string;
    readonly kanbanSubtitle: string;
    readonly wipLimitLabel: string;
    readonly colBacklog: string;
    readonly colInProgress: string;
    readonly colDone: string;
    readonly jsonTitle: string;
    readonly snippetFreeDragTitle: string;
    readonly snippetSortableTitle: string;
    readonly snippetKanbanTitle: string;
    readonly boundaryLabel: string;
    readonly boundaryStage: string;
    readonly boundaryViewport: string;
    readonly boundaryNone: string;
    readonly autoTransformLabel: string;
    readonly setPositionBtn: string;
    readonly customTransformHint: string;
    readonly liveServiceHeading: string;
    readonly liveServiceStatus: string;
    readonly liveServiceIdle: string;
    readonly liveServiceDragging: string;
    readonly liveServiceHover: string;
    readonly liveServiceDropIndex: string;
    readonly liveServiceLists: string;
    readonly liveServiceEnterExit: string;
    readonly sortingDisabledLabel: string;
    readonly dropDisabledLabel: string;
    readonly copyModeLabel: string;
    readonly snippetDropZoneTitle: string;
  };
}

const pt: PlaygroundDictionary = {
  common: {
    copy: 'Copiar',
    copied: 'Copiado!',
    zeroDependency: 'Zero-Dependency',
    codeExamples: 'Exemplos de Código',
    lastEvent: 'Último evento',
    switchToLight: 'Alternar para tema claro',
    switchToDark: 'Alternar para tema escuro',
    switchLanguage: 'Switch to English',
    signalFormsTab: '⚡ Signal Forms (Angular 21)',
    reactiveFormsTab: '📋 Reactive Forms (FormGroup)',
    formValidBadge: 'Formulário Válido',
    formInvalidBadge: 'Formulário Inválido',
    submitFormBtn: 'Enviar Formulário',
    requiredFieldErr: 'Campo obrigatório.',
  },
  nav: {
    mainNavAria: 'Navegação principal',
    toggleMenuAria: 'Alternar menu de bibliotecas',
    home: 'Início',
    librariesSection: 'Bibliotecas @rssbr',
    linksSection: 'Links',
    backToHome: '← Voltar para Home',
    packagesOnNpm: 'Pacotes no npm ↗',
    allRightsReserved: 'Todos os direitos reservados.',
    developedBy: 'Desenvolvido por',
    mitLicense: 'Licença MIT',
  },
  welcome: {
    pill: 'Open-Source Angular Suite • @rssbr/*',
    subtitle:
      'Bibliotecas Angular modulares, leves e prontas para produção. Explore os recursos abaixo para testar cada biblioteca em tempo real direto no navegador.',
    exploreBtn: 'Explorar Recursos →',
    viewGithubBtn: 'Ver Código no GitHub',
    libsHeading: 'Bibliotecas & Exemplos Interativos',
    libsLeadPrefix: 'Cada pacote é independente, publicado no npm sob o escopo',
    libsLeadSuffix: 'e conta com uma demonstração interativa com exemplos de código copiáveis.',
    npmBtn: 'Pacote no npm ↗',
    pillarsHeading: 'Construído para o Angular Moderno',
    pillarsLead: 'Padrões consistentes de engenharia aplicados em todas as bibliotecas da suíte RSS.',
    pillars: [
      {
        icon: '⚡',
        title: 'Signals & Zoneless First',
        description:
          'Projetadas para o Angular moderno (17+), com reatividade granular baseada em Signals e total compatibilidade com aplicações Zoneless.',
      },
      {
        icon: '🛡️',
        title: 'SSR-Safe & Zero-Bloat',
        description:
          'Proteção nativa para Server-Side Rendering, APIs enxutas, tree-shakeable (sideEffects: false) e sem dependências desnecessárias.',
      },
      {
        icon: '🧪',
        title: 'Cobertura ≥ 95% & Strict',
        description:
          'Cada biblioteca passa por ESLint strict, TypeScript strict e cobertura automatizada com Vitest + V8 antes de cada release.',
      },
      {
        icon: '📦',
        title: 'Prontas para Produção no npm',
        description:
          'Empacotadas no Angular Package Format (APF) sob o escopo @rssbr/* com publicação confiável (OIDC Provenance) e docs bilíngues.',
      },
    ],
    libs: {
      stateStore: {
        summary:
          'Gerenciamento de estado reativo leve que une Signals e RxJS com persistência automática (localStorage, sessionStorage ou memória), expiração por TTL, chaves dinâmicas por contexto e sincronização em tempo real entre abas.',
        highlights: ['Signals + RxJS', 'TTL Automático', 'Sync entre Abas', 'Multi-Contexto'],
      },
      audio: {
        summary:
          'Motor de áudio zero-dependency com suporte híbrido para arquivos de som e sintetizador Web Audio API nativo (osciladores, rampas e ruído filtrado), controle global de mute/volume com Signals, throttling por ação e 10 presets prontos.',
        highlights: ['Zero-Dependency', 'Web Audio Synth', '10 Presets UI/Retro', 'Throttling'],
      },
      imageViewer: {
        summary:
          'Visualizador de imagens e lightbox zero-dependency e SSR-safe para Angular, com lupa magnifier estilo e-commerce no hover, miniaturas em 5 posições, zoom por botão/scroll, rotação 90°, pan a 60 FPS com Pointer Events e atalhos de teclado.',
        highlights: ['Lupa no Hover', 'Lightbox + Zoom', 'Pan 60 FPS', 'Zero-Dependency'],
      },
      camera: {
        summary:
          'Câmera WebRTC inline e tela cheia zero-dependency e SSR-safe com Signals, troca de câmeras frontal/traseira, molduras prontas e cadastráveis (PNG/SVG via overlayUrl ou ng-content), temporizador, lanterna e processamento Canvas.',
        highlights: ['WebRTC + Signals', 'Molduras Custom', 'Tela Cheia + Timer', 'Zero-Dependency'],
      },
      creditCard: {
        summary:
          'Cartão de crédito 3D interativo e formulário pronto zero-dependency com Signals, detecção automática de bandeira (Visa, Mastercard, Elo, Amex, Hipercard, Discover, Diners, JCB), flip suave no foco do CVV, máscaras nativas, validação Luhn e ControlValueAccessor.',
        highlights: ['Flip 3D + Bandeiras', 'Validação Luhn', 'ControlValueAccessor', 'Zero-Dependency'],
      },
      i18nTranslate: {
        summary:
          'Internacionalização (i18n) zero-dependency e SSR-safe com Signals, classes TypeScript (.i18n.ts) por idioma com lazy code-splitting, autocompletar na IDE, pluralização nativa (Intl.PluralRules), validação de integridade, interpolação {{param}}, fallback e pipe | i18nTranslate.',
        highlights: ['Classes .ts + Autocomplete', 'Pluralização Nativa', 'Integridade Dev/CI', 'Zero-Dependency'],
      },
      mediaQuery: {
        summary:
          'Detecção responsiva de breakpoints, dispositivo, touch, orientação e preferências do sistema via window.matchMedia() nativo — sem Angular Material/CDK, SSR-safe, Signals + RxJS, diretivas [rssMediaQuery] e *rssMediaIf.',
        highlights: ['Zero-Dependency', 'Sem Material/CDK', 'Signals + Diretivas', 'Touch & Orientação'],
      },
      dragDrop: {
        summary:
          'Drag-and-drop e arraste livre zero-dependency e SSR-safe baseado em Pointer Events e Signals — suporta handles, limites, snap em grade, drop zones, listas ordenáveis e quadros Kanban.',
        highlights: ['Zero-Dependency', 'Arraste Livre', 'Sortable + Kanban', 'Signals + Touch'],
      },
    },
  },
  stateStore: {
    title: '@rssbr/state-store — Exemplos Interativos',
    leadPrefix: 'Explore os recursos da v2.x: Signals',
    leadAnd: 'e configuração global via',
    leadVia: '',
    tabsAria: 'Exemplos de uso',
    tabs: {
      settings: '1. Preferências & Sync',
      cart: '2. Carrinho por Usuário',
      ttl: '3. Expiração (TTL 15s)',
      memory: '4. Memória & Primitivo',
    },
    settings: {
      heading: 'Preferências do Usuário',
      permanent: '(permanente)',
      notifOn: 'Notificações ON',
      notifOff: 'Notificações OFF',
      usernameLabel: 'Nome do Usuário (updatePartialState):',
      usernamePlaceholder: 'Digite seu nome',
      themeMetric: 'Tema',
      stateEmissions: 'Emissões',
      selectEmissions: 'Emissões',
      hint1: 'Dica: digite no campo de nome e observe que',
      hint2: 'emite, mas',
      hint3: 'não reemite graças ao',
      hint4: '. Abra esta página em outra aba e alterne o tema para testar',
      switchTo: 'Alternar para',
      toggleNotif: 'Inverter Notificações',
      jsonTitle: 'Estado em Memória (JSON puro no localStorage)',
    },
    cart: {
      heading: 'Chaves Dinâmicas (customKey)',
      inheritsPrefix: 'Herda',
      inheritsMid: 'do',
      activeKey: 'Chave ativa:',
      itemsWord: 'itens',
      savedTag: 'salvo',
      emptyTag: 'vazio',
      customKeyLabel: 'Ou teste outra customKey (ex.: 4, 10, tenant-x):',
      customKeyPlaceholder: 'Digite um ID (ex.: 4)',
      applyCustomKey: 'Aplicar customKey',
      emptyPrefix: 'Carrinho vazio para',
      emptySuffix: '. Adicione produtos acima ou troque de usuário para ver o isolamento de chaves.',
      removeBtn: 'Remover',
      clearPrefixNote: "(limpa prefixo 'rss-app')",
      jsonTitlePrefix: 'Chave no sessionStorage:',
      products: [
        { id: 'angular-book', name: 'Guia Angular 21', price: 89.9 },
        { id: 'rxjs-course', name: 'Curso RxJS + Signals', price: 149.0 },
        { id: 'ts-stickers', name: 'Kit Adesivos TypeScript', price: 24.5 },
      ],
    },
    ttl: {
      heading: 'Filtros com Expiração Automática (TTL)',
      libDefault: '(padrão da lib: 7 dias)',
      activeBadge: 'Ativo no Storage',
      expiredBadge: 'Sem registro / Expirado',
      queryLabel: 'Termo de busca:',
      queryPlaceholder: 'Ex.: angular signals',
      categoryLabel: 'Categoria:',
      catAll: 'Todas',
      catBooks: 'Livros',
      catCourses: 'Cursos',
      catTools: 'Ferramentas',
      onlyActive: 'Somente ativos:',
      yes: 'Sim',
      no: 'Não',
      checkExpiry: 'Verificar Expiração (hasCustomKey)',
      jsonTitle: 'Payload bruto no localStorage (envelope __rssTtl + expiresAt)',
      msgInitial: 'Edite algum filtro para salvar no localStorage com expiração de 15 segundos.',
      msgSavedPrefix: 'Salvo no localStorage! Expira em',
      msgSavedSuffix: 's a partir de agora.',
      msgExpired:
        'TTL expirado ou sem registro salvo — o dado foi purgado e o initialState() restaurado!',
      msgValid: 'Registro ainda válido dentro do prazo de TTL!',
      msgCleared: 'Store limpa do localStorage e restaurada para initialState().',
    },
    memory: {
      heading: 'Contador Volátil em Memória',
      primitiveState: 'Estado primitivo',
      even: 'Par',
      odd: 'Ímpar',
      currentValue: 'Valor atual',
      emissionsReceived: 'Emissões recebidas em',
      hint1: 'Como',
      hint2: ', o stream',
      hint3: 'começa sem emitir, mesmo com',
      hint4: 'já hidratado em 0. O botão silencioso atualiza o Signal sem disparar state$.',
      silentBtn: '+1 Silencioso (emit: false)',
      testPartialGuard: 'Testar updatePartialState()',
      resetBtn: 'Resetar',
      jsonTitle: "Histórico de emissões de state$ (storage: 'memory')",
      primitiveGuardFallback: 'Erro capturado ao tentar merge em primitivo.',
    },
    codeSectionTitle: 'Código deste exemplo',
    codeTitles: {
      settingsStore: 'user-settings.store.ts — localStorage permanente + syncTabs + Signal selector',
      settingsUsage: 'Uso no Componente — Signals (state / select) + RxJS (select$)',
      cartStore: 'app.config.ts + cart.store.ts — Config Global via DI + customKey dinâmico',
      cartUsage: 'Uso do customKey — rss-app:1:shopping-cart, rss-app:2:shopping-cart...',
      ttlStore: 'search-filters.store.ts — Expiração Automática (TTL)',
      ttlUsage: 'Uso — Salvando, verificando expiração e limpando',
      memoryStore: 'volatile-counter.store.ts — Memória, Primitivo e initialEmit: false',
      memoryUsage: 'Uso — Emissão silenciosa e proteção em estados primitivos',
    },
  },
  audio: {
    title: '@rssbr/audio — Demonstração Interativa',
    leadPrefix:
      'Serviço de áudio e sintetizador Web Audio API zero-dependency e SSR-safe para Angular, com Signals, persistência de',
    leadMid: 'e',
    leadSuffix: ', sincronização entre abas, throttling por ação e presets integrados.',
    globalHeading: 'Controles Globais (AudioSettingsService)',
    globalSubtitlePrefix: 'Persistido automaticamente no',
    globalSubtitleSuffix: 'com sincronização entre abas.',
    mutedBadge: 'Mudo (OFF)',
    activeBadge: 'Som Ativo (ON)',
    masterVolume: 'Volume Master:',
    unmute: 'Ativar Som',
    mute: 'Silenciar',
    resetSettings: 'Resetar Configurações',
    lastAction: 'Última ação',
    initialLastPlayed: 'Nenhum som reproduzido ainda',
    presetPlayedPrefix: 'Preset',
    customSynthPlayed: 'Synth customizado',
    soundboardHeading: 'Soundboard de Presets (AudioPlayerService)',
    soundboardSubtitle:
      'Clique nos botões para sintetizar sons instantaneamente sem carregar arquivos MP3/OGG.',
    synthHeading: 'Laboratório de Síntese (playSynth)',
    synthSubtitle: 'Monte um tom customizado com oscilador e rampa exponencial de frequência.',
    waveLabel: 'Onda',
    startFreqLabel: 'Freq. Inicial:',
    endFreqLabel: 'Freq. Final:',
    durationLabel: 'Duração:',
    playCustomBtn: 'Tocar Som Customizado',
    jsonTitle: 'Estado Global Persistido (AudioSettingsService.state())',
    snippetProviderTitle: 'Configuração global (app.config.ts)',
    snippetServiceTitle: 'Serviço de áudio tipado estendendo AudioService<T>',
  },
  imageViewer: {
    title: '@rssbr/image-viewer — Demonstração Interativa',
    lead: 'Galeria de imagens, lupa magnifier estilo e-commerce e lightbox em tela cheia zero-dependency e SSR-safe para Angular, com Signals, zoom por botão/scroll, rotação 90°, arraste (pan) a 60 FPS com Pointer Events e atalhos de teclado.',
    configHeading: 'Configuração ao Vivo',
    configSubtitle:
      'Ajuste a posição das miniaturas, a perspectiva, a escala da lupa e os recursos do lightbox em tempo real.',
    sizeLabel: 'Perspectiva',
    thumbsLabel: 'Miniaturas',
    magPosLabel: 'Quadro de Zoom',
    magScaleLabel: 'Escala da Lupa:',
    enableMag: 'Lupa no Hover',
    enableLightbox: 'Lightbox Expandido',
    enableRotate: 'Rotação 90°',
    initialEvent: 'Passe o mouse na imagem ou clique para expandir',
    evtSelected: 'Imagem selecionada:',
    evtLightboxOpened: 'Lightbox aberto:',
    evtLightboxClosed: 'Lightbox fechado',
    viewerHeadingPrefix: 'Visualizador Interativo',
    viewerSubtitle1:
      'Passe o cursor sobre a imagem para ativar a lupa ou clique para abrir o lightbox (atalhos:',
    viewerSubtitle2: 'e scroll do mouse).',
    imageCounter: 'Imagem',
    dragHeadingPrefix: 'Diretiva',
    dragHeadingMid: '(Estilo',
    dragHeadingSuffix: ', Zero-Dependency)',
    dragSub1: 'Arraste o card pela barra superior',
    dragSub2: 'sem depender de',
    dragSub3: 'nem Angular Material — com auto-transform, trava de eixo e limite de área',
    dragFreeAxis: 'Eixo Livre',
    dragLockX: 'Travar X',
    dragLockY: 'Travar Y',
    dragBoundary: 'Limitar na área (Boundary)',
    dragReset: 'Resetar Posição',
    dragHandleText: 'Arraste por aqui',
    dragCardDescPrefix: 'Funciona em mouse e touch com Pointer Events +',
    jsonTitle: 'Estado Reativo Atual do Visualizador (Signals)',
    snippetUsageTitle: 'Galeria completa com lupa e lightbox (<rss-image-viewer>)',
    snippetDragTitle: 'Uso avulso da diretiva [rssDraggable] (Pointer Events 60 FPS)',
    formsHeading: 'Integração com Formulários (Signal Forms & Reactive Forms)',
    formsSubtitle:
      'Sincronize a foto de capa selecionada na galeria acima com Angular 21 Signal Forms ou Reactive Forms.',
    productNameLabel: 'Nome do Produto',
    skuLabel: 'Código SKU',
    coverPhotoLabel: 'Foto de Capa (Sincronizada com <rss-image-viewer>)',
    selectedCoverPrefix: 'Capa vinculada:',
    evtSignalSubmitted: 'Produto enviado via Signal Forms:',
    evtReactiveSubmitted: 'Produto enviado via Reactive Forms:',
    snippetSignalFormsTitle: 'Integração com Angular 21 Signal Forms (form() + [formField])',
    snippetReactiveFormsTitle: 'Integração com Angular Reactive Forms (FormGroup)',
  },
  camera: {
    title: '@rssbr/camera — Demonstração Interativa',
    lead: 'Biblioteca de câmera inline e tela cheia zero-dependency e SSR-safe para Angular com Signals, troca de câmeras WebRTC, 11 molduras proporcionais embutidas + overlays cadastráveis (overlayUrl / ng-content), contagem regressiva, lanterna e processamento Canvas.',
    configHeading: 'Configuração ao Vivo',
    configSubtitle1: 'Escolha um preset embutido ou informe uma moldura cadastrável (PNG/SVG via',
    configSubtitle2: 'ou projeção',
    configSubtitle3: '), além de câmera, temporizador e formato de saída.',
    overlayLabel: 'Guia / Moldura',
    facingLabel: 'Câmera',
    timerLabel: 'Temporizador',
    immediate: 'Imediato (0s)',
    secondsSuffix: 'segundos',
    formatLabel: 'Formato',
    overlayGroups: {
      docs: 'Documentos & KYC',
      devices: 'Dispositivos & Eletrônicos',
      utils: 'Utilitários',
      items: {
        document: 'Documento / Comprovante (document)',
        cnh: 'CNH / RG com Foto (cnh)',
        card: 'Cartão / Crachá (card)',
        passport: 'Passaporte Aberto (passport)',
        selfie: 'Selfie / Biometria Facial (selfie)',
        selfieDocument: 'Selfie + Documento KYC (selfie-document)',
        smartphone: 'Smartphone (smartphone)',
        tablet: 'Tablet (tablet)',
        notebook: 'Notebook / Laptop (notebook)',
        qrcode: 'QR Code / Código de Barras (qrcode)',
        grid: 'Grade 3×3 / Terços (grid)',
        none: 'Sem Moldura (none)',
      },
    },
    customBoxTitle: 'Moldura Personalizável / Cadastrável',
    customBoxSubPrefix:
      'Cole qualquer URL de PNG/SVG transparente (ex.: cadastro no banco/CDN) ou teste com o exemplo abaixo. Quando preenchido,',
    customBoxSubSuffix: 'substitui o preset padrão.',
    sampleOverlayBtn: 'Usar Exemplo de Crachá/CNH',
    clearOverlayBtn: 'Limpar Moldura Custom',
    overlayUrlLabel: 'URL da Moldura (PNG / SVG)',
    overlayUrlPlaceholder: 'https://... ou assets/overlays/minha-moldura.png',
    overlayHintLabel: 'Texto de Orientação Customizado',
    overlayHintPlaceholder: 'Ex.: Enquadre a frente da CNH dentro da guia',
    specFormatsLabel: 'Formatos aceitos',
    specFormatsValue: 'SVG (recomendado), PNG ou WebP com fundo transparente',
    specDimsLabel: 'Dimensões sugeridas (PNG/WebP)',
    specDimsLandscape: 'px (paisagem)',
    specDimsPortrait: 'px (retrato)',
    specSizeLabel: 'Peso máximo & margem segura',
    specSizePrefix: 'Até',
    specSizeSuffix: '% de respiro nas bordas',
    specContrastLabel: 'Contraste & hospedagem',
    specContrastPrefix: 'Traço 2–4px em cor clara/destaque · Evitar JPEG · URL acessível via',
    toggleConfirm: 'Confirmar antes de salvar',
    toggleMirror: 'Espelhar Selfie',
    toggleShutter: 'Som de Obturador (@rssbr/audio)',
    backToRealCam: '■ Voltar para Câmera Real',
    simulatedCamBtn: '▶ Modo Câmera Simulada (Sem Webcam)',
    openFullscreenBtn: '⛶ Abrir em Tela Cheia',
    initialEvent: 'Ative sua webcam ou use o Modo Câmera Simulada para testar sem hardware',
    stageHeadingPrefix: 'Câmera Interativa',
    stageSub1: 'Clique em',
    stageSubActivate: 'Ativar Câmera',
    stageSub2: 'para usar sua webcam real (HTTPS/localhost) ou use o',
    stageSubSim: 'Modo Câmera Simulada',
    stageSub3: 'acima para testar captura e overlays sem hardware.',
    capturesCount: 'captura(s)',
    galleryHeadingPrefix: 'Fotos Capturadas (Integrado com',
    gallerySubPrefix: 'Passe o mouse para usar a lupa ou clique para expandir no lightbox do',
    downloadBtn: '⬇ Baixar Foto',
    clearGalleryBtn: 'Limpar Galeria',
    jsonTitle: 'Estado Reativo Atual da Câmera (Signals)',
    snippetComponentTitle: 'Captura inline ou fullscreen com overlay (<rss-camera>)',
    snippetCustomTitle: 'Molduras personalizáveis / cadastráveis (overlayUrl e ng-content)',
    snippetServiceTitle: 'Uso headless do serviço reativo (RssCameraService)',
    captureTitlePrefix: 'Captura',
    captureAltPrefix: 'Foto capturada',
    evtShutter: 'Obturador disparado',
    evtConfirmed: 'Foto confirmada:',
    evtWarning: 'Aviso de câmera',
    evtStopped: 'Câmera desligada',
    evtFullscreenOpen: 'Câmera aberta em modo Tela Cheia',
    evtFullscreenClosed: 'Câmera em Tela Cheia fechada',
    evtBackToReal: 'Voltando para câmera real',
    evtNoCaptureStream: 'Canvas captureStream não suportado neste navegador',
    evtSimulatedActive: 'Câmera Simulada ativa (Canvas Stream 20 FPS)',
    evtDownloadStarted: 'Download iniciado:',
    evtSampleApplied: 'Moldura customizada (overlayUrl) aplicada',
    evtCustomCleared: 'Moldura customizada removida (voltando para preset)',
    evtGalleryCleared: 'Galeria de capturas limpa',
    sampleHintText: 'Exemplo de moldura cadastrável (Crachá / CNH)',
    simulatedCanvasTitle: '@rssbr/camera — Feed Simulado ao Vivo',
    formsHeading: 'Integração com Formulários (Signal Forms & Reactive Forms)',
    formsSubtitle:
      'Formulário KYC onde a captura da câmera acima preenche e valida automaticamente o campo de foto.',
    fullNameLabel: 'Nome Completo',
    docTypeLabel: 'Tipo de Documento (Sincroniza Moldura)',
    photoFieldTitle: 'Foto do Documento (Obrigatória)',
    photoCapturedStatus: 'Foto vinculada ao formulário e pronta para envio',
    photoMissingStatus: 'Nenhuma foto vinculada — capture na câmera acima ou anexe um exemplo',
    attachSamplePhotoBtn: 'Anexar Foto de Exemplo',
    clearPhotoBtn: 'Remover Foto',
    evtSignalSubmitted: 'KYC validado e enviado via Signal Forms:',
    evtReactiveSubmitted: 'KYC validado e enviado via Reactive Forms:',
    snippetSignalFormsTitle: 'Integração com Angular 21 Signal Forms (form() + [formField])',
    snippetReactiveFormsTitle: 'Integração com Angular Reactive Forms (FormGroup)',
  },
  creditCard: {
    title: '@rssbr/credit-card — Demonstração Interativa',
    lead: 'Cartão de crédito 3D interativo e formulário plug-and-play zero-dependency e SSR-safe para Angular com Signals, detecção automática de bandeira e troca dinâmica de cores (Visa, Mastercard, Elo, Amex, Hipercard, Discover, Diners e JCB), flip 3D ao focar o CVV, máscaras nativas, validação Luhn e ControlValueAccessor.',
    configHeading: 'Configuração ao Vivo & Cartões de Teste',
    configSubtitle:
      'Teste cada bandeira com números fictícios válidos no algoritmo de Luhn ou digite diretamente nos campos abaixo.',
    presetsLabel: 'Preencher cartão de teste (números fictícios válidos no Luhn):',
    clearBtn: 'Limpar',
    layoutHorizontal: 'Layout Lado a Lado',
    layoutVertical: 'Layout Vertical',
    toggleMaskCvv: 'Mascarar CVV',
    toggleValidation: 'Exibir Validação',
    toggleSubmit: 'Botão Confirmar',
    initialEvent: 'Digite um número de cartão ou selecione uma bandeira de teste acima',
    evtPresetApplied: 'Cartão de teste aplicado:',
    evtBrandDetected: 'Bandeira detectada:',
    evtSubmitted: 'Cartão validado e confirmado:',
    evtCleared: 'Dados do cartão limpos',
    formHeadingPrefix: 'Formulário Completo Plug-and-Play',
    formSubtitle:
      'Clique no campo CVV para ver o flip 3D automático ou clique diretamente no cartão para virá-lo.',
    badgeValid: 'Cartão Válido (Luhn OK)',
    badgePending: 'Preenchimento pendente',
    standaloneHeadingPrefix: 'Apenas o Cartão 3D Avulso',
    standaloneSubtitle:
      'Use <rss-credit-card> isolado caso já tenha seu próprio formulário (Material, Tailwind, PrimeNG).',
    showFrontBtn: '↺ Mostrar Frente',
    showBackBtn: '↻ Mostrar Verso (CVV)',
    jsonTitle: 'Estado Reativo & Validação em Tempo Real (Signals)',
    snippetFormTitle: 'Formulário completo com flip automático e Luhn (<rss-credit-card-form>)',
    snippetStandaloneTitle: 'Cartão 3D avulso integrado ao seu próprio form (<rss-credit-card>)',
    modeDirectSignal: 'Signal [(value)]',
    emailLabel: 'E-mail do Comprador',
    emailError: 'Informe um e-mail válido.',
    evtSignalSubmitted: 'Checkout validado via Signal Forms:',
    evtReactiveSubmitted: 'Checkout validado via Reactive Forms:',
    snippetSignalFormsTitle: 'Integração com Angular 21 Signal Forms (form() + [formField])',
    snippetReactiveFormsTitle: 'Integração com Angular Reactive Forms (FormGroup + formControlName)',
  },
  i18nTranslate: {
    title: '@rssbr/i18n-translate — Demonstração Interativa',
    lead: 'Internacionalização (i18n) zero-dependency e SSR-safe para Angular com Signals, classes TypeScript por idioma (RssI18nDictionary) com lazy code-splitting, autocompletar na IDE, pluralização nativa (Intl.PluralRules), validação de integridade, interpolação {{param}} e pipe | i18nTranslate.',
    sandboxHeading: 'Sandbox ao Vivo — 1 Classe TypeScript por Idioma (pt.i18n.ts, en.i18n.ts, es.i18n.ts)',
    sandboxSubtitle:
      'pt.i18n.ts é carregado sincronamente e es.i18n.ts só baixa o chunk na memória quando você clica em ES!',
    nextLangBtn: '↻ Próximo (nextLang)',
    toggleLangBtn: '⇄ PT ↔ EN (toggleLang)',
    nameParamLabel: 'Parâmetro Nome',
    countParamLabel: 'Parâmetro Contador',
    loadedFilesLabel: 'Idiomas carregados em memória',
    validateIntegrityBtn: '🛡️ Validar Integridade (validateIntegrity)',
    registerDynamicBtn: '+ Registrar Dicionário em Runtime (registerDictionary)',
    pluralHeading: '🔢 Pluralização Nativa (zero / one / other)',
    pluralSubtitle:
      'Passe { count } para a chave-pai demo.notifications e a lib seleciona automaticamente .zero, .one ou .other via Intl.PluralRules — sem sintaxe ICU.',
    pluralCategoryLabel: 'Categoria resolvida',
    pluralResolvedKeyLabel: 'Chave selecionada',
    jsonTitle: 'Estado Reativo Atual & Catálogo Carregado (Signals)',
    snippetClassFilesTitle: '1. Classes de dicionário por idioma — RssI18nDictionary, RssI18nSchema & RssI18nShape',
    snippetProviderTitle: '2. Registro no app.config.ts — Síncrono, Lazy, Persistência, URL & Sync entre Abas',
    snippetUsageTitle: '3. Uso no Componente — Pipe | i18nTranslate, t(), select(), hasKey(), setLang() & toggleLang()',
    snippetPluralTitle: '4. Pluralização Nativa — Intl.PluralRules (zero / one / other)',
    snippetIntegrityTitle: '5. Validação de Integridade — Chaves Faltantes & Placeholders (Dev + CI)',
    snippetAdvancedTitle: '6. Registro em Runtime (registerDictionary) & Loaders Remotos (basePath / loader API)',
  },
  mediaQuery: {
    title: '@rssbr/media-query — Demonstração Interativa',
    lead: 'Detecção responsiva de breakpoints, dispositivo, entrada touch, orientação e preferências do sistema usando window.matchMedia() nativo — zero-dependency, sem Angular Material/CDK, SSR-safe, com Signals, RxJS e diretivas standalone.',
    inspectorHeading: 'Inspetor ao Vivo (RssMediaQueryService)',
    inspectorSubtitle:
      'Redimensione a janela, abra no celular ou use a ferramenta de inspeção do navegador (F12 → Elementos + Device Toolbar / Renderização) para acompanhar as classes xsmall..xlarge, mobile, touch e orientação no <body> e simular Dark Mode ou Reduced Motion em tempo real.',
    activeBreakpointLabel: 'Breakpoint ativo',
    startMonitorBtn: 'Ativar Monitoramento no <body>',
    stopMonitorBtn: 'Parar Monitoramento no <body>',
    bodyClassesLabel: 'Classes em document.body',
    noClassesApplied: 'nenhuma (monitoramento pausado)',
    directiveHeading: 'Sandbox da Diretiva [rssMediaQuery]',
    directiveSubtitle:
      'Aplica e remove automaticamente as classes CSS no elemento host (acompanhe também ao vivo pela inspeção do navegador em F12 → Elementos) e emite eventos de mudança.',
    applyClassesLabel: 'Aplicar classes CSS',
    applyStateLabel: 'Incluir classes de estado (mobile/touch/orientação)',
    hostClassesLabel: 'Classes no host',
    lastBreakpointLabel: 'mediaQueryChange',
    lastMobileLabel: 'isMobileChange',
    lastTouchLabel: 'isTouchChange',
    lastOrientationLabel: 'orientationChange',
    lastSnapshotLabel: 'snapshotChange',
    featuresHeading: 'Atalhos de Faixa & Presets RssMediaFeature',
    featuresSubtitle:
      'Compare isAtLeast() / isAtMost() e todos os presets pré-definidos prontos para uso (sem precisar escrever media queries CSS manualmente).',
    rangesLabel: 'Helpers de Faixa (isAtLeast / isAtMost)',
    presetsLabel: 'Presets RssMediaFeature ao Vivo (matches)',
    structuralHeading: 'Diretiva *rssMediaIf & Query CSS Customizada',
    structuralSubtitle:
      'Renderização condicional declarativa por breakpoint, preset (ex.: touch) ou qualquer media query CSS livre.',
    mobileBlockText: '📱 Renderizado via *rssMediaIf="[\'XSmall\', \'Small\']" (modo Mobile)',
    desktopBlockText: '🖥️ Renderizado via bloco else (modo Tablet / Desktop)',
    touchDetectedText: '👆 Dispositivo Touch detectado via *rssMediaIf="\'touch\'" — ideal para controles virtuais!',
    touchNotDetectedText: '🖱️ Dispositivo sem ponteiro coarse primário (use DevTools Touch para testar)',
    customQueryLabel: 'Testar media query CSS livre via matches()',
    quickQueriesLabel: 'Testes rápidos',
    customQueryResultLabel: 'Resultado ao vivo',
    jsonTitle: 'Snapshot Reativo Completo (RssMediaQueryService.snapshot())',
    snippetProviderTitle: '1. Configuração global e presets (provideRssMediaQuery)',
    snippetServiceTitle: '2. Uso do RssMediaQueryService — Signals & RxJS',
    snippetDirectiveTitle: '3. Diretiva de atributo [rssMediaQuery]',
    snippetMediaIfTitle: '4. Diretiva estrutural *rssMediaIf (com else & touch)',
  },
  dragDrop: {
    title: '@rssbr/drag-drop — Demonstração Interativa',
    lead: 'Drag-and-drop e arraste livre zero-dependency e SSR-safe com Pointer Events e Signals. Teste arraste livre, handles, limites, snap em grade, drop zones, listas ordenáveis e quadro Kanban conectado.',
    freeDragHeading: '1. Arraste Livre & Drop Zone ([rssDrag] + [rssDragHandle])',
    freeDragSubtitle:
      'Arraste livremente dentro da área limitada, teste trava de eixo, snap em grade e solte os chips na zona com predicado.',
    axisLabel: 'Eixo',
    axisFree: 'Livre',
    gridLabel: 'Grade',
    thresholdLabel: 'Threshold',
    disabledLabel: 'Desabilitado',
    resetBtn: 'Resetar',
    freeTileLabel: 'Arraste Livre',
    handleLabel: 'Handle (puxe aqui)',
    handleHint: 'Apenas a barra acima inicia o arraste.',
    standaloneChipsLabel: 'Chips soltos (rssDragConnectTo)',
    dropZoneTitle: 'Drop Zone',
    onlyHighLabel: 'Aceitar apenas high',
    dropZoneEmpty: 'Arraste um chip aqui...',
    sortableHeading: '2. Lista Ordenável ([rssDropList] + moveItemInArray)',
    sortableSubtitle:
      'Alterne entre vertical e horizontal e veja a linha indicadora exata ao arrastar pelo handle.',
    kanbanHeading: '3. Quadro Kanban Conectado (transferArrayItem)',
    kanbanSubtitle:
      'Reordene dentro da coluna ou transfira entre colunas conectadas com limite WIP opcional.',
    wipLimitLabel: 'Limite WIP (máx 3 em Em Progresso)',
    colBacklog: 'Backlog',
    colInProgress: 'Em Progresso',
    colDone: 'Concluído',
    jsonTitle: 'Último Evento Emitido (JSON)',
    snippetFreeDragTitle: '1. Arraste livre com handle, limite, eixo e grade',
    snippetSortableTitle: '2. Lista ordenável com indicador visual',
    snippetKanbanTitle: '3. Quadro Kanban conectado entre colunas',
    boundaryLabel: 'Limite',
    boundaryStage: 'Stage',
    boundaryViewport: 'Viewport',
    boundaryNone: 'Livre',
    autoTransformLabel: 'Auto transform',
    setPositionBtn: 'Mover (120, 60)',
    customTransformHint: 'Transform customizado via position()',
    liveServiceHeading: 'RssDragDropService (ao vivo)',
    liveServiceStatus: 'Status',
    liveServiceIdle: 'Livre',
    liveServiceDragging: 'Arrastando',
    liveServiceHover: 'Hover',
    liveServiceDropIndex: 'dropIndex',
    liveServiceLists: 'Listas',
    liveServiceEnterExit: 'enter/exit',
    sortingDisabledLabel: 'Bloquear ordem (sortingDisabled)',
    dropDisabledLabel: 'Desabilitar drop (rssDropListDisabled)',
    copyModeLabel: 'Modo cópia (copyArrayItem)',
    snippetDropZoneTitle: '4. Drop zone, predicado, eventos enter/exit e RssDragDropService',
  },
};

const en: PlaygroundDictionary = {
  common: {
    copy: 'Copy',
    copied: 'Copied!',
    zeroDependency: 'Zero-Dependency',
    codeExamples: 'Code Examples',
    lastEvent: 'Last event',
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
    switchLanguage: 'Mudar para Português (PT-BR)',
    signalFormsTab: '⚡ Signal Forms (Angular 21)',
    reactiveFormsTab: '📋 Reactive Forms (FormGroup)',
    formValidBadge: 'Form Valid',
    formInvalidBadge: 'Form Invalid',
    submitFormBtn: 'Submit Form',
    requiredFieldErr: 'Required field.',
  },
  nav: {
    mainNavAria: 'Main navigation',
    toggleMenuAria: 'Toggle libraries menu',
    home: 'Home',
    librariesSection: '@rssbr Libraries',
    linksSection: 'Links',
    backToHome: '← Back to Home',
    packagesOnNpm: 'Packages on npm ↗',
    allRightsReserved: 'All rights reserved.',
    developedBy: 'Developed by',
    mitLicense: 'MIT License',
  },
  welcome: {
    pill: 'Open-Source Angular Suite • @rssbr/*',
    subtitle:
      'Modular, lightweight, production-ready Angular libraries. Explore the interactive playgrounds below to test each package live in your browser.',
    exploreBtn: 'Explore Features →',
    viewGithubBtn: 'View Code on GitHub',
    libsHeading: 'Libraries & Interactive Playgrounds',
    libsLeadPrefix: 'Each package is standalone, published on npm under the',
    libsLeadSuffix: 'scope, and comes with a live playground and copyable code examples.',
    npmBtn: 'Package on npm ↗',
    pillarsHeading: 'Built for Modern Angular',
    pillarsLead: 'Consistent engineering standards applied across every library in the RSS suite.',
    pillars: [
      {
        icon: '⚡',
        title: 'Signals & Zoneless First',
        description:
          'Engineered for modern Angular (17+), with fine-grained Signal reactivity and full Zoneless application compatibility.',
      },
      {
        icon: '🛡️',
        title: 'SSR-Safe & Zero-Bloat',
        description:
          'Built-in Server-Side Rendering guards, lean tree-shakeable APIs (sideEffects: false), and zero unnecessary dependencies.',
      },
      {
        icon: '🧪',
        title: '≥ 95% Coverage & Strict',
        description:
          'Every package runs strict ESLint, strict TypeScript, and automated Vitest + V8 coverage verification before every release.',
      },
      {
        icon: '📦',
        title: 'Production-Ready on npm',
        description:
          'Packaged in Angular Package Format (APF) under @rssbr/* with OIDC Trusted Publishing provenance and bilingual docs.',
      },
    ],
    libs: {
      stateStore: {
        summary:
          'Lightweight reactive state management uniting Signals and RxJS with automatic persistence (localStorage, sessionStorage, or memory), TTL expiration, dynamic context keys, and real-time cross-tab synchronization.',
        highlights: ['Signals + RxJS', 'Auto TTL', 'Cross-Tab Sync', 'Multi-Context'],
      },
      audio: {
        summary:
          'Zero-dependency audio engine supporting both sound files and a native Web Audio API synthesizer (oscillators, ramps, filtered noise), global Signal mute/volume state, action throttling, and 10 ready-to-use presets.',
        highlights: ['Zero-Dependency', 'Web Audio Synth', '10 UI/Retro Presets', 'Throttling'],
      },
      imageViewer: {
        summary:
          'Zero-dependency, SSR-safe image gallery and fullscreen lightbox for Angular, featuring an e-commerce hover magnifier, 5 thumbnail positions, button/scroll zoom, 90° rotation, 60 FPS Pointer Events pan, and keyboard shortcuts.',
        highlights: ['Hover Magnifier', 'Lightbox + Zoom', '60 FPS Pan', 'Zero-Dependency'],
      },
      camera: {
        summary:
          'Zero-dependency, SSR-safe inline & fullscreen WebRTC camera powered by Signals, front/rear camera switching, built-in and dynamic custom overlays (PNG/SVG via overlayUrl or ng-content), countdown timer, torch, and Canvas capture.',
        highlights: ['WebRTC + Signals', 'Custom Overlays', 'Fullscreen + Timer', 'Zero-Dependency'],
      },
      creditCard: {
        summary:
          'Zero-dependency, SSR-safe interactive 3D credit card preview and plug-and-play payment form powered by Signals, automatic brand detection & dynamic color themes (Visa, Mastercard, Elo, Amex, Hipercard, Discover, Diners, JCB), smooth CVV flip, native masks, Luhn validation, and ControlValueAccessor.',
        highlights: ['3D Flip + Brands', 'Luhn Validation', 'ControlValueAccessor', 'Zero-Dependency'],
      },
      i18nTranslate: {
        summary:
          'Zero-dependency, SSR-safe Angular internationalization (i18n) powered by Signals, per-language TypeScript dictionary classes with lazy code-splitting, IDE autocomplete, built-in pluralization (Intl.PluralRules), integrity checks, {{param}} interpolation, fallback, and | i18nTranslate pipe.',
        highlights: ['.ts Class + Autocomplete', 'Built-In Pluralization', 'Dev/CI Integrity', 'Zero-Dependency'],
      },
      mediaQuery: {
        summary:
          'Responsive breakpoint, device, touch, orientation, and system preference detection powered by native window.matchMedia() — zero Angular Material/CDK dependency, SSR-safe, Signals + RxJS, [rssMediaQuery] and *rssMediaIf directives.',
        highlights: ['Zero-Dependency', 'No Material/CDK', 'Signals + Directives', 'Touch & Orientation'],
      },
      dragDrop: {
        summary:
          'Zero-dependency, SSR-safe drag-and-drop and free-drag library powered by Pointer Events and Signals — supports handles, boundaries, grid snapping, drop zones, sortable lists, and connected Kanban boards.',
        highlights: ['Zero-Dependency', 'Free Drag', 'Sortable + Kanban', 'Signals + Touch'],
      },
    },
  },
  stateStore: {
    title: '@rssbr/state-store — Interactive Examples',
    leadPrefix: 'Explore v2.x capabilities: Signals',
    leadAnd: 'and global DI config via',
    leadVia: '',
    tabsAria: 'Usage examples',
    tabs: {
      settings: '1. Preferences & Sync',
      cart: '2. Per-User Cart',
      ttl: '3. Expiration (15s TTL)',
      memory: '4. Memory & Primitive',
    },
    settings: {
      heading: 'User Preferences',
      permanent: '(permanent)',
      notifOn: 'Notifications ON',
      notifOff: 'Notifications OFF',
      usernameLabel: 'Username (updatePartialState):',
      usernamePlaceholder: 'Enter your name',
      themeMetric: 'Theme',
      stateEmissions: 'Emissions',
      selectEmissions: 'Emissions',
      hint1: 'Tip: type in the username field and notice that',
      hint2: 'emits, while',
      hint3: 'does not re-emit thanks to',
      hint4: '. Open this page in another tab and toggle the theme to test',
      switchTo: 'Switch to',
      toggleNotif: 'Toggle Notifications',
      jsonTitle: 'In-Memory State (Raw JSON in localStorage)',
    },
    cart: {
      heading: 'Dynamic Context Keys (customKey)',
      inheritsPrefix: 'Inherits',
      inheritsMid: 'from',
      activeKey: 'Active key:',
      itemsWord: 'items',
      savedTag: 'saved',
      emptyTag: 'empty',
      customKeyLabel: 'Or test another customKey (e.g. 4, 10, tenant-x):',
      customKeyPlaceholder: 'Enter an ID (e.g. 4)',
      applyCustomKey: 'Apply customKey',
      emptyPrefix: 'Cart is empty for',
      emptySuffix: '. Add products above or switch users to see isolated storage keys.',
      removeBtn: 'Remove',
      clearPrefixNote: "(clears 'rss-app' prefix)",
      jsonTitlePrefix: 'Key in sessionStorage:',
      products: [
        { id: 'angular-book', name: 'Angular 21 Guide', price: 89.9 },
        { id: 'rxjs-course', name: 'RxJS + Signals Course', price: 149.0 },
        { id: 'ts-stickers', name: 'TypeScript Sticker Pack', price: 24.5 },
      ],
    },
    ttl: {
      heading: 'Auto-Expiring Filters (TTL)',
      libDefault: '(library default: 7 days)',
      activeBadge: 'Active in Storage',
      expiredBadge: 'Not saved / Expired',
      queryLabel: 'Search query:',
      queryPlaceholder: 'e.g. angular signals',
      categoryLabel: 'Category:',
      catAll: 'All',
      catBooks: 'Books',
      catCourses: 'Courses',
      catTools: 'Tools',
      onlyActive: 'Only active:',
      yes: 'Yes',
      no: 'No',
      checkExpiry: 'Check Expiration (hasCustomKey)',
      jsonTitle: 'Raw payload in localStorage (__rssTtl + expiresAt envelope)',
      msgInitial: 'Edit any filter to persist to localStorage with a 15-second expiration.',
      msgSavedPrefix: 'Saved to localStorage! Expires in',
      msgSavedSuffix: 's from now.',
      msgExpired:
        'TTL expired or no saved entry — stale data was purged and initialState() restored!',
      msgValid: 'Entry is still valid within the TTL window!',
      msgCleared: 'Store cleared from localStorage and restored to initialState().',
    },
    memory: {
      heading: 'Volatile In-Memory Counter',
      primitiveState: 'Primitive state',
      even: 'Even',
      odd: 'Odd',
      currentValue: 'Current value',
      emissionsReceived: 'Emissions received on',
      hint1: 'With',
      hint2: ', the stream',
      hint3: 'starts silent even though',
      hint4: 'is already hydrated at 0. The silent button updates the Signal without emitting on state$.',
      silentBtn: '+1 Silent (emit: false)',
      testPartialGuard: 'Test updatePartialState()',
      resetBtn: 'Reset',
      jsonTitle: "state$ emission history (storage: 'memory')",
      primitiveGuardFallback: 'Caught error when attempting partial merge on a primitive.',
    },
    codeSectionTitle: 'Code for this example',
    codeTitles: {
      settingsStore: 'user-settings.store.ts — Permanent localStorage + syncTabs + Signal selector',
      settingsUsage: 'Component Usage — Signals (state / select) + RxJS (select$)',
      cartStore: 'app.config.ts + cart.store.ts — Global DI Config + Dynamic customKey',
      cartUsage: 'Using customKey — rss-app:1:shopping-cart, rss-app:2:shopping-cart...',
      ttlStore: 'search-filters.store.ts — Automatic Expiration (TTL)',
      ttlUsage: 'Usage — Saving, checking expiration, and clearing',
      memoryStore: 'volatile-counter.store.ts — Memory Storage, Primitive & initialEmit: false',
      memoryUsage: 'Usage — Silent updates and primitive state guard',
    },
  },
  audio: {
    title: '@rssbr/audio — Interactive Playground',
    leadPrefix:
      'Zero-dependency, SSR-safe audio service and Web Audio API synthesizer for Angular with Signals, persisted',
    leadMid: 'and',
    leadSuffix: ', cross-tab sync, action throttling, and built-in presets.',
    globalHeading: 'Global Controls (AudioSettingsService)',
    globalSubtitlePrefix: 'Automatically persisted to',
    globalSubtitleSuffix: 'with cross-tab synchronization.',
    mutedBadge: 'Muted (OFF)',
    activeBadge: 'Sound Active (ON)',
    masterVolume: 'Master Volume:',
    unmute: 'Unmute',
    mute: 'Mute',
    resetSettings: 'Reset Settings',
    lastAction: 'Last action',
    initialLastPlayed: 'No sound played yet',
    presetPlayedPrefix: 'Preset',
    customSynthPlayed: 'Custom synth',
    soundboardHeading: 'Preset Soundboard (AudioPlayerService)',
    soundboardSubtitle:
      'Click any pad to synthesize sounds instantaneously without loading MP3/OGG assets.',
    synthHeading: 'Synthesis Lab (playSynth)',
    synthSubtitle: 'Build a custom tone with an oscillator and exponential frequency ramp.',
    waveLabel: 'Waveform',
    startFreqLabel: 'Start Freq:',
    endFreqLabel: 'End Freq:',
    durationLabel: 'Duration:',
    playCustomBtn: 'Play Custom Sound',
    jsonTitle: 'Persisted Global State (AudioSettingsService.state())',
    snippetProviderTitle: 'Global setup (app.config.ts)',
    snippetServiceTitle: 'Typed audio service extending AudioService<T>',
  },
  imageViewer: {
    title: '@rssbr/image-viewer — Interactive Playground',
    lead: 'Zero-dependency, SSR-safe image gallery, e-commerce hover magnifier, and fullscreen lightbox for Angular with Signals, button/scroll zoom, 90° rotation, 60 FPS Pointer Events pan, and keyboard shortcuts.',
    configHeading: 'Live Configuration',
    configSubtitle:
      'Adjust thumbnail position, viewport size, magnifier zoom scale, and lightbox options in real time.',
    sizeLabel: 'Viewport Size',
    thumbsLabel: 'Thumbnails',
    magPosLabel: 'Zoom Panel',
    magScaleLabel: 'Magnifier Scale:',
    enableMag: 'Hover Magnifier',
    enableLightbox: 'Fullscreen Lightbox',
    enableRotate: '90° Rotation',
    initialEvent: 'Hover over the image to zoom or click to expand',
    evtSelected: 'Image selected:',
    evtLightboxOpened: 'Lightbox opened:',
    evtLightboxClosed: 'Lightbox closed',
    viewerHeadingPrefix: 'Interactive Viewer',
    viewerSubtitle1:
      'Hover over the image to activate the magnifier or click to open the lightbox (shortcuts:',
    viewerSubtitle2: 'and mouse wheel).',
    imageCounter: 'Image',
    dragHeadingPrefix: 'Directive',
    dragHeadingMid: '(',
    dragHeadingSuffix: '-style, Zero-Dependency)',
    dragSub1: 'Drag the card by its header handle',
    dragSub2: 'without depending on',
    dragSub3: 'or Angular Material — with auto-transform, axis locking, and boundary clamping',
    dragFreeAxis: 'Free Axis',
    dragLockX: 'Lock X',
    dragLockY: 'Lock Y',
    dragBoundary: 'Clamp to Boundary',
    dragReset: 'Reset Position',
    dragHandleText: 'Drag from here',
    dragCardDescPrefix: 'Works with mouse and touch via Pointer Events +',
    jsonTitle: 'Current Reactive Viewer State (Signals)',
    snippetUsageTitle: 'Full gallery with magnifier and lightbox (<rss-image-viewer>)',
    snippetDragTitle: 'Standalone [rssDraggable] directive (60 FPS Pointer Events)',
    formsHeading: 'Form Integration (Signal Forms & Reactive Forms)',
    formsSubtitle:
      'Keep the cover photo selected in the gallery above synchronized with Angular 21 Signal Forms or Reactive Forms.',
    productNameLabel: 'Product Name',
    skuLabel: 'SKU Code',
    coverPhotoLabel: 'Cover Photo (Synced with <rss-image-viewer>)',
    selectedCoverPrefix: 'Bound cover:',
    evtSignalSubmitted: 'Product submitted via Signal Forms:',
    evtReactiveSubmitted: 'Product submitted via Reactive Forms:',
    snippetSignalFormsTitle: 'Angular 21 Signal Forms Integration (form() + [formField])',
    snippetReactiveFormsTitle: 'Angular Reactive Forms Integration (FormGroup)',
  },
  camera: {
    title: '@rssbr/camera — Interactive Playground',
    lead: 'Zero-dependency, SSR-safe inline and fullscreen WebRTC camera library for Angular with Signals, camera switching, 11 built-in proportional overlays + custom registerable overlays (overlayUrl / ng-content), countdown timer, torch, and Canvas processing.',
    configHeading: 'Live Configuration',
    configSubtitle1: 'Pick a built-in preset or load a custom registerable overlay (PNG/SVG via',
    configSubtitle2: 'or',
    configSubtitle3: 'projection), plus camera facing mode, timer, and output format.',
    overlayLabel: 'Guide / Overlay',
    facingLabel: 'Camera',
    timerLabel: 'Countdown',
    immediate: 'Immediate (0s)',
    secondsSuffix: 'seconds',
    formatLabel: 'Format',
    overlayGroups: {
      docs: 'Documents & KYC',
      devices: 'Devices & Hardware',
      utils: 'Utilities',
      items: {
        document: 'Document / Receipt (document)',
        cnh: 'Driver License / Photo ID (cnh)',
        card: 'Card / Badge (card)',
        passport: 'Open Passport (passport)',
        selfie: 'Selfie / Face Biometrics (selfie)',
        selfieDocument: 'Selfie + KYC Document (selfie-document)',
        smartphone: 'Smartphone (smartphone)',
        tablet: 'Tablet (tablet)',
        notebook: 'Notebook / Laptop (notebook)',
        qrcode: 'QR Code / Barcode (qrcode)',
        grid: '3×3 Rule of Thirds Grid (grid)',
        none: 'No Overlay (none)',
      },
    },
    customBoxTitle: 'Customizable / Registerable Overlay',
    customBoxSubPrefix:
      'Paste any transparent PNG/SVG URL (e.g. from your backend/CDN) or test with the sample below. When set,',
    customBoxSubSuffix: 'overrides the built-in preset.',
    sampleOverlayBtn: 'Use Sample ID/Badge Overlay',
    clearOverlayBtn: 'Clear Custom Overlay',
    overlayUrlLabel: 'Overlay URL (PNG / SVG)',
    overlayUrlPlaceholder: 'https://... or assets/overlays/my-overlay.png',
    overlayHintLabel: 'Custom Guidance Hint',
    overlayHintPlaceholder: 'e.g. Align the front of the ID card inside the frame',
    specFormatsLabel: 'Supported formats',
    specFormatsValue: 'SVG (recommended), PNG, or WebP with transparent background',
    specDimsLabel: 'Suggested dimensions (PNG/WebP)',
    specDimsLandscape: 'px (landscape)',
    specDimsPortrait: 'px (portrait)',
    specSizeLabel: 'Max weight & safe margin',
    specSizePrefix: 'Up to',
    specSizeSuffix: '% edge breathing room',
    specContrastLabel: 'Contrast & hosting',
    specContrastPrefix: '2–4px bright/accent stroke · Avoid JPEG · URL readable by',
    toggleConfirm: 'Confirm before saving',
    toggleMirror: 'Mirror Selfie',
    toggleShutter: 'Shutter Sound (@rssbr/audio)',
    backToRealCam: '■ Switch Back to Real Camera',
    simulatedCamBtn: '▶ Simulated Camera Mode (No Webcam)',
    openFullscreenBtn: '⛶ Open Fullscreen',
    initialEvent: 'Enable your webcam or use Simulated Camera Mode to test without hardware',
    stageHeadingPrefix: 'Interactive Camera',
    stageSub1: 'Click',
    stageSubActivate: 'Activate Camera',
    stageSub2: 'to use your real webcam (HTTPS/localhost) or use',
    stageSubSim: 'Simulated Camera Mode',
    stageSub3: 'above to test captures and overlays without hardware.',
    capturesCount: 'capture(s)',
    galleryHeadingPrefix: 'Captured Photos (Integrated with',
    gallerySubPrefix: 'Hover to use the magnifier or click to open the lightbox powered by',
    downloadBtn: '⬇ Download Photo',
    clearGalleryBtn: 'Clear Gallery',
    jsonTitle: 'Current Reactive Camera State (Signals)',
    snippetComponentTitle: 'Inline or fullscreen capture with overlay (<rss-camera>)',
    snippetCustomTitle: 'Customizable / registerable overlays (overlayUrl & ng-content)',
    snippetServiceTitle: 'Headless reactive service usage (RssCameraService)',
    captureTitlePrefix: 'Capture',
    captureAltPrefix: 'Captured photo',
    evtShutter: 'Shutter triggered',
    evtConfirmed: 'Photo confirmed:',
    evtWarning: 'Camera warning',
    evtStopped: 'Camera stopped',
    evtFullscreenOpen: 'Camera opened in Fullscreen mode',
    evtFullscreenClosed: 'Fullscreen camera closed',
    evtBackToReal: 'Switching back to real camera',
    evtNoCaptureStream: 'Canvas captureStream is not supported in this browser',
    evtSimulatedActive: 'Simulated Camera active (20 FPS Canvas Stream)',
    evtDownloadStarted: 'Download started:',
    evtSampleApplied: 'Custom overlay (overlayUrl) applied',
    evtCustomCleared: 'Custom overlay cleared (back to preset)',
    evtGalleryCleared: 'Capture gallery cleared',
    sampleHintText: 'Sample registerable overlay (ID / Badge)',
    simulatedCanvasTitle: '@rssbr/camera — Live Simulated Feed',
    formsHeading: 'Form Integration (Signal Forms & Reactive Forms)',
    formsSubtitle:
      'KYC verification form where capturing a photo above automatically fills and validates the photo field.',
    fullNameLabel: 'Full Name',
    docTypeLabel: 'Document Type (Syncs Overlay)',
    photoFieldTitle: 'Document Photo (Required)',
    photoCapturedStatus: 'Photo bound to form and ready to submit',
    photoMissingStatus: 'No photo bound yet — capture with the camera above or attach a sample',
    attachSamplePhotoBtn: 'Attach Sample Photo',
    clearPhotoBtn: 'Remove Photo',
    evtSignalSubmitted: 'KYC validated and submitted via Signal Forms:',
    evtReactiveSubmitted: 'KYC validated and submitted via Reactive Forms:',
    snippetSignalFormsTitle: 'Angular 21 Signal Forms Integration (form() + [formField])',
    snippetReactiveFormsTitle: 'Angular Reactive Forms Integration (FormGroup)',
  },
  creditCard: {
    title: '@rssbr/credit-card — Interactive Playground',
    lead: 'Zero-dependency, SSR-safe interactive 3D credit card preview and plug-and-play payment form for Angular with Signals, automatic brand detection & dynamic themes (Visa, Mastercard, Elo, Amex, Hipercard, Discover, Diners, JCB), smooth CVV 3D flip, native input masks, Luhn validation, and ControlValueAccessor.',
    configHeading: 'Live Configuration & Test Cards',
    configSubtitle:
      'Try each brand with fictitious Luhn-valid test numbers or type directly into the form fields below.',
    presetsLabel: 'Fill test card (fictitious Luhn-valid numbers):',
    clearBtn: 'Clear',
    layoutHorizontal: 'Side-by-Side Layout',
    layoutVertical: 'Vertical Layout',
    toggleMaskCvv: 'Mask CVV',
    toggleValidation: 'Show Validation',
    toggleSubmit: 'Confirm Button',
    initialEvent: 'Type a card number or pick a test brand above to see live detection & 3D flip',
    evtPresetApplied: 'Test card applied:',
    evtBrandDetected: 'Brand detected:',
    evtSubmitted: 'Card validated and confirmed:',
    evtCleared: 'Card fields cleared',
    formHeadingPrefix: 'Plug-and-Play Complete Form',
    formSubtitle:
      'Focus the CVV field to trigger the automatic 3D flip, or click directly on the card to flip it.',
    badgeValid: 'Valid Card (Luhn OK)',
    badgePending: 'Incomplete / Pending',
    standaloneHeadingPrefix: 'Standalone 3D Card Only',
    standaloneSubtitle:
      'Use <rss-credit-card> standalone whenever you already have your own form (Material, Tailwind, PrimeNG).',
    showFrontBtn: '↺ Show Front',
    showBackBtn: '↻ Show Back (CVV)',
    jsonTitle: 'Live Reactive State & Validation (Signals)',
    snippetFormTitle: 'Complete form with auto-flip & Luhn validation (<rss-credit-card-form>)',
    snippetStandaloneTitle: 'Standalone 3D card paired with your own form (<rss-credit-card>)',
    modeDirectSignal: 'Signal [(value)]',
    emailLabel: 'Customer Email',
    emailError: 'Enter a valid email address.',
    evtSignalSubmitted: 'Checkout validated via Signal Forms:',
    evtReactiveSubmitted: 'Checkout validated via Reactive Forms:',
    snippetSignalFormsTitle: 'Angular 21 Signal Forms Integration (form() + [formField])',
    snippetReactiveFormsTitle: 'Angular Reactive Forms Integration (FormGroup + formControlName)',
  },
  i18nTranslate: {
    title: '@rssbr/i18n-translate — Interactive Playground',
    lead: 'Zero-dependency, SSR-safe Angular internationalization (i18n) powered by Signals, per-language TypeScript dictionary classes (RssI18nDictionary) with lazy code-splitting, IDE autocomplete, built-in pluralization (Intl.PluralRules), integrity checks, {{param}} interpolation, and | i18nTranslate pipe.',
    sandboxHeading: 'Live Sandbox — 1 TypeScript Class per Language (pt.i18n.ts, en.i18n.ts, es.i18n.ts)',
    sandboxSubtitle:
      'pt.i18n.ts loads synchronously while es.i18n.ts only fetches its lazy JS chunk the first time you click ES!',
    nextLangBtn: '↻ Next (nextLang)',
    toggleLangBtn: '⇄ PT ↔ EN (toggleLang)',
    nameParamLabel: 'Name Parameter',
    countParamLabel: 'Count Parameter',
    loadedFilesLabel: 'Loaded languages in memory',
    validateIntegrityBtn: '🛡️ Validate Integrity (validateIntegrity)',
    registerDynamicBtn: '+ Register Runtime Dictionary (registerDictionary)',
    pluralHeading: '🔢 Built-In Pluralization (zero / one / other)',
    pluralSubtitle:
      'Pass { count } to the parent key demo.notifications and the library resolves .zero, .one, or .other via Intl.PluralRules — no ICU syntax required.',
    pluralCategoryLabel: 'Resolved category',
    pluralResolvedKeyLabel: 'Selected key',
    jsonTitle: 'Live Reactive State & Loaded Dictionary (Signals)',
    snippetClassFilesTitle: '1. Per-language dictionary classes — RssI18nDictionary, RssI18nSchema & RssI18nShape',
    snippetProviderTitle: '2. Setup in app.config.ts — Sync, Lazy, Storage, URL & Cross-Tab Sync',
    snippetUsageTitle: '3. Component Usage — | i18nTranslate Pipe, t(), select(), hasKey(), setLang() & toggleLang()',
    snippetPluralTitle: '4. Built-In Pluralization — Intl.PluralRules (zero / one / other)',
    snippetIntegrityTitle: '5. Dictionary Integrity Check — Missing Keys & Placeholders (Dev + CI)',
    snippetAdvancedTitle: '6. Runtime Registration (registerDictionary) & Remote Loaders (basePath / API loader)',
  },
  mediaQuery: {
    title: '@rssbr/media-query — Interactive Playground',
    lead: 'Responsive breakpoint, device, touch input, orientation, and system preference detection powered by native window.matchMedia() — zero-dependency, no Angular Material/CDK, SSR-safe, with Signals, RxJS, and standalone directives.',
    inspectorHeading: 'Live Inspector (RssMediaQueryService)',
    inspectorSubtitle:
      'Resize your browser window, open on mobile, or use Browser DevTools (F12 → Elements + Device Toolbar / Rendering) to inspect live xsmall..xlarge, mobile, touch, and orientation classes on <body> and emulate Dark Mode or Reduced Motion.',
    activeBreakpointLabel: 'Active breakpoint',
    startMonitorBtn: 'Start <body> Monitoring',
    stopMonitorBtn: 'Stop <body> Monitoring',
    bodyClassesLabel: 'Classes on document.body',
    noClassesApplied: 'none (monitoring paused)',
    directiveHeading: '[rssMediaQuery] Directive Sandbox',
    directiveSubtitle:
      'Automatically syncs responsive CSS classes onto the host element (also inspectable live in Browser DevTools under F12 → Elements) and emits change outputs.',
    applyClassesLabel: 'Apply CSS classes',
    applyStateLabel: 'Include state classes (mobile/touch/orientation)',
    hostClassesLabel: 'Host classes',
    lastBreakpointLabel: 'mediaQueryChange',
    lastMobileLabel: 'isMobileChange',
    lastTouchLabel: 'isTouchChange',
    lastOrientationLabel: 'orientationChange',
    lastSnapshotLabel: 'snapshotChange',
    featuresHeading: 'Range Helpers & RssMediaFeature Presets',
    featuresSubtitle:
      'Live evaluation of isAtLeast() / isAtMost() and built-in presets ready to use without hand-writing CSS media queries.',
    rangesLabel: 'Range Helpers (isAtLeast / isAtMost)',
    presetsLabel: 'Live RssMediaFeature Presets (matches)',
    structuralHeading: '*rssMediaIf Directive & Custom CSS Query',
    structuralSubtitle:
      'Declarative conditional rendering by breakpoint, preset (e.g. touch), or any freeform CSS media query.',
    mobileBlockText: '📱 Rendered via *rssMediaIf="[\'XSmall\', \'Small\']" (Mobile mode)',
    desktopBlockText: '🖥️ Rendered via else template (Tablet / Desktop mode)',
    touchDetectedText: '👆 Touch device detected via *rssMediaIf="\'touch\'" — ideal for virtual game controls!',
    touchNotDetectedText: '🖱️ No coarse pointer detected (enable DevTools device/touch mode to preview)',
    customQueryLabel: 'Test any custom CSS media query via matches()',
    quickQueriesLabel: 'Quick presets',
    customQueryResultLabel: 'Live result',
    jsonTitle: 'Full Reactive Snapshot (RssMediaQueryService.snapshot())',
    snippetProviderTitle: '1. Global configuration & presets (provideRssMediaQuery)',
    snippetServiceTitle: '2. Using RssMediaQueryService — Signals & RxJS',
    snippetDirectiveTitle: '3. Attribute directive [rssMediaQuery]',
    snippetMediaIfTitle: '4. Structural directive *rssMediaIf (with else & touch)',
  },
  dragDrop: {
    title: '@rssbr/drag-drop — Interactive Playground',
    lead: 'Zero-dependency, SSR-safe drag-and-drop & free-drag powered by Pointer Events and Signals. Try free dragging, handles, boundaries, grid snapping, drop zones, sortable lists, and connected Kanban columns.',
    freeDragHeading: '1. Free Drag & Drop Zone ([rssDrag] + [rssDragHandle])',
    freeDragSubtitle:
      'Drag freely inside the bounded stage, toggle axis lock or grid snapping, and drop standalone chips into the predicate zone.',
    axisLabel: 'Axis',
    axisFree: 'Free',
    gridLabel: 'Grid',
    thresholdLabel: 'Threshold',
    disabledLabel: 'Disabled',
    resetBtn: 'Reset',
    freeTileLabel: 'Free Drag',
    handleLabel: 'Handle (grab here)',
    handleHint: 'Only the header bar initiates dragging.',
    standaloneChipsLabel: 'Standalone chips (rssDragConnectTo)',
    dropZoneTitle: 'Drop Zone',
    onlyHighLabel: 'High priority only',
    dropZoneEmpty: 'Drop a chip here...',
    sortableHeading: '2. Sortable List ([rssDropList] + moveItemInArray)',
    sortableSubtitle:
      'Switch between vertical and horizontal orientations and watch the live insertion indicator line.',
    kanbanHeading: '3. Connected Kanban Board (transferArrayItem)',
    kanbanSubtitle:
      'Reorder within a column or transfer cards across connected columns with an optional WIP limit.',
    wipLimitLabel: 'WIP limit (max 3 in In Progress)',
    colBacklog: 'Backlog',
    colInProgress: 'In Progress',
    colDone: 'Done',
    jsonTitle: 'Last Emitted Event (JSON)',
    snippetFreeDragTitle: '1. Free drag with handle, boundary, axis & grid',
    snippetSortableTitle: '2. Sortable list with visual drop indicator',
    snippetKanbanTitle: '3. Connected Kanban board transfers',
    boundaryLabel: 'Boundary',
    boundaryStage: 'Stage',
    boundaryViewport: 'Viewport',
    boundaryNone: 'None',
    autoTransformLabel: 'Auto transform',
    setPositionBtn: 'Move (120, 60)',
    customTransformHint: 'Custom transform via position()',
    liveServiceHeading: 'RssDragDropService (live)',
    liveServiceStatus: 'Status',
    liveServiceIdle: 'Idle',
    liveServiceDragging: 'Dragging',
    liveServiceHover: 'Hover',
    liveServiceDropIndex: 'dropIndex',
    liveServiceLists: 'Lists',
    liveServiceEnterExit: 'enter/exit',
    sortingDisabledLabel: 'Lock order (sortingDisabled)',
    dropDisabledLabel: 'Disable drop (rssDropListDisabled)',
    copyModeLabel: 'Copy mode (copyArrayItem)',
    snippetDropZoneTitle: '4. Drop zone, predicate, enter/exit events & RssDragDropService',
  },
};

export const PLAYGROUND_DICTIONARY: Readonly<Record<PlaygroundLang, PlaygroundDictionary>> = {
  pt,
  en,
};
