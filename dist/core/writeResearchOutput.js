import path from "node:path";
import fs from "fs-extra";
export async function writeResearchOutput(p) {
    await fs.ensureDir(p.outDir);
    const jsonPath = path.join(p.outDir, "result.json");
    await fs.writeJson(jsonPath, p.result, { spaces: 2 });
    let mdPath;
    if (p.writeMarkdown) {
        mdPath = path.join(p.outDir, "summary.md");
        const md = [
            `# Web search: ${p.result.topic}`,
            ``,
            `- retrievedAt: ${p.result.retrievedAt}`,
            `- model: ${p.result.model}`,
            ``,
            p.result.text?.trim() ? p.result.text.trim() : "_(no text output extracted; see result.json raw)_"
        ].join("\n");
        await fs.writeFile(mdPath, md, "utf8");
    }
    return { jsonPath, mdPath };
}
