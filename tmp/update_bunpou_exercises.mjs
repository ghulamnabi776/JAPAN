import fs from "fs";
import vm from "vm";

const htmlPath = "public/subapps/bunpou-studio.html";
let html = fs.readFileSync(htmlPath, "utf8");
const wordBankRaw = fs.readFileSync("/tmp/ex_word_bank.json", "utf8").replace(/<\//g, "<\\/");

// 1. Update CSS rules for .ex-tr-* cleanly
const cssStart = html.indexOf(".ex-tr-wrap {");
const cssEnd = html.indexOf("</style>", cssStart);
if (cssStart === -1 || cssEnd === -1) throw new Error("CSS markers not found");

const newCss = `.ex-tr-wrap { display: flex; flex-direction: column; gap: 14px; }
.ex-tr-header {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 10px; padding-bottom: 14px; border-bottom: 1px solid var(--st-border);
}
.ex-tr-launch {
  border-radius: 18px; padding: 18px;
  border: 1px solid var(--st-border);
  background: var(--bs-inset-bg, rgba(255,255,255,0.55));
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px;
}
html.dark .ex-tr-launch { background: rgba(8, 28, 34, 0.72); }
.ex-tr-card {
  border-radius: 18px; padding: 18px;
  border: 1px solid var(--st-border);
  background: var(--bs-inset-bg, rgba(255,255,255,0.55));
}
html.dark .ex-tr-card { background: rgba(8, 28, 34, 0.72); }
.ex-tr-meta {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 8px; font-size: 12px; color: var(--st-muted); margin-bottom: 12px;
}
.ex-tr-steps {
  display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px;
}
.ex-tr-step-dot {
  min-width: 30px; height: 28px; padding: 0 8px; border-radius: 8px;
  font-size: 11.5px; font-weight: 700; font-family: var(--font-mono);
  cursor: pointer; border: 1px solid var(--st-border);
  background: transparent; color: var(--st-muted);
  display: inline-flex; align-items: center; justify-content: center; gap: 3px;
  transition: all 0.15s ease;
}
.ex-tr-step-dot.is-current {
  background: var(--st-accent, #0f766e); color: #ffffff; border-color: transparent;
}
.ex-tr-step-dot.is-done:not(.is-current) {
  border-color: rgba(16, 185, 129, 0.45); color: #059669;
  background: rgba(16, 185, 129, 0.1);
}
html.dark .ex-tr-step-dot.is-done:not(.is-current) { color: #34d399; }
.ex-tr-prompts { display: flex; flex-direction: column; gap: 8px; }
.ex-tr-rtl-row {
  display: flex; width: 100%; align-items: baseline; justify-content: flex-start;
  gap: 8px; text-align: right;
}
.ex-tr-input-row {
  display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; align-items: stretch;
}
.ex-tr-input {
  flex: 1 1 250px; min-height: 46px; border-radius: 12px; padding: 0 14px;
  font-family: var(--font-jp); font-size: 16px;
}
.ex-tr-btn {
  min-height: 42px; padding: 0 14px; border-radius: 12px; font-size: 12.5px;
  font-weight: 600; cursor: pointer; display: inline-flex; align-items: center;
  justify-content: center; gap: 6px; white-space: nowrap;
}
.ex-tr-feedback {
  margin-top: 12px; border-radius: 14px; padding: 12px 14px; font-size: 13px;
}
.ex-tr-analysis {
  margin-top: 12px; border-radius: 16px; padding: 14px 16px;
  border: 1px solid var(--st-border);
  background: var(--bs-surface-2, rgba(255,255,255,0.72));
  display: flex; flex-direction: column; gap: 12px;
}
html.dark .ex-tr-analysis { background: rgba(11, 36, 44, 0.85); }
.ex-tr-mistake-box {
  border-radius: 12px; padding: 12px 14px;
  border: 1px solid rgba(220, 38, 38, 0.32);
  background: rgba(220, 38, 38, 0.06);
}
html.dark .ex-tr-mistake-box {
  border-color: rgba(248, 113, 113, 0.35);
  background: rgba(127, 29, 29, 0.25);
}
.ex-tr-correct-box {
  border-radius: 12px; padding: 12px 14px;
  border: 1px solid rgba(16, 185, 129, 0.35);
  background: rgba(16, 185, 129, 0.08);
}
html.dark .ex-tr-correct-box {
  border-color: rgba(52, 211, 153, 0.32);
  background: rgba(6, 78, 59, 0.32);
}
.ex-tr-explain-box {
  border-radius: 12px; padding: 12px 14px;
  border: 1px solid var(--st-border);
  background: var(--bs-inset-bg, rgba(255,255,255,0.5));
}
html.dark .ex-tr-explain-box { background: rgba(6, 22, 27, 0.68); }
.ex-tr-diff-ok {
  color: #059669; font-weight: 600;
}
html.dark .ex-tr-diff-ok { color: #34d399; }
.ex-tr-diff-err {
  color: #dc2626; font-weight: 700; text-decoration: underline wavy;
  background: rgba(220, 38, 38, 0.1); border-radius: 4px; padding: 0 3px;
}
html.dark .ex-tr-diff-err { color: #fca5a5; background: rgba(220, 38, 38, 0.22); }
.ex-tr-vocab-panel {
  margin-top: 12px; border-radius: 16px; padding: 14px 16px;
  border: 1px solid var(--st-border);
  background: var(--bs-surface-2, rgba(255,255,255,0.75));
  display: flex; flex-direction: column; gap: 12px;
}
html.dark .ex-tr-vocab-panel { background: rgba(9, 31, 38, 0.88); }
.ex-tr-vocab-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 8px;
}
.ex-tr-vocab-chip {
  text-align: left; border-radius: 12px; padding: 10px 12px;
  border: 1px solid var(--st-border); cursor: pointer;
  background: var(--bs-inset-bg, rgba(255,255,255,0.65));
  transition: transform 0.12s ease, border-color 0.12s ease;
  display: flex; flex-direction: column; gap: 3px;
}
html.dark .ex-tr-vocab-chip { background: rgba(6, 22, 27, 0.72); }
.ex-tr-vocab-chip:hover, .ex-tr-vocab-chip.is-active {
  border-color: var(--st-accent, #0f766e); transform: translateY(-1px);
}
.ex-tr-hint {
  margin-top: 8px; border-radius: 12px; padding: 10px 12px; font-size: 12.5px;
  border: 1px dashed var(--st-border); color: var(--st-muted);
}
`;

html = html.slice(0, cssStart) + newCss + html.slice(cssEnd);

// 2. Replace exercise JS section cleanly (idempotent on re-runs)
const existingBankIdx = html.indexOf("\tvar EXERCISE_WORD_BANK = ");
const jsStart = existingBankIdx !== -1 ? existingBankIdx : html.indexOf("\tfunction normalizeJpForCheck(str) {");
const jsEnd = html.indexOf("\t// src/components/RuleDetailView.tsx");
if (jsStart === -1 || jsEnd === -1) throw new Error("JS markers not found: " + jsStart + " / " + jsEnd);

const newJs = `\tvar EXERCISE_WORD_BANK = ${wordBankRaw};
\tvar EXERCISE_BANK_KEYS = Object.keys(EXERCISE_WORD_BANK).sort((a, b) => b.length - a.length);
\tvar EXERCISE_PUNCT_SET = new Set(["。", "、", "？", "?", "！", "!", "・", "「", "」", "（", "）", "(", ")", " ", "　", "—", "-"]);
\tvar EXERCISE_DIGIT_VARIANTS = {
\t\t"10年間": ["10ねんかん", "じゅうねんかん"],
\t\t"2週間": ["2しゅうかん", "にしゅうかん"],
\t\t"1週間": ["1しゅうかん", "いっしゅうかん"],
\t\t"1時間": ["1じかん", "いちじかん"],
\t\t"2時間": ["2じかん", "にじかん"],
\t\t"7時半": ["7じはん", "しちじはん", "ななじはん"],
\t\t"3がつまつ": ["3がつまつ", "さんがつまつ"],
\t\t"9じ": ["9じ", "くじ"],
\t\t"30分": ["30ぷん", "さんじゅっぷん", "さんじっぷん"],
\t\t"20ページ": ["20ぺーじ", "にじゅっぺーじ"],
\t\t"3回": ["3かい", "さんかい"],
\t\t"7杯": ["7はい", "ななはい"],
\t\t"10冊": ["10さつ", "じゅっさつ", "じっさつ"],
\t\t"5冊": ["5さつ", "ごさつ"],
\t\t"50人": ["50にん", "ごじゅうにん"],
\t\t"7時": ["7じ", "しちじ", "ななじ"],
\t\t"1時": ["1じ", "いちじ"],
\t\t"朝7時に": ["あさ7じに", "あさしちじに", "あさななじに"],
\t\t"午後3時": ["ごご3じ", "ごごさんじ"],
\t\t"12時": ["12じ", "じゅうにじ"],
\t\t"1月": ["1がつ", "いちがつ"],
\t\t"7月": ["7がつ", "しちがつ", "なながつ"],
\t\t"3日": ["3にち", "みっか", "さんにち"]
\t};
\tvar ROMAJI_TO_HIRA_MAP = {
\t\txtsu: "っ", ltsu: "っ",
\t\tkya: "きゃ", kyu: "きゅ", kyo: "きょ",
\t\tsha: "しゃ", shu: "しゅ", sho: "しょ",
\t\tsya: "しゃ", syu: "しゅ", syo: "しょ",
\t\tshya: "しゃ", shyu: "しゅ", shyo: "しょ",
\t\tcha: "ちゃ", chu: "ちゅ", cho: "ちょ",
\t\ttya: "ちゃ", tyu: "ちゅ", tyo: "ちょ",
\t\tcya: "ちゃ", cyu: "ちゅ", cyo: "ちょ",
\t\tnya: "にゃ", nyu: "にゅ", nyo: "にょ",
\t\thya: "ひゃ", hyu: "ひゅ", hyo: "ひょ",
\t\tmya: "みゃ", myu: "みゅ", myo: "みょ",
\t\trya: "りゃ", ryu: "りゅ", ryo: "りょ",
\t\tgya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ",
\t\tjya: "じゃ", jyu: "じゅ", jyo: "じょ",
\t\tzya: "じゃ", zyu: "じゅ", zyo: "じょ",
\t\tbya: "びゃ", byu: "びゅ", byo: "びょ",
\t\tpya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ",
\t\tshi: "し", chi: "ち", tsu: "つ",
\t\tdzu: "づ", dji: "ぢ",
\t\tshe: "しぇ", che: "ちぇ",
\t\ttsa: "つぁ", tsi: "つぃ", tse: "つぇ", tso: "つぉ",
\t\tthi: "てぃ", dhi: "でぃ",
\t\txya: "ゃ", xyu: "ゅ", xyo: "ょ",
\t\tlya: "ゃ", lyu: "ゅ", lyo: "ょ",
\t\txtu: "っ", ltu: "っ",
\t\tka: "か", ki: "き", ku: "く", ke: "け", ko: "こ",
\t\tsa: "さ", si: "し", su: "す", se: "せ", so: "そ",
\t\tta: "た", ti: "ち", tu: "つ", te: "て", to: "と",
\t\tna: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の",
\t\tha: "は", hi: "ひ", hu: "ふ", fu: "ふ", he: "へ", ho: "ほ",
\t\tma: "ま", mi: "み", mu: "む", me: "め", mo: "も",
\t\tya: "や", yu: "ゆ", yo: "よ",
\t\tra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ",
\t\twa: "わ", wi: "うぃ", we: "うぇ", wo: "を",
\t\tga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご",
\t\tza: "ざ", zi: "じ", ji: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
\t\tda: "だ", di: "ぢ", du: "づ", de: "で", do: "ど",
\t\tba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ",
\t\tpa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ",
\t\tja: "じゃ", ju: "じゅ", jo: "じょ", je: "じぇ",
\t\tfa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ",
\t\tva: "ば", vi: "び", vu: "ぶ", ve: "べ", vo: "ぼ",
\t\txa: "ぁ", xi: "ぃ", xu: "ぅ", xe: "ぇ", xo: "ぉ",
\t\ta: "あ", i: "い", u: "う", e: "え", o: "お"
\t};
\tvar ROMAJI_PENDING_PREFIXES = new Set([
\t\t"k", "ky", "s", "sh", "sy", "shy", "t", "ts", "ty", "th", "c", "ch", "cy", "tc",
\t\t"h", "hy", "f", "m", "my", "y", "r", "ry", "w", "g", "gy", "z", "zy", "j", "jy",
\t\t"d", "dh", "dz", "dj", "b", "by", "p", "py", "v", "x", "xt", "xts", "xy", "l", "lt", "lts", "ly", "n", "ny"
\t]);
\tvar HIRA_TO_ROMAJI_DIGRAPHS = {
\t\tきゃ: "kya", きゅ: "kyu", きょ: "kyo",
\t\tしゃ: "sha", しゅ: "shu", しょ: "sho",
\t\tちゃ: "cha", ちゅ: "chu", ちょ: "cho",
\t\tにゃ: "nya", にゅ: "nyu", にょ: "nyo",
\t\tひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
\t\tみゃ: "mya", みゅ: "myu", みょ: "myo",
\t\tりゃ: "rya", りゅ: "ryu", りょ: "ryo",
\t\tぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
\t\tじゃ: "ja", じゅ: "ju", じょ: "jo",
\t\tびゃ: "bya", びゅ: "byu", びょ: "byo",
\t\tぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
\t\tふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo",
\t\tてぃ: "ti", でぃ: "di", うぃ: "wi", うぇ: "we", しぇ: "she", ちぇ: "che", じぇ: "je"
\t};
\tvar HIRA_TO_ROMAJI_MAP = {
\t\tあ: "a", い: "i", う: "u", え: "e", お: "o",
\t\tか: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
\t\tさ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
\t\tた: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
\t\tな: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
\t\tは: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
\t\tま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
\t\tや: "ya", ゆ: "yu", よ: "yo",
\t\tら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
\t\tわ: "wa", を: "wo", ん: "n",
\t\tが: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
\t\tざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
\t\tだ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
\t\tば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
\t\tぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ポ: "po", ぽ: "po"
\t};
\tvar KANA_VOWEL_CHAR = {
\t\tあ: "あ", か: "あ", さ: "あ", た: "あ", な: "あ", は: "あ", ま: "あ", や: "あ", ら: "あ", わ: "あ", が: "あ", ざ: "あ", だ: "あ", ば: "あ", ぱ: "あ", ゃ: "あ", ぁ: "あ",
\t\tい: "い", き: "い", し: "い", ち: "い", に: "い", ひ: "い", み: "い", り: "い", ぎ: "い", じ: "い", ぢ: "い", び: "い", ぴ: "い", ぃ: "い",
\t\tう: "う", く: "う", す: "う", つ: "う", ぬ: "う", ふ: "う", む: "う", ゆ: "う", る: "う", ぐ: "う", ず: "う", づ: "う", ぶ: "う", ぷ: "う", ゅ: "う", ぅ: "う",
\t\tえ: "え", け: "え", せ: "え", て: "え", ね: "え", へ: "え", め: "え", れ: "え", げ: "え", ぜ: "え", で: "え", べ: "え", ぺ: "え", ぇ: "え",
\t\tお: "お", こ: "お", そ: "お", と: "お", の: "お", ほ: "お", も: "お", よ: "お", ろ: "お", を: "お", ご: "お", ぞ: "お", ど: "お", ぼ: "お", ぽ: "お", ょ: "お", ぉ: "お"
\t};
\tfunction kataToHira(str) {
\t\treturn String(str || "").replace(/[\\u30A1-\\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
\t}
\tfunction expandChouonStr(str) {
\t\tlet out = "";
\t\tfor (let i = 0; i < str.length; i++) {
\t\t\tconst ch = str[i];
\t\t\tif (ch === "ー") {
\t\t\t\tconst prev = out[out.length - 1] || "";
\t\t\t\tconst v = KANA_VOWEL_CHAR[prev];
\t\t\t\tif (v) out += v;
\t\t\t} else {
\t\t\t\tout += ch;
\t\t\t}
\t\t}
\t\treturn out;
\t}
\tfunction canonicalPhoneticHira(str) {
\t\treturn kataToHira(String(str || ""))
\t\t\t.replace(/を/g, "お")
\t\t\t.replace(/ぢ/g, "じ")
\t\t\t.replace(/づ/g, "ず")
\t\t\t.replace(/ゐ/g, "い")
\t\t\t.replace(/ゑ/g, "え");
\t}
\tfunction collapseLongVowelsForRomaji(str) {
\t\tconst exp = expandChouonStr(canonicalPhoneticHira(str));
\t\tlet out = "";
\t\tfor (let i = 0; i < exp.length; i++) {
\t\t\tconst ch = exp[i];
\t\t\tconst prev = out[out.length - 1] || "";
\t\t\tconst prevV = KANA_VOWEL_CHAR[prev];
\t\t\tif (prevV === "お" && (ch === "う" || ch === "お")) continue;
\t\t\tif (prevV === "う" && ch === "う") continue;
\t\t\tif (prevV === "あ" && ch === "あ") continue;
\t\t\tif (prevV === "え" && ch === "え") continue;
\t\t\tout += ch;
\t\t}
\t\treturn out.replace(/てぃ/g, "ち").replace(/でぃ/g, "じ");
\t}
\tfunction normalizeAmbiguousNForRomaji(str) {
\t\treturn String(str || "")
\t\t\t.replace(/んあ/g, "な")
\t\t\t.replace(/んい/g, "に")
\t\t\t.replace(/んう/g, "ぬ")
\t\t\t.replace(/んえ/g, "ね")
\t\t\t.replace(/んお/g, "の")
\t\t\t.replace(/んや/g, "にゃ")
\t\t\t.replace(/んゆ/g, "にゅ")
\t\t\t.replace(/んよ/g, "にょ");
\t}
\tfunction hiraToRomajiSimple(hira) {
\t\tconst s = kataToHira(String(hira || ""));
\t\tlet out = "";
\t\tfor (let i = 0; i < s.length; i++) {
\t\t\tconst ch = s[i];
\t\t\tif (ch === "っ") {
\t\t\t\tconst nextPair = s.slice(i + 1, i + 3);
\t\t\t\tconst nextRom = HIRA_TO_ROMAJI_DIGRAPHS[nextPair] || HIRA_TO_ROMAJI_MAP[s[i + 1] || ""] || "";
\t\t\t\tif (nextRom) out += nextRom[0] === "c" ? "t" : nextRom[0];
\t\t\t\tcontinue;
\t\t\t}
\t\t\tif (ch === "ー" && out.length > 0) {
\t\t\t\tconst last = out[out.length - 1];
\t\t\t\tif (/[aeiou]/.test(last)) out += last;
\t\t\t\tcontinue;
\t\t\t}
\t\t\tconst pair = s.slice(i, i + 2);
\t\t\tif (HIRA_TO_ROMAJI_DIGRAPHS[pair]) {
\t\t\t\tout += HIRA_TO_ROMAJI_DIGRAPHS[pair];
\t\t\t\ti++;
\t\t\t\tcontinue;
\t\t\t}
\t\t\tout += HIRA_TO_ROMAJI_MAP[ch] ?? ch;
\t\t}
\t\treturn out;
\t}
\tfunction getPossibleOnsetsForHira(hiraSlice) {
\t\tconst s = canonicalPhoneticHira(hiraSlice);
\t\tif (!s) return [];
\t\tconst out = [];
\t\tconst ch = s[0];
\t\tif (ch === "っ" && s.length > 1) {
\t\t\tfor (const nx of getPossibleOnsetsForHira(s.slice(1))) {
\t\t\t\tif (nx) {
\t\t\t\t\tout.push((nx[0] === "c" ? "t" : nx[0]) + nx);
\t\t\t\t\tout.push(nx[0] + nx);
\t\t\t\t}
\t\t\t}
\t\t}
\t\tconst pair = s.slice(0, 2);
\t\tif (HIRA_TO_ROMAJI_DIGRAPHS[pair]) {
\t\t\tout.push(HIRA_TO_ROMAJI_DIGRAPHS[pair]);
\t\t}
\t\tconst std = HIRA_TO_ROMAJI_MAP[ch];
\t\tif (std) out.push(std);
\t\tif (ch === "し") out.push("si");
\t\tif (ch === "ち") out.push("ti");
\t\tif (ch === "つ") out.push("tu");
\t\tif (ch === "ふ") out.push("hu");
\t\tif (ch === "じ") out.push("zi", "di");
\t\tif (ch === "ず") out.push("du");
\t\tif (ch === "を" || ch === "お") out.push("wo", "o");
\t\tif (ch === "は" || ch === "わ") out.push("ha", "wa");
\t\tif (ch === "へ" || ch === "え") out.push("he", "e");
\t\tif (ch === "ん") {
\t\t\tout.push("n", "nn");
\t\t\tif (s[1] && "ばびぶべぼぱぴぷぺぽまみむめも".includes(s[1])) out.push("m");
\t\t}
\t\tif (pair === "しゃ") out.push("sya");
\t\tif (pair === "しゅ") out.push("syu");
\t\tif (pair === "しょ") out.push("syo");
\t\tif (pair === "ちゃ") out.push("tya", "cya");
\t\tif (pair === "ちゅ") out.push("tyu", "cyu");
\t\tif (pair === "ちょ") out.push("tyo", "cyo");
\t\tif (pair === "じゃ") out.push("jya", "zya");
\t\tif (pair === "じゅ") out.push("jyu", "zyu");
\t\tif (pair === "じょ") out.push("jyo", "zyo");
\t\treturn out;
\t}
\tfunction romajiChunkToHira(chunk, keepTrailingPartial = false) {
\t\tlet s = String(chunk || "")
\t\t\t.normalize("NFKC")
\t\t\t.toLowerCase()
\t\t\t.replace(/[āâ]/g, "aa")
\t\t\t.replace(/[īî]/g, "ii")
\t\t\t.replace(/[ūû]/g, "uu")
\t\t\t.replace(/[ēê]/g, "ee")
\t\t\t.replace(/[ōô]/g, "ou");
\t\tlet out = "";
\t\tlet pending = "";
\t\tlet pendingN = false;
\t\tlet pendingM = false;
\t\tlet i = 0;
\t\twhile (i < s.length) {
\t\t\tconst ch = s[i];
\t\t\tif (ch === "'" || ch === "’") {
\t\t\t\ti++;
\t\t\t\tcontinue;
\t\t\t}
\t\t\tif (ch === "-") {
\t\t\t\tif (out.length > 0 && /[ぁ-ん]/.test(out[out.length - 1])) {
\t\t\t\t\tout += "ー";
\t\t\t\t}
\t\t\t\ti++;
\t\t\t\tcontinue;
\t\t\t}
\t\t\tif (!/[a-z]/.test(ch)) {
\t\t\t\tout += ch;
\t\t\t\ti++;
\t\t\t\tcontinue;
\t\t\t}
\t\t\tif (s.startsWith("tch", i) || s.startsWith("tts", i) || s.startsWith("cch", i)) {
\t\t\t\tout += "っ";
\t\t\t\ti++;
\t\t\t\tcontinue;
\t\t\t}
\t\t\tif (i + 1 < s.length && s[i] === s[i + 1] && !"aeiounm".includes(ch) && /[a-z]/.test(s[i + 1])) {
\t\t\t\tout += "っ";
\t\t\t\ti++;
\t\t\t\tcontinue;
\t\t\t}
\t\t\tif (ch === "m") {
\t\t\t\tconst next = s[i + 1] || "";
\t\t\t\tif (next === "b" || next === "p") {
\t\t\t\t\tout += "ん";
\t\t\t\t\ti++;
\t\t\t\t\tcontinue;
\t\t\t\t}
\t\t\t\tif (keepTrailingPartial && next === "") {
\t\t\t\t\tpending = "m";
\t\t\t\t\tpendingM = true;
\t\t\t\t\tbreak;
\t\t\t\t}
\t\t\t}
\t\t\tif (ch === "n") {
\t\t\t\tconst next = s[i + 1] || "";
\t\t\t\tif (next === "'" || next === "’") {
\t\t\t\t\tout += "ん";
\t\t\t\t\ti += 2;
\t\t\t\t\tcontinue;
\t\t\t\t}
\t\t\t\tif (next === "n") {
\t\t\t\t\tconst after = s[i + 2] || "";
\t\t\t\t\tif (keepTrailingPartial && after === "") {
\t\t\t\t\t\tout += "ん";
\t\t\t\t\t\tpending = "n";
\t\t\t\t\t\tpendingN = true;
\t\t\t\t\t\tbreak;
\t\t\t\t\t}
\t\t\t\t\tif (after && "aiueoy".includes(after)) {
\t\t\t\t\t\tout += "ん";
\t\t\t\t\t\ti += 1;
\t\t\t\t\t\tcontinue;
\t\t\t\t\t}
\t\t\t\t\tout += "ん";
\t\t\t\t\ti += after === "'" || after === "’" ? 3 : 2;
\t\t\t\t\tcontinue;
\t\t\t\t}
\t\t\t\tif (next === "") {
\t\t\t\t\tif (keepTrailingPartial) {
\t\t\t\t\t\tpending = "n";
\t\t\t\t\t\tpendingN = true;
\t\t\t\t\t\tbreak;
\t\t\t\t\t}
\t\t\t\t\tout += "ん";
\t\t\t\t\ti++;
\t\t\t\t\tcontinue;
\t\t\t\t}
\t\t\t\tif (!"aiueoyn".includes(next)) {
\t\t\t\t\tout += "ん";
\t\t\t\t\ti++;
\t\t\t\t\tcontinue;
\t\t\t\t}
\t\t\t}
\t\t\tlet matched = false;
\t\t\tfor (let len = 4; len >= 1; len--) {
\t\t\t\tconst sub = s.slice(i, i + len);
\t\t\t\tif (sub.length === len && ROMAJI_TO_HIRA_MAP[sub]) {
\t\t\t\t\tout += ROMAJI_TO_HIRA_MAP[sub];
\t\t\t\t\ti += len;
\t\t\t\t\tmatched = true;
\t\t\t\t\tbreak;
\t\t\t\t}
\t\t\t}
\t\t\tif (!matched) {
\t\t\t\tconst rem = s.slice(i);
\t\t\t\tif (keepTrailingPartial && rem.length <= 3 && ROMAJI_PENDING_PREFIXES.has(rem)) {
\t\t\t\t\tpending = rem;
\t\t\t\t\tbreak;
\t\t\t\t}
\t\t\t\tout += ch;
\t\t\t\ti++;
\t\t\t}
\t\t}
\t\treturn { hira: out, pending, pendingN, pendingM };
\t}
\tfunction convertMixedInputToHira(raw, keepTrailingPartial = false, targetHasLiteralAscii = false) {
\t\tconst normRaw = String(raw || "")
\t\t\t.normalize("NFKC")
\t\t\t.replace(/\\[([^\\]]*)\\]/g, "");
\t\tconst parts = normRaw.split(/([\\s\\u3000。、．，！？!?・「」『』()（）"'—]+)/).filter(Boolean);
\t\tconst nonPunctParts = parts.filter((p) => !/^[\\s\\u3000。、．，！？!?・「」『』()（）"'—]+$/.test(p));
\t\tlet hiraOut = "";
\t\tlet pending = "";
\t\tlet pendingN = false;
\t\tlet pendingM = false;
\t\tlet hasRomaji = false;
\t\tfor (let idx = 0; idx < nonPunctParts.length; idx++) {
\t\t\tconst rawPart = nonPunctParts[idx];
\t\t\tconst part = targetHasLiteralAscii ? rawPart.replace(/JLPT|AI|N4|jlpt|n4/g, " $& ").trim() : rawPart;
\t\t\tconst isLast = idx === nonPunctParts.length - 1;
\t\t\tconst subParts = part.split(/\\s+/).filter(Boolean);
\t\t\tfor (let spIdx = 0; spIdx < subParts.length; spIdx++) {
\t\t\t\tconst segs = subParts[spIdx].match(/(?:N4|n4|[A-Za-zōūāīēâîûêôŌŪĀĪĒ'\\-]+|[^A-Za-zōūāīēâîûêôŌŪĀĪĒ'\\-]+)/g) || [];
\t\t\t\tconst isLastSub = isLast && spIdx === subParts.length - 1;
\t\t\t\tfor (let sIdx = 0; sIdx < segs.length; sIdx++) {
\t\t\t\t\tconst seg = segs[sIdx];
\t\t\t\t\tconst isLastSeg = isLastSub && sIdx === segs.length - 1;
\t\t\t\t\tif (/^(?:n4|[A-Za-zōūāīēâîûêôŌŪĀĪĒ'\\-]+)$/i.test(seg)) {
\t\t\t\t\t\tconst lower = seg.toLowerCase();
\t\t\t\t\t\tif (targetHasLiteralAscii && (lower === "ai" || lower === "jlpt" || lower === "n4")) {
\t\t\t\t\t\t\thiraOut += lower;
\t\t\t\t\t\t\thasRomaji = true;
\t\t\t\t\t\t\tcontinue;
\t\t\t\t\t\t}
\t\t\t\t\t\tif (/[A-Za-zōūāīēâîûêôŌŪĀĪĒ]/.test(seg)) hasRomaji = true;
\t\t\t\t\t\tconst res = romajiChunkToHira(seg, keepTrailingPartial && isLastSeg);
\t\t\t\t\t\thiraOut += res.hira;
\t\t\t\t\t\tif (isLastSeg) {
\t\t\t\t\t\t\tpending = res.pending;
\t\t\t\t\t\t\tpendingN = res.pendingN;
\t\t\t\t\t\t\tpendingM = res.pendingM;
\t\t\t\t\t\t}
\t\t\t\t\t} else {
\t\t\t\t\t\tlet jpSeg = seg;
\t\t\t\t\t\tif (/[\\u4e00-\\u9faf\\u3400-\\u4dbf]/.test(jpSeg)) {
\t\t\t\t\t\t\tconst toks = tokenizeExerciseSentence(jpSeg);
\t\t\t\t\t\t\tjpSeg = toks.map((t) => t.r || t.w).join("");
\t\t\t\t\t\t}
\t\t\t\t\t\thiraOut += kataToHira(jpSeg);
\t\t\t\t\t}
\t\t\t\t}
\t\t\t}
\t\t}
\t\treturn { hira: hiraOut, pending, pendingN, pendingM, hasRomaji };
\t}
\tfunction tokenizeExerciseSentence(rawJp) {
\t\tconst clean = String(rawJp || "").replace(/\\[([^\\]]+)\\]/g, "").replace(/（[^）]*）/g, "").trim();
\t\tconst out = [];
\t\tlet i = 0;
\t\twhile (i < clean.length) {
\t\t\tconst ch = clean[i];
\t\t\tif (EXERCISE_PUNCT_SET.has(ch)) {
\t\t\t\ti++;
\t\t\t\tcontinue;
\t\t\t}
\t\t\tlet matched = null;
\t\t\tfor (let kIdx = 0; kIdx < EXERCISE_BANK_KEYS.length; kIdx++) {
\t\t\t\tconst k = EXERCISE_BANK_KEYS[kIdx];
\t\t\t\tif (clean.startsWith(k, i)) {
\t\t\t\t\tmatched = k;
\t\t\t\t\tbreak;
\t\t\t\t}
\t\t\t}
\t\t\tif (matched) {
\t\t\t\tconst tuple = EXERCISE_WORD_BANK[matched];
\t\t\t\tout.push({
\t\t\t\t\tw: matched,
\t\t\t\t\tr: tuple[0],
\t\t\t\t\tro: matched === "JLPT" ? "jlpt" : matched === "N4" ? "n4" : matched === "AI" ? "ai" : tuple[1],
\t\t\t\t\ten: tuple[2],
\t\t\t\t\tur: tuple[3],
\t\t\t\t\tsd: tuple[4],
\t\t\t\t\tpos: tuple[5]
\t\t\t\t});
\t\t\t\ti += matched.length;
\t\t\t} else {
\t\t\t\tlet j = i + 1;
\t\t\t\twhile (j < clean.length && !EXERCISE_PUNCT_SET.has(clean[j])) {
\t\t\t\t\tlet found = false;
\t\t\t\t\tfor (let kIdx = 0; kIdx < EXERCISE_BANK_KEYS.length; kIdx++) {
\t\t\t\t\t\tif (clean.startsWith(EXERCISE_BANK_KEYS[kIdx], j)) { found = true; break; }
\t\t\t\t\t}
\t\t\t\t\tif (found) break;
\t\t\t\t\tj++;
\t\t\t\t}
\t\t\t\tconst unk = clean.slice(i, j);
\t\t\t\tout.push({ w: unk, r: unk, ro: "", en: "", ur: "", sd: "", pos: "Word" });
\t\t\t\ti = j;
\t\t\t}
\t\t}
\t\treturn out;
\t}
\tfunction normalizeJpForCheck(str) {
\t\treturn String(str || "")
\t\t\t.normalize("NFKC")
\t\t\t.replace(/\\[([^\\]]*)\\]/g, "")
\t\t\t.replace(/[\\s\\u3000。、．，！？!?・「」『』()（）"'\\-—]/g, "")
\t\t\t.replace(/[A-Z]/g, (c) => c.toLowerCase())
\t\t\t.trim();
\t}
\tfunction buildHiraVariantsFromToks(toks) {
\t\tlet acc = [""];
\t\tconst pushChoices = (choices) => {
\t\t\tconst uniq = Array.from(new Set(choices));
\t\t\tconst next = [];
\t\t\tfor (const prefix of acc) {
\t\t\t\tfor (const c of uniq) {
\t\t\t\t\tif (next.length < 48) next.push(prefix + c);
\t\t\t\t}
\t\t\t}
\t\t\tacc = next;
\t\t};
\t\tfor (const t of toks) {
\t\t\tconst base = canonicalPhoneticHira(normalizeJpForCheck(t.r || t.w));
\t\t\tconst opts = [base];
\t\t\tif (base.includes("ー")) {
\t\t\t\topts.push(expandChouonStr(base));
\t\t\t\topts.push(base.replace(/ー/g, ""));
\t\t\t}
\t\t\tif (t.w === "は") opts.push("は", "わ");
\t\t\telse if (t.w === "へ") opts.push("へ", "え");
\t\t\telse if (base.includes("わ") && (t.w.endsWith("は") || t.w.includes("ては") || t.w.includes("では") || t.w.includes("には") || t.w.includes("とは"))) {
\t\t\t\topts.push(base.replace(/わ/g, "は"));
\t\t\t} else if (t.w.includes("は") && base.includes("は") && (t.pos === "Grammar" || t.w === "こんにちは" || t.w === "こんばんは")) {
\t\t\t\topts.push(base.replace(/は/g, "わ"));
\t\t\t}
\t\t\tif (t.w === "AI" || t.w === "JLPT" || t.w === "N4") {
\t\t\t\topts.push(t.w.toLowerCase());
\t\t\t}
\t\t\tif (EXERCISE_DIGIT_VARIANTS[t.w]) {
\t\t\t\tconst dVars = Array.isArray(EXERCISE_DIGIT_VARIANTS[t.w]) ? EXERCISE_DIGIT_VARIANTS[t.w] : [EXERCISE_DIGIT_VARIANTS[t.w]];
\t\t\t\tdVars.forEach((dv) => opts.push(canonicalPhoneticHira(dv)));
\t\t\t}
\t\t\tif (base.includes("ん") && /[あいうえおやゆよ]/.test(base)) {
\t\t\t\tconst amb = normalizeAmbiguousNForRomaji(base);
\t\t\t\tif (amb !== base) opts.push(amb);
\t\t\t}
\t\t\tconst finalOpts = [];
\t\t\tfor (const o of opts) {
\t\t\t\tfinalOpts.push(o);
\t\t\t\tif (o.includes("てぃ")) finalOpts.push(o.replace(/てぃ/g, "ち"));
\t\t\t\tif (o.includes("でぃ")) finalOpts.push(o.replace(/でぃ/g, "じ"));
\t\t\t\tif (o.includes("ー")) {
\t\t\t\t\tfinalOpts.push(expandChouonStr(o));
\t\t\t\t\tfinalOpts.push(o.replace(/ー/g, ""));
\t\t\t\t}
\t\t\t}
\t\t\tpushChoices(finalOpts);
\t\t}
\t\treturn Array.from(new Set(acc)).filter(Boolean);
\t}
\tfunction getAcceptedJpForms(jp) {
\t\tconst raw = String(jp || "").replace(/\\[([^\\]]+)\\]/g, "").trim();
\t\tconst rawForms = /* @__PURE__ */ new Set([raw]);
\t\tconst parenMatch = raw.match(/([^\\s、。]*)（([^）]+)）/);
\t\tif (parenMatch) {
\t\t\trawForms.add(raw.replace(/（[^）]+）/g, ""));
\t\t\trawForms.add(raw.replace(/[^\\s、。]*（([^）]+)）/, "$1"));
\t\t}
\t\tconst variants = [];
\t\tconst seenNorm = /* @__PURE__ */ new Set();
\t\tfor (const rf of rawForms) {
\t\t\tconst norm = normalizeJpForCheck(rf);
\t\t\tconst toks = tokenizeExerciseSentence(rf);
\t\t\tconst hira = normalizeJpForCheck(toks.map((t) => t.r || t.w).join(""));
\t\t\tconst hiraVariants = buildHiraVariantsFromToks(toks);
\t\t\tconst collapsedSet = new Set();
\t\t\tfor (const hv of hiraVariants) {
\t\t\t\tconst c = collapseLongVowelsForRomaji(hv);
\t\t\t\tcollapsedSet.add(c);
\t\t\t\tcollapsedSet.add(normalizeAmbiguousNForRomaji(c));
\t\t\t}
\t\t\tconst collapsedVariants = Array.from(collapsedSet);
\t\t\tif (norm && !seenNorm.has(norm)) {
\t\t\t\tseenNorm.add(norm);
\t\t\t\tvariants.push({
\t\t\t\t\tnorm,
\t\t\t\t\thira: hira || norm,
\t\t\t\t\thiraVariants: hiraVariants.length ? hiraVariants : [canonicalPhoneticHira(hira || norm)],
\t\t\t\t\tcollapsedVariants,
\t\t\t\t\ttoks
\t\t\t\t});
\t\t\t}
\t\t}
\t\treturn variants;
\t}
\tfunction getAcceptedJpVariants(jp) {
\t\treturn getAcceptedJpForms(jp).map((v) => v.norm);
\t}
\tfunction extractCorePatternTokens(rule) {
\t\tconst rawKana = String(rule?.kana || rule?.pattern || "").replace(/\\([^)]*\\)/g, "");
\t\treturn rawKana
\t\t\t.split(/[\\/・,、]/)
\t\t\t.map((p) => p.replace(/[～〜~\\s\\u3000・()]/g, "").trim())
\t\t\t.filter((p) => p.length >= 2 && !/^[A-Za-z0-9\\-]+$/.test(p));
\t}
\tfunction isPendingMatchAgainstTarget(hiraStr, pending, pendingN, pendingM, targetHira) {
\t\tif (!pending) return targetHira.startsWith(hiraStr);
\t\tif (pendingN) {
\t\t\tif (targetHira.startsWith(hiraStr + "ん")) return true;
\t\t\tif (targetHira.startsWith(hiraStr)) {
\t\t\t\tconst rem = targetHira.slice(hiraStr.length);
\t\t\t\tif (rem && getPossibleOnsetsForHira(rem).some((o) => o.startsWith("n"))) return true;
\t\t\t}
\t\t\treturn false;
\t\t}
\t\tif (pendingM) {
\t\t\tif (targetHira.startsWith(hiraStr + "ん")) return true;
\t\t\tif (targetHira.startsWith(hiraStr)) {
\t\t\t\tconst rem = targetHira.slice(hiraStr.length);
\t\t\t\tif (rem && getPossibleOnsetsForHira(rem).some((o) => o.startsWith("m"))) return true;
\t\t\t}
\t\t\treturn false;
\t\t}
\t\tif (!targetHira.startsWith(hiraStr)) return false;
\t\tconst rem = targetHira.slice(hiraStr.length);
\t\tif (!rem) return false;
\t\tconst onsets = getPossibleOnsetsForHira(rem);
\t\treturn onsets.some((o) => o.startsWith(pending));
\t}
\tfunction analyzeExerciseAttempt(inputText, ex, rule, forceCheck = false, isComposing = false) {
\t\tconst raw = String(inputText || "");
\t\tconst userNorm = normalizeJpForCheck(raw);
\t\tif (!userNorm) return { phase: "idle" };
\t\tconst targetHasAscii = /[A-Za-z]/.test(String(ex.jp || ""));
\t\tconst forms = getAcceptedJpForms(ex.jp);
\t\tif (isComposing && !forceCheck) {
\t\t\treturn {
\t\t\t\tphase: "typing",
\t\t\t\tmatchedCount: 0,
\t\t\t\ttargetLen: forms[0]?.norm.length || 0,
\t\t\t\tcomposingHint: true
\t\t\t};
\t\t}
\t\t// 1. Exact Japanese (Kanji+Kana) match
\t\tfor (const f of forms) {
\t\t\tif (userNorm === f.norm) {
\t\t\t\treturn { phase: "correct", matchedByReading: false, matchedByRomaji: false, targetNorm: f.norm };
\t\t\t}
\t\t}
\t\t// 2. Convert input (Romaji, Kana, or mixed Kanji+Kana+Romaji) to Hiragana reading
\t\tconst convFull = convertMixedInputToHira(raw, false, targetHasAscii);
\t\tconst userPhonetic = canonicalPhoneticHira(normalizeJpForCheck(convFull.hira));
\t\tconst userExpanded = expandChouonStr(userPhonetic);
\t\tconst userCollapsed = collapseLongVowelsForRomaji(userPhonetic);
\t\tconst userCollapsedLoose = normalizeAmbiguousNForRomaji(userCollapsed);
\t\tconst isRomajiMode = convFull.hasRomaji;
\t\tfor (const f of forms) {
\t\t\tif (f.hiraVariants.includes(userPhonetic) || f.hiraVariants.includes(userExpanded)) {
\t\t\t\treturn {
\t\t\t\t\tphase: "correct",
\t\t\t\t\tmatchedByReading: true,
\t\t\t\t\tmatchedByRomaji: isRomajiMode,
\t\t\t\t\ttargetNorm: f.norm
\t\t\t\t};
\t\t\t}
\t\t\tif (isRomajiMode && (f.collapsedVariants.includes(userCollapsed) || f.collapsedVariants.includes(userCollapsedLoose))) {
\t\t\t\treturn {
\t\t\t\t\tphase: "correct",
\t\t\t\t\tmatchedByReading: true,
\t\t\t\t\tmatchedByRomaji: true,
\t\t\t\t\ttargetNorm: f.norm
\t\t\t\t};
\t\t\t}
\t\t}
\t\t// 3. Live typing prefix check (supports Kanji, Hiragana, AND live Romaji typing!)
\t\tif (!forceCheck) {
\t\t\tconst convLive = convertMixedInputToHira(raw, true, targetHasAscii);
\t\t\tconst livePhonetic = canonicalPhoneticHira(normalizeJpForCheck(convLive.hira));
\t\t\tconst liveExpanded = expandChouonStr(livePhonetic);
\t\t\tconst liveCollapsed = collapseLongVowelsForRomaji(livePhonetic);
\t\t\tconst liveCollapsedLoose = normalizeAmbiguousNForRomaji(liveCollapsed);
\t\t\tfor (const f of forms) {
\t\t\t\tif (!isRomajiMode && f.norm.startsWith(userNorm)) {
\t\t\t\t\treturn {
\t\t\t\t\t\tphase: "typing",
\t\t\t\t\t\tmatchedCount: userNorm.length,
\t\t\t\t\t\ttargetLen: f.norm.length,
\t\t\t\t\t\tdetectedScript: "jp"
\t\t\t\t\t};
\t\t\t\t}
\t\t\t\tif (targetHasAscii && (f.hiraVariants.some((hv) => hv.startsWith(userNorm)) || f.collapsedVariants.some((cv) => cv.startsWith(userNorm)))) {
\t\t\t\t\treturn {
\t\t\t\t\t\tphase: "typing",
\t\t\t\t\t\tmatchedCount: userNorm.length,
\t\t\t\t\t\ttargetLen: f.hiraVariants[0]?.length || f.norm.length,
\t\t\t\t\t\tdetectedScript: "romaji"
\t\t\t\t\t};
\t\t\t\t}
\t\t\t\tconst matchedHiraPrefix = f.hiraVariants.find((hv) =>
\t\t\t\t\tisPendingMatchAgainstTarget(livePhonetic, convLive.pending, convLive.pendingN, convLive.pendingM, hv) ||
\t\t\t\t\t(liveExpanded !== livePhonetic && isPendingMatchAgainstTarget(liveExpanded, convLive.pending, convLive.pendingN, convLive.pendingM, hv))
\t\t\t\t);
\t\t\t\tif (matchedHiraPrefix) {
\t\t\t\t\treturn {
\t\t\t\t\t\tphase: "typing",
\t\t\t\t\t\tmatchedCount: livePhonetic.length,
\t\t\t\t\t\ttargetLen: matchedHiraPrefix.length,
\t\t\t\t\t\tdetectedScript: isRomajiMode ? "romaji" : "kana"
\t\t\t\t\t};
\t\t\t\t}
\t\t\t\tif (isRomajiMode && f.collapsedVariants.some((cv) =>
\t\t\t\t\tisPendingMatchAgainstTarget(liveCollapsed, convLive.pending, convLive.pendingN, convLive.pendingM, cv) ||
\t\t\t\t\t(liveCollapsedLoose !== liveCollapsed && isPendingMatchAgainstTarget(liveCollapsedLoose, convLive.pending, convLive.pendingN, convLive.pendingM, cv))
\t\t\t\t)) {
\t\t\t\t\treturn {
\t\t\t\t\t\tphase: "typing",
\t\t\t\t\t\tmatchedCount: liveCollapsed.length,
\t\t\t\t\t\ttargetLen: f.collapsedVariants[0]?.length || f.hira.length,
\t\t\t\t\t\tdetectedScript: "romaji"
\t\t\t\t\t};
\t\t\t\t}
\t\t\t}
\t\t}
\t\t// 4. Mistake / incomplete analysis (works seamlessly for Kanji, Kana, and Romaji)
\t\tconst useReadingCompare = isRomajiMode || /^[\\u3040-\\u309f\\u30a0-\\u30ff\\u30fc0-9A-Za-z]+$/.test(userNorm);
\t\tconst userCompareStr = useReadingCompare ? userExpanded : userNorm;
\t\tconst primary = forms[0] || { norm: "", hira: "", hiraVariants: [""], toks: [] };
\t\tlet bestForm = primary;
\t\tlet bestCompare = useReadingCompare ? (primary.hiraVariants[0] || primary.hira) : primary.norm;
\t\tlet bestDiffIdx = -1;
\t\tfor (const f of forms) {
\t\t\tconst candidates = useReadingCompare ? f.hiraVariants : [f.norm];
\t\t\tfor (const candStr of candidates) {
\t\t\t\tlet d = 0;
\t\t\t\twhile (d < userCompareStr.length && d < candStr.length && userCompareStr[d] === candStr[d]) d++;
\t\t\t\tif (d > bestDiffIdx) {
\t\t\t\t\tbestDiffIdx = d;
\t\t\t\t\tbestForm = f;
\t\t\t\t\tbestCompare = candStr;
\t\t\t\t}
\t\t\t}
\t\t}
\t\tconst diffIdx = Math.max(0, bestDiffIdx);
\t\tconst matchedPrefix = userCompareStr.slice(0, diffIdx);
\t\tconst wrongPart = userCompareStr.slice(diffIdx);
\t\tconst expectedChunk = bestCompare.slice(diffIdx, Math.min(bestCompare.length, diffIdx + 14));
\t\tconst isIncompleteOnly = diffIdx === userCompareStr.length && userCompareStr.length < bestCompare.length;
\t\tconst fmtVal = (s) => isRomajiMode && s ? \`\${s} (\${hiraToRomajiSimple(s)})\` : s;
\t\tconst reasonsEn = [];
\t\tconst reasonsUr = [];
\t\tconst reasonsSd = [];
\t\tif (isIncompleteOnly) {
\t\t\tconst rem = bestCompare.slice(diffIdx);
\t\t\treasonsEn.push(\`Incomplete translation — still missing: 「\${fmtVal(rem)}」.\`);
\t\t\treasonsUr.push(\`جملہ ابھی نامکمل ہے — آگے 「\${fmtVal(rem)}」 باقی ہے۔\`);
\t\t\treasonsSd.push(\`جملو اڃا اڻپورو آهي — اڳيان 「\${fmtVal(rem)}」 باقي آهي.\`);
\t\t} else {
\t\t\tconst wrongLead = wrongPart.slice(0, 6);
\t\t\tconst expLead = expectedChunk.slice(0, 6);
\t\t\treasonsEn.push(\`Mismatch at character \${diffIdx + 1}: you typed 「\${fmtVal(wrongLead)}」, expected 「\${expLead ? fmtVal(expLead) : "(end)"}」.\`);
\t\t\treasonsUr.push(\`غلطی کی جگہ: آپ نے 「\${fmtVal(wrongLead)}」 لکھا جبکہ یہاں 「\${expLead ? fmtVal(expLead) : "(اختتام)"}」 ہونا چاہیے۔\`);
\t\t\treasonsSd.push(\`غلطي جي جاءِ: اوهان 「\${fmtVal(wrongLead)}」 لکيو، جتي 「\${expLead ? fmtVal(expLead) : "(پڄاڻي)"}」 هجڻ گهرجي.\`);
\t\t}
\t\tconst particles = ["は", "わ", "が", "を", "お", "に", "へ", "え", "で", "と", "も", "の", "から", "まで", "より", "しか", "ほど"];
\t\tconst strictParticles = ["は", "が", "を", "に", "へ", "で", "と", "も", "の", "から", "まで", "より", "しか", "ほど"];
\t\tconst targetParticles = (bestForm.toks || []).filter((t) => t.pos === "Particle" && strictParticles.includes(t.w));
\t\tconst firstWrongCh = wrongPart[0] || "";
\t\tconst firstExpCh = expectedChunk[0] || "";
\t\tif (!isIncompleteOnly && (particles.includes(firstWrongCh) || particles.includes(firstExpCh))) {
\t\t\treasonsEn.push(\`Particle error: expected 「\${fmtVal(firstExpCh || "—")}」 instead of 「\${fmtVal(firstWrongCh || "—")}」.\`);
\t\t\treasonsUr.push(\`پارٹیکل کی غلطی: 「\${fmtVal(firstWrongCh || "—")}」 کی بجائے 「\${fmtVal(firstExpCh || "—")}」 استعمال کریں۔\`);
\t\t\treasonsSd.push(\`پارٽيڪل جي غلطي: 「\${fmtVal(firstWrongCh || "—")}」 جي بدران 「\${fmtVal(firstExpCh || "—")}」 استعمال ڪريو.\`);
\t\t} else if (targetParticles.length > 0) {
\t\t\tconst missingP = targetParticles.find((t) => {
\t\t\t\tif (t.w === "は") return !userExpanded.includes("は") && !userExpanded.includes("わ");
\t\t\t\tif (t.w === "へ") return !userExpanded.includes("へ") && !userExpanded.includes("え");
\t\t\t\tif (t.w === "を") return !userExpanded.includes("を") && !userExpanded.includes("お");
\t\t\t\treturn !userExpanded.includes(t.r || t.w);
\t\t\t});
\t\t\tif (missingP && userCompareStr.length >= 4) {
\t\t\t\treasonsEn.push(\`Check required particle 「\${missingP.w}」 (\${hiraToRomajiSimple(missingP.r || missingP.w)}) in this sentence.\`);
\t\t\t\treasonsUr.push(\`اس جملے میں پارٹیکل 「\${missingP.w}」 کا صحیح استعمال چیک کریں۔\`);
\t\t\t\treasonsSd.push(\`هن جملي ۾ پارٽيڪل 「\${missingP.w}」 جو صحيح استعمال چيڪ ڪريو.\`);
\t\t\t}
\t\t}
\t\tconst coreTokens = extractCorePatternTokens(rule);
\t\tconst expectedGrammarTok = coreTokens.find((k) => bestForm.norm.includes(k));
\t\tif (expectedGrammarTok && !userNorm.includes(expectedGrammarTok) && !userExpanded.includes(canonicalPhoneticHira(expectedGrammarTok)) && userCompareStr.length >= 4) {
\t\t\treasonsEn.push(\`Grammar pattern check: include 「\${expectedGrammarTok}」 (\${formatCleanPattern$Detail(rule.pattern)}).\`);
\t\t\treasonsUr.push(\`گرامر پیٹرن 「\${expectedGrammarTok}」 کا صحیح استعمال شامل کریں۔\`);
\t\t\treasonsSd.push(\`گرامر پيٽرن 「\${expectedGrammarTok}」 جو صحيح استعمال شامل ڪريو.\`);
\t\t}
\t\tconst endings = ["ませんでした", "ません", "ました", "ます", "でした", "です", "ない", "だった", "だ"];
\t\tconst targetEnd = endings.find((e) => bestForm.norm.endsWith(e));
\t\tif (targetEnd && userCompareStr.length >= 5 && !userExpanded.endsWith(targetEnd) && !isIncompleteOnly) {
\t\t\treasonsEn.push(\`Ending/tense note: sentence ends with 「\${fmtVal(targetEnd)}」.\`);
\t\t\treasonsUr.push(\`جملے کے آخر میں 「\${fmtVal(targetEnd)}」 (زمانہ / ادب) آئے گا۔\`);
\t\t\treasonsSd.push(\`جملي جي پڄاڻي 「\${fmtVal(targetEnd)}」 سان ٿيندي.\`);
\t\t}
\t\treturn {
\t\t\tphase: "mistake",
\t\t\tmatchedPrefix,
\t\t\twrongPart,
\t\t\texpectedChunk,
\t\t\tisIncompleteOnly,
\t\t\tdetectedRomaji: isRomajiMode,
\t\t\treasonsEn,
\t\t\treasonsUr,
\t\t\treasonsSd
\t\t};
\t}
\tfunction evaluateJpTranslation(input, targetJp) {
\t\tconst raw = String(input || "");
\t\tconst userNorm = normalizeJpForCheck(raw);
\t\tif (!userNorm) return "empty";
\t\tconst targetHasAscii = /[A-Za-z]/.test(String(targetJp || ""));
\t\tconst forms = getAcceptedJpForms(targetJp);
\t\tfor (const f of forms) {
\t\t\tif (userNorm === f.norm) return "correct";
\t\t}
\t\tconst convFull = convertMixedInputToHira(raw, false, targetHasAscii);
\t\tconst userPhonetic = canonicalPhoneticHira(normalizeJpForCheck(convFull.hira));
\t\tconst userExpanded = expandChouonStr(userPhonetic);
\t\tconst userCollapsed = collapseLongVowelsForRomaji(userPhonetic);
\t\tconst userCollapsedLoose = normalizeAmbiguousNForRomaji(userCollapsed);
\t\tfor (const f of forms) {
\t\t\tif (f.hiraVariants.includes(userPhonetic) || f.hiraVariants.includes(userExpanded)) return "correct";
\t\t\tif (convFull.hasRomaji && (f.collapsedVariants.includes(userCollapsed) || f.collapsedVariants.includes(userCollapsedLoose))) return "correct";
\t\t}
\t\treturn "wrong";
\t}
\tfunction SpeakerIcon({ className = "h-4 w-4" }) {
\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
\t\t\tviewBox: "0 0 24 24",
\t\t\tfill: "none",
\t\t\tstroke: "currentColor",
\t\t\tstrokeWidth: "2",
\t\t\tstrokeLinecap: "round",
\t\t\tstrokeLinejoin: "round",
\t\t\tclassName,
\t\t\t"aria-hidden": "true",
\t\t\tchildren: [
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }),
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M15.54 8.46a5 5 0 0 1 0 7.07" }),
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M19.07 4.93a10 10 0 0 1 0 14.14" })
\t\t\t]
\t\t});
\t}
\tfunction ExerciseVocabTranslationPanel({ ex, showEn, showUr, showSd, showFurigana }) {
\t\tconst tokens = (0, import_react.useMemo)(() => tokenizeExerciseSentence(ex?.jp || ""), [ex?.jp]);
\t\tconst [selectedIdx, setSelectedIdx] = (0, import_react.useState)(null);
\t\t(0, import_react.useEffect)(() => {
\t\t\tsetSelectedIdx(null);
\t\t}, [ex?.jp]);
\t\tconst selectedTok = selectedIdx !== null ? tokens[selectedIdx] : null;
\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\tclassName: "ex-tr-vocab-panel",
\t\t\tchildren: [
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "flex flex-wrap items-center justify-between gap-2",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\tclassName: "text-[11px] font-bold uppercase tracking-wider studio-subtle",
\t\t\t\t\t\t\tchildren: "Sentence Vocab & Translation · جملے کے الفاظ اور ترجمہ"
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\tonClick: () => speakExerciseJapanese(ex.jp),
\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeakerIcon, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Listen Sentence" })]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-correct-box space-y-2",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\tclassName: "text-[11px] font-bold uppercase tracking-wider studio-success-text",
\t\t\t\t\t\t\tchildren: "Full Sentence Translation · جملے کا مکمل ترجمہ"
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
\t\t\t\t\t\t\tclassName: "text-lg font-bold studio-text",
\t\t\t\t\t\t\tchildren: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RubyText, { text: ex.jp, showFurigana })
\t\t\t\t\t\t}),
\t\t\t\t\t\tshowEn && ex.en && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-xs font-medium studio-text-body", children: ex.en }),
\t\t\t\t\t\tshowUr && ex.ur && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
\t\t\t\t\t\t\tdir: "rtl",
\t\t\t\t\t\t\tlang: "ur",
\t\t\t\t\t\t\tclassName: "text-right font-[var(--font-rtl)] text-[15.5px] leading-[1.9] studio-text",
\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-sans)] text-[11px] font-semibold studio-tag-ur ml-1.5", children: "اردو:" }), ex.ur]
\t\t\t\t\t\t}),
\t\t\t\t\t\tshowSd && ex.sd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
\t\t\t\t\t\t\tdir: "rtl",
\t\t\t\t\t\t\tlang: "sd",
\t\t\t\t\t\t\tclassName: "text-right font-[var(--font-rtl)] text-[15.5px] leading-[1.9] studio-text",
\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-sans)] text-[11px] font-semibold studio-tag-sd ml-1.5", children: "سنڌي:" }), ex.sd]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\tclassName: "ex-tr-vocab-grid",
\t\t\t\t\tchildren: tokens.map((tok, tIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\tonClick: () => {
\t\t\t\t\t\t\tsetSelectedIdx(tIdx);
\t\t\t\t\t\t\tspeakExerciseJapanese(tok.w);
\t\t\t\t\t\t},
\t\t\t\t\t\tclassName: \`ex-tr-vocab-chip \${selectedIdx === tIdx ? "is-active" : ""}\`,
\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\tclassName: "flex items-baseline justify-between gap-2 w-full",
\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-jp)] text-base font-bold studio-text", children: tok.w }),
\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-[10px] font-semibold uppercase tracking-wider studio-subtle", children: tok.pos })
\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\ttok.r && tok.r !== tok.w && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-jp)] text-xs studio-link", children: tok.r }),
\t\t\t\t\t\t\tshowEn && tok.en && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-xs font-medium studio-text-body", children: tok.en }),
\t\t\t\t\t\t\tshowUr && tok.ur && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { dir: "rtl", lang: "ur", className: "w-full text-right font-[var(--font-rtl)] text-[13.5px] studio-text", children: tok.ur }),
\t\t\t\t\t\t\tshowSd && tok.sd && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { dir: "rtl", lang: "sd", className: "w-full text-right font-[var(--font-rtl)] text-[13.5px] studio-text", children: tok.sd })
\t\t\t\t\t\t]
\t\t\t\t\t}, \`\${tok.w}-\${tIdx}\`))
\t\t\t\t}),
\t\t\t\tselectedTok && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-explain-box text-xs space-y-1",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "flex flex-wrap items-center gap-2 font-semibold studio-text",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-jp)] text-sm studio-link", children: selectedTok.w }),
\t\t\t\t\t\t\t\tselectedTok.r && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "font-[var(--font-jp)] studio-muted", children: ["(", selectedTok.r, ")"] }),
\t\t\t\t\t\t\t\tselectedTok.ro && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-mono)] studio-subtle", children: selectedTok.ro }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": "true", children: "·" }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedTok.en })
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "studio-muted",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t"In sentence: ",
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: "studio-text", children: ex.en }),
\t\t\t\t\t\t\t\tshowUr && ex.ur ? \` · \${ex.ur}\` : "",
\t\t\t\t\t\t\t\tshowSd && ex.sd ? \` · \${ex.sd}\` : ""
\t\t\t\t\t\t\t]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t})
\t\t\t]
\t\t});
\t}
\tfunction ExerciseLiveAnalysisPanel({ analysis, ex, rule, showEn, showUr, showSd, showFurigana }) {
\t\tif (!analysis || analysis.phase === "idle") return null;
\t\tconst cleanPattern = formatCleanPattern$Detail(rule.pattern);
\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\tclassName: "ex-tr-analysis",
\t\t\tchildren: [
\t\t\t\tanalysis.phase === "correct" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-correct-box flex flex-wrap items-center justify-between gap-3",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "min-w-0 space-y-1",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\tclassName: "text-xs font-bold studio-success-text",
\t\t\t\t\t\t\t\t\tchildren: analysis.matchedByRomaji ? "Correct (Romaji Auto-Detected)! 正解" : analysis.matchedByReading ? "Correct (Hiragana Reading Matched)! 正解" : "Correct Translation! 正解"
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
\t\t\t\t\t\t\t\t\tclassName: "text-lg font-bold studio-text",
\t\t\t\t\t\t\t\t\tchildren: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RubyText, { text: ex.jp, showFurigana })
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\tonClick: () => speakExerciseJapanese(ex.jp),
\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeakerIcon, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Listen" })]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\tanalysis.phase === "typing" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "flex flex-wrap items-center justify-between gap-2 text-xs",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
\t\t\t\t\t\t\tclassName: "font-semibold studio-success-text",
\t\t\t\t\t\t\tchildren: analysis.composingHint
\t\t\t\t\t\t\t\t? "Converting input… live grammar explanation below."
\t\t\t\t\t\t\t\t: analysis.detectedScript === "romaji"
\t\t\t\t\t\t\t\t\t? \`Romaji detected ✓ · On track (\${analysis.matchedCount} / \${analysis.targetLen} kana matched)\`
\t\t\t\t\t\t\t\t\t: \`On track ✓ · \${analysis.matchedCount} / \${analysis.targetLen} characters matched\`
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
\t\t\t\t\t\t\tclassName: "studio-subtle",
\t\t\t\t\t\t\tchildren: analysis.detectedScript === "romaji" ? "Keep typing in Romaji or Japanese…" : "Keep typing Japanese or Romaji…"
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\tanalysis.phase === "mistake" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, {
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "ex-tr-mistake-box space-y-2",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\tclassName: "text-[11px] font-bold uppercase tracking-wider studio-error-text",
\t\t\t\t\t\t\t\t\tchildren: "Your Mistake · آپ کی غلطی · اوهان جي غلطي"
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\tclassName: "font-[var(--font-jp)] text-base leading-relaxed",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\tanalysis.matchedPrefix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ex-tr-diff-ok", children: analysis.matchedPrefix }),
\t\t\t\t\t\t\t\t\t\tanalysis.wrongPart && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ex-tr-diff-err", children: analysis.wrongPart }),
\t\t\t\t\t\t\t\t\t\tanalysis.isIncompleteOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "studio-subtle text-xs ml-1.5", children: "(incomplete)" })
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\tshowEn && analysis.reasonsEn.map((msg, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-xs font-medium studio-text", children: msg }, \`en-\${i}\`)),
\t\t\t\t\t\t\t\tshowUr && analysis.reasonsUr.map((msg, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { dir: "rtl", lang: "ur", className: "text-right font-[var(--font-rtl)] text-[14.5px] studio-text", children: msg }, \`ur-\${i}\`)),
\t\t\t\t\t\t\t\tshowSd && analysis.reasonsSd.map((msg, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { dir: "rtl", lang: "sd", className: "text-right font-[var(--font-rtl)] text-[14.5px] studio-text", children: msg }, \`sd-\${i}\`))
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "ex-tr-correct-box flex flex-wrap items-center justify-between gap-3",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\tclassName: "min-w-0",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\t\t\tclassName: "text-[11px] font-bold uppercase tracking-wider studio-success-text",
\t\t\t\t\t\t\t\t\t\t\tchildren: "Correct Translation · صحیح ترجمہ · صحيح ترجمو"
\t\t\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
\t\t\t\t\t\t\t\t\t\t\tclassName: "mt-0.5 text-lg font-bold studio-text",
\t\t\t\t\t\t\t\t\t\t\tchildren: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RubyText, { text: ex.jp, showFurigana })
\t\t\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\tonClick: () => speakExerciseJapanese(ex.jp),
\t\t\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeakerIcon, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Listen" })]
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-explain-box space-y-2",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "flex flex-wrap items-center gap-2 text-xs",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-[11px] font-bold uppercase tracking-wider studio-subtle", children: "Grammar Explanation · وضاحت" }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": "true", children: "·" }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-jp)] font-bold studio-link", children: cleanPattern }),
\t\t\t\t\t\t\t\trule.verbForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "studio-muted", children: ["(", String(rule.verbForm).replace(/\\n/g, " / "), ")"] })
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "text-xs font-medium studio-muted",
\t\t\t\t\t\t\tchildren: ["Pattern: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-jp)] font-semibold studio-text", children: rule.formation })]
\t\t\t\t\t\t}),
\t\t\t\t\t\tshowEn && rule.explanation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-xs leading-relaxed studio-text-body", children: rule.explanation }),
\t\t\t\t\t\tshowUr && rule.explanationUr && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
\t\t\t\t\t\t\tdir: "rtl",
\t\t\t\t\t\t\tlang: "ur",
\t\t\t\t\t\t\tclassName: "text-right font-[var(--font-rtl)] text-[14.5px] leading-[1.9] studio-text",
\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-sans)] text-[11px] font-semibold studio-tag-ur ml-1.5", children: "اردو:" }), rule.explanationUr]
\t\t\t\t\t\t}),
\t\t\t\t\t\tshowSd && rule.explanationSd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
\t\t\t\t\t\t\tdir: "rtl",
\t\t\t\t\t\t\tlang: "sd",
\t\t\t\t\t\t\tclassName: "text-right font-[var(--font-rtl)] text-[14.5px] leading-[1.9] studio-text",
\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-sans)] text-[11px] font-semibold studio-tag-sd ml-1.5", children: "سنڌي:" }), rule.explanationSd]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t})
\t\t\t]
\t\t});
\t}
\tvar SingleExerciseCard = ({ rule, ex, idx, total, showEn, showUr, showSd, showFurigana, isDone, savedAnswer, onMarkDone, onPrev, onNext, hasPrev, hasNext, onOpenRule }) => {
\t\tconst [inputText, setInputText] = (0, import_react.useState)(isDone && savedAnswer ? savedAnswer : "");
\t\tconst [isComposing, setIsComposing] = (0, import_react.useState)(false);
\t\tconst [forceCheck, setForceCheck] = (0, import_react.useState)(false);
\t\tconst [showAnswer, setShowAnswer] = (0, import_react.useState)(Boolean(isDone));
\t\tconst [showHint, setShowHint] = (0, import_react.useState)(false);
\t\tconst [showVocab, setShowVocab] = (0, import_react.useState)(false);

\t\t(0, import_react.useEffect)(() => {
\t\t\tsetInputText(isDone && savedAnswer ? savedAnswer : "");
\t\t\tsetIsComposing(false);
\t\t\tsetForceCheck(false);
\t\t\tsetShowAnswer(Boolean(isDone));
\t\t\tsetShowHint(false);
\t\t\tsetShowVocab(false);
\t\t}, [rule?.id, idx]);

\t\tconst analysis = (0, import_react.useMemo)(() => analyzeExerciseAttempt(inputText, ex, rule, forceCheck, isComposing), [inputText, ex, rule, forceCheck, isComposing]);

\t\t(0, import_react.useEffect)(() => {
\t\t\tif (analysis.phase === "correct" && !isDone) {
\t\t\t\tonMarkDone(inputText || ex.jp);
\t\t\t\tsetShowAnswer(true);
\t\t\t}
\t\t}, [analysis.phase]);

\t\tconst kindText = ex.kind === "homework" ? "Homework" : "Exercise";
\t\tconst plainTarget = String(ex.jp || "").replace(/\\[([^\\]]+)\\]/g, "");

\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\tclassName: "ex-tr-card",
\t\t\tchildren: [
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-meta",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "flex flex-wrap items-center gap-2 font-medium",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
\t\t\t\t\t\t\t\t\tclassName: "font-[var(--font-mono)] font-bold studio-link tabular-nums",
\t\t\t\t\t\t\t\t\tchildren: \`\${String(idx + 1).padStart(2, "0")} / \${String(total).padStart(2, "0")}\`
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": "true", children: "·" }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-semibold studio-text", children: kindText }),
\t\t\t\t\t\t\t\tonOpenRule && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, {
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": "true", children: "·" }),
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: \`L\${String(rule.lessonNumber).padStart(2, "0")}\` })
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "flex flex-wrap items-center gap-3",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\tisDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
\t\t\t\t\t\t\t\t\tclassName: "inline-flex items-center gap-1 font-semibold studio-success-text",
\t\t\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Translated" })]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\tonOpenRule && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\tonClick: () => onOpenRule(rule.id),
\t\t\t\t\t\t\t\t\tclassName: "cursor-pointer text-xs font-semibold studio-link hover:underline",
\t\t\t\t\t\t\t\t\tchildren: \`Open Grammar Card (\${formatCleanPattern$Detail(rule.pattern)}) →\`
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-prompts",
\t\t\t\t\tchildren: [
\t\t\t\t\t\tshowEn && ex.en && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[15.5px] font-semibold studio-text", children: ex.en }),
\t\t\t\t\t\tshowUr && ex.ur && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tdir: "rtl",
\t\t\t\t\t\t\tlang: "ur",
\t\t\t\t\t\t\tclassName: "ex-tr-rtl-row",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "shrink-0 font-[var(--font-sans)] text-[11px] font-semibold studio-tag-ur", children: "اردو:" }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-[var(--font-rtl)] text-[17px] leading-[1.95] studio-text", children: ex.ur })
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\tshowSd && ex.sd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tdir: "rtl",
\t\t\t\t\t\t\tlang: "sd",
\t\t\t\t\t\t\tclassName: "ex-tr-rtl-row",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "shrink-0 font-[var(--font-sans)] text-[11px] font-semibold studio-tag-sd", children: "سنڌي:" }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-[var(--font-rtl)] text-[17px] leading-[1.95] studio-text", children: ex.sd })
\t\t\t\t\t\t\t]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-input-row",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
\t\t\t\t\t\t\ttype: "text",
\t\t\t\t\t\t\tlang: "ja",
\t\t\t\t\t\t\tvalue: inputText,
\t\t\t\t\t\t\tonCompositionStart: () => setIsComposing(true),
\t\t\t\t\t\t\tonCompositionEnd: (e) => {
\t\t\t\t\t\t\t\tsetIsComposing(false);
\t\t\t\t\t\t\t\tsetInputText(e.target.value);
\t\t\t\t\t\t\t},
\t\t\t\t\t\t\tonChange: (e) => {
\t\t\t\t\t\t\t\tsetInputText(e.target.value);
\t\t\t\t\t\t\t\tsetForceCheck(false);
\t\t\t\t\t\t\t},
\t\t\t\t\t\t\tonKeyDown: (e) => {
\t\t\t\t\t\t\t\tif (e.key === "Enter" && !isComposing) setForceCheck(true);
\t\t\t\t\t\t\t},
\t\t\t\t\t\t\tplaceholder: "Type in Japanese or Romaji (日本語 / Romaji) — auto-detects as you type...",
\t\t\t\t\t\t\tclassName: "studio-input ex-tr-input"
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\tonClick: () => setForceCheck(true),
\t\t\t\t\t\t\tclassName: "studio-btn-primary ex-tr-btn",
\t\t\t\t\t\t\tchildren: "Check"
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\tonClick: () => setShowVocab((v) => !v),
\t\t\t\t\t\t\tclassName: \`\${showVocab ? "studio-pill-active" : "studio-btn-secondary"} ex-tr-btn\`,
\t\t\t\t\t\t\tchildren: showVocab ? "Hide Vocab" : "Vocab"
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\tonClick: () => setShowHint((v) => !v),
\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\tchildren: showHint ? "Hide Hint" : "Hint"
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\tonClick: () => setShowAnswer((v) => !v),
\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\tchildren: showAnswer ? "Hide Answer" : "Show Answer"
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\tshowHint && !showAnswer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-hint",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t"Pattern: ",
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: "studio-text", children: formatCleanPattern$Detail(rule.pattern) }),
\t\t\t\t\t\t" · Starts with: ",
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-jp)] font-semibold studio-link", children: \`\${plainTarget.slice(0, Math.min(4, plainTarget.length))}...\` })
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExerciseLiveAnalysisPanel, {
\t\t\t\t\tanalysis,
\t\t\t\t\tex,
\t\t\t\t\trule,
\t\t\t\t\tshowEn,
\t\t\t\t\tshowUr,
\t\t\t\t\tshowSd,
\t\t\t\t\tshowFurigana
\t\t\t\t}),
\t\t\t\tshowAnswer && analysis.phase !== "correct" && analysis.phase !== "mistake" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-feedback studio-subpanel border studio-border flex flex-wrap items-center justify-between gap-3",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "min-w-0",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "text-[11px] font-bold uppercase tracking-wider studio-subtle", children: "Correct Japanese Translation" }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "mt-0.5 text-lg studio-text", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RubyText, { text: ex.jp, showFurigana }) })
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "flex flex-wrap items-center gap-2",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\tonClick: () => speakExerciseJapanese(ex.jp),
\t\t\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeakerIcon, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Listen" })]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t!isDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\tonClick: () => onMarkDone(inputText || plainTarget),
\t\t\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mark Done" })]
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\tshowVocab && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExerciseVocabTranslationPanel, {
\t\t\t\t\tex,
\t\t\t\t\tshowEn,
\t\t\t\t\tshowUr,
\t\t\t\t\tshowSd,
\t\t\t\t\tshowFurigana
\t\t\t\t}),
\t\t\t\t(onPrev || onNext) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "mt-5 flex items-center justify-between gap-3 border-t studio-border pt-4",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\tdisabled: !hasPrev,
\t\t\t\t\t\t\tonClick: onPrev,
\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn disabled:opacity-35",
\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Previous" })]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\tdisabled: !hasNext,
\t\t\t\t\t\t\tonClick: onNext,
\t\t\t\t\t\t\tclassName: "studio-btn-primary ex-tr-btn disabled:opacity-35",
\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next Sentence" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t})
\t\t\t]
\t\t});
\t};
\tvar ExerciseTranslationTrainer = ({ rule, explanationLang = "all", showFurigana = true, compact = false, defaultOpen = false }) => {
\t\tconst exercises = Array.isArray(rule?.exercises) ? rule.exercises : [];
\t\tconst [mode, setMode] = (0, import_react.useState)(defaultOpen ? "onebyone" : "closed");
\t\tconst [cursor, setCursor] = (0, import_react.useState)(0);
\t\tconst [promptLang, setPromptLang] = (0, import_react.useState)("all");
\t\tconst [vocabOpenKey, setVocabOpenKey] = (0, import_react.useState)(null);
\t\tconst [doneMap, setDoneMap] = (0, import_react.useState)(loadExerciseDoneMap);

\t\t(0, import_react.useEffect)(() => {
\t\t\tsetMode(defaultOpen ? "onebyone" : "closed");
\t\t\tsetCursor(0);
\t\t\tsetVocabOpenKey(null);
\t\t}, [rule?.id, defaultOpen]);

\t\t(0, import_react.useEffect)(() => {
\t\t\tconst sync = () => setDoneMap(loadExerciseDoneMap());
\t\t\twindow.addEventListener("bunpou-ex-updated", sync);
\t\t\treturn () => window.removeEventListener("bunpou-ex-updated", sync);
\t\t}, []);

\t\tif (exercises.length === 0) return null;

\t\tconst completedCount = exercises.filter((_, idx) => Boolean(doneMap[\`\${rule.id}::\${idx}\`]?.done)).length;
\t\tconst effectiveLang = promptLang || explanationLang || "all";
\t\tconst showEn = effectiveLang === "all" || effectiveLang === "en";
\t\tconst showUr = effectiveLang === "all" || effectiveLang === "ur";
\t\tconst showSd = effectiveLang === "all" || effectiveLang === "sd";
\t\tconst safeCursor = Math.min(cursor, exercises.length - 1);
\t\tconst activeEx = exercises[safeCursor];

\t\tconst markDone = (idx, answerText) => {
\t\t\tconst latest = loadExerciseDoneMap();
\t\t\tconst key = \`\${rule.id}::\${idx}\`;
\t\t\tlatest[key] = { done: true, answer: answerText || exercises[idx]?.jp || "" };
\t\t\tsaveExerciseDoneMap(latest);
\t\t\tsetDoneMap(latest);
\t\t};

\t\tconst handleResetRule = () => {
\t\t\tconst latest = loadExerciseDoneMap();
\t\t\texercises.forEach((_, idx) => {
\t\t\t\tdelete latest[\`\${rule.id}::\${idx}\`];
\t\t\t});
\t\t\tsaveExerciseDoneMap(latest);
\t\t\tsetDoneMap(latest);
\t\t\tsetCursor(0);
\t\t};

\t\tif (mode === "closed") {
\t\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\tclassName: "ex-tr-launch",
\t\t\t\tchildren: [
\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\tclassName: "space-y-1",
\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
\t\t\t\t\t\t\t\tclassName: "text-xs font-bold uppercase tracking-wider studio-subtle",
\t\t\t\t\t\t\t\tchildren: \`Exercise · \${exercises.length} Sentences (\${completedCount} Translated)\`
\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
\t\t\t\t\t\t\t\tclassName: "text-sm studio-muted",
\t\t\t\t\t\t\t\tchildren: "Click Exercise to practice sentences one by one with live grammar explanation, mistake analysis & sentence vocab."
\t\t\t\t\t\t\t})
\t\t\t\t\t\t]
\t\t\t\t\t}),
\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\tclassName: "flex flex-wrap items-center gap-2",
\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\tonClick: () => setMode("onebyone"),
\t\t\t\t\t\t\t\tclassName: "studio-btn-primary ex-tr-btn",
\t\t\t\t\t\t\t\tchildren: completedCount > 0 && completedCount < exercises.length ? "Continue Exercise (One by One)" : "Exercise (One by One)"
\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\tonClick: () => setMode("key"),
\t\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\t\tchildren: "Study List / Answer Key"
\t\t\t\t\t\t\t})
\t\t\t\t\t\t]
\t\t\t\t\t})
\t\t\t\t]
\t\t\t});
\t\t}

\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\tclassName: "ex-tr-wrap",
\t\t\tchildren: [
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "ex-tr-header",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
\t\t\t\t\t\t\t\t\tclassName: "text-xs font-bold uppercase tracking-wider studio-subtle",
\t\t\t\t\t\t\t\t\tchildren: \`Exercise · Translate to Japanese (\${completedCount}/\${exercises.length})\`
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
\t\t\t\t\t\t\t\t\tclassName: "mt-0.5 text-xs studio-muted",
\t\t\t\t\t\t\t\t\tchildren: mode === "onebyone" ? "Type in Japanese or Romaji (auto-detected) — live explanation & mistake check appear as you type." : "Full study list with Vocab & sentence translation."
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "flex flex-wrap items-center gap-2",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\tclassName: "studio-well inline-flex items-center gap-1 rounded-xl p-1",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t{ id: "all", label: "All" },
\t\t\t\t\t\t\t\t\t\t{ id: "en", label: "EN" },
\t\t\t\t\t\t\t\t\t\t{ id: "ur", label: "اردو" },
\t\t\t\t\t\t\t\t\t\t{ id: "sd", label: "سنڌي" }
\t\t\t\t\t\t\t\t\t].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\t\tonClick: () => setPromptLang(opt.id),
\t\t\t\t\t\t\t\t\t\tclassName: \`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all \${effectiveLang === opt.id ? "studio-pill-active" : "studio-pill-idle"}\`,
\t\t\t\t\t\t\t\t\t\tchildren: opt.label
\t\t\t\t\t\t\t\t\t}, opt.id))
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\tclassName: "studio-well inline-flex items-center gap-1 rounded-xl p-1",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t{ id: "onebyone", label: "One by One" },
\t\t\t\t\t\t\t\t\t\t{ id: "key", label: "Answer Key" }
\t\t\t\t\t\t\t\t\t].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\t\tonClick: () => setMode(tab.id),
\t\t\t\t\t\t\t\t\t\tclassName: \`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all \${mode === tab.id ? "studio-pill-active" : "studio-pill-idle"}\`,
\t\t\t\t\t\t\t\t\t\tchildren: tab.label
\t\t\t\t\t\t\t\t\t}, tab.id))
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\tcompletedCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\tonClick: handleResetRule,
\t\t\t\t\t\t\t\t\tclassName: "studio-btn-secondary cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-medium",
\t\t\t\t\t\t\t\t\tchildren: "Reset"
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t!defaultOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\tonClick: () => setMode("closed"),
\t\t\t\t\t\t\t\t\tclassName: "studio-btn-secondary cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-medium",
\t\t\t\t\t\t\t\t\tchildren: "Close"
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\tmode === "onebyone" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, {
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\tclassName: "ex-tr-steps",
\t\t\t\t\t\t\tchildren: exercises.map((_, idx) => {
\t\t\t\t\t\t\t\tconst done = Boolean(doneMap[\`\${rule.id}::\${idx}\`]?.done);
\t\t\t\t\t\t\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\tonClick: () => setCursor(idx),
\t\t\t\t\t\t\t\t\tclassName: \`ex-tr-step-dot \${idx === safeCursor ? "is-current" : ""} \${done ? "is-done" : ""}\`,
\t\t\t\t\t\t\t\t\tchildren: [idx + 1, done && idx !== safeCursor ? " ✓" : ""]
\t\t\t\t\t\t\t\t}, idx);
\t\t\t\t\t\t\t})
\t\t\t\t\t\t}),
\t\t\t\t\t\tactiveEx && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleExerciseCard, {
\t\t\t\t\t\t\trule,
\t\t\t\t\t\t\tex: activeEx,
\t\t\t\t\t\t\tidx: safeCursor,
\t\t\t\t\t\t\ttotal: exercises.length,
\t\t\t\t\t\t\tshowEn,
\t\t\t\t\t\t\tshowUr,
\t\t\t\t\t\t\tshowSd,
\t\t\t\t\t\t\tshowFurigana,
\t\t\t\t\t\t\tisDone: Boolean(doneMap[\`\${rule.id}::\${safeCursor}\`]?.done),
\t\t\t\t\t\t\tsavedAnswer: doneMap[\`\${rule.id}::\${safeCursor}\`]?.answer || "",
\t\t\t\t\t\t\tonMarkDone: (ans) => markDone(safeCursor, ans),
\t\t\t\t\t\t\thasPrev: safeCursor > 0,
\t\t\t\t\t\t\thasNext: safeCursor < exercises.length - 1,
\t\t\t\t\t\t\tonPrev: () => setCursor((c) => Math.max(0, c - 1)),
\t\t\t\t\t\t\tonNext: () => setCursor((c) => Math.min(exercises.length - 1, c + 1))
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\tclassName: "space-y-3",
\t\t\t\t\tchildren: exercises.map((ex, idx) => {
\t\t\t\t\t\tconst key = \`\${rule.id}::\${idx}\`;
\t\t\t\t\t\tconst isVocabOpen = vocabOpenKey === key;
\t\t\t\t\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: \`ex-tr-card \${compact ? "" : "sm:p-5"}\`,
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\tclassName: "ex-tr-meta",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\t\t\tclassName: "flex items-center gap-2 font-medium",
\t\t\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-[var(--font-mono)] font-bold studio-link tabular-nums", children: String(idx + 1).padStart(2, "0") }),
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": "true", children: "·" }),
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ex.kind === "homework" ? "Homework" : "Exercise" })
\t\t\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\t\t\tclassName: "flex flex-wrap items-center gap-2",
\t\t\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\t\t\t\t\tonClick: () => { setCursor(idx); setMode("onebyone"); },
\t\t\t\t\t\t\t\t\t\t\t\t\tclassName: "cursor-pointer text-xs font-semibold studio-link hover:underline",
\t\t\t\t\t\t\t\t\t\t\t\t\tchildren: "Practice This →"
\t\t\t\t\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\t\t\t\t\tonClick: () => setVocabOpenKey(isVocabOpen ? null : key),
\t\t\t\t\t\t\t\t\t\t\t\t\tclassName: \`\${isVocabOpen ? "studio-pill-active" : "studio-btn-secondary"} cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold\`,
\t\t\t\t\t\t\t\t\t\t\t\t\tchildren: isVocabOpen ? "Hide Vocab" : "Vocab"
\t\t\t\t\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
\t\t\t\t\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\t\t\t\t\tonClick: () => speakExerciseJapanese(ex.jp),
\t\t\t\t\t\t\t\t\t\t\t\t\tclassName: "studio-btn-secondary cursor-pointer inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold",
\t\t\t\t\t\t\t\t\t\t\t\t\tchildren: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeakerIcon, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Listen" })]
\t\t\t\t\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-lg leading-[1.9] studio-text", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RubyText, { text: ex.jp, showFurigana }) }),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\tclassName: "ex-tr-prompts mt-2",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\tshowEn && ex.en && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[14.5px] font-medium studio-text-body", children: ex.en }),
\t\t\t\t\t\t\t\t\t\tshowUr && ex.ur && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\t\t\tdir: "rtl", lang: "ur", className: "ex-tr-rtl-row",
\t\t\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "shrink-0 font-[var(--font-sans)] text-[11px] font-semibold studio-tag-ur", children: "اردو:" }),
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-[var(--font-rtl)] text-[16px] leading-[1.9] studio-text", children: ex.ur })
\t\t\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t\t\tshowSd && ex.sd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\t\t\tdir: "rtl", lang: "sd", className: "ex-tr-rtl-row",
\t\t\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "shrink-0 font-[var(--font-sans)] text-[11px] font-semibold studio-tag-sd", children: "سنڌي:" }),
\t\t\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-[var(--font-rtl)] text-[16px] leading-[1.9] studio-text", children: ex.sd })
\t\t\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\tisVocabOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExerciseVocabTranslationPanel, {
\t\t\t\t\t\t\t\t\tex,
\t\t\t\t\t\t\t\t\tshowEn,
\t\t\t\t\t\t\t\t\tshowUr,
\t\t\t\t\t\t\t\t\tshowSd,
\t\t\t\t\t\t\t\t\tshowFurigana
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}, idx);
\t\t\t\t\t})
\t\t\t\t})
\t\t\t]
\t\t});
\t};
\tvar ExercisesStudioView = ({ rules, explanationLang = "all", showFurigana = true, onOpenRule }) => {
\t\tconst rulesWithExercises = (0, import_react.useMemo)(() => rules.filter((r) => Array.isArray(r.exercises) && r.exercises.length > 0), [rules]);
\t\tconst [selectedRuleId, setSelectedRuleId] = (0, import_react.useState)("ALL");
\t\tconst [kindFilter, setKindFilter] = (0, import_react.useState)("all");
\t\tconst [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
\t\tconst [viewMode, setViewMode] = (0, import_react.useState)("single");
\t\tconst [showAllLessonsList, setShowAllLessonsList] = (0, import_react.useState)(false);
\t\tconst [promptLang, setPromptLang] = (0, import_react.useState)("all");
\t\tconst [cursorIdx, setCursorIdx] = (0, import_react.useState)(0);
\t\tconst [doneMap, setDoneMap] = (0, import_react.useState)(loadExerciseDoneMap);

\t\t(0, import_react.useEffect)(() => {
\t\t\tconst sync = () => setDoneMap(loadExerciseDoneMap());
\t\t\twindow.addEventListener("bunpou-ex-updated", sync);
\t\t\treturn () => window.removeEventListener("bunpou-ex-updated", sync);
\t\t}, []);

\t\tconst allItems = (0, import_react.useMemo)(() => {
\t\t\tconst list = [];
\t\t\tfor (const rule of rulesWithExercises) {
\t\t\t\t(rule.exercises || []).forEach((ex, idx) => {
\t\t\t\t\tlist.push({
\t\t\t\t\t\tkey: \`\${rule.id}::\${idx}\`,
\t\t\t\t\t\trule,
\t\t\t\t\t\tidx,
\t\t\t\t\t\tex
\t\t\t\t\t});
\t\t\t\t});
\t\t\t}
\t\t\treturn list;
\t\t}, [rulesWithExercises]);

\t\tconst totalDone = (0, import_react.useMemo)(() => allItems.filter((it) => Boolean(doneMap[it.key]?.done)).length, [allItems, doneMap]);

\t\tconst filteredItems = (0, import_react.useMemo)(() => {
\t\t\treturn allItems.filter((it) => {
\t\t\t\tif (selectedRuleId !== "ALL" && it.rule.id !== selectedRuleId) return false;
\t\t\t\tif (kindFilter !== "all" && (it.ex.kind || "exercise") !== kindFilter) return false;
\t\t\t\tconst done = Boolean(doneMap[it.key]?.done);
\t\t\t\tif (statusFilter === "done" && !done) return false;
\t\t\t\tif (statusFilter === "todo" && done) return false;
\t\t\t\treturn true;
\t\t\t});
\t\t}, [allItems, selectedRuleId, kindFilter, statusFilter, doneMap]);

\t\tconst safeCursor = filteredItems.length > 0 ? Math.min(cursorIdx, filteredItems.length - 1) : 0;
\t\tconst currentItem = filteredItems[safeCursor] || null;

\t\tconst effectiveLang = promptLang || explanationLang || "all";
\t\tconst showEn = effectiveLang === "all" || effectiveLang === "en";
\t\tconst showUr = effectiveLang === "all" || effectiveLang === "ur";
\t\tconst showSd = effectiveLang === "all" || effectiveLang === "sd";

\t\tconst markItemDone = (item, ans) => {
\t\t\tconst latest = loadExerciseDoneMap();
\t\t\tlatest[item.key] = { done: true, answer: ans || item.ex.jp };
\t\t\tsaveExerciseDoneMap(latest);
\t\t\tsetDoneMap(latest);
\t\t};

\t\tconst pct = allItems.length > 0 ? Math.round(totalDone / allItems.length * 100) : 0;
\t\tconst visibleListRules = selectedRuleId === "ALL" ? (showAllLessonsList ? rulesWithExercises : rulesWithExercises.slice(0, 12)) : rulesWithExercises.filter((r) => r.id === selectedRuleId);

\t\treturn /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\tclassName: "mx-auto max-w-[1160px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8",
\t\t\tchildren: [
\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "studio-card rounded-3xl p-5 sm:p-7",
\t\t\t\t\tchildren: [
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "flex flex-wrap items-center justify-between gap-4 border-b studio-border pb-4",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
\t\t\t\t\t\t\t\t\t\t\tclassName: "font-[var(--font-display)] text-2xl font-bold tracking-tight studio-text sm:text-3xl",
\t\t\t\t\t\t\t\t\t\t\tchildren: "Japanese Translation Exercises"
\t\t\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
\t\t\t\t\t\t\t\t\t\t\tclassName: "mt-1 text-sm studio-muted",
\t\t\t\t\t\t\t\t\t\t\tchildren: "One-by-one Japanese or Romaji translation (auto-detected) with live explanation, mistake check & clickable Vocab."
\t\t\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\tclassName: "studio-well inline-flex items-center gap-1 rounded-xl p-1",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t{ id: "single", label: "One by One" },
\t\t\t\t\t\t\t\t\t\t{ id: "list", label: "By Lesson List" }
\t\t\t\t\t\t\t\t\t].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\t\tonClick: () => setViewMode(tab.id),
\t\t\t\t\t\t\t\t\t\tclassName: \`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all \${viewMode === tab.id ? "studio-pill-active" : "studio-pill-idle"}\`,
\t\t\t\t\t\t\t\t\t\tchildren: tab.label
\t\t\t\t\t\t\t\t\t}, tab.id))
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "mt-4 flex flex-wrap items-center gap-2.5",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
\t\t\t\t\t\t\t\t\t"aria-label": "Filter by N4 grammar lesson",
\t\t\t\t\t\t\t\t\tvalue: selectedRuleId,
\t\t\t\t\t\t\t\t\tonChange: (e) => { setSelectedRuleId(e.target.value); setCursorIdx(0); },
\t\t\t\t\t\t\t\t\tclassName: "studio-input h-10 rounded-xl px-3 text-xs font-medium max-w-xs",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "ALL", children: \`All N4 Lessons (\${allItems.length} sentences)\` }),
\t\t\t\t\t\t\t\t\t\trulesWithExercises.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
\t\t\t\t\t\t\t\t\t\t\tvalue: r.id,
\t\t\t\t\t\t\t\t\t\t\tchildren: \`L\${String(r.lessonNumber).padStart(2, "0")} · \${formatCleanPattern$Detail(r.pattern)} (\${r.exercises.length})\`
\t\t\t\t\t\t\t\t\t\t}, r.id))
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
\t\t\t\t\t\t\t\t\t"aria-label": "Filter by Exercise or Homework",
\t\t\t\t\t\t\t\t\tvalue: kindFilter,
\t\t\t\t\t\t\t\t\tonChange: (e) => { setKindFilter(e.target.value); setCursorIdx(0); },
\t\t\t\t\t\t\t\t\tclassName: "studio-input h-10 rounded-xl px-3 text-xs font-medium",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "all", children: "Exercises + Homework" }),
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "exercise", children: "Exercises Only" }),
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "homework", children: "Homework Only" })
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
\t\t\t\t\t\t\t\t\t"aria-label": "Filter by completion status",
\t\t\t\t\t\t\t\t\tvalue: statusFilter,
\t\t\t\t\t\t\t\t\tonChange: (e) => { setStatusFilter(e.target.value); setCursorIdx(0); },
\t\t\t\t\t\t\t\t\tclassName: "studio-input h-10 rounded-xl px-3 text-xs font-medium",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "all", children: "All Statuses" }),
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "todo", children: "Not Yet Translated" }),
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "done", children: "Completed" })
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\tclassName: "studio-well inline-flex items-center gap-1 rounded-xl p-1",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t{ id: "all", label: "All (EN·اردو·سنڌي)" },
\t\t\t\t\t\t\t\t\t\t{ id: "en", label: "EN" },
\t\t\t\t\t\t\t\t\t\t{ id: "ur", label: "اردو" },
\t\t\t\t\t\t\t\t\t\t{ id: "sd", label: "سنڌي" }
\t\t\t\t\t\t\t\t\t].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\t\tonClick: () => setPromptLang(opt.id),
\t\t\t\t\t\t\t\t\t\tclassName: \`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all \${effectiveLang === opt.id ? "studio-pill-active" : "studio-pill-idle"}\`,
\t\t\t\t\t\t\t\t\t\tchildren: opt.label
\t\t\t\t\t\t\t\t\t}, opt.id))
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}),
\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\tclassName: "mt-4 flex flex-wrap items-center justify-between gap-3 border-t studio-border pt-3.5 text-xs",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
\t\t\t\t\t\t\t\t\tclassName: "font-[var(--font-mono)] font-medium studio-muted tabular-nums",
\t\t\t\t\t\t\t\t\tchildren: \`\${totalDone} / \${allItems.length} translated (\${pct}%) · Showing \${filteredItems.length}\`
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\tclassName: "studio-progress-track h-2 min-w-[140px] flex-1 max-w-xs overflow-hidden rounded-full",
\t\t\t\t\t\t\t\t\tchildren: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\t\t\t\tclassName: "studio-progress-n4 h-full rounded-full transition-all duration-300",
\t\t\t\t\t\t\t\t\t\tstyle: { width: \`\${pct}%\` }
\t\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t}),
\t\t\t\tviewMode === "single" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\tclassName: "mt-5",
\t\t\t\t\tchildren: currentItem ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleExerciseCard, {
\t\t\t\t\t\trule: currentItem.rule,
\t\t\t\t\t\tex: currentItem.ex,
\t\t\t\t\t\tidx: safeCursor,
\t\t\t\t\t\ttotal: filteredItems.length,
\t\t\t\t\t\tshowEn,
\t\t\t\t\t\tshowUr,
\t\t\t\t\t\tshowSd,
\t\t\t\t\t\tshowFurigana,
\t\t\t\t\t\tisDone: Boolean(doneMap[currentItem.key]?.done),
\t\t\t\t\t\tsavedAnswer: doneMap[currentItem.key]?.answer || "",
\t\t\t\t\t\tonMarkDone: (ans) => markItemDone(currentItem, ans),
\t\t\t\t\t\thasPrev: safeCursor > 0,
\t\t\t\t\t\thasNext: safeCursor < filteredItems.length - 1,
\t\t\t\t\t\tonPrev: () => setCursorIdx((i) => Math.max(0, i - 1)),
\t\t\t\t\t\tonNext: () => setCursorIdx((i) => Math.min(filteredItems.length - 1, i + 1)),
\t\t\t\t\t\tonOpenRule
\t\t\t\t\t}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\tclassName: "studio-card rounded-3xl p-8 text-center text-sm studio-muted",
\t\t\t\t\t\tchildren: "No exercise sentences match the selected filter."
\t\t\t\t\t})
\t\t\t\t}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\tclassName: "mt-5 space-y-5",
\t\t\t\t\tchildren: [
\t\t\t\t\t\tvisibleListRules.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
\t\t\t\t\t\t\tclassName: "studio-card rounded-3xl p-5 sm:p-7",
\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
\t\t\t\t\t\t\t\t\tclassName: "mb-4 flex flex-wrap items-center justify-between gap-2",
\t\t\t\t\t\t\t\t\tchildren: [
\t\t\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
\t\t\t\t\t\t\t\t\t\t\tclassName: "text-base font-bold studio-text",
\t\t\t\t\t\t\t\t\t\t\tchildren: \`Lesson \${String(rule.lessonNumber).padStart(2, "0")} · \${formatCleanPattern$Detail(rule.pattern)}\`
\t\t\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t\t\tonOpenRule && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\t\t\t\tonClick: () => onOpenRule(rule.id),
\t\t\t\t\t\t\t\t\t\t\tclassName: "cursor-pointer text-xs font-semibold studio-link hover:underline",
\t\t\t\t\t\t\t\t\t\t\tchildren: "Open Grammar Card →"
\t\t\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t\t\t]
\t\t\t\t\t\t\t\t}),
\t\t\t\t\t\t\t\t/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExerciseTranslationTrainer, {
\t\t\t\t\t\t\t\t\trule,
\t\t\t\t\t\t\t\t\texplanationLang: effectiveLang,
\t\t\t\t\t\t\t\t\tshowFurigana,
\t\t\t\t\t\t\t\t\tdefaultOpen: false
\t\t\t\t\t\t\t\t})
\t\t\t\t\t\t\t]
\t\t\t\t\t\t}, rule.id)),
\t\t\t\t\t\tselectedRuleId === "ALL" && !showAllLessonsList && rulesWithExercises.length > 12 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
\t\t\t\t\t\t\tclassName: "text-center pt-2",
\t\t\t\t\t\t\tchildren: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
\t\t\t\t\t\t\t\ttype: "button",
\t\t\t\t\t\t\t\tonClick: () => setShowAllLessonsList(true),
\t\t\t\t\t\t\t\tclassName: "studio-btn-secondary ex-tr-btn",
\t\t\t\t\t\t\t\tchildren: \`Show All \${rulesWithExercises.length} Lessons\`
\t\t\t\t\t\t\t})
\t\t\t\t\t\t})
\t\t\t\t\t]
\t\t\t\t})
\t\t\t]
\t\t});
\t};
`;

html = html.slice(0, jsStart) + newJs + html.slice(jsEnd);

// Verify all script tags parse cleanly before writing!
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter((s) => s.trim().length > 0);
scripts.forEach((s, i) => {
  new vm.Script(s, { filename: `bunpou-studio-script-${i}.js` });
});

fs.writeFileSync(htmlPath, html, "utf8");
console.log("Successfully updated", htmlPath, "with", scripts.length, "valid script blocks. File size:", fs.statSync(htmlPath).size);
