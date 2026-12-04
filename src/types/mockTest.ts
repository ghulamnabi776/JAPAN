export type MockTestMode = "mixed" | "particle" | "form" | "order" | "error";

export type MockQuestionKind = "particle" | "form" | "order" | "error";

export type MockScriptMode = "furigana" | "kanji" | "kana";

export type MockMeaningLang = "en" | "ur" | "both";

export type TargetFormType = "te-form" | "past" | "negative" | "-tai";

export interface WrongChoiceReason {
  choice: string;
  reasonEn: string;
  reasonUr: string;
}

export interface MockWhyNote {
  ruleTitle: string;
  rulePattern: string;
  summaryEn: string;
  summaryUr: string;
  wrongReasons: WrongChoiceReason[];
}

export interface MockQuestionBase {
  id: string;
  kind: MockQuestionKind;
  level: "N5" | "N4";
  ruleKey: string;
  romaji: string;
  en: string;
  ur: string;
  fullJpSpeech: string;
  why: MockWhyNote;
}

export interface ParticleOption {
  value: string;
  romaji: string;
}

export interface ParticleFillQuestion extends MockQuestionBase {
  kind: "particle";
  /** Text before the blank (bracket furigana supported) */
  beforeRuby: string;
  /** Pure kana text before blank */
  beforeKana: string;
  /** Text after the blank (bracket furigana supported) */
  afterRuby: string;
  /** Pure kana text after blank */
  afterKana: string;
  options: ParticleOption[];
  correctValue: string;
}

export interface FormChangeOption {
  jpRuby: string;
  kana: string;
  romaji: string;
}

export interface FormChangeQuestion extends MockQuestionBase {
  kind: "form";
  targetForm: TargetFormType;
  targetFormLabel: string;
  baseRuby: string;
  baseKana: string;
  baseRomaji: string;
  baseMeaningEn: string;
  contextBeforeRuby: string;
  contextBeforeKana: string;
  contextAfterRuby: string;
  contextAfterKana: string;
  options: FormChangeOption[];
  correctIndex: number;
}

export interface OrderChunk {
  id: string;
  jpRuby: string;
  kana: string;
  romaji: string;
}

export interface SentenceOrderQuestion extends MockQuestionBase {
  kind: "order";
  promptEn: string;
  chunks: OrderChunk[];
  /** Array of valid ordered chunk-id sequences (first is canonical display) */
  validOrders: string[][];
}

export interface ErrorSegment {
  id: string;
  jpRuby: string;
  kana: string;
  romaji: string;
}

export interface ErrorFixOption {
  jpRuby: string;
  kana: string;
  romaji: string;
}

export interface ErrorSpotQuestion extends MockQuestionBase {
  kind: "error";
  segments: ErrorSegment[];
  wrongSegmentId: string;
  fixOptions: ErrorFixOption[];
  correctFixIndex: number;
}

export type MockGrammarQuestion =
  | ParticleFillQuestion
  | FormChangeQuestion
  | SentenceOrderQuestion
  | ErrorSpotQuestion;
