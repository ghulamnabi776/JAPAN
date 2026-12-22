import type { ParsedSubtitleCue } from "./subtitleParser";

export interface AutoSyncResult {
  ok: boolean;
  offsetMs: number;
  scaleFactor: number;
  confidence: number;
  alreadySynced: boolean;
  reason?: string;
}

export interface SpeechVadEnvelope {
  frameSec: number;
  durationSec: number;
  vadNorm: Float32Array;
  vadOnset: Float32Array;
  vadWordSmooth?: Float32Array;
}

interface CachedVad extends SpeechVadEnvelope {
  vadWordSmooth: Float32Array;
  vadCentered: Float32Array;
  vadPrefix: Float64Array;
  vadOnsetCoarse: Float32Array;
  vadOffset: Float32Array;
  vadOffsetCoarse: Float32Array;
}

const FRAME_SEC = 0.02; // 20ms high-precision resolution (50 frames/sec)
const MAX_BLOB_BYTES = 180 * 1024 * 1024; // 180 MB manual auto-sync cap
export const MAX_AUTO_WARM_BYTES = 20 * 1024 * 1024; // 20 MB safe auto pre-warm cap (prevents mobile RAM spikes)
const SEARCH_WINDOW_SEC = 90; // search +/- 90 seconds
const COARSE_STEP_FRAMES = Math.round(0.14 / FRAME_SEC); // 140ms coarse step (matches dilated coarse halo)
const MID_STEP_FRAMES = Math.round(0.06 / FRAME_SEC); // 60ms mid-refine step
const MID_RADIUS_FRAMES = Math.round(0.36 / FRAME_SEC); // +/- 360ms mid search
const FINE_RADIUS_FRAMES = Math.round(0.14 / FRAME_SEC); // +/- 140ms 20ms fine search
const DRIFT_SCALES = [0.95904096, 0.96, 1.0, 1.04166667, 1.04270833] as const;

const vadCache = new WeakMap<Blob, CachedVad>();
const vadInFlight = new WeakMap<Blob, Promise<CachedVad>>();

let lastClipAudioCache: { blob: Blob; buffer: AudioBuffer } | null = null;

function percentile(sorted: Float32Array, p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.max(
    0,
    Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))
  );
  return sorted[idx];
}

