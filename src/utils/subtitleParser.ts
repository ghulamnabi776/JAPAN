export interface ParsedSubtitleCue {
  id: number;
  start: number;
  end: number;
  text: string;
  rawCueText?: string;
  translation?: string;
  translationUr?: string;
  translationSd?: string;
}

export interface ParsedTranslationCue {
  id: number;
  start: number;
  end: number;
  translation?: string;
  translationUr?: string;
  translationSd?: string;
}

export const JP_CHAR_RE = /[\u3040-\u309f\u30a0-\u30ff\u3400-\u9faf]/;
const ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const SINDHI_UNIQUE_RE = /[ٽٺٿٻڀڄڃڇڊڌڍڏڙڦڪڳڱڻ۽۾]/;
const SINDHI_WORD_RE =
  /(?:^|\s)(?:آهي|آهيان|آهن|ٿو|ٿي|ٿا|جڏهن|تنهنڪري|ڇو ته|سڀاڻي|گڏجي|سنڌي)(?:\s|[۔.!؟?]|$)/;

const JP_PREFIX_RE = /^(?:JP|JA|JPN|JAPANESE|日本語)\s*[:：]\s*(.+)$/i;
const EN_PREFIX_RE = /^(?:EN|ENG|ENGLISH)\s*[:：]\s*(.+)$/i;
const UR_PREFIX_RE = /^(?:UR|URDU|اردو)\s*[:：]\s*(.+)$/i;
const SD_PREFIX_RE = /^(?:SD|SINDHI|سنڌي)\s*[:：]\s*(.+)$/i;
const TR_PREFIX_RE = /^(?:TR|TRANS|TRANSLATION|MEANING)\s*[:：]\s*(.+)$/i;

const DELIMITER_SPLIT_RE = /\s*(?:\t+|\||｜|\/\/|::|=>|->|\s+[—–-]\s+|\s+\/\s+)\s*/;
const PAREN_TRAILING_TR_RE = /^(.+?)\s*[（(]([^()（）]+)[)）]\s*$/;

export function parseSubtitleTimestamp(ts: string): number {
  const parts = ts.trim().replace(",", ".").split(":");
  if (parts.length === 3) {
    return (
      Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2] || 0)
    );
  }
  if (parts.length === 2) {
    return Number(parts[0]) * 60 + Number(parts[1] || 0);
  }
  return 0;
}

export function stripSubtitleTags(raw: string): string {
  return String(raw || "")
    .replace(/\{\\[^}]+\}/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isLikelySindhiText(text: string): boolean {
  return SINDHI_UNIQUE_RE.test(text) || SINDHI_WORD_RE.test(text);
}

interface CleanRawPair {
  raw: string;
  clean: string;
}

function expandDelimitedLine(pair: CleanRawPair): CleanRawPair[] {
  const clean = pair.clean;
  if (!clean) return [];

  if (DELIMITER_SPLIT_RE.test(clean)) {
    const cleanParts = clean
      .split(DELIMITER_SPLIT_RE)
      .map((p) => p.trim())
      .filter(Boolean);
    if (cleanParts.length > 1) {
      const hasJpPart = cleanParts.some(
        (p) => JP_CHAR_RE.test(p) || JP_PREFIX_RE.test(p)
      );
      const hasNonJpPart = cleanParts.some(
        (p) =>
          !JP_CHAR_RE.test(p) ||
          EN_PREFIX_RE.test(p) ||
          UR_PREFIX_RE.test(p) ||
          SD_PREFIX_RE.test(p) ||
          TR_PREFIX_RE.test(p)
      );
      const hasExplicitTag = cleanParts.some(
        (p) =>
          JP_PREFIX_RE.test(p) ||
          EN_PREFIX_RE.test(p) ||
          UR_PREFIX_RE.test(p) ||
          SD_PREFIX_RE.test(p) ||
          TR_PREFIX_RE.test(p)
      );

      // Only split lines on delimiters if it's genuinely bilingual or explicitly tagged
      if ((hasJpPart && hasNonJpPart) || hasExplicitTag) {
        const rawParts =
          stripSubtitleTags(pair.raw) === pair.clean && pair.raw.includes("<")
            ? pair.raw.split(DELIMITER_SPLIT_RE).map((p) => p.trim())
            : cleanParts;

        return cleanParts.map((partClean, idx) => ({
          raw: rawParts[idx] || partClean,
          clean: partClean,
        }));
      }
    }
  }

  // Handle trailing parenthetical translation on a Japanese line: e.g. "こんにちは (Hello)" or "今日は暑い（آج گرمی ہے）"
  const parenMatch = clean.match(PAREN_TRAILING_TR_RE);
  if (parenMatch) {
    const outside = parenMatch[1].trim();
    const inside = parenMatch[2].trim();
    if (
      outside &&
      inside &&
      JP_CHAR_RE.test(outside) &&
      !JP_CHAR_RE.test(inside) &&
      /[A-Za-z\u0600-\u06FF]/.test(inside) &&
      inside.length >= 2
    ) {
      return [
        { raw: outside, clean: outside },
        { raw: inside, clean: inside },
      ];
    }
  }

  return [pair];
}

function appendUniqueLines(parts: string[]): string | undefined {
  const cleaned: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    cleaned.push(trimmed);
  }
  return cleaned.length ? cleaned.join(" ") : undefined;
}

