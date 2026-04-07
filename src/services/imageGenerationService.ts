export type ImageGenerateParams = {
  prompt: string;
  n?: number;
  size?: string;
  model?: string;
  responseFormat?: "b64_json" | "url";
};

export type GeneratedImage = {
  b64Json?: string;
  url?: string;
};

export type ImageGenerateResult = {
  prompt: string;
  model: string;
  generatedAt: string; // ISO
  size?: string;
  n: number;
  images: GeneratedImage[];
  raw: unknown;
};

export interface ImageGenerationService {
  generate(params: ImageGenerateParams): Promise<ImageGenerateResult>;
}
