import type { ParsedSubtitleCue } from "./subtitleParser";

export interface AutoSyncResult {
  ok: boolean;
  offsetMs: number;
  scaleFactor: number;
  confidence: number;
  alreadySynced: boolean;
  reason?: string;
}

interface CachedVad {
  frameSec: number;
  durationSec: number;
  vadCentered: Float32Array;
  vadPrefix: Float64Array;
  vadOnset: Float32Array;
}

const FRAME_SEC = 0.05; // 50ms resolution (20 frames/sec)
const MAX_BLOB_BYTES = 180 * 1024 * 1024; // 180 MB browser decode safety cap
const SEARCH_WINDOW_SEC = 90; // search +/- 90 seconds
const COARSE_STEP_FRAMES = 4; // 200ms coarse step
const REFINE_RADIUS_FRAMES = 9; // +/- 450ms fine search
const DRIFT_SCALES = [0.95904096, 0.96, 1.0, 1.04166667, 1.04270833] as const;

const vadCache = new WeakMap<Blob, CachedVad>();
let lastClipAudioCache: { blob: Blob; buffer: AudioBuffer } | null = null;

function percentile(sorted: Float32Array, p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.max(
    0,
    Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))
  );
  return sorted[idx];
}

function extractSpeechVad(audioBuffer: AudioBuffer): CachedVad {
  const sampleRate = audioBuffer.sampleRate;
  const numChannels = Math.max(1, audioBuffer.numberOfChannels);
  const totalSamples = audioBuffer.length;
  const samplesPerFrame = Math.max(1, Math.round(sampleRate * FRAME_SEC));
  const numFrames = Math.max(1, Math.floor(totalSamples / samplesPerFrame));

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c += 1) {
    channels.push(audioBuffer.getChannelData(c));
  }

  // Lightweight 1-pole speech-band filter (~280 Hz HPF + ~3400 Hz LPF)
  // plus ~220 Hz bass-only LPF to suppress music booms & rumble.
  const dt = 1 / sampleRate;
  const rcHp = 1 / (2 * Math.PI * 280);
  const alphaHp = rcHp / (rcHp + dt);
  const rcLp = 1 / (2 * Math.PI * 3400);
  const alphaLp = dt / (rcLp + dt);
  const rcBass = 1 / (2 * Math.PI * 220);
  const alphaBass = dt / (rcBass + dt);

  let prevX = 0;
  let hpY = 0;
  let lpY = 0;
  let bassY = 0;

  const speechEnergy = new Float32Array(numFrames);
  const bassEnergy = new Float32Array(numFrames);

  for (let f = 0; f < numFrames; f += 1) {
    const start = f * samplesPerFrame;
    const end = Math.min(totalSamples, start + samplesPerFrame);
    let sumSpeechSq = 0;
    let sumBassSq = 0;
    const count = Math.max(1, end - start);

    for (let i = start; i < end; i += 1) {
      let x = 0;
      for (let c = 0; c < numChannels; c += 1) {
        x += channels[c][i];
      }
      x /= numChannels;

      hpY = alphaHp * (hpY + x - prevX);
      prevX = x;
      lpY += alphaLp * (hpY - lpY);
      bassY += alphaBass * (x - bassY);

      sumSpeechSq += lpY * lpY;
      sumBassSq += bassY * bassY;
    }

    speechEnergy[f] = Math.log(Math.sqrt(sumSpeechSq / count) + 1e-6);
    bassEnergy[f] = Math.sqrt(sumBassSq / count);
  }

  // Adaptive speech floor & ceiling from energy distribution
  const sorted = Float32Array.from(speechEnergy).sort();
  const floor = percentile(sorted, 0.2);
  const ceil = percentile(sorted, 0.88);
  const span = Math.max(0.35, ceil - floor);

  const rawVad = new Float32Array(numFrames);
  for (let f = 0; f < numFrames; f += 1) {
    const norm = (speechEnergy[f] - floor) / span;
    let prob = Math.max(0, Math.min(1, norm));
    // Softly downweight frames dominated by sub-220Hz rumble/bass music
    const sRms = Math.exp(speechEnergy[f]);
    const bRms = bassEnergy[f];
    if (bRms > 0.01 && sRms / (bRms + 1e-5) < 0.35) {
      prob *= 0.45;
    }
    rawVad[f] = prob;
  }

  // Light temporal smoothing [0.25, 0.5, 0.25]
  const vad = new Float32Array(numFrames);
  for (let f = 0; f < numFrames; f += 1) {
    const a = f > 0 ? rawVad[f - 1] : rawVad[f];
    const b = rawVad[f];
    const c = f + 1 < numFrames ? rawVad[f + 1] : rawVad[f];
    vad[f] = a * 0.25 + b * 0.5 + c * 0.25;
  }

  // Rising-edge speech onset detector with +/-50ms tolerance window
  const rawOnset = new Float32Array(numFrames);
  for (let f = 1; f < numFrames; f += 1) {
    const diff = vad[f] - vad[f - 1];
    if (diff > 0) {
      rawOnset[f] = Math.min(1, diff * 2.5);
    }
  }
  const vadOnset = new Float32Array(numFrames);
  for (let f = 0; f < numFrames; f += 1) {
    let m = rawOnset[f];
    if (f > 0 && rawOnset[f - 1] * 0.7 > m) m = rawOnset[f - 1] * 0.7;
    if (f + 1 < numFrames && rawOnset[f + 1] * 0.7 > m) m = rawOnset[f + 1] * 0.7;
    vadOnset[f] = m;
  }

  // Zero-mean center VAD so silent segments don't bias correlation
  let sum = 0;
  for (let f = 0; f < numFrames; f += 1) {
    sum += vad[f];
  }
  const mean = sum / numFrames;
  const vadCentered = new Float32Array(numFrames);
  const vadPrefix = new Float64Array(numFrames + 1);
  for (let f = 0; f < numFrames; f += 1) {
    const v = vad[f] - mean;
    vadCentered[f] = v;
    vadPrefix[f + 1] = vadPrefix[f] + v;
  }

  return {
    frameSec: FRAME_SEC,
    durationSec: audioBuffer.duration,
    vadCentered,
    vadPrefix,
    vadOnset,
  };
}