function classifyCueSegments(segments: CleanRawPair[]): {
  jpItems: CleanRawPair[];
  enList: string[];
  urList: string[];
  sdList: string[];
  untaggedNonJp: CleanRawPair[];
} {
  const jpItems: CleanRawPair[] = [];
  const enList: string[] = [];
  const urList: string[] = [];
  const sdList: string[] = [];
  const untaggedNonJp: CleanRawPair[] = [];

  for (const seg of segments) {
    const clean = seg.clean;
    if (!clean) continue;

    const jpMatch = clean.match(JP_PREFIX_RE);
    if (jpMatch) {
      const stripped = jpMatch[1].trim();
      if (stripped) {
        jpItems.push({
          raw: seg.raw.replace(JP_PREFIX_RE, "$1").trim() || stripped,
          clean: stripped,
        });
      }
      continue;
    }

    const urMatch = clean.match(UR_PREFIX_RE);
    if (urMatch) {
      const stripped = urMatch[1].trim();
      if (stripped) urList.push(stripped);
      continue;
    }

    const sdMatch = clean.match(SD_PREFIX_RE);
    if (sdMatch) {
      const stripped = sdMatch[1].trim();
      if (stripped) sdList.push(stripped);
      continue;
    }

    const enMatch = clean.match(EN_PREFIX_RE);
    if (enMatch) {
      const stripped = enMatch[1].trim();
      if (stripped) enList.push(stripped);
      continue;
    }

    const trMatch = clean.match(TR_PREFIX_RE);
    if (trMatch) {
      const stripped = trMatch[1].trim();
      if (stripped) {
        if (ARABIC_SCRIPT_RE.test(stripped)) {
          if (isLikelySindhiText(stripped)) sdList.push(stripped);
          else urList.push(stripped);
        } else {
          enList.push(stripped);
        }
      }
      continue;
    }

    if (JP_CHAR_RE.test(clean)) {
      jpItems.push(seg);
    } else if (ARABIC_SCRIPT_RE.test(clean)) {
      if (isLikelySindhiText(clean)) sdList.push(clean);
      else urList.push(clean);
      untaggedNonJp.push(seg);
    } else {
      enList.push(clean);
      untaggedNonJp.push(seg);
    }
  }

  return { jpItems, enList, urList, sdList, untaggedNonJp };
}

export function splitBilingualCueLines(rawLines: string[]): {
  rawCueText: string;
  text: string;
  translation?: string;
  translationUr?: string;
  translationSd?: string;
} {
  const expanded = rawLines
    .map((line) => ({
      raw: line,
      clean: stripSubtitleTags(line),
    }))
    .filter((item) => Boolean(item.clean))
    .flatMap((item) => expandDelimitedLine(item));

  if (!expanded.length) {
    return { rawCueText: "", text: "" };
  }

  const { jpItems, enList, urList, sdList, untaggedNonJp } =
    classifyCueSegments(expanded);

  const hasAnyTranslation =
    enList.length > 0 || urList.length > 0 || sdList.length > 0;

  if (jpItems.length > 0) {
    return {
      rawCueText: jpItems.map((i) => i.raw).join(" "),
      text: jpItems.map((i) => i.clean).join(" ").trim(),
      translation: hasAnyTranslation ? appendUniqueLines(enList) : undefined,
      translationUr: hasAnyTranslation ? appendUniqueLines(urList) : undefined,
      translationSd: hasAnyTranslation ? appendUniqueLines(sdList) : undefined,
    };
  }

  // Fallback for non-Japanese timestamped cues (e.g. sound cue "[Music]")
  const fallbackItems = untaggedNonJp.length ? untaggedNonJp : expanded;
  return {
    rawCueText: fallbackItems.map((i) => i.raw).join(" "),
    text: fallbackItems.map((i) => i.clean).join(" ").trim(),
  };
}

