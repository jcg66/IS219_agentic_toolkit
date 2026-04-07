import { Command } from "commander";
import { registerHelloWorldCommand } from "../commands/helloWorld.js";
import { registerWebSearchCommand } from "../commands/webSearch.js";
import { registerImageGenerateCommand } from "../commands/imageGenerate.js";
import { registerGeminiFeedbackCommand } from "../commands/geminiFeedback.js";
export function buildProgram() {
    const program = new Command()
        .name("ai-toolkit")
        .description("CLI AI Toolkit")
        .version("0.0.0");
    registerHelloWorldCommand(program);
    registerWebSearchCommand(program);
    registerImageGenerateCommand(program);
    registerGeminiFeedbackCommand(program);
    return program;
}
