# CLAUDE.md

## Purpose
Fork of `goauthentik/authentik` (the upstream Authentik SSO/IdP project). We carry payware-specific patches here and build a custom Docker image that the `authentik/` deployment runs.

This is upstream code with our patches on top, **not** a payware-built project. Treat the bulk of the codebase as third-party.

## Stack
Multi-language monorepo (upstream):
- **Python / Django** - core authentik server (`authentik/`)
- **Go** - outpost services, LDAP outpost (`cmd/`, `internal/`)
- **TypeScript** - web UI (`web/` and the API client)
- **Docker** - multi-arch image build (amd64 + arm64)

Tooling: `Makefile`, `pyproject.toml`, `package.json`, `Dockerfile`, `ldap.Dockerfile`.

## Remote setup (conventional)
| Remote     | URL                                             | Role                       |
|------------|-------------------------------------------------|----------------------------|
| `origin`   | `git@github.com:payware/authentik.git`          | Our fork                   |
| `upstream` | `https://github.com/goauthentik/authentik.git`  | Upstream Authentik         |

## Branching strategy
- Branches named `version/<upstream-version>-bg` (the `bg` suffix marks payware-customized release branches with Bulgarian language support and our other patches).
- Currently active: `version/2025.12.0-rc3-bg`. Older: `version/2025.10.3-bg`.
- When upstream cuts a new release we want to deploy, we create a new `version/<n>-bg` branch from upstream's release tag and re-apply / rebase our patches.

Inspect the patch surface for the active branch:
```bash
git log --oneline upstream/main..HEAD
git diff --stat upstream/main..HEAD
```

## What we patch
Themes (rough categories from recent commits):
- **CI/CD**: removed upstream workflows; added our own multi-arch Docker build workflow that publishes to `ghcr.io/payware/authentik`.
- **Bulgarian + multi-language UX**: replaced the language dropdown with text links matching the payware portal style; dynamic translation updates for MFA devices, user settings, and prompt stages; preferred-language translation support.
- **Bug fixes ahead of upstream**: blocking transaction bug fix, partner group auto-assignment, API client version pinning, build-time fixes for the generated TypeScript API client.

## Image build / publish
The custom build workflow produces:
```
ghcr.io/payware/authentik:bg-latest
ghcr.io/payware/authentik:<branch-or-tag>
```
The `authentik/` deployment repo references `bg-latest`.

## Cross-repo links
- **Image consumed by** -> `authentik/` (deployment repo, runs the resulting image with our blueprints + email templates + bcrypt-hasher settings).
- **Tokens issued to** -> `server/`, `portal/`, `vpos/` (apps registered in `authentik/blueprints/payware/50-applications.yaml`).

## Heads-up
- **Don't mass-refactor third-party code.** Limit changes to the patch surface above unless explicitly asked.
- When merging upstream into a `version/*-bg` branch, watch for conflicts in: web translation files, language-link components, MFA / user-settings views, the API-client build steps, and any GitHub workflow files (we removed upstream workflows; merging back will reintroduce them).
- Image tag `bg-latest` is what production runs. Don't push to it casually - any commit that produces this tag goes live next time prod containers restart.