function dilateEnvelope(src: Float32Array, radiusFrames: number, minDecay = 0.25): Float32Array {
  const n = src.length;
  const out = new Float32Array(n);
  for (let f = 0; f < n; f += 1) {
    let m = src[f];
    const lo = Math.max(0, f - radiusFrames);
    const hi = Math.min(n - 1, f + radiusFrames);
    for (let k = lo; k <= hi; k += 1) {
      if (k === f) continue;
      const dist = Math.abs(k - f) / radiusFrames;
      const w = 1 - dist * (1 - minDecay);
      const val = src[k] * w;
      if (val > m) m = val;
    }
    out[f] = m;
  }
  return out;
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

  // Lightweight 1-pole speech-band filter (~280 Hz HPF + ~3400 Hz LPF),
  // consonant presence filter (~1800 Hz HPF) for crisp Japanese plosive/fricative onsets,
  // plus ~220 Hz bass-only LPF to suppress music booms & rumble.
  const dt = 1 / sampleRate;
  const rcHp = 1 / (2 * Math.PI * 280);
  const alphaHp = rcHp / (rcHp + dt);
  const rcLp = 1 / (2 * Math.PI * 3400);
  const alphaLp = dt / (rcLp + dt);
  const rcCons = 1 / (2 * Math.PI * 1800);
  const alphaCons = rcCons / (rcCons + dt);
  const rcBass = 1 / (2 * Math.PI * 220);
  const alphaBass = dt / (rcBass + dt);

  let prevX = 0;
  let hpY = 0;
  let lpY = 0;
  let consY = 0;
  let bassY = 0;

  const speechEnergy = new Float32Array(numFrames);
  const consEnergy = new Float32Array(numFrames);
  const bassEnergy = new Float32Array(numFrames);

  for (let f = 0; f < numFrames; f += 1) {
    const start = f * samplesPerFrame;
    const end = Math.min(totalSamples, start + samplesPerFrame);
    let sumSpeechSq = 0;
    let sumConsSq = 0;
    let sumBassSq = 0;
    const count = Math.max(1, end - start);

    for (let i = start; i < end; i += 1) {
      let x = 0;
      for (let c = 0; c < numChannels; c += 1) {
        x += channels[c][i];
      }
      x /= numChannels;

      const dx = x - prevX;
      hpY = alphaHp * (hpY + dx);
      prevX = x;
      lpY += alphaLp * (hpY - lpY);
      consY = alphaCons * (consY + dx);
      bassY += alphaBass * (x - bassY);

      sumSpeechSq += lpY * lpY;
      sumConsSq += consY * consY;
      sumBassSq += bassY * bassY;
    }

    speechEnergy[f] = Math.log(Math.sqrt(sumSpeechSq / count) + 1e-6);
    consEnergy[f] = Math.log(Math.sqrt(sumConsSq / count) + 1e-6);
    bassEnergy[f] = Math.sqrt(sumBassSq / count);
  }

  // Adaptive speech floor & ceiling from energy distribution
  const sorted = Float32Array.from(speechEnergy).sort();
  const floor = percentile(sorted, 0.2);
  const ceil = percentile(sorted, 0.88);
  const span = Math.max(0.35, ceil - floor);

  const sortedCons = Float32Array.from(consEnergy).sort();
  const consFloor = percentile(sortedCons, 0.25);
  const consCeil = percentile(sortedCons, 0.9);
  const consSpan = Math.max(0.35, consCeil - consFloor);

  const rawVad = new Float32Array(numFrames);
  const rawCons = new Float32Array(numFrames);
  for (let f = 0; f < numFrames; f += 1) {
    const norm = (speechEnergy[f] - floor) / span;
    const cNorm = Math.max(0, Math.min(1, (consEnergy[f] - consFloor) / consSpan));
    let prob = Math.max(0, Math.min(1, norm * 0.84 + cNorm * 0.16));
    // Softly downweight frames dominated by sub-220Hz rumble/bass music
    const sRms = Math.exp(speechEnergy[f]);
    const bRms = bassEnergy[f];
    if (bRms > 0.01 && sRms / (bRms + 1e-5) < 0.35) {
      prob *= 0.4;
    }
    rawVad[f] = prob;
    rawCons[f] = cNorm;
  }

  // Light temporal smoothing [0.2, 0.6, 0.2] preserves crisp 20ms syllable edges for sync
  const vadNorm = new Float32Array(numFrames);
  for (let f = 0; f < numFrames; f += 1) {
    const a = f > 0 ? rawVad[f - 1] : rawVad[f];
    const b = rawVad[f];
    const c = f + 1 < numFrames ? rawVad[f + 1] : rawVad[f];
    vadNorm[f] = a * 0.2 + b * 0.6 + c * 0.2;
  }

  // Dedicated 5-tap (~100ms) smoothed envelope for word alignment so Japanese plosives don't cause false dips
  const vadWordSmooth = new Float32Array(numFrames);
  for (let f = 0; f < numFrames; f += 1) {
    const p2 = f > 1 ? vadNorm[f - 2] : vadNorm[0];
    const p1 = f > 0 ? vadNorm[f - 1] : vadNorm[0];
    const p0 = vadNorm[f];
    const n1 = f + 1 < numFrames ? vadNorm[f + 1] : vadNorm[numFrames - 1];
    const n2 = f + 2 < numFrames ? vadNorm[f + 2] : vadNorm[numFrames - 1];
    vadWordSmooth[f] = p2 * 0.1 + p1 * 0.2 + p0 * 0.4 + n1 * 0.2 + n2 * 0.1;
  }

  // Rising-edge speech onset detector + falling-edge speech offset detector
  const rawOnset = new Float32Array(numFrames);
  const rawOffset = new Float32Array(numFrames);
  for (let f = 3; f < numFrames; f += 1) {
    const before = (vadNorm[f - 3] + vadNorm[f - 2] + vadNorm[f - 1]) / 3;
    const afterEnd = Math.min(numFrames - 1, f + 2);
    let afterSum = 0;
    let afterCnt = 0;
    for (let k = f; k <= afterEnd; k += 1) {
      afterSum += vadNorm[k];
      afterCnt += 1;
    }
    const after = afterSum / Math.max(1, afterCnt);
    const riseVad = after - before;
    const riseCons = rawCons[f] - rawCons[f - 2];
    if (riseVad > 0.04 || riseCons > 0.12) {
      const combined = (riseVad > 0 ? riseVad * 2.5 : 0) + (riseCons > 0 ? riseCons * 0.45 : 0);
      rawOnset[f] = Math.min(1, combined);
    }
    const fallVad = before - after;
    if (fallVad > 0.04) {
      rawOffset[f] = Math.min(1, fallVad * 2.4);
    }
  }

  // Fine halo (+/-40ms) for 20ms peak locking + wide halo (+/-160ms) so 140ms coarse search never misses an onset
  const vadOnset = dilateEnvelope(rawOnset, 2, 0.52);
  const vadOnsetCoarse = dilateEnvelope(rawOnset, 8, 0.22);
  const vadOffset = dilateEnvelope(rawOffset, 2, 0.52);
  const vadOffsetCoarse = dilateEnvelope(rawOffset, 8, 0.22);

  // Zero-mean center VAD so silent segments don't bias correlation
  let sum = 0;
  for (let f = 0; f < numFrames; f += 1) {
    sum += vadNorm[f];
  }
  const mean = sum / numFrames;
  const vadCentered = new Float32Array(numFrames);
  const vadPrefix = new Float64Array(numFrames + 1);
  for (let f = 0; f < numFrames; f += 1) {
    const v = vadNorm[f] - mean;
    vadCentered[f] = v;
    vadPrefix[f + 1] = vadPrefix[f] + v;
  }

  return {
    frameSec: FRAME_SEC,
    durationSec: audioBuffer.duration,
    vadNorm,
    vadWordSmooth,
    vadCentered,
    vadPrefix,
    vadOnset,
    vadOnsetCoarse,
    vadOffset,
    vadOffsetCoarse,
  };
}

