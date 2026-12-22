export interface GrammarMatchItem {
  form: string;
  standardForm?: string;
  category: "casual" | "grammar" | "politeness";
  meaningEn: string;
  meaningUr: string;
}

export interface LineGrammarBreakdown {
  politeness: "Casual / Spoken" | "Polite (です/ます)" | "Very Polite / Formal" | "Plain / Neutral";
  politenessNote: string;
  items: GrammarMatchItem[];
  summary: string;
}

interface PatternRule {
  id: string;
  regex: RegExp;
  form: string;
  standardForm?: string;
  category: "casual" | "grammar";
  meaningEn: string;
  meaningUr: string;
}

const RULES: PatternRule[] = [
  // Spoken / Casual Contractions
  {
    id: "janee",
    regex: /じゃねえ|じゃねー|じゃねぇ/,
    form: "〜じゃねえ",
    standardForm: "〜ではない / 〜じゃない",
    category: "casual",
    meaningEn: "rough casual 'is not' / 'isn't it?'",
    meaningUr: "rough casual: nahi hai / hai na?",
  },
  {
    id: "chaimashita",
    regex: /ちゃいました|ちゃった|ちゃう|じゃいました|じゃった|じゃう/,
    form: "〜ちゃう / 〜ちゃった",
    standardForm: "〜てしまう / 〜てしまった",
    category: "casual",
    meaningEn: "ended up doing / did completely / regretfully",
    meaningUr: "galti se / poora kar liya / ho gaya",
  },
  {
    id: "nakya",
    regex: /なきゃ|なくちゃ/,
    form: "〜なきゃ / 〜なくちゃ",
    standardForm: "〜なければならない",
    category: "casual",
    meaningEn: "have to / must do",
    meaningUr: "zaroor karna hai / karna parega",
  },
  {
    id: "teru",
    regex: /てない|てなかった|てます|てました|てる|てた|でない|でなかった|でます|でました|でる|でた/,
    form: "〜てる / 〜てた / 〜てない",
    standardForm: "〜ている / 〜ていた / 〜ていない",
    category: "casual",
    meaningEn: "dropped い in ongoing/state form",
    meaningUr: "spoken form: kar raha hai / tha / nahi kar raha",
  },
  {
    id: "toku",
    regex: /っとく|っといた|とく|といた|どく|どいた/,
    form: "〜とく / 〜といた",
    standardForm: "〜ておく / 〜ておいた",
    category: "casual",
    meaningEn: "do in advance / leave as is",
    meaningUr: "pehle se tayyari kar ke rakhna",
  },
  {
    id: "nda",
    regex: /んだ(?:よね|よ|ね|けど|から|って|？|\?|$)|んです/,
    form: "〜んだ / 〜んです",
    standardForm: "〜のだ / 〜のです",
    category: "casual",
    meaningEn: "explanatory tone (it's that... / giving reason or emphasis)",
    meaningUr: "baat yeh hai ke / wajah batane ke liye",
  },
  {
    id: "tte",
    regex: /って言っ|ってば|って(?:$|[^ぁ-んァ-ン一-龯])|(?<=[^っ])って(?=[はがをにで、。！？]|$)/,
    form: "〜って",
    standardForm: "〜という / 〜と / 〜は",
    category: "casual",
    meaningEn: "casual quoting marker or topic marker",
    meaningUr: "kaha ke / ke bare mein (casual)",
  },
  {
    id: "ssu",
    regex: /っす(?:ね|よ|か|。|！|$)/,
    form: "〜っす",
    standardForm: "〜です",
    category: "casual",
    meaningEn: "casual-polite 'is/are' (common with guys/juniors)",
    meaningUr: "dostana polite 'hai'",
  },
  {
    id: "zoe",
    regex: /だぜ|ぞ(?:！|!|。|$)/,
    form: "〜ぞ / 〜ぜ",
    standardForm: "〜よ (emphasis)",
    category: "casual",
    meaningEn: "strong masculine emphasis at sentence end",
    meaningUr: "zor de kar bolna (anime/casual)",
  },
  {
    id: "nani_naa",
    regex: /なあ|なぁ/,
    form: "〜なあ / 〜なぁ",
    standardForm: "〜ね (self-reflection)",
    category: "casual",
    meaningEn: "talking to oneself / strong feeling",
    meaningUr: "khud se kehna / ehsaas zahir karna",
  },
  {
    id: "kana",
    regex: /かな(?:あ|ぁ|？|\?|。|$)/,
    form: "〜かな",
    standardForm: "〜でしょうか",
    category: "casual",
    meaningEn: "I wonder... / maybe?",
    meaningUr: "shayad / pata nahi...?",
  },

  // Core Spoken Grammar Patterns
  {
    id: "nakereba",
    regex: /なければならない|なければなりません|なければいけない|なければいけません/,
    form: "〜なければならない",
    category: "grammar",
    meaningEn: "must / have to do",
    meaningUr: "lazmi karna hai",
  },
  {
    id: "tekudasai",
    regex: /てください|でください|て下さい|で下さい/,
    form: "〜てください",
    category: "grammar",
    meaningEn: "please do ~",
    meaningUr: "meharbani kar ke ~ karein",
  },
  {
    id: "temoii",
    regex: /てもいい|でもいい/,
    form: "〜てもいい",
    category: "grammar",
    meaningEn: "it's okay to / may I ~",
    meaningUr: "~ kar sakte hain / ijazat hai",
  },
  {
    id: "tewaikenai",
    regex: /てはいけない|てはいけません|ではいけない|ではいけません/,
    form: "〜てはいけない",
    category: "grammar",
    meaningEn: "must not ~",
    meaningUr: "~ karna mana hai / nahi karna chahiye",
  },
  {
    id: "teshimau",
    regex: /てしまう|てしまった|てしまいます|てしまいました|でしまう|でしまった/,
    form: "〜てしまう",
    category: "grammar",
    meaningEn: "do completely / end up doing (often regret)",
    meaningUr: "poora kar lena / afsos ke saath ho jana",
  },
  {
    id: "temiru",
    regex: /てみる|てみた|てみます|てみました|でみる|でみた/,
    form: "〜てみる",
    category: "grammar",
    meaningEn: "try doing ~",
    meaningUr: "~ kar ke dekhna (koshish karna)",
  },
  {
    id: "tekuru",
    regex: /てくる|てきた|てきます|てきました|でくる|できた/,
    form: "〜てくる",
    category: "grammar",
    meaningEn: "come to do / start happening / go and come back",
    meaningUr: "kar ke aana / ab tak hota aa raha hai",
  },
  {
    id: "teiku",
    regex: /ていく|ていった|ていきます|ていきました|でいく|でいった/,
    form: "〜ていく",
    category: "grammar",
    meaningEn: "go on doing / continue into the future",
    meaningUr: "aage chalta rehna / jaate hue karna",
  },
  {
    id: "teageru_kureru_morau",
    regex: /てくれる|てくれた|てくれます|てくれました|てもらう|てもらった|てもらいます|てあげる|てあげた/,
    form: "〜てくれる / 〜てもらう / 〜てあげる",
    category: "grammar",
    meaningEn: "giving/receiving favors (someone did ~ for me / I did for them)",
    meaningUr: "kisi ke liye ya kisi se kaam karwana",
  },
  {
    id: "kamoshirenai",
    regex: /かもしれない|かもしれません/,
    form: "〜かもしれない",
    category: "grammar",
    meaningEn: "might / maybe",
    meaningUr: "ho sakta hai / shayad",
  },
  {
    id: "toomou",
    regex: /と思う|と思います|と思った|と思いました/,
    form: "〜と思う",
    category: "grammar",
    meaningEn: "I think that ~",
    meaningUr: "mujhe lagta hai ke / mera khayal hai",
  },
  {
    id: "koto_ga_dekiru",
    regex: /ことができる|ことができます|ことができなかった|ことができた/,
    form: "〜ことができる",
    category: "grammar",
    meaningEn: "can / be able to ~",
    meaningUr: "~ kar sakta hai",
  },
  {
    id: "passive_potential_neg",
    regex: /られなかった|られない|られません|られませんでした|れなかった|れない|れません/,
    form: "〜られない / 〜れない",
    category: "grammar",
    meaningEn: "cannot / was not able to (or passive negative)",
    meaningUr: "nahi kar saka / nahi ho sakta",
  },
  {
    id: "tai",
    regex: /たい(?:です|んだ|けど|な|。|！|$)|たかった|たくない/,
    form: "〜たい",
    category: "grammar",
    meaningEn: "want to do ~",
    meaningUr: "~ karna chahta hoon",
  },
  {
    id: "node",
    regex: /ので/,
    form: "〜ので",
    category: "grammar",
    meaningEn: "because / since (polite/neutral reason)",
    meaningUr: "kyunki / is wajah se",
  },
  {
    id: "noni",
    regex: /のに/,
    form: "〜のに",
    category: "grammar",
    meaningEn: "even though / despite (often surprise/frustration)",
    meaningUr: "bawajood is ke / halanki",
  },
  {
    id: "kara_reason",
    regex: /(?<=[ぁ-んァ-ン一-龯])から(?:$|。|！|？|ね|よ|、)/,
    form: "〜から",
    category: "grammar",
    meaningEn: "because / so (reason) or 'from'",
    meaningUr: "kyunki / is liye / se",
  },
  {
    id: "kedo",
    regex: /けれど|けれども|けど/,
    form: "〜けど",
    category: "grammar",
    meaningEn: "but / although (or soft connector)",
    meaningUr: "lekin / magar",
  },
  {
    id: "tara",
    regex: /(?:たら|だら)(?:$|。|、|？|！|どう|いい)/,
    form: "〜たら",
    category: "grammar",
    meaningEn: "if / when ~ happens",
    meaningUr: "agar / jab ~ ho jaye",
  },
  {
    id: "nagara",
    regex: /ながら/,
    form: "〜ながら",
    category: "grammar",
    meaningEn: "while doing two actions at once",
    meaningUr: "~ karte hue (saath saath)",
  },
  {
    id: "souda",
    regex: /そうです|そうだ|そうな|そうに/,
    form: "〜そう",
    category: "grammar",
    meaningEn: "looks like / I heard that ~",
    meaningUr: "lagta hai / suna hai ke",
  },
  {
    id: "janai",
    regex: /じゃないか|じゃない/,
    form: "〜じゃない",
    standardForm: "〜ではない",
    category: "grammar",
    meaningEn: "is not / isn't it? (seeking agreement)",
    meaningUr: "nahi hai / hai na?",
  },
  {
    id: "deshou_darou",
    regex: /でしょう|だろう/,
    form: "〜でしょう / 〜だろう",
    category: "grammar",
    meaningEn: "probably / right?",
    meaningUr: "shayad / hoga / hai na?",
  },
  {
    id: "yone",
    regex: /よね(?:。|！|？|$)/,
    form: "〜よね",
    category: "casual",
    meaningEn: "seeking shared agreement ('right? you know?')",
    meaningUr: "hai na? (confirm karne ke liye)",
  },
  {
    id: "yo_ne_end",
    regex: /(?<=[ぁ-んァ-ン一-龯])(?:だよね|だね|だよ|ですね|ですよ)$/,
    form: "〜ね / 〜よ",
    category: "grammar",
    meaningEn: "ね seeks agreement, よ adds emphasis/new info",
    meaningUr: "ね = hai na? / よ = zaroor (zor)",
  },
];