async function getOrComputeVad(blob: Blob): Promise<CachedVad> {
  const existing = vadCache.get(blob);
  if (existing) return existing;

  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    throw new Error("Web Audio API is not supported in this browser.");
  }

  let audioCtx: AudioContext;
  try {
    audioCtx = new AudioCtx({ sampleRate: 8000 });
  } catch {
    audioCtx = new AudioCtx();
  }

  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    const vad = extractSpeechVad(decoded);
    vadCache.set(blob, vad);
    return vad;
  } finally {
    void audioCtx.close().catch(() => {
      // Ignore close errors
    });
  }
}

interface CueFrameRange {
  startF: number;
  endF: number;
  startSec: number;
  endSec: number;
  lenF: number;
}

function scoreLag(
  cueRanges: CueFrameRange[],
  vad: CachedVad,
  lagFrames: number,
  scaleFactor = 1.0
): number {
  const n = vad.vadCentered.length;
  const prefix = vad.vadPrefix;
  const onset = vad.vadOnset;
  let overlapSum = 0;
  let totalFrames = 0;
  let onsetSum = 0;
  let onsetCount = 0;
  const invFrame = 1 / vad.frameSec;

  for (let i = 0; i < cueRanges.length; i += 1) {
    const c = cueRanges[i];
    const sF =
      scaleFactor === 1.0
        ? c.startF + lagFrames
        : Math.round(c.startSec * scaleFactor * invFrame) + lagFrames;
    const eF =
      scaleFactor === 1.0
        ? c.endF + lagFrames
        : Math.round(c.endSec * scaleFactor * invFrame) + lagFrames;

    if (eF <= 0 || sF >= n) continue;
    const cs = sF < 0 ? 0 : sF;
    const ce = eF > n ? n : eF;
    if (ce > cs) {
      overlapSum += prefix[ce] - prefix[cs];
      totalFrames += ce - cs;
    }
    if (sF >= 0 && sF < n) {
      onsetSum += onset[sF];
      onsetCount += 1;
    }
  }

  if (totalFrames < 10) return -1;
  const normOverlap = overlapSum / totalFrames;
  const normOnset = onsetCount > 0 ? onsetSum / onsetCount : 0;
  return normOverlap * 0.68 + normOnset * 0.32;
}

