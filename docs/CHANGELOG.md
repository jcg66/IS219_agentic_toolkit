# CHANGELOG

## [Unreleased]
### Added
- Updated `image-generate` to name image files with `<timestamp>_<prompt-slug>-<counter>` (e.g. `2026-02-12T05-32-25-252Z_minimal-vector-compass-01.png`).
- Fixed TS2322 in `OpenAIImageGenerationService` by validating/normalizing `size` to OpenAI’s allowed union values.
- Fixed build error TS2307 by adding missing `openai` dependency (required by `src/services/openaiWebSearchService.ts`).
- Web command: `web-search` (OpenAI-backed) with outputs in `out/research/<runId>/result.json` (+ optional `summary.md`).
- Image command: `image-generate` (OpenAI-backed) with outputs in `out/images/<runId>/image_01.<ext>` and `result.json` (+ optional `summary.md`).
- Unit tests for `web-search` using a mocked web search service (no network).
- Unit tests for `image-generate` using a mocked image generation service (no network).
- ✅ Verified: all tests passed (`npm test` / vitest).
- ✅ Verified: dependencies installed; `hello-world` runs and outputs expected greeting.
- Clarified build-before-run Quickstart steps and expected `hello-world` output in `README.md` and `docs/INFO.md`.
- Initialized Node+TypeScript CLI scaffold (build to `dist/`) and vitest test runner.
- Added minimal `hello-world` command and unit tests.
- Documented chosen libraries/tooling for Checkpoint 3+ in `docs/ROADMAP.md` (TypeScript/Node, commander, zod, dotenv, fs-extra, pino, vitest, prettier, eslint, openai, @google/generative-ai).
- ✅ Verified: `web-search "node.js cli architecture" --md` worked and wrote outputs under `out/research/<runId>/`.
- Added repeatable `web-search` research queries (OpenAI image generation + prompting) to `docs/INFO.md` and referenced in `README.md`.
- Added `docs/image-generation.md` summarizing OpenAI image generation + prompting guidance (prep for Checkpoint 5 / `image-generate`).
- Added `docs/gemini-review.md` summarizing research-backed implementation guidance for Checkpoint 6 (`gemini-feedback`), including inlineData/file-upload strategy, prompt structure, and output schema.
- Fixed runtime `image-generate` failure (400 unknown `response_format`) by retrying the OpenAI image request without `response_format` when rejected.
- ✅ Verified: `image-generate "A clean minimal icon of a compass in flat vector style"` succeeded (dogfood demo).
- Added Checkpoint 6 research queries and implementation notes for Gemini image feedback (`inlineData` vs file-upload flow, structured design-analysis prompting) in `README.md`, `docs/INFO.md`, and `docs/ROADMAP.md`.
- Implemented `gemini-feedback` command (Gemini-backed) with outputs in `out/feedback/<runId>/result.json` (+ optional `summary.md`).
- Added Gemini feedback service abstraction + Google Gemini inlineData implementation for image analysis.
- Added unit tests for `gemini-feedback` using mocked service and media validation.
- Fixed Checkpoint 6 build errors by adding `@google/generative-ai` dependency and typing the `line` callback in `googleGeminiFeedbackService.ts`.
- Fixed `gemini-feedback` runtime 404 model error by adding automatic Gemini model fallback when default model is unavailable.
- Added safer `gemini-feedback` command error handling to print clean failures without uncaught stack crashes.
- Fixed Gemini model fallback logic to also recover when an explicitly requested/default model is unavailable (404), by trying compatible fallback models in order.
- ✅ Verified: build succeeded (`npm run build`).
- ✅ Verified: all tests passed (10 tests; `npm test` / vitest).
- ✅ Verified: `gemini-feedback` tool run succeeded in demo execution.

## [Checkpoint 2] - 2026-02-12
### Added
- `docs/ROADMAP.md` outlining the high-level plan (architecture, milestones, conventions).

## [Checkpoint 1] - 2026-02-12
### Added
- `docs/INFO.md` for new-agent onboarding.
- `.gitkeep` placeholders for: `src/`, `tests/`, `in/`, `out/` to ensure folder structure is tracked.
