export type StudioSectionId = "bunpo" | "tango" | "dokkai" | "choukai" | "mocktest" | "jft";
export type TangoSubAppId = "kanjikaku" | "core2000";
export type BunpoSubMode = "studio" | "mocktest";
export type BunpoView = "directory" | "practice" | "mock-test" | "flashcards" | "progress";

export interface SceneBackdrop {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  image: string;
}

export interface HeroSlide {
  num: string;
  label: string;
  image: string;
}

export interface PillarCardMeta {
  id: StudioSectionId;
  title: string;
  jp: string;
  subtitle: string;
  image: string;
}

export interface TangoSubAppMeta {
  id: TangoSubAppId;
  title: string;
  jp: string;
  subtitle: string;
  image: string;
  url: string;
  badgeJp: string;
  badgeLabel: string;
}

export interface DokkaiSentence {
  jp: string;
  romaji: string;
  en: string;
  ur: string;
  sd: string;
}

export interface DokkaiVocabNote {
  word: string;
  reading: string;
  meaning: string;
}

export interface DokkaiPage {
  pageNumber: number;
  heading?: string;
  sentences: DokkaiSentence[];
  vocabNotes?: DokkaiVocabNote[];
}

export type AnimeSceneKey =
  | "trainCommute"
  | "ramenShop"
  | "schoolCourtyard"
  | "konbiniNight"
  | "shrineFestival"
  | "starryObservatory";

export interface DokkaiMcq {
  id: string;
  question: string;
  questionEn?: string;
  questionJp?: string;
  options: string[];
  answerIndex: number;
  explanationRomaji: string;
  explanationEn?: string;
}

export interface DokkaiPassage {
  id: string;
  level: "N5" | "N4" | "N3";
  titleJp: string;
  titleEn: string;
  description: string;
  genres: string[];
  animeTheme?: AnimeSceneKey;
  image: string;
  pages: DokkaiPage[];
  sentences: DokkaiSentence[];
  question: string;
  options: string[];
  answerIndex: number;
  mcqs?: DokkaiMcq[];
}

export interface ChoukaiTrack {
  id: string;
  level: "N5" | "N4" | "N3";
  category?: string;
  title: string;
  jpLabel: string;
  transcriptJp: string;
  romaji?: string;
  en: string;
  ur: string;
  sd: string;
  question: string;
  options: string[];
  answerIndex: number;
}

export interface CardPortalTransition {
  phase: "in" | "out";
  title: string;
  jp: string;
  subtitle: string;
  seal: string;
  image: string;
  ox: number;
  oy: number;
}
