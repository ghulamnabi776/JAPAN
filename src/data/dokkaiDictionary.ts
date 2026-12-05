import type { DokkaiSentence, DokkaiVocabNote } from "../types/studio";
import { DOKKAI_EXTRA_KANJI_BANK } from "./dokkaiExtraKanjiBank";
import { DOKKAI_EXTRA_WORD_MEANINGS } from "./dokkaiExtraMeanings";
import {
  DOKKAI_CORE_WORD_INFO,
  DOKKAI_KANJI_BANK,
  type DokkaiKanjiInfo,
} from "./dokkaiKanjiBank";
import { DOKKAI_PASSAGE_LEXICON } from "./dokkaiPassageLexicon";
import { DOKKAI_SINDHI_MEANINGS } from "./dokkaiSindhiMeanings";
import { readCachedOnlineKanji } from "../utils/onlineWordCache";

export interface PassageDictEntry {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  meaningUrRo?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  coreId?: number;
  scriptType: "Kanji" | "Katakana" | "Hiragana";
  kanjiDetails: DokkaiKanjiInfo[];
}

const DIGRAPH_MAP: Record<string, string> = {
  きゃ: "kya", きゅ: "kyu", きょ: "kyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo",
  りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  じゃ: "ja", じゅ: "ju", じょ: "jo",
  びゃ: "bya", びゅ: "byu", びょ: "byo",
  ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
  ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo",
  てぃ: "ti", でぃ: "di", うぃ: "wi", うぇ: "we",
  キャ: "kya", キュ: "kyu", キョ: "kyo",
  シャ: "sha", シュ: "shu", ショ: "sho",
  チャ: "cha", チュ: "chu", チョ: "cho",
  ニャ: "nya", ニュ: "nyu", ニョ: "nyo",
  ヒャ: "hya", ヒュ: "hyu", ヒョ: "hyo",
  ミャ: "mya", ミュ: "myu", ミョ: "myo",
  リャ: "rya", リュ: "ryu", リョ: "ryo",
  ギャ: "gya", ギュ: "gyu", ギョ: "gyo",
  ジャ: "ja", ジュ: "ju", ジョ: "jo",
  ビャ: "bya", ビュ: "byu", ビョ: "byo",
  ピャ: "pya", ピュ: "pyu", ピョ: "pyo",
  ファ: "fa", フィ: "fi", フェ: "fe", フォ: "fo",
  ティ: "ti", ディ: "di", ウィ: "wi", ウェ: "we",
};

const KANA_MAP: Record<string, string> = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", を: "wo", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
  ア: "a", イ: "i", ウ: "u", エ: "e", オ: "o",
  カ: "ka", キ: "ki", ク: "ku", ケ: "ke", コ: "ko",
  サ: "sa", シ: "shi", ス: "su", セ: "se", ソ: "so",
  タ: "ta", チ: "chi", ツ: "tsu", テ: "te", ト: "to",
  ナ: "na", ニ: "ni", ヌ: "nu", ネ: "ne", ノ: "no",
  ハ: "ha", ヒ: "hi", フ: "fu", ヘ: "he", ホ: "ho",
  マ: "ma", ミ: "mi", ム: "mu", メ: "me", モ: "mo",
  ヤ: "ya", ユ: "yu", ヨ: "yo",
  ラ: "ra", リ: "ri", ル: "ru", レ: "re", ロ: "ro",
  ワ: "wa", ヲ: "wo", ン: "n",
  ガ: "ga", ギ: "gi", グ: "gu", ゲ: "ge", ゴ: "go",
  ザ: "za", ジ: "ji", ズ: "zu", ゼ: "ze", ゾ: "zo",
  ダ: "da", ヂ: "ji", ヅ: "zu", デ: "de", ド: "do",
  バ: "ba", ビ: "bi", ブ: "bu", ベ: "be", ボ: "bo",
  パ: "pa", ピ: "pi", プ: "pu", ペ: "pe", ポ: "po",
  "〜": "~", "・": " ",
};