export async function autoSyncSubtitlesWithMedia(
  blob: Blob,
  cues: ParsedSubtitleCue[]
): Promise<AutoSyncResult> {
  if (!blob) {
    return {
      ok: false,
      offsetMs: 0,
      scaleFactor: 1,
      confidence: 0,
      alreadySynced: false,
      reason: "Upload a local video or audio file first.",
    };
  }
  if (blob.size > MAX_BLOB_BYTES) {
    return {
      ok: false,
      offsetMs: 0,
      scaleFactor: 1,
      confidence: 0,
      alreadySynced: false,
      reason:
        "Video file is too large for browser auto-sync — use −0.25s / +0.25s sync controls.",
    };
  }
  if (cues.length < 3) {
    return {
      ok: false,
      offsetMs: 0,
      scaleFactor: 1,
      confidence: 0,
      alreadySynced: false,
      reason: "Need at least 3 subtitle lines to auto-sync.",
    };
  }

  let vad: CachedVad;
  try {
    vad = await getOrComputeVad(blob);
  } catch {
    return {
      ok: false,
      offsetMs: 0,
      scaleFactor: 1,
      confidence: 0,
      alreadySynced: false,
      reason:
        "Could not decode audio track for auto-sync — use −0.25s / +0.25s sync controls.",
    };
  }

  const invFrame = 1 / vad.frameSec;
  const cueRanges: CueFrameRange[] = [];
  for (let i = 0; i < cues.length; i += 1) {
    const c = cues[i];
    if (!Number.isFinite(c.start) || !Number.isFinite(c.end) || c.end <= c.start) {
      continue;
    }
    const clampedEnd = Math.min(c.end, c.start + 12); // avoid runaway blank gaps biasing VAD
    const startF = Math.round(c.start * invFrame);
    const endF = Math.max(startF + 1, Math.round(clampedEnd * invFrame));
    cueRanges.push({
      startF,
      endF,
      startSec: c.start,
      endSec: clampedEnd,
      lenF: endF - startF,
    });
  }

  if (cueRanges.length < 3) {
    return {
      ok: false,
      offsetMs: 0,
      scaleFactor: 1,
      confidence: 0,
      alreadySynced: false,
      reason: "Not enough timed subtitle lines to auto-sync.",
    };
  }

  // Coarse multi-peak search over +/- 45 seconds
  const maxLagFrames = Math.round(SEARCH_WINDOW_SEC * invFrame);
  const coarseScores: Array<{ lag: number; score: number }> = [];
  let sumScores = 0;
  let sumSqScores = 0;

  for (let lag = -maxLagFrames; lag <= maxLagFrames; lag += COARSE_STEP_FRAMES) {
    const s = scoreLag(cueRanges, vad, lag, 1.0);
    coarseScores.push({ lag, score: s });
    sumScores += s;
    sumSqScores += s * s;
  }

  if (coarseScores.length === 0) {
    return {
      ok: false,
      offsetMs: 0,
      scaleFactor: 1,
      confidence: 0,
      alreadySynced: false,
      reason: "Subtitles fall outside the video duration.",
    };
  }

  const meanScore = sumScores / coarseScores.length;
  const variance = Math.max(0, sumSqScores / coarseScores.length - meanScore * meanScore);
  const stdScore = Math.sqrt(variance);

  // Pick top 10 well-separated candidate peaks (>= 1.0s apart)
  const sortedPeaks = [...coarseScores].sort((a, b) => b.score - a.score);
  const candidatePeaks: Array<{ lag: number; score: number }> = [];
  const minSeparationFrames = Math.round(1.0 * invFrame);
  for (const p of sortedPeaks) {
    if (
      candidatePeaks.every((c) => Math.abs(c.lag - p.lag) >= minSeparationFrames)
    ) {
      candidatePeaks.push(p);
      if (candidatePeaks.length >= 10) break;
    }
  }

  // Fine refine around each candidate peak at 50ms precision
  let bestLag = 0;
  let bestScore = -Infinity;
  for (const peak of candidatePeaks) {
    const lo = Math.max(-maxLagFrames, peak.lag - REFINE_RADIUS_FRAMES);
    const hi = Math.min(maxLagFrames, peak.lag + REFINE_RADIUS_FRAMES);
    for (let lag = lo; lag <= hi; lag += 1) {
      const s = scoreLag(cueRanges, vad, lag, 1.0);
      if (s > bestScore) {
        bestScore = s;
        bestLag = lag;
      }
    }
  }

  const confidence = (bestScore - meanScore) / (stdScore + 1e-6);
  if (!Number.isFinite(bestScore) || confidence < 2.2) {
    return {
      ok: false,
      offsetMs: 0,
      scaleFactor: 1,
      confidence: Math.max(0, confidence),
      alreadySynced: false,
      reason:
        "Audio had too much music or unclear speech to auto-sync reliably — adjust manually if needed.",
    };
  }

  // Optional FPS drift check (only for long videos >= 3 min & >= 25 lines)
  let bestScale = 1.0;
  const subSpanSec =
    cueRanges[cueRanges.length - 1].endSec - cueRanges[0].startSec;
  if (cueRanges.length >= 25 && subSpanSec >= 180) {
    const baseScore = bestScore;
    let driftBestScore = baseScore;
    let driftBestLag = bestLag;
    for (const scale of DRIFT_SCALES) {
      if (scale === 1.0) continue;
      // Search around bestLag +/- 15s for this scale factor
      const driftRange = Math.round(15 * invFrame);
      let scalePeakLag = bestLag;
      let scalePeakScore = -Infinity;
      for (
        let lag = bestLag - driftRange;
        lag <= bestLag + driftRange;
        lag += COARSE_STEP_FRAMES
      ) {
        const s = scoreLag(cueRanges, vad, lag, scale);
        if (s > scalePeakScore) {
          scalePeakScore = s;
          scalePeakLag = lag;
        }
      }
      for (
        let lag = scalePeakLag - REFINE_RADIUS_FRAMES;
        lag <= scalePeakLag + REFINE_RADIUS_FRAMES;
        lag += 1
      ) {
        const s = scoreLag(cueRanges, vad, lag, scale);
        if (s > driftBestScore) {
          driftBestScore = s;
          driftBestLag = lag;
          bestScale = scale;
        }
      }
    }
    const driftConfidence = (driftBestScore - meanScore) / (stdScore + 1e-6);
    if (
      bestScale !== 1.0 &&
      (driftBestScore <= baseScore * 1.12 || driftConfidence < 3.0)
    ) {
      bestScale = 1.0;
    } else if (bestScale !== 1.0) {
      bestLag = driftBestLag;
      bestScore = driftBestScore;
    }
  }

  // Quadratic parabolic sub-frame interpolation around winning 50ms peak (~±15ms accuracy)
  let refinedLag = bestLag;
  if (bestLag > -maxLagFrames && bestLag < maxLagFrames) {
    const sL = scoreLag(cueRanges, vad, bestLag - 1, bestScale);
    const sC = bestScore;
    const sR = scoreLag(cueRanges, vad, bestLag + 1, bestScale);
    const denom = sL - 2 * sC + sR;
    if (Number.isFinite(denom) && Math.abs(denom) > 1e-6) {
      const frac = 0.5 * (sL - sR) / denom;
      if (Number.isFinite(frac) && Math.abs(frac) <= 0.75) {
        refinedLag = bestLag + frac;
      }
    }
  }

  const rawOffsetMs = Math.round(refinedLag * vad.frameSec * 1000);
  const clampedOffsetMs = Math.max(-90000, Math.min(90000, rawOffsetMs));
  const alreadySynced = bestScale === 1.0 && Math.abs(clampedOffsetMs) <= 80;

  return {
    ok: true,
    offsetMs: alreadySynced ? 0 : clampedOffsetMs,
    scaleFactor: bestScale,
    confidence,
    alreadySynced,
  };
}

