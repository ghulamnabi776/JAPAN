import type {
  AnimeSceneKey,
  DokkaiMcq,
  DokkaiPage,
  DokkaiPassage,
  DokkaiSentence,
  DokkaiVocabNote,
} from "../types/studio";
import { HANDCRAFTED_JFT_MCQS } from "./dokkaiJftMcqs";
import { ANIME_SCENES } from "./scenes";

export const DOKKAI_GENRES = [
  "Daily Life",
  "Fantasy",
  "Food",
  "Hobbies",
  "Romance",
  "School",
  "Sci-Fi",
  "Social",
  "Sport",
  "Traditional",
  "Transport",
  "Travel",
  "True Stories",
  "Work",
] as const;

export type StoryInput = Omit<DokkaiPassage, "sentences" | "pages"> & {
  pages: Array<Omit<DokkaiPage, "pageNumber">>;
};

const VOCAB_DISTRACTOR_POOL = [
  "subway timetable",
  "thunderstorm warning",
  "wooden chopsticks",
  "post office stamp",
  "ceramic teapot",
  "alarm clock",
  "bicycle key",
  "laundry basket",
  "department store receipt",
  "raincoat pocket",
  "school gymnasium",
  "rice cooker lid",
  "passport counter",
  "elevator button",
  "hospital waiting room",
  "winter scarf",
  "bookstore shelf",
  "crosswalk signal",
];

function cleanJpInline(text: string): string {
  return String(text || "").replace(/\[[^\]]+\]/g, "");
}

function hashStoryId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0;
  }
  return h;
}

function sharesMeaningToken(a: string, b: string): boolean {
  const tokA = a
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 3);
  const tokB = new Set(
    b
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 3)
  );
  return tokA.some((t) => tokB.has(t));
}