export function kanaToRomaji(input: string): string {
  const s = String(input || "").trim();
  if (!s) return "";
  if (/^[a-zA-Z0-9\s.,'"~/-]+$/.test(s)) return s;

  let out = "";
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === "っ" || ch === "ッ") {
      const nextPair = s.slice(i + 1, i + 3);
      const nextRom = DIGRAPH_MAP[nextPair] || KANA_MAP[s[i + 1] || ""] || "";
      if (nextRom) {
        out += nextRom[0] === "c" ? "t" : nextRom[0];
      }
      continue;
    }
    if (ch === "ー" && out.length > 0) {
      const last = out[out.length - 1];
      if (/[aeiou]/.test(last)) {
        out += last;
      }
      continue;
    }
    const pair = s.slice(i, i + 2);
    if (DIGRAPH_MAP[pair]) {
      out += DIGRAPH_MAP[pair];
      i += 1;
      continue;
    }
    out += KANA_MAP[ch] ?? ch;
  }
  return out;
}

interface RawLexItem {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  meaningUrRo?: string;
}

const RAW_PASSAGE_LEXICON: RawLexItem[] = [
  { word: "新幹線", reading: "しんかんせん", romaji: "shinkansen", meaning: "bullet train", meaningUrRo: "bullet train" },
  { word: "アルバイト", reading: "あるばいと", romaji: "arubaito", meaning: "part-time job", meaningUrRo: "part-time kaam" },
  { word: "コンビニ", reading: "こんびに", romaji: "konbini", meaning: "convenience store", meaningUrRo: "convenience store" },
  { word: "ラーメン", reading: "らーめん", romaji: "raamen", meaning: "ramen noodles", meaningUrRo: "ramen noodles" },
  { word: "お土産", reading: "おみやげ", romaji: "omiyage", meaning: "souvenir / gift", meaningUrRo: "tohfa / yaadgar" },
  { word: "図書室", reading: "としょしつ", romaji: "toshoshitsu", meaning: "school library", meaningUrRo: "school library" },
  { word: "図書館", reading: "としょかん", romaji: "toshokan", meaning: "library", meaningUrRo: "library" },
  { word: "自転車", reading: "じてんしゃ", romaji: "jitensha", meaning: "bicycle", meaningUrRo: "cycle" },
  { word: "お弁当", reading: "おべんとう", romaji: "obentou", meaning: "boxed lunch", meaningUrRo: "lunch box" },
  { word: "文化祭", reading: "ぶんかさい", romaji: "bunkasai", meaning: "cultural festival", meaningUrRo: "saqafati mela" },
  { word: "商店街", reading: "しょうてんがい", romaji: "shoutengai", meaning: "shopping arcade", meaningUrRo: "bazaar / shopping gali" },
  { word: "土曜日", reading: "どようび", romaji: "doyoubi", meaning: "Saturday", meaningUrRo: "Hafta (Saturday)" },
  { word: "日曜日", reading: "にちようび", romaji: "nichiyoubi", meaning: "Sunday", meaningUrRo: "Itwar (Sunday)" },
  { word: "金曜日", reading: "きんようび", romaji: "kinyoubi", meaning: "Friday", meaningUrRo: "Jumma (Friday)" },
  { word: "昼休み", reading: "ひるやすみ", romaji: "hiruyasumi", meaning: "lunch break", meaningUrRo: "dopahar ka waqfa" },
  { word: "帰り道", reading: "かえりみち", romaji: "kaerimichi", meaning: "way home", meaningUrRo: "wapsi ka rasta" },
  { word: "放課後", reading: "ほうかご", romaji: "houkago", meaning: "after school", meaningUrRo: "school ke baad" },
  { word: "気持ち", reading: "きもち", romaji: "kimochi", meaning: "feeling / mood", meaningUrRo: "ehsaas / dil ki halat" },
  { word: "友達", reading: "ともだち", romaji: "tomodachi", meaning: "friend", meaningUrRo: "dost" },
  { word: "家族", reading: "かぞく", romaji: "kazoku", meaning: "family", meaningUrRo: "khandan" },
  { word: "先生", reading: "せんせい", romaji: "sensei", meaning: "teacher", meaningUrRo: "ustad" },
  { word: "先輩", reading: "せんぱい", romaji: "senpai", meaning: "senior colleague", meaningUrRo: "senior sathi" },
  { word: "仕事", reading: "しごと", romaji: "shigoto", meaning: "work / job", meaningUrRo: "kaam / naukri" },
  { word: "時間", reading: "じかん", romaji: "jikan", meaning: "time / hour", meaningUrRo: "waqt / ghanta" },
  { word: "電車", reading: "でんしゃ", romaji: "densha", meaning: "train", meaningUrRo: "train / railgaadi" },
  { word: "写真", reading: "しゃしん", romaji: "shashin", meaning: "photograph", meaningUrRo: "tasveer" },
  { word: "季節", reading: "きせつ", romaji: "kisetsu", meaning: "season", meaningUrRo: "mausam" },
  { word: "練習", reading: "れんしゅう", romaji: "renshuu", meaning: "practice", meaningUrRo: "mashq" },
  { word: "約束", reading: "やくそく", romaji: "yakusoku", meaning: "promise / appointment", meaningUrRo: "waada / appointment" },
  { word: "経験", reading: "けいけん", romaji: "keiken", meaning: "experience", meaningUrRo: "tajurba" },
  { word: "景色", reading: "けしき", romaji: "keshiki", meaning: "scenery / view", meaningUrRo: "nazara / manzar" },
  { word: "笑顔", reading: "えがお", romaji: "egao", meaning: "smiling face", meaningUrRo: "muskurata chehra" },
  { word: "天気", reading: "てんき", romaji: "tenki", meaning: "weather", meaningUrRo: "mausam" },
  { word: "夕方", reading: "ゆうがた", romaji: "yuugata", meaning: "evening", meaningUrRo: "shaam" },
  { word: "午後", reading: "ごご", romaji: "gogo", meaning: "afternoon / p.m.", meaningUrRo: "dopahar ke baad" },
  { word: "午前", reading: "ごぜん", romaji: "gozen", meaning: "morning / a.m.", meaningUrRo: "subah ka waqt" },
  { word: "今日", reading: "きょう", romaji: "kyou", meaning: "today", meaningUrRo: "aaj" },
  { word: "明日", reading: "あした", romaji: "ashita", meaning: "tomorrow", meaningUrRo: "kal" },
  { word: "毎日", reading: "まいにち", romaji: "mainichi", meaning: "every day", meaningUrRo: "rozana" },
  { word: "今度", reading: "こんど", romaji: "kondo", meaning: "next time", meaningUrRo: "agli baar" },
  { word: "一緒", reading: "いっしょ", romaji: "issho", meaning: "together", meaningUrRo: "saath mil kar" },
  { word: "大切", reading: "たいせつ", romaji: "taisetsu", meaning: "important / precious", meaningUrRo: "ahem / qeemti" },
  { word: "特別", reading: "とくべつ", romaji: "tokubetsu", meaning: "special", meaningUrRo: "khaas" },
  { word: "静か", reading: "しずか", romaji: "shizuka", meaning: "quiet / peaceful", meaningUrRo: "khamosh / pursukoon" },
  { word: "元気", reading: "げんき", romaji: "genki", meaning: "healthy / energetic", meaningUrRo: "taza dam / sehatmand" },
  { word: "丁寧", reading: "ていねい", romaji: "teinei", meaning: "polite / careful", meaningUrRo: "tawajjo / adab se" },
  { word: "安心", reading: "あんしん", romaji: "anshin", meaning: "relief / peace of mind", meaningUrRo: "itminan / sukoon" },
  { word: "緊張", reading: "きんちょう", romaji: "kinchou", meaning: "nervousness", meaningUrRo: "ghabrahat" },
  { word: "発見", reading: "はっけん", romaji: "hakken", meaning: "discovery", meaningUrRo: "nayi daryaft" },
  { word: "確認", reading: "かくにん", romaji: "kakunin", meaning: "confirmation", meaningUrRo: "tasdeeq" },
  { word: "準備", reading: "じゅんび", romaji: "junbi", meaning: "preparation", meaningUrRo: "taiyari" },
  { word: "学校", reading: "がっこう", romaji: "gakkou", meaning: "school", meaningUrRo: "school" },
  { word: "神社", reading: "じんじゃ", romaji: "jinja", meaning: "Shinto shrine", meaningUrRo: "Shinto mandir" },
  { word: "お寺", reading: "おてら", romaji: "otera", meaning: "Buddhist temple", meaningUrRo: "Buddhist mandir" },
  { word: "公園", reading: "こうえん", romaji: "kouen", meaning: "park", meaningUrRo: "park / bagh" },
  { word: "病院", reading: "びょういん", romaji: "byouin", meaning: "hospital", meaningUrRo: "haspatal" },
  { word: "京都", reading: "きょうと", romaji: "Kyouto", meaning: "Kyoto", meaningUrRo: "Kyoto shehar" },
  { word: "東京", reading: "とうきょう", romaji: "Toukyou", meaning: "Tokyo", meaningUrRo: "Tokyo shehar" },
  { word: "大阪", reading: "おおさか", romaji: "Oosaka", meaning: "Osaka", meaningUrRo: "Osaka shehar" },
  { word: "富士", reading: "ふじ", romaji: "Fuji", meaning: "Mt. Fuji", meaningUrRo: "Mount Fuji" },
  { word: "お茶", reading: "おちゃ", romaji: "ocha", meaning: "green tea", meaningUrRo: "sabz chai" },
  { word: "切符", reading: "きっぷ", romaji: "kippu", meaning: "ticket", meaningUrRo: "ticket" },
  { word: "言葉", reading: "ことば", romaji: "kotoba", meaning: "word / language", meaningUrRo: "lafz / zaban" },
  { word: "手紙", reading: "てがみ", romaji: "tegami", meaning: "letter", meaningUrRo: "khat" },
  { word: "飲み物", reading: "のみもの", romaji: "nomimono", meaning: "drink / beverage", meaningUrRo: "peene ki cheez" },
  { word: "食べ物", reading: "たべもの", romaji: "tabemono", meaning: "food", meaningUrRo: "khana" },
  { word: "朝", reading: "あさ", romaji: "asa", meaning: "morning", meaningUrRo: "subah" },
  { word: "昼", reading: "ひる", romaji: "hiru", meaning: "noon / daytime", meaningUrRo: "dopahar" },
  { word: "夜", reading: "よる", romaji: "yoru", meaning: "night", meaningUrRo: "raat" },
  { word: "春", reading: "はる", romaji: "haru", meaning: "spring", meaningUrRo: "bahar" },
  { word: "夏", reading: "なつ", romaji: "natsu", meaning: "summer", meaningUrRo: "garmi" },
  { word: "秋", reading: "あき", romaji: "aki", meaning: "autumn", meaningUrRo: "khizan" },
  { word: "冬", reading: "ふゆ", romaji: "fuyu", meaning: "winter", meaningUrRo: "sardi" },
  { word: "雨", reading: "あめ", romaji: "ame", meaning: "rain", meaningUrRo: "barish" },
  { word: "風", reading: "かぜ", romaji: "kaze", meaning: "wind / breeze", meaningUrRo: "hawa" },
  { word: "海", reading: "うみ", romaji: "umi", meaning: "sea / ocean", meaningUrRo: "samandar" },
  { word: "山", reading: "やま", romaji: "yama", meaning: "mountain", meaningUrRo: "pahar" },
  { word: "川", reading: "かわ", romaji: "kawa", meaning: "river", meaningUrRo: "darya" },
  { word: "空", reading: "そら", romaji: "sora", meaning: "sky", meaningUrRo: "aasman" },
  { word: "星", reading: "ほし", romaji: "hoshi", meaning: "star", meaningUrRo: "sitara" },
  { word: "月", reading: "つき", romaji: "tsuki", meaning: "moon / month", meaningUrRo: "chaand / mahina" },
  { word: "花", reading: "はな", romaji: "hana", meaning: "flower", meaningUrRo: "phool" },
  { word: "桜", reading: "さくら", romaji: "sakura", meaning: "cherry blossom", meaningUrRo: "sakura phool" },
  { word: "駅", reading: "えき", romaji: "eki", meaning: "train station", meaningUrRo: "station" },
  { word: "窓", reading: "まど", romaji: "mado", meaning: "window", meaningUrRo: "khidki" },
  { word: "橋", reading: "はし", romaji: "hashi", meaning: "bridge", meaningUrRo: "pul" },
  { word: "道", reading: "みち", romaji: "michi", meaning: "road / path", meaningUrRo: "rasta / sarak" },
  { word: "店", reading: "みせ", romaji: "mise", meaning: "shop / store", meaningUrRo: "dukan" },
  { word: "家", reading: "いえ", romaji: "ie", meaning: "house / home", meaningUrRo: "ghar" },
  { word: "傘", reading: "かさ", romaji: "kasa", meaning: "umbrella", meaningUrRo: "chhatri" },
  { word: "本", reading: "ほん", romaji: "hon", meaning: "book", meaningUrRo: "kitab" },
  { word: "声", reading: "こえ", romaji: "koe", meaning: "voice", meaningUrRo: "aawaz" },
  { word: "心", reading: "こころ", romaji: "kokoro", meaning: "heart / mind", meaningUrRo: "dil" },
  { word: "音", reading: "おと", romaji: "oto", meaning: "sound", meaningUrRo: "aawaz" },
  { word: "香り", reading: "かおり", romaji: "kaori", meaning: "aroma / scent", meaningUrRo: "khushbu" },
  { word: "新しい", reading: "あたらしい", romaji: "atarashii", meaning: "new", meaningUrRo: "naya" },
  { word: "古い", reading: "ふるい", romaji: "furui", meaning: "old", meaningUrRo: "purana" },
  { word: "暖かい", reading: "あたたかい", romaji: "atatakai", meaning: "warm", meaningUrRo: "garam / naram" },
  { word: "温かい", reading: "あたたかい", romaji: "atatakai", meaning: "warm (food/kind)", meaningUrRo: "garam" },
  { word: "涼しい", reading: "すずしい", romaji: "suzushii", meaning: "cool / refreshing", meaningUrRo: "thanda / khushgawar" },
  { word: "忙しい", reading: "いそがしい", romaji: "isogashii", meaning: "busy", meaningUrRo: "masroof" },
  { word: "楽しい", reading: "たのしい", romaji: "tanoshii", meaning: "fun / enjoyable", meaningUrRo: "mazedar / khush" },
  { word: "うれしい", reading: "うれしい", romaji: "ureshii", meaning: "happy / glad", meaningUrRo: "khush" },
  { word: "おいしい", reading: "おいしい", romaji: "oishii", meaning: "delicious", meaningUrRo: "lazzatdar / mazedar" },
  { word: "きれい", reading: "きれい", romaji: "kirei", meaning: "pretty / clean", meaningUrRo: "khoobsurat / saaf" },
  { word: "ゆっくり", reading: "ゆっくり", romaji: "yukkuri", meaning: "slowly / relaxed", meaningUrRo: "aaram se / aahista" },
  { word: "行きました", reading: "いきました", romaji: "ikimashita", meaning: "went", meaningUrRo: "gaye" },
  { word: "見ました", reading: "みました", romaji: "mimashita", meaning: "saw / watched", meaningUrRo: "dekha" },
  { word: "食べました", reading: "たべました", romaji: "tabemashita", meaning: "ate", meaningUrRo: "khaya" },
  { word: "飲みました", reading: "のみました", romaji: "nomimashita", meaning: "drank", meaningUrRo: "piya" },
  { word: "買いました", reading: "かいました", romaji: "kaimashita", meaning: "bought", meaningUrRo: "khareeda" },
  { word: "書きました", reading: "かきました", romaji: "kakimashita", meaning: "wrote", meaningUrRo: "likha" },
  { word: "作りました", reading: "つくりました", romaji: "tsukurimashita", meaning: "made", meaningUrRo: "banaya" },
  { word: "話しました", reading: "はなしました", romaji: "hanashimashita", meaning: "spoke / talked", meaningUrRo: "baat ki" },
  { word: "思いました", reading: "おもいました", romaji: "omoimashita", meaning: "thought", meaningUrRo: "socha" },
  { word: "感じました", reading: "かんじました", romaji: "kanjimashita", meaning: "felt", meaningUrRo: "mehsoos kiya" },
  { word: "帰りました", reading: "かえりました", romaji: "kaerimashita", meaning: "returned home", meaningUrRo: "ghar wapas aaye" },
  { word: "待って", reading: "まって", romaji: "matte", meaning: "waiting", meaningUrRo: "intezaar karte hue" },
  { word: "歩いて", reading: "あるいて", romaji: "aruite", meaning: "walking", meaningUrRo: "paidal chal kar" },
  { word: "座って", reading: "すわって", romaji: "suwatte", meaning: "sitting", meaningUrRo: "baith kar" },
];

