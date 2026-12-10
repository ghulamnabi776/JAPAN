import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import type { AnkiMediaItem } from "../../types/anki";
import {
  playAnkiSoundFile,
  resolveAnkiMediaUrl,
} from "../../utils/ankiMediaIdb";

const SOUND_REGEX = /\[sound:([^\]]+)\]/gi;

export function extractSoundFilenames(raw: string): string[] {
  const out: string[] = [];
  const text = String(raw || "");
  SOUND_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = SOUND_REGEX.exec(text)) !== null) {
    const clean = m[1].trim();
    if (clean && !out.includes(clean)) out.push(clean);
  }
  return out;
}

export function stripSoundTags(raw: string): string {
  return String(raw || "").replace(/\[sound:[^\]]+\]/gi, "").trim();
}

/**
 * Safely scopes user/imported Anki CSS rules under a card root class (e.g. `.anki-live-card`)
 * so `.card`, `body`, `.japanese`, `#example-sentence`, etc. apply live without leaking outside.
 */
export function scopeAnkiCss(
  rawCss: string,
  scopeSelector: string = ".anki-live-card"
): string {
  const cleaned = String(rawCss || "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@import[^;]*;/gi, "")
    .replace(/expression\s*\([^)]*\)/gi, "")
    .replace(/javascript\s*:/gi, "");

  if (!cleaned.trim()) return "";

  const scopeSelectorList = (selectorRaw: string): string => {
    const parts: string[] = [];
    let cur = "";
    let depthBracket = 0;
    let depthParen = 0;
    for (let i = 0; i < selectorRaw.length; i += 1) {
      const ch = selectorRaw[i];
      if (ch === "[") depthBracket += 1;
      else if (ch === "]") depthBracket = Math.max(0, depthBracket - 1);
      else if (ch === "(") depthParen += 1;
      else if (ch === ")") depthParen = Math.max(0, depthParen - 1);

      if (ch === "," && depthBracket === 0 && depthParen === 0) {
        if (cur.trim()) parts.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) parts.push(cur.trim());

    return parts
      .map((sel) => {
        if (/^(html|body|:root)(\s|$|\.)/i.test(sel)) {
          return sel.replace(/^(html|body|:root)/i, scopeSelector);
        }
        if (/^\.card(\b|$|\.)/i.test(sel)) {
          return sel.replace(/^\.card/i, scopeSelector);
        }
        if (/^\.nightMode\s+\.card/i.test(sel)) {
          return sel.replace(/^\.nightMode\s+\.card/i, `${scopeSelector}.nightMode`);
        }
        if (/^\.mobile\s+\.card/i.test(sel)) {
          return sel.replace(/^\.mobile\s+\.card/i, scopeSelector);
        }
        return `${scopeSelector} ${sel}`;
      })
      .join(", ");
  };

  const processBlock = (css: string): string => {
    let out = "";
    let i = 0;
    while (i < css.length) {
      const openIdx = css.indexOf("{", i);
      if (openIdx === -1) break;
      const header = css.slice(i, openIdx).trim();

      // Find matching closing brace
      let depth = 1;
      let j = openIdx + 1;
      while (j < css.length && depth > 0) {
        if (css[j] === "{") depth += 1;
        else if (css[j] === "}") depth -= 1;
        j += 1;
      }
      const body = css.slice(openIdx + 1, j - 1);
      i = j;

      if (!header) continue;
      if (header.startsWith("@keyframes") || header.startsWith("@-webkit-keyframes") || header.startsWith("@font-face")) {
        out += `${header} {${body}}\n`;
      } else if (header.startsWith("@media") || header.startsWith("@supports")) {
        out += `${header} {\n${processBlock(body)}}\n`;
      } else if (header.startsWith("@")) {
        // Ignore unknown at-rules
      } else {
        out += `${scopeSelectorList(header)} {${body}}\n`;
      }
    }
    return out;
  };

  return processBlock(cleaned);
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16) || 32)
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number.parseInt(dec, 10) || 32)
    );
}

