# Contributing

Workflow for shipping changes to browsertools.dev.

## The flow

```
detect → GitHub issue (bug / feature template)
      → branch from main: fix/<slug> or feat/<slug>
         → PR: CI runs typecheck, lint, tests
            → review the diff
               → merge to main → Docker image build (automatic)
                  → deploy: manual, via dokadmin webhook
```

Rules of thumb:

- **One issue = one deliverable.** If a change needs a second sentence of
  scope, split it.
- **Every fix starts as an issue**, even ones found mid-session — it is the
  record of why the change exists. Retroactive issues are fine for hotfixes.
- **Every change reaches main through a PR.** The PR is the review moment:
  read your own diff there before merging. Direct pushes to main are allowed
  only for genuine hotfixes (repo is private, branch protection unavailable
  without GitHub Pro — until then the rule is discipline).
- **Keep commits as work units**: one commit = one deliverable behavior with
  its tests. Conventional Commits style (`fix(scope): ...`, `feat(scope): ...`).
- **Deploy is a separate decision.** Merging to main builds the Docker image;
  production only moves when the deploy webhook is called.

## Verification

Before opening a PR:

```bash
pnpm typecheck
pnpm lint
pnpm test
```

CI enforces the same three on every PR and on main.

## Larger features

For changes that need design decisions up front (new tools, cross-cutting
refactors), prefer writing a short OpenSpec proposal under `openspec/` before
implementing. Small fixes don't need it.
