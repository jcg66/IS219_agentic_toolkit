import os from "node:os";
import path from "node:path";
import fs from "fs-extra";
import { describe, expect, it } from "vitest";
import { runImageGenerate } from "../src/commands/imageGenerate.js";
import type { ImageGenerationService } from "../src/services/imageGenerationService.js";

// 1x1 PNG (transparent) base64
const ONE_BY_ONE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/axzGegAAAAASUVORK5CYII=";

const mockService: ImageGenerationService = {
  async generate({ prompt, model, n, size }) {
    const count = n ?? 1;
    return {
      prompt,
      model: model ?? "mock-image-model",
      generatedAt: new Date(0).toISOString(),
      size,
      n: count,
      images: Array.from({ length: count }, () => ({ b64Json: ONE_BY_ONE_PNG_BASE64 })),
      raw: { ok: true }
    };
  }
};

describe("runImageGenerate", () => {
  it("writes result.json and image file(s)", async () => {
    const base = await fs.mkdtemp(path.join(os.tmpdir(), "ai-toolkit-"));
    const outBaseDir = path.join(base, "out", "images");

    const res = await runImageGenerate({
      prompt: "test prompt",
      outBaseDir,
      n: 1,
      size: "1024x1024",
      model: "mock",
      formatExt: "png",
      service: mockService
    });

    expect(await fs.pathExists(res.jsonPath)).toBe(true);
    expect(res.imagePaths.length).toBe(1);
    expect(await fs.pathExists(res.imagePaths[0]!)).toBe(true);

    const baseName = path.basename(res.imagePaths[0]!);
    expect(baseName).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z_.+-01\.png$/);

    const json = await fs.readJson(res.jsonPath);
    expect(json.prompt).toBe("test prompt");
    expect(json.n).toBe(1);
  });

  it("optionally writes summary.md", async () => {
    const base = await fs.mkdtemp(path.join(os.tmpdir(), "ai-toolkit-"));
    const outBaseDir = path.join(base, "out", "images");

    const res = await runImageGenerate({
      prompt: "md prompt",
      outBaseDir,
      n: 1,
      formatExt: "png",
      writeMarkdown: true,
      service: mockService
    });

    expect(res.mdPath).toBeTruthy();
    expect(await fs.pathExists(res.mdPath!)).toBe(true);
  });
});