function encodeMonoWav16(samples: Float32Array, sampleRate: number): Blob {
  const numSamples = samples.length;
  const byteRate = sampleRate * 2;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

export async function extractAudioClipWav(
  blob: Blob,
  startSec: number,
  endSec: number
): Promise<Blob | null> {
  if (!blob || blob.size > MAX_BLOB_BYTES) return null;
  if (!Number.isFinite(startSec) || !Number.isFinite(endSec) || endSec <= startSec) {
    return null;
  }

  let audioBuffer: AudioBuffer;
  if (lastClipAudioCache && lastClipAudioCache.blob === blob) {
    audioBuffer = lastClipAudioCache.buffer;
  } else {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const arrayBuffer = await blob.arrayBuffer();
    let audioCtx: AudioContext;
    try {
      audioCtx = new AudioCtx({ sampleRate: 16000 });
    } catch {
      audioCtx = new AudioCtx();
    }
    try {
      audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      lastClipAudioCache = { blob, buffer: audioBuffer };
    } catch {
      return null;
    } finally {
      void audioCtx.close().catch(() => {
        // Ignore close errors
      });
    }
  }

  const TARGET_SR = 16000;
  const padStart = Math.max(0, startSec - 0.2);
  const rawPadEnd = Math.min(audioBuffer.duration, endSec + 0.22);
  const padEnd = Math.min(rawPadEnd, padStart + 14);
  if (padEnd - padStart < 0.15) return null;

  const srcSr = audioBuffer.sampleRate;
  const srcStart = Math.max(0, Math.floor(padStart * srcSr));
  const srcEnd = Math.min(audioBuffer.length, Math.ceil(padEnd * srcSr));
  const srcLen = srcEnd - srcStart;
  if (srcLen < 10) return null;

  const numChannels = Math.max(1, audioBuffer.numberOfChannels);
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c += 1) {
    channels.push(audioBuffer.getChannelData(c));
  }

  const outLen = Math.max(1, Math.round((padEnd - padStart) * TARGET_SR));
  const out = new Float32Array(outLen);
  const ratio = srcSr / TARGET_SR;

  for (let i = 0; i < outLen; i += 1) {
    const srcPos = srcStart + i * ratio;
    const idx0 = Math.min(audioBuffer.length - 1, Math.floor(srcPos));
    const idx1 = Math.min(audioBuffer.length - 1, idx0 + 1);
    const frac = srcPos - idx0;
    let sample = 0;
    for (let c = 0; c < numChannels; c += 1) {
      const ch = channels[c];
      sample += ch[idx0] * (1 - frac) + ch[idx1] * frac;
    }
    out[i] = sample / numChannels;
  }

  // Gentle 40ms fade-in/out to prevent clicks
  const fadeSamples = Math.min(Math.floor(outLen / 4), Math.round(0.04 * TARGET_SR));
  for (let i = 0; i < fadeSamples; i += 1) {
    const g = i / Math.max(1, fadeSamples);
    out[i] *= g;
    out[outLen - 1 - i] *= g;
  }

  return encodeMonoWav16(out, TARGET_SR);
}

