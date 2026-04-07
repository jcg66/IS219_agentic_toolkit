# OpenAI Image Generation (Prep for `image-generate`)

> Source-of-truth note: reconcile this document with the repository’s `out/research/*/result.json` outputs you just generated via `web-search`, since OpenAI image APIs/models/options can change.

## Goals for Checkpoint 5
- Implement `image-generate` as a **repeatable, agent-friendly** CLI command.
- Use OpenAI’s official Node SDK (`openai`) behind a small service interface for testability.
- Write outputs to `out/images/<runId>/` with predictable files and metadata.
- Keep prompting guidance in one place so agents can produce consistent images.

---

## What “image generation” means in this toolkit
The `image-generate` command should:
1. Accept a text prompt.
2. Call OpenAI’s image generation endpoint via the Node SDK.
3. Save:
   - one or more image files (or a single image file by default),
   - a `metadata.json` / `result.json` capturing request params + response identifiers + timing,
   - optionally a `prompt.txt` for traceability (exact final prompt used).
4. Print the output directory (and key file paths) to stdout for downstream automation.

---

## OpenAI Node SDK: integration shape (high level)
Using the official `openai` package, the image flow typically looks like:

- Create a client with `OPENAI_API_KEY`.
- Call an images generation method (naming varies by SDK version).
- Receive either:
  - **base64-encoded image bytes** (common for saving files deterministically), or
  - **hosted URLs** (requires follow-up download and introduces URL expiry concerns).

### Recommended response handling for a CLI
Prefer **base64** responses when available:
- deterministic local save
- avoids additional HTTP downloads
- simpler testing (mock base64 payload)

When only URL responses are available/used:
- download immediately
- record URL + download timestamp in metadata
- handle expiry/failures cleanly

---

## Parameters you’ll likely want to expose (CLI options)
Exact parameter names depend on the OpenAI API/model you choose; design the CLI so it can map cleanly to the provider request.

Minimum viable options:
- `image-generate "<prompt>"`
- `--model <model>` (default set in code/config)
- `--n <count>` number of images (default `1`)
- `--size <size>` (e.g., `1024x1024` or model-specific size/aspect options)
- `--output <format>` (when supported; otherwise infer from returned bytes)
- `--seed <seed>` (only if supported; keep optional)
- `--quality <level>` / `--style <style>` (only if supported by chosen model)

Agent-friendly additions:
- `--md` write a short `summary.md` with prompt + key settings
- `--dry-run` validates prompt/options and prints the computed output path, but does not call OpenAI (optional)
- `--out <dir>` override output base (default: `out/images`)

---

## Output conventions (recommended)
Write to: `out/images/<runId>/`

Suggested files:
- `image_01.png` (or `.jpg` / inferred)
- `image_02.png` ... if `n > 1`
- `result.json` (or `metadata.json`) containing:
  - `tool`: `"image-generate"`
  - `runId`
  - `prompt` (final prompt)
  - `requested`: `{ model, n, size, ... }`
  - `receivedAt` (ISO timestamp)
  - `images`: array of `{ fileName, mimeType?, bytes?, url? }`
  - `raw` (full provider response; optional but useful for debugging)

Why keep `raw`?
- future-proofing when the provider adds fields
- easier debugging without re-running generation

---

## Prompting: practical guidance for consistent results

### A good image prompt usually includes
- **Subject**: what is in the scene (who/what).
- **Context/environment**: where it is, time of day, weather, surroundings.
- **Composition**: close-up/portrait/wide shot, camera angle, framing.
- **Style**: photo/illustration/3D render/pixel art/watercolor/etc.
- **Lighting**: soft diffused, dramatic rim light, studio lighting, etc.
- **Color palette**: muted, vibrant, pastel, monochrome.
- **Constraints**: what NOT to include; content limits; background requirements.
- **Text rendering** (if needed): exact text + placement guidance (text-in-image can be brittle).

Example “structured” prompt pattern:
- `Subject: ...`
- `Scene: ...`
- `Style: ...`
- `Composition: ...`
- `Lighting: ...`
- `Colors: ...`
- `Constraints: ...`

### Controlling style (without over-constraining)
- Use a few strong style anchors (e.g., “studio product photo”, “isometric vector illustration”).
- Avoid long lists of conflicting styles.

### Negative constraints (“don’t include …”)
If the model supports explicit negative prompting, map it to the appropriate field.
If not, include a short constraints clause in the main prompt:
- “No text, no watermark, no logo, no signature”
- “No extra limbs / no distorted anatomy” (for character images)
- “No background clutter”

### Text in images
If you need text:
- Keep text short.
- Specify exact string + placement + font style (if relevant).
- Expect iteration; consider CLI option to keep prompt templates.

---

## Safety/policy considerations (implementation implications)
- The command should surface provider refusals clearly:
  - exit non-zero
  - write a `result.json` that captures the error message (no crash-only behavior)
- Avoid logging secrets (API keys) in debug output.
- Consider adding a `--safe` / “policy-first” mode later (optional).

---

## Proposed `image-generate` CLI UX (draft)
Examples (final options depend on chosen model/API):
```bash
# PowerShell
$env:OPENAI_API_KEY="your_key_here"

# minimal
npm start -- image-generate "A clean minimal icon of a compass in flat vector style"

# with options
npm start -- image-generate "A futuristic city at sunset, cinematic wide shot" --n 2 --size 1024x1024

# write markdown summary too (if implemented)
npm start -- image-generate "Studio product photo of a ceramic mug on white background" --md
```

Expected outputs:
- `out/images/<runId>/<timestamp>_<prompt-slug>-<counter>.<ext>`
- `out/images/<runId>/result.json`
- `out/images/<runId>/summary.md` (optional)

---

## Testing strategy (mirrors `web-search`)
- No real network calls in unit tests.
- Mock an `ImageGenerationService` interface that returns deterministic “images” (e.g., base64 of a tiny fixture).
- Verify:
  - output directory created
  - image file(s) written
  - metadata JSON written and contains expected fields
  - option parsing maps correctly into service call
