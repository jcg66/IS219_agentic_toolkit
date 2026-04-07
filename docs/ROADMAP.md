# ROADMAP

## Goals (from requirements)
- **Reusable by other agents**: predictable CLI UX, stable I/O locations, consistent output formats.
- **Extensible/modular**: commands/services split cleanly; minimal coupling; dependency injection where helpful.
- **Enterprise-grade**: unit tests for core logic + command behavior; deterministic fixtures/mocks.
- **Well-documented**: keep `docs/CHANGELOG.md` current; keep `docs/INFO.md` as onboarding.

## Planned architecture
- `src/core/`
  - CLI entry + command registry
  - shared utilities: logging, filesystem helpers, output path helpers
- `src/config/`
  - env/config loader (API keys, defaults)
  - validation + helpful error messages
- `src/services/`
  - OpenAI client wrapper(s)
  - Gemini client wrapper(s)
  - each service isolated behind a small interface for testability
- `src/commands/`
  - each command in its own module with:
    - help/usage text
    - input parsing/validation
    - calls into service layer
    - writes outputs to `out/<command>/...`
- `tests/`
  - unit tests for config + helpers + command modules
  - service wrappers mocked (no real network calls in unit tests)

## Implementation milestones (mapped to checkpoints)
- **Checkpoint 3 (hello-world)**
  - set up Node/TS project scaffolding and a minimal CLI runner (**commander**)
  - add a `hello-world` command with `--help`
  - add initial unit test(s) (**vitest**) for command registration + core behavior
- **Checkpoint 4 (web-search)**
  - add OpenAI-based web search service wrapper
  - command: `web-search <topic> [--model <model>] [--max-results <n>] [--md]`
  - requires: `OPENAI_API_KEY`
  - outputs under `out/research/<runId>/`:
    - `result.json` (includes raw provider response)
    - `summary.md` (optional, with `--md`)
  - tests: mocked service + filesystem writes (no real network)
- **Checkpoint 5 (image-generate)**
  - command: `image-generate <prompt> [--model <model>] [-n <count>] [--size <size>] [--format png|jpg|webp] [--md]`
  - requires: `OPENAI_API_KEY`
  - outputs under `out/images/<runId>/`:
    - `YYYY-MM-DDTHH-mm-ss-SSSZ_<prompt-slug>-01.<ext>` (and `-02...` if `-n > 1`)
    - `result.json` (includes raw provider response + written file paths)
    - `summary.md` (optional, with `--md`)
  - tests: mocked service + filesystem writes (no real network)
  - note: OpenAI image responses may be base64 or URL-based; implementation supports both (downloads URLs when needed)
  - note: `--size` is validated against OpenAI-supported values to keep types/build stable
- **Checkpoint 6 (gemini-feedback)** ✅
  - command: `gemini-feedback <path-to-media> [--model <model>] [--type <reviewType>] [--prompt <text>] [--md]`
  - requires: `GEMINI_API_KEY`
  - outputs under `out/feedback/<runId>/`:
    - `result.json`
    - `summary.md` (optional, with `--md`)
  - implementation includes model compatibility fallback when a default Gemini model is unavailable
  - tests: mocked service + media file validation + output write checks

## Conventions
- **Dogfooding**: after each new command, run prior commands and keep outputs stable.
- **Output stability**: prefer JSON outputs with explicit schema-ish fields (versioned if needed).
- **Errors**: fail fast with actionable messages (missing key, invalid path, unsupported option).
- **Docs**: every checkpoint updates `docs/CHANGELOG.md`; new commands include `--help` text.

## Libraries & tooling (chosen for Checkpoint 3+)

### Runtime / language
- **Node.js (LTS) + TypeScript**
  - TS for maintainability + testability; Node LTS for stable CLI behavior.

### CLI framework / UX
- **commander**
  - command routing, `--help`, subcommands, options parsing.
- **chalk**
  - consistent terminal formatting (errors/warnings/success).

### Config & validation
- **dotenv**
  - load local `.env` for dev.
- **zod**
  - validate/parse env + command options with actionable errors.

### Filesystem / paths
- **fs-extra**
  - ergonomic `ensureDir`, `writeJson`, etc. for predictable `out/<command>/...`.

### Logging
- **pino**
  - structured logs; easy to mute/redirect in tests and CI.

### Testing
- **vitest**
  - fast unit tests; TS-friendly; good mocking ergonomics.
- (optional for HTTP mocking if needed) **nock**
  - intercept outbound calls for unit tests (no real network).

### AI SDKs (when implementing commands)
- **openai** (official OpenAI Node SDK)
  - used by `web-search` and `image-generate`.
- **@google/generative-ai**
  - used by `gemini-feedback`.

### Formatting / linting (repo hygiene)
- **prettier**
  - consistent formatting across TS/MD.
- **eslint**
  - basic correctness rules for TS code.