const LEXICON_BY_WORD = new Map<string, RawLexItem>(
  RAW_PASSAGE_LEXICON.map((item) => [item.word, item])
);

function cleanJp(text: string): string {
  return String(text || "").replace(/\[[^\]]+\]/g, "");
}

export function detectScriptType(
  word: string
): "Kanji" | "Katakana" | "Hiragana" {
  if (/[\u4e00-\u9faf\u3400-\u4dbf]/.test(word)) return "Kanji";
  if (/^[\u30a0-\u30ffー・\s]+$/.test(word)) return "Katakana";
  return "Hiragana";
}

export function extractKanjiDetails(word: string): DokkaiKanjiInfo[] {
  const chars = Array.from(
    new Set(word.match(/[\u4e00-\u9faf\u3400-\u4dbf]/g) || [])
  );
  return chars.map(
    (k) =>
      DOKKAI_KANJI_BANK[k] ||
      DOKKAI_EXTRA_KANJI_BANK[k] ||
      readCachedOnlineKanji(k) || {
        kanji: k,
        jlpt: "N3",
        onyomi: "—",
        kunyomi: "—",
        englishMeaning: "—",
        urduMeaning: "",
        sindhiMeaning: "",
        wordCount: 0,
      }
  );
}

const PASSAGE_LEXICON_BY_WORD = new Map(
  DOKKAI_PASSAGE_LEXICON.map((item) => [item.w, item])
);

