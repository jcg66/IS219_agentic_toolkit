import path from "node:path";
const IMAGE_MIME_BY_EXT = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif"
};
export function detectImageMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mime = IMAGE_MIME_BY_EXT[ext];
    if (!mime)
        throw new Error(`Unsupported media type "${ext}". Supported: ${Object.keys(IMAGE_MIME_BY_EXT).join(", ")}`);
    return mime;
}