export function explainJapaneseLineOffline(line: string): LineGrammarBreakdown {
  const clean = (line || "").trim();
  if (!clean) {
    return {
      politeness: "Plain / Neutral",
      politenessNote: "No subtitle line active.",
      items: [],
      summary: "Play a video line to see grammar & casual breakdown.",
    };
  }

  let politeness: LineGrammarBreakdown["politeness"] = "Plain / Neutral";
  let politenessNote = "Normal spoken Japanese.";

  if (/ございます|いたします|いただけます|申し上げます|いらっしゃい|くださいます/.test(clean)) {
    politeness = "Very Polite / Formal";
    politenessNote = "Keigo / very polite speech (respectful setting or service).";
  } else if (/ます|ました|ません|ましょう|です|でした/.test(clean)) {
    politeness = "Polite (です/ます)";
    politenessNote = "Polite everyday Japanese (teineigo) — safe with strangers/seniors.";
  } else if (
    /じゃねえ|だぜ|お前|俺|ちゃう|ちゃった|なきゃ|なくちゃ|てる|てた|てない|んだ|って|っす|かな|だよ|だね|だろ|やん|すげえ|やばい|うぜえ/.test(
      clean
    )
  ) {
    politeness = "Casual / Spoken";
    politenessNote = "Anime / friends casual speech with dropped syllables & contractions.";
  }

  const seen = new Set<string>();
  const items: GrammarMatchItem[] = [];
  for (const rule of RULES) {
    if (seen.has(rule.id)) continue;
    if (rule.regex.test(clean)) {
      seen.add(rule.id);
      items.push({
        form: rule.form,
        standardForm: rule.standardForm,
        category: rule.category,
        meaningEn: rule.meaningEn,
        meaningUr: rule.meaningUr,
      });
    }
    if (items.length >= 6) break;
  }

  const casualCount = items.filter((i) => i.category === "casual").length;
  const summary =
    items.length === 0
      ? "Direct vocabulary sentence — tap any word above for its full meaning."
      : casualCount > 0
      ? `${casualCount} spoken contraction${casualCount > 1 ? "s" : ""} detected — compare with standard textbook forms below.`
      : `${items.length} key grammar pattern${items.length > 1 ? "s" : ""} in this line.`;

  return {
    politeness,
    politenessNote,
    items,
    summary,
  };
}
