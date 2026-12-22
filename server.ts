import { GoogleGenAI, Type } from "@google/genai";
import { execFile } from "child_process";
import crypto from "crypto";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import http from "http";
import os from "os";
import path from "path";
import { promisify } from "util";

dotenv.config();

const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || 3000);
const GEMINI_MODEL = "gemini-4-hydrogen";
const AI_SUBTITLE_MODEL = "gemini-helium";
const AUDIO_TRANSCRIBE_MODEL = "gemini-3.5-transcribe";

const MAX_AUTO_SUB_UPLOAD_BYTES = 150 * 1024 * 1024;
const MAX_AUTO_SUB_CHUNK_BYTES = 5 * 1024 * 1024;
const AUTO_SUB_CHUNK_SEC = 180;
const AUTO_SUB_MAX_CHUNKS = 10; // up to 30 minutes per run (far fewer API calls on Free Tier)
const AUTO_SUB_CONCURRENCY = 3;
const GEMINI_AUDIO_FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  GEMINI_MODEL,
  AI_SUBTITLE_MODEL,
];
const GEMINI_TRANSLATE_FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  GEMINI_MODEL,
  AI_SUBTITLE_MODEL,
];
const geminiModelCooldownUntil = new Map<string, number>();

function isDailyQuotaError(err: unknown): boolean {
  const msg = getErrorMessage(err);
  return /per day|daily|requests per day|retry in \d+h|limit:\s*0\b/i.test(msg);
}

function getModelCooldownMs(err: unknown): number {
  const msg = getErrorMessage(err);
  const hourMatch = msg.match(/retry in\s+(\d+)\s*h/i);
  if (hourMatch) {
    return Math.min(24 * 60 * 60 * 1000, Math.max(1, Number(hourMatch[1])) * 60 * 60 * 1000);
  }
  const minMatch = msg.match(/retry in\s+(\d+)\s*m/i);
  if (minMatch) {
    return Math.min(60 * 60 * 1000, Math.max(1, Number(minMatch[1])) * 60 * 1000);
  }
  return isDailyQuotaError(err) ? 60 * 60 * 1000 : 0;
}
const UPLOAD_JOB_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let autoSubtitleInFlight = 0;

interface PendingAutoSubJob {
  id: string;
  tempDir: string;
  inputPath: string;
  bytesWritten: number;
  expectedBytes: number;
  createdAt: number;
}
const pendingAutoSubJobs = new Map<string, PendingAutoSubJob>();

const cleanupInterval = setInterval(() => {
  const cutoff = Date.now() - 10 * 60 * 1000;
  for (const [id, job] of pendingAutoSubJobs.entries()) {
    if (job.createdAt < cutoff) {
      pendingAutoSubJobs.delete(id);
      void fs.promises
        .rm(job.tempDir, { recursive: true, force: true })
        .catch(() => {});
    }
  }
}, 5 * 60 * 1000);
cleanupInterval.unref?.();

// Shared server-side Gemini clients (module scope per SDK guidelines).
const sharedAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || undefined,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

// Dedicated v1beta client required for gemini-3.5-transcribe on @google/genai >= 3.0.
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || undefined,
  apiVersion: "v1beta",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

class MissingApiKeyError extends Error {
  statusCode = 503;
  constructor() {
    super(
      "Automatic AI subtitles need at least one API key in Settings > Secrets: GEMINI_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, or OPENROUTER_API_KEY."
    );
    this.name = "MissingApiKeyError";
  }
}

type SubtitleProvider = "gemini" | "groq" | "openai" | "openrouter";

const API_KEY_PATTERN_RE =
  /\b(?:sk-or-v1-[A-Za-z0-9_-]+|sk-(?:proj-)?[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,})\b/g;
const MODEL_NAME_VALID_RE = /^[A-Za-z0-9][A-Za-z0-9._/:@-]{0,120}$/;
const warnedInvalidModelVars = new Set<string>();

function redactSecrets(text: string): string {
  return String(text || "").replace(API_KEY_PATTERN_RE, "[REDACTED_KEY]");
}

function cleanEnvSecret(raw: string | undefined): string {
  return String(raw || "")
    .trim()
    .replace(/^['"]+|['"]+$/g, "")
    .replace(/^Bearer\s+/i, "")
    .trim();
}

function looksLikeApiKey(value: string): boolean {
  return /^(?:sk-or-|sk-|gsk_|AIza|xai-|Bearer\s+)/i.test(value);
}

const OPENROUTER_FALLBACK_MODELS = [
  "google/gemini-3.8-flash",
  "google/gemini-3.5-flash-lite",
  "google/gemini-2.5-flash-lite",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
];
const RETIRED_OPENROUTER_MODELS = new Set(["google/gemini-2.5-flash"]);

function getOpenRouterCandidateModels(): string[] {
  const configured = resolveModelName(
    process.env.OPENROUTER_MODEL,
    OPENROUTER_FALLBACK_MODELS[0],
    "OPENROUTER_MODEL"
  );
  const candidates: string[] = [];
  if (configured && !RETIRED_OPENROUTER_MODELS.has(configured.toLowerCase())) {
    candidates.push(configured);
  }
  for (const m of OPENROUTER_FALLBACK_MODELS) {
    if (!candidates.includes(m)) candidates.push(m);
  }
  return candidates;
}

function resolveModelName(
  raw: string | undefined,
  fallback: string,
  envVarName: string
): string {
  const cleaned = cleanEnvSecret(raw);
  if (!cleaned) return fallback;
  if (looksLikeApiKey(cleaned) || !MODEL_NAME_VALID_RE.test(cleaned)) {
    if (!warnedInvalidModelVars.has(envVarName)) {
      warnedInvalidModelVars.add(envVarName);
      console.warn(
        `[config] ${envVarName} contains an invalid model ID (looks like an API key or malformed string); falling back to "${fallback}". Please update ${envVarName} in Settings > Secrets.`
      );
    }
    return fallback;
  }
  if (
    envVarName === "OPENROUTER_MODEL" &&
    RETIRED_OPENROUTER_MODELS.has(cleaned.toLowerCase())
  ) {
    return fallback;
  }
  return cleaned;
}

function getConfiguredApiKey(): string {
  return cleanEnvSecret(process.env.GEMINI_API_KEY || process.env.API_KEY);
}

function getGroqApiKey(): string {
  return cleanEnvSecret(process.env.GROQ_API_KEY);
}

function getOpenAiApiKey(): string {
  return cleanEnvSecret(process.env.OPENAI_API_KEY);
}

function getOpenRouterApiKey(): string {
  return cleanEnvSecret(process.env.OPENROUTER_API_KEY);
}

function getConfiguredSubtitleProviders(): SubtitleProvider[] {
  const list: SubtitleProvider[] = [];
  if (getConfiguredApiKey()) list.push("gemini");
  if (getGroqApiKey()) list.push("groq");
  if (getOpenAiApiKey()) list.push("openai");
  if (getOpenRouterApiKey()) list.push("openrouter");
  return list;
}

function getAiClient(): GoogleGenAI {
  if (!getConfiguredApiKey()) {
    throw new MissingApiKeyError();
  }
  return sharedAi;
}

function getAudioAiClient(): GoogleGenAI {
  if (!getConfiguredApiKey()) {
    throw new MissingApiKeyError();
  }
  return audioAi;
}

function getErrorStatus(err: unknown): number {
  if (err instanceof MissingApiKeyError) return err.statusCode;
  if (
    err &&
    typeof err === "object" &&
    "status" in err &&
    typeof (err as { status?: unknown }).status === "number"
  ) {
    const code = (err as { status: number }).status;
    if (code >= 400 && code < 600) return code;
  }
  return 500;
}

function getErrorMessage(err: unknown): string {
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === "string"
      ? err
      : "Unknown server error";
  return redactSecrets(msg);
}

export interface OnlineVideoResult {
  videoId: string;
  url: string;
  title: string;
  author: string;
  thumbnailUrl: string;
  note?: string;
}

export interface OnlineSubtitleCue {
  id: number;
  start: number;
  end: number;
  text: string;
  translation: string;
  translationUr: string;
  translationSd: string;
}

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const JP_CHAR_RE = /[\u3040-\u309f\u30a0-\u30ff\u3400-\u9faf]/;

function extractYouTubeId(input: string): string | null {
  const trimmed = String(input || "").trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_RE.test(trimmed)) return trimmed;

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1] && YOUTUBE_ID_RE.test(m[1])) {
      return m[1];
    }
  }
  return null;
}

function extractAllYouTubeIdsFromText(text: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  const re =
    /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?[^\s"'<>)]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/g;
  let match: RegExpExecArray | null = re.exec(text);
  while (match) {
    const id = match[1];
    if (id && !seen.has(id)) {
      seen.add(id);
      found.push(id);
    }
    match = re.exec(text);
  }
  return found;
}

async function fetchYouTubeOEmbed(
  videoId: string
): Promise<OnlineVideoResult | null> {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    watchUrl
  )}&format=json`;
  try {
    const resp = await fetch(oembedUrl, {
      signal: AbortSignal.timeout(6000),
      headers: {
        Accept: "application/json",
      },
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
    if (!data?.title) return null;
    return {
      videoId,
      url: watchUrl,
      title: String(data.title),
      author: String(data.author_name || "YouTube"),
      thumbnailUrl:
        data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    };
  } catch {
    return null;
  }
}

function collectYouTubeVideoRenderers(
  node: unknown,
  out: OnlineVideoResult[],
  seenIds: Set<string>
) {
  if (!node || typeof node !== "object" || out.length >= 12) return;
  if (Array.isArray(node)) {
    for (const item of node) {
      collectYouTubeVideoRenderers(item, out, seenIds);
      if (out.length >= 12) break;
    }
    return;
  }

  const rec = node as Record<string, unknown>;
  const vr = rec.videoRenderer as
    | {
        videoId?: string;
        title?: { runs?: Array<{ text?: string }>; simpleText?: string };
        ownerText?: { runs?: Array<{ text?: string }> };
        longBylineText?: { runs?: Array<{ text?: string }> };
        lengthText?: { simpleText?: string };
      }
    | undefined;

  if (vr && typeof vr.videoId === "string" && YOUTUBE_ID_RE.test(vr.videoId)) {
    const videoId = vr.videoId;
    if (!seenIds.has(videoId)) {
      const title =
        vr.title?.runs?.map((r) => r.text || "").join("").trim() ||
        String(vr.title?.simpleText || "").trim();
      const author =
        vr.ownerText?.runs?.[0]?.text ||
        vr.longBylineText?.runs?.[0]?.text ||
        "YouTube";
      const durationLabel = vr.lengthText?.simpleText?.trim();
      if (title) {
        seenIds.add(videoId);
        out.push({
          videoId,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          title,
          author,
          thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          note: durationLabel || undefined,
        });
      }
    }
    return;
  }

  for (const key of Object.keys(rec)) {
    collectYouTubeVideoRenderers(rec[key], out, seenIds);
    if (out.length >= 12) break;
  }
}

async function searchYouTubeDirect(query: string): Promise<OnlineVideoResult[]> {
  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      query
    )}&hl=ja`;
    const resp = await fetch(searchUrl, {
      signal: AbortSignal.timeout(9000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
        Cookie: "CONSENT=YES+cb.20210328-17-p0.en+FX+634",
      },
    });
    if (!resp.ok) return [];
    const html = await resp.text();
    const markerIdx = html.indexOf("var ytInitialData");
    if (markerIdx < 0) return [];
    const braceIdx = html.indexOf("{", markerIdx);
    const jsonText = extractBalancedJsonObject(html, braceIdx);
    if (!jsonText) return [];

    const initialData = JSON.parse(jsonText) as unknown;
    const results: OnlineVideoResult[] = [];
    collectYouTubeVideoRenderers(initialData, results, new Set<string>());
    return results.slice(0, 9);
  } catch {
    return [];
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/\u200b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

interface CaptionTrackMeta {
  baseUrl: string;
  languageCode: string;
  kind?: string;
  name?: { simpleText?: string };
}

interface RawTimedCue {
  start: number;
  end: number;
  text: string;
}

function extractBalancedJsonObject(
  source: string,
  startBraceIdx: number
): string | null {
  if (startBraceIdx < 0 || source[startBraceIdx] !== "{") return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = startBraceIdx; i < source.length; i += 1) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        return source.slice(startBraceIdx, i + 1);
      }
    }
  }
  return null;
}