function enrichDictEntry(item: RawLexItem): PassageDictEntry {
  const core = DOKKAI_CORE_WORD_INFO[item.word];
  const extra = DOKKAI_EXTRA_WORD_MEANINGS[item.word];
  const pLex = PASSAGE_LEXICON_BY_WORD.get(item.word);
  const urduMeaning = core?.urduMeaning || extra?.ur || pLex?.ur || undefined;
  const sindhiMeaning =
    core?.sindhiMeaning ||
    extra?.sd ||
    pLex?.sd ||
    DOKKAI_SINDHI_MEANINGS[item.word] ||
    undefined;
  const meaningUrRo =
    item.meaningUrRo || extra?.urRo || pLex?.urRo || undefined;
  return {
    ...item,
    meaningUrRo,
    coreId: core?.coreId,
    urduMeaning,
    sindhiMeaning,
    scriptType: detectScriptType(item.word),
    kanjiDetails: extractKanjiDetails(item.word),
  };
}

export function buildDictEntryFromCustom(input: {
  word: string;
  reading?: string;
  romaji?: string;
  meaning: string;
  meaningUrRo?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
}): PassageDictEntry {
  const cleanWord = cleanJp(input.word).trim();
  const core = DOKKAI_CORE_WORD_INFO[cleanWord];
  const lex = LEXICON_BY_WORD.get(cleanWord);
  const pLex = PASSAGE_LEXICON_BY_WORD.get(cleanWord);
  const extra = DOKKAI_EXTRA_WORD_MEANINGS[cleanWord];
  const reading = (input.reading || "").trim() || lex?.reading || pLex?.r || core?.reading || cleanWord;
  const romaji = (input.romaji || "").trim() || lex?.romaji || kanaToRomaji(reading);
  return {
    word: cleanWord,
    reading,
    romaji,
    meaning: input.meaning.trim() || lex?.meaning || pLex?.en || core?.meaning || "",
    meaningUrRo: (input.meaningUrRo || "").trim() || lex?.meaningUrRo || pLex?.urRo || extra?.urRo || undefined,
    urduMeaning: (input.urduMeaning || "").trim() || core?.urduMeaning || pLex?.ur || extra?.ur || undefined,
    sindhiMeaning:
      (input.sindhiMeaning || "").trim() ||
      core?.sindhiMeaning ||
      extra?.sd ||
      pLex?.sd ||
      DOKKAI_SINDHI_MEANINGS[cleanWord] ||
      undefined,
    coreId: core?.coreId,
    scriptType: detectScriptType(cleanWord),
    kanjiDetails: extractKanjiDetails(cleanWord),
  };
}

