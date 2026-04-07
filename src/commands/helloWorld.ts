import type { Command } from "commander";

export function helloWorldMessage(name?: string): string {
  const target = (name ?? "").trim() || "world";
  return `Hello, ${target}!`;
}

export function registerHelloWorldCommand(program: Command): void {
  program
    .command("hello-world")
    .description("Print a friendly greeting (sanity-check command).")
    .argument("[name]", "Optional name to greet")
    .action((name?: string) => {
      // Keep command output stable/minimal for agent consumption.
      console.log(helloWorldMessage(name));
    });
}
