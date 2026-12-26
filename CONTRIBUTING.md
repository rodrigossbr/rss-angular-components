# Guia de Contribuição e Release

Este documento descreve o fluxo de qualidade e publicação das bibliotecas `@rssbr/state-store` e `@rssbr/audio`.

---

## Estratégia de Branches

| Branch | Linha | Dist-tag npm | Angular suportado |
| :--- | :--- | :---: | :--- |
| **`master`** | `2.x` (ativa) | `latest` | `>= 17.0.0 < 23.0.0` (Signals + RxJS) |
| **`v1.x`** | `1.x` (manutenção) | `v1-lts` | `13.x – 21.x` (RxJS) |

---

## Verificação Local Obrigatória

Antes de abrir PR ou gerar uma release, execute:

```bash
npm run lint:lib:rss-state-store
npm run test:coverage:rss-state-store
npx ng test --watch=false
npm run build:lib:rss-state-store
npm run build
```

---

## Processo de Release

O processo é automatizado via GitHub Actions ([`.github/workflows/publish-lib.yml`](./.github/workflows/publish-lib.yml)).

### Passo 1: Atualizar Versão e Changelog

1. Atualize `"version"` em `projects/rss-state-store/package.json` seguindo [SemVer](https://semver.org/lang/pt-BR/):
   - **MAJOR** (`1.x.x` → `2.0.0`): breaking changes.
   - **MINOR** (`2.0.x` → `2.1.0`): novas funcionalidades retrocompatíveis.
   - **PATCH** (`2.0.0` → `2.0.1` ou `1.2.1` → `1.2.2` na branch `v1.x`): correções de bugs.
2. Documente as mudanças no [`CHANGELOG.md`](./CHANGELOG.md).
3. *(Opcional)* Atualize os badges de versão localmente com `npm run update-readme:lib:rss-state-store`.

### Passo 2: Commit, Tag e Push

A tag Git **deve corresponder exatamente** à versão em `projects/rss-state-store/package.json` prefixada com `v` (o workflow valida e aborta em caso de divergência):

```bash
git add .
git commit -m "release: v2.0.0"
git tag v2.0.0
git push origin master
git push origin v2.0.0
```

> Para patches de manutenção da linha `1.x`, faça o mesmo fluxo na branch `v1.x` (ex.: `v1.2.2`). O workflow detecta automaticamente versões `1.*`, publica com `--tag v1-lts` (sem sobrescrever `latest`) e envia eventuais atualizações de README para `v1.x`.

### O que o CI/CD faz automaticamente

Ao receber a tag `v*`, o workflow `publish-lib.yml`:
1. Valida correspondência entre a tag Git e `package.json` e define o canal (`latest`/`master` ou `v1-lts`/`v1.x`).
2. Instala dependências com `npm ci` (Node 22).
3. Executa o ESLint estrito (`lint:lib:rss-state-store`).
4. Executa os testes unitários exigindo os thresholds de cobertura (`test:coverage:rss-state-store`).
5. Atualiza as versões nos READMEs e compila o pacote APF (`build:lib:rss-state-store`).
6. Publica no npm via **Trusted Publishing (OIDC)** com `--provenance` na dist-tag correta (sem necessidade de `NPM_TOKEN`).
7. Faz commit/push dos READMEs apenas se houver alterações pendentes.

---

## Processo de Release — `@rssbr/audio`

O workflow dedicado é [`.github/workflows/publish-audio.yml`](./.github/workflows/publish-audio.yml), disparado por tags `audio-v*` (ex.: `audio-v1.0.0`).

### Primeira publicação no npm (criação do pacote)

Como o **Trusted Publishing (OIDC)** do npm só pode ser configurado depois que o pacote já existe no registro, a primeira publicação (`1.0.0`) deve ser feita localmente autenticado no npm:

```bash
npm login
npm run publish:lib:rss-audio
```

Após a primeira publicação:
1. Acesse `https://www.npmjs.com/package/@rssbr/audio/access` → **Publishing access / Trusted Publisher**.
2. Adicione o repositório `rodrigossbr/rss-angular-components` com o workflow `publish-audio.yml`.

### Releases seguintes (100% automatizadas via GitHub Actions)

```bash
git add .
git commit -m "release(audio): audio-v1.0.1"
git tag audio-v1.0.1
git push origin master
git push origin audio-v1.0.1
```
