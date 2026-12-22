import { JP_CHAR_RE, type ParsedSubtitleCue } from "./subtitleParser";

const END_PUNCT_RE = /[。！？…!?]$/;
const CLOSING_QUOTE_END_RE = /[。！？…!?][」』）\]]$/;
const COMMA_OR_CONT_END_RE = /[、,，・〜~\-—–]$/;
const BRACKETED_SOUND_CUE_RE =
  /^[\s]*[\[\(（【<♪♫].*[\]\)）】>♪♫][\s]*$/;
const SPEAKER_START_RE = /^(?:[-–—]|>>|＞)\s*/;

// Clearly unfinished sentence endings (dangling particles / connectors / te-form)
const STRONG_DANGLING_END_RE =
  /(?:て|で|に|を|が|は|の|と|も|へ|や|し|ば|たら|だら|なら|から|けど|けれど|けれども|ので|のに|ながら|って|という|とか|ように|ために|じゃ|では|には|とは|にも|でも|まで|より|ほど|だけ|しか|さえ|こそ|つつ|たり|だり|っ|ー)$/;

// Strong complete Japanese sentence endings (even when YouTube omits 。)
const STRONG_COMPLETE_END_RE =
  /(?:ませんでした|ました|ません|ましょう|ます|でした|でしょう|だろう|ください|下さい|ですか|ますか|でしたか|ましたか|よね|ですね|ですよ|だよ|だね|だよね|じゃねえ|ってば)$/;

// Softer endings that are complete ONLY when followed by a pause and a non-continuation
const SOFT_COMPLETE_END_RE =
  /(?:だった|かった|なかった|ない|たい|かな|か|よ|ね|ぞ|ぜ|た|だ|る)$/;

// Starts of lines that clearly continue the previous clause
const CONTINUATION_START_RE =
  /^(?:から|けど|けれど|けれども|のに|ので|そして|それで|それに|でも|また|または|ながら|って|という|とか|ように|ために|ため|こと|もの|ところ|とき|時|はず|わけ|つもり|みたい|らしい|そう|かも|かな|て|で|じゃ|なら|ば|たら|だら|たり|だり|が|を|に|へ|の|は|も|と|や|し|まで|より|ほど|だけ|しか|です|でした|ます|ました|ません|ませんでした|ましょう|ください|下さい|ない|なかった|ん|いる|いた|います|いました|ある|あった|あります|ありました|なる|なった|なります|なりました|する|した|します|しました|しまう|しまった|ちゃう|ちゃった|くる|きた|いく|いった|みる|みた|おく|おいた|くれる|くれた|もらう|もらった|あげる|あげた|思う|思った|思います|言う|言った|言います)/;

// Non-JP (English) continuation hints
const EN_CONTINUATION_START_RE =
  /^(?:and|but|or|so|because|that|which|who|where|when|while|if|then|to|of|in|on|at|for|with|from|by|as|into|about|like|than|is|are|was|were|be|been|have|has|had|will|would|could|should|can|do|does|did|not)\b/i;

