import OpenAI from "openai";
import type { ImageGenerateParams, ImageGenerateResult, ImageGenerationService } from "./imageGenerationService.js";

const ALLOWED_IMAGE_SIZES = new Set([
  "auto",
  "256x256",
  "512x512",
  "1024x1024",
  "1536x1024",
  "1024x1536",
  "1792x1024",
  "1024x1792"
] as const);

function toOpenAiSize(size?: string): OpenAI.Images.ImageGenerateParams["size"] {
  if (size == null || size === "") return undefined;
  if (ALLOWED_IMAGE_SIZES.has(size as any)) return size as any;

  throw new Error(
    `Invalid image size "${size}". Allowed: ${Array.from(ALLOWED_IMAGE_SIZES).join(", ")}`
  );
}

function isUnknownResponseFormatError(err: unknown): boolean {
  // Compatibility pattern: tolerate provider/API-variant parameter differences.
  // Same defensive pattern is used in Gemini integration for model compatibility fallback.
  const e = err as any;
  return (
    e?.status === 400 &&
    (e?.param === "response_format" ||
      e?.error?.param === "response_format" ||
      String(e?.message ?? "").includes("Unknown parameter: 'response_format'"))
  );
}

export class OpenAIImageGenerationService implements ImageGenerationService {
  private readonly client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generate(params: ImageGenerateParams): Promise<ImageGenerateResult> {
    const model = params.model ?? "gpt-image-1";
    const n = params.n ?? 1;

    const baseRequest: any = {
      model,
      prompt: params.prompt,
      n,
      size: toOpenAiSize(params.size)
    };

    let resp: any;
    try {
      resp = await this.client.images.generate({
        ...baseRequest,
        ...(params.responseFormat ? { response_format: params.responseFormat } : {})
      });
    } catch (err) {
      if (params.responseFormat && isUnknownResponseFormatError(err)) {
        // Backward/variant compatibility: some endpoints/models reject `response_format`.
        resp = await this.client.images.generate(baseRequest);
      } else {
        throw err;
      }
    }

    const images = Array.isArray(resp?.data)
      ? resp.data.map((d: any) => ({ b64Json: d?.b64_json, url: d?.url }))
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