function parsePlainBilingualText(normalized: string): ParsedSubtitleCue[] {
  const blocks = normalized
    .split(/\n\n+/)
    .map((b) =>
      b
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
    )
    .filter((lines) => lines.length > 0);

  const cues: ParsedSubtitleCue[] = [];
  const pushCue = (
    text: string,
    rawCueText: string,
    translation?: string,
    translationUr?: string,
    translationSd?: string
  ) => {
    const start = cues.length * 4.5;
    cues.push({
      id: cues.length,
      start,
      end: start + 4.5,
      text,
      rawCueText,
      translation,
      translationUr,
      translationSd,
    });
  };

  for (const blockLines of blocks) {
    const lineAnalyses = blockLines.map((line) => {
      const clean = stripSubtitleTags(line);
      const expanded = expandDelimitedLine({ raw: line, clean });
      return {
        raw: line,
        clean,
        expanded,
        hasJp: expanded.some(
          (seg) => JP_CHAR_RE.test(seg.clean) || JP_PREFIX_RE.test(seg.clean)
        ),
        hasMultipleParts: expanded.length > 1,
      };
    });

    const jpLineCount = lineAnalyses.filter((l) => l.hasJp).length;
    const nonJpLineCount = lineAnalyses.filter((l) => !l.hasJp).length;

    // Blank-line-separated multi-line bilingual block (e.g. 1-2 JP lines followed by EN/UR/SD lines)
    if (
      blocks.length > 1 &&
      jpLineCount > 0 &&
      nonJpLineCount > 0 &&
      jpLineCount === 1
    ) {
      const split = splitBilingualCueLines(blockLines);
      if (split.text) {
        pushCue(
          split.text,
          split.rawCueText,
          split.translation,
          split.translationUr,
          split.translationSd
        );
      }
      continue;
    }

    // Group alternating lines: each JP line consumes following non-JP translation lines until next JP line
    let i = 0;
    while (i < lineAnalyses.length) {
      const current = lineAnalyses[i];
      if (!current.clean) {
        i += 1;
        continue;
      }

      if (current.hasMultipleParts || !current.hasJp) {
        const split = splitBilingualCueLines([current.raw]);
        if (split.text) {
          pushCue(
            split.text,
            split.rawCueText,
            split.translation,
            split.translationUr,
            split.translationSd
          );
        }
        i += 1;
        continue;
      }

      // Current line has Japanese; gather consecutive trailing non-JP lines inside this block
      const groupedRawLines = [current.raw];
      let j = i + 1;
      while (
        j < lineAnalyses.length &&
        !lineAnalyses[j].hasJp &&
        !lineAnalyses[j].hasMultipleParts
      ) {
        groupedRawLines.push(lineAnalyses[j].raw);
        j += 1;
      }

      const split = splitBilingualCueLines(groupedRawLines);
      if (split.text) {
        pushCue(
          split.text,
          split.rawCueText,
          split.translation,
          split.translationUr,
          split.translationSd
        );
      }
      i = j;
    }
  }

  return cues;
}

