# CLI AI Toolkit
A SOLID-friendly Node.js CLI for AI utilities. It provides repeatable commands for research, model feedback, and image generation, with outputs saved in a predictable structure.

## Project structure
- `docs/`: documentation and notes ( roadmap, changelog)
- `src/`: toolkit source code (core, config, services, commands)
- `out/`: parent folder for individual command outputs (e.g. research results in `out/research`)
- `in/`: empty folder for inputs (e.g. screenshots)
- `tests/`: core toolkit testing code

## Project requirements
- reusable by other AI agents:
    - design this CLI toolkit in such a way that makes it easy for AI agents to use it effectively
    - make sure to dogfood the tool between adding new commands, to ensure that new code works alongside old code
- extensible and modular: be able to add new tools (and integrate services) through writing the relevant new files
- enterprise-grade: include unit testing to ensure that the main toolkit code is robust and add new test cases as needed
- well-documented:
    - during each checkpoint, summarize updates in a file within `docs/` called "CHANGELOG.md"
    - for new agents, include an introductory documentation file within `docs/` called "INFO.md"
    - for commands, make sure each command includes a help or info string that describes what the command does

## Docs
- `docs/INFO.md` (onboarding)
- `docs/ROADMAP.md` (plan + chosen libraries/tooling)
- `docs/CHANGELOG.md` (updates)

## Project checkpoints
1. ✅ initialize the toolkit file structure and create the required documentation files
   - created: `docs/INFO.md`, `docs/CHANGELOG.md`
   - added placeholders to track empty dirs: `src/.gitkeep`, `tests/.gitkeep`, `in/.gitkeep`, `out/.gitkeep`
2. ✅ add a document in `docs/` called "ROADMAP.md" outlining your high-level plan to meet the project requirements
   - created: `docs/ROADMAP.md`
   - library/tooling choices documented in `docs/ROADMAP.md`
3. ✅ create and iterate on the main toolkit code (including testing) with a simple "hello-world" command
4. ✅ create the first real command: "web-search", using an OpenAI-powered web search API to gather key up-to-date research about a specified topic
    - command will output its results to `out/research`
5. ✅ create another command called "image-generate", using OpenAI for image generation
    - command will output its results to `out/images`
    - generated image filenames will include a simple timestamp and a short prompt-based summary, for more human-readable file management
6. ✅ create a third command called "gemini-feedback", using Google Gemini to analyze specified media (e.g. an image)
    - command will output its results to `out/feedback`

## Getting started
```bash
npm i
npm run build
npm start -- hello-world
npm start -- hello-world "AI agent"
```

Expected output:
- `Hello, world!`
- `Hello, AI agent!`

## Commands

### web-search
Search the web for up-to-date research on a topic (writes to `out/research/<runId>/result.json`).

```bash
# set your key in the environment (PowerShell example)
$env:OPENAI_API_KEY="your_key_here"

npm run build
npm start -- web-search "node.js cli architecture" --md
```

Example research queries (prep for Checkpoint 5 / `image-generate`):

```bash
$env:OPENAI_API_KEY="your_key_here"
npm start -- web-search "OpenAI image generation API Node SDK examples" --md
npm start -- web-search "OpenAI image prompting best practices (style, composition, constraints)" --md
```

### image-generate
Generate an image using OpenAI (writes to `out/images/<runId>/`).

Image filenames include a timestamp + prompt slug + counter, e.g.:
- `2026-02-12T05-32-25-252Z_minimal-vector-compass-01.png`

Valid `--size` values:
- `auto`, `256x256`, `512x512`, `1024x1024`, `1536x1024`, `1024x1536`, `1792x1024`, `1024x1792`

```bash
# set your key in the environment (PowerShell example)
$env:OPENAI_API_KEY="your_key_here"

npm run build
npm start -- image-generate "node.js cli architecture" --md
```

Note: depending on the OpenAI API/model, images may be returned as URLs; the CLI downloads and saves them into `out/images/<runId>/`.

### gemini-feedback
Analyze an image using Gemini and write outputs to `out/feedback/<runId>/result.json` (and optional `summary.md`).

Default model behavior:
- Auto-fallback across compatible models (e.g., `gemini-2.0-flash`, `gemini-1.5-flash-latest`, `gemini-1.5-flash`).
- If a specified `--model` is unavailable, the command will attempt compatible fallbacks.

```bash
# PowerShell
$env:GEMINI_API_KEY="your_key_here"

npm run build
npm start -- gemini-feedback "in/sample.png" --type ui-design --md
npm start -- gemini-feedback "in/sample.png" --model gemini-2.0-flash --type ui-design --md
```

