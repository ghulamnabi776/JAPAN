import { EMBEDDED_SUBAPPS_B64 } from "virtual:embedded-subapps";
import type { ExplanationLang } from "../types/grammar";

export type EmbeddedSubappKey =
  | "bunpou-studio"
  | "kanjikaku"
  | "core2000"
  | "jft-exam";

const DECODED_CACHE = new Map<EmbeddedSubappKey, string>();

const SAFE_STORAGE_SHIM = `<script id="safe-storage-shim">(function(){function mk(){var m={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null;},setItem:function(k,v){m[String(k)]=String(v);},removeItem:function(k){delete m[String(k)];},clear:function(){m={};},key:function(i){return Object.keys(m)[i]||null;},get length(){return Object.keys(m).length;}};}['localStorage','sessionStorage'].forEach(function(n){try{var s=window[n];s.getItem('__t');}catch(e){var fb=mk();try{Object.defineProperty(window,n,{configurable:true,get:function(){return fb;}});}catch(_){}}});})();<\/script>`;

function decodeBase64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
}

export function hasEmbeddedSubapps(): boolean {
  return Boolean(EMBEDDED_SUBAPPS_B64 && Object.keys(EMBEDDED_SUBAPPS_B64).length > 0);
}

export function getRawEmbeddedSubappHtml(key: EmbeddedSubappKey): string | null {
  if (!EMBEDDED_SUBAPPS_B64) return null;
  const cached = DECODED_CACHE.get(key);
  if (cached !== undefined) return cached;
  const b64 = EMBEDDED_SUBAPPS_B64[key];
  if (!b64) return null;
  const decoded = decodeBase64Utf8(b64);
  DECODED_CACHE.set(key, decoded);
  return decoded;
}

export function getEmbeddedSubappByPublicPath(relPath: string): string | null {
  const clean = relPath.replace(/^\.\//, "").replace(/^\/+/, "");
  if (clean === "subapps/bunpou-studio.html") {
    return getRawEmbeddedSubappHtml("bunpou-studio");
  }
  if (clean === "subapps/kanjikaku.html") {
    return getRawEmbeddedSubappHtml("kanjikaku");
  }
  if (clean === "subapps/core2000.html") {
    return getRawEmbeddedSubappHtml("core2000");
  }
  if (clean === "assets/aistudio/jft-basic-offline-prep_3b6af2f4.html") {
    return getRawEmbeddedSubappHtml("jft-exam");
  }
  return null;
}

export interface EmbeddedRuntimeSync {
  ruleId?: string | null;
  isDark?: boolean;
  palette?: string;
  showFurigana?: boolean;
  explanationLang?: ExplanationLang;
}

export function prepareEmbeddedSubappSrcDoc(
  key: EmbeddedSubappKey,
  sync?: EmbeddedRuntimeSync
): string | null {
  let html = getRawEmbeddedSubappHtml(key);
  if (!html) return null;

  const injectedScripts: string[] = [];
  if (!html.includes("safe-storage-shim")) {
    injectedScripts.push(SAFE_STORAGE_SHIM);
  }
  if (sync) {
    const bootData = {
      ruleId: sync.ruleId || null,
      theme: sync.isDark ? "dark" : "light",
      palette: sync.palette || "amethyst",
      showFurigana: typeof sync.showFurigana === "boolean" ? sync.showFurigana : true,
      explanationLang: sync.explanationLang || "all",
    };
    injectedScripts.push(
      `<script>(function(){try{var d=${JSON.stringify(bootData)};if(d.ruleId){window.__BUNPO_INITIAL_RULE__=d.ruleId;}try{if(!localStorage.getItem("nihongo_studio_theme_v2"))localStorage.setItem("nihongo_studio_theme_v2",d.theme);localStorage.setItem("bunpou_studio_theme_v1",d.theme);if(!localStorage.getItem("bunpou_furigana_v1"))localStorage.setItem("bunpou_furigana_v1",String(d.showFurigana));if(!localStorage.getItem("bunpou_lang_v1"))localStorage.setItem("bunpou_lang_v1",d.explanationLang);document.documentElement.classList.toggle("dark",d.theme==="dark");}catch(_){}}catch(_){}})();<\/script>`
    );
  }

  if (injectedScripts.length > 0) {
    const snippet = injectedScripts.join("");
    if (html.includes("<head>")) {
      html = html.replace("<head>", `<head>${snippet}`);
    } else if (html.includes("<HEAD>")) {
      html = html.replace("<HEAD>", `<HEAD>${snippet}`);
    } else {
      html = snippet + html;
    }
  }
  return html;
}
