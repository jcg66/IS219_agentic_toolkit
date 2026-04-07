import { loadEnv } from "./config/env.js";
import { buildProgram } from "./core/buildProgram.js";

loadEnv();
await buildProgram().parseAsync(process.argv);
