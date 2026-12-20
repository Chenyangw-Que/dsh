/**
 * dsh-deepseek-skin — host half.
 *
 * Serves local image/video files to the browser half over the DSH web server.
 * Files are resolved from plugin row config or a playlist JSON file, streamed
 * only to the authenticated local web app, and never leave the machine.
 */

import { createReadStream, promises as fsp } from "node:fs";
import { homedir } from "node:os";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const name = "deepseek-skin";
export const inject = ["webServer"];

const STATUS_PATH = "/deepseek-skin/status";
const MEDIA_PATH = "/deepseek-skin/media";
const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".mkv": "video/x-matroska",
  ".avi": "video/x-msvideo",
  ".ogv": "video/ogg",
  ".ogg": "video/ogg",
  ".ts": "video/mp2t"
};

function clamp(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

function expandHome(value) {
  if (value === "~") return homedir();
  if (value.startsWith("~/") || value.startsWith("~\\")) return resolve(homedir(), value.slice(2));
  return value;
}

function isResource(value) {
  return typeof value === "string" && value.trim() !== "";
}

function mimeOf(path) {
  return MIME_BY_EXT[extname(path).toLowerCase()] ?? "application/octet-stream";
}

function isImage(path) {
  return mimeOf(path).startsWith("image/");
}

function normalizeResources(raw) {
  if (Array.isArray(raw)) {
    return raw.filter(isResource).map((path) => resolve(expandHome(String(path).trim())));
  }
  if (isResource(raw)) return [resolve(expandHome(raw.trim()))];
  return [];
}

async function readPlaylist(path) {
  try {
    const raw = await fsp.readFile(path, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((item) => String(item));
    if (Array.isArray(parsed?.resources)) return parsed.resources.map((item) => String(item));
  } catch {
    // Ignore invalid or unreadable playlists; status reports the effective list.
  }
  return [];
}

async function readOptions(config) {
  const raw = config && typeof config === "object" ? config : {};
  const resources = normalizeResources(raw.resources);
  const playlist = typeof raw.playlist === "string" && raw.playlist.trim() !== "" ? resolve(expandHome(raw.playlist.trim())) : undefined;
  const playlistResources = playlist === undefined ? [] : await readPlaylist(playlist);
  return {
    resources: resolveAll([...resources, ...playlistResources]),
    playlist,
    autoplay: raw.autoplay !== false,
    muted: raw.muted !== false,
    loop: raw.loop !== false,
    fit: raw.fit === "contain" ? "contain" : "cover",
    opacity: clamp(raw.opacity, 0, 100, 55),
    veil: clamp(raw.veil, 0, 100, 20),
    rate: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].includes(Number(raw.rate)) ? Number(raw.rate) : 1
  };
}

function resolveAll(paths) {
  const unique = [];
  const seen = new Set();
  for (const path of paths) {
    if (!seen.has(path)) {
      seen.add(path);
      unique.push(path);
    }
  }
  return unique;
}

function revisionOf(stat) {
  return `${stat.size.toString(36)}-${Math.round(stat.mtimeMs).toString(36)}`;
}

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "content-length": Buffer.byteLength(payload)
  });
  res.end(payload);
}

function parseRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim());
  if (match === null) return null;
  const [, rawStart, rawEnd] = match;
  if (rawStart === "" && rawEnd === "") return null;
  let start;
  let end;
  if (rawStart === "") {
    const suffix = Number(rawEnd);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd === "" ? size - 1 : Number(rawEnd);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end < start) return null;
  }
  if (start >= size) return "unsat";
  return { start, end: Math.min(end, size - 1) };
}

async function resourceAt(options, index) {
  if (options.resources.length === 0) return null;
  const bounded = ((Number(index) % options.resources.length) + options.resources.length) % options.resources.length;
  const path = options.resources[Number.isFinite(bounded) ? bounded : 0];
  try {
    const stat = await fsp.stat(path);
    if (!stat.isFile()) return { path, error: "not-a-file" };
    return { path, stat, image: isImage(path) };
  } catch (error) {
    return { path, error: error?.code === "ENOENT" ? "missing" : "unreadable" };
  }
}

async function serveStatus(res, options) {
  const items = [];
  for (const path of options.resources) {
    try {
      const stat = await fsp.stat(path);
      items.push(stat.isFile() ? {
        path,
        ok: true,
        image: isImage(path),
        size: stat.size,
        rev: revisionOf(stat)
      } : { path, ok: false, error: "not-a-file" });
    } catch (error) {
      items.push({ path, ok: false, error: error?.code === "ENOENT" ? "missing" : "unreadable" });
    }
  }
  json(res, 200, {
    ok: items.some((item) => item.ok),
    count: items.length,
    playlist: options.playlist,
    resources: items,
    defaults: {
      autoplay: options.autoplay,
      muted: options.muted,
      loop: options.loop,
      fit: options.fit,
      opacity: options.opacity,
      veil: options.veil,
      rate: options.rate
    }
  });
}

async function serveMedia(req, res, options) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { allow: "GET, HEAD", "content-type": "text/plain; charset=utf-8" });
    res.end("method not allowed");
    return;
  }
  const index = Number(new URL(req.url ?? MEDIA_PATH, "http://local").searchParams.get("index") ?? 0);
  const item = await resourceAt(options, index);
  if (item === null) {
    json(res, 404, { ok: false, error: "no-resources" });
    return;
  }
  if (item.error) {
    json(res, item.error === "missing" ? 404 : 500, { ok: false, error: item.error, path: item.path });
    return;
  }
  const { path, stat, image } = item;
  const size = stat.size;
  const rev = revisionOf(stat);
  const headers = {
    "content-type": mimeOf(path),
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=604800, immutable",
    etag: `"${rev}"`,
    "last-modified": stat.mtime.toUTCString(),
    "x-content-type-options": "nosniff"
  };
  const range = image ? null : parseRange(req.headers.range, size);
  if (range === "unsat") {
    res.writeHead(416, { ...headers, "content-range": `bytes */${size}` });
    res.end();
    return;
  }
  if (req.method === "HEAD") {
    if (range === null) res.writeHead(200, { ...headers, "content-length": size });
    else res.writeHead(206, {
      ...headers,
      "content-length": range.end - range.start + 1,
      "content-range": `bytes ${range.start}-${range.end}/${size}`
    });
    res.end();
    return;
  }
  if (range === null) {
    res.writeHead(200, { ...headers, "content-length": size });
    createReadStream(path).pipe(res);
    return;
  }
  res.writeHead(206, {
    ...headers,
    "content-length": range.end - range.start + 1,
    "content-range": `bytes ${range.start}-${range.end}/${size}`
  });
  const stream = createReadStream(path, { start: range.start, end: range.end });
  req.on("close", () => stream.destroy());
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}

export function apply(ctx, config) {
  const mediaRoute = ctx.webServer.register({
    kind: "prefix",
    path: MEDIA_PATH,
    handler: async (req, res) => {
      const options = await readOptions(config);
      await serveMedia(req, res, options);
    }
  });
  const statusRoute = ctx.webServer.register({
    kind: "exact",
    path: STATUS_PATH,
    handler: async (_req, res) => {
      const options = await readOptions(config);
      await serveStatus(res, options);
    }
  });
  ctx.effect(() => {
    mediaRoute.dispose();
    statusRoute.dispose();
  });
}
