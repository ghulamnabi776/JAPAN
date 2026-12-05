import { ALL_GRAMMAR_RULES } from "../data/allGrammar";
import { DOKKAI_PASSAGES } from "../data/dokkaiStories";
import {
  tokenizeSentenceWithFurigana,
  type SentenceWordToken,
} from "../data/dokkaiTokenizer";
import { CHOUKAI_TRACKS } from "../data/studyContent";

export interface FullSentenceTranslation {
  en: string;
  ur?: string;
  sd?: string;
  isEmbedded: boolean;
}

interface CorpusEntry {
  en: string;
  ur?: string;
  sd?: string;
}

function stripRubyAndPunct(raw: string): string {
  return String(raw || "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(/[\s\u3000、。！？,.!?;:「」『』（）()]+/g, "")
    .trim();
}

function stripRubyOnly(raw: string): string {
  return String(raw || "").replace(/\[[^\]]+\]/g, "").trim();
}

const COMMON_EXPRESSION_CORPUS: Array<[string, CorpusEntry]> = [
  [
    "おはようございます",
    {
      en: "Good morning.",
      ur: "صبح بخیر۔",
      sd: "صبح بخير.",
    },
  ],
  [
    "おはよう",
    {
      en: "Good morning!",
      ur: "صبح بخیر!",
      sd: "صبح بخير!",
    },
  ],
  [
    "こんにちは",
    {
      en: "Hello!",
      ur: "سلام!",
      sd: "سلام!",
    },
  ],
  [
    "こんばんは",
    {
      en: "Good evening.",
      ur: "شام بخیر۔",
      sd: "شام بخير.",
    },
  ],
  [
    "おやすみなさい",
    {
      en: "Good night.",
      ur: "شب بخیر۔",
      sd: "شب بخير.",
    },
  ],
  [
    "はじめまして",
    {
      en: "Nice to meet you.",
      ur: "آپ سے مل کر خوشی ہوئی۔",
      sd: "اوهان سان ملي خوشي ٿي.",
    },
  ],
  [
    "よろしくお願いします",
    {
      en: "Nice to meet you. Please treat me well.",
      ur: "براہ کرم اپنا تعاون جاری رکھیں۔",
      sd: "مهرباني ڪري پنهنجو سهڪار جاري رکو.",
    },
  ],
  [
    "ありがとうございます",
    {
      en: "Thank you very much.",
      ur: "آپ کا بہت بہت شکریہ۔",
      sd: "اوهان جي تمام گهڻي مهرباني.",
    },
  ],
  [
    "ありがとう",
    {
      en: "Thank you!",
      ur: "شکریہ!",
      sd: "مهرباني!",
    },
  ],
  [
    "すみません",
    {
      en: "Excuse me. / I'm sorry.",
      ur: "معاف کیجیے۔",
      sd: "معاف ڪجو.",
    },
  ],
  [
    "ごめんなさい",
    {
      en: "I'm really sorry.",
      ur: "مجھے معاف کر دیجیے۔",
      sd: "مون کي معاف ڪريو.",
    },
  ],
  [
    "ごめん",
    {
      en: "Sorry!",
      ur: "معاف کرنا!",
      sd: "معاف ڪجو!",
    },
  ],
  [
    "どういたしまして",
    {
      en: "You're welcome.",
      ur: "کوئی بات نہیں۔",
      sd: "ڪا ڳالهه ناهي.",
    },
  ],
  [
    "いただきます",
    {
      en: "Thank you for the meal!",
      ur: "کھانے کا شکریہ!",
      sd: "کاڌي جو شڪريو!",
    },
  ],
  [
    "ごちそうさまでした",
    {
      en: "Thank you for the delicious meal.",
      ur: "مزیدار کھانے کے لیے شکریہ۔",
      sd: "لذيذ کاڌي لاءِ مهرباني.",
    },
  ],
  [
    "いってきます",
    {
      en: "I'm heading out now!",
      ur: "میں جا رہا ہوں، خدا حافظ!",
      sd: "مان نڪري رهيو آهيان، خدا حافظ!",
    },
  ],
  [
    "行ってきます",
    {
      en: "I'm heading out now!",
      ur: "میں جا رہا ہوں، خدا حافظ!",
      sd: "مان نڪري رهيو آهيان، خدا حافظ!",
    },
  ],
  [
    "いってらっしゃい",
    {
      en: "Have a good trip! / See you later!",
      ur: "خیریت سے جائیے!",
      sd: "خيريت سان وڃجو!",
    },
  ],
  [
    "ただいま",
    {
      en: "I'm home!",
      ur: "میں واپس آ گیا ہوں!",
      sd: "مان گهر واپس اچي ويو آهيان!",
    },
  ],
  [
    "おかえりなさい",
    {
      en: "Welcome home!",
      ur: "گھر واپسی پر خوش آمدید!",
      sd: "گهر واپسي تي ڀلي ڪري آيا!",
    },
  ],
  [
    "お疲れ様でした",
    {
      en: "Thank you for your hard work today.",
      ur: "آج کی محنت کے لیے شکریہ۔",
      sd: "اڄ جي محنت لاءِ مهرباني.",
    },
  ],
  [
    "お元気ですか",
    {
      en: "How are you?",
      ur: "آپ کیسے ہیں؟",
      sd: "توهان ڪيئن آهيو؟",
    },
  ],
  [
    "はい分かりました",
    {
      en: "Yes, I understand.",
      ur: "جی ہاں، میں سمجھ گیا۔",
      sd: "ها، مان سمجهي ويس.",
    },
  ],
  [
    "はいわかりました",
    {
      en: "Yes, I understand.",
      ur: "جی ہاں، میں سمجھ گیا۔",
      sd: "ها، مان سمجهي ويس.",
    },
  ],
  [
    "分かりました",
    {
      en: "I understand. / Got it.",
      ur: "میں سمجھ گیا۔",
      sd: "مان سمجهي ويس.",
    },
  ],
  [
    "わかりました",
    {
      en: "I understand. / Got it.",
      ur: "میں سمجھ گیا۔",
      sd: "مان سمجهي ويس.",
    },
  ],
  [
    "大丈夫です",
    {
      en: "It's okay. / I'm fine.",
      ur: "سب ٹھیک ہے۔ / کوئی مسئلہ نہیں۔",
      sd: "سڀ ٺيڪ آهي. / ڪو مسئلو ناهي.",
    },
  ],
  [
    "そうですね",
    {
      en: "That's right, isn't it?",
      ur: "جی بالکل، ایسا ہی ہے۔",
      sd: "ها بلڪل، ائين ئي آهي.",
    },
  ],
  [
    "そうですか",
    {
      en: "Is that so? / I see.",
      ur: "اچھا، کیا واقعی؟",
      sd: "اڇا، ڇا واقعي؟",
    },
  ],
  [
    "ちょっと待ってください",
    {
      en: "Please wait a moment.",
      ur: "براہ کرم تھوڑا انتظار کیجیے۔",
      sd: "مهرباني ڪري ٿورو انتظار ڪريو.",
    },
  ],
  [
    "もう一度お願いします",
    {
      en: "One more time, please.",
      ur: "براہ کرم ایک بار پھر کہیے۔",
      sd: "مهرباني ڪري هڪ دفعو ٻيهر چئو.",
    },
  ],
  [
    "お名前は何ですか",
    {
      en: "What is your name?",
      ur: "آپ کا نام کیا ہے؟",
      sd: "اوهان جو نالو ڇا آهي؟",
    },
  ],
  [
    "今何時ですか",
    {
      en: "What time is it now?",
      ur: "ابھی کیا وقت ہوا ہے؟",
      sd: "هاڻي ڪيترا وڳا آهن؟",
    },
  ],
  [
    "気をつけて帰ってください",
    {
      en: "Please be careful on your way home.",
      ur: "براہ کرم احتیاط سے گھر واپس جائیے۔",
      sd: "مهرباني ڪري احتياط سان گهر واپس وڃجو.",
    },
  ],
  [
    "気をつけて来てください",
    {
      en: "Please be careful coming here.",
      ur: "براہ کرم احتیاط سے آئیے۔",
      sd: "مهرباني ڪري سنڀالي اچجو.",
    },
  ],
];

let cachedCorpusMap: Map<string, CorpusEntry> | null = null;

function getCorpusMap(): Map<string, CorpusEntry> {
  if (cachedCorpusMap) return cachedCorpusMap;
  const map = new Map<string, CorpusEntry>();

  for (const [jp, entry] of COMMON_EXPRESSION_CORPUS) {
    const key = stripRubyAndPunct(jp);
    if (key) map.set(key, entry);
  }

  for (const rule of ALL_GRAMMAR_RULES) {
    for (const ex of rule.examples) {
      const key = stripRubyAndPunct(ex.jp);
      if (key && ex.en && !map.has(key)) {
        map.set(key, {
          en: ex.en.trim(),
          ur: ex.ur?.trim() || undefined,
          sd: ex.sd?.trim() || undefined,
        });
      }
    }
  }

  for (const passage of DOKKAI_PASSAGES) {
    for (const page of passage.pages) {
      for (const sent of page.sentences) {
        const key = stripRubyAndPunct(sent.jp);
        if (key && sent.en && !map.has(key)) {
          map.set(key, {
            en: sent.en.trim(),
            ur: sent.ur?.trim() || undefined,
            sd: sent.sd?.trim() || undefined,
          });
        }
      }
    }
  }

  for (const track of CHOUKAI_TRACKS) {
    const fullKey = stripRubyAndPunct(track.transcriptJp);
    if (fullKey && track.en && !map.has(fullKey)) {
      map.set(fullKey, {
        en: track.en.trim(),
        ur: track.ur?.trim() || undefined,
        sd: track.sd?.trim() || undefined,
      });
    }
  }

  cachedCorpusMap = map;
  return map;
}

// =========================================================================
// Natural Sense Extraction & English / Urdu / Sindhi Conjugation Helpers
// =========================================================================

