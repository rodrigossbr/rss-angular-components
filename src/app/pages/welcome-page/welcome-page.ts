import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import audioPkg from '../../../../projects/rss-audio/package.json';
import cameraPkg from '../../../../projects/rss-camera/package.json';
import imageViewerPkg from '../../../../projects/rss-image-viewer/package.json';
import stateStorePkg from '../../../../projects/rss-state-store/package.json';

interface LibraryCard {
  readonly id: string;
  readonly title: string;
  readonly packageName: string;
  readonly version: string;
  readonly icon: string;
  readonly route: string;
  readonly npmUrl: string;
  readonly installCmd: string;
  readonly summary: string;
  readonly highlights: readonly string[];
}

interface PillarCard {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
}

@Component({
  selector: 'app-welcome-page',
  imports: [NgOptimizedImage, RouterLink],
  templateUrl: './welcome-page.html',
  styleUrl: './welcome-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomePage {
  protected readonly copiedId = signal<string | null>(null);

  protected readonly pillars: readonly PillarCard[] = [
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
  ];

  protected readonly libraries: readonly LibraryCard[] = [
    {
      id: 'state-store',
      title: 'State Store',
      packageName: '@rssbr/state-store',
      version: stateStorePkg.version,
      icon: 'img/state-store-icon.png',
      route: '/state-store',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/state-store',
      installCmd: 'npm install @rssbr/state-store',
      summary:
        'Gerenciamento de estado reativo leve que une Signals e RxJS com persistência automática (localStorage, sessionStorage ou memória), expiração por TTL, chaves dinâmicas por contexto e sincronização em tempo real entre abas.',
      highlights: ['Signals + RxJS', 'TTL Automático', 'Sync entre Abas', 'Multi-Contexto'],
    },
    {
      id: 'audio',
      title: 'Audio',
      packageName: '@rssbr/audio',
      version: audioPkg.version,
      icon: 'img/audio-icon.png',
      route: '/audio',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/audio',
      installCmd: 'npm install @rssbr/audio',
      summary:
        'Motor de áudio zero-dependency com suporte híbrido para arquivos de som e sintetizador Web Audio API nativo (osciladores, rampas e ruído filtrado), controle global de mute/volume com Signals, throttling por ação e 10 presets prontos.',
      highlights: ['Zero-Dependency', 'Web Audio Synth', '10 Presets UI/Retro', 'Throttling'],
    },
    {
      id: 'image-viewer',
      title: 'Image Viewer',
      packageName: '@rssbr/image-viewer',
      version: imageViewerPkg.version,
      icon: 'img/image-viewer-icon.png',
      route: '/image-viewer',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/image-viewer',
      installCmd: 'npm install @rssbr/image-viewer',
      summary:
        'Visualizador de imagens e lightbox zero-dependency e SSR-safe para Angular, com lupa magnifier estilo e-commerce no hover, miniaturas em 5 posições, zoom por botão/scroll, rotação 90°, pan a 60 FPS com Pointer Events e atalhos de teclado.',
      highlights: ['Lupa no Hover', 'Lightbox + Zoom', 'Pan 60 FPS', 'Zero-Dependency'],
    },
    {
      id: 'camera',
      title: 'Camera',
      packageName: '@rssbr/camera',
      version: cameraPkg.version,
      icon: 'img/camera-icon.png',
      route: '/camera',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/camera',
      installCmd: 'npm install @rssbr/camera',
      summary:
        'Câmera WebRTC inline e tela cheia zero-dependency e SSR-safe com Signals, troca de câmeras frontal/traseira, molduras prontas e cadastráveis (PNG/SVG via overlayUrl ou ng-content), temporizador, lanterna e processamento Canvas.',
      highlights: ['WebRTC + Signals', 'Molduras Custom', 'Tela Cheia + Timer', 'Zero-Dependency'],
    },
  ];

  protected copyInstall(lib: LibraryCard): void {
    const clipboard =
      typeof navigator !== 'undefined' ? (navigator as Partial<Navigator>).clipboard : undefined;
    if (clipboard) {
      void clipboard.writeText(lib.installCmd).catch(() => undefined);
    }
    this.copiedId.set(lib.id);
    setTimeout(() => {
      if (this.copiedId() === lib.id) {
        this.copiedId.set(null);
      }
    }, 1800);
  }
}