async function fetchYouTubeWatchCaptions(videoId: string): Promise<{
  cues: RawTimedCue[];
  languageCode: string | null;
  durationSec: number;
}> {
  try {
    const watchResp = await fetch(
      `https://www.youtube.com/watch?v=${videoId}&hl=ja`,
      {
        signal: AbortSignal.timeout(10000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
          Cookie: "CONSENT=YES+cb.20210328-17-p0.en+FX+634",
        },
      }
    );
    if (!watchResp.ok) {
      return { cues: [], languageCode: null, durationSec: 0 };
    }
    const html = await watchResp.text();
    const markerIdx = html.indexOf("ytInitialPlayerResponse");
    if (markerIdx < 0) {
      return { cues: [], languageCode: null, durationSec: 0 };
    }
    const braceIdx = html.indexOf("{", markerIdx);
    const jsonText = extractBalancedJsonObject(html, braceIdx);
    if (!jsonText) {
      return { cues: [], languageCode: null, durationSec: 0 };
    }

    const playerResp = JSON.parse(jsonText) as {
      videoDetails?: { lengthSeconds?: string };
      captions?: {
        playerCaptionsTracklistRenderer?: {
          captionTracks?: CaptionTrackMeta[];
        };
      };
    };

    const durationSec = Number(playerResp?.videoDetails?.lengthSeconds || 0) || 0;
    const tracks =
      playerResp?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
    if (!tracks.length) {
      return { cues: [], languageCode: null, durationSec };
    }

    const manualJa = tracks.find(
      (t) => /^ja/i.test(t.languageCode) && t.kind !== "asr"
    );
    const autoJa = tracks.find((t) => /^ja/i.test(t.languageCode));
    const english = tracks.find(
      (t) => /^en/i.test(t.languageCode) && t.kind !== "asr"
    ) || tracks.find((t) => /^en/i.test(t.languageCode));
    const chosen = manualJa || autoJa || english || tracks[0];
    if (!chosen?.baseUrl) {
      return { cues: [], languageCode: null, durationSec };
    }

    // Try json3 first for crisp timings and multi-segment text
    const json3Url = chosen.baseUrl.includes("fmt=")
      ? chosen.baseUrl.replace(/fmt=[^&]+/, "fmt=json3")
      : `${chosen.baseUrl}&fmt=json3`;

    const capResp = await fetch(json3Url, {
      signal: AbortSignal.timeout(8000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
    });
    if (capResp.ok) {
      const capText = await capResp.text();
      if (capText.trim().startsWith("{")) {
        const capJson = JSON.parse(capText) as {
          events?: Array<{
            tStartMs?: number;
            dDurationMs?: number;
            segs?: Array<{ utf8?: string }>;
          }>;
        };
        const rawCues: RawTimedCue[] = [];
        for (const ev of capJson.events || []) {
          if (typeof ev.tStartMs !== "number" || !ev.segs?.length) continue;
          const text = decodeHtmlEntities(
            ev.segs.map((s) => s.utf8 || "").join("")
          );
          if (!text || text === "\n") continue;
          const start = Math.max(0, ev.tStartMs / 1000);
          const dur = Math.max(0.8, (ev.dDurationMs || 2500) / 1000);
          rawCues.push({
            start: Number(start.toFixed(2)),
            end: Number((start + dur).toFixed(2)),
            text,
          });
        }
        return {
          cues: normalizeTimedCues(rawCues),
          languageCode: chosen.languageCode,
          durationSec,
        };
      }
    }

    // Fallback to XML caption track
    const xmlResp = await fetch(chosen.baseUrl, {
      signal: AbortSignal.timeout(8000),
    });
    if (!xmlResp.ok) {
      return { cues: [], languageCode: null, durationSec };
    }
    const xml = await xmlResp.text();
    const rawCues: RawTimedCue[] = [];
    const tagRe = /<text\s+start="([^"]+)"(?:\s+dur="([^"]+)")?[^>]*>([\s\S]*?)<\/text>/g;
    let m: RegExpExecArray | null = tagRe.exec(xml);
    while (m) {
      const start = Number(m[1] || 0);
      const dur = Math.max(0.8, Number(m[2] || 2.5));
      const text = decodeHtmlEntities(m[3].replace(/<[^>]+>/g, " "));
      if (text) {
        rawCues.push({
          start: Number(start.toFixed(2)),
          end: Number((start + dur).toFixed(2)),
          text,
        });
      }
      m = tagRe.exec(xml);
    }
    return {
      cues: normalizeTimedCues(rawCues),
      languageCode: chosen.languageCode,
      durationSec,
    };
  } catch {
    return { cues: [], languageCode: null, durationSec: 0 };
  }
}

function normalizeTimedCues(raw: RawTimedCue[]): RawTimedCue[] {
  if (!raw.length) return [];
  const sorted = [...raw].sort((a, b) => a.start - b.start);
  const merged: RawTimedCue[] = [];

  for (const cue of sorted) {
    const cleanText = cue.text.replace(/\s+/g, " ").trim();
    if (!cleanText) continue;
    const prev = merged[merged.length - 1];
    // Merge duplicate ASR rolling cues or tiny adjacent fragments within the same phrase
    if (prev && cleanText === prev.text && cue.start - prev.end < 0.6) {
      prev.end = Math.max(prev.end, cue.end);
      continue;
    }
    if (
      prev &&
      cue.start - prev.start < 1.3 &&
      prev.text.length < 14 &&
      prev.text.length + cleanText.length <= 36 &&
      !/[。！？!?]$/.test(prev.text)
    ) {
      prev.text = JP_CHAR_RE.test(prev.text)
        ? `${prev.text}${cleanText}`
        : `${prev.text} ${cleanText}`;
      prev.end = Math.max(prev.end, cue.end);
      continue;
    }
    if (prev && prev.end > cue.start) {
      prev.end = Number(Math.max(prev.start + 0.35, cue.start - 0.02).toFixed(2));
    }
    merged.push({
      start: cue.start,
      end: Math.max(cue.start + 0.6, cue.end),
      text: cleanText,
    });
  }

  // Cap at 140 cues so auto-translation completes quickly and cleanly
  return merged.slice(0, 140);
}

async function translateCuesBatch(
  ai: GoogleGenAI,
  batch: Array<{ id: number; text: string }>,
  sourceIsJapanese: boolean
): Promise<
  Array<{ id: number; ja: string; en: string; ur: string; sd: string }>
> {
  const prompt = sourceIsJapanese
    ? `Translate each numbered Japanese subtitle line accurately and naturally for a language learner into:
- ja: keep the original Japanese line clean (or fix spacing if broken)
- en: natural English translation
- ur: natural Urdu translation in Urdu Arabic script (اردو)
- sd: natural Sindhi translation in Sindhi Arabic script (سنڌي)

Return one object per input id in the exact JSON schema.`
    : `Each numbered subtitle line below is from a video without Japanese captions. Convert/translate each line into:
- ja: natural spoken Japanese subtitle matching the meaning
- en: natural English text
- ur: natural Urdu translation in Urdu Arabic script (اردو)
- sd: natural Sindhi translation in Sindhi Arabic script (سنڌي)

Return one object per input id in the exact JSON schema.`;

  const resp = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `${prompt}\n\nLines JSON:\n${JSON.stringify(batch)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                ja: { type: Type.STRING },
                en: { type: Type.STRING },
                ur: { type: Type.STRING },
                sd: { type: Type.STRING },
              },
              required: ["id", "ja", "en", "ur", "sd"],
            },
          },
        },
        required: ["items"],
      },
    },
  });

  const parsed = JSON.parse(resp.text || "{}") as {
    items?: Array<{
      id: number;
      ja: string;
      en: string;
      ur: string;
      sd: string;
    }>;
  };
  return parsed.items || [];
}

async function translateTimedCuesWithGemini(
  ai: GoogleGenAI,
  rawCues: RawTimedCue[],
  sourceIsJapanese: boolean
): Promise<OnlineSubtitleCue[]> {
  const BATCH_SIZE = 35;
  const indexed = rawCues.map((c, idx) => ({ id: idx, start: c.start, end: c.end, text: c.text }));
  const batches: Array<Array<{ id: number; text: string }>> = [];

  for (let i = 0; i < indexed.length; i += BATCH_SIZE) {
    batches.push(
      indexed.slice(i, i + BATCH_SIZE).map((c) => ({ id: c.id, text: c.text }))
    );
  }

  const batchResults = await Promise.all(
    batches.map((b) => translateCuesBatch(ai, b, sourceIsJapanese))
  );
  const byId = new Map<
    number,
    { ja: string; en: string; ur: string; sd: string }
  >();
  for (const list of batchResults) {
    for (const item of list) {
      byId.set(item.id, item);
    }
  }

  return indexed.map((cue) => {
    const tr = byId.get(cue.id);
    return {
      id: cue.id,
      start: cue.start,
      end: cue.end,
      text: sourceIsJapanese ? tr?.ja || cue.text : tr?.ja || cue.text,
      translation: tr?.en || (!sourceIsJapanese ? cue.text : ""),
      translationUr: tr?.ur || "",
      translationSd: tr?.sd || "",
    };
  });
}

function extractClients5Item(item: unknown): string {
  if (typeof item === "string") return item.trim();
  if (Array.isArray(item) && typeof item[0] === "string") return item[0].trim();
  return "";
}

async function translateLinesClients5MultiQ(
  lines: string[],
  sl: string,
  tl: string
): Promise<string[] | null> {
  if (!lines.length) return [];
  const params = new URLSearchParams();
  for (const line of lines) {
    params.append("q", line.replace(/\r?\n+/g, " ").trim() || " ");
  }
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(tl)}`;
    const resp = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(6000),
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      body: params.toString(),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as unknown;
    if (!Array.isArray(data) || data.length !== lines.length) {
      return null;
    }
    return data.map((item, i) =>
      lines[i].trim() ? extractClients5Item(item) : ""
    );
  } catch {
    return null;
  }
}

async function translateSingleTextGtx(
  text: string,
  sl: string,
  tl: string
): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";
  // Try fast clients5 POST first (avoids gtx GET 429 rate limits)
  try {
    const mirrorUrl = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(tl)}`;
    const resp = await fetch(mirrorUrl, {
      method: "POST",
      signal: AbortSignal.timeout(3500),
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      body: new URLSearchParams({ q: clean }).toString(),
    });
    if (resp.ok) {
      const data = (await resp.json()) as unknown;
      if (Array.isArray(data) && data.length > 0) {
        const out = extractClients5Item(data[0]);
        if (out) return out;
      }
    }
  } catch {
    // fall through to gtx GET
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(clean)}`;
    const resp = await fetch(url, {
      signal: AbortSignal.timeout(3500),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    if (resp.ok) {
      const data = (await resp.json()) as [Array<[string, ...unknown[]]>, ...unknown[]];
      if (Array.isArray(data?.[0])) {
        const out = data[0]
          .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
          .join("")
          .trim();
        if (out) return out;
      }
    }
  } catch {
    // ignore
  }

  return "";
}

async function translateSingleTextMyMemoryNoApi(
  text: string,
  sl: string,
  tl: string
): Promise<string> {
  const clean = text.trim();
  if (!clean || clean.length > 480) return "";
  const sourceLang = sl === "auto" ? (JP_CHAR_RE.test(clean) ? "ja" : "en") : sl;
  if (sourceLang === tl) return clean;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      clean
    )}&langpair=${encodeURIComponent(`${sourceLang}|${tl}`)}`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(3500) });
    if (!resp.ok) return "";
    const data = (await resp.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    if (data?.responseStatus && data.responseStatus !== 200) return "";
    const tr = String(data?.responseData?.translatedText || "").trim();
    if (!tr || /^MYMEMORY WARNING/i.test(tr)) return "";
    return tr;
  } catch {
    return "";
  }
}

async function translateSingleTextFreeNoApi(
  text: string,
  sl: string,
  tl: string
): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";
  const fromGtx = await translateSingleTextGtx(clean, sl, tl);
  if (fromGtx) return fromGtx;
  return translateSingleTextMyMemoryNoApi(clean, sl, tl);
}

async function translateLinesGtxBatch(
  lines: string[],
  sl: string,
  tl: string
): Promise<string[]> {
  if (!lines.length) return [];

  // Primary: ultra-fast clients5 multi-q POST (exact 1:1 array, no newline merge issues)
  const MAX_MULTI_Q_LINES = 50;
  const MAX_MULTI_Q_CHARS = 3800;
  const subChunks: Array<{ start: number; items: string[] }> = [];
  let cur: string[] = [];
  let curChars = 0;
  let curStart = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const item = lines[i];
    const len = item.length;
    if (
      cur.length > 0 &&
      (cur.length >= MAX_MULTI_Q_LINES || curChars + len > MAX_MULTI_Q_CHARS)
    ) {
      subChunks.push({ start: curStart, items: cur });
      cur = [];
      curChars = 0;
      curStart = i;
    }
    cur.push(item);
    curChars += len;
  }
  if (cur.length > 0) subChunks.push({ start: curStart, items: cur });

  const results = new Array<string>(lines.length).fill("");
  const failedIndices: number[] = [];

  await Promise.all(
    subChunks.map(async (chunk) => {
      const multi = await translateLinesClients5MultiQ(chunk.items, sl, tl);
      if (multi) {
        for (let j = 0; j < multi.length; j += 1) {
          if (multi[j]) {
            results[chunk.start + j] = multi[j];
          } else if (chunk.items[j].trim()) {
            failedIndices.push(chunk.start + j);
          }
        }
      } else {
        for (let j = 0; j < chunk.items.length; j += 1) {
          if (chunk.items[j].trim()) {
            failedIndices.push(chunk.start + j);
          }
        }
      }
    })
  );

  // Fast bounded fallback only for lines that clients5 missed (capped to avoid long stalls)
  if (failedIndices.length > 0) {
    const retryIndices = failedIndices.slice(0, 25);
    const CONCURRENCY = 6;
    for (let i = 0; i < retryIndices.length; i += CONCURRENCY) {
      const slice = retryIndices.slice(i, i + CONCURRENCY);
      await Promise.all(
        slice.map(async (idx) => {
          results[idx] = await translateSingleTextFreeNoApi(lines[idx], sl, tl);
        })
      );
    }
  }

  return results;
}

async function translateTimedCuesWithFreeGtxFallback(
  rawCues: RawTimedCue[],
  sourceIsJapanese: boolean
): Promise<OnlineSubtitleCue[]> {
  if (!rawCues.length) return [];
  const BATCH_SIZE = 50;
  const BATCH_CONCURRENCY = 3;
  const sl = sourceIsJapanese ? "ja" : "auto";
  const out = new Array<OnlineSubtitleCue>(rawCues.length);

  const offsets: number[] = [];
  for (let offset = 0; offset < rawCues.length; offset += BATCH_SIZE) {
    offsets.push(offset);
  }

  for (let w = 0; w < offsets.length; w += BATCH_CONCURRENCY) {
    const wave = offsets.slice(w, w + BATCH_CONCURRENCY);
    await Promise.all(
      wave.map(async (offset) => {
        const chunk = rawCues.slice(offset, offset + BATCH_SIZE);
        const texts = chunk.map((c) => c.text);
        const [jaLines, enLines, urLines, sdLines] = await Promise.all([
          sourceIsJapanese
            ? Promise.resolve(texts)
            : translateLinesGtxBatch(texts, sl, "ja"),
          translateLinesGtxBatch(texts, sl, "en"),
          translateLinesGtxBatch(texts, sl, "ur"),
          translateLinesGtxBatch(texts, sl, "sd"),
        ]);

        for (let i = 0; i < chunk.length; i += 1) {
          const cue = chunk[i];
          out[offset + i] = {
            id: offset + i,
            start: cue.start,
            end: cue.end,
            text: (sourceIsJapanese ? cue.text : jaLines[i]) || cue.text,
            translation: enLines[i] || (!sourceIsJapanese ? cue.text : ""),
            translationUr: urLines[i] || "",
            translationSd: sdLines[i] || "",
          };
        }
      })
    );
  }
  return out;
}

async function transcribeYouTubeVideoWithGemini(
  ai: GoogleGenAI,
  videoId: string,
  titleHint?: string
): Promise<OnlineSubtitleCue[]> {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const resp = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        fileData: {
          fileUri: watchUrl,
        },
      },
      {
        text: `Listen carefully to the spoken audio/dialogue in this YouTube video${
          titleHint ? ` ("${titleHint}")` : ""
        } and generate timed Japanese subtitles (for the first ~4 minutes if very long, or the entire video if shorter).