const PRIMARY_ENGLISH_OVERRIDE: Record<string, string> = {
  私: "I",
  わたし: "I",
  僕: "I",
  ぼく: "I",
  俺: "I",
  あなた: "you",
  彼: "he",
  彼女: "she",
  みんな: "everyone",
  誰: "who",
  何: "what",
  どこ: "where",
  いつ: "when",
  どう: "how",
  なぜ: "why",
  どうして: "why",
  この: "this",
  その: "that",
  あの: "that",
  どの: "which",
  これ: "this",
  それ: "that",
  あれ: "that",
  今日: "today",
  明日: "tomorrow",
  昨日: "yesterday",
  きのう: "yesterday",
  毎日: "every day",
  週末: "the weekend",
  今: "now",
  朝: "morning",
  夜: "night",
  駅: "the station",
  京都: "Kyoto",
  東京: "Tokyo",
  大阪: "Osaka",
  公園: "the park",
  桜: "cherry blossoms",
  映画: "a movie",
  友達: "my friend",
  仕事: "work",
  前: "front",
  後ろ: "behind",
  中: "inside",
  外: "outside",
  上: "top",
  下: "under",
  隣: "next to",
  雨: "rain",
  雪: "snow",
  傘: "an umbrella",
  日本語: "Japanese",
  英語: "English",
  意味: "the meaning",
  言葉: "word",
  アニメ: "anime",
  電車: "train",
  バス: "bus",
  学校: "school",
  会社: "work",
  家: "home",
  部屋: "the room",
  時間: "time",
  時: "when",
  一緒: "together",
  ほう: "better",
  連絡: "contact",
  勉強: "study",
  練習: "practice",
  クリック: "click",
  降る: "fall",
  持つ: "take",
  行く: "go",
  来る: "come",
  帰る: "go home",
  見る: "watch",
  聞く: "listen",
  話す: "speak",
  言う: "say",
  書く: "write",
  読む: "read",
  食べる: "eat",
  飲む: "drink",
  買う: "buy",
  会う: "meet",
  待つ: "wait",
  分かる: "understand",
  知る: "know",
  調べる: "look up",
  思う: "think",
  作る: "make",
  使う: "use",
  忘れる: "forget",
  覚える: "remember",
  教える: "teach",
  始まる: "begin",
  始める: "start",
  終わる: "finish",
  休む: "rest",
  働く: "work",
  遊ぶ: "play",
  寝る: "sleep",
  起きる: "wake up",
  開ける: "open",
  閉める: "close",
  入る: "enter",
  出る: "leave",
  乗る: "ride",
  降りる: "get off",
  手伝う: "help",
  頑張る: "do our best",
  あげる: "give",
  もらう: "receive",
  くれる: "give",
  いる: "be",
  ある: "have",
  する: "do",
  なる: "become",
  いい: "good",
  良い: "good",
  悪い: "bad",
  新しい: "new",
  古い: "old",
  大きい: "big",
  小さい: "small",
  高い: "expensive",
  安い: "cheap",
  忙しい: "busy",
  楽しい: "fun",
  嬉しい: "happy",
  美味しい: "delicious",
  おいしい: "delicious",
  難しい: "difficult",
  簡単: "easy",
  好き: "like",
  嫌い: "dislike",
  大丈夫: "okay",
  すみません: "excuse me",
  ありがとう: "thank you",
  ゆっくり: "slowly",
  ちょっと: "a little",
  とても: "very",
  本当: "really",
  本当に: "really",
  また: "again",
  もう: "already",
  まだ: "still",
  すぐ: "right away",
  たくさん: "a lot",
  少し: "a little",
  全部: "everything",
  いつも: "always",
  よく: "often",
  時々: "sometimes",
};

const DETERMINER_WORDS: Record<string, { en: string; ur: string; sd: string }> = {
  この: { en: "this", ur: "یہ", sd: "هي" },
  その: { en: "that", ur: "وہ", sd: "اهو" },
  あの: { en: "that", ur: "وہ", sd: "اهو" },
  どの: { en: "which", ur: "کون سا", sd: "ڪهڙو" },
};

const HONORIFIC_PREFIXES = new Set(["お", "ご"]);

const OBJECT_MARKED_GA_VERBS = new Set([
  "分かる",
  "わかる",
  "できる",
  "出来る",
  "いる",
  "ある",
  "見える",
  "聞こえる",
  "好き",
  "嫌い",
  "上手",
  "下手",
  "欲しい",
]);

const FUTURE_TIME_WORDS = new Set([
  "明日",
  "あした",
  "来週",
  "来月",
  "来年",
  "週末",
  "今晩",
  "今夜",
  "あとで",
  "後で",
]);

const IRREGULAR_PAST: Record<string, string> = {
  be: "was",
  go: "went",
  come: "came",
  do: "did",
  have: "had",
  take: "took",
  bring: "brought",
  give: "gave",
  get: "got",
  make: "made",
  eat: "ate",
  drink: "drank",
  see: "saw",
  watch: "watched",
  look: "looked",
  read: "read",
  write: "wrote",
  speak: "spoke",
  talk: "talked",
  say: "said",
  tell: "told",
  hear: "heard",
  listen: "listened",
  buy: "bought",
  sell: "sold",
  meet: "met",
  know: "knew",
  understand: "understood",
  think: "thought",
  find: "found",
  forget: "forgot",
  sleep: "slept",
  wake: "woke",
  run: "ran",
  sit: "sat",
  stand: "stood",
  ride: "rode",
  leave: "left",
  begin: "began",
  fall: "fell",
  hold: "held",
  send: "sent",
  wear: "wore",
  become: "became",
  win: "won",
  lose: "lost",
  pay: "paid",
  put: "put",
  cut: "cut",
  teach: "taught",
  learn: "learned",
  study: "studied",
  try: "tried",
  carry: "carried",
  marry: "married",
  stop: "stopped",
  plan: "planned",
};

const URDU_VERB_OVERRIDES: Record<string, { stem: string; past: string }> = {
  行く: { stem: "جا", past: "گیا" },
  来る: { stem: "آ", past: "آیا" },
  帰る: { stem: "واپس جا", past: "واپس گیا" },
  見る: { stem: "دیکھ", past: "دیکھا" },
  聞く: { stem: "سن", past: "سنا" },
  話す: { stem: "بات کر", past: "بات کی" },
  言う: { stem: "کہ", past: "کہا" },
  読む: { stem: "پڑھ", past: "پڑھا" },
  書く: { stem: "لکھ", past: "لکھا" },
  食べる: { stem: "کھا", past: "کھایا" },
  飲む: { stem: "پی", past: "پیا" },
  買う: { stem: "خرید", past: "خریدا" },
  会う: { stem: "مل", past: "ملا" },
  待つ: { stem: "انتظار کر", past: "انتظار کیا" },
  分かる: { stem: "سمجھ", past: "سمجھا" },
  調べる: { stem: "جانچ", past: "جانچا" },
  持つ: { stem: "لے جا", past: "لے گیا" },
  降る: { stem: "برس", past: "برسا" },
  する: { stem: "کر", past: "کیا" },
  頑張る: { stem: "پوری کوشش کر", past: "پوری کوشش کی" },
};

const SINDHI_VERB_OVERRIDES: Record<string, { stem: string; past: string }> = {
  行く: { stem: "وڃ", past: "ويو" },
  来る: { stem: "اچ", past: "آيو" },
  帰る: { stem: "واپس وڃ", past: "واپس ويو" },
  見る: { stem: "ڏس", past: "ڏٺو" },
  聞く: { stem: "ٻڌ", past: "ٻڌو" },
  話す: { stem: "ڳالهائ", past: "ڳالهايو" },
  言う: { stem: "چؤ", past: "چيو" },
  読む: { stem: "پڙه", past: "پڙهيو" },
  書く: { stem: "لک", past: "لکيو" },
  食べる: { stem: "کائ", past: "کاڌو" },
  飲む: { stem: "پي", past: "پيتو" },
  買う: { stem: "خريد ڪر", past: "خريد ڪيو" },
  会う: { stem: "مل", past: "مليو" },
  待つ: { stem: "انتظار ڪر", past: "انتظار ڪيو" },
  分かる: { stem: "سمجه", past: "سمجهيو" },
  調べる: { stem: "جاچ", past: "جاچيو" },
  持つ: { stem: "کڻي وڃ", past: "کڻي ويو" },
  降る: { stem: "وس", past: "وسيو" },
  する: { stem: "ڪر", past: "ڪيو" },
  頑張る: { stem: "پوري ڪوشش ڪر", past: "پوري ڪوشش ڪئي" },
};

function cleanPrimaryEnSense(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/\([^)]*\)/g, " ")
    .split(/[;/,]/)[0]
    .replace(/\s+/g, " ")
    .trim();
}

function cleanPrimaryRtlSense(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/\([^)]*\)/g, " ")
    .replace(/\([^)]*$/g, " ")
    .split(/[;/،,]/)[0]
    .replace(/\s+/g, " ")
    .trim();
}

function getTokenEnSense(tok: SentenceWordToken): string {
  const base = tok.matchedBaseWord || tok.entry?.word || tok.surface;
  if (PRIMARY_ENGLISH_OVERRIDE[base]) return PRIMARY_ENGLISH_OVERRIDE[base];
  if (PRIMARY_ENGLISH_OVERRIDE[tok.surface]) return PRIMARY_ENGLISH_OVERRIDE[tok.surface];
  const raw = cleanPrimaryEnSense(tok.entry?.meaning);
  if (raw) return raw;
  return tok.romaji || tok.surface;
}

function getTokenUrSense(tok: SentenceWordToken): string {
  const raw = cleanPrimaryRtlSense(tok.entry?.urduMeaning);
  if (raw) return raw;
  return tok.entry?.meaningUrRo || getTokenEnSense(tok);
}

function getTokenSdSense(tok: SentenceWordToken): string {
  const raw = cleanPrimaryRtlSense(
    tok.entry?.sindhiMeaning || tok.entry?.urduMeaning
  );
  if (raw) return raw;
  return getTokenEnSense(tok);
}

function stripLeadingTo(verbPhrase: string): string {
  return verbPhrase.replace(/^to\s+/i, "").trim();
}

function toIngForm(verbPhrase: string): string {
  const clean = stripLeadingTo(verbPhrase);
  const parts = clean.split(/\s+/);
  const head = parts[0].toLowerCase();
  let ing = head;
  if (head === "be") ing = "being";
  else if (head === "have") ing = "having";
  else if (head === "do") ing = "doing";
  else if (head === "go") ing = "going";
  else if (head === "see") ing = "seeing";
  else if (head.endsWith("ie")) ing = head.slice(0, -2) + "ying";
  else if (head.endsWith("e") && !head.endsWith("ee")) ing = head.slice(0, -1) + "ing";
  else if (/^(?:run|sit|get|put|cut|stop|plan|swim|begin|shop|chat|travel)$/.test(head)) {
    ing = head + head.slice(-1) + "ing";
  } else {
    ing = head + "ing";
  }
  return [ing, ...parts.slice(1)].join(" ");
}