function pickBestMatchingSentence(
  sentences: DokkaiSentence[],
  targetText: string,
  fallbackIndex = 0
): DokkaiSentence | undefined {
  if (!sentences.length) return undefined;
  const words = targetText
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 4);
  let best = sentences[Math.min(fallbackIndex, sentences.length - 1)];
  let bestScore = -1;
  for (const s of sentences) {
    const hay = `${s.en} ${s.romaji}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (hay.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best;
}

function pickVocabDistractors(
  targetMeaning: string,
  forbiddenMeanings: string[],
  seedHash: number,
  count = 3
): string[] {
  const picked: string[] = [];
  const len = VOCAB_DISTRACTOR_POOL.length;
  for (let i = 0; i < len && picked.length < count; i += 1) {
    const candidate = VOCAB_DISTRACTOR_POOL[(seedHash + i * 5) % len];
    if (
      sharesMeaningToken(candidate, targetMeaning) ||
      forbiddenMeanings.some((m) => sharesMeaningToken(candidate, m))
    ) {
      continue;
    }
    if (!picked.includes(candidate)) {
      picked.push(candidate);
    }
  }
  return picked;
}

function rotateWithAnswer(
  correct: string,
  distractors: string[],
  slotSeed: number
): { options: string[]; answerIndex: number } {
  const all = [correct, ...distractors];
  const answerIndex = Math.abs(slotSeed) % all.length;
  const options = [...distractors];
  options.splice(answerIndex, 0, correct);
  return { options, answerIndex };
}

function buildHandcraftedMcqs(
  input: StoryInput,
  sentences: DokkaiSentence[],
  pages: DokkaiPage[]
): DokkaiMcq[] {
  const h = hashStoryId(input.id);
  const correctOpt = input.options[input.answerIndex] || input.options[0] || "";
  const matchedSentence = pickBestMatchingSentence(
    sentences,
    `${input.question} ${correctOpt}`,
    Math.max(0, sentences.length - 1)
  );

  const mcqs: DokkaiMcq[] = [
    {
      id: `${input.id}-q1`,
      question: input.question,
      options: input.options,
      answerIndex: input.answerIndex,
      explanationRomaji: matchedSentence
        ? `Passage: "${matchedSentence.romaji}"`
        : "Check the main paragraph details carefully.",
      explanationEn: matchedSentence?.en,
    },
  ];

  const allVocab = pages.flatMap((p) => p.vocabNotes || []);
  const uniqueVocab: DokkaiVocabNote[] = [];
  for (const v of allVocab) {
    if (!uniqueVocab.some((u) => u.word === v.word || sharesMeaningToken(u.meaning, v.meaning))) {
      uniqueVocab.push(v);
    }
  }

  const forbidden = uniqueVocab.map((v) => v.meaning);
  if (uniqueVocab[0]) {
    const v0 = uniqueVocab[0];
    const stem = cleanJpInline(v0.word).slice(0, 2);
    const v0Sent =
      sentences.find((s) => cleanJpInline(s.jp).includes(stem)) || sentences[0];
    const dist0 = pickVocabDistractors(v0.meaning, forbidden, h + 1, 3);
    const rot0 = rotateWithAnswer(v0.meaning, dist0, h + 1);
    mcqs.push({
      id: `${input.id}-q2`,
      question: `In the passage, what does 「${v0.word}」 (${v0.reading}) mean?`,
      options: rot0.options,
      answerIndex: rot0.answerIndex,
      explanationRomaji: v0Sent
        ? `「${v0.word}」 (${v0.reading}) means "${v0.meaning}". Context: ${v0Sent.romaji}`
        : `「${v0.word}」 (${v0.reading}) means "${v0.meaning}".`,
      explanationEn: v0Sent ? `Context meaning: ${v0Sent.en}` : undefined,
    });
  }

  if (uniqueVocab[1]) {
    const v1 = uniqueVocab[Math.min(uniqueVocab.length - 1, Math.max(1, Math.floor(uniqueVocab.length / 2)))];
    const stem1 = cleanJpInline(v1.word).slice(0, 2);
    const v1Sent =
      sentences.find((s) => cleanJpInline(s.jp).includes(stem1)) ||
      sentences[Math.floor(sentences.length / 2)] ||
      sentences[0];
    const dist1 = pickVocabDistractors(v1.meaning, forbidden, h + 7, 3);
    const rot1 = rotateWithAnswer(v1.meaning, dist1, h + 2);
    mcqs.push({
      id: `${input.id}-q3`,
      question: `According to the text, what is the meaning of 「${v1.word}」 (${v1.reading})?`,
      options: rot1.options,
      answerIndex: rot1.answerIndex,
      explanationRomaji: v1Sent
        ? `「${v1.word}」 (${v1.reading}) means "${v1.meaning}". Context: ${v1Sent.romaji}`
        : `「${v1.word}」 (${v1.reading}) means "${v1.meaning}".`,
      explanationEn: v1Sent ? `Context meaning: ${v1Sent.en}` : undefined,
    });
  }

  return mcqs;
}

export function createStory(input: StoryInput): DokkaiPassage {
  const pages: DokkaiPage[] = input.pages.map((page, idx) => ({
    ...page,
    pageNumber: idx + 1,
  }));
  const sentences = pages.flatMap((p) => p.sentences);
  const mcqs =
    input.mcqs && input.mcqs.length > 0
      ? input.mcqs
      : HANDCRAFTED_JFT_MCQS[input.id] ||
        buildHandcraftedMcqs(input, sentences, pages);

  return {
    ...input,
    pages,
    sentences,
    mcqs,
  };
}

export interface LangTerm {
  jp: string;
  ro: string;
  en: string;
  ur: string;
  sd: string;
}

export interface CompactStorySeed {
  id: string;
  titleJp: string;
  titleEn: string;
  description: string;
  genres: [string, string];
  theme: AnimeSceneKey;
  arc: 0 | 1 | 2 | 3;
  time: LangTerm;
  hero: LangTerm;
  place: LangTerm;
  focus: LangTerm;
  action: LangTerm;
  quote: LangTerm;
  closing: LangTerm;
  vocab: [string, string, string][];
  question: string;
  correct: string;
  wrongA: string;
  wrongB: string;
}

function buildN5Pages(seed: CompactStorySeed): Array<Omit<DokkaiPage, "pageNumber">> {
  const { time, hero, place, focus, action, quote, closing, vocab, arc } = seed;
  const v1 = vocab.slice(0, 2).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));
  const v2 = vocab.slice(2, 4).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));
  const v3 = vocab.slice(4, 6).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));

  if (arc === 0) {
    return [
      {
        heading: "Arrival",
        sentences: [
          {
            jp: `${time.jp}、${hero.jp}は${place.jp}へ行[い]きました。`,
            romaji: `${time.ro}, ${hero.ro} wa ${place.ro} e ikimashita.`,
            en: `${time.en}, ${hero.en} went to ${place.en}.`,
            ur: `${time.ur}، ${hero.ur} ${place.ur} گئے۔`,
            sd: `${time.sd}، ${hero.sd} ${place.sd} ويا.`,
          },
          {
            jp: `そこで${focus.jp}を見[み]て、とてもうれしい気持[きも]ちになりました。`,
            romaji: `Soko de ${focus.ro} wo mite, totemo ureshii kimochi ni narimashita.`,
            en: `Seeing ${focus.en} there made them feel very happy.`,
            ur: `وہاں ${focus.ur} دیکھ کر دل بہت خوش ہوا۔`,
            sd: `اتي ${focus.sd} ڏسي دل تمام خوش ٿي وئي.`,
          },
        ],
        vocabNotes: v1,
      },
      {
        heading: "A Quiet Moment",
        sentences: [
          {
            jp: `${action.jp}。`,
            romaji: `${action.ro}.`,
            en: `${action.en}.`,
            ur: `${action.ur}۔`,
            sd: `${action.sd}.`,
          },
          {
            jp: `そして「${quote.jp}」と笑[わら]って言[い]いました。`,
            romaji: `Soshite "${quote.ro}" to waratte iimashita.`,
            en: `Then they smiled and said, "${quote.en}"`,
            ur: `پھر مسکرا کر کہا، "${quote.ur}"`,
            sd: `پوءِ مسڪرائي چيائون، "${quote.sd}"`,
          },
        ],
        vocabNotes: v2,
      },
      {
        heading: "Warm Memory",
        sentences: [
          {
            jp: `${closing.jp}。`,
            romaji: `${closing.ro}.`,
            en: `${closing.en}.`,
            ur: `${closing.ur}۔`,
            sd: `${closing.sd}.`,
          },
          {
            jp: `また今度[こんど]もゆっくり来[き]たいと思[おも]いました。`,
            romaji: `Mata kondo mo yukkuri kitai to omoimashita.`,
            en: `They thought they would love to come back slowly next time too.`,
            ur: `انہوں نے سوچا کہ اگلی بار بھی آرام سے ضرور آئیں گے۔`,
            sd: `هنن سوچيو ته ايندڙ ڀيري به آرام سان ضرور اينداسين.`,
          },
        ],
        vocabNotes: v3.length ? v3 : v1,
      },
    ];
  }

  if (arc === 1) {
    return [
      {
        heading: "Morning Step",
        sentences: [
          {
            jp: `${time.jp}、${place.jp}は静[しず]かできれいでした。`,
            romaji: `${time.ro}, ${place.ro} wa shizuka de kirei deshita.`,
            en: `${time.en}, ${place.en} was quiet and pretty.`,
            ur: `${time.ur}، ${place.ur} پرسکون اور خوبصورت تھا۔`,
            sd: `${time.sd}، ${place.sd} پرامن ۽ سهڻو هو.`,
          },
          {
            jp: `${hero.jp}は新[あたら]しい${focus.jp}を楽[たの]しみに待[ま]っていました。`,
            romaji: `${hero.ro} wa atarashii ${focus.ro} wo tanoshimi ni matte imashita.`,
            en: `${hero.en} was looking forward to ${focus.en}.`,
            ur: `${hero.ur} شوق سے ${focus.ur} کا انتظار کر رہے تھے۔`,
            sd: `${hero.sd} شوق سان ${focus.sd} جو انتظار ڪري رهيا هئا.`,
          },
        ],
        vocabNotes: v1,
      },
      {
        heading: "In the Scene",
        sentences: [
          {
            jp: `${action.jp}。`,
            romaji: `${action.ro}.`,
            en: `${action.en}.`,
            ur: `${action.ur}۔`,
            sd: `${action.sd}.`,
          },
          {
            jp: `${hero.jp}は心[こころ]の中[なか]で「${quote.jp}」と言い[い]いました。`,
            romaji: `${hero.ro} wa kokoro no naka de "${quote.ro}" to iimashita.`,
            en: `${hero.en} quietly thought, "${quote.en}"`,
            ur: `${hero.ur} نے دل میں کہا، "${quote.ur}"`,
            sd: `${hero.sd} دل ۾ چيو، "${quote.sd}"`,
          },
        ],
        vocabNotes: v2,
      },
      {
        heading: "Heading Home",
        sentences: [
          {
            jp: `${closing.jp}。`,
            romaji: `${closing.ro}.`,
            en: `${closing.en}.`,
            ur: `${closing.ur}۔`,
            sd: `${closing.sd}.`,
          },
          {
            jp: `今日[きょう]はとてもいい一[いち]日[にち]になりました。`,
            romaji: `Kyou wa totemo ii ichinichi ni narimashita.`,
            en: `Today turned into a really wonderful day.`,
            ur: `آج کا دن بہت ہی اچھا گزر گیا۔`,
            sd: `اڄ جو ڏينهن تمام سٺو گذريو.`,
          },
        ],
        vocabNotes: v3.length ? v3 : v1,
      },
    ];
  }

  if (arc === 2) {
    return [
      {
        heading: "At the Door",
        sentences: [
          {
            jp: `${time.jp}、${hero.jp}は友達[ともだち]と${place.jp}で会[あ]いました。`,
            romaji: `${time.ro}, ${hero.ro} wa tomodachi to ${place.ro} de aimashita.`,
            en: `${time.en}, ${hero.en} met a friend at ${place.en}.`,
            ur: `${time.ur}، ${hero.ur} نے دوست سے ${place.ur} پر ملاقات کی۔`,
            sd: `${time.sd}، ${hero.sd} دوست سان ${place.sd} تي مليا.`,
          },
          {
            jp: `二人[ふたり]は一緒[いっしょ]に${focus.jp}を見[み]つけました。`,
            romaji: `Futari wa issho ni ${focus.ro} wo mitsukemashita.`,
            en: `The two of them found ${focus.en} together.`,
            ur: `دونوں نے مل کر ${focus.ur} ڈھونڈ لیا۔`,
            sd: `ٻنهي گڏجي ${focus.sd} ڳولي لڌو.`,
          },
        ],
        vocabNotes: v1,
      },
      {
        heading: "Shared Smile",
        sentences: [
          {
            jp: `${action.jp}。`,
            romaji: `${action.ro}.`,
            en: `${action.en}.`,
            ur: `${action.ur}۔`,
            sd: `${action.sd}.`,
          },
          {
            jp: `友達[ともだち]も「${quote.jp}」と喜[よろこ]びました。`,
            romaji: `Tomodachi mo "${quote.ro}" to yorokobimashita.`,
            en: `The friend also cheered, "${quote.en}"`,
            ur: `دوست نے بھی خوشی سے کہا، "${quote.ur}"`,
            sd: `دوست به خوشيءَ مان چيو، "${quote.sd}"`,
          },
        ],
        vocabNotes: v2,
      },
      {
        heading: "Peaceful Evening",
        sentences: [
          {
            jp: `${closing.jp}。`,
            romaji: `${closing.ro}.`,
            en: `${closing.en}.`,
            ur: `${closing.ur}۔`,
            sd: `${closing.sd}.`,
          },
          {
            jp: `「また明日[あした]ね」と言[い]って帰[かえ]りました。`,
            romaji: `"Mata ashita ne" to itte kaerimashita.`,
            en: `They said "See you tomorrow" and went home.`,
            ur: `"کل پھر ملیں گے" کہہ کر گھر لوٹ آئے۔`,
            sd: `"سڀاڻي وري ملنداسين" چئي گهر موٽي آيا.`,
          },
        ],
        vocabNotes: v3.length ? v3 : v1,
      },
    ];
  }

  return [
    {
      heading: "First Glance",
      sentences: [
        {
          jp: `今日[きょう]、${hero.jp}は${time.jp}に${place.jp}へ出[で]かけました。`,
          romaji: `Kyou, ${hero.ro} wa ${time.ro} ni ${place.ro} e dekakemashita.`,
          en: `Today, ${hero.en} went out to ${place.en} (${time.en}).`,
          ur: `آج ${hero.ur} ${time.ur} ${place.ur} کے لیے نکلے۔`,
          sd: `اڄ ${hero.sd} ${time.sd} ${place.sd} ڏانهن نڪتا.`,
        },
        {
          jp: `やさしい風[かぜ]が吹[ふ]いて、${focus.jp}が光[ひか]っていました。`,
          romaji: `Yasashii kaze ga fuite, ${focus.ro} ga hikatte imashita.`,
          en: `A gentle breeze blew, and ${focus.en} sparkled softly.`,
          ur: `ہلکی ہوا چل رہی تھی اور ${focus.ur} چمک رہا تھا۔`,
          sd: `مٺي هير گهلي رهي هئي ۽ ${focus.sd} چمڪي رهيو هو.`,
        },
      ],
      vocabNotes: v1,
    },
    {
      heading: "Story Moment",
      sentences: [
        {
          jp: `${action.jp}。`,
          romaji: `${action.ro}.`,
          en: `${action.en}.`,
          ur: `${action.ur}۔`,
          sd: `${action.sd}.`,
        },
        {
          jp: `まわりの人[ひと]も「${quote.jp}」と話[はな]していました。`,
          romaji: `Mawari no hito mo "${quote.ro}" to hanashite imashita.`,
          en: `People nearby were also saying, "${quote.en}"`,
          ur: `آس پاس کے لوگ بھی کہہ رہے تھے، "${quote.ur}"`,
          sd: `آس پاس جا ماڻهو به چئي رهيا هئا، "${quote.sd}"`,
        },
      ],
      vocabNotes: v2,
    },
    {
      heading: "Gentle Close",
      sentences: [
        {
          jp: `${closing.jp}。`,
          romaji: `${closing.ro}.`,
          en: `${closing.en}.`,
          ur: `${closing.ur}۔`,
          sd: `${closing.sd}.`,
        },
        {
          jp: `ノートに小[ちい]さな思い出[おもいで]を書[か]きました。`,
          romaji: `Nooto ni chiisana omoide wo kakimashita.`,
          en: `They wrote down that little memory in their notebook.`,
          ur: `انہوں نے یہ خوبصورت یاد اپنی ڈائری میں لکھ لی۔`,
          sd: `هنن اها سٺي ياد پنهنجي ڊائريءَ ۾ لکي ڇڏي.`,
        },
      ],
      vocabNotes: v3.length ? v3 : v1,
    },
  ];
}

function buildN4Pages(seed: CompactStorySeed): Array<Omit<DokkaiPage, "pageNumber">> {
  const { time, hero, place, focus, action, quote, closing, vocab, arc } = seed;
  const v1 = vocab.slice(0, 2).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));
  const v2 = vocab.slice(2, 4).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));
  const v3 = vocab.slice(4, 6).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));

  if (arc === 0) {
    return [
      {
        heading: "Setting Out",
        sentences: [
          {
            jp: `${time.jp}、${hero.jp}は${place.jp}へ行[い]ってみることにしました。`,
            romaji: `${time.ro}, ${hero.ro} wa ${place.ro} e itte miru koto ni shimashita.`,
            en: `${time.en}, ${hero.en} decided to try visiting ${place.en}.`,
            ur: `${time.ur}، ${hero.ur} نے ${place.ur} جا کر دیکھنے کا فیصلہ کیا۔`,
            sd: `${time.sd}، ${hero.sd} ${place.sd} وڃي ڏسڻ جو فيصلو ڪيو.`,
          },
          {
            jp: `ずっと前[まえ]から${focus.jp}を見[み]たかったからです。`,
            romaji: `Zutto mae kara ${focus.ro} wo mitakatta kara desu.`,
            en: `It was because they had wanted to see ${focus.en} for a long time.`,
            ur: `کیونکہ وہ کافی عرصے سے ${focus.ur} دیکھنا چاہتے تھے۔`,
            sd: `ڇاڪاڻ ته هو گهڻي وقت کان ${focus.sd} ڏسڻ چاهيندا هئا.`,
          },
        ],
        vocabNotes: v1,
      },
      {
        heading: "Discovery",
        sentences: [
          {
            jp: `${action.jp}。`,
            romaji: `${action.ro}.`,
            en: `${action.en}.`,
            ur: `${action.ur}۔`,
            sd: `${action.sd}.`,
          },
          {
            jp: `案内[あんない]の人[ひと]が「${quote.jp}」と優[やさ]しく教[おし]えてくれました。`,
            romaji: `Annai no hito ga "${quote.ro}" to yasashiku oshiete kuremashita.`,
            en: `The guide kindly explained, "${quote.en}"`,
            ur: `گائیڈ نے نرمی سے بتایا، "${quote.ur}"`,
            sd: `گائيڊ نرميءَ سان سمجهايو، "${quote.sd}"`,
          },
        ],
        vocabNotes: v2,
      },
      {
        heading: "New Appreciation",
        sentences: [
          {
            jp: `${closing.jp}。`,
            romaji: `${closing.ro}.`,
            en: `${closing.en}.`,
            ur: `${closing.ur}۔`,
            sd: `${closing.sd}.`,
          },
          {
            jp: `写真[しゃしん]を撮[と]りながら、季節[きせつ]の変化[へんか]を感[かん]じました。`,
            romaji: `Shashin wo torinagara, kisetsu no henka wo kanjimashita.`,
            en: `While taking photos, they felt the subtle change of the season.`,
            ur: `تصویریں بناتے ہوئے انہوں نے موسم کی تبدیلی محسوس کی۔`,
            sd: `تصويرون ڪڍندي هنن موسم جي تبديلي محسوس ڪئي.`,
          },
        ],
        vocabNotes: v3.length ? v3 : v1,
      },
    ];
  }

  if (arc === 1) {
    return [
      {
        heading: "Unexpected Turn",
        sentences: [
          {
            jp: `${time.jp}、${hero.jp}は${place.jp}の前[まえ]を通[とお]りかかりました。`,
            romaji: `${time.ro}, ${hero.ro} wa ${place.ro} no mae wo toorikakarimashita.`,
            en: `${time.en}, ${hero.en} happened to pass right by ${place.en}.`,
            ur: `${time.ur}، ${hero.ur} اتفاق سے ${place.ur} کے سامنے سے گزرے۔`,
            sd: `${time.sd}، ${hero.sd} اتفاق سان ${place.sd} اڳيان گذريا.`,
          },
          {
            jp: `忙[いそが]しい毎日[まいにち]でも、${focus.jp}のおかげで気持[きも]ちが軽[かる]くなります。`,
            romaji: `Isogashii mainichi demo, ${focus.ro} no okage de kimochi ga karuku narimasu.`,
            en: `Even during busy days, ${focus.en} makes their heart feel lighter.`,
            ur: `مصروف دنوں میں بھی ${focus.ur} کی وجہ سے دل ہلکا ہو جاتا ہے۔`,
            sd: `مصروف ڏينهن ۾ به ${focus.sd} سبب دل هلڪي ٿي ويندي آهي.`,
          },
        ],
        vocabNotes: v1,
      },
      {
        heading: "Closer Look",
        sentences: [
          {
            jp: `${action.jp}。`,
            romaji: `${action.ro}.`,
            en: `${action.en}.`,
            ur: `${action.ur}۔`,
            sd: `${action.sd}.`,
          },
          {
            jp: `思[おも]わず「${quote.jp}」と声[こえ]に出[だ]してしまいました。`,
            romaji: `Omowazu "${quote.ro}" to koe ni dashite shimaimashita.`,
            en: `Without thinking, they said aloud, "${quote.en}"`,
            ur: `بے ساختہ ان کے منہ سے نکل گیا، "${quote.ur}"`,
            sd: `بي اختيار سندن واتان نڪري ويو، "${quote.sd}"`,
          },
        ],
        vocabNotes: v2,
      },
      {
        heading: "Evening Reflection",
        sentences: [
          {
            jp: `${closing.jp}。`,
            romaji: `${closing.ro}.`,
            en: `${closing.en}.`,
            ur: `${closing.ur}۔`,
            sd: `${closing.sd}.`,
          },
          {
            jp: `明日[あした]も頑張[がんば]れそうな気[き]がしてきました。`,
            romaji: `Ashita mo ganbaresou na ki ga shite kimashita.`,
            en: `They started feeling ready to do their best tomorrow too.`,
            ur: `محسوس ہوا کہ کل بھی نئے جوش سے محنت کر سکیں گے۔`,
            sd: `لڳو ته سڀاڻي به نئين جذبي سان محنت ڪري سگهندس.`,
          },
        ],
        vocabNotes: v3.length ? v3 : v1,
      },
    ];
  }

  return [
    {
      heading: "Careful Plan",
      sentences: [
        {
          jp: `${time.jp}、${hero.jp}は遅[おく]れないように早[はや]めに${place.jp}へ着[つ]きました。`,
          romaji: `${time.ro}, ${hero.ro} wa okurenai you ni hayame ni ${place.ro} e tsukimashita.`,
          en: `${time.en}, ${hero.en} arrived early at ${place.en} so as not to be late.`,
          ur: `${time.ur}، ${hero.ur} دیر سے بچنے کے لیے جلدی ${place.ur} پہنچ گئے۔`,
          sd: `${time.sd}، ${hero.sd} دير کان بچڻ لاءِ سوير ${place.sd} پهچي ويا.`,
        },
        {
          jp: `今日[きょう]は特別[とくべつ]な${focus.jp}を体験[たいけん]する日[ひ]だったのです。`,
          romaji: `Kyou wa tokubetsu na ${focus.ro} wo taiken suru hi datta no desu.`,
          en: `Today was the special day to experience ${focus.en}.`,
          ur: `آج خاص ${focus.ur} کا تجربہ کرنے کا دن تھا۔`,
          sd: `اڄ خاص ${focus.sd} جو تجربو ڪرڻ جو ڏينهن هو.`,
        },
      ],
      vocabNotes: v1,
    },
    {
      heading: "Shared Effort",
      sentences: [
        {
          jp: `${action.jp}。`,
          romaji: `${action.ro}.`,
          en: `${action.en}.`,
          ur: `${action.ur}۔`,
          sd: `${action.sd}.`,
        },
        {
          jp: `先輩[せんぱい]が「${quote.jp}」と笑[わら]いながら手伝[てつだ]ってくれました。`,
          romaji: `Senpai ga "${quote.ro}" to warainagara tetsudatte kuremashita.`,
          en: `A senior helper laughed and helped while saying, "${quote.en}"`,
          ur: `سینئر نے مسکراتے ہوئے مدد کی اور کہا، "${quote.ur}"`,
          sd: `سينيئر کلندي مدد ڪئي ۽ چيو، "${quote.sd}"`,
        },
      ],
      vocabNotes: v2,
    },
    {
      heading: "Lesson Kept",
      sentences: [
        {
          jp: `${closing.jp}。`,
          romaji: `${closing.ro}.`,
          en: `${closing.en}.`,
          ur: `${closing.ur}۔`,
          sd: `${closing.sd}.`,
        },
        {
          jp: `日本[にほん]での暮[く]らしが少[すこ]しずつ自分[じぶん]のものになってきました。`,
          romaji: `Nihon de no kurashi ga sukoshizutsu jibun no mono ni natte kimashita.`,
          en: `Life in Japan gradually began to feel truly their own.`,
          ur: `جاپان کی زندگی آہستہ آہستہ اپنی سی لگنے لگی۔`,
          sd: `جاپان جي زندگي آهستي آهستي پنهنجي لڳڻ لڳي.`,
        },
      ],
      vocabNotes: v3.length ? v3 : v1,
    },
  ];
}

function buildN3Pages(seed: CompactStorySeed): Array<Omit<DokkaiPage, "pageNumber">> {
  const { time, hero, place, focus, action, quote, closing, vocab, arc } = seed;
  const v1 = vocab.slice(0, 2).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));
  const v2 = vocab.slice(2, 4).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));
  const v3 = vocab.slice(4, 6).map(([word, reading, meaning]): DokkaiVocabNote => ({
    word,
    reading,
    meaning,
  }));

  if (arc === 0) {
    return [
      {
        heading: "Context & Observation",
        sentences: [
          {
            jp: `${time.jp}、${hero.jp}は${place.jp}を訪[おとず]れ、地域[ちいき]の人々[ひとびと]と${focus.jp}について語[かた]り合[あ]いました。`,
            romaji: `${time.ro}, ${hero.ro} wa ${place.ro} wo otozure, chiiki no hitobito to ${focus.ro} ni tsuite katariaimashita.`,
            en: `${time.en}, ${hero.en} visited ${place.en} and spoke with locals about ${focus.en}.`,
            ur: `${time.ur}، ${hero.ur} نے ${place.ur} کا دورہ کیا اور مقامی لوگوں سے ${focus.ur} کے بارے میں بات کی۔`,
            sd: `${time.sd}، ${hero.sd} ${place.sd} گهمڻ ويا ۽ مقامي ماڻهن سان ${focus.sd} بابت ڳالهه ٻولهه ڪئي.`,
          },
          {
            jp: `表面[ひょうめん]だけでは分[わ]からない工夫[くふう]が、あちこちに残[のこ]っていました。`,
            romaji: `Hyoumen dake de wa wakaranai kufuu ga, achikochi ni nokotte imashita.`,
            en: `Clever craftsmanship not visible at first glance remained everywhere.`,
            ur: `بظاہر نظر نہ آنے والی باریک مہارت ہر کونے میں موجود تھی۔`,
            sd: `ٻاهران نظر نه ايندڙ سگهڙائپ هر هنڌ موجود هئي.`,
          },
        ],
        vocabNotes: v1,
      },
      {
        heading: "The Turning Insight",
        sentences: [
          {
            jp: `${action.jp}。`,
            romaji: `${action.ro}.`,
            en: `${action.en}.`,
            ur: `${action.ur}۔`,
            sd: `${action.sd}.`,
          },
          {
            jp: `担当者[たんとうしゃ]は「${quote.jp}」と微笑[ほほえ]みながら説明[せつめい]してくれました。`,
            romaji: `Tantousha wa "${quote.ro}" to hohoeminagara setsumei shite kuremashita.`,
            en: `Smiling, the person in charge explained, "${quote.en}"`,
            ur: `منتظم نے مسکراتے ہوئے وضاحت کی، "${quote.ur}"`,
            sd: `منتظم مرڪندي سمجهايو، "${quote.sd}"`,
          },
        ],
        vocabNotes: v2,
      },
      {
        heading: "Lasting Perspective",
        sentences: [
          {
            jp: `${closing.jp}。`,
            romaji: `${closing.ro}.`,
            en: `${closing.en}.`,
            ur: `${closing.ur}۔`,
            sd: `${closing.sd}.`,
          },
          {
            jp: `効率[こうりつ]ばかりを求[もと]める毎日[まいにち]を見直[みなお]すきっかけになったようです。`,
            romaji: `Kouritsu bakari wo motomeru mainichi wo minaosu kikkake ni natta you desu.`,
            en: `It became a chance to rethink days spent chasing only efficiency.`,
            ur: `یہ صرف رفتار کے پیچھے دوڑنے والے معمول پر دوبارہ غور کرنے کا موقع بن گیا۔`,
            sd: `اهو رڳو تيزيءَ پٺيان ڊوڙندڙ معمول تي نئين سر غور ڪرڻ جو موقعو بڻجي ويو.`,
          },
        ],
        vocabNotes: v3.length ? v3 : v1,
      },
    ];
  }

  return [
    {
      heading: "Setting the Stage",
      sentences: [
        {
          jp: `${time.jp}、${hero.jp}は${place.jp}で${focus.jp}に取[と]り組[く]むようにしていました。`,
          romaji: `${time.ro}, ${hero.ro} wa ${place.ro} de ${focus.ro} ni torikumu you ni shite imashita.`,
          en: `${time.en}, ${hero.en} made a habit of working on ${focus.en} at ${place.en}.`,
          ur: `${time.ur}، ${hero.ur} نے ${place.ur} میں ${focus.ur} پر باقاعدگی سے توجہ دینے کی کوشش کی۔`,
          sd: `${time.sd}، ${hero.sd} ${place.sd} تي ${focus.sd} تي باقاعدگي سان ڌيان ڏيڻ جي ڪوشش ڪئي.`,
        },
        {
          jp: `最初[さいしょ]は簡単[かんたん]なわけではないと感じ[かん]じていたのです。`,
          romaji: `Saisho wa kantan na wake de wa nai to kanjite ita no desu.`,
          en: `At first, they felt that it was by no means simple.`,
          ur: `شروع میں انہیں لگا کہ یہ کام بالکل آسان نہیں ہے۔`,
          sd: `شروع ۾ کين محسوس ٿيو ته اهو ڪم بلڪل آسان ناهي.`,
        },
      ],
      vocabNotes: v1,
    },
    {
      heading: "Deepening Craft",
      sentences: [
        {
          jp: `${action.jp}。`,
          romaji: `${action.ro}.`,
          en: `${action.en}.`,
          ur: `${action.ur}۔`,
          sd: `${action.sd}.`,
        },
        {
          jp: `仲間[なかま]の一人[ひとり]が「${quote.jp}」と励[はげ]ましてくれたおかげで自信[じしん]が湧[わ]きました。`,
          romaji: `Nakama no hitori ga "${quote.ro}" to hagemashite kureta okage de jishin ga wakimashita.`,
          en: `Thanks to a colleague encouraging them with "${quote.en}", confidence welled up.`,
          ur: `ایک ساتھی کے "${quote.ur}" کہہ کر حوصلہ بڑھانے کی بدولت اعتماد جاگ اٹھا۔`,
          sd: `هڪ ساٿيءَ جي "${quote.sd}" چئي همت ڏيارڻ سبب اعتماد وڌي ويو.`,
        },
      ],
      vocabNotes: v2,
    },
    {
      heading: "Quiet Resolution",
      sentences: [
        {
          jp: `${closing.jp}。`,
          romaji: `${closing.ro}.`,
          en: `${closing.en}.`,
          ur: `${closing.ur}۔`,
          sd: `${closing.sd}.`,
        },
        {
          jp: `小[ちい]さな積[つ]み重[かさ]ねが確[たし]かな実[みの]りにつながることを実感[じっかん]しました。`,
          romaji: `Chiisana tsumikasane ga tashika na minori ni tsunagaru koto wo jikkan shimashita.`,
          en: `They truly realized how small steady steps lead to real results.`,
          ur: `انہوں نے دل سے محسوس کیا کہ چھوٹی مستقل کوششیں بڑی کامیابی لاتی ہیں۔`,
          sd: `هنن دل سان محسوس ڪيو ته ننڍيون مسلسل ڪوششون پڪي ڪاميابي تائين پهچائين ٿيون.`,
        },
      ],
      vocabNotes: v3.length ? v3 : v1,
    },
  ];
}

const TIME_JP_POOL: Array<{ jp: string; en: string; urRo: string }> = [
  { jp: "晴[は]れた 朝[あさ]", en: "On a sunny morning", urRo: "ek dhoop wali roshan subah ko" },
  { jp: "春[はる]の 午後[ごご]", en: "On a spring afternoon", urRo: "bahar ki dopahar ko" },
  { jp: "雨[あめ]の 夕方[ゆうがた]", en: "On a rainy evening", urRo: "barish wali shaam ko" },
  { jp: "土曜日[どようび]の 昼[ひる]", en: "At Saturday noon", urRo: "hafte ki dopahar ko" },
  { jp: "日曜日[にちようび]の 朝[あさ]", en: "On Sunday morning", urRo: "itwar ki subah ko" },
  { jp: "秋[あき]の 涼[すず]しい 日[ひ]", en: "On a cool autumn day", urRo: "khizan ke khushgawar thande din" },
  { jp: "静[しず]かな 夜[よる]", en: "On a quiet night", urRo: "ek pursukoon raat ko" },
  { jp: "夏[なつ]の 夕方[ゆうがた]", en: "On a summer evening", urRo: "garmiyon ki shaam ko" },
  { jp: "冬[ふゆ]の 寒[さむ]い 朝[あさ]", en: "On a cold winter morning", urRo: "sardiyon ki thandi subah ko" },
  { jp: "放課後[ほうかご]", en: "After school", urRo: "school ki chhutti ke baad" },
  { jp: "仕事[しごと]の 帰[かえ]り道[みち]", en: "On the way home from work", urRo: "kaam se wapsi ke raste mein" },
  { jp: "金曜日[きんようび]の 夜[よる]", en: "On Friday night", urRo: "jummay ki raat ko" },
  { jp: "連休[れんきゅう]の 初日[しょにち]", en: "On the first day of the holiday", urRo: "chhuttiyon ke pehle din" },
  { jp: "夕焼[ゆうや]けの 時間[じかん]", en: "During golden sunset hour", urRo: "ghuroob-e-aftab ke sunehri waqt" },
  { jp: "朝[あさ] 早[はや]く", en: "Early in the morning", urRo: "subah sawere" },
  { jp: "昼休[ひるやす]み", en: "During lunch break", urRo: "dopahar ke waqfay mein" },
];

const TIME_UR_RO_MAP = new Map<string, string>(
  TIME_JP_POOL.map((t) => [t.en, t.urRo])
);

const ACTION_JP_POOL: Array<{ jp: string; avoid: string[] }> = [
  { jp: "銀行[ぎんこう]で お金[かね]を おろしました。", avoid: ["bank", "money", "yen", "銀行", "お金"] },
  { jp: "郵便局[ゆうびんきょく]で 小包[こづつみ]を 出[だ]しました。", avoid: ["post", "mail", "package", "stamp", "郵便"] },
  { jp: "歯医者[はいしゃ]の 予約[よやく]を とりました。", avoid: ["dentist", "clinic", "hospital", "tooth", "歯", "病院"] },
  { jp: "スーパーで りんごを 五個[ごこ] 買[か]いました。", avoid: ["supermarket", "apple", "fruit", "buy", "買い物", "スーパー"] },
  { jp: "部屋[へや]の 窓[まど]を 全部[ぜんぶ] 拭[ふ]きました。", avoid: ["room", "window", "clean", "wipe", "窓", "掃除"] },
  { jp: "空港[くうこう]で 友達[ともだち]を 見送[みおく]りました。", avoid: ["airport", "flight", "plane", "friend", "空港", "友達"] },
  { jp: "体育館[たいいくかん]で バレーボールを しました。", avoid: ["gym", "volleyball", "sport", "ball", "体育館"] },
  { jp: "市役所[しやくしょ]で 住民票[じゅうみんひょう]を もらいました。", avoid: ["city", "hall", "paper", "form", "市役所"] },
  { jp: "クリーニング店[てん]へ コートを 持[も]っていきました。", avoid: ["coat", "laundry", "clean", "クリーニング"] },
  { jp: "薬局[やっきょく]で かぜ薬[ぐすり]を 買[か]いました。", avoid: ["pharmacy", "medicine", "cold", "sick", "薬"] },
  { jp: "動物園[どうぶつえん]で パンダを 見[み]ました。", avoid: ["zoo", "panda", "animal", "動物園"] },
  { jp: "交番[こうばん]で 道[みち]を 聞[き]きました。", avoid: ["police", "directions", "lost", "道", "交番"] },
  { jp: "プールで 五百[ごひゃく]メートル 泳[およ]ぎました。", avoid: ["pool", "swim", "water", "水泳"] },
  { jp: "時計屋[とけいや]で 腕時計[うでどけい]を 直[なお]しました。", avoid: ["watch", "clock", "repair", "時計"] },
];

const PLACE_JP_POOL: Array<{ jp: string; avoid: string[] }> = [
  { jp: "銀行[ぎんこう]の 窓口[まどぐち]", avoid: ["bank", "銀行"] },
  { jp: "郵便局[ゆうびんきょく]の 前[まえ]", avoid: ["post", "mail", "郵便"] },
  { jp: "市役所[しやくしょ]の ロビー", avoid: ["city", "hall", "市役所"] },
  { jp: "歯医者[はいしゃ]の 待合室[まちあいしつ]", avoid: ["dentist", "clinic", "hospital", "歯", "病院"] },
  { jp: "空港[くうこう]の 展望[てんぼう]デッキ", avoid: ["airport", "plane", "空港"] },
  { jp: "体育館[たいいくかん]の 入口[いりぐち]", avoid: ["gym", "sport", "体育館"] },
  { jp: "動物園[どうぶつえん]の 広場[ひろば]", avoid: ["zoo", "animal", "動物園"] },
  { jp: "薬局[やっきょく]の カウンター", avoid: ["pharmacy", "medicine", "薬", "counter"] },
  { jp: "交番[こうばん]の となり", avoid: ["police", "交番"] },
  { jp: "映画館[えいがかん]の 二階[にかい]", avoid: ["movie", "cinema", "映画"] },
  { jp: "病院[びょういん]の 食堂[しょくどう]", avoid: ["hospital", "clinic", "病院", "食堂"] },
  { jp: "美術館[びじゅつかん]の 庭[にわ]", avoid: ["museum", "art", "美術館"] },
];

const CLOSING_NEG_POOL: Array<{ jp: string; avoid: string[] }> = [
  { jp: "雨[あめ]が 強[つよ]くて 家[いえ]から 出[で]られませんでした。", avoid: ["rain", "umbrella", "home", "雨", "傘"] },
  { jp: "店[みせ]が 休[やす]みで 中[なか]に 入[はい]れませんでした。", avoid: ["shop", "store", "closed", "店", "休"] },
  { jp: "電車[でんしゃ]が 止[と]まって 約束[やくそく]に 遅[おく]れました。", avoid: ["train", "late", "delay", "電車", "遅"] },
  { jp: "具合[ぐあい]が 悪[わる]くなって すぐ 病院[びょういん]へ 行[い]きました。", avoid: ["sick", "hospital", "clinic", "病院"] },
  { jp: "財布[さいふ]を 忘[わす]れて なにも 買[か]えませんでした。", avoid: ["wallet", "money", "buy", "財布", "買"] },
  { jp: "試験[しけん]に 落[お]ちて 一日中[いちにちじゅう] 悲[かな]しかったです。", avoid: ["exam", "test", "fail", "試験"] },
  { jp: "道[みち]に 迷[まよ]って 誰[だれ]にも 会[あ]えませんでした。", avoid: ["lost", "friend", "meet", "道", "迷"] },
  { jp: "仕事[しごと]を 間違[まちが]えて 上司[じょうし]に 叱[しか]られました。", avoid: ["work", "boss", "mistake", "仕事"] },
  { jp: "電話[でんわ]が 壊[こわ]れて 連絡[れんらく]できませんでした。", avoid: ["phone", "call", "電話"] },
  { jp: "大雪[おおゆき]で バスが 一本[いっぽん]も 来[き]ませんでした。", avoid: ["snow", "bus", "雪", "バス"] },
  { jp: "お金[かね]が 足[た]りなくて あきらめて 帰[かえ]りました。", avoid: ["money", "yen", "buy", "お金"] },
  { jp: "カメラを 落[お]として 写真[しゃしん]が 撮[と]れませんでした。", avoid: ["camera", "photo", "写真"] },
];

function timeConflicts(a: string, b: string): boolean {
  const keys = [
    "morning",
    "afternoon",
    "evening",
    "night",
    "noon",
    "lunch",
    "sunset",
    "saturday",
    "sunday",
    "friday",
    "school",
    "work",
    "holiday",
  ];
  const la = a.toLowerCase();
  const lb = b.toLowerCase();
  if (la === lb) return true;
  return keys.some((k) => la.includes(k) && lb.includes(k));
}

function pickTimeJpDistractors(targetTimeEn: string, seedIdx: number): string[] {
  const picked: string[] = [];
  const pickedEn: string[] = [];
  const len = TIME_JP_POOL.length;
  for (let i = 0; i < len && picked.length < 3; i += 1) {
    const cand = TIME_JP_POOL[(seedIdx * 3 + i * 4 + 2) % len];
    if (timeConflicts(cand.en, targetTimeEn)) continue;
    if (pickedEn.some((e) => timeConflicts(cand.en, e))) continue;
    picked.push(cand.jp);
    pickedEn.push(cand.en);
  }
  return picked;
}

function pickSafeJpPool(
  pool: Array<{ jp: string; avoid: string[] }>,
  storyHaystack: string,
  targetCleanJp: string,
  seedIdx: number,
  step: number
): string[] {
  const hay = storyHaystack.toLowerCase();
  const picked: string[] = [];
  const len = pool.length;
  for (let i = 0; i < len && picked.length < 3; i += 1) {
    const cand = pool[(seedIdx * step + i * 3 + 1) % len];
    const cleanCand = cleanJpInline(cand.jp);
    if (cleanCand === targetCleanJp) continue;
    if (cand.avoid.some((k) => hay.includes(k.toLowerCase()))) continue;
    if (!picked.includes(cand.jp)) picked.push(cand.jp);
  }
  if (picked.length < 3) {
    for (const cand of pool) {
      if (picked.length >= 3) break;
      if (cleanJpInline(cand.jp) !== targetCleanJp && !picked.includes(cand.jp)) {
        picked.push(cand.jp);
      }
    }
  }
  return picked;
}

function buildCompactMcqs(
  seed: CompactStorySeed,
  pages: Array<Omit<DokkaiPage, "pageNumber">>,
  idx: number
): DokkaiMcq[] {
  const p1s1 = pages[0]?.sentences[0];
  const storyHaystack = [
    seed.titleEn,
    seed.titleJp,
    seed.description,
    seed.place.en,
    seed.place.jp,
    seed.focus.en,
    seed.focus.jp,
    seed.action.en,
    seed.action.jp,
    seed.closing.en,
    seed.closing.jp,
  ]
    .map(cleanJpInline)
    .join(" ");

  const actionCorrectJp = `${seed.action.jp}。`;
  const actionDistractors = pickSafeJpPool(
    ACTION_JP_POOL,
    storyHaystack,
    cleanJpInline(actionCorrectJp),
    idx,
    5
  );
  const rot1 = rotateWithAnswer(actionCorrectJp, actionDistractors, idx);
  const q1: DokkaiMcq = {
    id: `${seed.id}-q1`,
    question: `${seed.hero.jp}さんは この文章[ぶんしょう]で なにを しましたか。`,
    questionEn: `What did ${seed.hero.en} do in this passage?`,
    options: rot1.options,
    answerIndex: rot1.answerIndex,
    explanationRomaji: `Sahi jawab: ${seed.action.ro}. Passage ke mutabiq ${seed.hero.ro} ne yeh kiya: "${seed.action.ro}" (${seed.action.en}).`,
    explanationEn: `${seed.hero.en}: ${seed.action.en}.`,
  };

  let q2: DokkaiMcq;
  if (idx % 2 === 0) {
    const timeDist = pickTimeJpDistractors(seed.time.en, idx);
    const rot2 = rotateWithAnswer(seed.time.jp, timeDist, idx + 1);
    const timeUrRo = TIME_UR_RO_MAP.get(seed.time.en) || seed.time.en;
    q2 = {
      id: `${seed.id}-q2`,
      question: `${seed.hero.jp}さんの お話[はなし]は いつ の ことですか。`,
      questionEn: `When does ${seed.hero.en}'s passage take place?`,
      options: rot2.options,
      answerIndex: rot2.answerIndex,
      explanationRomaji: `Sahi jawab: ${seed.time.ro} (${timeUrRo}). Passage ke shuru mein likha hai: "${p1s1?.romaji || seed.time.ro}".`,
      explanationEn: p1s1 ? p1s1.en : seed.time.en,
    };
  } else {
    const placeDist = pickSafeJpPool(
      PLACE_JP_POOL,
      storyHaystack,
      cleanJpInline(seed.place.jp),
      idx,
      7
    );
    const rot2 = rotateWithAnswer(seed.place.jp, placeDist, idx + 1);
    q2 = {
      id: `${seed.id}-q2`,
      question: `${seed.hero.jp}さんは どこで（どこへ） 過[す]ごしましたか。`,
      questionEn: `Where did ${seed.hero.en} go or spend time?`,
      options: rot2.options,
      answerIndex: rot2.answerIndex,
      explanationRomaji: `Sahi jawab: ${seed.place.ro}. Passage mein likha hai ke ${seed.hero.ro} ${seed.place.ro} (${seed.place.en}) gaye ya wahan maujood the ("${p1s1?.romaji || seed.place.ro}").`,
      explanationEn: p1s1 ? p1s1.en : seed.place.en,
    };
  }

  const closingCorrectJp = `${seed.closing.jp}。`;
  const closingDist = pickSafeJpPool(
    CLOSING_NEG_POOL,
    storyHaystack,
    cleanJpInline(closingCorrectJp),
    idx,
    3
  );
  const rot3 = rotateWithAnswer(closingCorrectJp, closingDist, idx + 2);
  const q3: DokkaiMcq = {
    id: `${seed.id}-q3`,
    question: `この文章[ぶんしょう]の 内容[ないよう]と 合[あ]っている ものは どれですか。`,
    questionEn: `Which statement matches the content of this passage?`,
    options: rot3.options,
    answerIndex: rot3.answerIndex,
    explanationRomaji: `Sahi jawab: ${seed.closing.ro}. Passage ke aakhir mein bataya gaya hai ke ${seed.closing.en} ("${seed.closing.ro}") — baqi options passage ke mutabiq ghalat hain.`,
    explanationEn: seed.closing.en,
  };

  return [q1, q2, q3];
}

export function buildStoriesFromSeeds(
  level: "N5" | "N4" | "N3",
  seeds: CompactStorySeed[]
): DokkaiPassage[] {
  return seeds.map((seed, idx) => {
    const pages: Array<Omit<DokkaiPage, "pageNumber">> =
      level === "N5"
        ? buildN5Pages(seed)
        : level === "N4"
        ? buildN4Pages(seed)
        : buildN3Pages(seed);

    const rot = idx % 3;
    const options =
      rot === 0
        ? [seed.correct, seed.wrongA, seed.wrongB]
        : rot === 1
        ? [seed.wrongA, seed.correct, seed.wrongB]
        : [seed.wrongA, seed.wrongB, seed.correct];
    const answerIndex = rot;
    const mcqs = buildCompactMcqs(seed, pages, idx);

    return createStory({
      id: seed.id,
      level,
      titleJp: seed.titleJp,
      titleEn: seed.titleEn,
      description: seed.description,
      genres: [...seed.genres],
      animeTheme: seed.theme,
      image: ANIME_SCENES[seed.theme],
      pages,
      question: seed.question,
      options,
      answerIndex,
      mcqs,
    });
  });
}

export type DokkaiSentenceRow = DokkaiSentence;