For each spoken sentence or natural subtitle segment provide:
- startSec: start timestamp in seconds
- endSec: end timestamp in seconds (must be > startSec)
- ja: accurate spoken Japanese transcription (using natural Japanese kanji/kana; if the video speaks another language, provide natural Japanese translation)
- en: natural English translation
- ur: natural Urdu translation in Urdu script (اردو)
- sd: natural Sindhi translation in Sindhi script (سنڌي)

Keep subtitle lines concise and well-synced to speech.`,
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          cues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                startSec: { type: Type.NUMBER },
                endSec: { type: Type.NUMBER },
                ja: { type: Type.STRING },
                en: { type: Type.STRING },
                ur: { type: Type.STRING },
                sd: { type: Type.STRING },
              },
              required: ["startSec", "endSec", "ja", "en", "ur", "sd"],
            },
          },
        },
        required: ["cues"],
      },
    },
  });

  const parsed = JSON.parse(resp.text || "{}") as {
    cues?: Array<{
      startSec: number;
      endSec: number;
      ja: string;
      en: string;
      ur: string;
      sd: string;
    }>;
  };
  const items = (parsed.cues || [])
    .filter((c) => String(c.ja || "").trim().length > 0)
    .sort((a, b) => Number(a.startSec) - Number(b.startSec));

  return items.map((c, idx) => {
    const start = Math.max(0, Number(c.startSec) || 0);
    const end = Math.max(start + 0.8, Number(c.endSec) || start + 2.5);
    return {
      id: idx,
      start: Number(start.toFixed(2)),
      end: Number(end.toFixed(2)),
      text: String(c.ja).trim(),
      translation: String(c.en || "").trim(),
      translationUr: String(c.ur || "").trim(),
      translationSd: String(c.sd || "").trim(),
    };
  });
}

async function probeMediaDurationSec(filePath: string): Promise<number> {
  try {
    const { stdout } = await execFileAsync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { timeout: 15000 }
    );
    const val = Number(String(stdout || "").trim());
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

async function extractCleanSpeechMp3(
  inputPath: string,
  outputPath: string,
  maxDurationSec: number
): Promise<void> {
  const args = [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    inputPath,
    "-t",
    String(Math.max(10, Math.ceil(maxDurationSec))),
    "-vn",
    "-ac",
    "1",
    "-ar",
    "16000",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "32k",
    "-avoid_negative_ts",
    "make_zero",
    outputPath,
  ];
  await execFileAsync("ffmpeg", args, {
    timeout: 150000,
    maxBuffer: 2 * 1024 * 1024,
  });
}

async function sliceMp3Chunk(
  audioPath: string,
  outPath: string,
  startSec: number,
  durationSec: number
): Promise<void> {
  // Re-encode each short mono 32k chunk so frame boundaries start cleanly at 0.00s
  // without MP3 stream-copy timestamp drift or truncated tail audio.
  const args = [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-ss",
    Math.max(0, startSec).toFixed(2),
    "-i",
    audioPath,
    "-t",
    Math.max(0.5, durationSec).toFixed(2),
    "-vn",
    "-ac",
    "1",
    "-ar",
    "16000",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "32k",
    "-avoid_negative_ts",
    "make_zero",
    outPath,
  ];
  await execFileAsync("ffmpeg", args, {
    timeout: 30000,
    maxBuffer: 1024 * 1024,
  });
}

function stripJsonCodeFences(raw: string): string {
  return String(raw || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function getFriendlyGeminiErrorMessage(err: unknown): {
  status: number;
  message: string;
} {
  if (err instanceof MissingApiKeyError) {
    return { status: 503, message: err.message };
  }
  const status = getErrorStatus(err);
  const rawMsg = getErrorMessage(err);
  if (
    status === 401 ||
    status === 403 ||
    /PERMISSION_DENIED|API_KEY_INVALID|invalid api key|incorrect api key|unauthorized/i.test(
      rawMsg
    )
  ) {
    return {
      status: status === 400 ? 400 : 403,
      message:
        "Configured AI API key is invalid or unauthorized. Please check your key(s) in Settings > Secrets.",
    };
  }
  if (status === 402 || /insufficient credits|more credits|balance for audio|upgrade to a paid account/i.test(rawMsg)) {
    return {
      status: 402,
      message:
        "OpenRouter requires at least $0.50 in account credits for audio auto-subtitles (even on free models). Add credits on OpenRouter, or add a valid GEMINI_API_KEY or GROQ_API_KEY in Settings > Secrets.",
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawMsg)) {
    const dailyHint = isDailyQuotaError(err)
      ? "Gemini Free Tier daily request limit was reached. Please wait for the quota reset, upgrade your Gemini tier, or configure a valid backup key (GROQ_API_KEY / OPENAI_API_KEY) in Settings > Secrets."
      : "All configured AI provider quota limits were reached right now. Please wait a moment or add a backup provider key in Settings > Secrets.";
    return {
      status: 429,
      message: dailyHint,
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMsg || "Failed to generate subtitles automatically.",
  };
}

async function callWithTransientRetry<T>(
  fn: () => Promise<T>,
  attempts = 3
): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = getErrorStatus(err);
      // Do not waste quota/time retrying daily quota exhaustion.
      if (isDailyQuotaError(err)) {
        throw err;
      }
      const retryable =
        status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
      if (!retryable || i === attempts - 1) {
        throw err;
      }
      const delayMs = status === 503 ? 1500 * (i + 1) : 1000 * (i + 1);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastErr;
}

async function fillMissingCueTranslations(
  cues: OnlineSubtitleCue[]
): Promise<OnlineSubtitleCue[]> {
  if (!cues.length) return cues;
  const needEnIdx: number[] = [];
  const needUrIdx: number[] = [];
  const needSdIdx: number[] = [];

  for (let i = 0; i < cues.length; i += 1) {
    const c = cues[i];
    if (!c.text.trim()) continue;
    if (!c.translation.trim()) needEnIdx.push(i);
    if (!c.translationUr.trim()) needUrIdx.push(i);
    if (!c.translationSd.trim()) needSdIdx.push(i);
  }

  if (!needEnIdx.length && !needUrIdx.length && !needSdIdx.length) {
    return cues;
  }

  const out = cues.map((c) => ({ ...c }));
  const [enRes, urRes, sdRes] = await Promise.all([
    needEnIdx.length
      ? translateLinesGtxBatch(
          needEnIdx.map((idx) => out[idx].text),
          JP_CHAR_RE.test(out[needEnIdx[0]].text) ? "ja" : "auto",
          "en"
        )
      : Promise.resolve([]),
    needUrIdx.length
      ? translateLinesGtxBatch(
          needUrIdx.map((idx) => out[idx].text),
          JP_CHAR_RE.test(out[needUrIdx[0]].text) ? "ja" : "auto",
          "ur"
        )
      : Promise.resolve([]),
    needSdIdx.length
      ? translateLinesGtxBatch(
          needSdIdx.map((idx) => out[idx].text),
          JP_CHAR_RE.test(out[needSdIdx[0]].text) ? "ja" : "auto",
          "sd"
        )
      : Promise.resolve([]),
  ]);

  needEnIdx.forEach((idx, i) => {
    if (enRes[i]) out[idx].translation = enRes[i];
  });
  needUrIdx.forEach((idx, i) => {
    if (urRes[i]) out[idx].translationUr = urRes[i];
  });
  needSdIdx.forEach((idx, i) => {
    if (sdRes[i]) out[idx].translationSd = sdRes[i];
  });
  return out;
}

function buildHttpError(status: number, message: string): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

const MAX_SINGLE_CUE_DURATION_SEC = 12;

function parseTimestampSec(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : Number.NaN;
  }
  const raw = String(value ?? "").trim();
  if (!raw) return Number.NaN;
  const numeric = Number(raw);
  if (Number.isFinite(numeric)) return numeric;
  const match = raw.match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:[.,]\d+)?)$/);
  if (!match) return Number.NaN;
  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = Number(match[2]);
  const seconds = Number(match[3].replace(",", "."));
  const total = hours * 3600 + minutes * 60 + seconds;
  return Number.isFinite(total) ? total : Number.NaN;
}

type RawCueJsonItem = {
  startSec?: unknown;
  endSec?: unknown;
  ja?: unknown;
  en?: unknown;
  ur?: unknown;
  sd?: unknown;
};

function salvageCueObjectsFromJson(rawText: string): RawCueJsonItem[] {
  const cleaned = stripJsonCodeFences(rawText || "");
  if (!cleaned) return [];
  const items: RawCueJsonItem[] = [];
  let inString = false;
  let escaped = false;
  let depth = 0;
  let objStart = -1;
  let arrayStarted = false;

  const cuesIdx = cleaned.indexOf('"cues"');
  const startScan = cuesIdx >= 0 ? Math.max(0, cleaned.indexOf("[", cuesIdx)) : 0;

  for (let i = startScan; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "[" && !arrayStarted) {
      arrayStarted = true;
      continue;
    }
    if (ch === "{") {
      if (depth === 0) objStart = i;
      depth += 1;
    } else if (ch === "}") {
      if (depth > 0) depth -= 1;
      if (depth === 0 && objStart >= 0) {
        const snippet = cleaned.slice(objStart, i + 1);
        objStart = -1;
        try {
          const parsedObj = JSON.parse(snippet) as RawCueJsonItem;
          if (parsedObj && typeof parsedObj === "object" && parsedObj.ja != null) {
            items.push(parsedObj);
          }
        } catch {
          // Skip malformed partial object
        }
      }
    } else if (ch === "]" && arrayStarted && depth === 0) {
      break;
    }
  }
  return items;
}

function splitTextIntoTimedCues(
  fullText: string,
  chunkOffsetSec: number,
  chunkDurationSec: number
): RawTimedCue[] {
  const cleaned = fullText.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const parts = cleaned
    .split(/(?<=[。！？.!?])\s*|(?<=、)\s*(?=.{14,})/)
    .map((s) => s.trim())
    .filter(Boolean);
  const segments: string[] = [];
  for (const part of parts) {
    if (part.length <= 48) {
      segments.push(part);
    } else {
      for (let i = 0; i < part.length; i += 40) {
        const piece = part.slice(i, i + 40).trim();
        if (piece) segments.push(piece);
      }
    }
  }
  if (!segments.length) return [];

  const totalChars = segments.reduce((sum, s) => sum + Math.max(1, s.length), 0);
  const usableDuration = Math.max(1.2, chunkDurationSec);
  const out: RawTimedCue[] = [];
  let cursor = chunkOffsetSec;
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    const weight = Math.max(1, seg.length) / totalChars;
    const dur = Math.min(
      MAX_SINGLE_CUE_DURATION_SEC,
      Math.max(0.8, usableDuration * weight)
    );
    const end =
      i === segments.length - 1
        ? Math.min(chunkOffsetSec + usableDuration, cursor + dur)
        : Math.min(chunkOffsetSec + usableDuration, cursor + dur);
    out.push({
      start: Number(cursor.toFixed(2)),
      end: Number(Math.max(cursor + 0.5, end).toFixed(2)),
      text: seg,
    });
    cursor = Math.max(cursor + 0.5, end);
    if (cursor >= chunkOffsetSec + usableDuration - 0.1) break;
  }
  return out;
}

function normalizeParsedChunkCues(
  rawJsonText: string,
  chunkOffsetSec: number,
  chunkDurationSec: number
): OnlineSubtitleCue[] {
  let rawItems: RawCueJsonItem[] = [];
  try {
    const parsed = JSON.parse(stripJsonCodeFences(rawJsonText || "{}")) as {
      cues?: RawCueJsonItem[];
    };
    rawItems = Array.isArray(parsed.cues) ? parsed.cues : [];
  } catch {
    // Recover every complete cue object if the model response was truncated mid-JSON.
    rawItems = salvageCueObjectsFromJson(rawJsonText);
    if (rawItems.length) {
      console.warn(
        `[/api/choukai/auto-subtitles] recovered ${rawItems.length} cues from truncated JSON (offset ${chunkOffsetSec.toFixed(1)}s)`
      );
    }
  }

  const valid: OnlineSubtitleCue[] = [];
  for (const item of rawItems) {
    const ja = String(item?.ja || "").replace(/\s+/g, " ").trim();
    if (!ja) continue;
    let relStart = parseTimestampSec(item?.startSec);
    let relEnd = parseTimestampSec(item?.endSec);
    if (!Number.isFinite(relStart) || relStart < 0) {
      const prevEnd = valid.length ? valid[valid.length - 1].end - chunkOffsetSec : 0;
      relStart = Math.max(0, Math.min(chunkDurationSec - 0.5, prevEnd));
    }
    if (relStart > chunkDurationSec + 0.5) continue;
    if (!Number.isFinite(relEnd) || relEnd <= relStart) {
      relEnd = Math.min(chunkDurationSec, relStart + Math.min(6, Math.max(1.8, ja.length * 0.22)));
    }
    // Cap abnormally long single cues so a bad timestamp never sticks on screen.
    if (relEnd - relStart > MAX_SINGLE_CUE_DURATION_SEC) {
      relEnd = relStart + Math.min(MAX_SINGLE_CUE_DURATION_SEC, Math.max(2.5, ja.length * 0.25));
    }
    relEnd = Math.min(chunkDurationSec + 0.4, relEnd);
    const absStart = Number((chunkOffsetSec + relStart).toFixed(2));
    const absEnd = Number(Math.max(absStart + 0.5, chunkOffsetSec + relEnd).toFixed(2));
    valid.push({
      id: 0,
      start: absStart,
      end: absEnd,
      text: ja,
      translation: String(item?.en || "").replace(/\s+/g, " ").trim(),
      translationUr: String(item?.ur || "").replace(/\s+/g, " ").trim(),
      translationSd: String(item?.sd || "").replace(/\s+/g, " ").trim(),
    });
  }
  return valid;
}

function buildAudioSubtitlePrompt(
  chunkDurationSec: number,
  includeTranslations = true
): string {
  const trRules = includeTranslations
    ? `- en: Natural English translation.\n- ur: Natural Urdu translation in Urdu script (اردو).\n- sd: Natural Sindhi translation in Sindhi script (سنڌي).\n- Never skip a spoken line and never leave en, ur, or sd empty.`
    : `- Output ONLY startSec, endSec, and ja (keep output compact so every single spoken line through ${chunkDurationSec.toFixed(
        1
      )}s fits completely without stopping early).`;
  return `This audio clip is ${chunkDurationSec.toFixed(
    1
  )} seconds long (from 0.0s to ${chunkDurationSec.toFixed(1)}s).