function toPastForm(verbPhrase: string): string {
  const clean = stripLeadingTo(verbPhrase);
  const parts = clean.split(/\s+/);
  const head = parts[0].toLowerCase();
  if (Object.values(IRREGULAR_PAST).includes(head)) {
    return [head, ...parts.slice(1)].join(" ");
  }
  const past =
    IRREGULAR_PAST[head] ||
    (head.endsWith("e")
      ? head + "d"
      : /[^aeiou]y$/.test(head)
      ? head.slice(0, -1) + "ied"
      : head + "ed");
  return [past, ...parts.slice(1)].join(" ");
}

function toThirdPersonSingular(verbPhrase: string): string {
  const clean = stripLeadingTo(verbPhrase);
  const parts = clean.split(/\s+/);
  const head = parts[0].toLowerCase();
  let v3 = head;
  if (head === "be") v3 = "is";
  else if (head === "have") v3 = "has";
  else if (head === "do") v3 = "does";
  else if (head === "go") v3 = "goes";
  else if (/(?:s|sh|ch|x|z)$/.test(head)) v3 = head + "es";
  else if (/[^aeiou]y$/.test(head)) v3 = head.slice(0, -1) + "ies";
  else v3 = head + "s";
  return [v3, ...parts.slice(1)].join(" ");
}

// =========================================================================
// Verb/Predicate Mood & Aspect Analyzer
// =========================================================================

type PredicateMood =
  | "request_polite"
  | "imperative"
  | "imperative_neg"
  | "volitional"
  | "offer_question"
  | "invitation"
  | "should_better"
  | "must"
  | "not_need_to"
  | "permission"
  | "prohibition"
  | "desire_present"
  | "desire_past"
  | "desire_neg"
  | "prog_present"
  | "prog_past"
  | "prog_neg"
  | "past_neg"
  | "past"
  | "neg"
  | "maybe"
  | "present";

interface PredicateAnalysis {
  mood: PredicateMood;
  isQuestion: boolean;
  isWhileDoing: boolean;
  isSequentialTe: boolean;
}

function analyzeSurfaceEnding(surface: string, tailText: string): PredicateAnalysis {
  const combined = surface + tailText;
  const isQuestion = /[か？?]$/.test(combined.replace(/[。！!\s]+$/g, ""));

  let mood: PredicateMood = "present";
  if (
    /(?:ていただけませんか|ていただけますか|てもらえませんか|てもらえますか|てくれませんか|てくれますか)/.test(
      combined
    )
  ) {
    mood = "request_polite";
  } else if (/(?:ないでください|ないで下さい)/.test(combined)) {
    mood = "imperative_neg";
  } else if (/(?:てください|て下さい|ください)/.test(combined)) {
    mood = "imperative";
  } else if (/ほうがいい/.test(combined)) {
    mood = "should_better";
  } else if (
    /(?:なければならない|なければなりません|なければいけない|なければいけません|ないと)/.test(
      combined
    )
  ) {
    mood = "must";
  } else if (/なくてもいい/.test(combined)) {
    mood = "not_need_to";
  } else if (/(?:てはいけない|てはいけません|てはだめ)/.test(combined)) {
    mood = "prohibition";
  } else if (/(?:てもいい|てもかまいません)/.test(combined)) {
    mood = "permission";
  } else if (/ましょうか/.test(combined)) {
    mood = "offer_question";
  } else if (/ましょう/.test(combined)) {
    mood = "volitional";
  } else if (/ませんか/.test(combined)) {
    mood = "invitation";
  } else if (/たかった/.test(surface)) {
    mood = "desire_past";
  } else if (/たくない/.test(surface)) {
    mood = "desire_neg";
  } else if (/たい(?:です|と|けど|んだ)?$/.test(surface)) {
    mood = "desire_present";
  } else if (
    /(?:ていませんでした|ていなかった|ていません|ていない|でいません|でいない)/.test(
      combined
    )
  ) {
    mood = "prog_neg";
  } else if (/(?:ていました|ていた|でいました|でいた)/.test(combined)) {
    mood = "prog_past";
  } else if (/(?:ています|ている|でいます|でいる|ております|ており)/.test(combined)) {
    mood = "prog_present";
  } else if (
    /(?:ませんでした|なかった|くなかった|じゃなかった|ではなかった)/.test(
      combined
    )
  ) {
    mood = "past_neg";
  } else if (/(?:ました|でした|だった|かった|[ただ])$/.test(surface)) {
    mood = "past";
  } else if (/(?:ません|ない|くない|じゃない|ではない|ありません)/.test(combined)) {
    mood = "neg";
  } else if (/(?:でしょう|だろう|かもしれません|かもしれない)/.test(combined)) {
    mood = "maybe";
  }

  return {
    mood,
    isQuestion,
    isWhileDoing: /ながら/.test(surface),
    isSequentialTe: /[てで]$/.test(surface),
  };
}

// =========================================================================
// Clause Splitting & Semantic Role Grouping
// =========================================================================

interface ClauseUnit {
  tokens: SentenceWordToken[];
  connectorEn?: string;
  connectorUr?: string;
  connectorSd?: string;
  connectorType?: "because" | "but" | "when" | "while" | "even_though" | "and";
}

function splitSentenceIntoClauses(tokens: SentenceWordToken[]): ClauseUnit[] {
  const nonEmpty = tokens.filter(
    (t) => !(t.isPunctuation && !/[、,。！？!?]/.test(t.surface))
  );
  const clauses: ClauseUnit[] = [];
  let buf: SentenceWordToken[] = [];

  for (let i = 0; i < nonEmpty.length; i += 1) {
    const tok = nonEmpty[i];
    const next = nonEmpty[i + 1];

    if (tok.isPunctuation) {
      if (/[、,]/.test(tok.surface) && buf.length > 0) {
        const last = buf[buf.length - 1];
        if (last && /[てで]$/.test(last.surface) && !last.isPunctuation) {
          clauses.push({
            tokens: buf,
            connectorType: "and",
            connectorEn: "and",
            connectorUr: "اور",
            connectorSd: "۽",
          });
          buf = [];
        } else if (
          last &&
          (last.surface === "は" || last.surface === "時") &&
          buf.some(
            (b) =>
              b.partOfSpeech === "Inflected Form" || b.partOfSpeech === "Verb"
          ) &&
          buf.some((b) => b.surface === "時")
        ) {
          clauses.push({
            tokens: buf,
            connectorType: "when",
            connectorEn: "when",
            connectorUr: "جب",
            connectorSd: "جڏهن",
          });
          buf = [];
        }
      }
      continue;
    }

    if (
      tok.surface === "ので" ||
      (tok.surface === "から" &&
        buf.some(
          (b) =>
            b.partOfSpeech === "Inflected Form" ||
            b.partOfSpeech === "Verb" ||
            b.partOfSpeech === "I-Adj" ||
            b.surface === "忙しい" ||
            b.surface === "です"
        ))
    ) {
      clauses.push({
        tokens: buf,
        connectorType: "because",
        connectorEn: "because",
        connectorUr: "کیونکہ",
        connectorSd: "ڇو ته",
      });
      buf = [];
      continue;
    }

    if (tok.surface === "のに") {
      clauses.push({
        tokens: buf,
        connectorType: "even_though",
        connectorEn: "even though",
        connectorUr: "حالانکہ",
        connectorSd: "جيتوڻيڪ",
      });
      buf = [];
      continue;
    }

    if (
      tok.surface === "けど" ||
      tok.surface === "けれど" ||
      tok.surface === "けれども"
    ) {
      clauses.push({
        tokens: buf,
        connectorType: "but",
        connectorEn: "but",
        connectorUr: "لیکن",
        connectorSd: "پر",
      });
      buf = [];
      continue;
    }

    if (
      tok.surface === "が" &&
      next &&
      next.isPunctuation &&
      /[、,]/.test(next.surface) &&
      buf.some(
        (b) =>
          b.surface === "すみません" ||
          b.partOfSpeech === "Inflected Form" ||
          b.partOfSpeech === "Verb" ||
          b.surface === "です"
      )
    ) {
      const isApology = buf.some((b) => b.surface === "すみません");
      clauses.push({
        tokens: buf,
        connectorType: "but",
        connectorEn: isApology ? "," : "but",
        connectorUr: isApology ? "،" : "لیکن",
        connectorSd: isApology ? "،" : "پر",
      });
      buf = [];
      continue;
    }

    if (/ながら$/.test(tok.surface)) {
      buf.push(tok);
      clauses.push({
        tokens: buf,
        connectorType: "while",
        connectorEn: "while",
        connectorUr: "دیکھتے ہوئے",
        connectorSd: "ڏسندي",
      });
      buf = [];
      continue;
    }

    if (tok.surface === "時" && (next?.surface === "は" || next?.surface === "に")) {
      clauses.push({
        tokens: buf,
        connectorType: "when",
        connectorEn: "when",
        connectorUr: "جب",
        connectorSd: "جڏهن",
      });
      buf = [];
      i += 1;
      continue;
    }

    buf.push(tok);
  }

  if (buf.length > 0) {
    clauses.push({ tokens: buf });
  }
  return clauses;
}

interface TranslatedClause {
  en: string;
  ur: string;
  sd: string;
  isQuestion: boolean;
  hasExplicitExclamation: boolean;
}

const CASE_PARTICLES = new Set([
  "は", "が", "を", "に", "へ", "で", "と", "も", "から", "まで", "より", "よ", "ね", "な", "か",
]);

const TIME_WORDS = new Set([
  "今日", "明日", "あした", "昨日", "きのう", "毎日", "今朝", "今夜", "今晩",
  "先週", "今週", "来週", "週末", "去年", "今年", "来年", "朝", "昼", "夕方",
  "夜", "今", "さっき", "あとで", "後で",
]);

