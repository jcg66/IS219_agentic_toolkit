export type GeminiFeedbackParams = {
  mediaPath: string;
  mimeType: string;
  reviewType: string;
  model?: string;
  prompt?: string;
};

export type GeminiFeedbackResult = {
  reviewType: string;
  model: string;
  analyzedAt: string;
  text: string;
  summary: string;
  raw: unknown;
};

export interface GeminiFeedbackService {
  analyze(params: GeminiFeedbackParams): Promise<GeminiFeedbackResult>;
}