export function parseSubtitleText(raw: string): ParsedSubtitleCue[] {
  const normalized = String(raw || "")
    .replace(/\uFEFF/g, "")
    .replace(/\r/g, "")
    .replace(/^WEBVTT[^\n]*\n+/i, "")
    .trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n\n+/);
  const cues: ParsedSubtitleCue[] = [];
  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length || /^NOTE\b/i.test(lines[0]) || /^STYLE\b/i.test(lines[0])) {
      continue;
    }
    const arrowIdx = lines.findIndex((l) => l.includes("-->"));
    if (arrowIdx === -1) continue;
    const [startRaw, endRaw] = lines[arrowIdx].split("-->");
    if (!startRaw || !endRaw) continue;
    const start = parseSubtitleTimestamp(startRaw);
    const end = parseSubtitleTimestamp(endRaw.trim().split(/\s+/)[0] || "0");
    const split = splitBilingualCueLines(lines.slice(arrowIdx + 1));
    if (!split.text) continue;
    cues.push({
      id: cues.length,
      start,
      end: Math.max(start + 0.5, end),
      text: split.text,
      rawCueText: split.rawCueText,
      translation: split.translation,
      translationUr: split.translationUr,
      translationSd: split.translationSd,
    });
  }

  if (cues.length === 0 && !normalized.includes("-->")) {
    return parsePlainBilingualText(normalized);
  }

  // Merge dual-subtitle cues that share the exact same timestamp (within 0.2s):
  // e.g. cue #1 = "こんにちは" (00:01–00:03), cue #2 = "Hello" (00:01–00:03)
  const mergedDual: ParsedSubtitleCue[] = [];
  for (const cue of cues) {
    const prev = mergedDual[mergedDual.length - 1];
    if (prev && Math.abs(cue.start - prev.start) <= 0.2) {
      const prevHasJp = JP_CHAR_RE.test(prev.text);
      const curHasJp = JP_CHAR_RE.test(cue.text);
      if (prevHasJp && !curHasJp) {
        const extra = extractTranslationFieldsFromLines([cue.text]);
        prev.translation = appendUniqueLines(
          [prev.translation || "", extra.translation || ""].filter(Boolean)
        );
        prev.translationUr = appendUniqueLines(
          [prev.translationUr || "", extra.translationUr || ""].filter(Boolean)
        );
        prev.translationSd = appendUniqueLines(
          [prev.translationSd || "", extra.translationSd || ""].filter(Boolean)
        );
        prev.end = Math.max(prev.end, cue.end);
        continue;
      }
      if (!prevHasJp && curHasJp) {
        const extra = extractTranslationFieldsFromLines([prev.text]);
        prev.text = cue.text;
        prev.rawCueText = cue.rawCueText;
        prev.translation = appendUniqueLines(
          [cue.translation || "", extra.translation || ""].filter(Boolean)
        );
        prev.translationUr = appendUniqueLines(
          [cue.translationUr || "", extra.translationUr || ""].filter(Boolean)
        );
        prev.translationSd = appendUniqueLines(
          [cue.translationSd || "", extra.translationSd || ""].filter(Boolean)
        );
        prev.end = Math.max(prev.end, cue.end);
        continue;
      }
    }
    mergedDual.push({ ...cue, id: mergedDual.length });
  }

  return mergedDual;
}

function extractTranslationFieldsFromLines(rawLines: string[]): {
  translation?: string;
  translationUr?: string;
  translationSd?: string;
} {
  const expanded = rawLines
    .map((line) => ({
      raw: line,
      clean: stripSubtitleTags(line),
    }))
    .filter((item) => Boolean(item.clean))
    .flatMap((item) => expandDelimitedLine(item));

  if (!expanded.length) return {};

  const { enList, urList, sdList } = classifyCueSegments(expanded);
  return {
    translation: appendUniqueLines(enList),
    translationUr: appendUniqueLines(urList),
    translationSd: appendUniqueLines(sdList),
  };
}

/**
 * Parses a standalone translation `.srt`, `.vtt`, or plain-line file (English, Urdu, Sindhi,
 * or multi-language per cue) into timestamped translation cues ready to merge onto Japanese cues.
 */