const SPATIAL_NOUNS: Record<string, { en: string; ur: string; sd: string }> = {
  前: { en: "in front of", ur: "کے سامنے", sd: "جي اڳيان" },
  後ろ: { en: "behind", ur: "کے پیچھے", sd: "جي پٺيان" },
  中: { en: "inside", ur: "کے اندر", sd: "جي اندر" },
  外: { en: "outside", ur: "کے باہر", sd: "جي ٻاهر" },
  上: { en: "on top of", ur: "کے اوپر", sd: "جي مٿان" },
  下: { en: "under", ur: "کے نیچے", sd: "جي هيٺان" },
  隣: { en: "next to", ur: "کے برابر میں", sd: "جي پاسي ۾" },
  近く: { en: "near", ur: "کے قریب", sd: "جي ويجهو" },
  間: { en: "between", ur: "کے درمیان", sd: "جي وچ ۾" },
};

function translateSingleClause(
  clause: ClauseUnit,
  rawSentenceText: string,
  inheritedSubject?: string
): TranslatedClause & { detectedSubject?: string } {
  const toks = clause.tokens;
  if (!toks.length) {
    return { en: "", ur: "", sd: "", isQuestion: false, hasExplicitExclamation: false };
  }

  if (
    toks.length === 1 &&
    (toks[0].surface === "すみません" || toks[0].surface === "ごめんなさい")
  ) {
    const isGomen = toks[0].surface === "ごめんなさい";
    return {
      en: isGomen ? "I'm sorry" : "excuse me",
      ur: isGomen ? "مجھے معاف کریں" : "معاف کیجیے",
      sd: isGomen ? "مون کي معاف ڪريو" : "معاف ڪجو",
      isQuestion: false,
      hasExplicitExclamation: false,
    };
  }

  interface MergedItem {
    en: string;
    ur: string;
    sd: string;
    rawJp: string;
    baseWord: string;
    pos: string;
    isTime?: boolean;
    isFutureTime?: boolean;
    isAdverb?: boolean;
    isVerb?: boolean;
    isAdj?: boolean;
    isPurposeGo?: boolean; // e.g. 見に行く / 見に行きませんか -> "go to watch"
    purposeVerbEn?: string;
    purposeVerbUr?: string;
    purposeVerbSd?: string;
    particle?: string;
  }

  const items: MergedItem[] = [];
  let idx = 0;

  while (idx < toks.length) {
    const cur = toks[idx];
    const nxt1 = toks[idx + 1];
    const nxt2 = toks[idx + 2];

    // Skip honorific prefixes お / ご cleanly when followed by a noun
    if (HONORIFIC_PREFIXES.has(cur.surface) && nxt1 && !nxt1.isPunctuation) {
      idx += 1;
      continue;
    }

    // Phrase: もう + 一度 / 一回 -> "once again"
    if (
      cur.surface === "もう" &&
      nxt1 &&
      (nxt1.surface === "一度" || nxt1.surface === "一回")
    ) {
      items.push({
        en: "once again",
        ur: "ایک بار پھر",
        sd: "هڪ دفعو ٻيهر",
        rawJp: cur.surface + nxt1.surface,
        baseWord: cur.surface + nxt1.surface,
        pos: "Adverb",
        isAdverb: true,
      });
      idx += 2;
      continue;
    }

    // Determiner この/その/あの/どの + Noun
    const det = DETERMINER_WORDS[cur.surface];
    if (det && nxt1 && !CASE_PARTICLES.has(nxt1.surface)) {
      const nounBase = nxt1.matchedBaseWord || nxt1.entry?.word || nxt1.surface;
      const trailingP =
        nxt2 && CASE_PARTICLES.has(nxt2.surface) ? nxt2.surface : undefined;
      items.push({
        en: `${det.en} ${getTokenEnSense(nxt1)}`,
        ur: `${det.ur} ${getTokenUrSense(nxt1)}`,
        sd: `${det.sd} ${getTokenSdSense(nxt1)}`,
        rawJp: cur.surface + nxt1.surface,
        baseWord: nounBase,
        pos: "NounPhrase",
        isTime: TIME_WORDS.has(nxt1.surface),
        isFutureTime: FUTURE_TIME_WORDS.has(nxt1.surface),
        particle: trailingP,
      });
      idx += trailingP ? 3 : 2;
      continue;
    }

    // Phrase: [V-stem+に] single token (e.g. 見に) + [行く/来る]
    const nextIsGoCome =
      nxt1 &&
      (nxt1.matchedBaseWord === "行く" ||
        nxt1.matchedBaseWord === "来る" ||
        nxt1.entry?.word === "行く" ||
        nxt1.entry?.word === "来る" ||
        /^(?:行き|来)/.test(nxt1.surface));
    if (
      cur.surface.endsWith("に") &&
      (cur.partOfSpeech === "Verb" || /purpose/i.test(cur.entry?.meaning || "")) &&
      nextIsGoCome &&
      nxt1
    ) {
      const verbEn = stripLeadingTo(getTokenEnSense(cur));
      const verbUr = getTokenUrSense(cur);
      const verbSd = getTokenSdSense(cur);
      const isCome = nxt1.matchedBaseWord === "来る" || nxt1.surface.startsWith("来");
      const goBase = isCome ? "来る" : "行く";
      items.push({
        en: `${isCome ? "come" : "go"} to ${verbEn}`,
        ur: getTokenUrSense(nxt1),
        sd: getTokenSdSense(nxt1),
        rawJp: nxt1.surface,
        baseWord: goBase,
        pos: "Verb",
        isVerb: true,
        isPurposeGo: true,
        purposeVerbEn: verbEn,
        purposeVerbUr: verbUr,
        purposeVerbSd: verbSd,
      });
      idx += 2;
      continue;
    }

    // Phrase: [V-stem] + に + [行く/来る] (only when cur is actually a Verb!)
    const curIsVerb =
      cur.partOfSpeech === "Inflected Form" ||
      cur.partOfSpeech === "Verb" ||
      /Verb/.test(cur.partOfSpeech || "") ||
      /^(?:見|買い|食べ|飲み|遊び|会い|聞き|取り|迎え|調べ)$/.test(cur.surface);
    if (
      curIsVerb &&
      nxt1?.surface === "に" &&
      nxt2 &&
      (nxt2.matchedBaseWord === "行く" ||
        nxt2.matchedBaseWord === "来る" ||
        nxt2.entry?.word === "行く" ||
        nxt2.entry?.word === "来る" ||
        /^(?:行き|来)/.test(nxt2.surface))
    ) {
      const verbEn = stripLeadingTo(getTokenEnSense(cur));
      const verbUr = getTokenUrSense(cur);
      const verbSd = getTokenSdSense(cur);
      const isCome = nxt2.matchedBaseWord === "来る" || nxt2.surface.startsWith("来");
      const goBase = isCome ? "来る" : "行く";
      const goEn = stripLeadingTo(getTokenEnSense(nxt2));
      items.push({
        en: `${goEn} to ${verbEn}`,
        ur: getTokenUrSense(nxt2),
        sd: getTokenSdSense(nxt2),
        rawJp: nxt2.surface,
        baseWord: goBase,
        pos: "Verb",
        isVerb: true,
        isPurposeGo: true,
        purposeVerbEn: verbEn,
        purposeVerbUr: verbUr,
        purposeVerbSd: verbSd,
      });
      idx += 3;
      continue;
    }

    // Phrase: [N1] + の + [N2]
    if (
      nxt1 &&
      nxt1.surface === "の" &&
      nxt2 &&
      !CASE_PARTICLES.has(nxt2.surface)
    ) {
      const n1En = getTokenEnSense(cur);
      const n2En = getTokenEnSense(nxt2);
      const n1Ur = getTokenUrSense(cur);
      const n2Ur = getTokenUrSense(nxt2);
      const n1Sd = getTokenSdSense(cur);
      const n2Sd = getTokenSdSense(nxt2);

      let combinedEn = "";
      let combinedUr = "";
      let combinedSd = "";
      const spatial = SPATIAL_NOUNS[nxt2.surface];
      if (spatial) {
        combinedEn = `${spatial.en} ${n1En}`;
        combinedUr = `${n1Ur} ${spatial.ur}`;
        combinedSd = `${n1Sd} ${spatial.sd}`;
      } else if (TIME_WORDS.has(cur.surface) && TIME_WORDS.has(nxt2.surface)) {
        combinedEn = `${n1En} ${n2En}`;
        combinedUr = `${n1Ur} ${n2Ur}`;
        combinedSd = `${n1Sd} ${n2Sd}`;
      } else {
        combinedEn = `${n1En}'s ${n2En}`;
        combinedUr = `${n1Ur} کا ${n2Ur}`;
        combinedSd = `${n1Sd} جو ${n2Sd}`;
      }

      const trailingP = toks[idx + 3];
      const hasP = trailingP && CASE_PARTICLES.has(trailingP.surface);
      items.push({
        en: combinedEn,
        ur: combinedUr,
        sd: combinedSd,
        rawJp: cur.surface + "の" + nxt2.surface,
        baseWord: nxt2.surface,
        pos: "NounPhrase",
        isTime:
          TIME_WORDS.has(cur.surface) ||
          TIME_WORDS.has(nxt2.surface) ||
          /時|日|朝|夜/.test(nxt2.surface),
        isFutureTime:
          FUTURE_TIME_WORDS.has(cur.surface) || FUTURE_TIME_WORDS.has(nxt2.surface),
        particle: hasP ? trailingP.surface : undefined,
      });
      idx += hasP ? 4 : 3;
      continue;
    }

    // Phrase: [ActionNoun] + する conjugations
    if (
      nxt1 &&
      /^(?:する|します|しました|しません|しませんでした|しています|している|していました|していた|して|した|したい|しよう|しましょう|すれば|できる|できます)$/.test(
        nxt1.surface
      )
    ) {
      let combinedSurface = nxt1.surface;
      let extraAdvance = 0;
      const tail2 = toks[idx + 2];
      if (
        tail2 &&
        /^(?:います|いました|いません|いる|いた|いない|ください|いただけませんか|いただけますか|もらえますか|もらえませんか)$/.test(
          tail2.surface
        )
      ) {
        combinedSurface += tail2.surface;
        extraAdvance = 1;
      }

      const isActionNoun =
        /^(?:勉強|練習|連絡|確認|準備|質問|説明|クリック|仕事|料理|掃除|洗濯|買い物|電話|予約|案内|紹介|運動|散歩)$/.test(
          cur.surface
        );

      if (isActionNoun || !toks[idx + 1 + extraAdvance]) {
        const baseEn = getTokenEnSense(cur);
        const baseUr = getTokenUrSense(cur);
        const baseSd = getTokenSdSense(cur);
        items.push({
          en: baseEn,
          ur: baseUr ? `${baseUr} کرنا` : "کرنا",
          sd: baseSd ? `${baseSd} ڪرڻ` : "ڪرڻ",
          rawJp: cur.surface + combinedSurface,
          baseWord: "する",
          pos: "Verb",
          isVerb: true,
        });
        idx += 2 + extraAdvance;
        continue;
      }
    }

    if (CASE_PARTICLES.has(cur.surface)) {
      if (items.length > 0 && !items[items.length - 1].particle) {
        items[items.length - 1].particle = cur.surface;
      }
      idx += 1;
      continue;
    }

    if (
      items.length > 0 &&
      items[items.length - 1].isVerb &&
      /[てで]$/.test(items[items.length - 1].rawJp) &&
      /^(?:います|いました|いません|いる|いた|いない|いきます|いった|いく|きます|きた|くる|ください|いただけませんか|いただけますか|もらえますか|もらえませんか)$/.test(
        cur.surface
      )
    ) {
      items[items.length - 1].rawJp += cur.surface;
      idx += 1;
      continue;
    }

    if (
      cur.surface === "ほう" &&
      nxt1?.surface === "が" &&
      nxt2 &&
      /^(?:いい|よい|良い)/.test(nxt2.surface)
    ) {
      let skipExtra = 3;
      const tail3 = toks[idx + 3];
      if (tail3 && /^(?:です|ですよ|ですね|だ)$/.test(tail3.surface)) {
        skipExtra = 4;
      }
      if (items.length > 0 && items[items.length - 1].isVerb) {
        items[items.length - 1].rawJp += "ほうがいい";
      }
      idx += skipExtra;
      continue;
    }

    if (
      /^(?:です|ですよ|ですね|でした|でしょうか|ですか|ではない|じゃない|じゃありません|ありません|あります|います|ください|ましょう|ましょうか|ませんか|ません|ました|ますか|ます|ていただけませんか|ていただけますか|でしょう|かもしれません|のです|んです|のですか|んですか)$/.test(
        cur.surface
      ) &&
      items.length > 0
    ) {
      items[items.length - 1].rawJp += cur.surface;
      idx += 1;
      continue;
    }

    const baseWord = cur.matchedBaseWord || cur.entry?.word || cur.surface;
    const isVerb =
      cur.partOfSpeech === "Inflected Form" ||
      cur.partOfSpeech === "Verb" ||
      /Verb/.test(cur.partOfSpeech || "");
    const isAdj =
      cur.partOfSpeech === "I-Adj" ||
      cur.partOfSpeech === "Na-Adj" ||
      /^(?:忙しい|新しい|古い|大きい|小さい|高い|安い|楽しい|嬉しい|悲しい|美味しい|おいしい|難しい|いい|良い|悪い|大好き|好き|嫌い|大丈夫|綺麗|きれい|静か|元気|有名|便利|親切|簡単)$/.test(
        baseWord
      );
    const isAdverb =
      cur.partOfSpeech === "Adverb" ||
      /^(?:ゆっくり|ちょっと|もっと|ずっと|きっと|やっと|たぶん|ぜひ|もちろん|やっぱり|やはり|実は|本当に|本当|また|もう|まだ|すぐ|たくさん|少し|いつも|よく|時々|毎日|一緒に|一緒)$/.test(
        cur.surface
      );
    const isTime =
      TIME_WORDS.has(cur.surface) ||
      (cur.partOfSpeech === "Number / Time" &&
        /(?:時|分|日|月|年|週間|曜日)/.test(cur.surface));

    const trailingP =
      nxt1 && CASE_PARTICLES.has(nxt1.surface) ? nxt1.surface : undefined;
    items.push({
      en: getTokenEnSense(cur),
      ur: getTokenUrSense(cur),
      sd: getTokenSdSense(cur),
      rawJp: cur.surface,
      baseWord,
      pos: cur.partOfSpeech || "Word",
      isVerb,
      isAdj,
      isAdverb,
      isTime,
      isFutureTime: FUTURE_TIME_WORDS.has(cur.surface),
      particle: trailingP,
    });
    idx += trailingP ? 2 : 1;
  }

  // Pre-nominal adjective attachment (e.g. 新しい + 言葉 -> "new word")
  const mergedItems: MergedItem[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const it = items[i];
    const nxt = items[i + 1];
    if (
      it.isAdj &&
      !it.particle &&
      nxt &&
      !nxt.isVerb &&
      !nxt.isAdj
    ) {
      mergedItems.push({
        ...nxt,
        en: `${it.en} ${nxt.en}`,
        ur: `${it.ur} ${nxt.ur}`,
        sd: `${it.sd} ${nxt.sd}`,
      });
      i += 1;
    } else if (
      it.isAdverb &&
      !it.particle &&
      nxt &&
      nxt.isAdj
    ) {
      // e.g. ちょっと + 忙しい -> "a little busy"
      mergedItems.push({
        ...nxt,
        en: `${it.en} ${nxt.en}`,
        ur: `${it.ur} ${nxt.ur}`,
        sd: `${it.sd} ${nxt.sd}`,
      });
      i += 1;
    } else {
      mergedItems.push(it);
    }
  }

  // Find clause-final predicate
  let predIdx = mergedItems.length - 1;
  while (predIdx > 0 && mergedItems[predIdx].isAdverb) {
    predIdx -= 1;
  }
  const predicateItem = predIdx >= 0 ? mergedItems[predIdx] : null;
  const predTakesGaObject = Boolean(
    predicateItem && OBJECT_MARKED_GA_VERBS.has(predicateItem.baseWord)
  );

  let topicOrSubject: MergedItem | null = null;
  const timePhrases: MergedItem[] = [];
  const placePhrases: MergedItem[] = [];
  const companionPhrases: MergedItem[] = [];
  const objectPhrases: MergedItem[] = [];
  const adverbPhrases: MergedItem[] = [];
  const predicateModifiers: MergedItem[] = [];

  for (let i = 0; i < mergedItems.length; i += 1) {
    if (i === predIdx) continue;
    const it = mergedItems[i];
    if (it.particle === "は" || it.particle === "も") {
      if (it.isTime) {
        timePhrases.push(it);
      } else if (!topicOrSubject) {
        topicOrSubject = it;
      } else {
        objectPhrases.push(it);
      }
    } else if (it.particle === "が") {
      if (predTakesGaObject) {
        objectPhrases.push(it);
      } else if (it.isTime) {
        timePhrases.push(it);
      } else if (!topicOrSubject) {
        topicOrSubject = it;
      } else {
        objectPhrases.push(it);
      }
    } else if (it.particle === "を") {
      objectPhrases.push(it);
    } else if (it.particle === "に" || it.particle === "へ") {
      if (
        it.isTime ||
        /(?:o'clock|morning|night|today|tomorrow|yesterday|weekend)/i.test(it.en)
      ) {
        timePhrases.push(it);
      } else if (it.rawJp === "一緒") {
        adverbPhrases.push({
          ...it,
          en: "together",
          ur: "ساتھ مل کر",
          sd: "گڏجي",
        });
      } else {
        placePhrases.push(it);
      }
    } else if (it.particle === "で") {
      placePhrases.push(it);
    } else if (it.particle === "と") {
      companionPhrases.push(it);
    } else if (it.particle === "から") {
      timePhrases.push({
        ...it,
        en: `from ${it.en}`,
        ur: `${it.ur} سے`,
        sd: `${it.sd} کان`,
      });
    } else if (it.particle === "まで") {
      timePhrases.push({
        ...it,
        en: `until ${it.en}`,
        ur: `${it.ur} تک`,
        sd: `${it.sd} تائين`,
      });
    } else if (it.isTime) {
      timePhrases.push(it);
    } else if (it.isAdverb || it.rawJp === "一緒" || it.rawJp === "一度") {
      adverbPhrases.push(it);
    } else if (it.isVerb && predicateItem) {
      predicateModifiers.push(it);
    } else {
      objectPhrases.push(it);
    }
  }

  const rawPredText = predicateItem?.rawJp || "";
  const clauseTailText = toks
    .slice(Math.max(0, toks.length - 3))
    .map((t) => t.surface)
    .join("");
  const predAnalysis = analyzeSurfaceEnding(rawPredText, clauseTailText);
  const hasExplicitQuestion =
    predAnalysis.isQuestion ||
    /[？?]$/.test(rawSentenceText.trim()) ||
    toks.some((t) => /^(?:何|誰|どこ|いつ|どう|なぜ|どうして)$/.test(t.surface));

  let subjEn = topicOrSubject?.en || inheritedSubject || "";
  let subjUr = topicOrSubject?.ur || "";
  let subjSd = topicOrSubject?.sd || "";

  if (!subjEn) {
    if (predAnalysis.mood === "volitional") {
      subjEn = "we";
      subjUr = "ہم";
      subjSd = "اسان";
    } else if (
      predAnalysis.mood === "request_polite" ||
      predAnalysis.mood === "invitation" ||
      predAnalysis.mood === "should_better" ||
      hasExplicitQuestion
    ) {
      subjEn = "you";
      subjUr = "آپ";
      subjSd = "اوهان";
    } else if (predicateItem?.rawJp.startsWith("降")) {
      subjEn = "it";
    } else {
      subjEn = "I";
      subjUr = "میں";
      subjSd = "مان";
    }
  }

  const hasFutureContext = timePhrases.some((t) => t.isFutureTime);
  const isCompoundCarryGo =
    predicateModifiers.some((m) => m.rawJp.startsWith("持")) &&
    predicateItem?.baseWord === "行く";

  let effectiveVerbBase = isCompoundCarryGo
    ? "take"
    : predicateItem
    ? stripLeadingTo(predicateItem.en)
    : "do";

  if (predicateItem?.baseWord === "頑張る") {
    effectiveVerbBase =
      predAnalysis.mood === "volitional"
        ? "do our best"
        : predAnalysis.mood === "imperative"
        ? "do your best"
        : "do my best";
  }

  const isCopulaAdj = Boolean(predicateItem?.isAdj);
  let enVerbPhrase = "";
  let skipSubject = false;

  if (isCopulaAdj) {
    const bePres =
      subjEn.toLowerCase() === "i"
        ? "am"
        : /^(?:we|you|they)$/i.test(subjEn)
        ? "are"
        : "is";
    const bePast = /^(?:we|you|they)$/i.test(subjEn) ? "were" : "was";
    if (predAnalysis.mood === "past") enVerbPhrase = `${bePast} ${effectiveVerbBase}`;
    else if (predAnalysis.mood === "neg") enVerbPhrase = `${bePres} not ${effectiveVerbBase}`;
    else if (predAnalysis.mood === "past_neg") enVerbPhrase = `${bePast} not ${effectiveVerbBase}`;
    else if (predAnalysis.mood === "maybe") enVerbPhrase = `will probably be ${effectiveVerbBase}`;
    else enVerbPhrase = `${bePres} ${effectiveVerbBase}`;
  } else if (predicateItem?.isPurposeGo) {
    const goWord = predicateItem.baseWord === "来る" ? "come" : "go";
    const purposePart = predicateItem.purposeVerbEn || "see";
    switch (predAnalysis.mood) {
      case "invitation":
        skipSubject = true;
        enVerbPhrase = `would you like to ${goWord} to ${purposePart}`;
        break;
      case "volitional":
        skipSubject = true;
        enVerbPhrase = `Let's ${goWord} to ${purposePart}`;
        break;
      case "past":
        enVerbPhrase = `${toPastForm(goWord)} to ${purposePart}`;
        break;
      case "request_polite":
        skipSubject = true;
        enVerbPhrase = `Could you please ${goWord} to ${purposePart}`;
        break;
      default:
        enVerbPhrase = `${goWord} to ${purposePart}`;
        break;
    }
  } else {
    switch (predAnalysis.mood) {
      case "request_polite":
        skipSubject = true;
        enVerbPhrase = `could you please ${effectiveVerbBase}`;
        break;
      case "imperative":
        skipSubject = true;
        enVerbPhrase = `please ${effectiveVerbBase}`;
        break;
      case "imperative_neg":
        skipSubject = true;
        enVerbPhrase = `please do not ${effectiveVerbBase}`;
        break;
      case "volitional":
        skipSubject = true;
        enVerbPhrase = `let's ${effectiveVerbBase}`;
        break;
      case "offer_question":
        skipSubject = true;
        enVerbPhrase = `shall we ${effectiveVerbBase}`;
        break;
      case "invitation":
        skipSubject = true;
        enVerbPhrase = `would you like to ${effectiveVerbBase}`;
        break;
      case "should_better":
        skipSubject = true;
        enVerbPhrase = `you should ${effectiveVerbBase}`;
        break;
      case "must":
        enVerbPhrase = `must ${effectiveVerbBase}`;
        break;
      case "not_need_to":
        enVerbPhrase = `don't have to ${effectiveVerbBase}`;
        break;
      case "permission":
        enVerbPhrase = `may ${effectiveVerbBase}`;
        break;
      case "prohibition":
        enVerbPhrase = `must not ${effectiveVerbBase}`;
        break;
      case "desire_present":
        enVerbPhrase = `want to ${effectiveVerbBase}`;
        break;
      case "desire_past":
        enVerbPhrase = `wanted to ${effectiveVerbBase}`;
        break;
      case "desire_neg":
        enVerbPhrase = `don't want to ${effectiveVerbBase}`;
        break;
      case "prog_present": {
        const bePres =
          subjEn.toLowerCase() === "i"
            ? "am"
            : /^(?:we|you|they)$/i.test(subjEn)
            ? "are"
            : "is";
        enVerbPhrase = `${bePres} ${toIngForm(effectiveVerbBase)}`;
        break;
      }
      case "prog_past": {
        const bePast = /^(?:we|you|they)$/i.test(subjEn) ? "were" : "was";
        enVerbPhrase = `${bePast} ${toIngForm(effectiveVerbBase)}`;
        break;
      }
      case "prog_neg": {
        const bePres =
          subjEn.toLowerCase() === "i"
            ? "am"
            : /^(?:we|you|they)$/i.test(subjEn)
            ? "are"
            : "is";
        enVerbPhrase = `${bePres} not ${toIngForm(effectiveVerbBase)}`;
        break;
      }
      case "past":
        enVerbPhrase = toPastForm(effectiveVerbBase);
        break;
      case "neg":
        if (hasExplicitQuestion) {
          skipSubject = true;
          enVerbPhrase = `don't ${subjEn} ${effectiveVerbBase}`;
        } else {
          const doesNot = /^(?:i|we|you|they)$/i.test(subjEn) ? "don't" : "doesn't";
          enVerbPhrase = `${doesNot} ${effectiveVerbBase}`;
        }
        break;
      case "past_neg":
        enVerbPhrase = `didn't ${effectiveVerbBase}`;
        break;
      case "maybe":
        enVerbPhrase = `will probably ${effectiveVerbBase}`;
        break;
      default: {
        if (clause.connectorType === "while") {
          skipSubject = true;
          enVerbPhrase = `${toIngForm(effectiveVerbBase)}`;
        } else if (hasExplicitQuestion) {
          skipSubject = true;
          const aux = /^(?:i|we|you|they)$/i.test(subjEn) ? "do" : "does";
          enVerbPhrase = `${aux} ${subjEn} ${effectiveVerbBase}`;
        } else if (hasFutureContext) {
          enVerbPhrase = `will ${effectiveVerbBase}`;
        } else if (/^(?:i|we|you|they)$/i.test(subjEn)) {
          enVerbPhrase = effectiveVerbBase;
        } else {
          enVerbPhrase = toThirdPersonSingular(effectiveVerbBase);
        }
        break;
      }
    }
  }

  // Keep English predicate cleanly ordered depending on whether it's "go to [verb] [object] [place]"
  const objEn = objectPhrases.map((o) => o.en).join(" ");
  const placeEn = placePhrases
    .map((p) => {
      if (
        /^(?:in front of|behind|inside|outside|on top of|under|next to|near|between)/i.test(
          p.en
        )
      ) {
        return p.en;
      }
      if (p.particle === "へ" || p.particle === "に") {
        return p.en === "home" ? "home" : `to ${p.en}`;
      }
      return `at ${p.en}`;
    })
    .join(" ");
  const compEn = companionPhrases.map((c) => `with ${c.en}`).join(" ");
  const timeEn = timePhrases
    .map((t) => {
      if (t.particle === "に" && !/^(?:today|tomorrow|yesterday|every day)/i.test(t.en)) {
        if (t.en === "the weekend") return "on the weekend";
        return `at ${t.en}`;
      }
      return t.en;
    })
    .join(" ");
  const advEn = adverbPhrases.map((a) => a.en).join(" ");

  const enPieces: string[] = [];
  if (
    timeEn &&
    predAnalysis.mood !== "request_polite" &&
    predAnalysis.mood !== "invitation" &&
    clause.connectorType !== "because"
  ) {
    enPieces.push(timeEn + ",");
  }
  if (!skipSubject && subjEn) {
    enPieces.push(subjEn);
  }
  if (
    advEn &&
    /^(?:often|always|usually|sometimes|really|actually|already|still)$/i.test(advEn)
  ) {
    enPieces.push(advEn);
    enPieces.push(enVerbPhrase);
  } else {
    enPieces.push(enVerbPhrase);
  }

  if (predicateItem?.isPurposeGo) {
    if (objEn) enPieces.push(objEn);
    if (placeEn) enPieces.push(placeEn);
    if (compEn) enPieces.push(compEn);
    if (timeEn && predAnalysis.mood === "invitation") enPieces.push(timeEn);
  } else {
    if (objEn) enPieces.push(objEn);
    if (compEn) enPieces.push(compEn);
    if (placeEn) enPieces.push(placeEn);
    if (
      advEn &&
      !/^(?:often|always|usually|sometimes|really|actually|already|still)$/i.test(
        advEn
      )
    ) {
      enPieces.push(advEn);
    }
    if (
      timeEn &&
      (predAnalysis.mood === "request_polite" || clause.connectorType === "because")
    ) {
      enPieces.push(timeEn);
    }
  }

  const enClause = enPieces
    .filter(Boolean)
    .join(" ")
    .replace(/\s+,/g, ",")
    .replace(/\s+/g, " ")
    .trim();

  // ---------------- Assemble Natural Urdu SOV Clause ----------------
  const urSlots: string[] = [];
  if (timePhrases.length) {
    urSlots.push(
      timePhrases
        .map((t) =>
          t.particle === "に" && !t.ur.includes("بجے") ? `${t.ur} پر` : t.ur
        )
        .join(" ")
    );
  }
  if (topicOrSubject) {
    urSlots.push(topicOrSubject.ur);
  } else if (predAnalysis.mood === "request_polite") {
    urSlots.push("کیا آپ براہ کرم");
  } else if (predAnalysis.mood === "invitation") {
    urSlots.push("کیا آپ");
  }
  if (companionPhrases.length) {
    urSlots.push(companionPhrases.map((c) => `${c.ur} کے ساتھ`).join(" "));
  }
  if (placePhrases.length) {
    urSlots.push(
      placePhrases
        .map((p) => {
          if (/کے\s*(?:سامنے|پیچھے|اندر|باہر|اوپر|نیچے|قریب)/.test(p.ur)) {
            return p.ur;
          }
          return p.particle === "へ" ? `${p.ur} کی طرف` : `${p.ur} میں`;
        })
        .join(" ")
    );
  }
  if (objectPhrases.length) {
    urSlots.push(objectPhrases.map((o) => o.ur).join(" "));
  }
  if (adverbPhrases.length) {
    urSlots.push(adverbPhrases.map((a) => a.ur).join(" "));
  }

  const isSuruCompound =
    Boolean(predicateItem?.baseWord === "する" && predicateItem.ur && predicateItem.ur !== "کرنا");
  const urOv =
    predicateItem && !isSuruCompound
      ? URDU_VERB_OVERRIDES[predicateItem.baseWord]
      : undefined;
  const predUrRaw = predicateItem?.ur || "";
  const urStem = urOv?.stem || predUrRaw.replace(/نا$/, "").trim();
  const urPast =
    isCompoundCarryGo
      ? "لے جانا"
      : urOv?.past ||
        (predUrRaw.endsWith("کرنا")
          ? predUrRaw.replace(/کرنا$/, "کیا")
          : `${urStem}ا`);

  let predUrFinal = predUrRaw;
  if (predicateItem?.isPurposeGo && predicateItem.purposeVerbUr) {
    const pStem = predicateItem.purposeVerbUr
      .replace(/\s*کے لیے\s*$/, "")
      .replace(/(?:نا|نے)$/, "")
      .trim();
    if (predAnalysis.mood === "past") {
      predUrFinal = `${pStem}نے گیا`;
    } else if (predAnalysis.mood === "invitation") {
      predUrFinal = `${pStem}نے چلیں گے`;
    } else {
      predUrFinal = `${pStem}نے جاتے ہیں`;
    }
  } else if (predAnalysis.mood === "request_polite") {
    predUrFinal = `${urStem || predUrRaw} سکتے ہیں`;
  } else if (predAnalysis.mood === "invitation") {
    predUrFinal = `${urStem || predUrRaw}یں گے`;
  } else if (predAnalysis.mood === "imperative") {
    predUrFinal = `براہ کرم ${urStem || predUrRaw}یں`;
  } else if (predAnalysis.mood === "imperative_neg") {
    predUrFinal = `براہ کرم ${urStem || predUrRaw} نہ کریں`;
  } else if (predAnalysis.mood === "volitional") {
    urSlots.unshift("آئیں");
    predUrFinal = `${urStem ? urStem + "تے ہیں" : predUrRaw}`;
  } else if (predAnalysis.mood === "should_better") {
    predUrFinal = `${isCompoundCarryGo ? "ساتھ لے جانا" : predUrRaw} بہتر ہوگا`;
  } else if (predAnalysis.mood === "must") {
    predUrFinal = `${urStem ? urStem + "نا ضروری ہے" : predUrRaw}`;
  } else if (predAnalysis.mood === "not_need_to") {
    predUrFinal = `${urStem ? urStem + "نے کی ضرورت نہیں" : predUrRaw}`;
  } else if (predAnalysis.mood === "permission") {
    predUrFinal = `${urStem || predUrRaw} سکتے ہیں`;
  } else if (predAnalysis.mood === "prohibition") {
    predUrFinal = `${urStem || predUrRaw} منع ہے`;
  } else if (predAnalysis.mood === "offer_question") {
    predUrFinal = `کیا میں ${urStem || predUrRaw}وں`;
  } else if (predAnalysis.mood === "desire_present") {
    const nounInfUr = predUrRaw.endsWith("نا") ? predUrRaw : `${urStem}نا`;
    predUrFinal = `${nounInfUr} چاہتا ہوں`;
  } else if (predAnalysis.mood === "desire_past") {
    const nounInfUr = predUrRaw.endsWith("نا") ? predUrRaw : `${urStem}نا`;
    predUrFinal = `${nounInfUr} چاہتا تھا`;
  } else if (predAnalysis.mood === "desire_neg") {
    const nounInfUr = predUrRaw.endsWith("نا") ? predUrRaw : `${urStem}نا`;
    predUrFinal = `${nounInfUr} نہیں چاہتا`;
  } else if (predAnalysis.mood === "prog_present") {
    const auxUr = subjEn === "I" ? "رہا ہوں" : "رہا ہے";
    predUrFinal = `${urStem} ${auxUr}`;
  } else if (predAnalysis.mood === "prog_past") {
    predUrFinal = `${urStem} رہا تھا`;
  } else if (predAnalysis.mood === "prog_neg") {
    const auxUr = subjEn === "I" ? "نہیں رہا ہوں" : "نہیں رہا ہے";
    predUrFinal = `${urStem} ${auxUr}`;
  } else if (predAnalysis.mood === "past_neg") {
    predUrFinal = isCopulaAdj ? `${predUrRaw} نہیں تھا` : `نہیں ${urPast}`;
  } else if (predAnalysis.mood === "past") {
    predUrFinal = isCopulaAdj ? `${predUrRaw} تھا` : urPast;
  } else if (predAnalysis.mood === "neg") {
    predUrFinal = isCopulaAdj ? `${predUrRaw} نہیں ہے` : `نہیں ${urStem}تا`;
  } else if (predAnalysis.mood === "maybe") {
    predUrFinal = isCopulaAdj ? `شاید ${predUrRaw} ہو` : `شاید ${urStem}ے گا`;
  } else if (isCopulaAdj) {
    predUrFinal = subjEn === "I" ? `${predUrRaw} ہوں` : `${predUrRaw} ہے`;
  } else if (clause.connectorType === "while") {
    predUrFinal = `${urStem}تے ہوئے`;
  } else if (clause.connectorType === "and") {
    predUrFinal = `${urStem} کر`;
  } else if (hasFutureContext) {
    predUrFinal = `${urStem}وں گا`;
  } else if (hasExplicitQuestion && (urOv || predUrRaw.endsWith("نا"))) {
    predUrFinal = `${urStem}تی ہے`;
  } else if (predUrRaw.endsWith("نا") || urOv) {
    predUrFinal = `${urStem}تا ہوں`;
  }
  if (predUrFinal) urSlots.push(predUrFinal);

  // ---------------- Assemble Natural Sindhi SOV Clause ----------------
  const sdSlots: string[] = [];
  if (timePhrases.length) {
    sdSlots.push(
      timePhrases
        .map((t) =>
          t.particle === "に" && !t.sd.includes("وڳي") ? `${t.sd} تي` : t.sd
        )
        .join(" ")
    );
  }
  if (topicOrSubject) {
    sdSlots.push(topicOrSubject.sd);
  } else if (predAnalysis.mood === "request_polite") {
    sdSlots.push("ڇا اوهان مهرباني ڪري");
  } else if (predAnalysis.mood === "invitation") {
    sdSlots.push("ڇا اوهان");
  } else if (hasExplicitQuestion && !topicOrSubject) {
    sdSlots.push("ڇا");
  }
  if (companionPhrases.length) {
    sdSlots.push(companionPhrases.map((c) => `${c.sd} سان`).join(" "));
  }
  if (placePhrases.length) {
    sdSlots.push(
      placePhrases
        .map((p) => {
          if (/جي\s*(?:اڳيان|پٺيان|اندر|ٻاهر|مٿان|هيٺان|ويجهو)/.test(p.sd)) {
            return p.sd;
          }
          return p.particle === "へ" ? `${p.sd} ڏانهن` : `${p.sd} ۾`;
        })
        .join(" ")
    );
  }
  if (objectPhrases.length) {
    sdSlots.push(objectPhrases.map((o) => o.sd).join(" "));
  }
  if (adverbPhrases.length) {
    sdSlots.push(adverbPhrases.map((a) => a.sd).join(" "));
  }

  const isSuruCompoundSd =
    Boolean(predicateItem?.baseWord === "する" && predicateItem.sd && predicateItem.sd !== "ڪرڻ");
  const sdOv =
    predicateItem && !isSuruCompoundSd
      ? SINDHI_VERB_OVERRIDES[predicateItem.baseWord]
      : undefined;
  const predSdRaw = predicateItem?.sd || "";
  const sdStem = sdOv?.stem || predSdRaw.replace(/ڻ$/, "").trim();
  const sdPast =
    sdOv?.past ||
    (predSdRaw.endsWith("ڪرڻ")
      ? predSdRaw.replace(/ڪرڻ$/, "ڪيو")
      : `${sdStem}يو`);

  let predSdFinal = predSdRaw;
  if (predicateItem?.isPurposeGo && predicateItem.purposeVerbSd) {
    const pSd = predicateItem.purposeVerbSd
      .replace(/\s*لاءِ\s*$/, "")
      .replace(/ڻ$/, "")
      .trim();
    if (predAnalysis.mood === "past") {
      predSdFinal = `${pSd}ڻ ويو`;
    } else if (predAnalysis.mood === "invitation") {
      predSdFinal = `${pSd}ڻ هلنداسين`;
    } else {
      predSdFinal = `${pSd}ڻ وڃون ٿا`;
    }
  } else if (predAnalysis.mood === "request_polite") {
    const smoothStem = sdStem.endsWith("ئ") ? sdStem.slice(0, -1) + "ي" : sdStem;
    predSdFinal = `${smoothStem || predSdRaw} سگهو ٿا`;
  } else if (predAnalysis.mood === "invitation") {
    predSdFinal = `${sdStem || predSdRaw}ندا`;
  } else if (predAnalysis.mood === "imperative") {
    predSdFinal = `مهرباني ڪري ${sdStem || predSdRaw}يو`;
  } else if (predAnalysis.mood === "imperative_neg") {
    predSdFinal = `مهرباني ڪري نه ${sdStem || predSdRaw}`;
  } else if (predAnalysis.mood === "volitional") {
    sdSlots.unshift("اچو ته");
    predSdFinal = `${sdStem || predSdRaw}يون`;
  } else if (predAnalysis.mood === "should_better") {
    predSdFinal = `${isCompoundCarryGo ? "گڏ کڻي وڃڻ" : predSdRaw} بهتر رهندو`;
  } else if (predAnalysis.mood === "must") {
    predSdFinal = `${sdStem ? sdStem + "ڻ ضروري آهي" : predSdRaw}`;
  } else if (predAnalysis.mood === "not_need_to") {
    predSdFinal = `${sdStem ? sdStem + "ڻ جي ضرورت ناهي" : predSdRaw}`;
  } else if (predAnalysis.mood === "permission") {
    predSdFinal = `${sdStem || predSdRaw} سگهو ٿا`;
  } else if (predAnalysis.mood === "prohibition") {
    predSdFinal = `${sdStem || predSdRaw} منع آهي`;
  } else if (predAnalysis.mood === "offer_question") {
    predSdFinal = `ڇا مان ${sdStem || predSdRaw}ان`;
  } else if (predAnalysis.mood === "desire_present") {
    const nounInfSd = predSdRaw.endsWith("ڻ") ? predSdRaw : `${sdStem}ڻ`;
    predSdFinal = `${nounInfSd} چاهيان ٿو`;
  } else if (predAnalysis.mood === "desire_past") {
    const nounInfSd = predSdRaw.endsWith("ڻ") ? predSdRaw : `${sdStem}ڻ`;
    predSdFinal = `${nounInfSd} پئي چاهيو`;
  } else if (predAnalysis.mood === "desire_neg") {
    const nounInfSd = predSdRaw.endsWith("ڻ") ? predSdRaw : `${sdStem}ڻ`;
    predSdFinal = `${nounInfSd} نٿو چاهيان`;
  } else if (predAnalysis.mood === "prog_present") {
    const auxSd = subjEn === "I" ? "رهيو آهيان" : "رهيو آهي";
    predSdFinal = `${sdStem} ${auxSd}`;
  } else if (predAnalysis.mood === "prog_past") {
    predSdFinal = `${sdStem} رهيو هو`;
  } else if (predAnalysis.mood === "prog_neg") {
    const auxSd = subjEn === "I" ? "نٿو رهيو آهيان" : "نٿو رهي";
    predSdFinal = `${sdStem} ${auxSd}`;
  } else if (predAnalysis.mood === "past_neg") {
    predSdFinal = isCopulaAdj ? `${predSdRaw} نه هو` : `نه ${sdPast}`;
  } else if (predAnalysis.mood === "past") {
    predSdFinal = isCopulaAdj ? `${predSdRaw} هو` : sdPast;
  } else if (predAnalysis.mood === "neg") {
    predSdFinal = isCopulaAdj ? `${predSdRaw} ناهي` : `نٿو ${sdStem || predSdRaw}`;
  } else if (predAnalysis.mood === "maybe") {
    predSdFinal = isCopulaAdj ? `شايد ${predSdRaw} هجي` : `شايد ${sdStem}ندو`;
  } else if (isCopulaAdj) {
    predSdFinal = subjEn === "I" ? `${predSdRaw} آهيان` : `${predSdRaw} آهي`;
  } else if (clause.connectorType === "while") {
    predSdFinal = `${sdStem}ندي`;
  } else if (clause.connectorType === "and") {
    predSdFinal = `${sdStem}ي`;
  } else if (hasFutureContext) {
    predSdFinal = `${sdStem}ندس`;
  } else if (hasExplicitQuestion && (sdOv || predSdRaw.endsWith("ڻ"))) {
    predSdFinal = `${sdStem}ي ٿي`;
  } else if (predSdRaw.endsWith("ڻ") || sdOv) {
    predSdFinal = `${sdStem}ان ٿو`;
  }
  if (predSdFinal) sdSlots.push(predSdFinal);

  return {
    en: enClause,
    ur: urSlots.filter(Boolean).join(" ").replace(/\s+/g, " ").trim(),
    sd: sdSlots.filter(Boolean).join(" ").replace(/\s+/g, " ").trim(),
    isQuestion:
      hasExplicitQuestion ||
      predAnalysis.mood === "request_polite" ||
      predAnalysis.mood === "offer_question" ||
      predAnalysis.mood === "invitation",
    hasExplicitExclamation: /[！!]$/.test(rawSentenceText.trim()),
    detectedSubject: predTakesGaObject ? undefined : topicOrSubject?.en,
  };
}

function capitalizeAndPunctuateEn(
  text: string,
  isQuestion: boolean,
  isExclamation: boolean
): string {
  const clean = text
    .replace(/\s+/g, " ")
    .replace(/\s+([,?.!])/g, "$1")
    .trim();
  if (!clean) return "";
  const cap = clean.charAt(0).toUpperCase() + clean.slice(1);
  if (/[.!?]$/.test(cap)) return cap;
  if (isQuestion) return cap + "?";
  if (isExclamation) return cap + "!";
  return cap + ".";
}

function finalizeRtlSentence(
  text: string,
  isQuestion: boolean,
  isExclamation: boolean,
  isUrdu: boolean
): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (/[؟.!?۔]$/.test(clean)) return clean;
  if (isQuestion) return clean + "؟";
  if (isExclamation) return clean + "!";
  return clean + (isUrdu ? "۔" : ".");
}

