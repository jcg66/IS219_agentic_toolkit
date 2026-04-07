export function makeRunId(prefix, topic) {
    const safe = topic
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "")
        .slice(0, 60);
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    return `${prefix}_${ts}${safe ? `_${safe}` : ""}`;
}
