import { ENRICHED_N4_RULES, ENRICHED_N5_RULES } from "../data/allGrammar";
import {
  buildDictEntryFromCustom,
  kanaToRomaji,
} from "../data/dokkaiDictionary";
import { DOKKAI_CORE_WORD_INFO } from "../data/dokkaiKanjiBank";
import { tokenizeSentenceWithFurigana } from "../data/dokkaiTokenizer";
import { CHOUKAI_TRACKS, DOKKAI_PASSAGES } from "../data/studyContent";
import type { AnkiCard } from "../types/anki";
import { readCachedOnlineWord } from "./onlineWordCache";

function stripFurigana(text: string): string {
  return String(text || "").replace(/\[[^\]]+\]/g, "").trim();
}

function stripHtml(text: string): string {
  return String(text || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isJapaneseScript(text: string): boolean {
  return /[\u3040-\u309f\u30a0-\u30ff\u3400-\u4dbf\u4e00-\u9faf]/.test(
    String(text || "")
  );
}

// ============================================================================
// Urdu (Arabic/Nastaliq Script) -> Roman Urdu ("Romanji") Transliterator
// ============================================================================
const URDU_WORD_LEXICON: Record<string, string> = {
  "اور": "aur",
  "یا": "ya",
  "لیکن": "lekin",
  "مگر": "magar",
  "تاہم": "taaham",
  "اگر": "agar",
  "کیونکہ": "kyunki",
  "اس": "is",
  "لیے": "liye",
  "لئے": "liye",
  "تاکہ": "taake",
  "کہ": "ke",
  "میں": "mein",
  "پر": "par",
  "سے": "se",
  "کو": "ko",
  "کا": "ka",
  "کی": "ki",
  "کے": "ke",
  "نے": "ne",
  "تک": "tak",
  "بھی": "bhi",
  "ہی": "hi",
  "نہیں": "nahin",
  "نہ": "na",
  "مت": "mat",
  "ہاں": "haan",
  "جی": "ji",
  "ہے": "hai",
  "ہیں": "hain",
  "ہوں": "hoon",
  "تھا": "tha",
  "تھی": "thi",
  "تھے": "the",
  "ہو": "ho",
  "ہونا": "hona",
  "ہوتا": "hota",
  "ہوتی": "hoti",
  "ہوتے": "hote",
  "ہوگا": "hoga",
  "ہوگی": "hogi",
  "ہوگیا": "ho gaya",
  "ہوجانا": "ho jana",
  "کر": "kar",
  "کرنا": "karna",
  "کرتا": "karta",
  "کرتی": "karti",
  "کرتے": "karte",
  "کرکے": "kar ke",
  "کرنے": "karne",
  "کیا": "kya",
  "کیے": "kiye",
  "گیا": "gaya",
  "گئی": "gayi",
  "گئے": "gaye",
  "جانا": "jana",
  "جاتا": "jata",
  "جاتی": "jati",
  "جاتے": "jate",
  "جا": "ja",
  "آنا": "aana",
  "آیا": "aaya",
  "آئی": "aayi",
  "آئے": "aaye",
  "دینا": "dena",
  "دیا": "diya",
  "دیتا": "deta",
  "دیتی": "deti",
  "دیتے": "dete",
  "لینا": "lena",
  "لیا": "liya",
  "لیتا": "leta",
  "لیتی": "leti",
  "لیتے": "lete",
  "رہنا": "rehna",
  "رہا": "raha",
  "رہی": "rahi",
  "رہے": "rahe",
  "سکتا": "sakta",
  "سکتی": "sakti",
  "سکتے": "sakte",
  "چاہیے": "chahiye",
  "چاہنا": "chahna",
  "پڑتا": "parta",
  "پڑنا": "parna",
  "والا": "wala",
  "والی": "wali",
  "والے": "wale",
  "ساتھ": "saath",
  "بعد": "baad",
  "پہلے": "pehle",
  "اندر": "andar",
  "باہر": "bahar",
  "اوپر": "oopar",
  "نیچے": "neeche",
  "سامنے": "samne",
  "پیچھے": "peechhe",
  "پاس": "paas",
  "دور": "door",
  "نزدیک": "nazdeek",
  "قریب": "qareeb",
  "طرف": "taraf",
  "درمیان": "darmiyan",
  "بارے": "baare",
  "ذریعے": "zariye",
  "وجہ": "wajah",
  "بغیر": "baghair",
  "علاوہ": "alawa",
  "کھانا": "khana",
  "پینا": "peena",
  "دیکھنا": "dekhna",
  "سننا": "sunna",
  "بولنا": "bolna",
  "بات": "baat",
  "کہنا": "kehna",
  "پوچھنا": "poochhna",
  "بتانا": "batana",
  "پڑھنا": "parhna",
  "لکھنا": "likhna",
  "سیکھنا": "seekhna",
  "سکھانا": "sikhana",
  "سمجھنا": "samajhna",
  "جاننا": "jaanna",
  "سوچنا": "sochna",
  "یاد": "yaad",
  "بھولنا": "bhoolna",
  "چلنا": "chalna",
  "دوڑنا": "daurna",
  "رُکنا": "rukna",
  "رکنا": "rukna",
  "بیٹھنا": "baithna",
  "کھڑا": "khara",
  "سونا": "sona",
  "جاگنا": "jaagna",
  "اٹھنا": "uthna",
  "ملنا": "milna",
  "خریدنا": "khareedna",
  "بیچنا": "bechna",
  "بنانا": "banana",
  "تعمیر": "taameer",
  "استعمال": "istemaal",
  "کوشش": "koshish",
  "مدد": "madad",
  "انتظار": "intezaar",
  "شروع": "shuru",
  "ختم": "khatam",
  "کھولنا": "kholna",
  "بند": "band",
  "رکھنا": "rakhna",
  "بھیجنا": "bhejna",
  "پہنچنا": "pohanchna",
  "لوٹنا": "lautna",
  "واپس": "wapas",
  "گھر": "ghar",
  "کمرہ": "kamra",
  "شہر": "shehar",
  "گاؤں": "gaon",
  "ملک": "mulk",
  "دنیا": "duniya",
  "جگہ": "jagah",
  "راستہ": "rasta",
  "سڑک": "sarak",
  "سفر": "safar",
  "اسکول": "school",
  "کالج": "college",
  "یونیورسٹی": "university",
  "دفتر": "daftar",
  "کمپنی": "company",
  "دکان": "dukan",
  "بازار": "bazaar",
  "اسپتال": "haspatal",
  "ہسپتال": "haspatal",
  "اسٹیشن": "station",
  "ہوائی": "hawai",
  "جہاز": "jahaz",
  "ٹرین": "train",
  "گاڑی": "gaadi",
  "بس": "bus",
  "سائیکل": "cycle",
  "وقت": "waqt",
  "گھنٹہ": "ghanta",
  "منٹ": "minute",
  "دن": "din",
  "رات": "raat",
  "صبح": "subah",
  "دوپہر": "dopahar",
  "شام": "shaam",
  "آج": "aaj",
  "کل": "kal",
  "پرسوں": "parson",
  "ہفتہ": "hafta",
  "مہینہ": "mahina",
  "سال": "saal",
  "روزانہ": "rozana",
  "ہمیشہ": "hamesha",
  "کبھی": "kabhi",
  "اکثر": "aksar",
  "ابھی": "abhi",
  "اب": "ab",
  "پھر": "phir",
  "جلدی": "jaldi",
  "آہستہ": "aahista",
  "انسان": "insaan",
  "شخص": "shakhs",
  "آدمی": "aadmi",
  "عورت": "aurat",
  "لڑکا": "larka",
  "لڑکی": "larki",
  "بچہ": "bacha",
  "بچے": "bachay",
  "لوگ": "log",
  "دوست": "dost",
  "خاندان": "khandan",
  "والد": "walid",
  "والدہ": "walida",
  "ماں": "maa",
  "باپ": "baap",
  "بھائی": "bhai",
  "بہن": "behen",
  "استاد": "ustad",
  "طالب": "taalib",
  "علم": "ilm",
  "نام": "naam",
  "پتہ": "pata",
  "نمبر": "number",
  "زبان": "zaban",
  "لفظ": "lafz",
  "جملہ": "jumla",
  "کتاب": "kitab",
  "کاغذ": "kaghaz",
  "قلم": "qalam",
  "اخبار": "akhbaar",
  "تصویر": "tasveer",
  "آواز": "aawaz",
  "پانی": "paani",
  "چائے": "chai",
  "دودھ": "doodh",
  "روٹی": "roti",
  "چاول": "chawal",
  "سبزی": "sabzi",
  "پھل": "phal",
  "موسم": "mausam",
  "بارش": "barish",
  "برف": "barf",
  "ہوا": "hawa",
  "دھوپ": "dhoop",
  "آسمان": "aasman",
  "چاند": "chaand",
  "سورج": "sooraj",
  "ستارہ": "sitara",
  "پہاڑ": "pahar",
  "دریا": "darya",
  "سمندر": "samandar",
  "پھول": "phool",
  "درخت": "darakht",
  "جانور": "jaanwar",
  "اچھا": "achha",
  "اچھی": "achhi",
  "اچھے": "achhe",
  "برا": "bura",
  "بُرا": "bura",
  "بڑا": "bara",
  "بڑی": "bari",
  "بڑے": "bare",
  "چھوٹا": "chhota",
  "چھوٹی": "chhoti",
  "چھوٹے": "chhote",
  "نیا": "naya",
  "نئی": "nayi",
  "نئے": "naye",
  "پرانا": "purana",
  "پرانی": "purani",
  "سستا": "sasta",
  "مہنگا": "mehnga",
  "گرم": "garam",
  "ٹھنڈا": "thanda",
  "آسان": "aasaan",
  "مشکل": "mushkil",
  "خوبصورت": "khoobsurat",
  "صاف": "saaf",
  "گندا": "ganda",
  "خوش": "khush",
  "خوشی": "khushi",
  "اداس": "udaas",
  "مصروف": "masroof",
  "فارغ": "farigh",
  "ضروری": "zaroori",
  "اہم": "ahem",
  "خاص": "khaas",
  "عام": "aam",
  "صحیح": "sahi",
  "غلط": "ghalat",
  "مختلف": "mukhtalif",
  "ایک": "aik",
  "دو": "do",
  "تین": "teen",
  "چار": "chaar",
  "پانچ": "paanch",
  "سب": "sab",
  "کچھ": "kuch",
  "کوئی": "koi",
  "بہت": "bohat",
  "زیادہ": "zyada",
  "کم": "kam",
  "پورا": "poora",
  "آدھا": "aadha",
  "کام": "kaam",
  "نوکری": "naukri",
  "ملازمت": "mulazimat",
  "قیمت": "qeemat",
  "پیسے": "paise",
  "روپے": "rupay",
  "حالت": "haalat",
  "احساس": "ehsaas",
  "دل": "dil",
  "دماغ": "dimagh",
  "آنکھ": "aankh",
  "ہاتھ": "haath",
  "پاؤں": "paon",
  "سر": "sar",
  "جسم": "jism",
  "صحت": "sehat",
  "بیماری": "beemari",
  "تکلیف": "takleef",
  "آرام": "aaram",
  "سکون": "sukoon",
  "محنت": "mehnat",
  "تجربہ": "tajurba",
  "مقصد": "maqsad",
  "سوال": "sawal",
  "جواب": "jawab",
  "وجوہات": "wajuhat",
  "معلومات": "maloomat",
  "خبر": "khabar",
  "طریقہ": "tariqa",
  "سہولت": "sahoolat",
  "مشق": "mashq",
  "تیاری": "taiyari",
  "وعدہ": "waada",
  "مسئلہ": "masla",
  "حل": "hal",
  "تبدیلی": "tabdeeli",
  "موجود": "maujood",
  "خالی": "khaali",
  "بھرا": "bhara",
  "تیز": "tez",
  "دھیما": "dheema",
  "اونچا": "ooncha",
  "ہلکا": "halka",
  "بھاری": "bhari",
  "میٹھا": "meetha",
  "کڑوا": "karwa",
  "نمکین": "namkeen",
  "تازہ": "taza",
  "محبت": "mohabbat",
  "نفرت": "nafrat",
  "امید": "umeed",
  "خوف": "khauf",
  "گھبراہٹ": "ghabrahat",
  "حیرت": "hairat",
  "شکریہ": "shukriya",
  "معاف": "maaf",
  "کیجیے": "kijiye",
  "یہ": "yeh",
  "وہ": "woh",
  "یہاں": "yahan",
  "وہاں": "wahan",
  "کہاں": "kahan",
  "کب": "kab",
  "کیوں": "kyun",
  "کیسے": "kaise",
  "کون": "kaun",
  "کتنا": "kitna",
  "مطلب": "matlab",
  "معنی": "maani",
  "زیر": "zer",
  "علاقہ": "ilaqa",
  "مقام": "muqam",
  "کپڑے": "kapre",
  "جوتے": "joote",
  "دروازہ": "darwaza",
  "کھڑکی": "khidki",
  "میز": "mez",
  "کرسی": "kursi",
  "بستر": "bistar",
  "کاپی": "copy",
  "امتحان": "imtehan",
  "سبق": "sabaq",
  "کلاس": "class",
  "چھٹی": "chhutti",
  "تہوار": "tehwar",
  "میلہ": "mela",
  "خوشبو": "khushbu",
  "رنگ": "rang",
  "سفید": "safed",
  "کالا": "kaala",
  "لال": "laal",
  "نیلا": "neela",
  "سبز": "sabz",
  "پیلا": "peela",
};

const URDU_DIGRAPH_MAP: Record<string, string> = {
  "بھ": "bh",
  "پھ": "ph",
  "تھ": "th",
  "ٹھ": "th",
  "جھ": "jh",
  "چھ": "chh",
  "دھ": "dh",
  "ڈھ": "dh",
  "ڑھ": "rh",
  "کھ": "kh",
  "گھ": "gh",
  "لھ": "lh",
  "مھ": "mh",
  "نھ": "nh",
};

const URDU_CHAR_MAP: Record<string, string> = {
  "آ": "aa",
  "ا": "a",
  "أ": "a",
  "إ": "i",
  "ب": "b",
  "پ": "p",
  "ت": "t",
  "ٹ": "t",
  "ث": "s",
  "ج": "j",
  "چ": "ch",
  "ح": "h",
  "خ": "kh",
  "د": "d",
  "ڈ": "d",
  "ذ": "z",
  "ر": "r",
  "ڑ": "r",
  "ز": "z",
  "ژ": "zh",
  "س": "s",
  "ش": "sh",
  "ص": "s",
  "ض": "z",
  "ط": "t",
  "ظ": "z",
  "ع": "a",
  "غ": "gh",
  "ف": "f",
  "ق": "q",
  "ک": "k",
  "گ": "g",
  "ل": "l",
  "م": "m",
  "ن": "n",
  "ں": "n",
  "و": "o",
  "ہ": "h",
  "ھ": "h",
  "ۃ": "t",
  "ی": "i",
  "ے": "e",
  "ئ": "i",
  "ؤ": "o",
  "ء": "",
};

const DIACRITICS_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const CONSONANT_SET = new Set(
  "بپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنوہھ".split("")
);

function transliterateSingleUrduWord(rawToken: string): string {
  const token = rawToken.replace(DIACRITICS_RE, "").trim();
  if (!token) return "";
  if (/^[a-zA-Z0-9\-'.]+$/.test(token)) return token;
  if (URDU_WORD_LEXICON[token]) return URDU_WORD_LEXICON[token];

  let out = "";
  for (let i = 0; i < token.length; i += 1) {
    const ch = token[i];
    const next2 = token.slice(i, i + 2);

    if (URDU_DIGRAPH_MAP[next2]) {
      out += URDU_DIGRAPH_MAP[next2];
      i += 1;
      continue;
    }

    if (ch === "ا") {
      out += i === 0 ? "a" : "aa";
      continue;
    }
    if (ch === "و") {
      out += i === 0 ? "w" : i === token.length - 1 ? "o" : "oo";
      continue;
    }
    if (ch === "ی") {
      out += i === 0 ? "y" : i === token.length - 1 ? "i" : "ee";
      continue;
    }
    if (ch === "ے") {
      out += "e";
      continue;
    }
    if (ch === "ہ" && i === token.length - 1 && token.length > 2) {
      out += "a";
      continue;
    }
    if (ch === "ع") {
      out += i === 0 ? "a" : "a";
      continue;
    }

    const mapped = URDU_CHAR_MAP[ch];
    if (mapped !== undefined) {
      out += mapped;
      // Insert implicit short 'a' between adjacent consonants inside long bare roots
      const nextCh = token[i + 1];
      if (
        nextCh &&
        i < token.length - 2 &&
        CONSONANT_SET.has(ch) &&
        CONSONANT_SET.has(nextCh) &&
        nextCh !== "ھ" &&
        !"aeiou".includes(out[out.length - 1] || "")
      ) {
        // Keep common cluster pairs like 'st', 'sh', 'sk', 'nt', 'nd', 'rd', 'rt' together
        const pairPreview = `${mapped}${URDU_CHAR_MAP[nextCh] || ""}`;
        if (
          !/^(st|sk|sp|sh|kh|gh|ch|nd|nt|rd|rt|rk|rm|rn|lm|lt|qs|kt|pt)/.test(
            pairPreview
          )
        ) {
          out += "a";
        }
      }
    } else {
      out += ch;
    }
  }

  return out
    .replace(/aa+/g, "aa")
    .replace(/ee+/g, "ee")
    .replace(/oo+/g, "oo")
    .replace(/h$/i, (m, offset, str) => (str.length > 3 && /[aeiou]/.test(str[offset - 1] || "") ? "" : m));
}

export function urduScriptToRomanUrdu(urduText: string): string {
  const cleaned = String(urduText || "")
    .replace(/۔/g, ".")
    .replace(/،/g, ", ")
    .replace(/؟/g, "?")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  if (!/[\u0600-\u06FF]/.test(cleaned)) return cleaned;

  const segments = cleaned.split(/(\s+|\/|,|\(|\)|;|\.)/);
  return segments
    .map((seg) => {
      if (!seg || /^(\s+|\/|,|\(|\)|;|\.)$/.test(seg)) return seg;
      if (!/[\u0600-\u06FF]/.test(seg)) return seg;
      return transliterateSingleUrduWord(seg);
    })
    .join("")
    .replace(/\s+\/\s+/g, " / ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.?])/g, "$1")
    .replace(/\.+$/, "")
    .trim();
}

const ENGLISH_TO_ROMAN_URDU_FALLBACK: Record<string, string> = {
  eat: "khana",
  drink: "peena",
  go: "jana",
  come: "aana",
  return: "wapas aana",
  "go back": "wapas jana",
  see: "dekhna",
  look: "dekhna",
  watch: "dekhna",
  read: "parhna",
  write: "likhna",
  speak: "bolna",
  talk: "baat karna",
  listen: "sunna",
  hear: "sunna",
  buy: "khareedna",
  sell: "bechna",
  study: "parhai karna",
  work: "kaam karna",
  sleep: "sona",
  "wake up": "jaagna",
  "get up": "uthna",
  sit: "baithna",
  stand: "khara hona",
  walk: "chalna",
  run: "daurna",
  meet: "milna",
  wait: "intezaar karna",
  make: "banana",
  create: "banana",
  use: "istemaal karna",
  help: "madad karna",
  learn: "seekhna",
  teach: "sikhana",
  remember: "yaad rakhna",
  forget: "bhool jana",
  understand: "samajhna",
  know: "jaanna",
  think: "sochna",
  friend: "dost",
  family: "khandan",
  water: "paani",
  food: "khana",
  book: "kitab",
  school: "school",
  teacher: "ustad",
  student: "taalib-e-ilm",
  house: "ghar",
  home: "ghar",
  room: "kamra",
  today: "aaj",
  tomorrow: "kal",
  yesterday: "guzashta kal",
  morning: "subah",
  evening: "shaam",
  night: "raat",
  time: "waqt",
  good: "achha",
  bad: "bura",
  big: "bara",
  small: "chhota",
  new: "naya",
  old: "purana",
  hot: "garam",
  cold: "thanda",
  warm: "garam / naram",
  happy: "khush",
  sad: "udaas",
  busy: "masroof",
  easy: "aasaan",
  difficult: "mushkil",
  delicious: "mazedar",
  tasty: "mazedar",
  expensive: "mehnga",
  cheap: "sasta",
  important: "ahem / zaroori",
  weather: "mausam",
  rain: "barish",
  station: "station",
  train: "train",
};

export function resolveRomanUrduMeaning(params: {
  word: string;
  reading?: string;
  romaji?: string;
  meaning?: string;
  meaningUrRo?: string;
  urduMeaning?: string;
}): string | undefined {
  if (params.meaningUrRo?.trim()) return params.meaningUrRo.trim();

  const cleanWord = stripFurigana(params.word);
  const dictEntry = buildDictEntryFromCustom({
    word: cleanWord,
    reading: params.reading,
    romaji: params.romaji,
    meaning: params.meaning || "",
    urduMeaning: params.urduMeaning,
  });

  if (dictEntry.meaningUrRo?.trim()) {
    return dictEntry.meaningUrRo.trim();
  }

  const cached = cleanWord ? readCachedOnlineWord(cleanWord) : null;
  const urduCandidate =
    params.urduMeaning?.trim() ||
    dictEntry.urduMeaning?.trim() ||
    DOKKAI_CORE_WORD_INFO[cleanWord]?.urduMeaning?.trim() ||
    cached?.urduMeaning?.trim() ||
    "";

  if (urduCandidate) {
    const roman = urduScriptToRomanUrdu(urduCandidate);
    if (roman) return roman;
  }

  const enLower = (params.meaning || dictEntry.meaning || "")
    .toLowerCase()
    .replace(/^to\s+/, "")
    .split(/[;,/]/)[0]
    .trim();
  if (enLower && ENGLISH_TO_ROMAN_URDU_FALLBACK[enLower]) {
    return ENGLISH_TO_ROMAN_URDU_FALLBACK[enLower];
  }

  return undefined;
}

// ============================================================================
// Built-in Japanese Sentence Corpus + Natural Example Sentence Generator
// ============================================================================
interface CorpusSentenceItem {
  jp: string;
  jpFurigana: string;
  romaji: string;
  en: string;
}

let cachedCorpus: CorpusSentenceItem[] | null = null;

function getSentenceCorpus(): CorpusSentenceItem[] {
  if (cachedCorpus) return cachedCorpus;
  const items: CorpusSentenceItem[] = [];
  const seen = new Set<string>();

  const pushItem = (jpRaw: string, romajiRaw?: string, enRaw?: string) => {
    const jpFurigana = String(jpRaw || "").trim();
    const jp = stripFurigana(jpFurigana);
    if (!jp || jp.length < 4 || seen.has(jp)) return;
    seen.add(jp);
    items.push({
      jp,
      jpFurigana,
      romaji: (romajiRaw || "").trim() || kanaToRomaji(jp),
      en: (enRaw || "").trim(),
    });
  };

  for (const passage of DOKKAI_PASSAGES) {
    for (const s of passage.sentences || []) {
      pushItem(s.jp, s.romaji, s.en);
    }
    for (const page of passage.pages || []) {
      for (const s of page.sentences || []) {
        pushItem(s.jp, s.romaji, s.en);
      }
    }
  }

  for (const rule of [...ENRICHED_N5_RULES, ...ENRICHED_N4_RULES]) {
    for (const ex of rule.examples || []) {
      pushItem(ex.jp, ex.romaji, ex.en);
    }
  }

  for (const track of CHOUKAI_TRACKS) {
    const rawParts = (String(track.transcriptJp || "").match(/[^。！？]+[。！？]?/g) || [])
      .map((p) => p.trim())
      .filter(Boolean);
    const jpParts = rawParts.map((p) => stripFurigana(p));
    const romParts = (String(track.romaji || "").match(/[^.!?]+[.!?]?/g) || [])
      .map((p) => p.trim())
      .filter(Boolean);
    const enParts = String(track.en || "")
      .split(/\s+—\s+/)
      .flatMap((chunk) => chunk.match(/[^.!?]+[.!?]?/g) || [])
      .map((p) => p.trim())
      .filter(Boolean);

    if (jpParts.length > 0 && jpParts.length === enParts.length) {
      rawParts.forEach((rawPart, idx) => {
        pushItem(rawPart, romParts[idx], enParts[idx]);
      });
    } else {
      pushItem(track.transcriptJp, track.romaji, track.en);
    }
  }

  cachedCorpus = items;
  return items;
}

function summarizeEnglishMeaning(meaning: string): string {
  const cleaned = stripHtml(meaning)
    .replace(/\([^)]*\)/g, "")
    .split(/[;,]|\s+\/\s+/)[0]
    .trim();
  return cleaned || "this word";
}

function isLikelyNaAdjective(word: string, pos?: string): boolean {
  if (pos && /na[-\s]?adj|keiyoudoushi/i.test(pos)) return true;
  return new Set([
    "きれい",
    "静か",
    "元気",
    "便利",
    "不便",
    "有名",
    "大切",
    "大事",
    "好き",
    "嫌い",
    "上手",
    "下手",
    "簡単",
    "複雑",
    "丁寧",
    "特別",
    "安全",
    "大丈夫",
    "親切",
    "暇",
    "大変",
    "変",
    "真面目",
  ]).has(word);
}

function isLikelyIAdjective(word: string, pos?: string): boolean {
  if (pos && /i[-\s]?adj|keiyoushi/i.test(pos)) return true;
  if (isLikelyNaAdjective(word, pos)) return false;
  if (!word.endsWith("い") || word.length < 2) return false;
  if (/(?:たい|ない|らしい|やすい|にくい)$/.test(word)) return true;
  return new Set([
    "大きい",
    "小さい",
    "新しい",
    "古い",
    "高い",
    "安い",
    "低い",
    "良い",
    "いい",
    "悪い",
    "暑い",
    "熱い",
    "寒い",
    "暖かい",
    "温かい",
    "涼しい",
    "忙しい",
    "楽しい",
    "うれしい",
    "嬉しい",
    "悲しい",
    "おいしい",
    "美味しい",
    "まずい",
    "近い",
    "遠い",
    "長い",
    "短い",
    "広い",
    "狭い",
    "重い",
    "軽い",
    "強い",
    "弱い",
    "早い",
    "速い",
    "遅い",
    "難しい",
    "易しい",
    "優しい",
    "明るい",
    "暗い",
    "白い",
    "黒い",
    "赤い",
    "青い",
    "黄色い",
    "若い",
    "痛い",
    "甘い",
    "辛い",
    "酸っぱい",
    "美しい",
    "汚い",
    "太い",
    "細い",
    "欲しい",
    "おかしい",
    "ひどい",
    "うまい",
  ]).has(word);
}

function synthesizeExampleSentence(params: {
  word: string;
  reading?: string;
  romaji?: string;
  meaning?: string;
  pos?: string;
}): { jp: string; romaji: string; en: string } {
  const word = stripFurigana(params.word);
  const wordRomaji = (
    params.romaji || kanaToRomaji(params.reading || word)
  ).trim();
  const shortMeaning = summarizeEnglishMeaning(params.meaning || word);
  const pos = (params.pos || "").toLowerCase();

  // Polite past verbs: 〜ました
  if (word.endsWith("ました") || word.endsWith("ませんでした")) {
    return {
      jp: `昨日、${word}。`,
      romaji: `Kinou, ${wordRomaji}.`,
      en: `Yesterday, I ${shortMeaning}.`,
    };
  }

  // Polite non-past verbs: 〜ます / 〜ません
  if (word.endsWith("ます") || word.endsWith("ません")) {
    return {
      jp: `毎日、よく${word}。`,
      romaji: `Mainichi, yoku ${wordRomaji}.`,
      en: `Every day, I often ${shortMeaning}.`,
    };
  }

  // Te-form phrases
  if (
    (word.endsWith("て") || word.endsWith("で")) &&
    word.length >= 2 &&
    pos.includes("verb")
  ) {
    return {
      jp: `今、${word}います。`,
      romaji: `Ima, ${wordRomaji} imasu.`,
      en: `Right now, I am ${shortMeaning}.`,
    };
  }

  // I-Adjectives
  if (isLikelyIAdjective(word, params.pos)) {
    return {
      jp: `これはとても${word}です。`,
      romaji: `Kore wa totemo ${wordRomaji} desu.`,
      en: `This is very ${shortMeaning}.`,
    };
  }

  // Na-Adjectives
  if (isLikelyNaAdjective(word, params.pos)) {
    return {
      jp: `それはとても${word}ですね。`,
      romaji: `Sore wa totemo ${wordRomaji} desu ne.`,
      en: `That is very ${shortMeaning}, isn't it?`,
    };
  }

  // Dictionary-form verbs
  const isDictVerb =
    pos.includes("verb") ||
    (word.length >= 2 &&
      (word.endsWith("する") ||
        word.endsWith("くる") ||
        word.endsWith("る") ||
        word.endsWith("う") ||
        word.endsWith("く") ||
        word.endsWith("ぐ") ||
        word.endsWith("す") ||
        word.endsWith("つ") ||
        word.endsWith("ぬ") ||
        word.endsWith("ぶ") ||
        word.endsWith("む")) &&
      !/^[\u30a0-\u30ff]+$/.test(word) &&
      !pos.includes("noun"));

  if (pos.includes("verb") || (isDictVerb && word.endsWith("する"))) {
    const cleanVerbEn = shortMeaning.replace(/^to\s+/i, "");
    return {
      jp: `これから${word}つもりです。`,
      romaji: `Kore kara ${wordRomaji} tsumori desu.`,
      en: `I plan to ${cleanVerbEn} from now on.`,
    };
  }

  // Adverbs
  if (pos.includes("adverb")) {
    return {
      jp: `${word}、やってみましょう。`,
      romaji: `${wordRomaji}, yatte mimashou.`,
      en: `Let's try doing it (${shortMeaning}).`,
    };
  }

  // Default natural Japanese sentence (works cleanly for nouns, katakana, expressions, etc.)
  return {
    jp: `今日、${word}について学びました。`,
    romaji: `Kyou, ${wordRomaji} ni tsuite manabimashita.`,
    en: `Today, I learned about "${shortMeaning}".`,
  };
}

function buildWordStemQueries(word: string): string[] {
  const queries = [word];
  if (
    word.length >= 2 &&
    /[るうくぐすつぬぶむ]$/.test(word) &&
    /[\u4e00-\u9faf\u3400-\u4dbf]/.test(word)
  ) {
    const stem = word.slice(0, -1);
    if (stem.length >= 1) queries.push(stem);
  }
  return queries;
}

export function resolveExampleSentenceForWord(params: {
  word: string;
  reading?: string;
  romaji?: string;
  meaning?: string;
  pos?: string;
  existingJp?: string;
  existingJpFurigana?: string;
  existingRomaji?: string;
  existingEn?: string;
}): {
  exampleJp: string;
  exampleJpFurigana?: string;
  exampleRomaji: string;
  exampleEn: string;
} | null {
  const cleanWord = stripFurigana(stripHtml(params.word));
  if (!cleanWord || !isJapaneseScript(cleanWord)) {
    if (params.existingJp?.trim()) {
      return {
        exampleJp: stripFurigana(params.existingJp),
        exampleJpFurigana: params.existingJpFurigana,
        exampleRomaji: (params.existingRomaji || "").trim(),
        exampleEn: (params.existingEn || "").trim(),
      };
    }
    return null;
  }

  // 1. Respect captured context sentence if present
  if (params.existingJp?.trim()) {
    const jp = stripFurigana(params.existingJp);
    const corpus = getSentenceCorpus();
    const matchedFurigana =
      params.existingJpFurigana ||
      corpus.find((item) => item.jp === jp)?.jpFurigana;
    return {
      exampleJp: jp,
      exampleJpFurigana: matchedFurigana,
      exampleRomaji: (params.existingRomaji || "").trim() || kanaToRomaji(jp),
      exampleEn: (params.existingEn || "").trim(),
    };
  }

  // 2. Search built-in passages, listening tracks & grammar examples
  const corpus = getSentenceCorpus();
  const queries = buildWordStemQueries(cleanWord);
  let candidates: CorpusSentenceItem[] = [];
  for (const q of queries) {
    candidates = corpus.filter((item) => item.jp.includes(q) && item.jp !== q);
    if (candidates.length > 0) break;
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => {
      const scoreA =
        a.jp.length >= 8 && a.jp.length <= 44 ? a.jp.length : a.jp.length + 100;
      const scoreB =
        b.jp.length >= 8 && b.jp.length <= 44 ? b.jp.length : b.jp.length + 100;
      return scoreA - scoreB;
    });
    const best = candidates[0];
    return {
      exampleJp: best.jp,
      exampleJpFurigana: best.jpFurigana,
      exampleRomaji: best.romaji || kanaToRomaji(best.jp),
      exampleEn: best.en,
    };
  }

  // 3. Natural Japanese sentence fallback
  const synth = synthesizeExampleSentence({
    word: cleanWord,
    reading: params.reading,
    romaji: params.romaji,
    meaning: params.meaning,
    pos: params.pos,
  });
  return {
    exampleJp: synth.jp,
    exampleRomaji: synth.romaji,
    exampleEn: synth.en,
  };
}

const VALID_POS_LABELS = new Set([
  "verb",
  "noun",
  "i-adj",
  "na-adj",
  "adjective",
  "adverb",
  "particle",
  "pronoun",
  "conjunction",
  "expression",
  "auxiliary",
  "copula",
  "suffix",
  "prefix",
  "counter",
  "grammar",
]);

export function resolveJapanesePos(params: {
  word: string;
  reading?: string;
  meaning?: string;
  posHint?: string;
}): string {
  const cleanHint = (params.posHint || "").replace(/\s*·?\s*#\d+$/, "").trim();
  if (
    cleanHint &&
    (VALID_POS_LABELS.has(cleanHint.toLowerCase()) ||
      /^(verb|noun|adj|adverb|particle|grammar|expression)/i.test(cleanHint))
  ) {
    if (/^i[-\s]?adj/i.test(cleanHint)) return "I-Adj";
    if (/^na[-\s]?adj/i.test(cleanHint)) return "Na-Adj";
    return cleanHint.charAt(0).toUpperCase() + cleanHint.slice(1);
  }

  const cleanWord = stripFurigana(stripHtml(params.word));
  const cached = cleanWord ? readCachedOnlineWord(cleanWord) : null;
  if (cached?.pos) return cached.pos;

  const toks = cleanWord ? tokenizeSentenceWithFurigana(cleanWord) : [];
  if (toks.length === 1 && toks[0]?.partOfSpeech) {
    return toks[0].partOfSpeech;
  }

  if (isLikelyIAdjective(cleanWord)) return "I-Adj";
  if (isLikelyNaAdjective(cleanWord)) return "Na-Adj";

  const en = (params.meaning || "").trim().toLowerCase();
  if (
    /^to\s+[a-z]/.test(en) ||
    cleanWord.endsWith("ます") ||
    cleanWord.endsWith("ました") ||
    cleanWord.endsWith("ません") ||
    cleanWord.endsWith("する")
  ) {
    return "Verb";
  }

  if (
    cleanWord.length >= 2 &&
    /[\u4e00-\u9faf\u3400-\u4dbf]/.test(cleanWord) &&
    /[るうくぐすつぬぶむ]$/.test(cleanWord) &&
    !/^(今|今日|明日|昨日|毎日|春|夏|秋|冬)/.test(cleanWord)
  ) {
    return "Verb";
  }

  if (
    /^(ゆっくり|とても|すぐ|よく|もう|まだ|いつも|たぶん|かなり|もっと|みんな|はっきり)/.test(
      cleanWord
    )
  ) {
    return "Adverb";
  }

  return "Noun";
}

export function resolveCoreCardIndex(
  word: string,
  pos?: string
): string | null {
  if (pos) {
    const m = pos.match(/#(\d+)/);
    if (m) return m[1];
  }
  const cleanWord = stripFurigana(stripHtml(word));
  const core = DOKKAI_CORE_WORD_INFO[cleanWord];
  return core?.coreId ? String(core.coreId) : null;
}

// ============================================================================
// Kanji-Aligned Ruby Furigana Segment Builders
// ============================================================================
export interface RubySegment {
  base: string;
  rt?: string;
  isTarget?: boolean;
}

const KANJI_TEST_RE = /[\u4e00-\u9faf\u3400-\u4dbf]/;
const KANA_ONLY_TEST_RE = /^[\u3040-\u309f\u30a0-\u30ffー]+$/;

export function buildHeadwordRubySegments(
  wordRaw: string,
  readingRaw?: string
): RubySegment[] {
  const word = stripFurigana(stripHtml(wordRaw));
  const reading = (readingRaw || "").trim();
  if (!word) return [];
  if (!reading || reading === word || !KANJI_TEST_RE.test(word)) {
    return [{ base: word }];
  }

  let prefixLen = 0;
  while (
    prefixLen < word.length &&
    prefixLen < reading.length &&
    word[prefixLen] === reading[prefixLen] &&
    !KANJI_TEST_RE.test(word[prefixLen])
  ) {
    prefixLen += 1;
  }

  let wordSuffix = word.length;
  let readSuffix = reading.length;
  while (
    wordSuffix > prefixLen &&
    readSuffix > prefixLen &&
    word[wordSuffix - 1] === reading[readSuffix - 1] &&
    !KANJI_TEST_RE.test(word[wordSuffix - 1])
  ) {
    wordSuffix -= 1;
    readSuffix -= 1;
  }

  const segments: RubySegment[] = [];
  if (prefixLen > 0) {
    segments.push({ base: word.slice(0, prefixLen) });
  }
  const coreBase = word.slice(prefixLen, wordSuffix);
  const coreRt = reading.slice(prefixLen, readSuffix);
  if (coreBase) {
    segments.push(
      coreRt && coreRt !== coreBase && KANJI_TEST_RE.test(coreBase)
        ? { base: coreBase, rt: coreRt }
        : { base: coreBase }
    );
  }
  if (wordSuffix < word.length) {
    segments.push({ base: word.slice(wordSuffix) });
  }
  return segments;
}

function parseBracketAnnotatedSentence(raw: string): RubySegment[] {
  const segments: RubySegment[] = [];
  const regex = /([^\s\[\]]+?)\[([^\]]+)\]/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  const pushAnnotated = (baseText: string, readingText: string) => {
    // Split leading kana (if any) before the kanji run so furigana aligns over kanji only
    const firstKanjiIdx = baseText.search(KANJI_TEST_RE);
    if (firstKanjiIdx > 0) {
      const lead = baseText.slice(0, firstKanjiIdx);
      segments.push({ base: lead });
      const restBase = baseText.slice(firstKanjiIdx);
      const trimmedReading = readingText.startsWith(lead)
        ? readingText.slice(lead.length)
        : readingText;
      segments.push(...buildHeadwordRubySegments(restBase, trimmedReading));
      return;
    }
    segments.push(...buildHeadwordRubySegments(baseText, readingText));
  };

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      const plain = raw.slice(lastIndex, match.index);
      if (plain) segments.push({ base: plain });
    }
    pushAnnotated(match[1], match[2]);
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    const tail = raw.slice(lastIndex);
    if (tail) segments.push({ base: tail });
  }

  return segments;
}

export function buildSentenceRubySegments(params: {
  sentenceJp: string;
  sentenceFurigana?: string;
  targetWord?: string;
  targetReading?: string;
}): RubySegment[] {
  const cleanJp = stripFurigana(params.sentenceJp);
  if (!cleanJp) return [];

  const targetClean = stripFurigana(params.targetWord || "");
  const targetStems = buildWordStemQueries(targetClean).filter(
    (s) => s.length >= 2 || KANJI_TEST_RE.test(s)
  );

  let rawSegments: RubySegment[] = [];
  if (params.sentenceFurigana && /\[[^\]]+\]/.test(params.sentenceFurigana)) {
    rawSegments = parseBracketAnnotatedSentence(params.sentenceFurigana);
  } else {
    const tokens = tokenizeSentenceWithFurigana(cleanJp);
    for (const tok of tokens) {
      if (tok.isPunctuation || KANA_ONLY_TEST_RE.test(tok.surface)) {
        rawSegments.push({ base: tok.surface });
      } else {
        const useReading =
          tok.reading && tok.reading !== tok.surface
            ? tok.reading
            : targetClean &&
                tok.surface === targetClean &&
                params.targetReading
              ? params.targetReading
              : "";
        rawSegments.push(...buildHeadwordRubySegments(tok.surface, useReading));
      }
    }
  }

  if (targetStems.length === 0) return rawSegments;
  return rawSegments.map((seg) => ({
    ...seg,
    isTarget: targetStems.some((stem) => seg.base.includes(stem)),
  }));
}

export function enrichAnkiCardBack(card: AnkiCard): {
  reading?: string;
  romaji?: string;
  meaningUrRo?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  pos?: string;
  coreIndex?: string | null;
  exampleJp?: string;
  exampleJpFurigana?: string;
  exampleRomaji?: string;
  exampleEn?: string;
} {
  const plainFront = stripFurigana(stripHtml(card.front));
  if (!plainFront || !isJapaneseScript(plainFront)) {
    return {
      reading: card.reading,
      romaji: card.romaji,
      meaningUrRo: card.meaningUrRo,
      urduMeaning: card.urduMeaning,
      sindhiMeaning: card.sindhiMeaning,
      pos: card.pos,
      coreIndex: resolveCoreCardIndex(plainFront, card.pos),
      exampleJp: card.exampleJp,
      exampleJpFurigana: card.exampleJpFurigana,
      exampleRomaji: card.exampleRomaji,
      exampleEn: card.exampleEn,
    };
  }

  const dictEntry = buildDictEntryFromCustom({
    word: plainFront,
    reading: card.reading,
    romaji: card.romaji,
    meaning: card.meaning || "",
    meaningUrRo: card.meaningUrRo,
    urduMeaning: card.urduMeaning,
    sindhiMeaning: card.sindhiMeaning,
  });

  const reading = (card.reading || dictEntry.reading || plainFront).trim();
  const romaji = (
    card.romaji ||
    dictEntry.romaji ||
    kanaToRomaji(reading)
  ).trim();
  const urduMeaning = card.urduMeaning || dictEntry.urduMeaning || undefined;
  const sindhiMeaning = card.sindhiMeaning || dictEntry.sindhiMeaning || undefined;
  const meaningUrRo = resolveRomanUrduMeaning({
    word: plainFront,
    reading,
    romaji,
    meaning: card.meaning || dictEntry.meaning,
    meaningUrRo: card.meaningUrRo || dictEntry.meaningUrRo,
    urduMeaning,
  });

  const resolvedPos = resolveJapanesePos({
    word: plainFront,
    reading,
    meaning: card.meaning || dictEntry.meaning,
    posHint: card.pos,
  });

  const sentence = resolveExampleSentenceForWord({
    word: plainFront,
    reading,
    romaji,
    meaning: card.meaning || dictEntry.meaning,
    pos: resolvedPos,
    existingJp: card.exampleJp,
    existingJpFurigana: card.exampleJpFurigana,
    existingRomaji: card.exampleRomaji,
    existingEn: card.exampleEn,
  });

  return {
    reading: reading || undefined,
    romaji: romaji || undefined,
    meaningUrRo,
    urduMeaning,
    sindhiMeaning,
    pos: resolvedPos,
    coreIndex: resolveCoreCardIndex(plainFront, card.pos),
    exampleJp: sentence?.exampleJp,
    exampleJpFurigana: sentence?.exampleJpFurigana,
    exampleRomaji: sentence?.exampleRomaji,
    exampleEn: sentence?.exampleEn,
  };
}
