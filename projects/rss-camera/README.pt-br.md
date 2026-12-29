<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-camera/logo.png" alt="@rssbr/camera" width="180" />
</div>

# @rssbr/camera 📷

![npm version](https://img.shields.io/badge/version-1.0.2-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/camera-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/camera)
[![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/camera?lang=pt)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-camera/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-camera/README.md">Read in English</a></p>

Biblioteca Angular zero-dependency e SSR-safe para **câmera WebRTC e captura em tela cheia** com **Signals**, troca de câmeras frontal/traseira e múltiplos dispositivos, **11 molduras proporcionais embutidas** + overlays cadastráveis via `overlayUrl` e `ng-content`, temporizador com contagem regressiva, efeito flash, lanterna, pré-visualização com confirmação e processamento via Canvas (`RssImageProcessorService`).

## Recursos

- **Zero dependências em runtime** (apenas `@angular/core` e `@angular/common >=17.0.0 <23.0.0` — sem Angular Material nem CDK).
- **Modos Inline e Tela Cheia (`<rss-camera>`):** incorpore em qualquer layout ou ative `[fullscreen]="true"` para um modal declarativo em tela cheia (sem `ComponentFactoryResolver` nem vazamentos de memória).
- **Serviço Headless Reativo (`RssCameraService`):** expõe `status`, `devices`, `activeDeviceId`, `facingMode`, `orientation`, `torchSupported`, `torchEnabled` e `error` via Signals com liberação automática das tracks no `DestroyRef`.
- **11 Molduras Proporcionais Embutidas (`<rss-camera-overlay>`):** templates prontos para **Documentos & KYC** (`document`, `cnh`, `card`, `passport`, `selfie`, `selfie-document`), **Dispositivos & Eletrônicos** (`smartphone`, `tablet`, `notebook`) e **Utilitários** (`qrcode`, `grid`), além de imagem cadastrável (`overlayUrl`) ou projeção livre (`ng-content`).
- **Processamento em Canvas (`RssImageProcessorService`):** gera `RssCameraCapture` (`dataUrl`, `blob`, `width`, `height`, `mimeType`, `timestamp`) em `image/jpeg`, `image/png` ou `image/webp` com recorte proporcional, redimensionamento e espelhamento de selfie.
- **Acessível & SSR-Safe:** controles SVG inline, atalhos de teclado (`Espaço`/`Enter` para fotografar, `Esc` para fechar em tela cheia), proteção `isPlatformBrowser` e variáveis CSS (`--rss-cam-*`).

## Instalação

```bash
npm install @rssbr/camera
```

## Uso Rápido

```ts
import { Component, signal } from '@angular/core';
import { RssCameraCapture, RssCameraComponent } from '@rssbr/camera';

@Component({
  selector: 'app-captura-documento',
  imports: [RssCameraComponent],
  template: `
    <rss-camera
      [fullscreen]="false"
      [(facingMode)]="facingMode"
      overlay="document"
      [countdownSeconds]="3"
      [requireConfirmation]="true"
      imageFormat="image/jpeg"
      (captured)="onCaptured($event)"
    />
  `,
})
export class CapturaDocumentoComponent {
  protected readonly facingMode = signal<'environment' | 'user'>('environment');

  protected onCaptured(shot: RssCameraCapture): void {
    console.log('Foto capturada:', shot.width, shot.height, shot.blob);
  }
}
```

## Inputs & Outputs (`<rss-camera>`)

| Nome | Tipo | Assinatura | Padrão | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `fullscreen` | `input` | `boolean` | `false` | Renderiza a câmera em modo modal fixo ocupando toda a tela. |
| `autoStart` | `input` | `boolean` | `false` | Solicita acesso à câmera automaticamente ao inicializar o componente. |
| `facingMode` | `model` | `'environment' \| 'user'` | `'environment'` | Direção da lente com two-way binding (`[(facingMode)]`). |
| `overlay` | `input` | `'none' \| 'document' \| 'cnh' \| 'card' \| 'passport' \| 'selfie' \| 'selfie-document' \| 'smartphone' \| 'tablet' \| 'notebook' \| 'qrcode' \| 'grid'` | `'none'` | Moldura proporcional embutida renderizada sobre o vídeo ao vivo. |
| `overlayUrl` | `input` | `string \| null` | `null` | URL opcional de moldura customizada/cadastrável (SVG, PNG ou WebP). |
| `overlayHint` | `input` | `string \| null` | `null` | Texto flutuante customizado (sobrescreve a instrução padrão da moldura). |
| `mirrorFrontCamera` | `input` | `boolean` | `true` | Espelha horizontalmente o preview e a foto capturada na câmera `'user'`. |
| `requireConfirmation` | `input` | `boolean` | `true` | Exibe etapa *Refazer / Confirmar* antes de emitir `captured`. |
| `countdownSeconds` | `input` | `number` | `0` | Contagem regressiva em segundos antes da captura (`0` = imediato). |
| `imageFormat` | `input` | `'image/jpeg' \| 'image/png' \| 'image/webp'` | `'image/jpeg'` | Tipo MIME da imagem gerada. |
| `imageQuality` | `input` | `number` | `0.88` | Qualidade de compressão (`0.1` a `1.0`). |
| `maxWidth` / `maxHeight` | `input` | `number` | `1280` | Dimensões máximas de saída (proporção preservada). |
| `captured` | `output` | `RssCameraCapture` | — | Emitido ao confirmar a foto (ou imediatamente se `requireConfirmation` for `false`). |
| `shutter` | `output` | `void` | — | Emitido no instante exato do disparo (ideal para integrar com `@rssbr/audio`). |
| `stopped` | `output` | `void` | — | Emitido quando o stream ativo da câmera é encerrado. |
| `cameraError` | `output` | `RssCameraError` | — | Emitido em caso de permissão negada, falta de hardware ou erro de mídia. |
| `closed` | `output` | `void` | — | Emitido quando o usuário fecha a câmera. |

## Molduras Personalizáveis e Cadastráveis

As molduras **não** se limitam aos 11 templates embutidos (`document`, `cnh`, `card`, `passport`, `selfie`, `selfie-document`, `smartphone`, `tablet`, `notebook`, `qrcode`, `grid`). Você pode cadastrar ou personalizar qualquer guia de enquadramento de duas formas extras:

1. **Moldura cadastrável / dinâmica via SVG, PNG ou WebP (`[overlayUrl]` + `[overlayHint]`):** carregue qualquer máscara transparente vinda do banco de dados, API, CDN ou pasta `assets` (ex.: CNH frente/verso, equipamento específico, vistoria de veículo):

```html
<rss-camera
  [overlayUrl]="tipoDocumento.molduraUrl"
  [overlayHint]="tipoDocumento.instrucao"
  (captured)="onCaptured($event)"
/>
```

2. **Projeção livre de template (`ng-content`):** projete qualquer HTML, SVG ou componente Angular diretamente dentro de `<rss-camera>`:

```html
<rss-camera overlay="none" (captured)="onCaptured($event)">
  <div class="minha-guia-customizada">Alinhe o código de barras aqui</div>
</rss-camera>
```

### Especificações para Imagens de Moldura (`overlayUrl`)

Também exportadas programaticamente via `RSS_CAMERA_OVERLAY_SPECS`:

| Requisito | Recomendação |
| :--- | :--- |
| **Formatos aceitos** | **SVG** (recomendado — nitidez perfeita em qualquer tela), **PNG** ou **WebP** com fundo transparente (canal alfa). Evite JPEG. |
| **Resolução sugerida** | `1280×720 px` (paisagem 16:9) ou `1080×1920 px` (retrato 9:16), renderizada com `object-fit: contain`. |
| **Peso máximo** | Até **150 KB** para PNG/WebP (em SVG costuma ficar `< 10 KB`). |
| **Área de respiro (Safe Zone)** | Manter **15% de margem livre** nas bordas (topo reservado para o badge `overlayHint` e base para os controles). |
| **Traço e contraste** | Linhas de **2 a 4 px** em cores claras/destaque (branco, ciano, esmeralda) para boa leitura em ambientes claros e escuros. |
| **Hospedagem / CORS** | URLs em CDN ou API externa devem permitir carregamento padrão em `<img>` (sem bloqueio `Cross-Origin-Resource-Policy`). |

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-camera/LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