async function getOrComputeVad(blob: Blob): Promise<CachedVad> {
  const existing = vadCache.get(blob);
  if (existing) return existing;
  const pending = vadInFlight.get(blob);
  if (pending) return pending;

  const task = (async () => {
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
      // 16kHz is universally supported across mobile WebViews, Chrome, Safari & Firefox
      audioCtx = new AudioCtx({ sampleRate: 16000 });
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
  })();

  vadInFlight.set(blob, task);
  try {
    return await task;
  } finally {
    vadInFlight.delete(blob);
  }
}

export function getCachedSpeechVad(blob: Blob | null): SpeechVadEnvelope | null {
  if (!blob) return null;
  const vad = vadCache.get(blob);
  if (!vad) return null;
  return {
    frameSec: vad.frameSec,
    durationSec: vad.durationSec,
    vadNorm: vad.vadNorm,
    vadWordSmooth: vad.vadWordSmooth,
    vadOnset: vad.vadOnset,
  };
}

export async function prepareSpeechVad(blob: Blob): Promise<SpeechVadEnvelope | null> {
  const cached = getCachedSpeechVad(blob);
  if (cached) return cached;
  if (!blob || blob.size > MAX_AUTO_WARM_BYTES) return null;
  try {
    const vad = await getOrComputeVad(blob);
    return {
      frameSec: vad.frameSec,
      durationSec: vad.durationSec,
      vadNorm: vad.vadNorm,
      vadWordSmooth: vad.vadWordSmooth,
      vadOnset: vad.vadOnset,
    };
  } catch {
    return null;
  }
}

