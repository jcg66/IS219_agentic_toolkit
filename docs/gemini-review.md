# Gemini Image Feedback Review (Prep for Checkpoint 6)

This document summarizes the `out/research` findings for implementing `gemini-feedback` (image critique such as website/app design analysis).

## Recommended input strategy

### 1) Default path: `inlineData` (base64 + mime type)
Use inline image payloads for local/small files and one-shot analysis requests.

Why:
- Simple CLI flow (read file → base64 encode → send request)
- No extra upload lifecycle step
- Easy to test/mimic in mocks

### 2) File upload path (optional fallback)
Use Gemini file upload workflow when files are large or reused across multiple prompts.

Why:
- Better for repeated analysis against the same media
- Avoids repeatedly embedding large base64 payloads

## Request shape guidance (Gemini multimodal)
For image feedback, send:
- text instruction (analysis rubric)
- image content part (`inlineData` or uploaded file reference)

Core request design:
- clear role/task: “You are a senior UX/UI reviewer…”
- explicit output schema
- explicit scoring dimensions
- actionable recommendations

## Prompt template for design review (recommended)

Use a structured template to get stable outputs:

- **Context**: product type, target audience, platform
- **Goals**: what “good” looks like
- **Rubric**:
  - usability
  - visual hierarchy
  - accessibility
  - consistency
  - copy clarity
  - conversion/CTA effectiveness
- **Output format**:
  - strengths
  - issues (severity + rationale)
  - prioritized recommendations
  - quick wins vs deeper redesign items
  - optional numeric scores

## Suggested JSON output contract for `out/feedback/result.json`

```json
{
  "tool": "gemini-feedback",
  "reviewType": "ui-design",
  "sourceFile": "in/sample.png",
  "model": "<gemini-model>",
  "analyzedAt": "<ISO-8601>",
  "summary": "<short summary>",
  "scores": {
    "usability": 0,
    "visualHierarchy": 0,
    "accessibility": 0,
    "consistency": 0
  },
  "strengths": ["..."],
  "issues": [
    {
      "title": "...",
      "severity": "low|medium|high",
      "evidence": "...",
      "recommendation": "..."
    }
  ],
  "quickWins": ["..."],
  "nextSteps": ["..."],
  "raw": {}
}
```

## CLI behavior recommendations for Checkpoint 6

Command:
- `gemini-feedback <path-to-media> [options]`

Minimum options:
- `--model <model>`
- `--type <reviewType>` (default `ui-design`)
- `--md` (write markdown summary)
- `--json-only` (optional)
- `--inline` / `--upload` strategy selector (optional; default inline)

Outputs:
- `out/feedback/<runId>/result.json`
- `out/feedback/<runId>/summary.md` (optional)

## Error handling requirements
- Validate file existence/type before request.
- Detect unsupported mime types with actionable error messages.
- Return non-zero exit on API errors.
- Persist partial error metadata (request id/message) in output folder when possible.

## Environment/config
- `GEMINI_API_KEY` required for `gemini-feedback`.
- Keep key loading centralized through existing config helpers.

## Testing strategy
- Mock Gemini service interface (no network in unit tests).
- Test:
  - file validation
  - option parsing
  - output file generation
  - markdown generation
  - structured JSON shape presence

## Implementation decision (for this repo)
- Start with **inlineData** for MVP in Checkpoint 6.
- Keep service interface extensible to add upload-based flow later without command UX breakage.
- Add model compatibility fallback for environments where a specific default model is unavailable.
