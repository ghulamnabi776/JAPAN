import type { DokkaiVocabNote } from "../types/studio";
import type { PersonalDictWord } from "../utils/dokkaiStorage";
import {
  buildDictEntryFromCustom,
  detectScriptType,
  extractKanjiDetails,
  kanaToRomaji,
  lookupBuiltInWord,
  type PassageDictEntry,
} from "./dokkaiDictionary";
import { DOKKAI_EXTRA_WORD_MEANINGS } from "./dokkaiExtraMeanings";
import { DOKKAI_EXTRA_KANJI_BANK } from "./dokkaiExtraKanjiBank";
import { DOKKAI_CORE_WORD_INFO, DOKKAI_KANJI_BANK } from "./dokkaiKanjiBank";
import { DOKKAI_PASSAGE_LEXICON } from "./dokkaiPassageLexicon";
import { DOKKAI_SINDHI_MEANINGS } from "./dokkaiSindhiMeanings";
import { getAllCachedOnlineWords } from "../utils/onlineWordCache";

export interface SentenceWordToken {
  surface: string;
  rawJp: string;
  reading: string;
  romaji: string;
  isPunctuation: boolean;
  partOfSpeech?: string;
  matchedBaseWord?: string;
  entry: PassageDictEntry | null;
}

interface GrammarLexEntry {
  word: string;
  reading: string;
  meaning: string;
  meaningUrRo?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  pos: string;
}