function translateSingleSentence(
  sentenceJp: string,
  preTokens?: SentenceWordToken[]
): { en: string; ur: string; sd: string } {
  const cleanJp = stripRubyOnly(sentenceJp);
  if (!cleanJp) return { en: "", ur: "", sd: "" };

  const corpus = getCorpusMap();
  const corpusKey = stripRubyAndPunct(cleanJp);
  const corpusHit = corpus.get(corpusKey);
  if (corpusHit && corpusHit.en && corpusHit.ur && corpusHit.sd) {
    return {
      en: corpusHit.en,
      ur: corpusHit.ur,
      sd: corpusHit.sd,
    };
  }

  const tokens =
    preTokens && preTokens.length > 0
      ? preTokens
      : tokenizeSentenceWithFurigana(cleanJp);

  const clauses = splitSentenceIntoClauses(tokens);
  if (!clauses.length) return { en: "", ur: "", sd: "" };

  const enParts: string[] = [];
  const urParts: string[] = [];
  const sdParts: string[] = [];
  let inheritedSubject: string | undefined;
  let isFinalQuestion = false;
  let isFinalExclamation = /[！!]$/.test(cleanJp);

  for (let i = 0; i < clauses.length; i += 1) {
    const c = clauses[i];
    const translated = translateSingleClause(c, cleanJp, inheritedSubject);
    if (translated.detectedSubject) {
      inheritedSubject = translated.detectedSubject;
    }

    if (i === clauses.length - 1) {
      isFinalQuestion = translated.isQuestion;
      if (translated.hasExplicitExclamation) isFinalExclamation = true;
    }

    if (translated.en) {
      if (c.connectorType === "while") {
        enParts.push(`while ${translated.en},`);
      } else if (c.connectorType === "when") {
        enParts.push(`when ${translated.en},`);
      } else if (c.connectorType === "because") {
        enParts.push(`because ${translated.en},`);
      } else if (c.connectorType === "even_though") {
        enParts.push(`even though ${translated.en},`);
      } else if (c.connectorType === "but") {
        enParts.push(
          c.connectorEn === "," ? `${translated.en},` : `${translated.en}, but`
        );
      } else if (c.connectorType === "and") {
        enParts.push(`${translated.en} and`);
      } else {
        enParts.push(translated.en);
      }
    }

    if (translated.ur) {
      if (c.connectorType === "while") urParts.push(`${translated.ur}`);
      else if (c.connectorType === "when") urParts.push(`جب ${translated.ur} تو`);
      else if (c.connectorType === "because") urParts.push(`کیونکہ ${translated.ur} اس لیے`);
      else if (c.connectorType === "even_though") urParts.push(`حالانکہ ${translated.ur} پھر بھی`);
      else if (c.connectorType === "but") {
        urParts.push(c.connectorUr === "،" ? `${translated.ur}،` : `${translated.ur} لیکن`);
      } else urParts.push(translated.ur);
    }

    if (translated.sd) {
      if (c.connectorType === "while") sdParts.push(`${translated.sd}`);
      else if (c.connectorType === "when") sdParts.push(`جڏهن ${translated.sd} ته`);
      else if (c.connectorType === "because") sdParts.push(`ڇو ته ${translated.sd} تنهنڪري`);
      else if (c.connectorType === "even_though") sdParts.push(`جيتوڻيڪ ${translated.sd} پوءِ به`);
      else if (c.connectorType === "but") {
        sdParts.push(c.connectorSd === "،" ? `${translated.sd}،` : `${translated.sd} پر`);
      } else sdParts.push(translated.sd);
    }
  }

  return {
    en: corpusHit?.en || capitalizeAndPunctuateEn(
      enParts.join(" "),
      isFinalQuestion,
      isFinalExclamation
    ),
    ur: corpusHit?.ur || finalizeRtlSentence(
      urParts.join(" "),
      isFinalQuestion,
      isFinalExclamation,
      true
    ),
    sd: corpusHit?.sd || finalizeRtlSentence(
      sdParts.join(" "),
      isFinalQuestion,
      isFinalExclamation,
      false
    ),
  };
}