let cachedSearchIndex: PassageDictEntry[] | null = null;

function getBuiltInSearchIndex(): PassageDictEntry[] {
  if (cachedSearchIndex) return cachedSearchIndex;
  const seen = new Set<string>();
  const entries: PassageDictEntry[] = [];

  for (const item of RAW_PASSAGE_LEXICON) {
    if (seen.has(item.word)) continue;
    seen.add(item.word);
    entries.push(enrichDictEntry(item));
  }

  for (const [word, core] of Object.entries(DOKKAI_CORE_WORD_INFO)) {
    if (seen.has(word)) continue;
    seen.add(word);
    entries.push({
      word,
      reading: core.reading || word,
      romaji: kanaToRomaji(core.reading || word),
      meaning: core.meaning,
      urduMeaning: core.urduMeaning || undefined,
      sindhiMeaning: core.sindhiMeaning || undefined,
      coreId: core.coreId,
      scriptType: detectScriptType(word),
      kanjiDetails: extractKanjiDetails(word),
    });
  }

  for (const lex of DOKKAI_PASSAGE_LEXICON) {
    if (seen.has(lex.w)) continue;
    seen.add(lex.w);
    entries.push(
      enrichDictEntry({
        word: lex.w,
        reading: lex.r,
        romaji: kanaToRomaji(lex.r),
        meaning: lex.en,
        meaningUrRo: lex.urRo,
      })
    );
  }

  cachedSearchIndex = entries;
  return entries;
}

