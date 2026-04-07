import os from "node:os";
import path from "node:path";
import fs from "fs-extra";
import { describe, expect, it } from "vitest";
import { runWebSearch } from "../src/commands/webSearch.js";
import type { WebSearchService } from "../src/services/webSearchService.js";

const mockService: WebSearchService = {
  async search({ topic, model }) {
    return {
      topic,
      model: model ?? "mock-model",
      retrievedAt: new Date(0).toISOString(),
      text: `Mock summary for ${topic}`,
      raw: { ok: true }
    };
  }
};

describe("runWebSearch", () => {
  it("writes result.json under out/research/<runId>", async () => {
    const base = await fs.mkdtemp(path.join(os.tmpdir(), "ai-toolkit-"));
    const outBaseDir = path.join(base, "out", "research");

    const res = await runWebSearch({
      topic: "test topic",
      outBaseDir,
      service: mockService
    });

    expect(await fs.pathExists(res.jsonPath)).toBe(true);

    const json = await fs.readJson(res.jsonPath);
    expect(json.topic).toBe("test topic");
    expect(json.text).toContain("Mock summary");
  });

  it("optionally writes summary.md", async () => {
    const base = await fs.mkdtemp(path.join(os.tmpdir(), "ai-toolkit-"));
    const outBaseDir = path.join(base, "out", "research");

    const res = await runWebSearch({
      topic: "md topic",
      outBaseDir,
      writeMarkdown: true,
      service: mockService
    });

    expect(res.mdPath).toBeTruthy();
    expect(await fs.pathExists(res.mdPath!)).toBe(true);
  });
});
