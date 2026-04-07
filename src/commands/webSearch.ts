import path from "node:path";
import type { Command } from "commander";
import { requireEnvVar } from "../config/env.js";
import { makeRunId } from "../core/runId.js";
import { writeResearchOutput } from "../core/writeResearchOutput.js";
import { OpenAIWebSearchService } from "../services/openaiWebSearchService.js";
import type { WebSearchService } from "../services/webSearchService.js";

export type RunWebSearchParams = {
  topic: string;
  maxResults?: number;
  model?: string;
  outBaseDir: string; // repoRoot/out/research
  writeMarkdown?: boolean;
  service: WebSearchService;
};

export async function runWebSearch(p: RunWebSearchParams): Promise<{
  outDir: string;
  jsonPath: string;
  mdPath?: string;
}> {
  const runId = makeRunId("web-search", p.topic);
  const outDir = path.join(p.outBaseDir, runId);

  const result = await p.service.search({
    topic: p.topic,
    maxResults: p.maxResults,
    model: p.model
  });

  const written = await writeResearchOutput({
    outDir,
    result,
    writeMarkdown: p.writeMarkdown
  });

  return { outDir, ...written };
}

export function registerWebSearchCommand(program: Command): void {
  program
    .command("web-search")
    .description("Search the web (via OpenAI) for up-to-date research on a topic; writes results to out/research.")
    .argument("<topic>", "Topic to research")
    .option("-m, --model <model>", "OpenAI model (default: gpt-4.1-mini)")
    .option("--max-results <n>", "Hint for number of results", (v) => Number(v))
    .option("--md", "Also write a markdown summary (summary.md)", false)
    .action(async (topic: string, opts: { model?: string; maxResults?: number; md?: boolean }) => {
      const apiKey = requireEnvVar("OPENAI_API_KEY");
      const service = new OpenAIWebSearchService(apiKey);

      const outBaseDir = path.resolve(process.cwd(), "out", "research");
      const { outDir, jsonPath, mdPath } = await runWebSearch({
        topic,
        model: opts.model,
        maxResults: Number.isFinite(opts.maxResults as any) ? opts.maxResults : undefined,
        outBaseDir,
        writeMarkdown: Boolean(opts.md),
        service
      });

      // stable, agent-friendly: print where outputs went
      console.log(outDir);
      console.log(jsonPath);
      if (mdPath) console.log(mdPath);
    });
}