export interface TranslationAlignResult<T extends { start: number; end: number }> {
  shiftedCues: T[];
  offsetMs: number;
  scaleFactor: number;
  matchedCount: number;
  usedFallbackProportional: boolean;
}

function countCueOverlap<T extends { start: number; end: number }>(
  jpCues: ParsedSubtitleCue[],
  trCues: T[],
  offsetSec: number,
  scaleFactor = 1.0
): number {
  let matched = 0;
  let jStart = 0;
  for (let i = 0; i < jpCues.length; i += 1) {
    const jp = jpCues[i];
    const jpStart = jp.start;
    const jpEnd = Math.max(jp.end, jp.start + 0.3);
    while (jStart < trCues.length) {
      const te = trCues[jStart].end * scaleFactor + offsetSec;
      if (te >= jpStart - 0.35) break;
      jStart += 1;
    }
    let found = false;
    for (let j = jStart; j < trCues.length; j += 1) {
      const ts = trCues[j].start * scaleFactor + offsetSec;
      const te = Math.max(trCues[j].end, trCues[j].start + 0.3) * scaleFactor + offsetSec;
      if (ts > jpEnd + 0.35) break;
      const ov = Math.min(jpEnd, te) - Math.max(jpStart, ts);
      const midDist = Math.abs((jpStart + jpEnd) / 2 - (ts + te) / 2);
      if (ov > 0.08 || midDist <= 0.65) {
        found = true;
        break;
      }
    }
    if (found) matched += 1;
  }
  return matched;
}

function scoreTranslationAlignment<T extends { start: number; end: number }>(
  jpCues: ParsedSubtitleCue[],
  trCues: T[],
  offsetSec: number,
  scaleFactor = 1.0
): number {
  let score = 0;
  let jStart = 0;
  for (let i = 0; i < jpCues.length; i += 1) {
    const jp = jpCues[i];
    const jpStart = jp.start;
    const jpEnd = Math.max(jp.end, jp.start + 0.3);
    const jpMid = (jpStart + jpEnd) / 2;
    while (jStart < trCues.length) {
      const te = trCues[jStart].end * scaleFactor + offsetSec;
      if (te >= jpStart - 0.4) break;
      jStart += 1;
    }
    let bestForJp = 0;
    for (let j = jStart; j < trCues.length; j += 1) {
      const ts = trCues[j].start * scaleFactor + offsetSec;
      const te = Math.max(trCues[j].end, trCues[j].start + 0.3) * scaleFactor + offsetSec;
      if (ts > jpEnd + 0.4) break;
      const ov = Math.max(0, Math.min(jpEnd, te) - Math.max(jpStart, ts));
      const onsetBonus = Math.max(0, 1 - Math.abs(jpStart - ts) / 0.8);
      const midBonus = Math.max(0, 1 - Math.abs(jpMid - (ts + te) / 2) / 1.0);
      const cand = ov * 0.8 + onsetBonus * 0.9 + midBonus * 0.5;
      if (cand > bestForJp) bestForJp = cand;
    }
    score += bestForJp;
  }
  return score;
}