function parseCssInlineStyle(styleStr: string): CSSProperties {
  const result: Record<string, string> = {};
  for (const decl of styleStr.split(";")) {
    const colon = decl.indexOf(":");
    if (colon === -1) continue;
    const prop = decl.slice(0, colon).trim().toLowerCase();
    const val = decl.slice(colon + 1).trim();
    if (!prop || !val) continue;
    if (/javascript:|expression\s*\(/i.test(val)) continue;
    const camel = prop.replace(/-([a-z])/g, (_, ch: string) =>
      ch.toUpperCase()
    );
    result[camel] = val;
  }
  return result as CSSProperties;
}

function parseAttributes(rawAttrs: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(rawAttrs)) !== null) {
    const name = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? "";
    attrs[name] = decodeEntities(val);
  }
  return attrs;
}

function AnkiMediaImg({
  src,
  alt,
  className,
  style,
  mediaLibrary,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  mediaLibrary: AnkiMediaItem[];
}) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(() => {
    if (
      src.startsWith("data:") ||
      src.startsWith("blob:") ||
      src.startsWith("https://") ||
      src.startsWith("http://")
    ) {
      return src;
    }
    return mediaLibrary.find((m) => m.name === src)?.dataUrl || null;
  });

  useEffect(() => {
    let cancelled = false;
    resolveAnkiMediaUrl(src, mediaLibrary).then((url) => {
      if (!cancelled && url) setResolvedUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [src, mediaLibrary]);

  if (!resolvedUrl) {
    return (
      <span className="inline-block rounded border border-white/15 bg-white/[0.05] px-2 py-1 text-xs text-[#9AA0A6]">
        [image: {src}]
      </span>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      className={className}
      style={{ maxWidth: "100%", height: "auto", display: "inline-block", ...style }}
    />
  );
}

function AnkiSoundBadge({
  filename,
  mediaLibrary,
  onFallbackSpeak,
}: {
  filename: string;
  mediaLibrary: AnkiMediaItem[];
  onFallbackSpeak?: () => void;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation();
        setPlaying(true);
        const played = await playAnkiSoundFile(filename, mediaLibrary);
        if (!played && onFallbackSpeak) {
          onFallbackSpeak();
        }
        window.setTimeout(() => setPlaying(false), 700);
      }}
      title={`Play ${filename}`}
      aria-label={`Play audio ${filename}`}
      className={`mx-1 inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors align-middle cursor-pointer ${
        playing
          ? "border-[#4FA3E3] bg-[#4FA3E3]/25 text-[#4FA3E3]"
          : "border-white/20 bg-white/[0.08] text-[#E5E7EB] hover:bg-white/[0.16]"
      }`}
    >
      <Volume2 className="h-4 w-4" />
    </button>
  );
}

function renderTextWithFuriganaAndSounds(
  text: string,
  keyPrefix: string,
  showFurigana: boolean,
  mediaLibrary: AnkiMediaItem[],
  onFallbackSpeak?: () => void
): ReactNode[] {
  const decoded = decodeEntities(text);
  const parts = decoded.split(/(\[sound:[^\]]+\])/gi);
  const nodes: ReactNode[] = [];

  parts.forEach((part, pIdx) => {
    if (!part) return;
    const soundMatch = part.match(/^\[sound:([^\]]+)\]$/i);
    if (soundMatch) {
      nodes.push(
        <AnkiSoundBadge
          key={`${keyPrefix}-snd-${pIdx}`}
          filename={soundMatch[1].trim()}
          mediaLibrary={mediaLibrary}
          onFallbackSpeak={onFallbackSpeak}
        />
      );
      return;
    }

    // Parse Japanese Furigana pattern: optional space + Kanji/Kana base + [reading]
    const furiRegex =
      /([^\s\[\]<>]+?)\[([^\[\]\n]+?)\]/g;
    let last = 0;
    let match: RegExpExecArray | null;
    let fIdx = 0;
    while ((match = furiRegex.exec(part)) !== null) {
      if (match.index > last) {
        nodes.push(part.slice(last, match.index));
      }
      const base = match[1];
      const reading = match[2];
      if (showFurigana) {
        nodes.push(
          <ruby key={`${keyPrefix}-f-${pIdx}-${fIdx}`}>
            {base}
            <rp>(</rp>
            <rt>{reading}</rt>
            <rp>)</rp>
          </ruby>
        );
      } else {
        nodes.push(base);
      }
      fIdx += 1;
      last = match.index + match[0].length;
    }
    if (last < part.length) {
      nodes.push(part.slice(last));
    }
  });

  return nodes;
}

