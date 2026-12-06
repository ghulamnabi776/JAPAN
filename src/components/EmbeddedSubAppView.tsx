import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import type { ExplanationLang } from "../types/grammar";
import {
  prepareEmbeddedSubappSrcDoc,
  type EmbeddedSubappKey,
} from "../utils/embeddedSubapps";

interface EmbeddedSubAppViewProps {
  appKey: string;
  subappId: EmbeddedSubappKey;
  src: string;
  title: string;
  targetRuleId?: string | null;
  isDark?: boolean;
  palette?: string;
  showFurigana?: boolean;
  explanationLang?: ExplanationLang;
  onBackHome: () => void;
  onFrameReady: () => void;
}

export function EmbeddedSubAppView({
  appKey,
  subappId,
  src,
  title,
  targetRuleId,
  isDark,
  palette,
  showFurigana,
  explanationLang,
  onBackHome,
  onFrameReady,
}: EmbeddedSubAppViewProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const srcDoc = useMemo(() => {
    return prepareEmbeddedSubappSrcDoc(subappId, {
      ruleId: targetRuleId,
      isDark,
      palette,
      showFurigana,
      explanationLang,
    });
    // Only re-build srcDoc when appKey / targetRuleId changes so theme flips don't reload the iframe!
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appKey, subappId, targetRuleId]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        {
          type: "nihongo-studio-sync",
          theme: isDark ? "dark" : "light",
          palette,
          showFurigana,
          explanationLang,
          ruleId: targetRuleId || null,
        },
        "*"
      );
    } catch {
      // Ignore postMessage issues
    }
  }, [isDark, palette, showFurigana, explanationLang, targetRuleId]);

  return (
    <div className="embedded-web-shell lj-studio-reveal">
      <div className="embedded-web-bar">
        <button
          type="button"
          onClick={onBackHome}
          className="embedded-web-back-btn"
          aria-label="Back to Home"
          title="Back to Home"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
      </div>
      <iframe
        ref={iframeRef}
        key={appKey}
        {...(srcDoc ? { srcDoc } : { src })}
        title={title}
        className="embedded-web-iframe"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        onLoad={onFrameReady}
        onError={onFrameReady}
      />
    </div>
  );
}
