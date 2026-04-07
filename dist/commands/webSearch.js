import path from "node:path";
import { requireEnvVar } from "../config/env.js";
import { makeRunId } from "../core/runId.js";
import { writeResearchOutput } from "../core/writeResearchOutput.js";
import { OpenAIWebSearchService } from "../services/openaiWebSearchService.js";
export async function runWebSearch(p) {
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
export function registerWebSearchCommand(program) {
    program
        .command("web-search")
        .description("Search the web (via OpenAI) for up-to-date research on a topic; writes results to out/research.")
        .argument("<topic>", "Topic to research")
        .option("-m, --model <model>", "OpenAI model (default: gpt-4.1-mini)")
        .option("--max-results <n>", "Hint for number of results", (v) => Number(v))
        .option("--md", "Also write a markdown summary (summary.md)", false)
        .action(async (topic, opts) => {
        const apiKey = requireEnvVar("OPENAI_API_KEY");
        const service = new OpenAIWebSearchService(apiKey);
        const outBaseDir = path.resolve(process.cwd(), "out", "research");
        const { outDir, jsonPath, mdPath } = await runWebSearch({
            topic,
            model: opts.model,
            maxResults: Number.isFinite(opts.maxResults) ? opts.maxResults : undefined,
            outBaseDir,
            writeMarkdown: Boolean(opts.md),
            service
        });
        // stable, agent-friendly: print where outputs went
        console.log(outDir);
        console.log(jsonPath);
        if (mdPath)
            console.log(mdPath);
    });
}