interface HtmlFrame {
  tag: string;
  attrs: Record<string, string>;
  children: ReactNode[];
}

const VOID_TAGS = new Set([
  "br",
  "hr",
  "img",
  "wbr",
  "input",
  "meta",
  "link",
]);

const SKIP_CONTENT_TAGS = new Set(["script", "style", "iframe", "object", "embed"]);

function buildReactElement(
  tag: string,
  attrs: Record<string, string>,
  children: ReactNode[],
  key: string,
  mediaLibrary: AnkiMediaItem[]
): ReactNode {
  const inlineStyle = attrs.style ? parseCssInlineStyle(attrs.style) : undefined;
  const className = attrs.class || undefined;
  const id = attrs.id || undefined;

  if (tag === "br") return <br key={key} />;
  if (tag === "hr") {
    return (
      <hr
        key={key}
        id={id}
        className={className || "my-4 w-full border-t border-white/80"}
        style={inlineStyle}
      />
    );
  }
  if (tag === "img") {
    const src = attrs.src || "";
    if (!src) return null;
    return (
      <AnkiMediaImg
        key={key}
        src={src}
        alt={attrs.alt || "Card media"}
        className={className}
        style={inlineStyle}
        mediaLibrary={mediaLibrary}
      />
    );
  }
  if (tag === "a") {
    const rawHref = (attrs.href || "").trim();
    const safeHref =
      /^https?:\/\//i.test(rawHref) || /^mailto:/i.test(rawHref)
        ? rawHref
        : undefined;
    return (
      <a
        key={key}
        id={id}
        href={safeHref}
        target={safeHref ? "_blank" : undefined}
        rel={safeHref ? "noopener noreferrer" : undefined}
        className={className || "text-[#4FA8B8] underline underline-offset-4"}
        style={inlineStyle}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </a>
    );
  }

  if (tag === "font") {
    const fontStyle: CSSProperties = { ...inlineStyle };
    if (attrs.color) fontStyle.color = attrs.color;
    return (
      <span key={key} id={id} className={className} style={fontStyle}>
        {children}
      </span>
    );
  }

  if (tag === "center") {
    return (
      <div
        key={key}
        id={id}
        className={className}
        style={{ textAlign: "center", ...inlineStyle }}
      >
        {children}
      </div>
    );
  }

  const TagMap: Record<string, keyof React.JSX.IntrinsicElements> = {
    div: "div",
    span: "span",
    p: "p",
    b: "b",
    strong: "strong",
    i: "i",
    em: "em",
    u: "u",
    s: "s",
    del: "del",
    ins: "ins",
    small: "small",
    sub: "sub",
    sup: "sup",
    h1: "h1",
    h2: "h2",
    h3: "h3",
    h4: "h4",
    h5: "h5",
    h6: "h6",
    ul: "ul",
    ol: "ol",
    li: "li",
    table: "table",
    thead: "thead",
    tbody: "tbody",
    tr: "tr",
    td: "td",
    th: "th",
    blockquote: "blockquote",
    code: "code",
    pre: "pre",
    ruby: "ruby",
    rt: "rt",
    rp: "rp",
  };

  const El = TagMap[tag] || "span";
  return (
    <El key={key} id={id} className={className} style={inlineStyle}>
      {children}
    </El>
  );
}

interface AnkiHtmlRendererProps {
  html: string;
  css?: string;
  showFurigana?: boolean;
  mediaLibrary?: AnkiMediaItem[];
  onFallbackSpeak?: () => void;
  className?: string;
}