export function lookupBuiltInWord(rawWord: string): PassageDictEntry | null {
  const cleanWord = cleanJp(rawWord).trim();
  if (!cleanWord) return null;
  const lex = LEXICON_BY_WORD.get(cleanWord);
  if (lex) return enrichDictEntry(lex);
  const pLex = PASSAGE_LEXICON_BY_WORD.get(cleanWord);
  if (pLex) {
    return enrichDictEntry({
      word: pLex.w,
      reading: pLex.r,
      romaji: kanaToRomaji(pLex.r),
      meaning: pLex.en,
      meaningUrRo: pLex.urRo,
    });
  }
  const core = DOKKAI_CORE_WORD_INFO[cleanWord];
  if (core) {
    return {
      word: cleanWord,
      reading: core.reading || cleanWord,
      romaji: kanaToRomaji(core.reading || cleanWord),
      meaning: core.meaning,
      urduMeaning: core.urduMeaning || undefined,
      sindhiMeaning: core.sindhiMeaning || undefined,
      coreId: core.coreId,
      scriptType: detectScriptType(cleanWord),
      kanjiDetails: extractKanjiDetails(cleanWord),
    };
  }
  const extra = DOKKAI_EXTRA_WORD_MEANINGS[cleanWord];
  if (extra) {
    return {
      word: cleanWord,
      reading: cleanWord,
      romaji: kanaToRomaji(cleanWord),
      meaning: extra.urRo || cleanWord,
      meaningUrRo: extra.urRo,
      urduMeaning: extra.ur || undefined,
      sindhiMeaning: extra.sd || DOKKAI_SINDHI_MEANINGS[cleanWord] || undefined,
      scriptType: detectScriptType(cleanWord),
      kanjiDetails: extractKanjiDetails(cleanWord),
    };
  }
  return null;
}

