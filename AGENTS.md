# AGENTS.md

This file provides guidance to agents when working with code in this repository.

Next.js 16 (App Router) + React 19 portfolio site. Content comes from Sanity; the Sanity Studio lives in `studio/`. Package manager is pnpm, Node >= 26.

## Architecture

- `src/app`: routes, layouts and `globals.css`; `src/app/api/revalidate` is called by Sanity webhooks
- `src/components`: UI, grouped by page (`Index/`, `CV/`, `Prosjekter/`, `UI/`, `Animations/`)
- `src/lib/sanity`: Sanity client (`client.ts`) and data fetching (`content.ts`)
- `src/hooks`, `src/utils`, `src/types`: shared logic, helpers, types
- `src/__tests__`: Vitest tests; `src/__mocks__`: module mocks wired up as aliases in `vitest.config.mts`
- `src/stories`: Storybook stories; `src/e2e`: Cypress and Playwright tests
- `studio/`: separate Sanity Studio project using npm with its own `package-lock.json`

## Where to look

Start here, search for the symbol you need, and open only the files the task touches.

| Task | Start in |
| --- | --- |
| Content, GROQ queries, cache tags | `src/lib/sanity/content.ts` (`getProjects`, `getCv`, `getPageContent`, `getNavigation`, `getSettings`, `CONTENT_TAGS`), then `src/lib/sanity/client.ts` (`sanityFetch`) |
| Cache refresh from Sanity webhooks | `src/app/api/revalidate/route.ts` |
| Content model | `studio/schemaTypes/`, then `pnpm typegen` to update `src/types/sanity.types.ts` (generated, don't edit) |
| Home page `/` | `src/app/page.tsx`, `src/components/Index/` |
| CV page `/cv` | `src/app/cv/page.tsx`, `src/components/CV/CVContent.component.tsx` |
| Contact page `/kontakt` | `src/components/Kontakt/ContactForm.component.tsx`, fields in `src/components/Kontakt/config/formConfig.ts` |
| Projects page `/prosjekter` | `src/app/prosjekter/page.tsx`, `src/components/Prosjekter/ProsjektCard.component.tsx` |
| Layout, navigation, metadata | `src/app/layout.tsx`, `src/components/Layout/`, `src/lib/structuredData.ts` |
| Reusable UI and its examples | `src/components/UI/`, `src/stories/` |
| Styles and design tokens | `src/app/globals.css` |
| Which kind of test to write | `DOCS/TEST-STRATEGY.md` |

## Non-Obvious Project Patterns

- **Custom ESLint Plugin**: Local `eslint-plugin-test-rules` in `src/utils/eslint/` holds an AAA rule.
- **Mandatory AAA Comments**: Test files under `src/__tests__/` MUST include `// Arrange`, `// Act`, `// Assert` comments or the Vitest run fails
- **Test Coverage Exclusion**: Matrix.component.tsx excluded from coverage via `coverage.exclude` in `vitest.config.mts`
- **Custom Test Validation**: `vitest.setup.ts` validates AAA pattern at runtime using `src/utils/test-utils.ts`
- **Turbopack Development**: Uses `--turbopack` flag for dev server (non-standard Next.js setup)
- **Component Naming**: Components use `.component.tsx` suffix (not standard React convention)
- **Custom CSP Headers**: Allows `https://presentasjon.dfweb.no` for iframe embedding in `next.config.ts`
- **Sanity Defaults**: Hardcoded fallback values in client config (projectId: "41s7iutf", dataset: "production")
- **E2E Test Structure**: Cypress tests in `src/e2e/cypress/`, Playwright in `src/e2e/playwright/` (not standard locations)
- **Custom Refresh Script**: `pnpm refresh` does full cleanup including store prune and lock file removal
- **Supply Chain Security**: Multi-layered defense — see Security section below
- **TypeScript 7 and 6 side by side**: `@typescript/native` is TypeScript 7 (what `tsc` and `next build` use); `typescript` is aliased to TypeScript 6 because Storybook's props tables need its compiler API. Keep both entries in `package.json`
- **Storybook config**: `.storybook/preview.tsx` loads `globals.css`, the `process.env` mock and `LazyMotionProvider` for every story, and tags all stories `autodocs` (one Docs page per component). `.storybook/main.ts` maps the `@/` alias itself, because `next.config.ts` points Storybook at `tsconfig.build.json`, which excludes stories
- **Story format**: new story files use CSF Factories (`preview.meta()` / `meta.story()`); older files keep `export default { ... } satisfies Meta`. See `src/stories/README.md`

## Critical Commands

- **Dev server**: `pnpm dev` (Turbopack, port 3000)
- **Build / type check**: `pnpm build`
- **Sanity types**: `pnpm typegen` after changing Sanity schemas
- **Component stories**: `pnpm storybook` (port 6006); `pnpm build-storybook` for a static build
- **Story tests**: `pnpm exec vitest --project storybook run` (needs Playwright Chromium: `pnpm exec playwright install chromium`)
- **Studio**: `cd studio && npm install && npm run dev`
- **Single Test**: `pnpm exec vitest run -t "test name"` (no built-in script)
- **Architecture Tests**: `pnpm exec vitest run src/__tests__/architecture --coverage.enabled=false`
- **Style Checks**: `pnpm format:check`, `pnpm lint:css`
- **Coverage**: `pnpm test` runs both Vitest projects, the jsdom unit tests and the story tests in Chromium (scope and thresholds live in `coverage` in `vitest.config.mts`)
- **E2E**: `pnpm e2e` starts the dev server and runs Cypress headless (see Gotchas)
- **Lighthouse Variants**: `lhci:perf`, `lhci:desktop` for specific performance testing

## Environment

Copy `.env.example` to `.env`. Sanity variables fall back to project `41s7iutf` / `production`. The contact form needs the three `NEXT_PUBLIC_EMAIL_*` keys. `REVALIDATE_SECRET` protects `/api/revalidate`.

## Gotchas

- `pnpm lint` runs `next lint`, which Next.js 16 removed; don't rely on it. Prettier, Stylelint and the architecture tests are the checks that run in CI
- `pnpm e2e` calls `start-test`, but `start-server-and-test` is not a dependency. Either add it or run `pnpm dev` and `pnpm cypress:headless` in separate terminals
- `pnpm refresh` uses `rm -rf`, so on Windows it needs a POSIX shell such as Git Bash

## Testing Gotchas

- AAA pattern enforced by runtime validation in `vitest.setup.ts`. It checks each file, not each test, so write all three comments in every test
- Only files under `src/__tests__/` are checked; other test files are skipped with a console warning
- Matrix component intentionally excluded from test coverage
- Cypress and Playwright have different ESLint rule overrides
- Vitest has two projects in `vitest.config.mts`: the unnamed unit project runs on `jsdom` with custom setup in `vitest.setup.ts` (use a `@vitest-environment node` docblock for route tests); the `storybook` project renders every story in headless Chromium, so `pnpm test` fails with "Executable doesn't exist" until Playwright Chromium is installed
- Story tests run axe through `@storybook/addon-a11y` with `a11y: { test: "todo" }`: violations are reported but don't fail. Fade-in animations give timing-dependent `color-contrast` results, so don't switch to `"error"` until that is fixed
- Custom ESLint rule source lives in `src/utils/eslint/index.ts` (`test-rules/arrange-act-assert`)
- CSP violations from `next.config.ts` headers surface in the browser console, check there first

## Enforced Rules

Each rule below has a check that fails CI. If you add a hard rule, add its check and a row here.

| Rule | Check | Runs in |
| --- | --- | --- |
| Prettier formatting | `pnpm format:check` | `lint.yml` |
| CSS style | `pnpm lint:css` | `lint.yml` |
| `.tsx` files in `src/components` end with `.component.tsx`; files in `src/hooks` start with `use` | `src/__tests__/architecture/naming.test.ts` | `lint.yml`, CircleCI |
| Imports follow the layer table below | `src/__tests__/architecture/boundaries.test.ts` | `lint.yml`, CircleCI |
| Production code never imports from `__tests__`, `__mocks__`, `stories` or `e2e` | `boundaries.test.ts` | `lint.yml`, CircleCI |
| Production code uses `@/` instead of `../` imports | `boundaries.test.ts` | `lint.yml`, CircleCI |
| Repo paths in inline code in the agent docs exist | `src/__tests__/architecture/docs-paths.test.ts` | `lint.yml`, CircleCI |
| Every test file under `src/__tests__/` has AAA comments | `vitest.setup.ts` | `lint.yml` (architecture tests only), CircleCI |
| Coverage stays at or above statements 99, branches 91, functions 98, lines 99 | `coverage.thresholds` in `vitest.config.mts` | CircleCI |
| No type errors | `next build` | Cypress, Playwright, pa11y and Lighthouse workflows |
| Storybook builds | `pnpm build-storybook` | `storybook.yml` |
| Every story renders and its `play` function passes | Vitest `storybook` project | `storybook.yml`, CircleCI |

"Production code" means the layers in the table below.

### Layer table

A layer may always import from itself. Keep this table in sync with `ALLOWED_IMPORTS` in `boundaries.test.ts`.

| Layer | May import from |
| --- | --- |
| `src/app` | `components`, `hooks`, `lib`, `utils`, `types` |
| `src/components` | `hooks`, `lib`, `utils`, `types` |
| `src/hooks` | `lib`, `utils`, `types` |
| `src/lib` | `utils`, `types` |
| `src/utils` | `types` |
| `src/types` | nothing else |

Global CSS lives in `src/app` and is loaded by `src/app/layout.tsx` through `globals.css`; components must not import it.

## UI Work

Before building or changing UI, read `DOCS/ui-guidelines.md` (accessibility, interaction, animation and performance rules).

### Modern Web Guidance skill

Use the `modern-web-guidance` skill (from Google Chrome) for all HTML, CSS and client-side JavaScript work. In Claude Code it is listed as `modern-web-guidance:modern-web-guidance`.

- **If it is available**: invoke it before you write or edit UI code, then search for and read the guides that match the task.
- **If it is not available**: ask the user to install it before you start, and don't install it yourself. If they decline, continue with `DOCS/ui-guidelines.md`.
  - Claude Code: `/plugin marketplace add GoogleChrome/modern-web-guidance`, then `/plugin install modern-web-guidance@googlechrome` and `/reload-plugins`
  - Other agents: `npx modern-web-guidance@latest install`
- **If a guide conflicts with this repo**: `AGENTS.md` and `DOCS/ui-guidelines.md` win. Follow the guide's fallback advice for browsers in the `browserslist` in `package.json`.

## Security — Supply Chain Defense

This project uses multi-layered supply chain attack prevention. Agents MUST preserve these measures when modifying configs or workflows.

### Package Installation Defenses

| Defense                             | Config File               | Notes                                                                                       |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------- |
| `ignore-scripts=true`               | `.npmrc`, `studio/.npmrc` | Blocks post-install scripts; only packages in `allowBuilds` whitelist can run build scripts |
| `allowBuilds` whitelist             | `pnpm-workspace.yaml`     | Explicit opt-in for packages needing native compilation (@swc/core, cypress, esbuild, etc.) |
| `minimum-release-age=2880`          | `.npmrc`                  | Blocks packages less than 48 hours old; use `--ignore-release-age` for exceptions           |
| `block-exotic-subdependencies=true` | `.npmrc`                  | Prevents transitive deps from linking to GitHub commits, tarballs, or non-registry sources  |
| `--frozen-lockfile`                 | All CI workflows          | Prevents lockfile modification during CI installs                                           |
| `engine-strict=true`                | `.npmrc`                  | Fails if Node.js version doesn't match engines field                                        |
| Vulnerability overrides             | `studio/package.json`     | Known CVEs patched via pnpm overrides                                                       |

### Automated Dependency Updates

| Defense                        | Config File     | Notes                                                        |
| ------------------------------ | --------------- | ------------------------------------------------------------ |
| 7-day minimum release age      | `renovate.json` | Automated updates wait 7 days (stricter than manual 48h)     |
| OpenSSF Scorecard              | `renovate.json` | `security:openssf-scorecard` preset evaluates package health |
| Automerge only for minor/patch | `renovate.json` | Major updates require manual review                          |

### CI/CD Security

| Defense                           | Config File            | Notes                                                             |
| --------------------------------- | ---------------------- | ----------------------------------------------------------------- |
| SHA-pinned GitHub Actions         | All workflows          | All `uses:` references pinned to commit SHAs, never floating tags |
| No `pull_request_target`          | All workflows          | NEVER use this trigger — it enables cache poisoning attacks       |
| Least-privilege permissions       | All workflows          | Every workflow specifies minimal `permissions` block              |
| No cache `restore-keys` fallbacks | Workflows with caching | Prevents stale/poisoned cache restoration from other branches     |
| Pinned global installs            | `repomix.yml`          | Global npm packages pinned to exact versions                      |
| Lockfile-backed studio installs   | `snyk-scan.yml`        | Uses `npm ci` with committed `package-lock.json`                  |

### Security Scanning

| Tool     | Workflow        | Purpose                                                               |
| -------- | --------------- | --------------------------------------------------------------------- |
| Snyk     | `snyk-scan.yml` | Dependency vulnerability scanning + monitoring                        |
| Trivy    | `security.yml`  | Filesystem vulnerability scanning (CRITICAL/HIGH)                     |
| Semgrep  | `security.yml`  | SAST with OWASP, JS, TS, React rulesets + custom rules in `.semgrep/` |
| CodeQL   | GitHub default setup | GitHub native code analysis; enabled in the repository settings, so it has no workflow file |
| Gitleaks | `security.yml`  | Secret detection in commits                                           |

### Rules for Agents

- **NEVER** add `pull_request_target` to any workflow
- **NEVER** use floating tags for GitHub Actions (always pin to SHA)
- **NEVER** use `npm install -g <package>` without a pinned version in CI
- **NEVER** add `restore-keys` fallbacks to cache steps in workflows
- **NEVER** remove `ignore-scripts=true` from `.npmrc`
- **ALWAYS** use `--frozen-lockfile` for pnpm installs in CI
- **ALWAYS** add explicit `permissions` blocks to new workflows
- When adding a package that needs build scripts, add it to `allowBuilds` in `pnpm-workspace.yaml`

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
