import OpenAI from "openai";
const ALLOWED_IMAGE_SIZES = new Set([
    "auto",
    "256x256",
    "512x512",
    "1024x1024",
    "1536x1024",
    "1024x1536",
    "1792x1024",
    "1024x1792"
]);
function toOpenAiSize(size) {
    if (size == null || size === "")
        return undefined;
    if (ALLOWED_IMAGE_SIZES.has(size))
        return size;
    throw new Error(`Invalid image size "${size}". Allowed: ${Array.from(ALLOWED_IMAGE_SIZES).join(", ")}`);
}
function isUnknownResponseFormatError(err) {
    // Compatibility pattern: tolerate provider/API-variant parameter differences.
    // Same defensive pattern is used in Gemini integration for model compatibility fallback.
    const e = err;
    return (e?.status === 400 &&
        (e?.param === "response_format" ||
            e?.error?.param === "response_format" ||
            String(e?.message ?? "").includes("Unknown parameter: 'response_format'")));
}
export class OpenAIImageGenerationService {
    client;
    constructor(apiKey) {
        this.client = new OpenAI({ apiKey });
    }
    async generate(params) {
        const model = params.model ?? "gpt-image-1";
        const n = params.n ?? 1;
        const baseRequest = {
            model,
            prompt: params.prompt,
            n,
            size: toOpenAiSize(params.size)
        };
        let resp;
        try {
            resp = await this.client.images.generate({
                ...baseRequest,
                ...(params.responseFormat ? { response_format: params.responseFormat } : {})
            });
        }
        catch (err) {
            if (params.responseFormat && isUnknownResponseFormatError(err)) {
                // Backward/variant compatibility: some endpoints/models reject `response_format`.
                resp = await this.client.images.generate(baseRequest);
            }
            else {
                throw err;
            }
        }
        const images = Array.isArray(resp?.data)
            ? resp.data.map((d) => ({ b64Json: d?.b64_json, url: d?.url }))
            : [];
        return {
            prompt: params.prompt,
            model,
            generatedAt: new Date().toISOString(),
            size: params.size,
            n,
            images,
            raw: resp
        };
    }
}
