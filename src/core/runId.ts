export function makeRunId(prefix: string, topic: string): string {
  const safe = topic
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60);

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  return `${prefix}_${ts}${safe ? `_${safe}` : ""}`;
}