Transcribe ALL spoken speech from 0.0s ALL THE WAY to ${chunkDurationSec.toFixed(
    1
  )}s accurately${includeTranslations ? " and translate EVERY line into English, Urdu, and Sindhi" : ""}.

Strict rules:
- Cover the ENTIRE clip from start (0.0s) to end (${chunkDurationSec.toFixed(1)}s). NEVER stop early or skip the second half.
- Split into natural, short subtitle lines (1 short sentence or pause-delimited clause, ~1.0–6.0s each, max 10s).
- startSec and endSec MUST be numeric seconds relative to THIS clip (0.0 <= startSec < endSec <= ${chunkDurationSec.toFixed(1)}).
- Sync startSec and endSec tightly to actual voice onset and end (do NOT stretch a cue across silence).
- ja: Accurate Japanese kanji/kana and punctuation (if another language is spoken, give natural Japanese).
${trRules}
- Skip pure silence/music. If no speech exists, return {"cues": []}.`;
}

async function translateBatchWithOpenAiCompat(
  provider: "groq" | "openai" | "openrouter",
  batch: Array<{ id: number; text: string }>,
  sourceIsJapanese: boolean
): Promise<Array<{ id: number; ja: string; en: string; ur: string; sd: string }>> {
  const endpoint =
    provider === "groq"
      ? "https://api.groq.com/openai/v1/chat/completions"
      : provider === "openai"
      ? "https://api.openai.com/v1/chat/completions"
      : "https://openrouter.ai/api/v1/chat/completions";

  const apiKey =
    provider === "groq"
      ? getGroqApiKey()
      : provider === "openai"
      ? getOpenAiApiKey()
      : getOpenRouterApiKey();

  const candidateModels =
    provider === "groq"
      ? [
          resolveModelName(
            process.env.GROQ_TRANSLATE_MODEL,
            "llama-3.3-70b-versatile",
            "GROQ_TRANSLATE_MODEL"
          ),
        ]
      : provider === "openai"
      ? [
          resolveModelName(
            process.env.OPENAI_TRANSLATE_MODEL,
            "gpt-4o-mini",
            "OPENAI_TRANSLATE_MODEL"
          ),
        ]
      : getOpenRouterCandidateModels();

  const prompt = sourceIsJapanese
    ? `Translate EVERY numbered Japanese subtitle line accurately and naturally into JSON with top-level key "items" (an array of objects with id, ja, en, ur, sd):
- ja: clean original Japanese line
- en: natural English translation
- ur: natural Urdu translation in Urdu script (اردو)
- sd: natural Sindhi translation in Sindhi script (سنڌي)
Return ONLY valid JSON: {"items":[{"id":0,"ja":"...","en":"...","ur":"...","sd":"..."}]}. Never skip a line or leave fields blank.`
    : `Convert/translate EVERY numbered subtitle line into JSON with top-level key "items" (an array of objects with id, ja, en, ur, sd):
