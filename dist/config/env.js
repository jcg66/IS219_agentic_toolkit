import { config as dotenvConfig } from "dotenv";
import { z } from "zod";
const EnvSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).optional(),
    OPENAI_API_KEY: z.string().min(1).optional(),
    GEMINI_API_KEY: z.string().min(1).optional()
});
let cached;
export function loadEnv() {
    if (cached)
        return cached;
    dotenvConfig();
    const parsed = EnvSchema.safeParse(process.env);
    if (!parsed.success) {
        const message = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
        throw new Error(`Invalid environment:\n${message}`);
    }
    cached = parsed.data;
    return cached;
}
export function requireEnvVar(name) {
    const env = loadEnv();
    const v = env[name];
    if (!v || !v.trim())
        throw new Error(`Missing required environment variable: ${name}`);
    return v.trim();
}