const GRAMMAR_AND_COMMON_WORDS: GrammarLexEntry[] = [
  { word: "は", reading: "わ", meaning: "topic marker (as for...)", meaningUrRo: "topic marker", urduMeaning: "موضوع کی علامت", sindhiMeaning: "موضوع جي نشاني", pos: "Particle" },
  { word: "が", reading: "が", meaning: "subject marker / but", meaningUrRo: "subject marker / lekin", urduMeaning: "فاعل کی علامت / لیکن", sindhiMeaning: "فاعل جي نشاني / پر", pos: "Particle" },
  { word: "を", reading: "を", meaning: "direct object marker", meaningUrRo: "object marker", urduMeaning: "مفعول کی علامت", sindhiMeaning: "مفعول جي نشاني", pos: "Particle" },
  { word: "に", reading: "に", meaning: "at / in / to / on (time/place)", meaningUrRo: "par / mein / ko", urduMeaning: "پر / میں / کو", sindhiMeaning: "تي / ۾ / ڏانهن", pos: "Particle" },
  { word: "へ", reading: "え", meaning: "toward / to (direction)", meaningUrRo: "ki taraf", urduMeaning: "کی طرف", sindhiMeaning: "ڏانهن / طرف", pos: "Particle" },
  { word: "で", reading: "で", meaning: "at (action place) / by means of", meaningUrRo: "mein / ke zariye", urduMeaning: "میں / کے ذریعے", sindhiMeaning: "۾ / جي ذريعي", pos: "Particle" },
  { word: "と", reading: "と", meaning: "and / with / when (conditional)", meaningUrRo: "aur / ke saath / jab", urduMeaning: "اور / کے ساتھ / جب", sindhiMeaning: "۽ / سان / جڏهن", pos: "Particle" },
  { word: "も", reading: "も", meaning: "also / too", meaningUrRo: "bhi", urduMeaning: "بھی", sindhiMeaning: "پڻ / به", pos: "Particle" },
  { word: "の", reading: "の", meaning: "of / 's (possessive)", meaningUrRo: "ka / ki / ke", urduMeaning: "کا / کی / کے", sindhiMeaning: "جو / جي / جا", pos: "Particle" },
  { word: "や", reading: "や", meaning: "and (among other things)", meaningUrRo: "aur waghaira", urduMeaning: "اور وغیرہ", sindhiMeaning: "۽ وغيره", pos: "Particle" },
  { word: "か", reading: "か", meaning: "question marker / or", meaningUrRo: "kya / ya", urduMeaning: "سوالیہ علامت / یا", sindhiMeaning: "سوال جي نشاني / يا", pos: "Particle" },
  { word: "ね", reading: "ね", meaning: "isn't it? / right?", meaningUrRo: "hai na?", urduMeaning: "ہے نا؟", sindhiMeaning: "آهي نه؟", pos: "Particle" },
  { word: "よ", reading: "よ", meaning: "emphasis (you know!)", meaningUrRo: "zaroor / yaqeenan", urduMeaning: "تاکید", sindhiMeaning: "تأڪيد (يقيناً)", pos: "Particle" },
  { word: "から", reading: "から", meaning: "from / because", meaningUrRo: "se / kyunki", urduMeaning: "سے / کیونکہ", sindhiMeaning: "کان / ڇاڪاڻ ته", pos: "Particle" },
  { word: "まで", reading: "まで", meaning: "until / up to", meaningUrRo: "tak", urduMeaning: "تک", sindhiMeaning: "تائين", pos: "Particle" },
  { word: "より", reading: "より", meaning: "than / from", meaningUrRo: "se zyada / se", urduMeaning: "سے زیادہ", sindhiMeaning: "کان وڌيڪ / کان", pos: "Particle" },
  { word: "ので", reading: "ので", meaning: "because / since", meaningUrRo: "kyunki / isliye", urduMeaning: "کیونکہ / اس لیے", sindhiMeaning: "ڇو ته / تنهنڪري", pos: "Conjunction" },
  { word: "のに", reading: "のに", meaning: "even though / although", meaningUrRo: "bawajood iske", urduMeaning: "باوجود اس کے", sindhiMeaning: "باوجود ان جي", pos: "Conjunction" },
  { word: "けど", reading: "けど", meaning: "but / although", meaningUrRo: "lekin / magar", urduMeaning: "لیکن / مگر", sindhiMeaning: "پر / جيتوڻيڪ", pos: "Conjunction" },
  { word: "けれど", reading: "けれど", meaning: "however / although", meaningUrRo: "taaham / lekin", urduMeaning: "تاہم / لیکن", sindhiMeaning: "تاهم / پر", pos: "Conjunction" },
  { word: "ながら", reading: "ながら", meaning: "while doing", meaningUrRo: "karte hue", urduMeaning: "کرتے ہوئے", sindhiMeaning: "ڪندي / دوران", pos: "Grammar" },
  { word: "ぐらい", reading: "ぐらい", meaning: "about / approximately", meaningUrRo: "taqreeban", urduMeaning: "تقریباً", sindhiMeaning: "لڳ ڀڳ / تقريباً", pos: "Particle" },
  { word: "くらい", reading: "くらい", meaning: "about / approximately", meaningUrRo: "taqreeban", urduMeaning: "تقریباً", sindhiMeaning: "لڳ ڀڳ / تقريباً", pos: "Particle" },
  { word: "だけ", reading: "だけ", meaning: "only / just", meaningUrRo: "sirf", urduMeaning: "صرف", sindhiMeaning: "صرف / رڳو", pos: "Particle" },
  { word: "ほど", reading: "ほど", meaning: "to the extent / about", meaningUrRo: "itna / taqreeban", urduMeaning: "تقریباً / اس قدر", sindhiMeaning: "تقريباً / ايترو", pos: "Particle" },
  { word: "です", reading: "です", meaning: "is / am / are (polite)", meaningUrRo: "hai / hoon", urduMeaning: "ہے / ہوں", sindhiMeaning: "آهي / آهيان", pos: "Copula" },
  { word: "でした", reading: "でした", meaning: "was / were (polite)", meaningUrRo: "tha / thi / the", urduMeaning: "تھا / تھی / تھے", sindhiMeaning: "هو / هئي / هئا", pos: "Copula" },
  { word: "ます", reading: "ます", meaning: "polite verb ending", meaningUrRo: "polite verb ending", urduMeaning: "مؤدب فعل", sindhiMeaning: "ادب وارو فعل لاحقو", pos: "Auxiliary" },
  { word: "ました", reading: "ました", meaning: "past polite verb ending", meaningUrRo: "past polite ending", urduMeaning: "ماضی مؤدب فعل", sindhiMeaning: "ماضي ادب وارو فعل", pos: "Auxiliary" },
  { word: "ません", reading: "ません", meaning: "negative polite verb ending", meaningUrRo: "nahin (polite)", urduMeaning: "نفی مؤدب فعل", sindhiMeaning: "ناڪاري ادب وارو فعل", pos: "Auxiliary" },
  { word: "ています", reading: "ています", meaning: "is doing / current state", meaningUrRo: "kar raha hai", urduMeaning: "کر رہا ہے", sindhiMeaning: "ڪري رهيو آهي", pos: "Grammar" },
  { word: "ていました", reading: "ていました", meaning: "was doing / past state", meaningUrRo: "kar raha tha", urduMeaning: "کر رہا تھا", sindhiMeaning: "ڪري رهيو هو", pos: "Grammar" },
  { word: "いました", reading: "いました", meaning: "was / existed (animate)", meaningUrRo: "maujood tha", urduMeaning: "موجود تھا", sindhiMeaning: "موجود هو", pos: "Verb" },
  { word: "あります", reading: "あります", meaning: "there is / have (inanimate)", meaningUrRo: "hai / maujood hai", urduMeaning: "موجود ہے", sindhiMeaning: "موجود آهي / آهي", pos: "Verb" },
  { word: "います", reading: "います", meaning: "there is / stay (animate)", meaningUrRo: "maujood hai", urduMeaning: "موجود ہے", sindhiMeaning: "موجود آهي", pos: "Verb" },
  { word: "しました", reading: "しました", meaning: "did", meaningUrRo: "kiya", urduMeaning: "کیا", sindhiMeaning: "ڪيو", pos: "Verb" },
  { word: "します", reading: "します", meaning: "to do", meaningUrRo: "karna", urduMeaning: "کرنا", sindhiMeaning: "ڪرڻ", pos: "Verb" },
  { word: "なります", reading: "なります", meaning: "to become", meaningUrRo: "banna / ho jana", urduMeaning: "بننا / ہو جانا", sindhiMeaning: "بڻجڻ / ٿيڻ", pos: "Verb" },
  { word: "なりました", reading: "なりました", meaning: "became", meaningUrRo: "ban gaya / ho gaya", urduMeaning: "بن گیا / ہو گیا", sindhiMeaning: "بڻجي ويو / ٿي ويو", pos: "Verb" },
  { word: "なる", reading: "なる", meaning: "to become", meaningUrRo: "banna / ho jana", urduMeaning: "بننا / ہو جانا", sindhiMeaning: "بڻجڻ / ٿيڻ", pos: "Verb" },
  { word: "あとで", reading: "あとで", meaning: "afterwards / later", meaningUrRo: "baad mein", urduMeaning: "بعد میں", sindhiMeaning: "پوءِ / بعد ۾", pos: "Adverb" },
  { word: "ため", reading: "ため", meaning: "in order to / for the sake of", meaningUrRo: "ke liye", urduMeaning: "کے لیے", sindhiMeaning: "جي لاءِ", pos: "Noun" },
  { word: "さん", reading: "さん", meaning: "Mr. / Ms. (polite suffix)", meaningUrRo: "sahib / sahiba", urduMeaning: "صاحب / محترمہ", sindhiMeaning: "صاحب / محترمه", pos: "Suffix" },
  { word: "たち", reading: "たち", meaning: "pluralizing suffix (group)", meaningUrRo: "log / jama", urduMeaning: "جمع کا لاحقہ", sindhiMeaning: "جمع جو لاحقو", pos: "Suffix" },
  { word: "とても", reading: "とても", meaning: "very", meaningUrRo: "bohat", urduMeaning: "بہت", sindhiMeaning: "تمام گهڻو", pos: "Adverb" },
  { word: "いつも", reading: "いつも", meaning: "always", meaningUrRo: "hamesha", urduMeaning: "ہمیشہ", sindhiMeaning: "هميشه", pos: "Adverb" },
  { word: "そして", reading: "そして", meaning: "and then", meaningUrRo: "aur phir", urduMeaning: "اور پھر", sindhiMeaning: "۽ پوءِ", pos: "Conjunction" },
  { word: "それから", reading: "それから", meaning: "after that / and then", meaningUrRo: "us ke baad", urduMeaning: "اس کے بعد", sindhiMeaning: "ان کان پوءِ", pos: "Conjunction" },
  { word: "しかし", reading: "しかし", meaning: "however / but", meaningUrRo: "lekin / taaham", urduMeaning: "تاہم / لیکن", sindhiMeaning: "تاهم / پر", pos: "Conjunction" },
  { word: "でも", reading: "でも", meaning: "but / however", meaningUrRo: "lekin", urduMeaning: "لیکن", sindhiMeaning: "پر / ليڪن", pos: "Conjunction" },
  { word: "また", reading: "また", meaning: "again / also", meaningUrRo: "dobara / phir", urduMeaning: "دوبارہ / پھر", sindhiMeaning: "ٻيهر / وري", pos: "Adverb" },
  { word: "もう", reading: "もう", meaning: "already / anymore / more", meaningUrRo: "ab / pehle hi", urduMeaning: "اب / پہلے ہی", sindhiMeaning: "هاڻي / اڳ ئي", pos: "Adverb" },
  { word: "まだ", reading: "まだ", meaning: "still / not yet", meaningUrRo: "abhi tak", urduMeaning: "ابھی تک", sindhiMeaning: "اڃا تائين", pos: "Adverb" },
  { word: "すぐ", reading: "すぐ", meaning: "immediately / right away", meaningUrRo: "fauran", urduMeaning: "فوراً", sindhiMeaning: "فوراً / هڪدم", pos: "Adverb" },
  { word: "いっぱい", reading: "いっぱい", meaning: "full / a lot", meaningUrRo: "bhara hua / bohat", urduMeaning: "بھرا ہوا / بہت", sindhiMeaning: "ڀريل / تمام گهڻو", pos: "Adverb" },
  { word: "ほっと", reading: "ほっと", meaning: "relieved / sigh of relief", meaningUrRo: "sukoon / itminan", urduMeaning: "اطمینان", sindhiMeaning: "سڪون / اطمينان", pos: "Adverb" },
  { word: "わたし", reading: "わたし", meaning: "I / me", meaningUrRo: "main", urduMeaning: "میں", sindhiMeaning: "مان / آئون", pos: "Pronoun" },
  { word: "ここ", reading: "ここ", meaning: "here", meaningUrRo: "yahan", urduMeaning: "یہاں", sindhiMeaning: "هتي", pos: "Pronoun" },
  { word: "そこ", reading: "そこ", meaning: "there", meaningUrRo: "wahan", urduMeaning: "وہاں", sindhiMeaning: "اتي", pos: "Pronoun" },
  { word: "ごめん", reading: "ごめん", meaning: "sorry", meaningUrRo: "maaf karna", urduMeaning: "معاف کرنا", sindhiMeaning: "معاف ڪجو", pos: "Expression" },
  { word: "おはよう", reading: "おはよう", meaning: "good morning", meaningUrRo: "subah bakhair", urduMeaning: "صبح بخیر", sindhiMeaning: "صبح بخير", pos: "Expression" },
  { word: "ございます", reading: "ございます", meaning: "to be (very polite)", meaningUrRo: "hai (adab se)", urduMeaning: "مؤدب اظہار", sindhiMeaning: "ادب وارو اظهار", pos: "Polite" },
  { word: "こんにちは", reading: "こんにちは", meaning: "hello / good afternoon", meaningUrRo: "salam / aadaab", urduMeaning: "سلام", sindhiMeaning: "سلام / آداب", pos: "Expression" },
  { word: "ありがとう", reading: "ありがとう", meaning: "thank you", meaningUrRo: "shukriya", urduMeaning: "شکریہ", sindhiMeaning: "مهرباني / شڪريو", pos: "Expression" },
  { word: "きれい", reading: "きれい", meaning: "pretty / clean", meaningUrRo: "khoobsurat / saaf", urduMeaning: "خوبصورت / صاف", sindhiMeaning: "خوبصورت / صاف", pos: "Na-Adj" },
  { word: "ちょっと", reading: "ちょっと", meaning: "a little / briefly", meaningUrRo: "thora sa / zara", urduMeaning: "تھوڑا / ذرا", sindhiMeaning: "ٿورو / ذرا", pos: "Adverb" },
  { word: "もっと", reading: "もっと", meaning: "more", meaningUrRo: "zyada / aur", urduMeaning: "زیادہ / مزید", sindhiMeaning: "وڌيڪ / اڃا", pos: "Adverb" },
  { word: "ずっと", reading: "ずっと", meaning: "all along / much more", meaningUrRo: "hamesha / lagatar", urduMeaning: "مسلسل / ہمیشہ", sindhiMeaning: "لاڳيتو / هميشه", pos: "Adverb" },
  { word: "きっと", reading: "きっと", meaning: "surely / certainly", meaningUrRo: "yaqeenan", urduMeaning: "یقیناً", sindhiMeaning: "يقيناً / ضرور", pos: "Adverb" },
  { word: "やっと", reading: "やっと", meaning: "finally / at last", meaningUrRo: "aakhirkar", urduMeaning: "آخرکار", sindhiMeaning: "آخرڪار", pos: "Adverb" },
  { word: "ちゃんと", reading: "ちゃんと", meaning: "properly / neatly", meaningUrRo: "theek se", urduMeaning: "ٹھیک طرح سے", sindhiMeaning: "صحيح نموني", pos: "Adverb" },
  { word: "ちょうど", reading: "ちょうど", meaning: "just / exactly", meaningUrRo: "bilkul / theek", urduMeaning: "بالکل / ٹھیک", sindhiMeaning: "بلڪل / صحيح", pos: "Adverb" },
  { word: "たぶん", reading: "たぶん", meaning: "probably / maybe", meaningUrRo: "shayad", urduMeaning: "شاید", sindhiMeaning: "شايد", pos: "Adverb" },
  { word: "ぜひ", reading: "ぜひ", meaning: "by all means / definitely", meaningUrRo: "zaroor", urduMeaning: "ضرور", sindhiMeaning: "ضرور / هر حال ۾", pos: "Adverb" },
  { word: "もちろん", reading: "もちろん", meaning: "of course", meaningUrRo: "beshak / bilkul", urduMeaning: "بے شک / یقیناً", sindhiMeaning: "بلاشڪ / يقيناً", pos: "Adverb" },
  { word: "やっぱり", reading: "やっぱり", meaning: "as expected / after all", meaningUrRo: "aakhir / jaisa socha tha", urduMeaning: "بہر حال / واقعی", sindhiMeaning: "بهرحال / واقعي", pos: "Adverb" },
  { word: "やはり", reading: "やはり", meaning: "as expected / after all", meaningUrRo: "aakhirkar", urduMeaning: "بہر حال", sindhiMeaning: "بهرحال", pos: "Adverb" },
  { word: "実は", reading: "じつは", meaning: "actually / to tell the truth", meaningUrRo: "asal mein", urduMeaning: "دراصل", sindhiMeaning: "دراصل / حقيقت ۾", pos: "Adverb" },
  { word: "本当に", reading: "ほんとうに", meaning: "really / truly", meaningUrRo: "sach mein", urduMeaning: "واقعی / سچ میں", sindhiMeaning: "واقعي / سچ پچ", pos: "Adverb" },
  { word: "もし", reading: "もし", meaning: "if", meaningUrRo: "agar", urduMeaning: "اگر", sindhiMeaning: "جيڪڏهن", pos: "Adverb" },
  { word: "ほう", reading: "ほう", meaning: "side / way / better option", meaningUrRo: "taraf / behtar", urduMeaning: "طرف / بہتر", sindhiMeaning: "طرف / بهتر", pos: "Noun" },
  { word: "連絡", reading: "れんらく", meaning: "contact / message", meaningUrRo: "rabta", urduMeaning: "رابطہ", sindhiMeaning: "رابطو", pos: "Noun" },
  { word: "確認", reading: "かくにん", meaning: "confirmation / check", meaningUrRo: "tasdeeq", urduMeaning: "تصدیق", sindhiMeaning: "تصديق", pos: "Noun" },
  { word: "準備", reading: "じゅんび", meaning: "preparation", meaningUrRo: "tayyari", urduMeaning: "تیاری", sindhiMeaning: "تياري", pos: "Noun" },
  { word: "約束", reading: "やくそく", meaning: "promise / appointment", meaningUrRo: "waada / mulaqat", urduMeaning: "وعدہ / ملاقات", sindhiMeaning: "واعدو / ملاقات", pos: "Noun" },
  { word: "説明", reading: "せつめい", meaning: "explanation", meaningUrRo: "wazahat", urduMeaning: "وضاحت", sindhiMeaning: "وضاحت", pos: "Noun" },
  { word: "質問", reading: "しつもん", meaning: "question", meaningUrRo: "sawal", urduMeaning: "سوال", sindhiMeaning: "سوال", pos: "Noun" },
  { word: "案内", reading: "あんない", meaning: "guidance / information", meaningUrRo: "rahnumai", urduMeaning: "رہنمائی", sindhiMeaning: "رهنمائي", pos: "Noun" },
  { word: "大丈夫", reading: "だいじょうぶ", meaning: "all right / okay", meaningUrRo: "theek hai", urduMeaning: "ٹھیک ہے", sindhiMeaning: "ٺيڪ آهي", pos: "Na-Adj" },
  { word: "すみません", reading: "すみません", meaning: "excuse me / sorry", meaningUrRo: "maaf kijiye", urduMeaning: "معاف کیجیے", sindhiMeaning: "معاف ڪجو", pos: "Expression" },
  { word: "ごめんなさい", reading: "ごめんなさい", meaning: "I am sorry", meaningUrRo: "maaf kijiye", urduMeaning: "مجھے معاف کریں", sindhiMeaning: "مون کي معاف ڪريو", pos: "Expression" },
  { word: "お願いします", reading: "おねがいします", meaning: "please", meaningUrRo: "barah-e-karam", urduMeaning: "براہ کرم", sindhiMeaning: "مهرباني ڪري", pos: "Expression" },
  { word: "てください", reading: "てください", meaning: "please do", meaningUrRo: "barah-e-karam karein", urduMeaning: "براہ کرم کریں", sindhiMeaning: "مهرباني ڪري ڪريو", pos: "Grammar" },
  { word: "ていただけませんか", reading: "ていただけませんか", meaning: "could you please", meaningUrRo: "kya aap kar sakte hain", urduMeaning: "کیا آپ براہ کرم کر سکتے ہیں", sindhiMeaning: "ڇا اوهان مهرباني ڪري سگهو ٿا", pos: "Grammar" },
  { word: "でしょう", reading: "でしょう", meaning: "probably / isn't it", meaningUrRo: "shayad / hoga", urduMeaning: "شاید / ہوگا", sindhiMeaning: "شايد / هوندو", pos: "Auxiliary" },
  { word: "かもしれません", reading: "かもしれません", meaning: "might / may", meaningUrRo: "ho sakta hai", urduMeaning: "ہو سکتا ہے", sindhiMeaning: "ٿي سگهي ٿو", pos: "Grammar" },
  { word: "なければなりません", reading: "なければなりません", meaning: "must / have to", meaningUrRo: "lazmi karna hai", urduMeaning: "ضرور کرنا ہے", sindhiMeaning: "ضرور ڪرڻو آهي", pos: "Grammar" },
  { word: "てもいいです", reading: "てもいいです", meaning: "may / it is okay to", meaningUrRo: "kar sakte hain", urduMeaning: "کر سکتے ہیں", sindhiMeaning: "ڪري سگهو ٿا", pos: "Grammar" },
  { word: "てはいけません", reading: "てはいけません", meaning: "must not", meaningUrRo: "nahin karna chahiye", urduMeaning: "نہیں کرنا چاہیے", sindhiMeaning: "نه ڪرڻ گهرجي", pos: "Grammar" },
  { word: "ください", reading: "ください", meaning: "please (give / do)", meaningUrRo: "barah-e-karam", urduMeaning: "براہ کرم", sindhiMeaning: "مهرباني ڪري", pos: "Auxiliary" },
  { word: "ますか", reading: "ますか", meaning: "do / will (question)", meaningUrRo: "kya ... hain?", urduMeaning: "کیا ... ہیں؟", sindhiMeaning: "ڇا ... آهيو؟", pos: "Auxiliary" },
  { word: "ませんか", reading: "ませんか", meaning: "won't you / why not", meaningUrRo: "kya aap ... karenge?", urduMeaning: "کیا آپ ... کریں گے؟", sindhiMeaning: "ڇا اوهان ... ڪندا؟", pos: "Auxiliary" },
  { word: "ましょう", reading: "ましょう", meaning: "let's", meaningUrRo: "aayein ... karein", urduMeaning: "آئیں ... کریں", sindhiMeaning: "اچو ته ... ڪيون", pos: "Auxiliary" },
  { word: "ましょうか", reading: "ましょうか", meaning: "shall we / shall I", meaningUrRo: "kya hum ... karein?", urduMeaning: "کیا ہم ... کریں؟", sindhiMeaning: "ڇا اسان ... ڪيون؟", pos: "Auxiliary" },
  { word: "のです", reading: "のです", meaning: "it is that (explanation)", meaningUrRo: "darasal yeh hai", urduMeaning: "دراصل یہ ہے", sindhiMeaning: "دراصل ائين آهي", pos: "Grammar" },
  { word: "んです", reading: "んです", meaning: "it is that (explanation)", meaningUrRo: "baat yeh hai", urduMeaning: "بات یہ ہے", sindhiMeaning: "ڳالهه اها آهي", pos: "Grammar" },
  { word: "のですか", reading: "のですか", meaning: "is it that ...?", meaningUrRo: "kya baat yeh hai?", urduMeaning: "کیا یہ بات ہے؟", sindhiMeaning: "ڇا ڳالهه اها آهي؟", pos: "Grammar" },
  { word: "んですか", reading: "んですか", meaning: "is it that ...?", meaningUrRo: "kya aisa hai?", urduMeaning: "کیا ایسا ہے؟", sindhiMeaning: "ڇا ائين آهي؟", pos: "Grammar" },
  { word: "お知らせ", reading: "おしらせ", meaning: "notice / notification", meaningUrRo: "ittila / notice", urduMeaning: "اطلاع / نوٹس", sindhiMeaning: "اطلاع / نوٽيس", pos: "Noun" },
  { word: "引っ越し", reading: "ひっこし", meaning: "moving (house / office)", meaningUrRo: "ghar tabdeel karna / muntaqili", urduMeaning: "گھر تبدیل کرنا / منتقلی", sindhiMeaning: "لڏپلاڻ / گهر تبديل ڪرڻ", pos: "Noun" },
  { word: "申し込み", reading: "もうしこみ", meaning: "application / registration", meaningUrRo: "darkhwast / registration", urduMeaning: "درخواست / رجسٹریشن", sindhiMeaning: "درخواست / رجسٽريشن", pos: "Noun" },
  { word: "受け付け", reading: "うけつけ", meaning: "reception / acceptance", meaningUrRo: "reception / istaqbalia", urduMeaning: "استقبالیہ / وصولی", sindhiMeaning: "استقباليه / وصولي", pos: "Noun" },
  { word: "振り込み", reading: "ふりこみ", meaning: "bank transfer / remittance", meaningUrRo: "bank transfer", urduMeaning: "بینک ٹرانسفر", sindhiMeaning: "بئنڪ ٽرانسفر", pos: "Noun" },
  { word: "問い合わせ", reading: "といあわせ", meaning: "inquiry / contact", meaningUrRo: "maloomat / rabta", urduMeaning: "استفسار / رابطہ", sindhiMeaning: "معلومات / رابطو", pos: "Noun" },
  { word: "打ち合わせ", reading: "うちあわせ", meaning: "meeting / arrangement", meaningUrRo: "meeting / mashwara", urduMeaning: "میٹنگ / مشاورت", sindhiMeaning: "ميٽنگ / مشورو", pos: "Noun" },
  { word: "片付け", reading: "かたづけ", meaning: "tidying up / cleaning", meaningUrRo: "safai / sametna", urduMeaning: "صفائی / سمیٹنا", sindhiMeaning: "صفائي / سهيڙڻ", pos: "Noun" },
  { word: "持ち物", reading: "もちもの", meaning: "belongings / items to bring", meaningUrRo: "saath laane ka saman", urduMeaning: "ساتھ لانے کا سامان", sindhiMeaning: "کڻي اچڻ جون شيون", pos: "Noun" },
  { word: "手続き", reading: "てつづき", meaning: "procedure / formalities", meaningUrRo: "karwai / tareeqa", urduMeaning: "طریقہ کار / کارروائی", sindhiMeaning: "طريقيڪار / ڪارروائي", pos: "Noun" },
  { word: "お休み", reading: "おやすみ", meaning: "holiday / day off / closed", meaningUrRo: "chhutti / band", urduMeaning: "چھٹی / بند", sindhiMeaning: "موڪل / بند", pos: "Noun" },
  { word: "とくに", reading: "とくに", meaning: "especially / in particular", meaningUrRo: "khaas taur par", urduMeaning: "خاص طور پر", sindhiMeaning: "خاص طور تي", pos: "Adverb" },
  { word: "よろしく", reading: "よろしく", meaning: "best regards / please", meaningUrRo: "meharbani / salam", urduMeaning: "براہ کرم / نیک تمنائیں", sindhiMeaning: "مهرباني / نيڪ تمنائون", pos: "Expression" },
  { word: "ふつう", reading: "ふつう", meaning: "usually / ordinary / normal", meaningUrRo: "aam taur par", urduMeaning: "عام طور پر / معمولی", sindhiMeaning: "عام طور تي / معمولي", pos: "Noun/Adverb" },
  { word: "だいたい", reading: "だいたい", meaning: "mostly / approximately", meaningUrRo: "taqreeban / zyada tar", urduMeaning: "تقریباً / زیادہ تر", sindhiMeaning: "تقريباً / گهڻو ڪري", pos: "Adverb" },
  { word: "できるだけ", reading: "できるだけ", meaning: "as much as possible", meaningUrRo: "jitna mumkin ho", urduMeaning: "جتنا ممکن ہو", sindhiMeaning: "جيترو ممڪن هجي", pos: "Adverb" },
  { word: "なるべく", reading: "なるべく", meaning: "as much as possible / preferably", meaningUrRo: "jahan tak mumkin ho", urduMeaning: "جہاں تک ممکن ہو", sindhiMeaning: "جيتري قدر ممڪن هجي", pos: "Adverb" },
  { word: "かならず", reading: "かならず", meaning: "always / without fail", meaningUrRo: "zaroor / hamesha", urduMeaning: "ضرور / لازمی", sindhiMeaning: "ضرور / لازمي", pos: "Adverb" },
  { word: "それぞれ", reading: "それぞれ", meaning: "each / respectively", meaningUrRo: "har aik / alag alag", urduMeaning: "ہر ایک / الگ الگ", sindhiMeaning: "هر هڪ / الڳ الڳ", pos: "Noun/Adverb" },
  { word: "お前", reading: "おまえ", meaning: "you (informal / blunt)", meaningUrRo: "tum / tu", urduMeaning: "تم / تو", sindhiMeaning: "تون", pos: "Pronoun" },
  { word: "一体", reading: "いったい", meaning: "what on earth / on earth", meaningUrRo: "aakhir / bala", urduMeaning: "آخرکار / بھلا", sindhiMeaning: "آخرڪار / ڀلا", pos: "Adverb" },
  { word: "死ぬ", reading: "しぬ", meaning: "to die", meaningUrRo: "marna", urduMeaning: "مرنا", sindhiMeaning: "مرڻ", pos: "Verb" },
  { word: "殺す", reading: "ころす", meaning: "to kill", meaningUrRo: "qatal karna / maarna", urduMeaning: "قتل کرنا / مارنا", sindhiMeaning: "مارڻ / قتل ڪرڻ", pos: "Verb" },
  { word: "戦う", reading: "たたかう", meaning: "to fight / battle", meaningUrRo: "larna", urduMeaning: "لڑنا", sindhiMeaning: "وڙهڻ", pos: "Verb" },
  { word: "守る", reading: "まもる", meaning: "to protect / obey", meaningUrRo: "hifazat karna", urduMeaning: "حفاظت کرنا", sindhiMeaning: "حفاظت ڪرڻ", pos: "Verb" },
  { word: "信じる", reading: "しんじる", meaning: "to believe / trust", meaningUrRo: "yaqeen karna", urduMeaning: "یقین کرنا", sindhiMeaning: "يقين ڪرڻ", pos: "Verb" },
  { word: "諦める", reading: "あきらめる", meaning: "to give up", meaningUrRo: "haar maanna / chhor dena", urduMeaning: "ہار ماننا / چھوڑ دینا", sindhiMeaning: "هار مڃڻ / ڇڏڻ", pos: "Verb" },
  { word: "頼む", reading: "たのむ", meaning: "to ask / request", meaningUrRo: "guzarish karna / maangna", urduMeaning: "درخواست کرنا", sindhiMeaning: "عرض ڪرڻ / گهرڻ", pos: "Verb" },
  { word: "許す", reading: "ゆるす", meaning: "to forgive / allow", meaningUrRo: "maaf karna / ijazat dena", urduMeaning: "معاف کرنا / اجازت دینا", sindhiMeaning: "معاف ڪرڻ / اجازت ڏيڻ", pos: "Verb" },
  { word: "逃げる", reading: "にげる", meaning: "to run away / escape", meaningUrRo: "bhaag jana", urduMeaning: "بھاگ جانا", sindhiMeaning: "ڀڄي وڃڻ", pos: "Verb" },
  { word: "助ける", reading: "たすける", meaning: "to help / save / rescue", meaningUrRo: "madad karna / bachana", urduMeaning: "مدد کرنا / بچانا", sindhiMeaning: "مدد ڪرڻ / بچائڻ", pos: "Verb" },
  { word: "負ける", reading: "まける", meaning: "to lose / be defeated", meaningUrRo: "haarna", urduMeaning: "ہارنا", sindhiMeaning: "هارائڻ", pos: "Verb" },
  { word: "勝つ", reading: "かつ", meaning: "to win", meaningUrRo: "jeetna", urduMeaning: "جیتنا", sindhiMeaning: "کٽڻ", pos: "Verb" },
  { word: "嘘", reading: "うそ", meaning: "lie / falsehood", meaningUrRo: "jhoot", urduMeaning: "جھوٹ", sindhiMeaning: "ڪوڙ", pos: "Noun" },
  { word: "本当", reading: "ほんとう", meaning: "truth / real", meaningUrRo: "sach / haqeeqat", urduMeaning: "سچ / حقیقت", sindhiMeaning: "سچ / حقيقت", pos: "Noun" },
  { word: "俺", reading: "おれ", meaning: "I / me (casual masculine)", meaningUrRo: "main", urduMeaning: "میں", sindhiMeaning: "مان", pos: "Pronoun" },
  { word: "僕", reading: "ぼく", meaning: "I / me (masculine)", meaningUrRo: "main", urduMeaning: "میں", sindhiMeaning: "مان", pos: "Pronoun" },
  { word: "君", reading: "きみ", meaning: "you (familiar)", meaningUrRo: "tum / aap", urduMeaning: "تم / آپ", sindhiMeaning: "تون / اوهان", pos: "Pronoun" },
  { word: "あなた", reading: "あなた", meaning: "you", meaningUrRo: "aap / tum", urduMeaning: "آپ / تم", sindhiMeaning: "توهان / اوهان", pos: "Pronoun" },
  { word: "彼", reading: "かれ", meaning: "he / boyfriend", meaningUrRo: "woh (larka)", urduMeaning: "وہ (مرد)", sindhiMeaning: "هو", pos: "Pronoun" },
  { word: "彼女", reading: "かのじょ", meaning: "she / girlfriend", meaningUrRo: "woh (larki)", urduMeaning: "وہ (عورت)", sindhiMeaning: "هوءَ", pos: "Pronoun" },
  { word: "誰", reading: "だれ", meaning: "who", meaningUrRo: "kaun", urduMeaning: "کون", sindhiMeaning: "ڪير", pos: "Pronoun" },
  { word: "どこ", reading: "どこ", meaning: "where", meaningUrRo: "kahan", urduMeaning: "کہاں", sindhiMeaning: "ڪٿي", pos: "Pronoun" },
  { word: "いつ", reading: "いつ", meaning: "when", meaningUrRo: "kab", urduMeaning: "کب", sindhiMeaning: "ڪڏهن", pos: "Pronoun" },
  { word: "なぜ", reading: "なぜ", meaning: "why", meaningUrRo: "kyun", urduMeaning: "کیوں", sindhiMeaning: "ڇو", pos: "Adverb" },
  { word: "どうして", reading: "どうして", meaning: "why / how", meaningUrRo: "kyun / kaise", urduMeaning: "کیوں / کیسے", sindhiMeaning: "ڇو / ڪيئن", pos: "Adverb" },
  { word: "すごい", reading: "すごい", meaning: "amazing / incredible", meaningUrRo: "zabardast / kamaal", urduMeaning: "زبردست / کمال", sindhiMeaning: "زبردست / ڪمال", pos: "I-Adj" },
  { word: "やばい", reading: "やばい", meaning: "dangerous / crazy / awesome", meaningUrRo: "khatarnak / kamaal", urduMeaning: "خطرناک / کمال", sindhiMeaning: "خطرناڪ / ڪمال", pos: "I-Adj" },
  { word: "うるさい", reading: "うるさい", meaning: "noisy / annoying / shut up", meaningUrRo: "shor / khamosh", urduMeaning: "شور / پریشان کن", sindhiMeaning: "گوڙ / تنگ ڪندڙ", pos: "I-Adj" },
  { word: "なるほど", reading: "なるほど", meaning: "I see / indeed", meaningUrRo: "acha / samajh gaya", urduMeaning: "سمجھ گیا / واقعی", sindhiMeaning: "سمجهي ويس / واقعي", pos: "Expression" },
  { word: "さすが", reading: "さすが", meaning: "as expected of / impressive", meaningUrRo: "wah / jaisi umeed thi", urduMeaning: "حسبِ توقع / واہ", sindhiMeaning: "اميد مطابق / واهه", pos: "Adverb" },
  { word: "とにかく", reading: "とにかく", meaning: "anyway / anyhow", meaningUrRo: "behrahal / khair", urduMeaning: "بہر حال", sindhiMeaning: "بهرحال / خير", pos: "Adverb" },
  { word: "まさか", reading: "まさか", meaning: "no way / impossible", meaningUrRo: "namumkin / aisa kaise", urduMeaning: "ناممکن / بھلا ایسا کیسے", sindhiMeaning: "ناممڪن / ائين ڪيئن", pos: "Adverb" },
  { word: "もしかして", reading: "もしかして", meaning: "perhaps / could it be", meaningUrRo: "shayad / kahin aisa to nahi", urduMeaning: "شاید / کہیں ایسا تو نہیں", sindhiMeaning: "شايد / متان", pos: "Adverb" },
  { word: "全然", reading: "ぜんぜん", meaning: "not at all / completely", meaningUrRo: "bilkul nahi", urduMeaning: "بالکل نہیں", sindhiMeaning: "بلڪل نه", pos: "Adverb" },
  { word: "絶対", reading: "ぜったい", meaning: "absolutely / definitely", meaningUrRo: "bilkul / zaroor", urduMeaning: "بالکل / ضرور", sindhiMeaning: "بلڪل / ضرور", pos: "Adverb" },
  { word: "当然", reading: "とうぜん", meaning: "naturally / of course", meaningUrRo: "zahiri baat hai / beshak", urduMeaning: "قدرتی / یقینی", sindhiMeaning: "قدرتي / يقيني", pos: "Na-Adj" },
  { word: "特別", reading: "とくべつ", meaning: "special", meaningUrRo: "khaas", urduMeaning: "خاص", sindhiMeaning: "خاص", pos: "Na-Adj" },
  { word: "普通", reading: "ふつう", meaning: "normal / ordinary / usually", meaningUrRo: "aam / mamooli", urduMeaning: "عام / معمولی", sindhiMeaning: "عام / معمولي", pos: "Noun/Na-Adj" },
  { word: "無理", reading: "むり", meaning: "impossible / unreasonable", meaningUrRo: "namumkin", urduMeaning: "ناممکن", sindhiMeaning: "ناممڪن", pos: "Na-Adj" },
  { word: "駄目", reading: "だめ", meaning: "no good / must not", meaningUrRo: "mana hai / theek nahi", urduMeaning: "ممنوع / ٹھیک نہیں", sindhiMeaning: "منع آهي / ٺيڪ ناهي", pos: "Na-Adj" },
  { word: "だめ", reading: "だめ", meaning: "no good / must not", meaningUrRo: "mana hai / theek nahi", urduMeaning: "ممنوع / ٹھیک نہیں", sindhiMeaning: "منع آهي / ٺيڪ ناهي", pos: "Na-Adj" },
  { word: "なんだ", reading: "なんだ", meaning: "what is it? / it is that", meaningUrRo: "kya hai / baat yeh hai", urduMeaning: "کیا ہے / دراصل", sindhiMeaning: "ڇا آهي / دراصل", pos: "Expression" },
  { word: "じゃないか", reading: "じゃないか", meaning: "isn't it? / right?", meaningUrRo: "hai na?", urduMeaning: "ہے نا؟", sindhiMeaning: "آهي نه؟", pos: "Grammar" },
  { word: "じゃない", reading: "じゃない", meaning: "is not / isn't it", meaningUrRo: "nahin hai", urduMeaning: "نہیں ہے", sindhiMeaning: "نه آهي", pos: "Grammar" },
  { word: "だろう", reading: "だろう", meaning: "probably / right?", meaningUrRo: "shayad / hoga", urduMeaning: "شاید / ہوگا", sindhiMeaning: "شايد / هوندو", pos: "Auxiliary" },
  { word: "だった", reading: "だった", meaning: "was / were (plain)", meaningUrRo: "tha / thi / the", urduMeaning: "تھا / تھی / تھے", sindhiMeaning: "هو / هئي / هئا", pos: "Copula" },
  { word: "って", reading: "って", meaning: "quoting / topic marker (casual)", meaningUrRo: "ke / ke baare mein", urduMeaning: "کہ / کے بارے میں", sindhiMeaning: "ته / جي باري ۾", pos: "Particle" },
];

