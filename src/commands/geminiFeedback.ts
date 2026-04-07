import path from "node:path";
import fs from "fs-extra";
import type { Command } from "commander";
import { requireEnvVar } from "../config/env.js";
import { makeRunId } from "../core/runId.js";
import { detectImageMimeType } from "../core/mediaMime.js";
import { writeFeedbackOutput } from "../core/writeFeedbackOutput.js";
import { GoogleGeminiFeedbackService } from "../services/googleGeminiFeedbackService.js";
import type { GeminiFeedbackService } from "../services/geminiFeedbackService.js";

export async function runGeminiFeedback(params: {
  mediaPath: string;
  reviewType: string;
  model?: string;
  prompt?: string;
  outBaseDir: string;
  writeMarkdown?: boolean;
  service: GeminiFeedbackService;
}): Promise<{ outDir: string; jsonPath: string; mdPath?: string }> {
  const mediaPath = path.resolve(params.mediaPath);
  if (!(await fs.pathExists(mediaPath))) throw new Error(`Media file not found: ${mediaPath}`);

  const mimeType = detectImageMimeType(mediaPath);
  const runId = makeRunId("gemini-feedback", `${params.reviewType}-${path.basename(mediaPath)}`);
  const outDir = path.join(params.outBaseDir, runId);

  const result = await params.service.analyze({
    mediaPath,
    mimeType,
    reviewType: params.reviewType,
    model: params.model,
    prompt: params.prompt
  });

  const written = await writeFeedbackOutput({
    outDir,
    result,
    sourceFile: mediaPath,
    writeMarkdown: params.writeMarkdown
  });

  return { outDir, ...written };
}

export function registerGeminiFeedbackCommand(program: Command): void {
  program
    .command("gemini-feedback")
    .description("Analyze an image using Gemini and write structured feedback to out/feedback.")
    .argument("<path-to-media>", "Path to image file")
    .option("-m, --model <model>", "Gemini model (optional; default: auto fallback)", "gemini-1.5-flash")
    .option("-t, --type <reviewType>", "Review type (default: ui-design)", "ui-design")
    .option("--prompt <text>", "Custom analysis prompt override")
    .option("--md", "Also write markdown summary (summary.md)", false)
    .action(async (mediaPath: string, opts: { model?: string; type?: string; prompt?: string; md?: boolean }) => {
      try {
        const apiKey = requireEnvVar("GEMINI_API_KEY");
        const service = new GoogleGeminiFeedbackService(apiKey);

        const outBaseDir = path.resolve(process.cwd(), "out", "feedback");
        const { outDir, jsonPath, mdPath } = await runGeminiFeedback({
          mediaPath,
          reviewType: opts.type ?? "ui-design",
          model: opts.model, // keep optional; no hardcoded default
          prompt: opts.prompt,
          outBaseDir,
          writeMarkdown: Boolean(opts.md),
          service
        });

        console.log(outDir);
        console.log(jsonPath);
        if (mdPath) console.log(mdPath);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`gemini-feedback failed: ${message}`);
        process.exitCode = 1;
      }
    });
}