export function parseTranslationSubtitleText(raw: string): ParsedTranslationCue[] {
  const normalized = String(raw || "")
    .replace(/\uFEFF/g, "")
    .replace(/\r/g, "")
    .replace(/^WEBVTT[^\n]*\n+/i, "")
    .trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n\n+/);
  const transCues: ParsedTranslationCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length || /^NOTE\b/i.test(lines[0]) || /^STYLE\b/i.test(lines[0])) {
      continue;
    }
    const arrowIdx = lines.findIndex((l) => l.includes("-->"));
    if (arrowIdx === -1) continue;
    const [startRaw, endRaw] = lines[arrowIdx].split("-->");
    if (!startRaw || !endRaw) continue;
    const start = parseSubtitleTimestamp(startRaw);
    const end = parseSubtitleTimestamp(endRaw.trim().split(/\s+/)[0] || "0");
    const fields = extractTranslationFieldsFromLines(lines.slice(arrowIdx + 1));
    if (!fields.translation && !fields.translationUr && !fields.translationSd) {
      continue;
    }
    transCues.push({
      id: transCues.length,
      start,
      end: Math.max(start + 0.5, end),
      ...fields,
    });
  }

  if (transCues.length === 0 && !normalized.includes("-->")) {
    // Allow plain line-by-line OR blank-line-separated translation blocks
    if (blocks.length > 1) {
      blocks.forEach((block, idx) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const fields = extractTranslationFieldsFromLines(lines);
        if (fields.translation || fields.translationUr || fields.translationSd) {
          const start = idx * 4.5;
          transCues.push({
            id: transCues.length,
            start,
            end: start + 4.5,
            ...fields,
          });
        }
      });
    } else {
      const plainLines = normalized
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      plainLines.forEach((line, idx) => {
        const fields = extractTranslationFieldsFromLines([line]);
        if (fields.translation || fields.translationUr || fields.translationSd) {
          const start = idx * 4.5;
          transCues.push({
            id: transCues.length,
            start,
            end: start + 4.5,
            ...fields,
          });
        }
      });
    }
  }

  return transCues;
}

export function mergeTranslationCues<T extends ParsedSubtitleCue>(
  baseCues: T[],
  transCues: ParsedTranslationCue[]
): {
  merged: T[];
  matchedCount: number;
} {
  if (!baseCues.length || !transCues.length) {
    return { merged: baseCues, matchedCount: 0 };
  }

  let matchedCount = 0;
  const mergedByTime: T[] = baseCues.map((cue) => {
    const overlapping: Array<{ t: ParsedTranslationCue; overlap: number }> = [];

    for (const t of transCues) {
      const overlap = Math.min(cue.end, t.end) - Math.max(cue.start, t.start);
      if (overlap > 0.05) {
        overlapping.push({ t, overlap });
      }
    }

    let chosen: ParsedTranslationCue[] = [];
    if (overlapping.length > 0) {
      const insideCue = overlapping.filter(({ t, overlap }) => {
        const tDur = Math.max(0.2, t.end - t.start);
        return overlap / tDur >= 0.4;
      });
      if (insideCue.length > 0) {
        chosen = insideCue.map((item) => item.t);
      } else {
        overlapping.sort((a, b) => b.overlap - a.overlap);
        chosen = [overlapping[0].t];
      }
    } else {
      // Small timing-jitter fallback: nearest cue midpoint within 0.65s of [cue.start, cue.end]
      let bestDist = Infinity;
      let bestT: ParsedTranslationCue | null = null;
      const cueMid = (cue.start + cue.end) / 2;
      for (const t of transCues) {
        const tMid = (t.start + t.end) / 2;
        const gap =
          tMid < cue.start
            ? cue.start - tMid
            : tMid > cue.end
            ? tMid - cue.end
            : 0;
        if (gap <= 0.65) {
          const dist = Math.abs(cueMid - tMid);
          if (dist < bestDist) {
            bestDist = dist;
            bestT = t;
          }
        }
      }
      if (bestT) chosen = [bestT];
    }

    if (!chosen.length) return cue;

    matchedCount += 1;
    const mergedEn = appendUniqueLines(
      chosen.map((c) => c.translation || "").filter(Boolean)
    );
    const mergedUr = appendUniqueLines(
      chosen.map((c) => c.translationUr || "").filter(Boolean)
    );
    const mergedSd = appendUniqueLines(
      chosen.map((c) => c.translationSd || "").filter(Boolean)
    );

    return {
      ...cue,
      translation: mergedEn || cue.translation,
      translationUr: mergedUr || cue.translationUr,
      translationSd: mergedSd || cue.translationSd,
    };
  });

  if (matchedCount > 0) {
    return { merged: mergedByTime, matchedCount };
  }

  // Fallback: when timestamps don't overlap (e.g. plain pasted JP lines + real .srt translation),
  // align 1-to-1 by line order if counts match
  if (transCues.length === baseCues.length) {
    const mergedByIndex: T[] = baseCues.map((cue, idx) => {
      const t = transCues[idx];
      return {
        ...cue,
        translation: t.translation || cue.translation,
        translationUr: t.translationUr || cue.translationUr,
        translationSd: t.translationSd || cue.translationSd,
      };
    });
    return { merged: mergedByIndex, matchedCount: baseCues.length };
  }

  return { merged: baseCues, matchedCount: 0 };
}
