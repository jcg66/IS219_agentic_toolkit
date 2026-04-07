import { describe, expect, it } from "vitest";
import { buildProgram } from "../src/core/buildProgram.js";

describe("buildProgram", () => {
  it("registers hello-world", () => {
    const program = buildProgram();
    const commandNames = program.commands.map((c) => c.name());
    expect(commandNames).toContain("hello-world");
  });
});
