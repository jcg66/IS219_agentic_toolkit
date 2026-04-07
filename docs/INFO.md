# INFO (Start Here)

## What this is
A Node.js CLI toolkit for repeatable AI-related utilities (research, model feedback, image generation), built to be modular and easy for agents to extend.

## Repo layout (high-level)
- `src/`: implementation (core CLI wiring, config, services, commands)
- `tests/`: unit tests for core logic and commands
- `docs/`: project docs (this file, roadmap, changelog)
- `in/`: user-provided inputs (e.g., images to analyze)
- `out/`: generated outputs from commands (stable, predictable structure)

## Output conventions
Commands should write results under `out/<command>/...` and avoid overwriting by default (use timestamps or unique ids when appropriate).

## How to add a new command (convention)
1. Add a command module under `src/commands/`.
2. Ensure it has a clear help/usage string.
3. Write outputs to `out/<command>/`.
4. Add unit tests under `tests/`.
5. Update `docs/CHANGELOG.md`.

## Tooling choices
See `docs/ROADMAP.md` → “Libraries & tooling” for the concrete packages used in this repo.

## Checkpoints
See `README.md` and `docs/CHANGELOG.md` for progress and requirements.

## Quickstart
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

### hello-world
Sanity-check command to verify the CLI works.

```bash
npm start -- hello-world
npm start -- hello-world "AI agent"
```

### web-search
Web research command (writes outputs under `out/research/<runId>/`).

Requires:
- `OPENAI_API_KEY`

```bash
# PowerShell
$env:OPENAI_API_KEY="your_key_here"
npm start -- web-search "node.js cli architecture" --md
```

### image-generate
Generate image(s) from a prompt (writes outputs under `out/images/<runId>/`).

Requires:
- `OPENAI_API_KEY`

```bash
# PowerShell
$env:OPENAI_API_KEY="your_key_here"
npm start -- image-generate "A clean minimal icon of a compass in flat vector style" --md
```

Note: depending on the OpenAI API/model, images may be returned as **URLs** (not base64). The toolkit will download and save them into `out/images/<runId>/`.

Valid `--size` values:
- `auto`, `256x256`, `512x512`, `1024x1024`, `1536x1024`, `1024x1536`, `1792x1024`, `1024x1792`

Output filenames:
- `out/images/<runId>/YYYY-MM-DDTHH-mm-ss-SSSZ_<prompt-slug>-01.png` (and `-02`, ...)

### gemini-feedback
Analyze a local image with Gemini (default strategy: inlineData base64 + mime type).

Requires:
- `GEMINI_API_KEY`

```bash
# PowerShell
$env:GEMINI_API_KEY="your_key_here"
npm start -- gemini-feedback "in/sample.png" --type ui-design --md
```

Outputs:
- `out/feedback/<runId>/result.json`
- `out/feedback/<runId>/summary.md` (with `--md`)

Model selection:
- Default is auto-fallback across compatible Gemini models.
- Use `--model <name>` to prefer a specific model.
- If the preferred model is unavailable, compatible fallbacks are attempted.

## Research workflow (using `web-search`)
Use this to gather up-to-date API/prompting details before implementing new commands.

```bash
# PowerShell
$env:OPENAI_API_KEY="your_key_here"

npm start -- web-search "OpenAI image generation API (Node SDK) how to generate images" --md
npm start -- web-search "OpenAI image generation prompting best practices: style, composition, constraints" --md
npm start -- web-search "OpenAI image generation: specifying size, quality, background, output format (base64/url)" --md
npm start -- web-search "OpenAI image safety/policy guidance for image generation prompts" --md
```

Outputs land in:
- `out/research/<runId>/result.json`
- `out/research/<runId>/summary.md` (when using `--md`)

## Checkpoint 6 research workflow (Gemini image feedback)
Run these with `web-search` to keep references current:

```bash
$env:OPENAI_API_KEY="your_key_here"
npm start -- web-search "Gemini API Node.js image input inlineData mimeType base64 @google/generative-ai" --md
npm start -- web-search "Gemini API image analysis file upload vs inlineData guidance" --md
npm start -- web-search "Prompt template for website/app design critique using Gemini with structured output" --md
```

Best-practice summary:
- Preferred baseline: send image as `inlineData` (`mimeType` + base64) in the same request.
- For large/reused media: use Gemini upload/file workflow, then reference uploaded asset.
- Ask for structured feedback output fields to simplify `out/feedback/result.json` post-processing.

## Troubleshooting
- If build fails with `TS2307: Cannot find module 'openai'`, install the dependencies and run `npm i`, then rebuild (`npm run build`).

## Environment variables
- `OPENAI_API_KEY` required for OpenAI commands: `web-search`, `image-generate` (Checkpoints 4–5).
- `GEMINI_API_KEY` required for Gemini command: `gemini-feedback`.