const EN_DANGLING_END_RE =
  /\b(?:the|a|an|to|of|in|on|at|for|with|from|by|and|but|or|so|because|that|which|who|if|when|while|very|really|just|my|your|his|her|our|their|is|are|was|were|be|have|has|had|will|would|could|should|can|this|these|those|it's|don't|didn't|won't|can't)$/i;

const MAX_GAP_SEC = 1.35;
const MAX_DURATION_SEC = 11.5;
const MAX_JP_CHARS = 58;
const MAX_JP_CHARS_TO_FINISH = 70;
const MAX_NON_JP_CHARS = 120;
const MAX_MERGE_COUNT = 4;

function isBracketedSoundCue(text: string): boolean {
  const t = text.trim();
  return t.length <= 28 && BRACKETED_SOUND_CUE_RE.test(t);
}

function isSentenceEnd(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  return END_PUNCT_RE.test(t) || CLOSING_QUOTE_END_RE.test(t);
}

function joinCueText(prev: string, next: string): string {
  const a = prev.trim();
  const b = next.trim();
  if (!a) return b;
  if (!b) return a;

  // Strip exact rolling overlap common in YouTube auto-captions (e.g. "今日はいい" + "いい天気")
  const maxOverlap = Math.min(a.length, b.length, 18);
  let overlapLen = 0;
  for (let len = maxOverlap; len >= 3; len -= 1) {
    if (a.endsWith(b.slice(0, len))) {
      overlapLen = len;
      break;
    }
  }
  const trimmedNext = overlapLen > 0 ? b.slice(overlapLen).trim() : b;
  if (!trimmedNext) return a;

  const lastChar = a[a.length - 1];
  const firstChar = trimmedNext[0];
  const needsSpace =
    !JP_CHAR_RE.test(lastChar) &&
    !JP_CHAR_RE.test(firstChar) &&
    !/[、。！？「『（【・]$/.test(lastChar) &&
    !/^[、。！？）」』】,.!?;:]/.test(firstChar);

  return needsSpace ? `${a} ${trimmedNext}` : `${a}${trimmedNext}`;
}

function appendUniqueTextParts(parts: Array<string | undefined>): string | undefined {
  const out: string[] = [];
  for (const raw of parts) {
    const clean = String(raw || "")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) continue;
    const prev = out[out.length - 1];
    if (prev) {
      if (prev === clean) continue;
      // Avoid duplicating if the previous segment already contains the exact line or vice versa
      if (prev.endsWith(clean) && clean.length >= 4) continue;
      if (clean.startsWith(prev) && prev.length >= 4) {
        out[out.length - 1] = clean;
        continue;
      }
      // Strip trailing "..." when continuing mid-sentence
      if (/(\.{3}|…)$/.test(prev) && !/^[A-Z]/.test(clean)) {
        out[out.length - 1] = prev.replace(/(\.{3}|…)$/, "").trim();
      }
    }
    out.push(clean);
  }
  return out.length ? out.join(" ").trim() : undefined;
}

function shouldMergeIntoSentence(
  groupText: string,
  groupStart: number,
  groupEnd: number,
  groupCount: number,
  nextCue: ParsedSubtitleCue
): boolean {
  const cur = groupText.trim();
  const next = nextCue.text.trim();
  if (!cur || !next) return false;

  // Respect max merged fragment count
  if (groupCount >= MAX_MERGE_COUNT) return false;

  // Never merge across long silences or scene changes
  const gap = nextCue.start - groupEnd;
  if (gap > MAX_GAP_SEC) return false;

  // Never merge bracketed sound/music cues or speaker changes
  if (isBracketedSoundCue(cur) || isBracketedSoundCue(next)) return false;
  if (SPEAKER_START_RE.test(next)) return false;

  // Never merge if the current group already ends with clear sentence punctuation
  if (isSentenceEnd(cur)) return false;

  // Check duration budget
  const mergedDuration = Math.max(nextCue.end, groupEnd) - groupStart;
  if (mergedDuration > MAX_DURATION_SEC) return false;

  const isJp = JP_CHAR_RE.test(cur) || JP_CHAR_RE.test(next);
  const nextHasEnd = isSentenceEnd(next);
  const combinedLen = cur.length + next.length;

  // Length budget (allow slight extra room ONLY when finishing the sentence)
  if (isJp) {
    const cap = nextHasEnd ? MAX_JP_CHARS_TO_FINISH : MAX_JP_CHARS;
    if (combinedLen > cap) return false;
  } else {
    if (combinedLen > MAX_NON_JP_CHARS) return false;
  }

  // Always merge after commas/dashes
  if (COMMA_OR_CONT_END_RE.test(cur)) return true;

  if (isJp) {
    const nextStartsContinuation = CONTINUATION_START_RE.test(next);
    const nextStartsClauseAttach =
      /^(?:から|けど|けれど|けれども|のに|ので|って|という|とか|ように|ために|こと|もの|ところ|とき|時|はず|わけ|つもり|みたい|らしい|そう|かも|かな|と思う|と思った|と思います|と言う|と言った|と言います)/.test(
        next
      );
    const curEndsStrongComplete = STRONG_COMPLETE_END_RE.test(cur);
    const curEndsSoftComplete = SOFT_COMPLETE_END_RE.test(cur);
    const curEndsDangling = STRONG_DANGLING_END_RE.test(cur);

    // If current line already ends cleanly with a strong polite/final verb, break
    // unless the next cue directly attaches to that clause (e.g. "思います" + "けど")
    if (curEndsStrongComplete && !nextStartsClauseAttach) {
      return false;
    }

    // If next line clearly continues the current clause, merge
    if (nextStartsContinuation && gap <= 1.1) {
      return true;
    }

    // If current line ends with a dangling particle/connector/te-form, merge
    if (curEndsDangling && gap <= 1.2) {
      return true;
    }

    // If current line ends softly (e.g. た/ない/たい/る) and there's a real pause, stop here
    if (curEndsSoftComplete && gap >= 0.45 && cur.length >= 10) {
      return false;
    }

    // Tiny orphan fragments should attach to the sentence when spoken closely together
    if (cur.length <= 7 && gap <= 0.85) {
      return true;
    }

    // Unpunctuated short spoken phrases separated by very brief gaps merge into one complete line
    if (gap <= 0.65 && cur.length <= 28) {
      return true;
    }

    return false;
  }

  // Non-Japanese (English / Urdu / Sindhi) fallback rules
  if (EN_DANGLING_END_RE.test(cur) || EN_CONTINUATION_START_RE.test(next)) {
    return gap <= 1.15;
  }
  const curWords = cur.split(/\s+/).filter(Boolean).length;
  if (curWords <= 3 && gap <= 0.8) return true;
  if (gap <= 0.55 && combinedLen <= 95) return true;
  return false;
}