export function searchBuiltInDictionary(
  query: string,
  limit = 8
): PassageDictEntry[] {
  const raw = query.trim();
  if (!raw) return [];
  const q = raw.toLowerCase();
  const index = getBuiltInSearchIndex();

  const exact: PassageDictEntry[] = [];
  const startsWith: PassageDictEntry[] = [];
  const partial: PassageDictEntry[] = [];

  for (const entry of index) {
    const w = entry.word.toLowerCase();
    const r = entry.reading.toLowerCase();
    const rom = entry.romaji.toLowerCase();
    const m = entry.meaning.toLowerCase();
    const urRo = (entry.meaningUrRo || "").toLowerCase();

    if (w === q || r === q || rom === q || m === q) {
      exact.push(entry);
    } else if (
      w.startsWith(q) ||
      r.startsWith(q) ||
      rom.startsWith(q) ||
      m.startsWith(q)
    ) {
      startsWith.push(entry);
    } else if (
      w.includes(q) ||
      r.includes(q) ||
      rom.includes(q) ||
      m.includes(q) ||
      urRo.includes(q) ||
      (entry.urduMeaning || "").includes(raw) ||
      (entry.sindhiMeaning || "").includes(raw)
    ) {
      partial.push(entry);
    }
  }

  return [...exact, ...startsWith, ...partial].slice(0, limit);
}

export function extractPassageDictionary(
  sentences: DokkaiSentence[],
  explicitVocab: DokkaiVocabNote[],
  limit = 12
): PassageDictEntry[] {
  const fullJp = sentences.map((s) => cleanJp(s.jp)).join(" ");
  const seen = new Set<string>();
  const result: PassageDictEntry[] = [];

  for (const v of explicitVocab) {
    const cleanWord = cleanJp(v.word).trim();
    if (!cleanWord || seen.has(cleanWord)) continue;
    seen.add(cleanWord);
    const lex = LEXICON_BY_WORD.get(cleanWord);
    result.push(
      enrichDictEntry({
        word: cleanWord,
        reading: v.reading || lex?.reading || cleanWord,
        romaji: lex?.romaji || kanaToRomaji(v.reading || cleanWord),
        meaning: v.meaning,
        meaningUrRo: lex?.meaningUrRo,
      })
    );
  }

  for (const entry of RAW_PASSAGE_LEXICON) {
    if (result.length >= limit) break;
    if (seen.has(entry.word)) continue;
    if (fullJp.includes(entry.word)) {
      seen.add(entry.word);
      result.push(enrichDictEntry(entry));
    }
  }

  return result;
}
