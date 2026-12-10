import { useMemo } from "react";
import { tokenizeAnkiRichText } from "../../utils/ankiTemplateEngine";

interface AnkiRichTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders Anki formatted text (<b>, <i>, <u>, <span style="color:...">,
 * <span class="cloze">, <br>) as React elements without innerHTML injection.
 */
export function AnkiRichText({ text, className = "" }: AnkiRichTextProps) {
  const segments = useMemo(() => tokenizeAnkiRichText(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        const cls = [
          seg.cloze ? "font-bold text-[#4FA3E3]" : "",
          seg.bold ? "font-bold" : "",
          seg.italic ? "italic" : "",
          seg.underline ? "underline underline-offset-4" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <span
            key={idx}
            className={cls || undefined}
            style={seg.color && !seg.cloze ? { color: seg.color } : undefined}
          >
            {seg.text}
          </span>
        );
      })}
    </span>
  );
}