export function autoAlignTranslationCues<T extends { start: number; end: number }>(
  jpCues: ParsedSubtitleCue[],
  trCues: T[]
): TranslationAlignResult<T> {
  if (!jpCues.length || !trCues.length) {
    return {
      shiftedCues: trCues,
      offsetMs: 0,
      scaleFactor: 1,
      matchedCount: 0,
      usedFallbackProportional: false,
    };
  }

  const baseMatched = countCueOverlap(jpCues, trCues, 0, 1.0);
  if (baseMatched >= Math.ceil(jpCues.length * 0.82)) {
    return {
      shiftedCues: trCues,
      offsetMs: 0,
      scaleFactor: 1,
      matchedCount: baseMatched,
      usedFallbackProportional: false,
    };
  }

  // Coarse search over +/- 90s at 0.5s step
  const coarseStep = 0.5;
  const maxOff = 90;
  const coarse: Array<{ off: number; score: number }> = [];
  for (let off = -maxOff; off <= maxOff + 1e-6; off += coarseStep) {
    const rounded = Math.round(off * 100) / 100;
    coarse.push({
      off: rounded,
      score: scoreTranslationAlignment(jpCues, trCues, rounded, 1.0),
    });
  }

  coarse.sort((a, b) => b.score - a.score);
  const topPeaks: number[] = [];
  for (const p of coarse) {
    if (topPeaks.every((prev) => Math.abs(prev - p.off) >= 1.5)) {
      topPeaks.push(p.off);
      if (topPeaks.length >= 6) break;
    }
  }

  let bestOff = 0;
  let bestScale = 1.0;
  let bestScore = scoreTranslationAlignment(jpCues, trCues, 0, 1.0);

  for (const peak of topPeaks) {
    for (let off = peak - 0.8; off <= peak + 0.8 + 1e-6; off += 0.1) {
      const r = Math.round(off * 100) / 100;
      const s = scoreTranslationAlignment(jpCues, trCues, r, 1.0);
      if (s > bestScore) {
        bestScore = s;
        bestOff = r;
      }
    }
  }

  // Optional FPS drift check if enough cues
  if (jpCues.length >= 20 && trCues.length >= 20) {
    const baseBest = bestScore;
    for (const scale of DRIFT_SCALES) {
      if (scale === 1.0) continue;
      for (let off = bestOff - 12; off <= bestOff + 12 + 1e-6; off += 0.5) {
        const r = Math.round(off * 100) / 100;
        const s = scoreTranslationAlignment(jpCues, trCues, r, scale);
        if (s > bestScore * 1.12 && s > baseBest * 1.12) {
          bestScore = s;
          bestOff = r;
          bestScale = scale;
        }
      }
    }
  }

  const shifted = trCues.map((c) => ({
    ...c,
    start: Math.max(0, c.start * bestScale + bestOff),
    end: Math.max(0.05, c.end * bestScale + bestOff),
  }));
  const matchedCount = countCueOverlap(jpCues, shifted, 0, 1.0);

  // If timestamps are completely unrelated (e.g., <35% overlap), map proportionally by cue index
  if (
    matchedCount < Math.ceil(jpCues.length * 0.35) &&
    Math.abs(jpCues.length - trCues.length) <= Math.max(4, Math.floor(jpCues.length * 0.25))
  ) {
    const proportional = jpCues.map((jp, idx) => {
      const trIdx = Math.min(
        trCues.length - 1,
        Math.round((idx / Math.max(1, jpCues.length - 1)) * (trCues.length - 1))
      );
      return {
        ...trCues[trIdx],
        start: jp.start,
        end: jp.end,
      };
    });
    return {
      shiftedCues: proportional,
      offsetMs: 0,
      scaleFactor: 1,
      matchedCount: jpCues.length,
      usedFallbackProportional: true,
    };
  }

  return {
    shiftedCues: matchedCount > baseMatched ? shifted : trCues,
    offsetMs: matchedCount > baseMatched ? Math.round(bestOff * 1000) : 0,
    scaleFactor: matchedCount > baseMatched ? bestScale : 1,
    matchedCount: Math.max(matchedCount, baseMatched),
    usedFallbackProportional: false,
  };
}