/**
 * Audio-driven forced word alignment inside a single subtitle cue.
 * Uses the smoothed speech energy envelope (~100ms) so Japanese consonants never cause false dips,
 * trims genuine leading/trailing silence safely (bounded <= 28% per side), maps mora+pause targets
 * across cumulative acoustic energy, and snaps internal word boundaries to nearby pauses (+/-70ms).
 */
export function alignWordTimingsToSpeechEnvelope(
  vad: SpeechVadEnvelope | null,
  cueStartSec: number,
  cueEndSec: number,
  wordSpeechWeights: number[],
  pauseAfterWeights: number[]
): Array<{ startSec: number; endSec: number }> {
  const count = wordSpeechWeights.length;
  if (count === 0) return [];
  const safeStart = Math.max(0, Number.isFinite(cueStartSec) ? cueStartSec : 0);
  const safeEnd = Math.max(safeStart + 0.12, Number.isFinite(cueEndSec) ? cueEndSec : safeStart + 1);
  const cueDur = safeEnd - safeStart;

  let totalWeight = 0;
  for (let i = 0; i < count; i += 1) {
    const sw = Number.isFinite(wordSpeechWeights[i]) ? Math.max(0.05, wordSpeechWeights[i]) : 1;
    const pw = Number.isFinite(pauseAfterWeights[i]) ? Math.max(0, pauseAfterWeights[i]) : 0;
    totalWeight += sw + pw;
  }
  if (totalWeight <= 0) totalWeight = count;

  const linearFallback = (): Array<{ startSec: number; endSec: number }> => {
    const out: Array<{ startSec: number; endSec: number }> = [];
    let cursor = 0;
    for (let i = 0; i < count; i += 1) {
      const sw = Number.isFinite(wordSpeechWeights[i]) ? Math.max(0.05, wordSpeechWeights[i]) : 1;
      const pw = Number.isFinite(pauseAfterWeights[i]) ? Math.max(0, pauseAfterWeights[i]) : 0;
      const s = safeStart + (cursor / totalWeight) * cueDur;
      const e = safeStart + ((cursor + sw) / totalWeight) * cueDur;
      out.push({ startSec: s, endSec: Math.max(s + 0.03, e) });
      cursor += sw + pw;
    }
    return out;
  };

  const env = vad?.vadWordSmooth && vad.vadWordSmooth.length ? vad.vadWordSmooth : vad?.vadNorm;
  if (!vad || !env || !env.length || cueDur < 0.25) {
    return linearFallback();
  }

  const n = env.length;
  const invF = 1 / vad.frameSec;
  const cueStartF = Math.max(0, Math.min(n - 1, Math.floor(safeStart * invF)));
  const cueEndF = Math.max(cueStartF, Math.min(n - 1, Math.ceil(safeEnd * invF)));
  if (cueEndF - cueStartF < 6) {
    return linearFallback();
  }

  // Local cue energy stats so quiet dialogue aligns cleanly while music/silence falls back
  let maxE = 0;
  let sumE = 0;
  const cueLenF = cueEndF - cueStartF + 1;
  for (let f = cueStartF; f <= cueEndF; f += 1) {
    const v = env[f];
    sumE += v;
    if (v > maxE) maxE = v;
  }
  const meanE = sumE / cueLenF;
  if (maxE < 0.2 || meanE < 0.06) {
    return linearFallback();
  }

  // Step 1: Trim genuine dead silence at cue edges (strictly capped to <= 28% or 0.65s per side)
  const maxTrimFrames = Math.min(Math.round(0.65 * invF), Math.floor(cueLenF * 0.28));
  const trimThresh = Math.max(0.11, Math.min(0.26, maxE * 0.25));
  let sF = cueStartF;
  const sLimit = Math.min(cueEndF - 4, cueStartF + maxTrimFrames);
  while (sF < sLimit && env[sF] < trimThresh && vad.vadOnset[sF] < 0.35) {
    sF += 1;
  }
  sF = Math.max(cueStartF, sF - 1);

  let eF = cueEndF;
  const eLimit = Math.max(sF + 4, cueEndF - maxTrimFrames);
  while (eF > eLimit && env[eF] < trimThresh * 0.85) {
    eF -= 1;
  }
  eF = Math.min(cueEndF, eF + 1);

  const activeLen = eF - sF + 1;
  if (activeLen < 4) return linearFallback();

  // Step 2: Cumulative acoustic energy map (gentle floor keeps sweep responsive during soft syllables)
  const cum = new Float64Array(activeLen + 1);
  for (let i = 0; i < activeLen; i += 1) {
    const v = env[sF + i];
    const weighted = v * v * 0.55 + v * 0.45 + 0.09;
    cum[i + 1] = cum[i] + weighted;
  }
  const totalEnergy = cum[activeLen];
  if (totalEnergy <= 0) return linearFallback();

  const mapEnergyFracToFrame = (frac: number): number => {
    const target = Math.max(0, Math.min(1, frac)) * totalEnergy;
    let lo = 0;
    let hi = activeLen;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    return sF + Math.max(0, Math.min(activeLen - 1, lo));
  };

  // Step 3: Map each word's speech span and snap internal boundaries to closest local pause (+/-70ms)
  const out: Array<{ startSec: number; endSec: number }> = [];
  let cursor = 0;
  const minWordFrames = Math.max(2, Math.round(0.055 * invF)); // >= 55ms per word
  const snapRadius = Math.max(1, Math.round(0.07 * invF)); // +/- 70ms gentle pause snap
  let prevEndF = sF;

  for (let i = 0; i < count; i += 1) {
    const wSpeech = Number.isFinite(wordSpeechWeights[i]) ? Math.max(0.05, wordSpeechWeights[i]) : 1;
    const wPause = Number.isFinite(pauseAfterWeights[i]) ? Math.max(0, pauseAfterWeights[i]) : 0;
    const startFrac = cursor / totalWeight;
    const endFrac = (cursor + wSpeech) / totalWeight;

    let wsF = i === 0 ? sF : mapEnergyFracToFrame(startFrac);
    let weF = i === count - 1 ? eF : mapEnergyFracToFrame(endFrac);

    if (i > 0) {
      const lo = Math.max(prevEndF, wsF - snapRadius);
      const hi = Math.min(eF - minWordFrames, wsF + snapRadius);
      if (hi > lo) {
        let bestF = wsF;
        let bestCost = Infinity;
        for (let f = lo; f <= hi; f += 1) {
          const distPenalty = (Math.abs(f - wsF) / snapRadius) * 0.36;
          const cost = env[f] + distPenalty;
          if (cost < bestCost) {
            bestCost = cost;
            bestF = f;
          }
        }
        wsF = bestF;
        if (out.length > 0 && wPause === 0 && (pauseAfterWeights[i - 1] || 0) === 0 && wsF > prevEndF) {
          out[out.length - 1].endSec = wsF * vad.frameSec;
        }
      }
    }

    if (wsF < prevEndF) wsF = prevEndF;
    if (weF <= wsF + minWordFrames) weF = Math.min(eF, wsF + minWordFrames);
    if (weF <= wsF) weF = wsF + 1;

    out.push({
      startSec: wsF * vad.frameSec,
      endSec: weF * vad.frameSec,
    });
    prevEndF = weF;
    cursor += wSpeech + wPause;
  }

  return out;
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
  scaleFactor = 1.0,
  coarse = false
): number {
  const n = vad.vadCentered.length;
  const prefix = vad.vadPrefix;
  const onset = coarse ? vad.vadOnsetCoarse : vad.vadOnset;
  const offset = coarse ? vad.vadOffsetCoarse : vad.vadOffset;
  let overlapSum = 0;
  let totalFrames = 0;
  let totalCueFrames = 0;
  let preGapSum = 0;
  let preGapFrames = 0;
  let onsetSum = 0;
  let offsetSum = 0;
  const invFrame = 1 / vad.frameSec;
  const cueCount = cueRanges.length;

  for (let i = 0; i < cueCount; i += 1) {
    const c = cueRanges[i];
    const sF =
      scaleFactor === 1.0
        ? c.startF + lagFrames
        : Math.round(c.startSec * scaleFactor * invFrame) + lagFrames;
    const eF =
      scaleFactor === 1.0
        ? c.endF + lagFrames
        : Math.round(c.endSec * scaleFactor * invFrame) + lagFrames;

    totalCueFrames += Math.max(1, eF - sF);
    if (eF <= 0 || sF >= n) continue;
    const cs = sF < 0 ? 0 : sF;
    const ce = eF > n ? n : eF;
    if (ce > cs) {
      overlapSum += prefix[ce] - prefix[cs];
      totalFrames += ce - cs;
    }
    // Check brief silence contrast immediately before cue start (penalizes landing inside continuous speech)
    if (sF >= 5 && sF < n) {
      preGapSum += prefix[sF - 1] - prefix[sF - 5];
      preGapFrames += 4;
    }
    if (sF >= 0 && sF < n) {
      onsetSum += onset[sF];
      offsetSum += eF >= 0 && eF < n ? offset[eF] : 0;
    }
  }

  // Reject degenerate shifts that push more than 55% of subtitles outside the video
  if (totalFrames < 12 || totalCueFrames <= 0) return -1;
  const coverage = totalFrames / totalCueFrames;
  if (coverage < 0.45) return -1;

  // Normalize by total cue count/frames (zero free bonus for throwing cues out of bounds!)
  const normOverlap = overlapSum / totalFrames;
  const normPreGap = preGapFrames > 0 ? preGapSum / preGapFrames : 0;
  const normOnset = cueCount > 0 ? onsetSum / cueCount : 0;
  const normOffset = cueCount > 0 ? offsetSum / cueCount : 0;
  const rawScore =
    normOverlap * 0.48 - normPreGap * 0.14 + normOnset * 0.24 + normOffset * 0.14;

  // Strong coverage weighting ensures aligning ALL lines beats shifted periodic matches
  return rawScore > 0 ? rawScore * coverage * coverage : rawScore;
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
    const clampedEnd = Math.min(c.end, c.start + 12);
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

  // Bound search window sensibly for shorter videos so irrelevant out-of-bounds lags don't distort stats
  const searchWindowSec = Math.min(
    SEARCH_WINDOW_SEC,
    Math.max(15, vad.durationSec * 0.65)
  );
  const maxLagFrames = Math.round(searchWindowSec * invFrame);
  const coarseScores: Array<{ lag: number; score: number }> = [];
  let sumScores = 0;
  let sumSqScores = 0;

  for (let lag = -maxLagFrames; lag <= maxLagFrames; lag += COARSE_STEP_FRAMES) {
    const s = scoreLag(cueRanges, vad, lag, 1.0, true);
    if (s <= -0.99) continue;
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

  // Pick top 12 well-separated candidate peaks (>= 0.8s apart)
  const sortedPeaks = [...coarseScores].sort((a, b) => b.score - a.score);
  const candidatePeaks: Array<{ lag: number; score: number }> = [];
  const minSeparationFrames = Math.round(0.8 * invFrame);
  for (const p of sortedPeaks) {
    if (
      candidatePeaks.every((c) => Math.abs(c.lag - p.lag) >= minSeparationFrames)
    ) {
      candidatePeaks.push(p);
      if (candidatePeaks.length >= 12) break;
    }
  }

  // Stage 2: Mid refine at 60ms step around each candidate peak (+/- 360ms) using sharp onset+offset
  let bestLag = 0;
  let bestScore = -Infinity;
  const refinedPeaks: number[] = [];
  for (const peak of candidatePeaks) {
    const lo = Math.max(-maxLagFrames, peak.lag - MID_RADIUS_FRAMES);
    const hi = Math.min(maxLagFrames, peak.lag + MID_RADIUS_FRAMES);
    let pBestLag = peak.lag;
    let pBestScore = -Infinity;
    for (let lag = lo; lag <= hi; lag += MID_STEP_FRAMES) {
      const s = scoreLag(cueRanges, vad, lag, 1.0, false);
      if (s > pBestScore) {
        pBestScore = s;
        pBestLag = lag;
      }
    }
    refinedPeaks.push(pBestLag);
    if (pBestScore > bestScore) {
      bestScore = pBestScore;
      bestLag = pBestLag;
    }
  }

  // Stage 3: Full 20ms precision fine search (+/- 140ms) around top mid peaks
  for (const peakLag of refinedPeaks.slice(0, 6)) {
    const lo = Math.max(-maxLagFrames, peakLag - FINE_RADIUS_FRAMES);
    const hi = Math.min(maxLagFrames, peakLag + FINE_RADIUS_FRAMES);
    for (let lag = lo; lag <= hi; lag += 1) {
      const s = scoreLag(cueRanges, vad, lag, 1.0, false);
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
      const driftRange = Math.round(15 * invFrame);
      let scalePeakLag = bestLag;
      let scalePeakScore = -Infinity;
      for (
        let lag = bestLag - driftRange;
        lag <= bestLag + driftRange;
        lag += COARSE_STEP_FRAMES
      ) {
        const s = scoreLag(cueRanges, vad, lag, scale, true);
        if (s > scalePeakScore) {
          scalePeakScore = s;
          scalePeakLag = lag;
        }
      }
      for (
        let lag = scalePeakLag - MID_RADIUS_FRAMES;
        lag <= scalePeakLag + MID_RADIUS_FRAMES;
        lag += MID_STEP_FRAMES
      ) {
        const s = scoreLag(cueRanges, vad, lag, scale, false);
        if (s > scalePeakScore) {
          scalePeakScore = s;
          scalePeakLag = lag;
        }
      }
      for (
        let lag = scalePeakLag - FINE_RADIUS_FRAMES;
        lag <= scalePeakLag + FINE_RADIUS_FRAMES;
        lag += 1
      ) {
        const s = scoreLag(cueRanges, vad, lag, scale, false);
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

  // Quadratic parabolic sub-frame interpolation around winning 20ms peak (~±5–10ms accuracy)
  let refinedLag = bestLag;
  if (bestLag > -maxLagFrames && bestLag < maxLagFrames) {
    const sL = scoreLag(cueRanges, vad, bestLag - 1, bestScale, false);
    const sC = bestScore;
    const sR = scoreLag(cueRanges, vad, bestLag + 1, bestScale, false);
    const denom = sL - 2 * sC + sR;
    if (Number.isFinite(denom) && Math.abs(denom) > 1e-6) {
      const frac = (0.5 * (sL - sR)) / denom;
      if (Number.isFinite(frac) && Math.abs(frac) <= 0.75) {
        refinedLag = bestLag + frac;
      }
    }
  }

  const rawOffsetMs = Math.round(refinedLag * vad.frameSec * 1000);
  const clampedOffsetMs = Math.max(-90000, Math.min(90000, rawOffsetMs));
  const alreadySynced = bestScale === 1.0 && Math.abs(clampedOffsetMs) <= 45;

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
