import fs from "node:fs/promises";
import { GoogleGenerativeAI } from "@google/generative-ai";
function buildPrompt(reviewType, custom) {
    if (custom?.trim())
        return custom.trim();
    return [
        `Analyze this image as a ${reviewType} review.`,
        "Return structured feedback with sections:",
        "1) Summary",
        "2) Strengths",
        "3) Issues (with severity: low|medium|high)",
        "4) Accessibility notes",
        "5) Prioritized recommendations"
    ].join("\n");
}
function isModelNotFoundError(err) {
    const e = err;
    const msg = String(e?.message ?? "");
    return e?.status === 404 && (msg.includes("is not found") || msg.includes("not supported for generateContent"));
}
function modelCandidates(preferred) {
    const fallback = ["gemini-2.0-flash", "gemini-1.5-flash-latest", "gemini-1.5-flash"];
    if (!preferred)
        return fallback;
    return [preferred, ...fallback.filter((m) => m !== preferred)];
}
export class GoogleGeminiFeedbackService {
    genAI;
    constructor(apiKey) {
        this.genAI = new GoogleGenerativeAI(apiKey);
    }
    async analyze(params) {
        const bytes = await fs.readFile(params.mediaPath);
        const base64Data = bytes.toString("base64");
        const candidates = modelCandidates(params.model);
        let lastErr;
        for (const model of candidates) {
            try {
                const geminiModel = this.genAI.getGenerativeModel({ model });
                const response = await geminiModel.generateContent({
                    contents: [
                        {
                            role: "user",
                            parts: [
                                { text: buildPrompt(params.reviewType, params.prompt) },
                                { inlineData: { mimeType: params.mimeType, data: base64Data } }
                            ]
                        }
                    ]
                });
                const text = response.response.text() ?? "";
                const summary = (text.split("\n").find((line) => line.trim()) ?? "").trim();
                return {
                    reviewType: params.reviewType,
                    model,
                    analyzedAt: new Date().toISOString(),
                    text,
                    summary,
                    raw: response
                };
            }
            catch (err) {
                lastErr = err;
                if (isModelNotFoundError(err))
                    continue; // always try next candidate
                throw err;
            }
        }
        const original = lastErr instanceof Error ? lastErr.message : String(lastErr);
        throw new Error(`No compatible Gemini model found. Tried: ${candidates.join(", ")}. Last error: ${original}`);
    }
}
