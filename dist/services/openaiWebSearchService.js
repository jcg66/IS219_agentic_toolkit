import OpenAI from "openai";
function bestEffortOutputText(resp) {
    // The OpenAI SDK has evolved; keep this tolerant.
    if (typeof resp?.output_text === "string" && resp.output_text.trim())
        return resp.output_text.trim();
    if (typeof resp?.text === "string" && resp.text.trim())
        return resp.text.trim();
    return "";
}
export class OpenAIWebSearchService {
    client;
    constructor(apiKey) {
        this.client = new OpenAI({ apiKey });
    }
    async search(params) {
        const model = params.model ?? "gpt-4.1-mini";
        const input = [
            `Do a web search on the topic: ${params.topic}`,
            params.maxResults ? `Return up to ${params.maxResults} key results.` : "Return key results.",
            "Respond with a concise, factual summary and include sources when available."
        ].join("\n");
        // Uses Responses API + web_search tool (name may vary by SDK version; adjust if needed).
        const resp = await this.client.responses.create({
            model,
            input,
            tools: [{ type: "web_search_preview" }]
        });
        return {
            topic: params.topic,
            model,
            retrievedAt: new Date().toISOString(),
            text: bestEffortOutputText(resp),
            raw: resp
        };
    }
}