- ja: natural spoken Japanese subtitle
- en: natural English text
- ur: natural Urdu translation in Urdu script (اردو)
- sd: natural Sindhi translation in Sindhi script (سنڌي)
Return ONLY valid JSON: {"items":[{"id":0,"ja":"...","en":"...","ur":"...","sd":"..."}]}. Never skip a line or leave fields blank.`;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  if (provider === "openrouter") {
    headers["X-Title"] = "Nihongo Choukai";
  }

  let lastErr: unknown = null;
  for (const model of candidateModels) {
    const bodyPayload: Record<string, unknown> = {
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are an accurate Japanese translator producing natural English, Urdu (اردو), and Sindhi (سنڌي) translations for every subtitle line. Respond with JSON only.",
        },
        {
          role: "user",
          content: `${prompt}\n\nLines JSON:\n${JSON.stringify(batch)}`,
        },
      ],
    };
    if (!model.endsWith(":free")) {
      bodyPayload.response_format = { type: "json_object" };
    }

    const resp = await fetch(endpoint, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify(bodyPayload),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      lastErr = buildHttpError(
        resp.status,
        `${provider} translation (${model}) HTTP ${resp.status}: ${redactSecrets(errText).slice(0, 200)}`
      );
      if (
        provider === "openrouter" &&
        (resp.status === 404 || resp.status === 402 || resp.status === 429 || resp.status === 400)
      ) {
        continue;
      }
      throw lastErr;
    }

    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = String(data?.choices?.[0]?.message?.content || "{}");
    const parsed = JSON.parse(stripJsonCodeFences(content)) as {
      items?: Array<{ id: number; ja: string; en: string; ur: string; sd: string }>;
    };
    return Array.isArray(parsed.items) ? parsed.items : [];
  }

  throw lastErr || buildHttpError(502, `${provider} translation failed for all candidate models.`);
}

async function translateTimedCuesWithProviderFallback(
  normalized: RawTimedCue[],
  sourceIsJapanese: boolean,
  preferredOrder?: SubtitleProvider[]
): Promise<OnlineSubtitleCue[]> {
  const providers = preferredOrder || getConfiguredSubtitleProviders();

  for (const provider of providers) {
    if (provider === "gemini" && !getConfiguredApiKey()) continue;
    if (provider === "groq" && !getGroqApiKey()) continue;
    if (provider === "openai" && !getOpenAiApiKey()) continue;
    if (provider === "openrouter" && !getOpenRouterApiKey()) continue;

    // Use larger batches & sequential calls on Gemini to avoid Free Tier RPM/503 spikes.
    const batchSize = provider === "gemini" ? 70 : 40;
    const batchConcurrency = provider === "gemini" ? 1 : AUTO_SUB_CONCURRENCY;
    const batches: Array<Array<{ id: number; text: string }>> = [];
    for (let offset = 0; offset < normalized.length; offset += batchSize) {
      batches.push(
        normalized
          .slice(offset, offset + batchSize)
          .map((c, j) => ({ id: offset + j, text: c.text }))
      );
    }

    try {
      const byId = new Map<
        number,
        { ja: string; en: string; ur: string; sd: string }
      >();
      for (let i = 0; i < batches.length; i += batchConcurrency) {
        const slice = batches.slice(i, i + batchConcurrency);
        const results = await Promise.all(
          slice.map((b) =>
            provider === "gemini"
              ? translateCuesBatchInteractions(
                  getAiClient(),
                  b,
                  sourceIsJapanese
                )
              : translateBatchWithOpenAiCompat(provider, b, sourceIsJapanese)
          )
        );
        for (const items of results) {
          for (const item of items) {
            if (item && typeof item.id === "number") {
              byId.set(item.id, item);
            }
          }
        }
      }
      return normalized.map((cue, idx) => {
        const tr = byId.get(idx);
        return {
          id: idx,
          start: cue.start,
          end: cue.end,
          text: tr?.ja?.trim() || cue.text,
          translation: tr?.en?.trim() || (!sourceIsJapanese ? cue.text : ""),
          translationUr: tr?.ur?.trim() || "",
          translationSd: tr?.sd?.trim() || "",
        };
      });
    } catch (err) {
      console.warn(
        `[subtitle-translate] ${provider} failed, trying next provider:`,
        getErrorMessage(err)
      );
    }
  }

  return translateTimedCuesWithFreeGtxFallback(normalized, sourceIsJapanese);
}

async function transcribeChunkWithGemini(
  base64Audio: string,
  chunkOffsetSec: number,
  chunkDurationSec: number
): Promise<OnlineSubtitleCue[]> {
  const mainClient = getAiClient();
  // Request compact JA-only timed cues so a full 3-minute chunk fits easily with zero truncation;
  // EN/UR/SD translations are filled in batches afterward without burning extra Gemini quota.
  const promptText = buildAudioSubtitlePrompt(chunkDurationSec, false);
  const now = Date.now();
  const candidates = GEMINI_AUDIO_FALLBACK_MODELS.filter(
    (m) => (geminiModelCooldownUntil.get(m) || 0) <= now
  );
  const modelsToTry = candidates.length ? candidates : GEMINI_AUDIO_FALLBACK_MODELS;

  let lastErr: unknown = null;
  for (const model of modelsToTry) {
    try {
      const alignInteraction = await callWithTransientRetry(() =>
        mainClient.interactions.create({
          model,
          system_instruction:
            "You are an expert, fast Japanese subtitler. Produce accurately timed, faithful Japanese subtitles covering the entire audio clip from start to finish.",
          input: [
            {
              type: "audio",
              data: base64Audio,
              mime_type: "audio/mp3",
            },
            {
              type: "text",
              text: promptText,
            },
          ],
          generation_config: {
            thinking_level: "low",
            max_output_tokens: 16384,
          },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                cues: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      startSec: {
                        type: "number",
                        description: "Start time in seconds relative to this audio clip.",
                      },
                      endSec: {
                        type: "number",
                        description: "End time in seconds relative to this audio clip.",
                      },
                      ja: {
                        type: "string",
                        description: "Accurate Japanese subtitle line.",
                      },
                    },
                    required: ["startSec", "endSec", "ja"],
                  },
                },
              },
              required: ["cues"],
            },
          },
          store: false,
        })
      );

      return normalizeParsedChunkCues(
        alignInteraction.output_text || "{}",
        chunkOffsetSec,
        chunkDurationSec
      );
    } catch (err) {
      lastErr = err;
      const status = getErrorStatus(err);
      const cooldownMs = getModelCooldownMs(err) || (status === 503 ? 30_000 : 0);
      if (cooldownMs > 0) {
        geminiModelCooldownUntil.set(model, Date.now() + cooldownMs);
      }
      if (status === 429 || status === 404 || status === 503) {
        console.warn(
          `[/api/choukai/auto-subtitles] gemini model ${model} failed (HTTP ${status}), trying next model...`
        );
        continue;
      }
      throw err;
    }
  }

  throw lastErr || buildHttpError(429, "All Gemini audio models are currently rate-limited.");
}

async function transcribeChunkWithWhisperProvider(
  provider: "groq" | "openai",
  mp3Buf: Buffer,
  chunkOffsetSec: number,
  chunkDurationSec: number
): Promise<OnlineSubtitleCue[]> {
  const endpoint =
    provider === "groq"
      ? "https://api.groq.com/openai/v1/audio/transcriptions"
      : "https://api.openai.com/v1/audio/transcriptions";
  const apiKey = provider === "groq" ? getGroqApiKey() : getOpenAiApiKey();
  const model = provider === "groq" ? "whisper-large-v3-turbo" : "whisper-1";

  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(mp3Buf)], { type: "audio/mpeg" }),
    "audio.mp3"
  );
  form.append("model", model);
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "segment");

  const resp = await callWithTransientRetry(async () => {
    const r = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(90_000),
    });
    if (!r.ok) {
      const errText = await r.text().catch(() => "");
      throw buildHttpError(
        r.status,
        `${provider} Whisper HTTP ${r.status}: ${errText.slice(0, 200)}`
      );
    }
    return r;
  }, 2);

  const data = (await resp.json()) as {
    text?: string;
    segments?: Array<{ start?: number; end?: number; text?: string }>;
  };

  const segments = Array.isArray(data?.segments) ? data.segments : [];
  const rawCues: RawTimedCue[] = [];
  for (const seg of segments) {
    const text = String(seg?.text || "").replace(/\s+/g, " ").trim();
    if (!text) continue;
    let relStart = Number(seg?.start);
    let relEnd = Number(seg?.end);
    if (!Number.isFinite(relStart) || relStart < 0) relStart = 0;
    if (relStart > chunkDurationSec) relStart = Math.max(0, chunkDurationSec - 1);
    if (!Number.isFinite(relEnd) || relEnd <= relStart) {
      relEnd = Math.min(chunkDurationSec, relStart + 2.5);
    }
    relEnd = Math.min(chunkDurationSec + 0.5, relEnd);
    const absStart = Number((chunkOffsetSec + relStart).toFixed(2));
    const absEnd = Number(Math.max(absStart + 0.5, chunkOffsetSec + relEnd).toFixed(2));
    rawCues.push({ start: absStart, end: absEnd, text });
  }

  if (!rawCues.length) {
    const fullText = String(data?.text || "").replace(/\s+/g, " ").trim();
    if (!fullText) return [];
    rawCues.push(
      ...splitTextIntoTimedCues(fullText, chunkOffsetSec, chunkDurationSec)
    );
  }

  const sourceIsJapanese = rawCues.some((c) => JP_CHAR_RE.test(c.text));
  return translateTimedCuesWithFreeGtxFallback(rawCues, sourceIsJapanese);
}

async function transcribeChunkWithOpenRouter(
  base64Audio: string,
  chunkOffsetSec: number,
  chunkDurationSec: number
): Promise<OnlineSubtitleCue[]> {
  const apiKey = getOpenRouterApiKey();
  const candidateModels = getOpenRouterCandidateModels();
  const promptText = `${buildAudioSubtitlePrompt(
    chunkDurationSec
  )}\n\nReturn ONLY valid JSON with shape: {"cues":[{"startSec":0.0,"endSec":2.5,"ja":"...","en":"...","ur":"...","sd":"..."}]}`;

  let lastErr: unknown = null;
  for (const model of candidateModels) {
    try {
      const bodyPayload: Record<string, unknown> = {
        model,
        temperature: 0.2,
        max_tokens: 8192,
        messages: [
          {
            role: "system",
            content:
              "You are an expert, fast Japanese subtitler and translator (English, Urdu, Sindhi). Respond with valid JSON only.",
          },
          {
            role: "user",
            content: [
              { type: "text", text: promptText },
              {
                type: "input_audio",
                input_audio: { data: base64Audio, format: "mp3" },
              },
            ],
          },
        ],
      };
      if (!model.endsWith(":free")) {
        bodyPayload.response_format = { type: "json_object" };
      }

      const resp = await callWithTransientRetry(async () => {
        const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "X-Title": "Nihongo Choukai",
          },
          signal: AbortSignal.timeout(90_000),
          body: JSON.stringify(bodyPayload),
        });
        if (!r.ok) {
          const errText = await r.text().catch(() => "");
          throw buildHttpError(
            r.status,
            `openrouter audio (${model}) HTTP ${r.status}: ${redactSecrets(errText).slice(0, 200)}`
          );
        }
        return r;
      }, 1);

      const data = (await resp.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = String(data?.choices?.[0]?.message?.content || "{}");
      return normalizeParsedChunkCues(content, chunkOffsetSec, chunkDurationSec);
    } catch (err) {
      lastErr = err;
      const status = getErrorStatus(err);
      const errMsg = getErrorMessage(err);
      if (
        status === 401 ||
        status === 403 ||
        (status === 402 &&
          /balance for audio|upgrade to a paid account|requires at least/i.test(
            errMsg
          ))
      ) {
        throw err;
      }
      console.warn(
        `[/api/choukai/auto-subtitles] openrouter model ${model} failed (HTTP ${status}), trying next model...`
      );
    }
  }

  throw lastErr || buildHttpError(502, "No OpenRouter audio model is currently available.");
}

async function transcribeAndTranslateChunk(
  chunkMp3Path: string,
  chunkOffsetSec: number,
  chunkDurationSec: number
): Promise<OnlineSubtitleCue[]> {
  const providers = getConfiguredSubtitleProviders();
  if (!providers.length) {
    throw new MissingApiKeyError();
  }

  const mp3Buf = await fs.promises.readFile(chunkMp3Path);
  if (mp3Buf.length < 256) return [];
  const base64Audio = mp3Buf.toString("base64");

  let lastErr: unknown = null;
  let primaryQuotaErr: unknown = null;
  for (const provider of providers) {
    try {
      if (provider === "gemini") {
        return await transcribeChunkWithGemini(
          base64Audio,
          chunkOffsetSec,
          chunkDurationSec
        );
      }
      if (provider === "groq" || provider === "openai") {
        return await transcribeChunkWithWhisperProvider(
          provider,
          mp3Buf,
          chunkOffsetSec,
          chunkDurationSec
        );
      }
      if (provider === "openrouter") {
        return await transcribeChunkWithOpenRouter(
          base64Audio,
          chunkOffsetSec,
          chunkDurationSec
        );
      }
    } catch (err) {
      lastErr = err;
      if (provider === "gemini" && getErrorStatus(err) === 429) {
        primaryQuotaErr = err;
      }
      console.warn(
        `[/api/choukai/auto-subtitles] ${provider} failed, trying next provider:`,
        getErrorMessage(err)
      );
    }
  }

  // Prefer surfacing Gemini's daily quota error when backup providers failed only due to invalid/unfunded keys.
  throw primaryQuotaErr || lastErr || new MissingApiKeyError();
}

async function transcribeChunkWithCoverageRetry(
  chunkMp3Path: string,
  chunkOffsetSec: number,
  chunkDurationSec: number,
  tempDir: string,
  chunkIdx: number
): Promise<OnlineSubtitleCue[]> {
  let collected = await transcribeAndTranslateChunk(
    chunkMp3Path,
    chunkOffsetSec,
    chunkDurationSec
  );

  // Tail-coverage guard (max 1 pass to protect free-tier daily quota):
  // if the model stopped well before the end of the chunk, transcribe only the remaining tail.
  if (collected.length && chunkDurationSec >= 35) {
    const maxEndAbs = collected.reduce((m, c) => Math.max(m, c.end), chunkOffsetSec);
    const coveredRel = maxEndAbs - chunkOffsetSec;
    const remaining = chunkDurationSec - coveredRel;
    if (remaining >= 22) {
      const tailRelStart = Math.max(0, coveredRel - 0.8);
      const tailLen = chunkDurationSec - tailRelStart;
      if (tailLen >= 18) {
        const tailPath = path.join(
          tempDir,
          `chunk-${String(chunkIdx).padStart(3, "0")}-tail.mp3`
        );
        try {
          await sliceMp3Chunk(chunkMp3Path, tailPath, tailRelStart, tailLen);
          const tailCues = await transcribeAndTranslateChunk(
            tailPath,
            chunkOffsetSec + tailRelStart,
            tailLen
          );
          const freshCues = tailCues.filter((c) => c.end > maxEndAbs + 0.4);
          if (freshCues.length) {
            collected = [...collected, ...freshCues];
            console.info(
              `[/api/choukai/auto-subtitles] recovered ${freshCues.length} tail cues for chunk ${chunkIdx} (from +${tailRelStart.toFixed(1)}s)`
            );
          }
        } catch (err) {
          console.warn(
            `[/api/choukai/auto-subtitles] tail retry skipped for chunk ${chunkIdx}:`,
            getErrorMessage(err)
          );
        } finally {
          await fs.promises.unlink(tailPath).catch(() => {});
        }
      }
    }
  }

  return collected;
}

function finalizeOrderedSubtitleCues(cues: OnlineSubtitleCue[]): OnlineSubtitleCue[] {
  if (!cues.length) return [];
  const sorted = [...cues].sort((a, b) => a.start - b.start);
  const cleaned: OnlineSubtitleCue[] = [];
  for (const cue of sorted) {
    const text = cue.text.replace(/\s+/g, " ").trim();
    if (!text) continue;
    const start = Math.max(0, cue.start);
    let end = Math.max(start + 0.5, cue.end);
    // Guard against any provider returning a stretched cue that sticks on screen for minutes.
    if (end - start > MAX_SINGLE_CUE_DURATION_SEC) {
      end = start + Math.min(MAX_SINGLE_CUE_DURATION_SEC, Math.max(2.5, text.length * 0.25));
    }
    const prev = cleaned[cleaned.length - 1];
    if (prev && prev.text === text && Math.abs(start - prev.start) < 1.2) {
      prev.end = Math.min(
        prev.start + MAX_SINGLE_CUE_DURATION_SEC,
        Math.max(prev.end, end)
      );
      if (!prev.translation && cue.translation) prev.translation = cue.translation;
      if (!prev.translationUr && cue.translationUr) prev.translationUr = cue.translationUr;
      if (!prev.translationSd && cue.translationSd) prev.translationSd = cue.translationSd;
      continue;
    }
    if (prev && prev.end > start) {
      prev.end = Number(Math.max(prev.start + 0.35, start - 0.03).toFixed(2));
    }
    cleaned.push({
      id: cleaned.length,
      start: Number(start.toFixed(2)),
      end: Number(Math.max(start + 0.5, end).toFixed(2)),
      text,
      translation: cue.translation.trim(),
      translationUr: cue.translationUr.trim(),
      translationSd: cue.translationSd.trim(),
    });
  }
  return cleaned;
}

async function translateCuesBatchInteractions(
  ai: GoogleGenAI,
  batch: Array<{ id: number; text: string }>,
  sourceIsJapanese: boolean
): Promise<Array<{ id: number; ja: string; en: string; ur: string; sd: string }>> {
  const prompt = sourceIsJapanese
    ? `Translate EVERY numbered Japanese subtitle line accurately and naturally into ALL 3 languages (never leave any field empty):
- ja: clean original Japanese line
- en: natural English translation (non-empty)
- ur: natural Urdu translation in Urdu script (اردو, non-empty)
- sd: natural Sindhi translation in Arabic-Sindhi script (سنڌي, non-empty — REQUIRED even if similar to Urdu)

Return one object per input id with NO skipped lines and NO blank strings.`
    : `Convert/translate EVERY numbered subtitle line into ALL 4 fields (never leave any field empty):
- ja: natural spoken Japanese subtitle (non-empty)
- en: natural English text (non-empty)
- ur: natural Urdu translation in Urdu script (اردو, non-empty)
- sd: natural Sindhi translation in Arabic-Sindhi script (سنڌي, non-empty — REQUIRED even if similar to Urdu)