/**
 * Automatically regroups randomly broken subtitle fragments (from YouTube auto-captions,
 * Whisper, AI transcription, or raw .srt/.vtt files) into complete, meaningful sentences
 * with accurate combined timestamps and deduplicated EN/UR/SD translations.
 */
export function regroupCuesIntoCompleteSentences(
  inputCues: ParsedSubtitleCue[]
): ParsedSubtitleCue[] {
  if (inputCues.length <= 1) return inputCues;

  const grouped: ParsedSubtitleCue[] = [];
  let curText = "";
  let curStart = 0;
  let curEnd = 0;
  let curEnParts: Array<string | undefined> = [];
  let curUrParts: Array<string | undefined> = [];
  let curSdParts: Array<string | undefined> = [];
  let curCount = 0;

  const flush = () => {
    const clean = curText.trim();
    if (!clean) return;
    grouped.push({
      id: grouped.length,
      start: Number(Math.max(0, curStart).toFixed(3)),
      end: Number(Math.max(curStart + 0.45, curEnd).toFixed(3)),
      text: clean,
      rawCueText: clean,
      translation: appendUniqueTextParts(curEnParts),
      translationUr: appendUniqueTextParts(curUrParts),
      translationSd: appendUniqueTextParts(curSdParts),
    });
  };

  for (let i = 0; i < inputCues.length; i += 1) {
    const cue = inputCues[i];
    const text = String(cue.text || "").replace(/\s+/g, " ").trim();
    if (!text) continue;

    if (curCount === 0) {
      curText = text;
      curStart = cue.start;
      curEnd = Math.max(cue.start + 0.4, cue.end);
      curEnParts = [cue.translation];
      curUrParts = [cue.translationUr];
      curSdParts = [cue.translationSd];
      curCount = 1;
      continue;
    }

    if (shouldMergeIntoSentence(curText, curStart, curEnd, curCount, { ...cue, text })) {
      curText = joinCueText(curText, text);
      curEnd = Math.max(curEnd, cue.end);
      curEnParts.push(cue.translation);
      curUrParts.push(cue.translationUr);
      curSdParts.push(cue.translationSd);
      curCount += 1;
    } else {
      flush();
      curText = text;
      curStart = cue.start;
      curEnd = Math.max(cue.start + 0.4, cue.end);
      curEnParts = [cue.translation];
      curUrParts = [cue.translationUr];
      curSdParts = [cue.translationSd];
      curCount = 1;
    }
  }
  flush();

  // Prevent adjacent overlaps after merging
  for (let i = 0; i < grouped.length - 1; i += 1) {
    const cur = grouped[i];
    const next = grouped[i + 1];
    if (cur.end > next.start) {
      cur.end = Number(Math.max(cur.start + 0.35, next.start - 0.02).toFixed(3));
    }
  }

  return grouped;
}
