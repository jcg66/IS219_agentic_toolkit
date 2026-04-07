export type WebSearchParams = {
  topic: string;
  maxResults?: number;
  model?: string;
};

export type WebSearchResult = {
  topic: string;
  model: string;
  retrievedAt: string; // ISO
  text: string; // best-effort plain text summary
  raw: unknown; // full provider response for traceability
};

export interface WebSearchService {
  search(params: WebSearchParams): Promise<WebSearchResult>;
}