Return one object per input id with NO skipped lines and NO blank strings.`;

  const now = Date.now();
  const activeModels = GEMINI_TRANSLATE_FALLBACK_MODELS.filter(
    (m) => (geminiModelCooldownUntil.get(m) || 0) <= now
  );
  const modelsToTry = activeModels.length
    ? activeModels
    : GEMINI_TRANSLATE_FALLBACK_MODELS;

  let lastErr: unknown = null;
  for (const model of modelsToTry) {
    try {
      const interaction = await callWithTransientRetry(() =>
        ai.interactions.create({
          model,
          system_instruction:
            "You are an accurate Japanese translator producing natural English, Urdu (اردو), and Sindhi (سنڌي) translations for every single subtitle line. You MUST fill en, ur, and sd for EVERY item — never return an empty string.",
          input: `${prompt}\n\nLines JSON:\n${JSON.stringify(batch)}`,
          generation_config: { thinking_level: "low" },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                items: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "integer" },
                      ja: { type: "string", description: "Japanese subtitle line." },
                      en: { type: "string", description: "English translation (required, non-empty)." },
                      ur: { type: "string", description: "Urdu translation in Urdu script اردو (required, non-empty)." },
                      sd: { type: "string", description: "Sindhi translation in Sindhi script سنڌي (required, non-empty)." },
                    },
                    required: ["id", "ja", "en", "ur", "sd"],
                  },
                },
              },
              required: ["items"],
            },
          },
          store: false,
        })
      );

      const parsed = JSON.parse(stripJsonCodeFences(interaction.output_text || "{}")) as {
        items?: Array<{ id: number; ja: string; en: string; ur: string; sd: string }>;
      };
      return Array.isArray(parsed.items) ? parsed.items : [];
    } catch (err) {
      lastErr = err;
      const status = getErrorStatus(err);
      const cooldownMs = getModelCooldownMs(err) || (status === 503 ? 30_000 : 0);
      if (cooldownMs > 0) {
        geminiModelCooldownUntil.set(model, Date.now() + cooldownMs);
      }
      if (status === 429 || status === 404 || status === 503) {
        console.warn(
          `[subtitle-translate] gemini model ${model} failed (HTTP ${status}), trying next model...`
        );
        continue;
      }
      throw err;
    }
  }

  throw lastErr || buildHttpError(429, "All Gemini translation models are currently rate-limited.");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // 1. Search real YouTube videos directly via YouTube search (with Gemini Search Grounding fallback if configured)
  app.post("/api/choukai/search-videos", async (req, res) => {
    try {
      const query = String(req.body?.query || "").trim();
      if (!query) {
        res.status(400).json({ error: "Please enter a search query or YouTube URL." });
        return;
      }

      // Direct YouTube URL/ID pasted into search box
      const directId = extractYouTubeId(query);
      if (directId) {
        const directMeta = await fetchYouTubeOEmbed(directId);
        if (!directMeta) {
          res.status(404).json({
            error: "Could not find an embeddable YouTube video for that link.",
          });
          return;
        }
        res.json({ videos: [{ ...directMeta, note: "Direct YouTube URL" }] });
        return;
      }

      const directResults = await searchYouTubeDirect(query);
      if (directResults.length > 0) {
        res.json({ videos: directResults.slice(0, 9) });
        return;
      }

      // Optional fallback to Gemini Search Grounding if API key is configured
      if (!getConfiguredApiKey()) {
        res.json({ videos: [] });
        return;
      }

      const ai = getAiClient();
      const searchResp = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Find 8 real, currently available YouTube watch URLs (https://www.youtube.com/watch?v=...) for Japanese listening practice matching: "${query}".
Prefer videos with spoken Japanese (Japanese vlogs, anime clips, JLPT listening, NHK news, Japanese conversations, or Japanese songs/stories).
Include the exact full youtube.com/watch?v=... URL for each result.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const candidateIds: string[] = [];
      const seen = new Set<string>();
      const pushId = (id: string | null) => {
        if (id && !seen.has(id)) {
          seen.add(id);
          candidateIds.push(id);
        }
      };

      const chunks =
        searchResp.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      for (const chunk of chunks) {
        const uri = chunk?.web?.uri || "";
        pushId(extractYouTubeId(uri));
        for (const id of extractAllYouTubeIdsFromText(uri)) {
          pushId(id);
        }
      }

      const respText = searchResp.text || "";
      for (const id of extractAllYouTubeIdsFromText(respText)) {
        pushId(id);
      }

      const limitedIds = candidateIds.slice(0, 12);
      const verified = (
        await Promise.all(limitedIds.map((id) => fetchYouTubeOEmbed(id)))
      ).filter((item): item is OnlineVideoResult => item !== null);

      res.json({ videos: verified.slice(0, 9) });
    } catch (err) {
      if (err instanceof MissingApiKeyError) {
        console.warn("[/api/choukai/search-videos] GEMINI_API_KEY missing on server");
      } else {
        console.error("[/api/choukai/search-videos] error:", err);
      }
      res.status(getErrorStatus(err)).json({ error: getErrorMessage(err) });
    }
  });

  // 2a. Load YouTube video metadata only (for direct playback without AI subtitles)
  app.post("/api/choukai/video-meta", async (req, res) => {
    try {
      const urlOrId = String(req.body?.urlOrId || "").trim();
      const videoId = extractYouTubeId(urlOrId);
      if (!videoId) {
        res.status(400).json({ error: "Please enter a valid YouTube URL or Video ID." });
        return;
      }
      const oembed = await fetchYouTubeOEmbed(videoId);
      const title =
        oembed?.title || String(req.body?.titleHint || `YouTube (${videoId})`);
      const author = oembed?.author || "YouTube";
      const thumbnailUrl =
        oembed?.thumbnailUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

      res.json({
        video: {
          videoId,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          title,
          author,
          thumbnailUrl,
        },
      });
    } catch (err) {
      console.error("[/api/choukai/video-meta] error:", err);
      res.status(getErrorStatus(err)).json({ error: getErrorMessage(err) });
    }
  });

  // 2b. Load a YouTube video + auto-fetch/transcribe Japanese subtitles + EN/UR/SD translations
  app.post("/api/choukai/load-video", async (req, res) => {
    try {
      const urlOrId = String(req.body?.urlOrId || "").trim();
      const videoId = extractYouTubeId(urlOrId);
      if (!videoId) {
        res.status(400).json({ error: "Please enter a valid YouTube URL or Video ID." });
        return;
      }

      const [oembed, captionResult] = await Promise.all([
        fetchYouTubeOEmbed(videoId),
        fetchYouTubeWatchCaptions(videoId),
      ]);
      const hasApiKey = Boolean(getConfiguredApiKey());

      const title =
        oembed?.title || String(req.body?.titleHint || `YouTube (${videoId})`);
      const author = oembed?.author || "YouTube";
      const thumbnailUrl =
        oembed?.thumbnailUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

      let cues: OnlineSubtitleCue[] = [];
      let sourceType:
        | "youtube-ja-captions"
        | "youtube-translated-captions"
        | "gemini-audio-transcription" = "gemini-audio-transcription";

      const isJapaneseCaption =
        Boolean(captionResult.languageCode && /^ja/i.test(captionResult.languageCode)) ||
        captionResult.cues.some((c) => JP_CHAR_RE.test(c.text));

      if (captionResult.cues.length > 0 && isJapaneseCaption) {
        sourceType = "youtube-ja-captions";
        cues = await translateTimedCuesWithFreeGtxFallback(
          captionResult.cues,
          true
        );
      } else {
        if (hasApiKey) {
          try {
            const transcribed = await transcribeYouTubeVideoWithGemini(
              getAiClient(),
              videoId,
              title
            );
            if (transcribed.length > 0) {
              cues = transcribed;
              sourceType = "gemini-audio-transcription";
            }
          } catch (transcribeErr) {
            console.warn(
              "[/api/choukai/load-video] Gemini video transcription fallback failed:",
              getErrorMessage(transcribeErr)
            );
            if (captionResult.cues.length === 0) {
              throw transcribeErr;
            }
          }
        }

        if (cues.length === 0 && captionResult.cues.length > 0) {
          sourceType = "youtube-translated-captions";
          cues = await translateTimedCuesWithFreeGtxFallback(
            captionResult.cues,
            false
          );
        } else if (cues.length === 0 && !hasApiKey) {
          throw new MissingApiKeyError();
        }
      }

      if (cues.length === 0) {
        res.status(422).json({
          error:
            "Could not extract captions or transcribe spoken dialogue for this video.",
        });
        return;
      }

      const lastCueEnd = cues[cues.length - 1]?.end || 0;
      const durationSec = Math.max(captionResult.durationSec || 0, lastCueEnd);

      res.json({
        video: {
          videoId,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          title,
          author,
          thumbnailUrl,
          durationSec,
          sourceType,
        },
        cues,
      });
    } catch (err) {
      if (err instanceof MissingApiKeyError) {
        console.warn("[/api/choukai/load-video] GEMINI_API_KEY missing on server");
      } else {
        console.error("[/api/choukai/load-video] error:", err);
      }
      res.status(getErrorStatus(err)).json({ error: getErrorMessage(err) });
    }
  });

  // 3. Auto-translate already-loaded Japanese cues into EN / Urdu / Sindhi (every single line)
  app.post("/api/choukai/translate-cues", async (req, res) => {
    try {
      const rawInput = Array.isArray(req.body?.cues) ? req.body.cues : [];
      if (!rawInput.length) {
        res.status(400).json({ error: "No subtitle lines provided." });
        return;
      }
      const normalized: RawTimedCue[] = rawInput
        .slice(0, 1200)
        .map((c: { start?: unknown; end?: unknown; text?: unknown }) => ({
          start: Number(c?.start || 0),
          end: Number(c?.end || 0),
          text: String(c?.text || "").trim(),
        }))
        .filter((c: RawTimedCue) => c.text.length > 0);

      if (!normalized.length) {
        res.status(400).json({ error: "No non-empty subtitle lines provided." });
        return;
      }

      const sourceIsJapanese = normalized.some((c) => JP_CHAR_RE.test(c.text));
      // Always use free no-API translation (Google gtx + mirror + MyMemory fallback)
      let translated = await translateTimedCuesWithFreeGtxFallback(
        normalized,
        sourceIsJapanese
      );

      translated = await fillMissingCueTranslations(translated);
      res.json({ cues: translated });
    } catch (err) {
      if (err instanceof MissingApiKeyError) {
        console.warn("[/api/choukai/translate-cues] No AI provider API key set on server");
      } else {
        console.error("[/api/choukai/translate-cues] error:", err);
      }
      res.status(getErrorStatus(err)).json({ error: getErrorMessage(err) });
    }
  });

  // Shared NDJSON auto-subtitle pipeline (used by both single-shot and chunked upload routes)
  const runAutoSubtitlesStream = async (
    _req: express.Request,
    res: express.Response,
    tempDir: string,
    inputPath: string
  ) => {
    if (autoSubtitleInFlight >= 2) {
      await fs.promises
        .rm(tempDir, { recursive: true, force: true })
        .catch(() => {});
      res.status(429).json({
        error: "Another subtitle generation is already running. Please wait a moment.",
      });
      return;
    }

    autoSubtitleInFlight += 1;
    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    let clientClosed = false;
    res.on("close", () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const sendEvent = (payload: Record<string, unknown>) => {
      if (clientClosed || res.writableEnded) return;
      try {
        res.write(`${JSON.stringify(payload)}\n`);
      } catch {
        clientClosed = true;
      }
    };

    try {
      sendEvent({
        type: "status",
        stage: "extract",
        progress: 12,
        message: "Extracting clean speech audio from your video...",
      });

      const audioPath = path.join(tempDir, "audio.mp3");
      const maxAllowedSec = AUTO_SUB_CHUNK_SEC * AUTO_SUB_MAX_CHUNKS;
      const originalDurationSec = await probeMediaDurationSec(inputPath);
      const trimmed = originalDurationSec > maxAllowedSec + 2;

      await extractCleanSpeechMp3(inputPath, audioPath, maxAllowedSec);

      const audioDurationSec =
        (await probeMediaDurationSec(audioPath)) ||
        Math.min(originalDurationSec || AUTO_SUB_CHUNK_SEC, maxAllowedSec);
      if (audioDurationSec < 0.4) {
        sendEvent({
          type: "error",
          message: "No usable audio track was found in this file.",
        });
        return;
      }

      const totalChunks = Math.max(
        1,
        Math.min(
          AUTO_SUB_MAX_CHUNKS,
          Math.ceil(audioDurationSec / AUTO_SUB_CHUNK_SEC)
        )
      );

      const chunkSpecs: Array<{
        idx: number;
        offset: number;
        len: number;
        path: string;
      }> = [];
      for (let idx = 0; idx < totalChunks; idx += 1) {
        const chunkOffset = idx * AUTO_SUB_CHUNK_SEC;
        const chunkLen = Math.min(
          AUTO_SUB_CHUNK_SEC,
          Math.max(1, audioDurationSec - chunkOffset)
        );
        const chunkPath =
          totalChunks === 1
            ? audioPath
            : path.join(tempDir, `chunk-${String(idx).padStart(3, "0")}.mp3`);
        if (totalChunks > 1) {
          await sliceMp3Chunk(audioPath, chunkPath, chunkOffset, chunkLen);
        }
        chunkSpecs.push({ idx, offset: chunkOffset, len: chunkLen, path: chunkPath });
      }

      const primaryProvider = getConfiguredSubtitleProviders()[0];
      const useSequentialGemini = primaryProvider === "gemini";

      sendEvent({
        type: "status",
        stage: "transcribe",
        progress: 24,
        totalChunks,
        message:
          totalChunks > 1
            ? useSequentialGemini
              ? `Transcribing ${totalChunks} parts steadily to avoid rate limits...`
              : `Fast-transcribing ${totalChunks} parts in parallel...`
            : "Transcribing speech & translating every line...",
      });

      const chunkResults: OnlineSubtitleCue[][] = new Array(totalChunks).fill([]);
      let completedChunks = 0;
      let nextIdx = 0;
      let fatalErr: unknown = null;

      const workerCount = useSequentialGemini
        ? 1
        : Math.min(AUTO_SUB_CONCURRENCY, totalChunks);
      const workers = Array.from({ length: workerCount }, async () => {
        while (!clientClosed && !fatalErr) {
          const i = nextIdx;
          nextIdx += 1;
          if (i >= totalChunks) break;
          const spec = chunkSpecs[i];
          try {
            if (useSequentialGemini && i > 0) {
              await new Promise((r) => setTimeout(r, 500));
            }
            const cuesForChunk = await transcribeChunkWithCoverageRetry(
              spec.path,
              spec.offset,
              spec.len,
              tempDir,
              spec.idx
            );
            chunkResults[i] = cuesForChunk;
            completedChunks += 1;
            const pct = Math.round(24 + (completedChunks / totalChunks) * 64);
            sendEvent({
              type: "status",
              stage: "transcribe",
              progress: pct,
              chunk: completedChunks,
              totalChunks,
              message:
                totalChunks > 1
                  ? `Completed part ${completedChunks} of ${totalChunks}...`
                  : "Finishing subtitle alignment...",
            });
          } catch (err) {
            fatalErr = err;
            break;
          }
        }
      });

      await Promise.all(workers);
      if (fatalErr) throw fatalErr;
      const collectedCues: OnlineSubtitleCue[] = chunkResults.flat();

      if (clientClosed) return;
      sendEvent({
        type: "status",
        stage: "verify",
        progress: 90,
        message: "Verifying timing & completing every line translation...",
      });

      let finalCues = finalizeOrderedSubtitleCues(collectedCues);
      if (!finalCues.length) {
        sendEvent({
          type: "error",
          message: "No spoken dialogue was detected in this video/audio.",
        });
        return;
      }

      // Fill EN / UR / SD translations via configured AI providers first (GTX often returns 429 on cloud IPs)
      const missingIndices: number[] = [];
      for (let i = 0; i < finalCues.length; i += 1) {
        const c = finalCues[i];
        if (
          c.text.trim() &&
          (!c.translation.trim() || !c.translationUr.trim() || !c.translationSd.trim())
        ) {
          missingIndices.push(i);
        }
      }

      if (missingIndices.length > 0 && !clientClosed) {
        sendEvent({
          type: "status",
          stage: "translate",
          progress: 92,
          message: `Translating ${missingIndices.length} lines into English, Urdu & Sindhi...`,
        });
        try {
          const toTranslate: RawTimedCue[] = missingIndices.map((idx) => ({
            start: finalCues[idx].start,
            end: finalCues[idx].end,
            text: finalCues[idx].text,
          }));
          const sourceIsJapanese = toTranslate.some((c) => JP_CHAR_RE.test(c.text));
          const freeTranslated = await translateTimedCuesWithFreeGtxFallback(
            toTranslate,
            sourceIsJapanese
          );
          const merged = finalCues.map((c) => ({ ...c }));
          missingIndices.forEach((origIdx, k) => {
            const tr = freeTranslated[k];
            if (!tr) return;
            if (!merged[origIdx].translation.trim() && tr.translation.trim()) {
              merged[origIdx].translation = tr.translation.trim();
            }
            if (!merged[origIdx].translationUr.trim() && tr.translationUr.trim()) {
              merged[origIdx].translationUr = tr.translationUr.trim();
            }
            if (!merged[origIdx].translationSd.trim() && tr.translationSd.trim()) {
              merged[origIdx].translationSd = tr.translationSd.trim();
            }
          });
          finalCues = merged;
        } catch (trErr) {
          console.warn(
            "[/api/choukai/auto-subtitles] Free translation pass failed, retrying missing fields:",
            getErrorMessage(trErr)
          );
        }
      }

      // Final safety net for any individual blank fields left over
      finalCues = await fillMissingCueTranslations(finalCues);

      sendEvent({
        type: "done",
        progress: 100,
        trimmed,
        processedSec: Math.round(audioDurationSec),
        totalSec: Math.round(originalDurationSec || audioDurationSec),
        cues: finalCues,
      });
    } catch (err) {
      const friendly = getFriendlyGeminiErrorMessage(err);
      console.error("[/api/choukai/auto-subtitles] error:", friendly.message);
      sendEvent({
        type: "error",
        status: friendly.status,
        message: friendly.message,
      });
    } finally {
      autoSubtitleInFlight = Math.max(0, autoSubtitleInFlight - 1);
      await fs.promises
        .rm(tempDir, { recursive: true, force: true })
        .catch(() => {});
      if (!res.writableEnded) {
        res.end();
      }
    }
  };

  // 3b-init. Start a chunked upload job (bypasses proxy 32MB request body limits cleanly)
  app.post("/api/choukai/auto-subtitles/init", async (req, res) => {
    try {
      if (!getConfiguredSubtitleProviders().length) {
        res.status(503).json({
          error: new MissingApiKeyError().message,
        });
        return;
      }
      const totalBytes = Number(req.body?.totalBytes || 0);
      if (!Number.isFinite(totalBytes) || totalBytes < 512) {
        res.status(400).json({ error: "Invalid video/audio file size." });
        return;
      }
      if (totalBytes > MAX_AUTO_SUB_UPLOAD_BYTES) {
        res.status(413).json({
          error: "File is too large for auto-subtitles (max 150 MB).",
        });
        return;
      }
      if (pendingAutoSubJobs.size >= 8) {
        res.status(429).json({
          error: "Too many uploads in progress. Please wait a moment.",
        });
        return;
      }

      const id = crypto.randomUUID();
      const tempDir = await fs.promises.mkdtemp(
        path.join(os.tmpdir(), "choukai-sub-")
      );
      const inputPath = path.join(tempDir, "input.bin");
      await fs.promises.writeFile(inputPath, Buffer.alloc(0));
      pendingAutoSubJobs.set(id, {
        id,
        tempDir,
        inputPath,
        bytesWritten: 0,
        expectedBytes: totalBytes,
        createdAt: Date.now(),
      });
      res.json({ jobId: id });
    } catch (err) {
      res.status(500).json({ error: getErrorMessage(err) });
    }
  });

  // 3b-chunk. Append a binary chunk (max 5 MB per request)
  app.post(
    "/api/choukai/auto-subtitles/chunk/:jobId",
    express.raw({
      type: () => true,
      limit: MAX_AUTO_SUB_CHUNK_BYTES,
    }),
    async (req, res) => {
      const jobId = String(req.params?.jobId || "");
      if (!UPLOAD_JOB_ID_RE.test(jobId)) {
        res.status(400).json({ error: "Invalid upload job id." });
        return;
      }
      const job = pendingAutoSubJobs.get(jobId);
      if (!job) {
        res.status(404).json({ error: "Upload session expired. Please try again." });
        return;
      }
      const chunk = req.body;
      if (!Buffer.isBuffer(chunk) || chunk.length === 0) {
        res.status(400).json({ error: "Empty upload chunk." });
        return;
      }
      if (job.bytesWritten + chunk.length > MAX_AUTO_SUB_UPLOAD_BYTES) {
        pendingAutoSubJobs.delete(jobId);
        await fs.promises
          .rm(job.tempDir, { recursive: true, force: true })
          .catch(() => {});
        res.status(413).json({
          error: "File is too large for auto-subtitles (max 150 MB).",
        });
        return;
      }
      try {
        await fs.promises.appendFile(job.inputPath, chunk);
        job.bytesWritten += chunk.length;
        res.json({ received: job.bytesWritten });
      } catch (err) {
        res.status(500).json({ error: getErrorMessage(err) });
      }
    }
  );

  // 3b-run. Execute transcription + translation on completed chunked upload
  app.post("/api/choukai/auto-subtitles/run/:jobId", async (req, res) => {
    const jobId = String(req.params?.jobId || "");
    if (!UPLOAD_JOB_ID_RE.test(jobId)) {
      res.status(400).json({ error: "Invalid upload job id." });
      return;
    }
    const job = pendingAutoSubJobs.get(jobId);
    if (!job) {
      res.status(404).json({ error: "Upload session expired. Please try again." });
      return;
    }
    pendingAutoSubJobs.delete(jobId);
    if (!getConfiguredSubtitleProviders().length) {
      await fs.promises
        .rm(job.tempDir, { recursive: true, force: true })
        .catch(() => {});
      res.status(503).json({
        error: new MissingApiKeyError().message,
      });
      return;
    }
    await runAutoSubtitlesStream(req, res, job.tempDir, job.inputPath);
  });

  // 3b-cancel. Remove temp files if user cancels mid-upload
  app.post("/api/choukai/auto-subtitles/cancel/:jobId", async (req, res) => {
    const jobId = String(req.params?.jobId || "");
    if (UPLOAD_JOB_ID_RE.test(jobId)) {
      const job = pendingAutoSubJobs.get(jobId);
      if (job) {
        pendingAutoSubJobs.delete(jobId);
        await fs.promises
          .rm(job.tempDir, { recursive: true, force: true })
          .catch(() => {});
      }
    }
    res.json({ ok: true });
  });

  // 3b. Single-shot auto-subtitles route (for small files <= 16 MB or direct API calls)
  app.post(
    "/api/choukai/auto-subtitles",
    express.raw({
      type: () => true,
      limit: MAX_AUTO_SUB_UPLOAD_BYTES,
    }),
    async (req, res) => {
      if (!getConfiguredSubtitleProviders().length) {
        res.status(503).json({
          error: new MissingApiKeyError().message,
        });
        return;
      }
      const rawBody = req.body;
      if (!Buffer.isBuffer(rawBody) || rawBody.length < 512) {
        res.status(400).json({
          error: "Please upload a valid video or audio file first.",
        });
        return;
      }
      if (rawBody.length > MAX_AUTO_SUB_UPLOAD_BYTES) {
        res.status(413).json({
          error: "File is too large for auto-subtitles (max 150 MB).",
        });
        return;
      }
      let tempDir: string | null = null;
      try {
        tempDir = await fs.promises.mkdtemp(
          path.join(os.tmpdir(), "choukai-sub-")
        );
        const inputPath = path.join(tempDir, "input.bin");
        await fs.promises.writeFile(inputPath, rawBody);
      } catch (err) {
        if (tempDir) {
          await fs.promises
            .rm(tempDir, { recursive: true, force: true })
            .catch(() => {});
        }
        res.status(500).json({ error: getErrorMessage(err) });
        return;
      }
      await runAutoSubtitlesStream(
        req,
        res,
        tempDir,
        path.join(tempDir, "input.bin")
      );
    }
  );

  // 4. Online Dictionary Lookup Proxy (fixed allowlisted dictionary APIs — zero CORS errors in browser/iframe)
  interface DictKanjiItem {
    kanji: string;
    jlpt: "N5" | "N4" | "N3" | "N2+";
    onyomi: string;
    kunyomi: string;
    englishMeaning: string;
    urduMeaning: string;
    sindhiMeaning: string;
    wordCount: number;
  }

  interface DictLookupPayload {
    word: string;
    baseWord?: string;
    reading: string;
    meaning: string;
    pos?: string;
    urduMeaning?: string;
    sindhiMeaning?: string;
    romaji?: string;
    kanjiList?: DictKanjiItem[];
    provider: "Jisho" | "Jotoba" | "Wiktionary" | "Translate";
  }

  const DICT_CACHE_MAX = 2000;
  const DICT_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
  const dictServerCache = new Map<string, { at: number; data: DictLookupPayload }>();
  const DICT_KANJI_RE = /[\u4e00-\u9faf\u3400-\u4dbf]/;
  const DICT_JP_RE = /[\u3040-\u309f\u30a0-\u30ff\u3400-\u4dbf\u4e00-\u9faf\u3005]/;
  const DICT_VALID_RE = /[a-zA-Z0-9\u3040-\u309f\u30a0-\u30ff\u3400-\u4dbf\u4e00-\u9faf\u3005]/;

  function sanitizeDictQuery(raw: unknown): string {
    return String(raw || "")
      .slice(0, 120)
      .replace(/\[[^\]]+\]/g, "")
      .replace(
        /^[\s\u3000-\u3004\u3006-\u303F「」『』（）()【】［］\[\]、。！？・：；,.!?;:"'~〜※+\-＝=/\\￥$%#@&*]+|[\s\u3000-\u3004\u3006-\u303F「」『』（）()【】［］\[\]、。！？・：；,.!?;:"'~〜※+\-＝=/\\￥$%#@&*]+$/g,
        ""
      )
      .trim()
      .slice(0, 80);
  }

  function normJpKey(text: string): string {
    return String(text || "")
      .normalize("NFKC")
      .trim()
      .replace(/[\u30a1-\u30f6]/g, (ch) =>
        String.fromCharCode(ch.charCodeAt(0) - 0x60)
      )
      .toLowerCase();
  }

  function mapJlptTag(lvl?: number | string | null): DictKanjiItem["jlpt"] {
    if (lvl === 5 || lvl === "jlpt-n5") return "N5";
    if (lvl === 4 || lvl === "jlpt-n4") return "N4";
    if (lvl === 3 || lvl === "jlpt-n3") return "N3";
    return "N2+";
  }

  function mapJotobaPosServer(posList?: unknown[]): string | undefined {
    if (!Array.isArray(posList) || !posList.length) return undefined;
    const first = posList[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object") {
      const obj = first as Record<string, unknown>;
      if ("Verb" in obj) return "Verb";
      if ("Adjective" in obj) {
        const adjType = String(obj.Adjective || "");
        if (/Keiyoushi/i.test(adjType)) return "I-Adj";
        if (/Na|Keiyoudoushi/i.test(adjType)) return "Na-Adj";
        return "Adjective";
      }
      if ("Noun" in obj) return "Noun";
      if ("Adverb" in obj) return "Adverb";
      if ("Particle" in obj) return "Particle";
      if ("Conjunction" in obj) return "Conjunction";
      if ("Pronoun" in obj) return "Pronoun";
      if ("Expression" in obj || "Expressions" in obj) return "Expression";
      const k = Object.keys(obj)[0];
      return k || undefined;
    }
    return undefined;
  }

  function stripDictHtml(html: string): string {
    return decodeHtmlEntities(String(html || "").replace(/<[^>]+>/g, " "));
  }

  function setDictCache(key: string, data: DictLookupPayload) {
    if (dictServerCache.size >= DICT_CACHE_MAX) {
      const firstKey = dictServerCache.keys().next().value;
      if (firstKey !== undefined) dictServerCache.delete(firstKey);
    }
    dictServerCache.set(key, { at: Date.now(), data });
  }

  async function lookupServerGtx(
    text: string,
    sl: "ja" | "en",
    tl: "en" | "ja" | "ur" | "sd"
  ): Promise<{ translated?: string; romaji?: string; dictGlosses?: string[] }> {
    const clean = String(text || "").trim().slice(0, 120);
    if (!clean) return {};
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
        sl
      )}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&dt=bd&q=${encodeURIComponent(clean)}`;
      const resp = await fetch(url, {
        signal: AbortSignal.timeout(3800),
        headers: { "User-Agent": "Mozilla/5.0" },
      });
      if (!resp.ok) return {};
      const data = (await resp.json()) as unknown[];
      if (!Array.isArray(data)) return {};
      let translated = "";
      let romaji = "";
      if (Array.isArray(data[0])) {
        const parts: string[] = [];
        for (const seg of data[0]) {
          if (!Array.isArray(seg)) continue;
          if (typeof seg[0] === "string" && seg[0].trim()) parts.push(seg[0].trim());
          if (!romaji && typeof seg[3] === "string" && seg[3].trim()) romaji = seg[3].trim();
          else if (!romaji && typeof seg[2] === "string" && seg[2].trim()) romaji = seg[2].trim();
        }
        translated = parts.join(" ").trim();
      }
      const dictGlosses: string[] = [];
      if (Array.isArray(data[1])) {
        for (const grp of data[1]) {
          if (!Array.isArray(grp) || !Array.isArray(grp[1])) continue;
          for (const t of grp[1]) {
            if (typeof t === "string" && t.trim() && !dictGlosses.includes(t.trim())) {
              dictGlosses.push(t.trim());
              if (dictGlosses.length >= 3) break;
            }
          }
          if (dictGlosses.length >= 3) break;
        }
      }
      return {
        translated: translated || undefined,
        romaji: romaji || undefined,
        dictGlosses: dictGlosses.length ? dictGlosses : undefined,
      };
    } catch {
      return {};
    }
  }

  async function translateServerUrSd(
    englishGloss: string,
    jpSource: string | undefined,
    targetLang: "ur" | "sd"
  ): Promise<string | undefined> {
    const cleanEn = String(englishGloss || "").split(";")[0].trim().slice(0, 90);
    const cleanJp = jpSource && DICT_JP_RE.test(jpSource) ? jpSource.trim().slice(0, 60) : "";
    const srcText = cleanJp || cleanEn;
    const srcLang: "ja" | "en" = cleanJp ? "ja" : "en";
    if (srcText) {
      const gt = await lookupServerGtx(srcText, srcLang, targetLang);
      if (gt.translated && gt.translated.toLowerCase() !== srcText.toLowerCase()) {
        return gt.translated;
      }
    }
    if (!cleanEn) return undefined;
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        cleanEn
      )}&langpair=${encodeURIComponent(`en|${targetLang}`)}`;
      const resp = await fetch(url, { signal: AbortSignal.timeout(3800) });
      if (!resp.ok) return undefined;
      const data = (await resp.json()) as {
        responseStatus?: number;
        responseData?: { translatedText?: string };
      };
      if (!data || data.responseStatus !== 200) return undefined;
      const translated = String(data.responseData?.translatedText || "").trim();
      if (
        !translated ||
        /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated) ||
        translated.toLowerCase() === cleanEn.toLowerCase()
      ) {
        return undefined;
      }
      return translated;
    } catch {
      return undefined;
    }
  }

  async function lookupServerJisho(query: string): Promise<DictLookupPayload | null> {
    try {
      const url = `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(query)}`;
      const resp = await fetch(url, {
        signal: AbortSignal.timeout(4500),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; NihongoStudio/1.0)",
          Accept: "application/json",
        },
      });
      if (!resp.ok) return null;
      const json = (await resp.json()) as {
        data?: Array<{
          slug?: string;
          is_common?: boolean;
          japanese?: Array<{ word?: string; reading?: string }>;
          senses?: Array<{
            english_definitions?: string[];
            parts_of_speech?: string[];
          }>;
        }>;
      };
      const items = json?.data;
      if (!Array.isArray(items) || !items.length) return null;

      const isAscii = !DICT_JP_RE.test(query);
      const normQ = normJpKey(query);
      const exact = items.find((item) =>
        (item.japanese || []).some(
          (jp) =>
            (jp.word && normJpKey(jp.word) === normQ) ||
            (jp.reading && normJpKey(jp.reading) === normQ)
        )
      );
      const best = exact || items.find((i) => i.is_common) || items[0];
      const jpForm =
        (best.japanese || []).find(
          (jp) =>
            (jp.word && normJpKey(jp.word) === normQ) ||
            (jp.reading && normJpKey(jp.reading) === normQ)
        ) ||
        best.japanese?.[0];
      const baseWord = String(jpForm?.word || jpForm?.reading || query).trim();
      const reading = String(jpForm?.reading || baseWord).trim();

      const glosses: string[] = [];
      for (const sense of best.senses || []) {
        for (const d of sense.english_definitions || []) {
          const clean = String(d || "").trim();
          if (clean && !glosses.includes(clean)) glosses.push(clean);
          if (glosses.length >= 3) break;
        }
        if (glosses.length >= 3) break;
      }
      const meaning = glosses.join("; ").trim();
      if (!meaning) return null;

      const rawPos = best.senses?.[0]?.parts_of_speech?.[0] || "";
      let pos: string | undefined;
      if (/verb/i.test(rawPos)) pos = "Verb";
      else if (/i-adjective/i.test(rawPos)) pos = "I-Adj";
      else if (/na-adjective/i.test(rawPos)) pos = "Na-Adj";
      else if (/adjective/i.test(rawPos)) pos = "Adjective";
      else if (/noun/i.test(rawPos)) pos = "Noun";
      else if (/adverb/i.test(rawPos)) pos = "Adverb";
      else if (/expression/i.test(rawPos)) pos = "Expression";
      else if (/particle/i.test(rawPos)) pos = "Particle";
      else if (/conjunction/i.test(rawPos)) pos = "Conjunction";
      else if (/pronoun/i.test(rawPos)) pos = "Pronoun";
      else if (rawPos) pos = rawPos.split(",")[0].trim();

      const entryWord = isAscii && DICT_JP_RE.test(baseWord) ? baseWord : query;
      return {
        word: entryWord,
        baseWord: baseWord !== entryWord ? baseWord : undefined,
        reading,
        meaning,
        pos,
        provider: "Jisho",
      };
    } catch {
      return null;
    }
  }

  async function lookupServerJotoba(query: string): Promise<DictLookupPayload | null> {
    try {
      const resp = await fetch("https://jotoba.de/api/search/words", {
        method: "POST",
        signal: AbortSignal.timeout(4500),
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": "Mozilla/5.0 (compatible; NihongoStudio/1.0)",
        },
        body: JSON.stringify({ query, language: "English" }),
      });
      if (!resp.ok) return null;
      const data = (await resp.json()) as {
        kanji?: Array<{
          literal: string;
          meanings?: string[];
          jlpt?: number | null;
          onyomi?: string[];
          kunyomi?: string[];
        }>;
        words?: Array<{
          reading?: { kana?: string; kanji?: string };
          common?: boolean;
          senses?: Array<{ glosses?: string[]; pos?: unknown[]; language?: string }>;
        }>;
      };
      const words = data?.words;
      if (!Array.isArray(words) || !words.length) return null;

      const isAscii = !DICT_JP_RE.test(query);
      const normQ = normJpKey(query);
      const exact = words.find((w) => {
        const k = normJpKey(w.reading?.kanji || "");
        const r = normJpKey(w.reading?.kana || "");
        return (k && k === normQ) || (r && r === normQ);
      });
      const best = exact || words.find((w) => w.common) || words[0];
      if (!isAscii && !exact && !best) return null;

      const baseWord = String(best.reading?.kanji || best.reading?.kana || query).trim();
      const reading = String(best.reading?.kana || baseWord).trim();
      const engSenses = (best.senses || []).filter(
        (s) => !s.language || /^english$/i.test(s.language)
      );
      const senses = engSenses.length ? engSenses : best.senses || [];
      const glosses: string[] = [];
      for (const s of senses) {
        for (const g of s.glosses || []) {
          if (g && !glosses.includes(g)) glosses.push(g);
          if (glosses.length >= 3) break;
        }
        if (glosses.length >= 3) break;
      }
      const meaning = glosses.join("; ").trim();
      if (!meaning) return null;

      const entryWord = isAscii && DICT_JP_RE.test(baseWord) ? baseWord : query;
      const targetKanji = new Set(
        Array.from(`${entryWord}${baseWord}`).filter((ch) => DICT_KANJI_RE.test(ch))
      );
      const kanjiList: DictKanjiItem[] =
        Array.isArray(data.kanji) && targetKanji.size > 0
          ? data.kanji
              .filter((k) => targetKanji.has(k.literal))
              .map((k) => ({
                kanji: k.literal,
                jlpt: mapJlptTag(k.jlpt),
                onyomi: (k.onyomi || []).join(", ") || "—",
                kunyomi: (k.kunyomi || []).join(", ") || "—",
                englishMeaning: (k.meanings || []).slice(0, 3).join(", ") || "—",
                urduMeaning: "",
                sindhiMeaning: "",
                wordCount: 0,
              }))
          : [];

      return {
        word: entryWord,
        baseWord: baseWord !== entryWord ? baseWord : undefined,
        reading,
        meaning,
        pos: mapJotobaPosServer(senses[0]?.pos),
        kanjiList: kanjiList.length ? kanjiList : undefined,
        provider: "Jotoba",
      };
    } catch {
      return null;
    }
  }

  async function lookupServerWiktionary(
    query: string,
    fallbackReading?: string
  ): Promise<DictLookupPayload | null> {
    if (!DICT_JP_RE.test(query)) return null;
    try {
      const resp = await fetch(
        `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(query)}`,
        {
          signal: AbortSignal.timeout(4000),
          headers: { "User-Agent": "NihongoStudio/1.0" },
        }
      );
      if (!resp.ok) return null;
      const data = (await resp.json()) as Record<
        string,
        Array<{ partOfSpeech?: string; definitions?: Array<{ definition?: string }> }>
      >;
      const jaSections = data?.ja;
      if (!Array.isArray(jaSections) || !jaSections.length) return null;
      const glosses: string[] = [];
      let pos: string | undefined;
      for (const sec of jaSections) {
        if (!pos && sec.partOfSpeech) pos = sec.partOfSpeech;
        for (const def of sec.definitions || []) {
          const cleaned = stripDictHtml(def.definition || "");
          if (cleaned && !glosses.includes(cleaned)) {
            glosses.push(cleaned);
            if (glosses.length >= 2) break;
          }
        }
        if (glosses.length >= 2) break;
      }
      const meaning = glosses.join("; ").trim();
      if (!meaning) return null;
      return {
        word: query,
        reading: (fallbackReading || query).trim(),
        meaning,
        pos,
        provider: "Wiktionary",
      };
    } catch {
      return null;
    }
  }

  app.post("/api/dict/lookup", async (req, res) => {
    try {
      const query = sanitizeDictQuery(req.body?.query);
      if (!query || !DICT_VALID_RE.test(query)) {
        res.status(400).json({ error: "Please provide a valid word to look up." });
        return;
      }
      const includeUrdu = req.body?.includeUrdu !== false;
      const includeSindhi = Boolean(req.body?.includeSindhi);
      const fallbackReading = sanitizeDictQuery(req.body?.fallbackReading) || undefined;

      const isAscii = !DICT_JP_RE.test(query);
      const cacheKey = isAscii ? query.toLowerCase() : query;
      const cachedEntry = dictServerCache.get(cacheKey);
      if (cachedEntry && Date.now() - cachedEntry.at < DICT_CACHE_TTL_MS) {
        const d = { ...cachedEntry.data };
        const needsUr = includeUrdu && !d.urduMeaning;
        const needsSd = includeSindhi && !d.sindhiMeaning;
        if (needsUr || needsSd) {
          const jpSource = DICT_JP_RE.test(d.word) ? d.word : d.baseWord;
          const [ur, sd] = await Promise.all([
            needsUr ? translateServerUrSd(d.meaning, jpSource, "ur") : Promise.resolve(d.urduMeaning),
            needsSd ? translateServerUrSd(d.meaning, jpSource, "sd") : Promise.resolve(d.sindhiMeaning),
          ]);
          if (ur) d.urduMeaning = ur;
          if (sd) d.sindhiMeaning = sd;
          setDictCache(cacheKey, d);
        }
        res.json({ result: d, fromServerCache: true });
        return;
      }

      // Query Jisho + Jotoba in parallel for speed and accuracy
      const [jishoRes, jotobaRes] = await Promise.all([
        lookupServerJisho(query),
        lookupServerJotoba(query),
      ]);

      let hit: DictLookupPayload | null = null;
      if (jotobaRes && jishoRes) {
        // Prefer Jisho when query is inflected Japanese (it handles conjugations accurately)
        const normQ = normJpKey(query);
        const jotobaExact =
          !isAscii &&
          (normJpKey(jotobaRes.word) === normQ ||
            normJpKey(jotobaRes.reading) === normQ ||
            (jotobaRes.baseWord && normJpKey(jotobaRes.baseWord) === normQ));
        hit = jotobaExact ? jotobaRes : jishoRes;
        if (!hit.kanjiList?.length && jotobaRes.kanjiList?.length) {
          hit.kanjiList = jotobaRes.kanjiList;
        }
      } else {
        hit = jishoRes || jotobaRes;
      }

      if (!hit) {
        hit = await lookupServerWiktionary(query, fallbackReading);
      }

      if (!hit) {
        if (!isAscii) {
          const gt = await lookupServerGtx(query, "ja", "en");
          const parts: string[] = [];
          if (
            gt.translated &&
            gt.translated.toLowerCase() !== query.toLowerCase() &&
            !DICT_JP_RE.test(gt.translated)
          ) {
            parts.push(gt.translated);
          }
          for (const alt of gt.dictGlosses || []) {
            if (
              !parts.some((p) => p.toLowerCase() === alt.toLowerCase()) &&
              !DICT_JP_RE.test(alt)
            ) {
              parts.push(alt);
            }
            if (parts.length >= 3) break;
          }
          if (parts.length) {
            hit = {
              word: query,
              reading: (fallbackReading || query).trim(),
              meaning: parts.join("; "),
              romaji: gt.romaji?.toLowerCase(),
              provider: "Translate",
            };
          }
        } else {
          const gt = await lookupServerGtx(query, "en", "ja");
          if (gt.translated && DICT_JP_RE.test(gt.translated)) {
            hit = {
              word: gt.translated,
              baseWord: gt.translated,
              reading: gt.translated,
              meaning: query,
              romaji: gt.romaji?.toLowerCase(),
              provider: "Translate",
            };
          }
        }
      }

      if (!hit || !hit.meaning) {
        res.status(404).json({ error: "No dictionary match found." });
        return;
      }

      const jpSource = DICT_JP_RE.test(hit.word)
        ? hit.word
        : hit.baseWord && DICT_JP_RE.test(hit.baseWord)
        ? hit.baseWord
        : undefined;

      const [urduMeaning, sindhiMeaning] = await Promise.all([
        includeUrdu ? translateServerUrSd(hit.meaning, jpSource, "ur") : Promise.resolve(undefined),
        includeSindhi ? translateServerUrSd(hit.meaning, jpSource, "sd") : Promise.resolve(undefined),
      ]);

      const finalPayload: DictLookupPayload = {
        ...hit,
        reading:
          hit.reading && (hit.reading !== hit.word || !fallbackReading)
            ? hit.reading
            : fallbackReading || hit.reading || hit.word,
        urduMeaning,
        sindhiMeaning,
      };

      setDictCache(cacheKey, finalPayload);
      res.json({ result: finalPayload, fromServerCache: false });
    } catch (err) {
      console.error("[/api/dict/lookup] error:", getErrorMessage(err));
      res.status(502).json({ error: "Dictionary lookup temporarily unavailable." });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: { server: httpServer },
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Nihongo Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
