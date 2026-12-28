# Guia de Contribuição e Release

Este documento descreve o fluxo de qualidade e publicação das bibliotecas da suíte `@rssbr/*`: **`@rssbr/state-store`**, **`@rssbr/audio`**, **`@rssbr/image-viewer`** e **`@rssbr/camera`**.

---

## Estratégia de Branches

| Branch | Linha | Dist-tag npm | Angular suportado |
| :--- | :--- | :---: | :--- |
| **`master`** | `2.x` (`@rssbr/state-store`) · `1.x` (`@rssbr/audio`, `@rssbr/image-viewer`, `@rssbr/camera`) | `latest` | `>= 17.0.0 < 23.0.0` (Signals) |
| **`v1.x`** | `1.x` (`@rssbr/state-store`, manutenção) | `v1-lts` | `13.x – 21.x` (RxJS) |

---

## Verificação Local Obrigatória

Antes de abrir PR ou gerar uma release, execute:

```bash
npm run lint
npm run test:coverage:rss-state-store
npm run test:coverage:rss-audio
npm run test:coverage:rss-image-viewer
npm run test:coverage:rss-camera
npx ng test --watch=false
npm run build:lib:rss-state-store
npm run build:lib:rss-audio
npm run build:lib:rss-image-viewer
npm run build:lib:rss-camera
npm run build:gh-pages
```

---

## Processo de Release (Monorepo Inteligente)

A publicação de **todas as bibliotecas** é automatizada por um único workflow: [`.github/workflows/publish-lib.yml`](./.github/workflows/publish-lib.yml).

Ao receber qualquer tag **`v*`** (ou execução manual via `workflow_dispatch`), o workflow verifica automaticamente no registro npm se a versão declarada no `package.json` de cada biblioteca já existe:
- **Se a versão já estiver publicada no npm:** a biblioteca é **pulada** com segurança.
- **Se a versão for nova:** executa `lint` → `test:coverage` → `update-readme` → `build` → `npm publish --provenance` apenas para a(s) biblioteca(s) alterada(s), e no final sincroniza os READMEs em um único commit.

### Passo 1: Atualizar Versão e Changelog

1. Atualize `"version"` apenas na(s) biblioteca(s) que receberam alterações (`projects/<lib>/package.json`) seguindo [SemVer](https://semver.org/lang/pt-BR/).
2. *(Opcional)* Atualize também `"version"` no `package.json` raiz do monorepo se desejar refletir a nova tag no rodapé do site demo.
3. Documente as mudanças no [`CHANGELOG.md`](./CHANGELOG.md).

### Passo 2: Commit, Tag e Push

```bash
git add .
git commit -m "release: v2.2.1"
git tag v2.2.1
git push origin master
git push origin v2.2.1
```

> Para patches de manutenção da linha `1.x` do `@rssbr/state-store`, faça o mesmo fluxo na branch `v1.x` (ex.: `v1.2.2`). O workflow detecta automaticamente versões `1.*`, publica com `--tag v1-lts` (sem sobrescrever `latest`) e pula as bibliotecas que não existirem nessa branch.

---

## Primeira Publicação de uma Nova Biblioteca no npm

Como o **Trusted Publishing (OIDC)** do npm só pode ser configurado depois que o pacote existe no registro, para a **primeira publicação** de um novo pacote (ex.: `@rssbr/camera@1.0.0`):

```bash
npm login --registry=https://registry.npmjs.org/
npm run build:lib:rss-camera
cd dist/rss-camera
npm publish --access public --registry=https://registry.npmjs.org/
```

Depois que o pacote existir no npm:
1. Acesse `https://www.npmjs.com/package/@rssbr/<pacote>/access` → **Trusted Publisher → GitHub Actions**.
2. Vincule o repositório `rodrigossbr/rss-angular-libs` ao workflow **`publish-lib.yml`**.
3. A partir daí, todas as versões seguintes de todas as libs são publicadas automaticamente por tags `v*` ou `workflow_dispatch` via `publish-lib.yml` (sem `NPM_TOKEN`), publicando somente a(s) lib(s) cuja versão mudou.
