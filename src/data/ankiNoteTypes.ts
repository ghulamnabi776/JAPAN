import type { AnkiNoteType } from "../types/anki";

export const DEFAULT_ANKI_CARD_CSS = `.card {
  font-family: "Noto Sans JP", "Plus Jakarta Sans", sans-serif;
  font-size: 20px;
  text-align: center;
  color: #f3f4f6;
  background-color: #0b0d11;
}
.cloze {
  font-weight: 700;
  color: #4fa3e3;
}`;

export const BUILTIN_NOTE_TYPES: AnkiNoteType[] = [
  {
    id: "model-core2000",
    name: "Core 2000",
    kind: "japanese",
    isBuiltIn: true,
    fields: [
      "Optimized-Voc-Index",
      "Vocabulary-Kanji",
      "Vocabulary-Furigana",
      "Vocabulary-Kana",
      "Vocabulary-English",
      "Vocabulary-Audio",
      "Vocabulary-Pos",
      "Caution",
      "Expression",
      "Reading",
      "Sentence-Kana",
      "Sentence-English",
      "Sentence-Clozed",
      "Sentence-Audio",
      "Notes",
      "Core-Index",
      "Optimized-Sent-Index",
      "Frequency",
    ],
    templates: [
      {
        id: "tpl-core2000-recog",
        name: "Recognition",
        qfmt: `<div class="japanese" style="font-size:60px;">{{Vocabulary-Kanji}}</div>

<div style="font-size: 16px;">{{Vocabulary-Pos}}</div>
<br/><br/><br/><br/><br/>
<div id="example-sentence" class="japanese" style="font-size:40px;">{{Expression}}</div>`,
        afmt: `{{FrontSide}}

<hr id=answer>

<div style="font-size: 28px;"><b>{{Vocabulary-English}}</b></div>
<br/>
<div class="japanese" style="font-size:40px;">{{Reading}}</div>
<div style="font-size: 20px;">{{Sentence-English}}</div>`,
      },
    ],
    css: `.card {
  font-family: arial;
  font-size: 20px;
  text-align: center;
  color: white;
  background-color: black;
}
.japanese {
  font-family: "Hiragino Mincho ProN", "Yu Mincho", serif;
}`,
  },
  {
    id: "model-japanese",
    name: "Japanese (Vocab & Kanji)",
    kind: "japanese",
    isBuiltIn: true,
    fields: [
      "Front",
      "Reading",
      "Back",
      "Urdu",
      "Sindhi",
      "Example",
      "ExampleTranslation",
    ],
    templates: [
      {
        id: "tpl-jp-recog",
        name: "Card 1 (Recognition)",
        qfmt: "{{Front}}",
        afmt: "{{FrontSide}}\n<hr id=answer>\n{{#Reading}}<div class='reading'>{{Reading}}</div>{{/Reading}}\n<div>{{Back}}</div>\n{{#Urdu}}<div class='ur'>{{Urdu}}</div>{{/Urdu}}\n{{#Example}}<div class='ex'>{{Example}}</div>{{/Example}}",
      },
    ],
    css: DEFAULT_ANKI_CARD_CSS,
  },
  {
    id: "model-basic",
    name: "Basic",
    kind: "basic",
    isBuiltIn: true,
    fields: ["Front", "Back"],
    templates: [
      {
        id: "tpl-basic-1",
        name: "Card 1",
        qfmt: "{{Front}}",
        afmt: "{{FrontSide}}\n<hr id=answer>\n{{Back}}",
      },
    ],
    css: DEFAULT_ANKI_CARD_CSS,
  },
  {
    id: "model-basic-reversed",
    name: "Basic (and reversed card)",
    kind: "basic-reversed",
    isBuiltIn: true,
    fields: ["Front", "Back"],
    templates: [
      {
        id: "tpl-rev-1",
        name: "Card 1 (Front → Back)",
        qfmt: "{{Front}}",
        afmt: "{{FrontSide}}\n<hr id=answer>\n{{Back}}",
      },
      {
        id: "tpl-rev-2",
        name: "Card 2 (Back → Front)",
        qfmt: "{{Back}}",
        afmt: "{{FrontSide}}\n<hr id=answer>\n{{Front}}",
      },
    ],
    css: DEFAULT_ANKI_CARD_CSS,
  },
  {
    id: "model-basic-type",
    name: "Basic (type in the answer)",
    kind: "basic-type",
    isBuiltIn: true,
    fields: ["Front", "Back"],
    templates: [
      {
        id: "tpl-type-1",
        name: "Card 1 (Type Answer)",
        qfmt: "{{Front}}\n{{type:Back}}",
        afmt: "{{FrontSide}}\n<hr id=answer>\n{{Back}}",
      },
    ],
    css: DEFAULT_ANKI_CARD_CSS,
  },
  {
    id: "model-cloze",
    name: "Cloze",
    kind: "cloze",
    isBuiltIn: true,
    fields: ["Text", "Back Extra"],
    templates: [
      {
        id: "tpl-cloze-1",
        name: "Cloze",
        qfmt: "{{cloze:Text}}",
        afmt: "{{cloze:Text}}<br>\n{{#Back Extra}}<div class='extra'>{{Back Extra}}</div>{{/Back Extra}}",
      },
    ],
    css: DEFAULT_ANKI_CARD_CSS,
  },
];
