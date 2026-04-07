import path from "node:path";
import fs from "fs-extra";
async function downloadToBuffer(url) {
    const res = await fetch(url);
    if (!res.ok)
        throw new Error(`Failed to download image: ${res.status} ${res.statusText}`);
    const ab = await res.arrayBuffer();
    return Buffer.from(ab);
}
export async function writeImageOutput(p) {
    await fs.ensureDir(p.outDir);
    const imagePaths = [];
    for (let i = 0; i < p.result.images.length; i++) {
        const img = p.result.images[i];
        const index = String(i + 1).padStart(2, "0");
        const fileName = `${p.fileStem}-${index}.${p.formatExt}`;
        const filePath = path.join(p.outDir, fileName);
        if (img.b64Json) {
            const buf = Buffer.from(img.b64Json, "base64");
            await fs.writeFile(filePath, buf);
            imagePaths.push(filePath);
            continue;
        }
        if (img.url) {
            const buf = await downloadToBuffer(img.url);
            await fs.writeFile(filePath, buf);
            imagePaths.push(filePath);
            continue;
        }
        throw new Error(`Image ${i + 1} missing both b64Json and url.`);
    }
    const jsonPath = path.join(p.outDir, "result.json");
    await fs.writeJson(jsonPath, { ...p.result, imagePaths }, { spaces: 2 });
    let mdPath;
    if (p.writeMarkdown) {
        mdPath = path.join(p.outDir, "summary.md");
        const md = [
            `# Image generation`,
            ``,
            `- generatedAt: ${p.result.generatedAt}`,
            `- model: ${p.result.model}`,
            p.result.size ? `- size: ${p.result.size}` : undefined,
            `- n: ${p.result.n}`,
            ``,
            `## Prompt`,
            ``,
            p.result.prompt
        ]
            .filter(Boolean)
            .join("\n");
        await fs.writeFile(mdPath, md, "utf8");
    }
    return { jsonPath, imagePaths, mdPath };
}