## Checkpoint 6 prep (gemini-feedback)
- Expect to require `GEMINI_API_KEY`.
- Place input media in `in/` (e.g. `in/sample.png`) and write outputs to `out/feedback/`.

Research (run with existing `web-search` command):
```bash
$env:OPENAI_API_KEY="your_key_here"
npm start -- web-search "Gemini API Node.js send image and get feedback using @google/generative-ai inlineData example" --md
npm start -- web-search "Gemini image analysis best practice: inlineData vs file upload API for larger images" --md
npm start -- web-search "Gemini prompt design for website/app UI critique with structured JSON output" --md
```

Recommended approach for `gemini-feedback`:
- Use `inlineData` (`mimeType` + base64 bytes) for local/small images and one-shot analysis.
- Use Gemini file-upload flow for larger assets or reuse across multiple prompts.
- Prompt for structured sections (e.g., usability, visual hierarchy, accessibility, recommendations) to keep outputs agent-friendly.

## Verification status (latest)
- ✅ Build succeeded (`npm run build`)
- ✅ Test suite passed (10 tests via `npm test` / vitest)
- ✅ `gemini-feedback` demo run succeeded end-to-end

## Getting started
```bash
npm i
npm run build
npm start -- hello-world
npm start -- hello-world "AI agent"
```

Expected output:
- `Hello, world!`
- `Hello, AI agent!`

## Commands

### web-search
Search the web for up-to-date research on a topic (writes to `out/research/<runId>/result.json`).

```bash
# set your key in the environment (PowerShell example)
$env:OPENAI_API_KEY="your_key_here"

npm run build
npm start -- web-search "node.js cli architecture" --md
```

Example research queries (prep for Checkpoint 5 / `image-generate`):

```bash
$env:OPENAI_API_KEY="your_key_here"
npm start -- web-search "OpenAI image generation API Node SDK examples" --md
npm start -- web-search "OpenAI image prompting best practices (style, composition, constraints)" --md
```

### image-generate
Generate an image using OpenAI (writes to `out/images/<runId>/`).

Image filenames include a timestamp + prompt slug + counter, e.g.:
- `2026-02-12T05-32-25-252Z_minimal-vector-compass-01.png`

Valid `--size` values:
- `auto`, `256x256`, `512x512`, `1024x1024`, `1536x1024`, `1024x1536`, `1792x1024`, `1024x1792`

```bash
# set your key in the environment (PowerShell example)
$env:OPENAI_API_KEY="your_key_here"

npm run build
npm start -- image-generate "node.js cli architecture" --md
```

Note: depending on the OpenAI API/model, images may be returned as URLs; the CLI downloads and saves them into `out/images/<runId>/`.

### gemini-feedback
Analyze an image using Gemini and write outputs to `out/feedback/<runId>/result.json` (and optional `summary.md`).

Default model behavior:
- Auto-fallback across compatible models (e.g., `gemini-2.0-flash`, `gemini-1.5-flash-latest`, `gemini-1.5-flash`).
- If a specified `--model` is unavailable, the command will attempt compatible fallbacks.

```bash
# PowerShell
$env:GEMINI_API_KEY="your_key_here"

npm run build
npm start -- gemini-feedback "in/sample.png" --type ui-design --md
npm start -- gemini-feedback "in/sample.png" --model gemini-2.0-flash --type ui-design --md
```

## Checkpoint 6 prep (gemini-feedback)
- Expect to require `GEMINI_API_KEY`.
- Place input media in `in/` (e.g. `in/sample.png`) and write outputs to `out/feedback/`.

Research (run with existing `web-search` command):
```bash
$env:OPENAI_API_KEY="your_key_here"
npm start -- web-search "Gemini API Node.js send image and get feedback using @google/generative-ai inlineData example" --md
npm start -- web-search "Gemini image analysis best practice: inlineData vs file upload API for larger images" --md
npm start -- web-search "Gemini prompt design for website/app UI critique with structured JSON output" --md
```

Recommended approach for `gemini-feedback`:
- Use `inlineData` (`mimeType` + base64 bytes) for local/small images and one-shot analysis.
- Use Gemini file-upload flow for larger assets or reuse across multiple prompts.
- Prompt for structured sections (e.g., usability, visual hierarchy, accessibility, recommendations) to keep outputs agent-friendly.

## Troubleshooting
- **TS2307: Cannot find module 'openai'**  
  Run `npm i` (and ensure `openai` is present in `package.json`), then `npm run build`.