/**
 * Translates an entire subtitle cue text (one or multiple Japanese sentences)
 * into complete, coherent full sentences in English, Urdu, and Sindhi.
 */
export function translateFullJapaneseSubtitle(
  jpText: string,
  preTokens?: SentenceWordToken[],
  embedded?: { en?: string; ur?: string; sd?: string }
): FullSentenceTranslation {
  const cleanFull = stripRubyOnly(jpText);
  const embeddedEn = embedded?.en?.trim();
  const embeddedUr = embedded?.ur?.trim();
  const embeddedSd = embedded?.sd?.trim();
  const hasAnyEmbedded = Boolean(embeddedEn || embeddedUr || embeddedSd);

  if (embeddedEn && embeddedUr && embeddedSd) {
    return {
      en: embeddedEn,
      ur: embeddedUr,
      sd: embeddedSd,
      isEmbedded: true,
    };
  }

  if (!cleanFull) {
    return {
      en: embeddedEn || "",
      ur: embeddedUr || undefined,
      sd: embeddedSd || undefined,
      isEmbedded: hasAnyEmbedded,
    };
  }

  const corpus = getCorpusMap();
  const fullKey = stripRubyAndPunct(cleanFull);
  const exactHit = corpus.get(fullKey);
  if (exactHit && (embeddedEn || exactHit.en) && (embeddedUr || exactHit.ur) && (embeddedSd || exactHit.sd)) {
    return {
      en: embeddedEn || exactHit.en,
      ur: embeddedUr || exactHit.ur || undefined,
      sd: embeddedSd || exactHit.sd || undefined,
      isEmbedded: hasAnyEmbedded,
    };
  }

  const splitSentences = cleanFull
    .replace(/([。！？!?])\s*/g, "$1\n")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  if (splitSentences.length <= 1) {
    const res = translateSingleSentence(cleanFull, preTokens);
    const enOut = embeddedEn || exactHit?.en || res.en || cleanFull;
    const urOut = embeddedUr || exactHit?.ur || res.ur || enOut;
    const sdOut = embeddedSd || exactHit?.sd || res.sd || enOut;
    return {
      en: enOut,
      ur: urOut,
      sd: sdOut,
      isEmbedded: hasAnyEmbedded,
    };
  }

  const enSentences: string[] = [];
  const urSentences: string[] = [];
  const sdSentences: string[] = [];

  for (const sent of splitSentences) {
    const res = translateSingleSentence(sent);
    if (res.en) enSentences.push(res.en);
    if (res.ur) urSentences.push(res.ur);
    if (res.sd) sdSentences.push(res.sd);
  }

  const enJoined = embeddedEn || exactHit?.en || enSentences.join(" ") || cleanFull;
  const urJoined = embeddedUr || exactHit?.ur || (urSentences.length ? urSentences.join(" ") : enJoined);
  const sdJoined = embeddedSd || exactHit?.sd || (sdSentences.length ? sdSentences.join(" ") : enJoined);

  return {
    en: enJoined,
    ur: urJoined,
    sd: sdJoined,
    isEmbedded: hasAnyEmbedded,
  };
}
