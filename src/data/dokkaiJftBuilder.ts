import type {
  AnimeSceneKey,
  DokkaiMcq,
  DokkaiPage,
  DokkaiPassage,
  DokkaiSentence,
  DokkaiVocabNote,
} from "../types/studio";
import { createStory } from "./dokkaiStoryBuilder";
import { ANIME_SCENES } from "./scenes";

export type JftCategory = "notice" | "email" | "flyer" | "everyday" | "form";

/** [jpWithFurigana, romaji, en, ur, sd] */
export type JftLine = [string, string, string, string, string];

/** [word, reading, meaning] */
export type JftVocab = [string, string, string];

/** [qJp, qEn, [opt0, opt1, opt2, opt3], answerIndex, expRo, expEn] */
export type JftMcqTuple = [
  string,
  string,
  [string, string, string, string],
  0 | 1 | 2 | 3,
  string,
  string,
];

/**
 * Compact JFT-Basic Reading passage tuple:
 * [0] id
 * [1] category ("notice" | "email" | "flyer" | "everyday" | "form")
 * [2] titleJp (with furigana)
 * [3] titleEn
 * [4] description (concise summary)
 * [5] genres [g1, g2] (from DOKKAI_GENRES)
 * [6] animeTheme
 * [7] lines (4..7 distinct JftLine items)
 * [8] vocab (3..4 JftVocab items)
 * [9] mcqs (3 JftMcqTuple items)
 */
export type JftPassageTuple = [
  string,
  JftCategory,
  string,
  string,
  string,
  [string, string],
  AnimeSceneKey,
  JftLine[],
  JftVocab[],
  [JftMcqTuple, JftMcqTuple, JftMcqTuple],
];

const CATEGORY_LABELS: Record<JftCategory, string> = {
  notice: "Notice & Rules",
  email: "Email & Message",
  flyer: "Flyer & Schedule",
  everyday: "Everyday Life",
  form: "Form & Guide",
};

export function buildJftPassages(
  level: "N5" | "N4" | "N3",
  rows: JftPassageTuple[]
): DokkaiPassage[] {
  return rows.map((row) => {
    const [
      id,
      category,
      titleJp,
      titleEn,
      description,
      genres,
      animeTheme,
      lines,
      vocab,
      mcqTuples,
    ] = row;

    const sentences: DokkaiSentence[] = lines.map(([jp, romaji, en, ur, sd]) => ({
      jp,
      romaji,
      en,
      ur,
      sd,
    }));

    const vocabNotes: DokkaiVocabNote[] = vocab.map(
      ([word, reading, meaning]) => ({
        word,
        reading,
        meaning,
      })
    );

    const splitAt = sentences.length > 4 ? Math.ceil(sentences.length / 2) : sentences.length;
    const pages: Array<Omit<DokkaiPage, "pageNumber">> =
      splitAt < sentences.length
        ? [
            {
              heading: `${CATEGORY_LABELS[category]} (1/2)`,
              sentences: sentences.slice(0, splitAt),
              vocabNotes: vocabNotes.slice(0, Math.ceil(vocabNotes.length / 2)),
            },
            {
              heading: `${CATEGORY_LABELS[category]} (2/2)`,
              sentences: sentences.slice(splitAt),
              vocabNotes: vocabNotes.slice(Math.ceil(vocabNotes.length / 2)),
            },
          ]
        : [
            {
              heading: CATEGORY_LABELS[category],
              sentences,
              vocabNotes,
            },
          ];

    const mcqs: DokkaiMcq[] = mcqTuples.map((m, qIdx) => ({
      id: `${id}-q${qIdx + 1}`,
      question: m[0],
      questionEn: m[1],
      options: [...m[2]],
      answerIndex: m[3],
      explanationRomaji: m[4],
      explanationEn: m[5],
    }));

    return createStory({
      id,
      level,
      titleJp,
      titleEn,
      description,
      genres: [...genres],
      animeTheme,
      image: ANIME_SCENES[animeTheme],
      pages,
      question: mcqs[0].question,
      options: mcqs[0].options,
      answerIndex: mcqs[0].answerIndex,
      mcqs,
    });
  });
}
