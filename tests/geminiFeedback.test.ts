import os from "node:os";
import path from "node:path";
import fs from "fs-extra";
import { describe, expect, it } from "vitest";
import { runGeminiFeedback } from "../src/commands/geminiFeedback.js";
import type { GeminiFeedbackService } from "../src/services/geminiFeedbackService.js";

const PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/axzGegAAAAASUVORK5CYII=";

const mockService: GeminiFeedbackService = {
  async analyze({ reviewType, model }) {
    return {
      reviewType,
      model: model ?? "mock-gemini",
      analyzedAt: new Date(0).toISOString(),
      text: "Strengths: clear hierarchy\nIssues: low contrast",
      summary: "Clear hierarchy with accessibility improvements needed.",
      raw: { ok: true }
    };
  }
};

describe("runGeminiFeedback", () => {
  it("writes result.json and optional summary.md", async () => {
    const base = await fs.mkdtemp(path.join(os.tmpdir(), "ai-toolkit-"));
    const mediaPath = path.join(base, "sample.png");
    await fs.writeFile(mediaPath, Buffer.from(PNG_BASE64, "base64"));

    const outBaseDir = path.join(base, "out", "feedback");
    const res = await runGeminiFeedback({
      mediaPath,
      reviewType: "ui-design",
      outBaseDir,
      writeMarkdown: true,
      service: mockService
    });

    expect(await fs.pathExists(res.jsonPath)).toBe(true);
    expect(await fs.pathExists(res.mdPath!)).toBe(true);
  });

  it("fails for missing file", async () => {
    const base = await fs.mkdtemp(path.join(os.tmpdir(), "ai-toolkit-"));
    const outBaseDir = path.join(base, "out", "feedback");

    await expect(
      runGeminiFeedback({
        mediaPath: path.join(base, "missing.png"),
        reviewType: "ui-design",
        outBaseDir,
        service: mockService
      })
    ).rejects.toThrow("Media file not found");
  });
});
