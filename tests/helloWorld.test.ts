import { describe, expect, it } from "vitest";
import { helloWorldMessage } from "../src/commands/helloWorld.js";

describe("helloWorldMessage", () => {
  it("defaults to world", () => {
    expect(helloWorldMessage()).toBe("Hello, world!");
  });

  it("trims and uses provided name", () => {
    expect(helloWorldMessage("  Ada  ")).toBe("Hello, Ada!");
  });

  it("treats blank name as world", () => {
    expect(helloWorldMessage("   ")).toBe("Hello, world!");
  });
});
