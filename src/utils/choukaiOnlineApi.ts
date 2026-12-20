export interface OnlineVideoResult {
  videoId: string;
  url: string;
  title: string;
  author: string;
  thumbnailUrl: string;
  note?: string;
}

export interface OnlineSubtitleCuePayload {
  id: number;
  start: number;
  end: number;
  text: string;
  translation: string;
  translationUr: string;
  translationSd: string;
}

export interface LoadedOnlineVideoResponse {
  video: {
    videoId: string;
    url: string;
    title: string;
    author: string;
    thumbnailUrl: string;
    durationSec: number;
    sourceType:
      | "youtube-ja-captions"
      | "youtube-translated-captions"
      | "gemini-audio-transcription";
  };
  cues: OnlineSubtitleCuePayload[];
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await resp.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    // non-JSON server error
  }
  if (!resp.ok) {
    const errMsg =
      typeof data.error === "string" && data.error.trim()
        ? data.error
        : `Request failed (${resp.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}

export async function searchOnlineVideos(
  query: string
): Promise<OnlineVideoResult[]> {
  const data = await postJson<{ videos?: OnlineVideoResult[] }>(
    "/api/choukai/search-videos",
    { query }
  );
  return data.videos || [];
}

export async function loadOnlineVideoWithSubtitles(
  urlOrId: string,
  titleHint?: string
): Promise<LoadedOnlineVideoResponse> {
  return postJson<LoadedOnlineVideoResponse>("/api/choukai/load-video", {
    urlOrId,
    titleHint,
  });
}

export async function loadOnlineVideoOnly(
  urlOrId: string,
  titleHint?: string
): Promise<{
  video: {
    videoId: string;
    url: string;
    title: string;
    author: string;
    thumbnailUrl: string;
  };
}> {
  return postJson("/api/choukai/video-meta", {
    urlOrId,
    titleHint,
  });
}

export async function autoTranslateSubtitleCues(
  cues: Array<{ id: number; start: number; end: number; text: string }>
): Promise<OnlineSubtitleCuePayload[]> {
  const data = await postJson<{ cues?: OnlineSubtitleCuePayload[] }>(
    "/api/choukai/translate-cues",
    { cues }
  );
  return data.cues || [];
}