const GRAMMAR_BY_WORD = new Map<string, GrammarLexEntry>(
  GRAMMAR_AND_COMMON_WORDS.map((g) => [g.word, g])
);

const PUNCTUATION_RE = /^[\s\u3000-\u3004\u3006-\u303F「」『』（）()【】［］\[\]、。！？・：；,.!?;:"'~〜※+\-＝=/\\￥$%#@&*\uFF01-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF65\u2000-\u206F]+$/;
const KANJI_CHAR_RE = /[\u4e00-\u9faf\u3400-\u4dbf\u3005]/;
const HIRAGANA_CHAR_RE = /[\u3040-\u309F]/;
const KATAKANA_CHAR_RE = /[\u30A0-\u30FFー]/;

interface AnnotatedUnit {
  plainChar: string;
  rawText: string;
  readingChar: string;
}

const RUBY_SEGMENT_RE =
  /((?:[0-9\uFF10-\uFF19]*[\u4e00-\u9faf\u3400-\u4dbf々]+[\u3040-\u309F]{0,3})|[0-9\uFF10-\uFF19]+[\u3040-\u309F]{1,3}|[\u30A0-\u30FFーA-Za-z0-9]+)\[([^\]]+)\]/g;

function parseAnnotatedUnits(jpWithBrackets: string): AnnotatedUnit[] {
  const units: AnnotatedUnit[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  RUBY_SEGMENT_RE.lastIndex = 0;

  while ((match = RUBY_SEGMENT_RE.exec(jpWithBrackets)) !== null) {
    if (match.index > lastIndex) {
      const plainSeg = jpWithBrackets.slice(lastIndex, match.index);
      for (const ch of plainSeg) {
        units.push({
          plainChar: ch,
          rawText: ch,
          readingChar: ch,
        });
      }
    }
    const base = match[1];
    const reading = match[2];
    const baseChars = Array.from(base);
    const trailMatch = base.match(
      /^([\u4e00-\u9faf\u3400-\u4dbf々]+)([\u3040-\u309F]{1,3})$/
    );

    if (trailMatch && !reading.endsWith(trailMatch[2])) {
      // Author put bracket reading only for leading Kanji (e.g. "言い[い]" or "感じ[かん]")
      const kanjiLen = Array.from(trailMatch[1]).length;
      for (let idx = 0; idx < baseChars.length; idx += 1) {
        if (idx < kanjiLen) {
          units.push({
            plainChar: baseChars[idx],
            rawText: idx === 0 ? `${base}[${reading}]` : "",
            readingChar: idx === 0 ? reading : "",
          });
        } else {
          units.push({
            plainChar: baseChars[idx],
            rawText: "",
            readingChar: baseChars[idx],
          });
        }
      }
    } else {
      for (let idx = 0; idx < baseChars.length; idx += 1) {
        units.push({
          plainChar: baseChars[idx],
          rawText: idx === 0 ? `${base}[${reading}]` : "",
          readingChar: idx === 0 ? reading : "",
        });
      }
    }
    lastIndex = RUBY_SEGMENT_RE.lastIndex;
  }

  if (lastIndex < jpWithBrackets.length) {
    const tail = jpWithBrackets.slice(lastIndex);
    for (const ch of tail) {
      units.push({
        plainChar: ch,
        rawText: ch,
        readingChar: ch,
      });
    }
  }

  return units;
}

interface StemEntry {
  word: string;
  stem: string;
  ending: string;
  entry: PassageDictEntry;
}

let cachedKnownMap: Map<string, { entry: PassageDictEntry; pos?: string }> | null =
  null;
let cachedStemMap: Map<string, StemEntry[]> | null = null;

function buildGlobalDictionaries() {
  if (cachedKnownMap && cachedStemMap) {
    return { knownMap: cachedKnownMap, stemMap: cachedStemMap };
  }

  const knownMap = new Map<string, { entry: PassageDictEntry; pos?: string }>();
  const stemMap = new Map<string, StemEntry[]>();

  const register = (entry: PassageDictEntry, pos?: string) => {
    if (!entry.word) return;
    if (!knownMap.has(entry.word)) {
      knownMap.set(entry.word, { entry, pos });
    }
    // Index Kanji verbs/adjectives (including compound Kanji+kana+Kanji+okurigana) by leading Kanji stem
    const m = entry.word.match(
      /^([\u4e00-\u9faf\u3400-\u4dbf]+)([\u3040-\u309F\u4e00-\u9faf\u3400-\u4dbf]*[\u3040-\u309F]+)$/
    );
    if (m) {
      const stem = m[1];
      const ending = m[2];
      const list = stemMap.get(stem) || [];
      if (!list.some((x) => x.word === entry.word)) {
        list.push({ word: entry.word, stem, ending, entry });
        stemMap.set(stem, list);
      }
    }
  };

  for (const [word, core] of Object.entries(DOKKAI_CORE_WORD_INFO)) {
    const built = lookupBuiltInWord(word);
    if (built) {
      register(built, "Core 2000");
    } else {
      register(
        {
          word,
          reading: core.reading || word,
          romaji: kanaToRomaji(core.reading || word),
          meaning: core.meaning,
          urduMeaning: core.urduMeaning || undefined,
          sindhiMeaning: core.sindhiMeaning || undefined,
          coreId: core.coreId,
          scriptType: detectScriptType(word),
          kanjiDetails: extractKanjiDetails(word),
        },
        "Core 2000"
      );
    }
  }

  for (const lex of DOKKAI_PASSAGE_LEXICON) {
    const extra = DOKKAI_EXTRA_WORD_MEANINGS[lex.w];
    const core = DOKKAI_CORE_WORD_INFO[lex.w];
    const sdFallback = DOKKAI_SINDHI_MEANINGS[lex.w];
    const existing = knownMap.get(lex.w);
    if (!existing) {
      register(
        {
          word: lex.w,
          reading: lex.r,
          romaji: kanaToRomaji(lex.r),
          meaning: lex.en,
          meaningUrRo: lex.urRo || extra?.urRo,
          urduMeaning: lex.ur || core?.urduMeaning || extra?.ur,
          sindhiMeaning: core?.sindhiMeaning || extra?.sd || sdFallback,
          coreId: core?.coreId,
          scriptType: detectScriptType(lex.w),
          kanjiDetails: extractKanjiDetails(lex.w),
        },
        lex.pos || "Passage Vocab"
      );
    } else {
      if (!existing.entry.meaning) existing.entry.meaning = lex.en;
      if (!existing.entry.urduMeaning) existing.entry.urduMeaning = lex.ur || extra?.ur;
      if (!existing.entry.sindhiMeaning) existing.entry.sindhiMeaning = extra?.sd || sdFallback;
      if (!existing.entry.meaningUrRo) existing.entry.meaningUrRo = lex.urRo || extra?.urRo;
    }
  }

  for (const [word, extra] of Object.entries(DOKKAI_EXTRA_WORD_MEANINGS)) {
    const existing = knownMap.get(word);
    if (existing) {
      if (!existing.entry.urduMeaning) existing.entry.urduMeaning = extra.ur;
      if (!existing.entry.sindhiMeaning) existing.entry.sindhiMeaning = extra.sd;
      if (!existing.entry.meaningUrRo && extra.urRo) {
        existing.entry.meaningUrRo = extra.urRo;
      }
    } else {
      const built = lookupBuiltInWord(word);
      if (built) {
        register(built, "Passage Vocab");
      } else if (
        extra.urRo &&
        !word.startsWith("〜") &&
        !word.endsWith("の") &&
        !word.includes("〜")
      ) {
        register(
          {
            word,
            reading: word,
            romaji: kanaToRomaji(word),
            meaning: extra.urRo,
            meaningUrRo: extra.urRo,
            urduMeaning: extra.ur,
            sindhiMeaning: extra.sd,
            scriptType: detectScriptType(word),
            kanjiDetails: extractKanjiDetails(word),
          },
          "Passage Vocab"
        );
      }
    }
  }

  for (const g of GRAMMAR_AND_COMMON_WORDS) {
    const existing = knownMap.get(g.word);
    if (!existing) {
      register(
        {
          word: g.word,
          reading: g.reading,
          romaji: kanaToRomaji(g.reading),
          meaning: g.meaning,
          meaningUrRo: g.meaningUrRo,
          urduMeaning: g.urduMeaning,
          sindhiMeaning: g.sindhiMeaning,
          scriptType: detectScriptType(g.word),
          kanjiDetails: extractKanjiDetails(g.word),
        },
        g.pos
      );
    } else {
      if (!existing.entry.urduMeaning && g.urduMeaning) existing.entry.urduMeaning = g.urduMeaning;
      if (!existing.entry.sindhiMeaning && g.sindhiMeaning) existing.entry.sindhiMeaning = g.sindhiMeaning;
      if (!existing.entry.meaningUrRo && g.meaningUrRo) existing.entry.meaningUrRo = g.meaningUrRo;
    }
  }

  cachedKnownMap = knownMap;
  cachedStemMap = stemMap;
  return { knownMap, stemMap };
}

const KANJI_DIGITS: Record<string, number> = {
  〇: 0, 零: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9,
};
const KANJI_UNITS: Record<string, number> = {
  十: 10, 百: 100, 千: 1000, 万: 10000,
};

function parseKanjiNumeral(raw: string): number | null {
  if (!raw || !/^[一二三四五六七八九十百千万〇零]+$/.test(raw)) return null;
  let total = 0;
  let section = 0;
  let current = 0;
  for (const ch of raw) {
    if (ch in KANJI_DIGITS) {
      current = KANJI_DIGITS[ch];
    } else if (ch in KANJI_UNITS) {
      const unit = KANJI_UNITS[ch];
      if (unit === 10000) {
        section = (section + (current || 1)) * 10000;
        total += section;
        section = 0;
        current = 0;
      } else {
        section += (current || 1) * unit;
        current = 0;
      }
    }
  }
  return total + section + current;
}

const MONTH_NAMES = [
  "", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function resolveNumericCounterWord(
  surface: string,
  reading: string
): PassageDictEntry | null {
  if (!surface) return null;

  const yearClassMatch = surface.match(/^([一二三四五六])年([一二三四五六七八九十]+)組$/);
  if (yearClassMatch) {
    const yr = parseKanjiNumeral(yearClassMatch[1]);
    const cls = parseKanjiNumeral(yearClassMatch[2]);
    if (yr !== null && cls !== null) {
      const en = `Year ${yr}, Class ${cls}`;
      return {
        word: surface,
        reading: reading || surface,
        romaji: kanaToRomaji(reading || surface),
        meaning: en,
        meaningUrRo: `Saal ${yr}, Class ${cls}`,
        urduMeaning: `سال ${yr}، کلاس ${cls}`,
        sindhiMeaning: `سال ${yr}، ڪلاس ${cls}`,
        scriptType: "Kanji",
        kanjiDetails: extractKanjiDetails(surface),
      };
    }
  }

  if (/^(?:何百|数百)年$/.test(surface)) {
    return {
      word: surface,
      reading: reading || surface,
      romaji: kanaToRomaji(reading || surface),
      meaning: "hundreds of years",
      meaningUrRo: "saikron saal",
      urduMeaning: "سیکڑوں سال",
      sindhiMeaning: "سوين سال",
      scriptType: "Kanji",
      kanjiDetails: extractKanjiDetails(surface),
    };
  }

  let rest = surface;
  let prefixEn = "";
  let prefixUr = "";
  let prefixSd = "";
  if (rest.startsWith("標高")) {
    prefixEn = "elevation ";
    prefixUr = "بلندی ";
    prefixSd = "اوچائي ";
    rest = rest.slice(2);
  } else if (rest.startsWith("午前")) {
    prefixEn = "AM ";
    prefixUr = "صبح ";
    prefixSd = "صبح جو ";
    rest = rest.slice(2);
  } else if (rest.startsWith("午後")) {
    prefixEn = "PM ";
    prefixUr = "دوپہر/شام ";
    prefixSd = "منجهند/شام جو ";
    rest = rest.slice(2);
  } else if (rest.startsWith("朝")) {
    prefixEn = "morning ";
    prefixUr = "صبح ";
    prefixSd = "صبح ";
    rest = rest.slice(1);
  } else if (rest.startsWith("夜")) {
    prefixEn = "night ";
    prefixUr = "رات ";
    prefixSd = "رات ";
    rest = rest.slice(1);
  }

  const m = rest.match(
    /^([一二三四五六七八九十百千万〇零]+)(時間後|時間|週間後|週間|分間|分後|年後|時半|時|分|日|か月|ヶ月|月|年|歳|円|枚|個|本|冊|回|度|段|両|組|皿|階|つ)?$/
  );
  if (!m) return null;
  const val = parseKanjiNumeral(m[1]);
  if (val === null) return null;
  const counter = m[2] || "";

  let en = "";
  let ur = "";
  let sd = "";
  if (!counter) {
    if (!prefixEn && val === 0 && !/^[〇零]$/.test(m[1])) return null;
    en = `${prefixEn}${val.toLocaleString()}`;
    ur = `${prefixUr}${val.toLocaleString()}`;
    sd = `${prefixSd}${val.toLocaleString()}`;
  } else if (counter === "つ") {
    en = `${val} item${val === 1 ? "" : "s"} / thing${val === 1 ? "" : "s"}`;
    ur = `${val} عدد`;
    sd = `${val} عدد`;
  } else if (counter === "時") {
    en = `${prefixEn}${val} o'clock`.trim();
    ur = `${prefixUr}${val} بجے`.trim();
    sd = `${prefixSd}${val} وڳي`.trim();
  } else if (counter === "時半") {
    en = `${prefixEn}${val}:30 (half past ${val})`.trim();
    ur = `${prefixUr}ساڑھے ${val} بجے`.trim();
    sd = `${prefixSd}ساڍا ${val} وڳي`.trim();
  } else if (counter === "分" || counter === "分間") {
    en = `${val} minute${val === 1 ? "" : "s"}`;
    ur = `${val} منٹ`;
    sd = `${val} منٽ`;
  } else if (counter === "分後") {
    en = `${val} minute${val === 1 ? "" : "s"} later`;
    ur = `${val} منٹ بعد`;
    sd = `${val} منٽ پوءِ`;
  } else if (counter === "時間") {
    en = `${val} hour${val === 1 ? "" : "s"}`;
    ur = `${val} گھنٹے`;
    sd = `${val} ڪلاڪ`;
  } else if (counter === "時間後") {
    en = `${val} hour${val === 1 ? "" : "s"} later`;
    ur = `${val} گھنٹے بعد`;
    sd = `${val} ڪلاڪ پوءِ`;
  } else if (counter === "週間") {
    en = `${val} week${val === 1 ? "" : "s"}`;
    ur = `${val} ہفتہ`;
    sd = `${val} هفتو`;
  } else if (counter === "週間後") {
    en = `${val} week${val === 1 ? "" : "s"} later`;
    ur = `${val} ہفتے بعد`;
    sd = `${val} هفتي پوءِ`;
  } else if (counter === "日") {
    en = `${val} day${val === 1 ? "" : "s"}`;
    ur = `${val} دن`;
    sd = `${val} ڏينهن`;
  } else if (counter === "月" && val >= 1 && val <= 12) {
    en = MONTH_NAMES[val];
    ur = `${val} مہینہ (${MONTH_NAMES[val]})`;
    sd = `${val} مهينو (${MONTH_NAMES[val]})`;
  } else if (counter === "か月" || counter === "ヶ月" || counter === "月") {
    en = `${val} month${val === 1 ? "" : "s"}`;
    ur = `${val} مہینے`;
    sd = `${val} مهينا`;
  } else if (counter === "年") {
    en = val >= 1900 ? `the year ${val}` : `${val} year${val === 1 ? "" : "s"}`;
    ur = val >= 1900 ? `سال ${val}` : `${val} سال`;
    sd = val >= 1900 ? `سال ${val}` : `${val} سال`;
  } else if (counter === "年後") {
    en = `${val} year${val === 1 ? "" : "s"} later`;
    ur = `${val} سال بعد`;
    sd = `${val} سال پوءِ`;
  } else if (counter === "歳") {
    en = `${val} years old`;
    ur = `${val} سال عمر`;
    sd = `${val} سال عمر`;
  } else if (counter === "円") {
    en = `${val} yen`;
    ur = `${val} ین`;
    sd = `${val} ين`;
  } else if (counter === "個") {
    en = `${val} piece${val === 1 ? "" : "s"}`;
    ur = `${val} عدد`;
    sd = `${val} عدد`;
  } else if (counter === "枚") {
    en = `${val} flat sheet${val === 1 ? "" : "s"} / item${val === 1 ? "" : "s"}`;
    ur = `${val} عدد (کاغذ/تصویر)`;
    sd = `${val} عدد (ڪاغذ/تصوير)`;
  } else if (counter === "本") {
    en = `${val} long item${val === 1 ? "" : "s"}`;
    ur = `${val} عدد`;
    sd = `${val} عدد (ڊگهي شيءِ)`;
  } else if (counter === "冊") {
    en = `${val} book${val === 1 ? "" : "s"}`;
    ur = `${val} کتابیں`;
    sd = `${val} ڪتاب`;
  } else if (counter === "回") {
    en = `${val} time${val === 1 ? "" : "s"}`;
    ur = `${val} مرتبہ`;
    sd = `${val} دفعو`;
  } else if (counter === "度") {
    en = val === 1 ? "once / one time" : `${val} times`;
    ur = val === 1 ? "ایک بار" : `${val} بار`;
    sd = val === 1 ? "هڪ دفعو" : `${val} دفعا`;
  } else if (counter === "段") {
    en = `${val} step${val === 1 ? "" : "s"}`;
    ur = `${val} سیڑھیاں / درجے`;
    sd = `${val} ڏاڪڻيون / درجا`;
  } else if (counter === "両") {
    en = `${val} train car${val === 1 ? "" : "s"}`;
    ur = `${val} ڈبے (ٹرین)`;
    sd = `${val} دٻا (ٽرين)`;
  } else if (counter === "組") {
    en = `Class ${val} / ${val} group${val === 1 ? "" : "s"}`;
    ur = `${val} گروپ / سیکشن`;
    sd = `${val} گروپ / سيڪشن`;
  } else if (counter === "皿") {
    en = `${val} plate${val === 1 ? "" : "s"} / dish${val === 1 ? "" : "es"}`;
    ur = `${val} پلیٹ`;
    sd = `${val} پليٽ`;
  } else if (counter === "階") {
    en = `${val} floor / story`;
    ur = `${val} منزل`;
    sd = `${val} ماڙ`;
  }

  if (!en) return null;
  return {
    word: surface,
    reading: reading || surface,
    romaji: kanaToRomaji(reading || surface),
    meaning: en,
    meaningUrRo: en,
    urduMeaning: ur,
    sindhiMeaning: sd,
    scriptType: "Kanji",
    kanjiDetails: extractKanjiDetails(surface),
  };
}

const CONJUGATION_FOLLOWERS =
  /^(?:ていただけませんか|ていただけますか|ていただけないでしょうか|ていただきたい|ていただきました|ていただく|てもらえませんか|てもらえますか|てもらいました|てもらいたい|てもらう|てくれませんか|てくれますか|てください|て下さい|ていませんでした|ていません|ていなかった|ていなくて|ていない|ていました|ています|ていた|ている|ておりました|ております|ており|ていて|てくれました|てくれます|てくれた|てくれて|てくれる|てみました|てみます|てみた|てみて|てみる|てしまいました|てしまいます|てしまった|てしまう|てきました|てきます|てきた|てきて|てくる|ていきました|ていきます|ていった|ていく|ておきました|ておきます|ておいた|ておきたい|ておく|てませんでした|てません|てました|てます|てなかった|てない|てた|てる|させられませんでした|させられません|させられなかった|させられない|させられた|させられて|させられる|させませんでした|させません|させなかった|させなくて|させなく|させない|させました|させます|させた|させて|させる|られませんでした|られません|られなかった|られなくて|られなくても|られなく|られない|られてきました|られてきます|られてきた|られてきて|られています|られていました|られていた|られている|られました|られます|られた|られて|られる|れませんでした|れません|れなかった|れなくて|れなくても|れなく|れない|れてきました|れてきます|れてきた|れてきて|れていました|れています|れていた|れている|れました|れます|れた|れて|れる|なければなりません|なければならない|なければいけない|なければいけません|なければ|なくては|ないでおきたい|ないでください|ないで|ませんでした|ましょうか|ましょう|ませんか|ました|ません|ますか(?!ら)|ます|ちゃいました|ちゃった|ちゃう|じゃいました|じゃった|じゃう|せました|せます|せた|せて|せる|たかった|たくない|たかったり|たく|たい|なかった|なくても|なくて|なく|ない|ずに|ず|ながら|かった|ければ|れば|くない|くて|そうに|そうな|そうです|そうだ|そう|たら|たり|て|た|ば|よう|ろう|な)/;

const ONE_KANJI_ICHIDAN = new Set([
  "見る",
  "出る",
  "着る",
  "寝る",
  "似る",
  "居る",
  "経る",
]);

const ICHIDAN_PRE_RU = new Set([
  "い", "き", "ぎ", "し", "じ", "ち", "ぢ", "に", "ひ", "び", "ぴ", "み", "り",
  "え", "け", "げ", "せ", "ぜ", "て", "で", "ね", "へ", "べ", "ぺ", "め", "れ",
]);

const GODAN_I_ROW = new Set(["い", "き", "ぎ", "し", "ち", "に", "び", "み", "り"]);

function isValidBareStemBoundary(nextChar: string | undefined): boolean {
  if (!nextChar) return true;
  if (PUNCTUATION_RE.test(nextChar)) return true;
  if (KANJI_CHAR_RE.test(nextChar) || KATAKANA_CHAR_RE.test(nextChar)) return true;
  if (GRAMMAR_BY_WORD.has(nextChar)) return true;
  if ("な方すぎぬく".includes(nextChar)) return true;
  return false;
}

const TE_CHAIN_TAIL =
  "(?:ていただけませんか|ていただけますか|ていただけないでしょうか|ていただきたい|ていただきました|ていただく|てもらえませんか|てもらえますか|てもらいました|てもらいたい|てもらう|てくれませんか|てくれますか|てください|て下さい|ていませんでした|ていません|ていなかった|ていなくて|ていない|ていました|ています|ていた|ている|ておりました|ております|ており|ていて|てくれました|てくれます|てくれた|てくれて|てくれる|てみました|てみます|てみた|てみて|てみる|てしまいました|てしまいます|てしまった|てしまう|てきました|てきます|てきた|てきて|てくる|ていきました|ていきます|ていった|ていく|ておきました|ておきます|ておいた|ておきたい|ておく|ちゃいました|ちゃった|たら|たり|て|た)";
const DE_CHAIN_TAIL =
  "(?:でいただけませんか|でいただけますか|でいただきたい|でいただきました|でいただく|でもらえませんか|でもらえますか|でもらいました|でもらいたい|でもらう|でくれませんか|でくれますか|でください|で下さい|でいませんでした|でいません|でいなかった|でいなくて|でいない|でいました|でいます|でいた|でいる|でおりました|でおります|でおり|でいて|でくれました|でくれます|でくれた|でくれて|でくれる|でみました|でみます|でみた|でみて|でみる|でしまいました|でしまいます|でしまった|でしまう|できました|できます|できた|できて|でくる|でいきました|でいきます|でいった|でいく|でおきました|でおきます|でおいた|でおきたい|でおく|じゃいました|じゃった|だら|だり|で|だ)";
const GODAN_A_SUFFIX =
  "(?:なければなりません|なければならない|なければいけない|なければいけません|なければ|なくては|ないでおきたい|ないでください|ないで|なかった|なくても|なくて|なく|ない|ずに|ず|られ(?:ました|ます|ませんでした|ません|ていました|ています|ていた|ている|てきた|てくる|た|て|る|ない)|れ(?:ました|ます|ませんでした|ません|ていました|ています|ていた|ている|てきた|てくる|た|て|る|ない)|され(?:ました|ます|ませんでした|ません|た|て|る|ない)|させ(?:ました|ます|た|て|る|られる|ない)|せ(?:ました|ます|てみた|てみる|てくれた|てね|た|て|る|ない)|ん)";
const GODAN_I_SUFFIX =
  "(?:ました|ません|ませんでした|ましょうか|ましょう|ませんか|ますか(?!ら)|ます|たかった|たくない|たかったり|たく|たい|ながら|そうな|そうに|そうです|そうだ|そう|方)?";
const GODAN_E_SUFFIX =
  "(?:ば|る|ています|ていた|ている|ました|ません|ませんでした|ます|ない|なかった|なくても|なくて|なく|て|た|そうな|そうに|そうです|そうだ|そう)";

function matchInflectedVerbOrAdj(
  plainChars: string[],
  startIdx: number,
  stemMap: Map<string, StemEntry[]>
): { endIdx: number; base: StemEntry } | null {
  // Check 1 or 2 Kanji prefix
  for (const kanjiLen of [2, 1]) {
    if (startIdx + kanjiLen >= plainChars.length) continue;
    const prefix = plainChars.slice(startIdx, startIdx + kanjiLen).join("");
    if (!Array.from(prefix).every((c) => KANJI_CHAR_RE.test(c))) continue;
    const candidates = stemMap.get(prefix);
    if (!candidates || candidates.length === 0) continue;

    // Sort longest endings first so compound verbs like 取り組む beat 取る
    const sortedCands = [...candidates].sort(
      (a, b) => b.ending.length - a.ending.length
    );

    const rest = plainChars.slice(startIdx + kanjiLen).join("");
    if (!rest) continue;

    for (const cand of sortedCands) {
      // Irregular verb 来る (くる)
      if (cand.word === "来る") {
        const kuruTail = rest.match(
          /^(?:(?:き|こ)?(?:ていませんでした|ていません|ていなかった|ていなくて|ていない|ていました|ています|ていた|ている|ており|てくれた|てくれて|てくれ|てみた|てみて|てみる|てしまった|てしまう|てきた|てきて|てくる|ていった|ていく|ておいた|ておく|たら|たり|て|た|ました|ません|ませんでした|ましょう|ます|たい|たかった|ながら|なければ|ない|なかった|なくて|なく|られる|られた|られて|れて|れる|れば|よう)|くる|くれば)/
        );
        if (kuruTail && kuruTail[0].length >= 1) {
          return {
            endIdx: startIdx + kanjiLen + kuruTail[0].length,
            base: cand,
          };
        }
        continue;
      }

      // Exact base ending match or stem+okurigana match (e.g. 食べる -> 食べ + ました, 冷たい -> 冷た + かった, 取り組む -> 取り組 + み)
      const baseOkuriPrefix =
        cand.ending.length > 1 ? cand.ending.slice(0, -1) : "";

      if (baseOkuriPrefix && rest.startsWith(baseOkuriPrefix)) {
        const afterPrefix = rest.slice(baseOkuriPrefix.length);
        const conjMatch = afterPrefix.match(CONJUGATION_FOLLOWERS);
        if (conjMatch) {
          return {
            endIdx:
              startIdx + kanjiLen + baseOkuriPrefix.length + conjMatch[0].length,
            base: cand,
          };
        }
      }

      // Adjectives (handles both multi-char endings like 冷たい -> 冷た+かった and single-char endings like 早い -> 早+め, 軽い -> 軽+く)
      if (
        cand.ending.endsWith("い") &&
        rest.startsWith(baseOkuriPrefix)
      ) {
        const afterPrefix = rest.slice(baseOkuriPrefix.length);
        const adjM = afterPrefix.match(
          /^(?:かった|くても|くて|くない|く|さ(?!ん)|め|み|そうだった|そうな|そうに|そうです|そうだ|そう)/
        );
        if (adjM) {
          return {
            endIdx: startIdx + kanjiLen + baseOkuriPrefix.length + adjM[0].length,
            base: cand,
          };
        }
      }

      // Bare Ichidan conjunctive stem (e.g. 訪れ、 / 乗り換え / 積み重ね / 調べ / 考え / 並べ)
      if (baseOkuriPrefix && rest.startsWith(baseOkuriPrefix)) {
        const afterPrefix = rest.slice(baseOkuriPrefix.length);
        const preRuChar = baseOkuriPrefix.slice(-1);
        if (
          cand.ending.endsWith("る") &&
          ICHIDAN_PRE_RU.has(preRuChar) &&
          isValidBareStemBoundary(afterPrefix[0])
        ) {
          return {
            endIdx: startIdx + kanjiLen + baseOkuriPrefix.length,
            base: cand,
          };
        }
      }

      // Single-kanji Ichidan verbs (見る -> 見て / 見た / 見ます / 見ていた / 見ながら)
      if (ONE_KANJI_ICHIDAN.has(cand.word)) {
        const ichiMatch = rest.match(CONJUGATION_FOLLOWERS);
        if (ichiMatch) {
          return {
            endIdx: startIdx + kanjiLen + ichiMatch[0].length,
            base: cand,
          };
        }
      }

      // Godan verb stem match partitioned strictly by vowel row
      const lastChar = cand.ending.slice(-1);
      if (baseOkuriPrefix.length === 0 || rest.startsWith(baseOkuriPrefix)) {
        const tail = rest.slice(baseOkuriPrefix.length);
        let godanRowRegex: RegExp | null = null;

        if (cand.word === "行く") {
          godanRowRegex = new RegExp(
            `^(?:か${GODAN_A_SUFFIX}|き${GODAN_I_SUFFIX}|く|け${GODAN_E_SUFFIX}|こう|っ${TE_CHAIN_TAIL})`
          );
        } else if (lastChar === "く") {
          godanRowRegex = new RegExp(
            `^(?:か${GODAN_A_SUFFIX}|き${GODAN_I_SUFFIX}|く|け${GODAN_E_SUFFIX}|こう|い${TE_CHAIN_TAIL})`
          );
        } else if (lastChar === "ぐ") {
          godanRowRegex = new RegExp(
            `^(?:が${GODAN_A_SUFFIX}|ぎ${GODAN_I_SUFFIX}|ぐ|げ${GODAN_E_SUFFIX}|ごう|い${DE_CHAIN_TAIL})`
          );
        } else if (lastChar === "す") {
          godanRowRegex = new RegExp(
            `^(?:さ${GODAN_A_SUFFIX}|し(?:${TE_CHAIN_TAIL}|${GODAN_I_SUFFIX})|す|せ${GODAN_E_SUFFIX}|そう)`
          );
        } else if (lastChar === "つ") {
          godanRowRegex = new RegExp(
            `^(?:た${GODAN_A_SUFFIX}|ち${GODAN_I_SUFFIX}|つ|て${GODAN_E_SUFFIX}|とう|っ${TE_CHAIN_TAIL})`
          );
        } else if (lastChar === "ぬ") {
          godanRowRegex = new RegExp(
            `^(?:な${GODAN_A_SUFFIX}|に${GODAN_I_SUFFIX}|ぬ|ね${GODAN_E_SUFFIX}|のう|ん${DE_CHAIN_TAIL})`
          );
        } else if (lastChar === "ぶ") {
          godanRowRegex = new RegExp(
            `^(?:ば${GODAN_A_SUFFIX}|び${GODAN_I_SUFFIX}|ぶ|べ${GODAN_E_SUFFIX}|ぼう|ん${DE_CHAIN_TAIL})`
          );
        } else if (lastChar === "む") {
          godanRowRegex = new RegExp(
            `^(?:ま${GODAN_A_SUFFIX}|み${GODAN_I_SUFFIX}|む|め${GODAN_E_SUFFIX}|もう|ん${DE_CHAIN_TAIL})`
          );
        } else if (lastChar === "る") {
          godanRowRegex = new RegExp(
            `^(?:ら${GODAN_A_SUFFIX}|り${GODAN_I_SUFFIX}|る|れ${GODAN_E_SUFFIX}|ろう|っ${TE_CHAIN_TAIL})`
          );
        } else if (lastChar === "う") {
          godanRowRegex = new RegExp(
            `^(?:わ${GODAN_A_SUFFIX}|い${GODAN_I_SUFFIX}|う|え${GODAN_E_SUFFIX}|おう|っ${TE_CHAIN_TAIL})`
          );
        }

        if (godanRowRegex) {
          const gm = tail.match(godanRowRegex);
          if (gm) {
            const matchedLen = gm[0].length;
            const nextAfter = tail[matchedLen];
            const isBareIStem =
              matchedLen === 1 &&
              GODAN_I_ROW.has(gm[0]) &&
              isValidBareStemBoundary(nextAfter);
            if (matchedLen >= (baseOkuriPrefix ? 1 : 2) || isBareIStem) {
              return {
                endIdx:
                  startIdx + kanjiLen + baseOkuriPrefix.length + matchedLen,
                base: cand,
              };
            }
          }
        }
      }
    }
  }
  return null;
}

export function tokenizeSentenceWithFurigana(
  jpWithBrackets: string,
  explicitVocab: DokkaiVocabNote[] = [],
  personalDict: PersonalDictWord[] = []
): SentenceWordToken[] {
  const units = parseAnnotatedUnits(jpWithBrackets);
  const plainChars = units.map((u) => u.plainChar);
  const { knownMap, stemMap } = buildGlobalDictionaries();

  const localMap = new Map<string, { entry: PassageDictEntry; pos?: string }>();
  for (const cached of getAllCachedOnlineWords()) {
    if (!cached.word || !cached.meaning) continue;
    localMap.set(cached.word, {
      entry: buildDictEntryFromCustom({
        word: cached.word,
        reading: cached.reading,
        romaji: cached.romaji,
        meaning: cached.meaning,
        urduMeaning: cached.urduMeaning,
        sindhiMeaning: cached.sindhiMeaning,
      }),
      pos: cached.pos || "Online Lookup",
    });
  }
  for (const v of explicitVocab) {
    const cleanWord = v.word.replace(/\[[^\]]+\]/g, "").trim();
    if (!cleanWord) continue;
    localMap.set(cleanWord, {
      entry: buildDictEntryFromCustom({
        word: cleanWord,
        reading: v.reading,
        meaning: v.meaning,
      }),
      pos: "Passage Vocab",
    });
  }
  for (const p of personalDict) {
    localMap.set(p.word, {
      entry: buildDictEntryFromCustom(p),
      pos: "Saved Word",
    });
  }

  const getSliceInfo = (start: number, end: number) => {
    const sliceUnits = units.slice(start, end);
    const surface = sliceUnits.map((u) => u.plainChar).join("");
    const rawJp = sliceUnits.map((u) => u.rawText).join("");
    const reading = sliceUnits.map((u) => u.readingChar).join("") || surface;
    return { surface, rawJp, reading };
  };

  const kataToHira = (input: string): string =>
    input.replace(/[\u30A1-\u30F6]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0x60)
    );

  const firstReadingChunk = (raw: string | undefined): string => {
    if (!raw || raw === "—") return "";
    const parts = raw.split(/[,、/・\s]+/).map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      const cleaned = part.replace(/[.-].*$/, "").replace(/[（）()]/g, "").trim();
      if (cleaned) return kataToHira(cleaned);
    }
    return "";
  };

  const synthesizeInflectedReading = (
    surface: string,
    baseWord: string,
    baseReadingRaw: string,
    fallbackReading: string
  ): string => {
    const baseReading = kataToHira(baseReadingRaw || "");
    if (!baseWord || !baseReading || baseReading === baseWord) {
      return fallbackReading;
    }
    let suffixLen = 0;
    const minLen = Math.min(baseWord.length, baseReading.length);
    while (
      suffixLen < minLen &&
      baseWord[baseWord.length - 1 - suffixLen] ===
        baseReading[baseReading.length - 1 - suffixLen]
    ) {
      suffixLen += 1;
    }
    const wordStem = baseWord.slice(0, baseWord.length - suffixLen);
    const readingStem = baseReading.slice(0, baseReading.length - suffixLen);
    if (wordStem && readingStem && surface.startsWith(wordStem)) {
      return readingStem + surface.slice(wordStem.length);
    }
    return fallbackReading;
  };

  const fillKanjiReadingFallback = (surface: string, currentReading: string): string => {
    if (currentReading && currentReading !== surface && !KANJI_CHAR_RE.test(currentReading)) {
      return currentReading;
    }
    const src = currentReading && currentReading !== surface ? currentReading : surface;
    const chars = Array.from(src);
    let kanjiCount = 0;
    for (const c of chars) {
      if (KANJI_CHAR_RE.test(c)) kanjiCount += 1;
    }
    if (kanjiCount === 0) return currentReading || surface;
    let out = "";
    for (let k = 0; k < chars.length; k += 1) {
      const c = chars[k];
      if (!KANJI_CHAR_RE.test(c)) {
        out += c;
        continue;
      }
      const info = DOKKAI_KANJI_BANK[c] || DOKKAI_EXTRA_KANJI_BANK[c];
      if (!info) {
        out += c;
        continue;
      }
      const prevIsKanji = k > 0 && KANJI_CHAR_RE.test(chars[k - 1]);
      const nextIsKanji = k + 1 < chars.length && KANJI_CHAR_RE.test(chars[k + 1]);
      const isCompound = prevIsKanji || nextIsKanji || (currentReading !== surface && src.length > 1);
      const kun = firstReadingChunk(info.kunyomi);
      const on = firstReadingChunk(info.onyomi);
      const picked = isCompound ? on || kun : kun || on;
      out += picked || c;
    }
    return out;
  };

  const tokens: SentenceWordToken[] = [];
  let i = 0;

  while (i < plainChars.length) {
    const ch = plainChars[i];

    // 1. Punctuation / whitespace
    if (PUNCTUATION_RE.test(ch)) {
      let end = i + 1;
      while (end < plainChars.length && PUNCTUATION_RE.test(plainChars[end])) {
        end += 1;
      }
      const { surface, rawJp, reading } = getSliceInfo(i, end);
      tokens.push({
        surface,
        rawJp,
        reading,
        romaji: "",
        isPunctuation: true,
        entry: null,
      });
      i = end;
      continue;
    }

    // 2. Greedy longest exact match (length >= 2) across local & global dictionaries
    let matchedEnd = -1;
    let matchedRecord: { entry: PassageDictEntry; pos?: string } | null = null;
    const maxLen = Math.min(12, plainChars.length - i);

    for (let len = maxLen; len >= 2; len -= 1) {
      const cand = plainChars.slice(i, i + len).join("");
      // Never swallow か from から (e.g. 行きますから -> 行きます | から)
      if (cand === "ますか" && plainChars[i + len] === "ら") continue;
      const localHit = localMap.get(cand);
      if (localHit) {
        matchedEnd = i + len;
        matchedRecord = localHit;
        break;
      }
      const globalHit = knownMap.get(cand);
      if (globalHit) {
        matchedEnd = i + len;
        matchedRecord = globalHit;
        break;
      }
    }

    if (matchedEnd > i && matchedRecord) {
      // If Kanji starts an inflected verb/adj longer than the dictionary noun match (e.g. 通り vs 通りかかりました), prefer the longer inflected match!
      if (KANJI_CHAR_RE.test(ch)) {
        const inflectedCheck = matchInflectedVerbOrAdj(plainChars, i, stemMap);
        if (inflectedCheck && inflectedCheck.endIdx > matchedEnd) {
          const { surface, rawJp, reading: rawReading } = getSliceInfo(i, inflectedCheck.endIdx);
          const reading = fillKanjiReadingFallback(
            surface,
            synthesizeInflectedReading(
              surface,
              inflectedCheck.base.word,
              inflectedCheck.base.entry.reading,
              rawReading
            )
          );
          const synthesized: PassageDictEntry = {
            ...inflectedCheck.base.entry,
            word: surface,
            reading,
            romaji: kanaToRomaji(reading),
            scriptType: detectScriptType(surface),
            kanjiDetails: extractKanjiDetails(surface),
          };
          tokens.push({
            surface,
            rawJp,
            reading,
            romaji: synthesized.romaji,
            isPunctuation: false,
            partOfSpeech: "Inflected Form",
            matchedBaseWord: inflectedCheck.base.word,
            entry: synthesized,
          });
          i = inflectedCheck.endIdx;
          continue;
        }
      }

      const { surface, rawJp, reading } = getSliceInfo(i, matchedEnd);
      const rawEntryReading =
        matchedRecord.entry.reading && matchedRecord.entry.reading !== surface
          ? matchedRecord.entry.reading
          : reading;
      const entryReading = fillKanjiReadingFallback(surface, rawEntryReading);
      const enrichedEntry: PassageDictEntry = {
        ...matchedRecord.entry,
        reading: entryReading,
        romaji: matchedRecord.entry.romaji || kanaToRomaji(entryReading),
      };
      tokens.push({
        surface,
        rawJp,
        reading: entryReading,
        romaji: enrichedEntry.romaji,
        isPunctuation: false,
        partOfSpeech: matchedRecord.pos,
        entry: enrichedEntry,
      });
      i = matchedEnd;
      continue;
    }

    // 3. Inflected Kanji verb / adjective match (e.g. 歩きました -> 歩く, 冷たかった -> 冷たい)
    if (KANJI_CHAR_RE.test(ch)) {
      const inflected = matchInflectedVerbOrAdj(plainChars, i, stemMap);
      if (inflected && inflected.endIdx > i) {
        const { surface, rawJp, reading: rawReading } = getSliceInfo(i, inflected.endIdx);
        const reading = fillKanjiReadingFallback(
          surface,
          synthesizeInflectedReading(
            surface,
            inflected.base.word,
            inflected.base.entry.reading,
            rawReading
          )
        );
        const synthesized: PassageDictEntry = {
          ...inflected.base.entry,
          word: surface,
          reading,
          romaji: kanaToRomaji(reading),
          scriptType: detectScriptType(surface),
          kanjiDetails: extractKanjiDetails(surface),
        };
        tokens.push({
          surface,
          rawJp,
          reading,
          romaji: synthesized.romaji,
          isPunctuation: false,
          partOfSpeech: "Inflected Form",
          matchedBaseWord: inflected.base.word,
          entry: synthesized,
        });
        i = inflected.endIdx;
        continue;
      }
    }

    // 3b. Arabic/fullwidth numeral + counter or standalone number (e.g. 11月, 19日, 1つ, 8階, 30)
    if (/[0-9\uFF10-\uFF19]/.test(ch)) {
      let numEnd = i + 1;
      while (numEnd < plainChars.length && /[0-9\uFF10-\uFF19.,]/.test(plainChars[numEnd])) {
        numEnd += 1;
      }
      const restAfterNum = plainChars.slice(numEnd).join("");
      const counterMatch = restAfterNum.match(
        /^(時間後|時間|週間後|週間|分間|分後|年後|時半|時|分|日|か月|ヶ月|月|年|歳|円|枚|個|本|冊|回|度|段|両|組|皿|階|人|つ)/
      );
      if (counterMatch) {
        const tokenEnd = numEnd + counterMatch[1].length;
        const { surface, rawJp, reading } = getSliceInfo(i, tokenEnd);
        const numVal = Number(
          plainChars
            .slice(i, numEnd)
            .join("")
            .replace(/[\uFF10-\uFF19]/g, (d) => String(d.charCodeAt(0) - 0xff10))
            .replace(/,/g, "")
        );
        const c = counterMatch[1];
        let meaning = surface;
        if (!Number.isNaN(numVal)) {
          if (c === "月" && numVal >= 1 && numVal <= 12) {
            meaning = MONTH_NAMES[numVal] || `${numVal} month(s)`;
          } else if (c === "日") {
            meaning = `Day ${numVal} / ${numVal} day(s)`;
          } else if (c === "時") {
            meaning = `${numVal} o'clock`;
          } else if (c === "時半") {
            meaning = `${numVal}:30`;
          } else if (c === "分" || c === "分間") {
            meaning = `${numVal} minute(s)`;
          } else if (c === "時間") {
            meaning = `${numVal} hour(s)`;
          } else if (c === "年") {
            meaning = numVal >= 1900 ? `year ${numVal}` : `${numVal} year(s)`;
          } else if (c === "円") {
            meaning = `${numVal} yen`;
          } else if (c === "階") {
            meaning = `${numVal}F / floor ${numVal}`;
          } else if (c === "人") {
            meaning = `${numVal} person(s)`;
          } else if (c === "つ") {
            meaning = `${numVal} item(s)`;
          } else if (c === "回") {
            meaning = `${numVal} time(s)`;
          } else if (c === "枚") {
            meaning = `${numVal} sheet(s)`;
          } else if (c === "本") {
            meaning = `${numVal} long item(s)`;
          } else if (c === "個") {
            meaning = `${numVal} piece(s)`;
          } else if (c === "歳") {
            meaning = `${numVal} years old`;
          }
        }
        tokens.push({
          surface,
          rawJp,
          reading,
          romaji: kanaToRomaji(reading),
          isPunctuation: false,
          partOfSpeech: "Number / Counter",
          entry: {
            word: surface,
            reading,
            romaji: kanaToRomaji(reading),
            meaning,
            scriptType: detectScriptType(surface),
            kanjiDetails: extractKanjiDetails(surface),
          },
        });
        i = tokenEnd;
        continue;
      }
      // Standalone number (e.g. 1, 00, 19) -> keep non-error punctuation/number
      const { surface, rawJp, reading } = getSliceInfo(i, numEnd);
      tokens.push({
        surface,
        rawJp,
        reading,
        romaji: surface,
        isPunctuation: true,
        entry: null,
      });
      i = numEnd;
      continue;
    }

    // 3c. Latin / ASCII words (e.g. Wi-Fi, OK, ATM, e-mail, QR)
    if (/[A-Za-z\uFF21-\uFF3A\uFF41-\uFF5A]/.test(ch)) {
      let asciiEnd = i + 1;
      while (asciiEnd < plainChars.length) {
        const cur = plainChars[asciiEnd];
        if (/[A-Za-z0-9\uFF21-\uFF3A\uFF41-\uFF5A\uFF10-\uFF19]/.test(cur)) {
          asciiEnd += 1;
          continue;
        }
        if (
          (cur === "-" || cur === "_" || cur === "/") &&
          asciiEnd + 1 < plainChars.length &&
          /[A-Za-z0-9\uFF21-\uFF3A\uFF41-\uFF5A\uFF10-\uFF19]/.test(
            plainChars[asciiEnd + 1]
          )
        ) {
          asciiEnd += 1;
          continue;
        }
        break;
      }
      const { surface, rawJp, reading } = getSliceInfo(i, asciiEnd);
      const hit = localMap.get(surface) || knownMap.get(surface);
      const entry: PassageDictEntry = hit
        ? hit.entry
        : {
            word: surface,
            reading,
            romaji: surface.toLowerCase(),
            meaning: "",
            scriptType: detectScriptType(surface),
            kanjiDetails: [],
          };
      tokens.push({
        surface,
        rawJp,
        reading,
        romaji: entry.romaji,
        isPunctuation: false,
        partOfSpeech: hit?.pos || "Term",
        entry,
      });
      i = asciiEnd;
      continue;
    }

    // 4. Single-char exact match (nouns like 春, 山, 家, or particles like は, が, を, に)
    const singleLocal = localMap.get(ch);
    const singleGlobal = knownMap.get(ch);
    const singleGram = GRAMMAR_BY_WORD.get(ch);

    // For Kanji, check if followed immediately by more Kanji (like 宇治, 美咲, 十一時) before matching single-char!
    if (KANJI_CHAR_RE.test(ch)) {
      let kanjiEnd = i + 1;
      while (
        kanjiEnd < plainChars.length &&
        KANJI_CHAR_RE.test(plainChars[kanjiEnd])
      ) {
        kanjiEnd += 1;
      }

      // If kanjiEnd > i + 1 and full run isn't already known or a single numeric/counter phrase,
      // check if a known prefix / numeric-counter ends right before a known word or inflected verb!
      if (kanjiEnd > i + 1) {
        const fullRun = plainChars.slice(i, kanjiEnd).join("");
        if (!localMap.has(fullRun) && !knownMap.has(fullRun) && !resolveNumericCounterWord(fullRun, fullRun)) {
          for (let split = kanjiEnd - 1; split >= i + 1; split -= 1) {
            const left = plainChars.slice(i, split).join("");
            const leftKnown =
              localMap.has(left) ||
              knownMap.has(left) ||
              GRAMMAR_BY_WORD.has(left) ||
              Boolean(resolveNumericCounterWord(left, left));
            if (!leftKnown) continue;

            // Check if right side starts an inflected verb/adj OR a known 2+ char word
            const rightInflected = matchInflectedVerbOrAdj(plainChars, split, stemMap);
            let rightKnown2 = false;
            for (let len = Math.min(8, plainChars.length - split); len >= 2; len -= 1) {
              const candR = plainChars.slice(split, split + len).join("");
              if (localMap.has(candR) || knownMap.has(candR)) {
                rightKnown2 = true;
                break;
              }
            }
            if (rightInflected || rightKnown2) {
              kanjiEnd = split;
              break;
            }
          }
        }
      }

      if (kanjiEnd > i + 1) {
        const { surface, rawJp, reading } = getSliceInfo(i, kanjiEnd);
        const compoundHit =
          localMap.get(surface) || knownMap.get(surface) || null;
        const numHit = !compoundHit
          ? resolveNumericCounterWord(surface, reading)
          : null;
        const entryReading = fillKanjiReadingFallback(
          surface,
          compoundHit?.entry.reading || numHit?.reading || reading
        );
        const entry: PassageDictEntry = compoundHit
          ? {
              ...compoundHit.entry,
              reading: entryReading,
              romaji: compoundHit.entry.romaji || kanaToRomaji(entryReading),
            }
          : numHit
            ? {
                ...numHit,
                reading: entryReading,
                romaji: numHit.romaji || kanaToRomaji(entryReading),
              }
            : {
                word: surface,
                reading: entryReading,
                romaji: kanaToRomaji(entryReading),
                meaning: "",
                scriptType: "Kanji",
                kanjiDetails: extractKanjiDetails(surface),
              };
        tokens.push({
          surface,
          rawJp,
          reading: entryReading,
          romaji: entry.romaji,
          isPunctuation: false,
          partOfSpeech: compoundHit?.pos || (numHit ? "Number / Time" : "Kanji Compound"),
          entry,
        });
        i = kanjiEnd;
        continue;
      }

      // Single Kanji (possibly followed by okurigana not matched above)
      const { surface, rawJp, reading } = getSliceInfo(i, i + 1);
      const hit = singleLocal || singleGlobal;
      const numHit = !hit ? resolveNumericCounterWord(surface, reading) : null;
      const singleReading = fillKanjiReadingFallback(
        surface,
        reading !== surface ? reading : hit?.entry.reading || numHit?.reading || reading
      );
      const entry: PassageDictEntry = hit
        ? {
            ...hit.entry,
            reading: singleReading,
            romaji: hit.entry.romaji || kanaToRomaji(singleReading),
          }
        : numHit
          ? {
              ...numHit,
              reading: singleReading,
              romaji: numHit.romaji || kanaToRomaji(singleReading),
            }
          : {
              word: surface,
              reading: singleReading,
              romaji: kanaToRomaji(singleReading),
              meaning: "",
              scriptType: "Kanji",
              kanjiDetails: extractKanjiDetails(surface),
            };
      tokens.push({
        surface,
        rawJp,
        reading: entry.reading,
        romaji: entry.romaji,
        isPunctuation: false,
        partOfSpeech: hit?.pos || (numHit ? "Number" : "Kanji"),
        entry,
      });
      i += 1;
      continue;
    }

    // 5. Katakana word run (e.g. トラック, スケッチブック, カフェ)
    if (KATAKANA_CHAR_RE.test(ch)) {
      let kataEnd = i + 1;
      while (
        kataEnd < plainChars.length &&
        KATAKANA_CHAR_RE.test(plainChars[kataEnd])
      ) {
        kataEnd += 1;
      }
      const { surface, rawJp, reading } = getSliceInfo(i, kataEnd);
      const hit = localMap.get(surface) || knownMap.get(surface);
      const entry: PassageDictEntry = hit
        ? hit.entry
        : {
            word: surface,
            reading: surface,
            romaji: kanaToRomaji(surface),
            meaning: "",
            scriptType: "Katakana",
            kanjiDetails: [],
          };
      tokens.push({
        surface,
        rawJp,
        reading,
        romaji: entry.romaji,
        isPunctuation: false,
        partOfSpeech: hit?.pos || "Katakana",
        entry,
      });
      i = kataEnd;
      continue;
    }

    // 6. Single particle / grammar char
    if (singleLocal || singleGlobal || singleGram) {
      const { surface, rawJp, reading } = getSliceInfo(i, i + 1);
      const hit = singleLocal || singleGlobal;
      const entry: PassageDictEntry = hit
        ? hit.entry
        : {
            word: singleGram!.word,
            reading: singleGram!.reading,
            romaji: kanaToRomaji(singleGram!.reading),
            meaning: singleGram!.meaning,
            meaningUrRo: singleGram!.meaningUrRo,
            urduMeaning: singleGram!.urduMeaning,
            sindhiMeaning: singleGram!.sindhiMeaning,
            scriptType: "Hiragana",
            kanjiDetails: [],
          };
      tokens.push({
        surface,
        rawJp,
        reading: entry.reading || reading,
        romaji: entry.romaji,
        isPunctuation: false,
        partOfSpeech: hit?.pos || singleGram?.pos,
        entry,
      });
      i += 1;
      continue;
    }

    // 7. Remaining hiragana/latin run (stop before punctuation, kanji, katakana, digits, or known multi-char word/particle)
    let end = i + 1;
    while (end < plainChars.length) {
      const nextCh = plainChars[end];
      if (
        PUNCTUATION_RE.test(nextCh) ||
        KANJI_CHAR_RE.test(nextCh) ||
        KATAKANA_CHAR_RE.test(nextCh) ||
        /[0-9\uFF10-\uFF19]/.test(nextCh) ||
        GRAMMAR_BY_WORD.has(nextCh)
      ) {
        break;
      }
      // Also stop if a known 2+ char word starts at `end`
      let knownStartsHere = false;
      for (let len = Math.min(6, plainChars.length - end); len >= 2; len -= 1) {
        const sub = plainChars.slice(end, end + len).join("");
        if (localMap.has(sub) || knownMap.has(sub)) {
          knownStartsHere = true;
          break;
        }
      }
      if (knownStartsHere) break;
      end += 1;
    }

    const { surface, rawJp, reading } = getSliceInfo(i, end);
    const hit = localMap.get(surface) || knownMap.get(surface);
    const entry: PassageDictEntry = hit
      ? hit.entry
      : {
          word: surface,
          reading,
          romaji: kanaToRomaji(reading),
          meaning: "",
          scriptType: detectScriptType(surface),
          kanjiDetails: [],
        };
    tokens.push({
      surface,
      rawJp,
      reading,
      romaji: entry.romaji,
      isPunctuation: false,
      partOfSpeech: hit?.pos,
      entry,
    });
    i = end;
  }

  return tokens;
}
