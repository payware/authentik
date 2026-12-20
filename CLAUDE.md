@AGENTS.md

# payware fork notes

## Purpose
Fork of `goauthentik/authentik` (the upstream Authentik SSO/IdP project). We carry payware-specific patches here and build a custom Docker image that the `authentik/` deployment runs.

This is upstream code with our patches on top, **not** a payware-built project. Treat the bulk of the codebase as third-party. Upstream's own agent guide is `AGENTS.md`, loaded by the line above.

## Stack
Multi-language monorepo (upstream):
- **Python / Django** - core authentik server (`authentik/`)
- **Rust** - the core binary (`src/`, `packages/ak-*`), compiled in the image since 2026.x
- **Go** - outpost services (`cmd/`, `internal/`)
- **TypeScript** - web UI (`web/`) and the API client (`packages/client-ts`, in the repo)
- **Docker** - `lifecycle/container/Dockerfile`, default stage `final`

## Remote setup (conventional)
| Remote     | URL                                             | Role                       |
|------------|-------------------------------------------------|----------------------------|
| `origin`   | `git@github.com:payware/authentik.git`          | Our fork                   |
| `upstream` | `https://github.com/goauthentik/authentik.git`  | Upstream Authentik         |

## Branching strategy
- Branches named `version/<upstream-version>-bg` (the `bg` suffix marks payware-customized release branches with Bulgarian language support and our other patches).
- Currently active: `version/2026.11.1-bg`, the payware patches ported onto upstream `version/2026.11.1` as one commit (2026-12-20). Previous: `version/2025.12.0-rc3-bg`, where the 32 original commits are.
- When upstream cuts a new release we want to deploy, we create a new `version/<n>-bg` branch from upstream's release tag and port our patches.
- authentik refuses to skip a minor version on upgrade: a running instance goes through every release family in between (2025.12 -> 2026.2 -> 2026.5 -> 2026.8 -> 2026.11), each on upstream's own image, before our image of the new version.

Inspect the patch surface for the active branch:
```bash
git diff --stat version/2026.11.1 version/2026.11.1-bg
```

## What we patch
- **CI/CD**: upstream workflows removed; `.github/workflows/build-docker.yml` builds amd64 and arm64 on native runners and publishes `ghcr.io/payware/authentik`.
- **Language links**: the flow pages show English | Български | Español links (`web/src/elements/locale/ak-locale-links.*`) instead of upstream's dropdown; a click uses upstream's cookie-and-reload switch. The locale lists in the UI are limited to those three (`web/src/common/ui/locale/format.ts`).
- **Translations of blueprint texts**: flow titles, primary actions and prompt labels, placeholders and help texts set in our blueprints reach the page in English; `translateFlowTitle`, `translatePrimaryAction` and `translatePrompt*` map them to message ids with BG and ES targets in the `payware` region at the end of `web/xliff/*.xlf`. Upstream's own Bulgarian translation (web and `locale/bg_BG`) is the base.
- **UI switches** read from the brand's `attributes.settings` (`authentik/blueprints/payware/30-brand.yaml`): `enabledFeatures.libraryTitle` and `appGroupHeaders` on the library page, and `userSettingsTabs` per user settings tab (MFA and tokens share upstream's Credentials tab).
- **Six-digit codes submit themselves** (TOTP, SMS, email) on the code stage.
- **Impersonation reason in the session** (`SESSION_KEY_IMPERSONATE_REASON`, `authentik/core/middleware.py`), for the payware-impersonation-scope mapping.
- **Partner group auto-assignment** from user attributes (`authentik/core/signals.py`), and a rollback of idle transactions in `lifecycle/migrate.py`.
- WebAuthn device label; `docker-compose.dev.yml` and `web/rebuild-translations.sh` for translation work.

## Image build / publish
A push to `version/*` builds and tags:
```
ghcr.io/payware/authentik:version-<branch>-<sha>
ghcr.io/payware/authentik:sha-<sha>
ghcr.io/payware/authentik:bg-latest
```
Production does **not** run `bg-latest`: `authentik/docker-compose.yml` pins the image by tag and digest, and an upgrade is an edit of both lines there. `bg-latest` only marks the newest build.

## Cross-repo links
- **Image consumed by** -> `authentik/` (deployment repo, runs the resulting image with our blueprints + email templates + bcrypt-hasher settings).
- **Tokens issued to** -> `server/`, `portal/`, `vpos/` (apps registered in `authentik/blueprints/payware/50-applications.yaml`).

## Heads-up
- **Don't mass-refactor third-party code.** Limit changes to the patch surface above unless explicitly asked.
- When porting to a new upstream version, watch: the web translation files, the language links (upstream reworks locale handling often), the library and user settings views, `build-docker.yml`, and upstream workflows coming back with the merge.