export function AnkiHtmlRenderer({
  html,
  css = "",
  showFurigana = true,
  mediaLibrary = [],
  onFallbackSpeak,
  className = "",
}: AnkiHtmlRendererProps) {
  const scopeId = useMemo(
    () => `anki-scope-${Math.random().toString(36).slice(2, 8)}`,
    []
  );

  const scopedCss = useMemo(
    () => scopeAnkiCss(css, `.${scopeId}`),
    [css, scopeId]
  );

  const renderedTree = useMemo(() => {
    const raw = String(html || "");
    const root: HtmlFrame = { tag: "root", attrs: {}, children: [] };
    const stack: HtmlFrame[] = [root];
    const tagRegex = /(<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^<>]*)?\/?>)/g;

    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let nodeSeq = 0;
    let skipDepth = 0;
    let skipTagName = "";

    const pushText = (chunk: string) => {
      if (!chunk || skipDepth > 0) return;
      const top = stack[stack.length - 1];
      const nodes = renderTextWithFuriganaAndSounds(
        chunk,
        `txt-${nodeSeq++}`,
        showFurigana,
        mediaLibrary,
        onFallbackSpeak
      );
      top.children.push(...nodes);
    };

    while ((match = tagRegex.exec(raw)) !== null) {
      if (match.index > lastIndex) {
        pushText(raw.slice(lastIndex, match.index));
      }
      lastIndex = match.index + match[0].length;

      const token = match[0];
      const isClosing = token.startsWith("</");
      const isSelfClosing = token.endsWith("/>");
      const inner = token.slice(isClosing ? 2 : 1, isSelfClosing ? -2 : -1).trim();
      const spaceIdx = inner.search(/\s/);
      const tag = (spaceIdx === -1 ? inner : inner.slice(0, spaceIdx)).toLowerCase();
      const attrStr = spaceIdx === -1 ? "" : inner.slice(spaceIdx + 1);

      if (skipDepth > 0) {
        if (!isClosing && tag === skipTagName && !isSelfClosing) {
          skipDepth += 1;
        } else if (isClosing && tag === skipTagName) {
          skipDepth -= 1;
        }
        continue;
      }

      if (!isClosing && SKIP_CONTENT_TAGS.has(tag)) {
        if (!isSelfClosing) {
          skipDepth = 1;
          skipTagName = tag;
        }
        continue;
      }

      if (isClosing) {
        for (let idx = stack.length - 1; idx >= 1; idx -= 1) {
          if (stack[idx].tag === tag) {
            while (stack.length - 1 >= idx) {
              const popped = stack.pop()!;
              const el = buildReactElement(
                popped.tag,
                popped.attrs,
                popped.children,
                `el-${nodeSeq++}`,
                mediaLibrary
              );
              stack[stack.length - 1].children.push(el);
            }
            break;
          }
        }
        continue;
      }

      const attrs = parseAttributes(attrStr);
      if (VOID_TAGS.has(tag) || isSelfClosing) {
        const el = buildReactElement(
          tag,
          attrs,
          [],
          `el-${nodeSeq++}`,
          mediaLibrary
        );
        stack[stack.length - 1].children.push(el);
      } else {
        stack.push({ tag, attrs, children: [] });
      }
    }

    if (lastIndex < raw.length) {
      pushText(raw.slice(lastIndex));
    }

    while (stack.length > 1) {
      const popped = stack.pop()!;
      const el = buildReactElement(
        popped.tag,
        popped.attrs,
        popped.children,
        `el-${nodeSeq++}`,
        mediaLibrary
      );
      stack[stack.length - 1].children.push(el);
    }

    return root.children;
  }, [html, showFurigana, mediaLibrary, onFallbackSpeak]);

  return (
    <div className={`anki-live-card nightMode ${scopeId} ${className}`}>
      {scopedCss && <style>{scopedCss}</style>}
      {renderedTree}
    </div>
  );
}
