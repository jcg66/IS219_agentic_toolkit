import path from "node:path";
import fs from "fs-extra";
import type { GeminiFeedbackResult } from "../services/geminiFeedbackService.js";

export async function writeFeedbackOutput(params: {
  outDir: string;
  result: GeminiFeedbackResult;
  sourceFile: string;
  writeMarkdown?: boolean;
}): Promise<{ jsonPath: string; mdPath?: string }> {
  await fs.ensureDir(params.outDir);

  const jsonPath = path.join(params.outDir, "result.json");
  await fs.writeJson(
    jsonPath,
    {
      tool: "gemini-feedback",
      sourceFile: params.sourceFile,
      ...params.result
    },
    { spaces: 2 }
  );

  let mdPath: string | undefined;
  if (params.writeMarkdown) {
    mdPath = path.join(params.outDir, "summary.md");
    await fs.writeFile(
      mdPath,
      `# Gemini Feedback\n\n- model: ${params.result.model}\n- analyzedAt: ${params.result.analyzedAt}\n\n## Summary\n\n${params.result.summary}\n\n## Full Feedback\n\n${params.result.text}\n`,
      "utf8"
    );
  }

  return { jsonPath, mdPath };
}
