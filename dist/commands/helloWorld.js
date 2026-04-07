export function helloWorldMessage(name) {
    const target = (name ?? "").trim() || "world";
    return `Hello, ${target}!`;
}
export function registerHelloWorldCommand(program) {
    program
        .command("hello-world")
        .description("Print a friendly greeting (sanity-check command).")
        .argument("[name]", "Optional name to greet")
        .action((name) => {
        // Keep command output stable/minimal for agent consumption.
        console.log(helloWorldMessage(name));
    });
}
