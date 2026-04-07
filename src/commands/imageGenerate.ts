import path from "node:path";
import type { Command } from "commander";
import { requireEnvVar } from "../config/env.js";
import { makeRunId } from "../core/runId.js";
import { writeImageOutput } from "../core/writeImageOutput.js";
import { OpenAIImageGenerationService } from "../services/openaiImageGenerationService.js";
import type { ImageGenerationService } from "../services/imageGenerationService.js";

export type RunImageGenerateParams = {
  prompt: string;
  n?: number;
  size?: string;
  model?: string;
  formatExt: "png" | "jpg" | "webp";
  outBaseDir: string; // repoRoot/out/images
  writeMarkdown?: boolean;
  service: ImageGenerationService;
};

function toFileSafeSlug(input: string, maxLen = 32): string {
  const s = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, maxLen);
  return s || "image";
}

function isoForFilename(d: Date): string {
  // Windows-safe ISO-ish timestamp
  return d.toISOString().replace(/[:.]/g, "-");
}

export async function runImageGenerate(p: RunImageGenerateParams): Promise<{
  outDir: string;
  jsonPath: string;
  imagePaths: string[];
  mdPath?: string;
}> {
  const now = new Date();
  const runId = makeRunId("image-generate", p.prompt);
  const outDir = path.join(p.outBaseDir, runId);

  const fileStem = `${isoForFilename(now)}_${toFileSafeSlug(p.prompt)}`;

  const result = await p.service.generate({
    prompt: p.prompt,
    n: p.n,
    size: p.size,
    model: p.model,
    responseFormat: "b64_json"
  });

  const written = await writeImageOutput({
    outDir,
    result,
    formatExt: p.formatExt,
    writeMarkdown: p.writeMarkdown,
    fileStem
  });

  return { outDir, ...written };
}

export function registerImageGenerateCommand(program: Command): void {
  program
    .command("image-generate")
    .description("Generate image(s) from a prompt using OpenAI; writes outputs to out/images.")
    .argument("<prompt>", "Text prompt for image generation")
    .option("-m, --model <model>", "OpenAI image model (default: gpt-image-1)")
    .option("-n, --n <count>", "Number of images (default: 1)", (v) => Number(v))
    .option("--size <size>", "Image size (model-dependent, e.g. 1024x1024)")
    .option("--format <ext>", "Output extension: png|jpg|webp (default: png)", "png")
    .option("--md", "Also write a markdown summary (summary.md)", false)
    .action(
      async (
        prompt: string,
        opts: { model?: string; n?: number; size?: string; format?: string; md?: boolean }
      ) => {
        const apiKey = requireEnvVar("OPENAI_API_KEY");
        const service = new OpenAIImageGenerationService(apiKey);

        const format = String(opts.format ?? "png").toLowerCase();
        if (format !== "png" && format !== "jpg" && format !== "webp") {
          throw new Error(`Invalid --format "${opts.format}". Use: png|jpg|webp`);
        }

        const outBaseDir = path.resolve(process.cwd(), "out", "images");
        const { outDir, jsonPath, imagePaths, mdPath } = await runImageGenerate({
          prompt,
          model: opts.model,
          n: Number.isFinite(opts.n as any) ? opts.n : undefined,
          size: opts.size,
          formatExt: format,
          outBaseDir,
          writeMarkdown: Boolean(opts.md),
          service
        });

        console.log(outDir);
        console.log(jsonPath);
        for (const p of imagePaths) console.log(p);
        if (mdPath) console.log(mdPath);
      }
    );
}
