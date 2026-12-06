import type { RawGrammarRule } from "../types/grammar";

export const N4_GRAMMAR_RULES: RawGrammarRule[] = [
  {
    "id": "n4-41",
    "level": "N4",
    "lessonNumber": 1,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～やすい (-yasui)",
    "kana": "〜やすい",
    "romaji": "~yasui",
    "meaning": "Easy to do ~",
    "category": "Adjectives & Modifiers",
    "formation": "Verb (ます-stem) + やすい",
    "explanation": "Attaches to a verb's ます-stem to mean 'easy to do ~' or 'tends to ~ naturally'. Once formed, it behaves just like an い-adjective (やすかった, やすくない, やすい Noun).",
    "examples": [
      {
        "jp": "食べやすい。",
        "romaji": "",
        "en": "Easy to eat."
      },
      {
        "jp": "この靴は歩きやすいです。",
        "romaji": "",
        "en": "These shoes are easy to walk in."
      },
      {
        "jp": "このペンは書きやすいです。",
        "romaji": "",
        "en": "This pen is easy to write with."
      }
    ],
    "quiz": {
      "prompt": "この本[ほん]は字[じ]が大[おお]きくて（　　）です。",
      "promptEn": "This book has big letters, so it is easy to read.",
      "options": [
        "読[よ]みやすい",
        "読[よ]むやすい",
        "読[よ]んでやすい",
        "読[よ]みにくい"
      ],
      "correctIndex": 0,
      "explanation": "Drop ます from 読みます to get the stem 読み, then add やすい → 読みやすい."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "このアプリは使いやすいです。",
        "en": "This app is easy to use.",
        "kind": "exercise",
        "ur": "یہ ایپ استعمال کرنے میں آسان ہے۔",
        "sd": "هي ائپ استعمال ڪرڻ ۾ آسان آهي."
      },
      {
        "jp": "彼は話しやすいです。",
        "en": "He is easy to talk to.",
        "kind": "exercise",
        "ur": "ان سے بات کرنا آسان ہے۔",
        "sd": "هن سان ڳالهائڻ آسان آهي."
      },
      {
        "jp": "このナイフは切りやすいです。",
        "en": "This knife is easy to cut with.",
        "kind": "exercise",
        "ur": "یہ چاقو کاٹنے میں آسان ہے۔",
        "sd": "هي چاقو ڪٽڻ ۾ آسان آهي."
      },
      {
        "jp": "このペンはとても書きやすいです。",
        "en": "This pen is very easy to write.",
        "kind": "homework",
        "ur": "یہ قلم لکھنے میں بہت آسان ہے۔",
        "sd": "هي قلم لکڻ ۾ تمام آسان آهي."
      },
      {
        "jp": "この本は読みやすいです。",
        "en": "This book is easy to read.",
        "kind": "homework",
        "ur": "یہ کتاب پڑھنے میں آسان ہے۔",
        "sd": "هي ڪتاب پڙهڻ ۾ آسان آهي."
      },
      {
        "jp": "この漢字は覚えやすいです。",
        "en": "This kanji is easy to remember.",
        "kind": "homework",
        "ur": "یہ کانجی یاد کرنے میں آسان ہے۔",
        "sd": "هي ڪانجي ياد ڪرڻ ۾ آسان آهي."
      }
    ]
  },
  {
    "id": "n4-r02",
    "level": "N4",
    "lessonNumber": 2,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～にくい (-nikui)",
    "kana": "〜にくい",
    "romaji": "~nikui",
    "meaning": "Difficult / Hard to do ~",
    "category": "Adjectives & Modifiers",
    "formation": "Verb (ます-stem) + にくい",
    "explanation": "The direct opposite of 〜やすい. Attaches to a verb's ます-stem to show that an action is physically difficult, awkward, or reluctant to happen (e.g. 'hard to read', 'unlikely to break').",
    "examples": [
      {
        "jp": "この漢字は、覚えにくい。",
        "romaji": "",
        "en": "This kanji is difficult to remember."
      },
      {
        "jp": "このかんじは、よみにくいです。",
        "romaji": "",
        "en": "This kanji is hard to read."
      },
      {
        "jp": "このドアは、あけにくいです。",
        "romaji": "",
        "en": "This door is hard to open."
      }
    ],
    "quiz": {
      "prompt": "暗[くら]くて道[みち]が（　　）です。",
      "promptEn": "It's dark, so the road is hard to see.",
      "options": [
        "見[み]にくい",
        "見[み]るにくい",
        "見[み]てにくい",
        "見[み]やすい"
      ],
      "correctIndex": 0,
      "explanation": "Verb stem 見 (from 見ます) + にくい = 見にくい (hard to see)."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "わかりにくい。",
        "en": "It is difficult to understand.",
        "kind": "exercise",
        "ur": "یہ سمجھنے میں مشکل ہے۔",
        "sd": "هي سمجهڻ ۾ ڏکيو آهي."
      },
      {
        "jp": "この車は、運転しにくい。",
        "en": "This car is difficult to drive.",
        "kind": "exercise",
        "ur": "یہ گاڑی چلانے میں مشکل ہے۔",
        "sd": "هي گاڏي هلائڻ ۾ ڏکي آهي."
      },
      {
        "jp": "字が小さいから、読みにくい。",
        "en": "The letters are small so it's difficult to read.",
        "kind": "exercise",
        "ur": "حروف چھوٹے ہیں اس لیے پڑھنے میں مشکل ہے۔",
        "sd": "اکر ننڍا آهن تنهنڪري پڙهڻ ۾ ڏکيو آهي."
      },
      {
        "jp": "このカップは、持ちにくい。",
        "en": "This cup is hard to hold.",
        "kind": "homework",
        "ur": "یہ کپ پکڑنے میں مشکل ہے۔",
        "sd": "هي ڪپ جهلڻ ۾ ڏکيو آهي."
      },
      {
        "jp": "このボタンは、押しにくい。",
        "en": "This button is hard to press.",
        "kind": "homework",
        "ur": "یہ بٹن دبانے میں مشکل ہے۔",
        "sd": "هي بٽڻ دٻائڻ ۾ ڏکيو آهي."
      },
      {
        "jp": "この道は暗くて、見えにくい。",
        "en": "This road is dark and hard to see.",
        "kind": "homework",
        "ur": "یہ راستہ اندھیرا ہے اور دیکھنے میں مشکل ہے۔",
        "sd": "هي رستو اونداهو آهي ۽ ڏسڻ ۾ ڏکيو آهي."
      }
    ]
  },
  {
    "id": "n4-28",
    "level": "N4",
    "lessonNumber": 3,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "かもしれない (kamoshirenai)",
    "kana": "〜かもしれません",
    "romaji": "~ kamoshiremasen",
    "meaning": "Maybe ~ / It is possible that ~",
    "category": "Conjecture & Appearance",
    "formation": "Verb (plain form) + かもしれない\ni-Adjective (plain form) + かもしれない\nNa-Adjective (plain form) + かもしれない\nNoun (plain form) + かもしれない",
    "explanation": "Indicates uncertain possibility. Unlike だろう/はずだ, the speaker does not have strong confidence.",
    "examples": [
      {
        "jp": "彼は有名かもしれない。",
        "romaji": "",
        "en": "He might be famous."
      },
      {
        "jp": "あした、ゆきがふるかもしれない。",
        "romaji": "",
        "en": "It might snow tomorrow."
      },
      {
        "jp": "このほんはむずかしいかもしれません。",
        "romaji": "",
        "en": "This book might be difficult."
      }
    ],
    "quiz": {
      "prompt": "この靴[くつ]は私[わたし]には少し（　　）かもしれません。",
      "promptEn": "These shoes might be a little small for me.",
      "options": [
        "小さいだ",
        "小さい",
        "小さな",
        "小さく"
      ],
      "correctIndex": 1,
      "explanation": "い-adjectives attach directly before かもしれません without だ."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "先生は、今日いそがしいかもしれない。",
        "en": "The teacher might be busy today.",
        "kind": "exercise",
        "ur": "استاد آج شاید مصروف ہوں۔",
        "sd": "استاد اڄ شايد مصروف هجي."
      },
      {
        "jp": "パソコンは、こわれているかもしれない。",
        "en": "The computer might be broken.",
        "kind": "exercise",
        "ur": "کمپیوٹر شاید خراب ہو۔",
        "sd": "ڪمپيوٽر شايد خراب هجي."
      },
      {
        "jp": "友だちは、もう駅についたかもしれない。",
        "en": "My friend might have already arrived at the station.",
        "kind": "exercise",
        "ur": "میرا دوست شاید پہلے ہی اسٹیشن پہنچ گیا ہو۔",
        "sd": "منهنجو دوست شايد اڳ ئي اسٽيشن پهچي ويو هجي."
      },
      {
        "jp": "病院にいるかもしれない。",
        "en": "He might be at the hospital.",
        "kind": "homework",
        "ur": "وہ شاید اسپتال میں ہو۔",
        "sd": "هو شايد اسپتال ۾ هجي."
      },
      {
        "jp": "今日、時間がないかもしれない。",
        "en": "I might not have time today.",
        "kind": "homework",
        "ur": "آج شاید میرے پاس وقت نہ ہو۔",
        "sd": "اڄ شايد مون وٽ وقت نه هجي."
      },
      {
        "jp": "駅から遠いから、ちょっと不便かもしれない。",
        "en": "It might be a bit inconvenient because it's far from the station.",
        "kind": "homework",
        "ur": "اسٹیشن سے دور ہے اس لیے شاید تھوڑا غیر سہولت بخش ہو۔",
        "sd": "اسٽيشن کان پري آهي تنهنڪري شايد ٿورو غير آسان هجي."
      }
    ]
  },
  {
    "id": "n4-66",
    "level": "N4",
    "lessonNumber": 4,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～すぎる (-sugiru)",
    "kana": "〜すぎる（動詞）",
    "romaji": "V-stem + sugiru",
    "meaning": "Overdo ~ / Do ~ too much",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (ます-stem) + すぎる\ni-Adjective (drop い) + すぎる\nNa-Adjective + すぎる",
    "explanation": "Attaches to a verb's ます-stem to show doing an action excessively or beyond a healthy limit ('eat too much', 'work too much'). Often expresses regret or criticism, and conjugates as a Group 2 verb.",
    "examples": [
      {
        "jp": "たべすぎる。",
        "romaji": "",
        "en": "I eat too much."
      },
      {
        "jp": "あるきすぎた。",
        "romaji": "",
        "en": "I walked too much."
      },
      {
        "jp": "べんきょうしすぎた。",
        "romaji": "",
        "en": "I studied too much."
      },
      {
        "jp": "さむすぎる。",
        "romaji": "",
        "en": "It's too cold."
      },
      {
        "jp": "からすぎる。",
        "romaji": "",
        "en": "It's too spicy."
      },
      {
        "jp": "おもすぎる。",
        "romaji": "",
        "en": "It's too heavy."
      },
      {
        "jp": "すきすぎる。",
        "romaji": "",
        "en": "I like it too much."
      },
      {
        "jp": "へんすぎる。",
        "romaji": "",
        "en": "I'm too strange."
      },
      {
        "jp": "きけんすぎる。",
        "romaji": "",
        "en": "It's too dangerous."
      }
    ],
    "quiz": {
      "prompt": "コーヒーを（　　）、眠[ねむ]れなくなりました。",
      "promptEn": "I drank too much coffee and couldn't sleep.",
      "options": [
        "飲[の]みすぎて",
        "飲[の]むすぎて",
        "飲[の]んですぎて",
        "飲[の]みやすくて"
      ],
      "correctIndex": 0,
      "explanation": "Attach すぎる to the ます-stem 飲み (from 飲みます) → 飲みすぎる (drink too much)."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "うたいすぎたので、のどがいたいです。",
        "en": "I sang too much, so my throat hurts.",
        "kind": "exercise",
        "ur": "میں نے بہت زیادہ گایا، اس لیے میرا گلا دکھ رہا ہے۔",
        "sd": "مون تمام گهڻو ڳايو، تنهنڪري منهنجي ڳلي ۾ سور آهي."
      },
      {
        "jp": "このおかしはあますぎるので、すきじゃないです。",
        "en": "This snack is too sweet, so I don't really like it.",
        "kind": "exercise",
        "ur": "یہ مٹھائی بہت زیادہ میٹھی ہے، اس لیے مجھے زیادہ پسند نہیں۔",
        "sd": "هي مٺائي تمام گهڻي مٺي آهي، تنهنڪري مون کي گهڻي پسند ناهي."
      },
      {
        "jp": "このもんだいはふくざつすぎるので、よくわかりません。",
        "en": "This problem is too complicated, so I don't understand it well.",
        "kind": "exercise",
        "ur": "یہ مسئلہ بہت زیادہ پیچیدہ ہے، اس لیے مجھے اچھی طرح سمجھ نہیں آتا۔",
        "sd": "هي مسئلو تمام گهڻو پيچيده آهي، تنهنڪري مون کي چڱيءَ طرح سمجهه ۾ نٿو اچي."
      },
      {
        "jp": "しおを入れすぎたので、しょっぱくなった。",
        "en": "I put in too much salt, so it became salty.",
        "kind": "homework",
        "ur": "میں نے نمک بہت زیادہ ڈال دیا، اس لیے نمکین ہو گیا۔",
        "sd": "مون لوڻ تمام گهڻو وجهي ڇڏيو، تنهنڪري کارو ٿي ويو."
      },
      {
        "jp": "くだものはすっぱすぎたので、たべなかった。",
        "en": "The fruit was too sour, so I didn't eat it.",
        "kind": "homework",
        "ur": "پھل بہت زیادہ کھٹا تھا، اس لیے میں نے نہیں کھایا۔",
        "sd": "ميوو تمام گهڻو کٽو هو، تنهنڪري مون نه کاڌو."
      },
      {
        "jp": "このまちはしずかすぎるので、ちょっとさびしいです。",
        "en": "This town is too quiet, so I feel a little lonely.",
        "kind": "homework",
        "ur": "یہ شہر بہت زیادہ خاموش ہے، اس لیے تھوڑا اکیلا پن محسوس ہوتا ہے۔",
        "sd": "هي شهر تمام گهڻو خاموش آهي، تنهنڪري ٿورو اڪيلائي محسوس ٿئي ٿي."
      }
    ]
  },
  {
    "id": "n4-r05",
    "level": "N4",
    "lessonNumber": 5,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～てみる (-te miru)",
    "kana": "〜てみる",
    "romaji": "~te miru",
    "meaning": "Try doing ~ (to see what happens)",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (て-form) + みる (to try doing something)",
    "explanation": "Indicates trying something out to experience or test it (trying food, trying on clothes, attempting a task).",
    "examples": [
      {
        "jp": "新しいアプリを使ってみた。",
        "romaji": "",
        "en": "I tried using a new app."
      },
      {
        "jp": "馬に乗ってみたい。",
        "romaji": "",
        "en": "I want to try riding a horse."
      }
    ],
    "quiz": {
      "prompt": "おもしろそうですから、読[よ]んで（　　）たいです。",
      "promptEn": "Since it looks interesting, I want to try reading it.",
      "options": [
        "み",
        "みる",
        "みて",
        "みた"
      ],
      "correctIndex": 0,
      "explanation": "Combine て-form + み (stem of みる) + たいです → 読んでみたいです."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "このドレスを着てみます。",
        "en": "I will try wearing this dress.",
        "kind": "exercise",
        "ur": "میں یہ لباس پہن کر دیکھوں گا۔",
        "sd": "مان هي لباس پائي ڏسندس."
      },
      {
        "jp": "ケーキを作ってみました。",
        "en": "I tried making a cake.",
        "kind": "exercise",
        "ur": "میں نے کیک بنا کر دیکھا۔",
        "sd": "مون ڪيڪ ٺاهي ڏٺو."
      },
      {
        "jp": "この漢字を書いてみてください。",
        "en": "Please try writing this kanji.",
        "kind": "exercise",
        "ur": "براہِ کرم یہ کانجی لکھ کر دیکھیے۔",
        "sd": "مهرباني ڪري هي ڪانجي لکي ڏسو."
      },
      {
        "jp": "富士山にのぼってみたい。",
        "en": "I want to try climbing Mt. Fuji.",
        "kind": "exercise",
        "ur": "میں ماؤنٹ فوجی پر چڑھ کر دیکھنا چاہتا ہوں۔",
        "sd": "مان مائونٽ فوجي تي چڙهي ڏسڻ چاهيان ٿو."
      },
      {
        "jp": "日本人と日本語を話してみたい。",
        "en": "I want to try speaking Japanese with Japanese people.",
        "kind": "exercise",
        "ur": "میں جاپانی لوگوں کے ساتھ جاپانی بول کر دیکھنا چاہتا ہوں۔",
        "sd": "مان جاپاني ماڻهن سان جاپاني ڳالهائي ڏسڻ چاهيان ٿو."
      },
      {
        "jp": "かんたんな日本語の本を読んでみた。",
        "en": "I tried reading an easy Japanese book.",
        "kind": "homework",
        "ur": "میں نے ایک آسان جاپانی کتاب پڑھ کر دیکھی۔",
        "sd": "مون هڪ آسان جاپاني ڪتاب پڙهي ڏٺو."
      },
      {
        "jp": "カラオケで日本の歌を歌ってみた。",
        "en": "I tried singing a Japanese song at karaoke.",
        "kind": "homework",
        "ur": "میں نے کراوکے میں جاپانی گانا گا کر دیکھا۔",
        "sd": "مون ڪراوڪي ۾ جاپاني گانو ڳائي ڏٺو."
      },
      {
        "jp": "このいすにすわってみてください。",
        "en": "Please try sitting on this chair.",
        "kind": "homework",
        "ur": "براہِ کرم اس کرسی پر بیٹھ کر دیکھیے۔",
        "sd": "مهرباني ڪري هن ڪرسي تي ويهي ڏسو."
      }
    ]
  },
  {
    "id": "n4-20",
    "level": "N4",
    "lessonNumber": 6,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～ために (-tame ni)",
    "kana": "〜ために",
    "romaji": "~ tame ni",
    "meaning": "In order to ~ / For the sake of ~ / Because of ~",
    "category": "Connectors & Sentence Enders",
    "formation": "Verb (dictionary form) + ために\nNoun + の + ために",
    "explanation": "With intentional verbs, means \"in order to / for the benefit of\". With nouns or past/non-volitional states, can mean \"because of\" (e.g., 台風のために).",
    "examples": [
      {
        "jp": "試験に合格するために、毎日勉強しています。",
        "romaji": "",
        "en": "I study every day in order to pass the exam."
      },
      {
        "jp": "健康のためによくジョギングします。",
        "romaji": "",
        "en": "I often go jogging for my health."
      },
      {
        "jp": "車を買うために、貯金しています。",
        "romaji": "",
        "en": "I'm saving money to buy a car."
      }
    ],
    "quiz": {
      "prompt": "日本[にほん]の大学[だいがく]に（　　）ために、毎日[まいにち]勉強[べんきょう]しています。",
      "promptEn": "I study every day in order to enter a Japanese university.",
      "options": [
        "入る",
        "入って",
        "入った",
        "入れる"
      ],
      "correctIndex": 0,
      "explanation": "ために takes the non-potential dictionary form (入る) for an intentional goal."
    },
    "verbForm": "Dictionary form",
    "exercises": [
      {
        "jp": "いい写真を撮るために、新しいカメラを買いました。",
        "en": "I bought a new camera to take good photos.",
        "kind": "exercise",
        "ur": "اچھی تصویریں کھینچنے کے لیے، میں نے نیا کیمرہ خریدا۔",
        "sd": "سٺيون تصويرون ڪڍڻ لاءِ، مون نئون ڪيمرا خريد ڪيو."
      },
      {
        "jp": "友達に会うために、東京へ行きました。",
        "en": "I went to Tokyo to meet my friend.",
        "kind": "exercise",
        "ur": "دوست سے ملنے کے لیے، میں ٹوکیو گیا۔",
        "sd": "دوست سان ملڻ لاءِ، مان ٽوڪيو ويس."
      },
      {
        "jp": "家族のために、一生懸命働いています。",
        "en": "I work hard for my family.",
        "kind": "exercise",
        "ur": "اپنے خاندان کے لیے، میں پوری محنت سے کام کر رہا ہوں۔",
        "sd": "پنهنجي خاندان لاءِ، مان پوري محنت سان ڪم ڪري رهيو آهيان."
      },
      {
        "jp": "本を借りるために、図書館へ行きました。",
        "en": "I went to the library in order to borrow a book.",
        "kind": "homework",
        "ur": "کتاب ادھار لینے کے لیے، میں لائبریری گیا۔",
        "sd": "ڪتاب اڌارو وٺڻ لاءِ، مان لائبريري ويس."
      },
      {
        "jp": "将来のために、日本語を勉強しています。",
        "en": "I am studying Japanese for my future.",
        "kind": "homework",
        "ur": "اپنے مستقبل کے لیے، میں جاپانی سیکھ رہا ہوں۔",
        "sd": "پنهنجي مستقبل لاءِ، مان جاپاني سکي رهيو آهيان."
      },
      {
        "jp": "会議の準備をするために、早く来てください。",
        "en": "Please come early in order to prepare for the meeting.",
        "kind": "homework",
        "ur": "میٹنگ کی تیاری کرنے کے لیے، براہِ کرم جلدی آئیے۔",
        "sd": "ميٽنگ جي تياري ڪرڻ لاءِ، مهرباني ڪري جلد اچو."
      }
    ]
  },
  {
    "id": "n4-57",
    "level": "N4",
    "lessonNumber": 7,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～てしまう (-te shimau)",
    "kana": "〜てしまう",
    "romaji": "~te shimau",
    "meaning": "Finish doing completely / End up doing (regret)",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (て-form) + しまう (casual)\nVerb (て-form) + しまいます (polite)",
    "explanation": "Conveys either full completion of an action (\"finished reading\") or an accidental/regrettable outcome (\"accidentally forgot\").",
    "examples": [
      {
        "jp": "まんがをぜんぶ読んでしまいました。",
        "romaji": "",
        "en": "I finished reading all the manga."
      },
      {
        "jp": "コップをわってしまいました。",
        "romaji": "",
        "en": "I accidentally broke the cup."
      },
      {
        "jp": "さいふをどこかに落としてしまいました。",
        "romaji": "",
        "en": "I dropped my wallet somewhere."
      },
      {
        "jp": "ともだちとけんかしてしまいました。",
        "romaji": "",
        "en": "I ended up fighting with my friend."
      },
      {
        "jp": "ねぼうしてしまいました。",
        "romaji": "",
        "en": "I overslept (unfortunately)."
      }
    ],
    "quiz": {
      "prompt": "大切[たいせつ]な鍵[かぎ]を（　　）しまいました。",
      "promptEn": "I accidentally lost my important key.",
      "options": [
        "なくして",
        "なくすて",
        "なくし",
        "なくした"
      ],
      "correctIndex": 0,
      "explanation": "なくす → て-form なくして + しまいました."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "宿題をぜんぶやってしまいました。",
        "en": "I finished doing all my homework.",
        "kind": "exercise",
        "ur": "میں نے سارا ہوم ورک مکمل کر لیا ہے۔",
        "sd": "مون سڄو هوم ورڪ مڪمل ڪري ڇڏيو آهي."
      },
      {
        "jp": "パソコンをこわしてしまいました。",
        "en": "I accidentally broke my computer.",
        "kind": "exercise",
        "ur": "مجھ سے غلطی سے کمپیوٹر ٹوٹ گیا۔",
        "sd": "مون کان غلطيءَ سان ڪمپيوٽر ٽٽي پيو."
      },
      {
        "jp": "かぎをなくしてしまいました。",
        "en": "I lost my keys.",
        "kind": "exercise",
        "ur": "مجھ سے چابیاں گم ہو گئیں۔",
        "sd": "مون کان چاٻيون گم ٿي ويون."
      },
      {
        "jp": "さいふをどこかに落としてしまいました。",
        "en": "I dropped my wallet somewhere.",
        "kind": "exercise",
        "ur": "میں نے اپنا بٹوا کہیں گرا دیا۔",
        "sd": "مون پنهنجو بٽوئو ڪٿي ڪيرائي ڇڏيو."
      },
      {
        "jp": "ケーキをぜんぶ食べてしまいました。",
        "en": "I ate all the cake.",
        "kind": "homework",
        "ur": "میں نے سارا کیک کھا لیا۔",
        "sd": "مون سڄو ڪيڪ کائي ڇڏيو."
      },
      {
        "jp": "電車にかさをわすれてしまいました。",
        "en": "I forgot my umbrella on the train.",
        "kind": "homework",
        "ur": "میں ٹرین میں اپنی چھتری بھول آیا۔",
        "sd": "مان ٽرين ۾ پنهنجي ڇٽي وساري آيس."
      },
      {
        "jp": "映画をぜんぶ見てしまいました。",
        "en": "I finished watching the movie.",
        "kind": "homework",
        "ur": "میں نے پوری فلم دیکھ لی ہے۔",
        "sd": "مون سڄي فلم ڏسي ورتي آهي."
      }
    ]
  },
  {
    "id": "n4-r08",
    "level": "N4",
    "lessonNumber": 8,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～つもり (-tsumori)",
    "kana": "〜つもりです",
    "romaji": "~ tsumori desu",
    "meaning": "Plan to ~ / Intend to ~",
    "category": "Desire, Intent & Ability",
    "formation": "Verb (dictionary form) + つもり\nVerb (ない-form) + つもり",
    "explanation": "Expresses a firm intention or personal plan for the future.",
    "examples": [
      {
        "jp": "今日は遅くまで勉強するつもりです。",
        "romaji": "",
        "en": "I plan to study until late today."
      },
      {
        "jp": "明日は雨なので、出かけないつもりです。",
        "romaji": "",
        "en": "Since it will rain tomorrow, I don't plan to go out."
      },
      {
        "jp": "日本に行くつもりです。",
        "romaji": "",
        "en": "I'm planning to go to Japan."
      },
      {
        "jp": "今日は何もしないつもりです。",
        "romaji": "",
        "en": "I don't intend to do anything today."
      },
      {
        "jp": "たばこを吸わないつもりです。",
        "romaji": "",
        "en": "I plan not to smoke anymore."
      }
    ],
    "quiz": {
      "prompt": "夏休[なつやす]みは国[くに]へ（　　）つもりです。",
      "promptEn": "I plan to return to my country during summer vacation.",
      "options": [
        "帰る",
        "帰って",
        "帰った",
        "帰り"
      ],
      "correctIndex": 0,
      "explanation": "つもりです follows the dictionary form (帰る) or ない-form."
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "来月仕事をやめるつもりです。",
        "en": "I plan to quit my job next month.",
        "kind": "exercise",
        "ur": "میرا اگلے مہینے نوکری چھوڑنے کا ارادہ ہے۔",
        "sd": "منهنجو ايندڙ مهيني نوڪري ڇڏڻ جو ارادو آهي."
      },
      {
        "jp": "田舎へ引っ越すつもりです。",
        "en": "I plan to move to the countryside.",
        "kind": "exercise",
        "ur": "میرا دیہات منتقل ہونے کا ارادہ ہے۔",
        "sd": "منهنجو ڳوٺ لڏي وڃڻ جو ارادو آهي."
      },
      {
        "jp": "パーティーに田中さんを誘うつもりです。",
        "en": "I intend to invite Tanaka-san to the party.",
        "kind": "exercise",
        "ur": "میرا پارٹی میں تاناکا صاحب کو بلانے کا ارادہ ہے۔",
        "sd": "منهنجو پارٽي ۾ تاناڪا صاحب کي سڏڻ جو ارادو آهي."
      },
      {
        "jp": "今日は夜更かししないつもりです。",
        "en": "I don't plan to stay up late today.",
        "kind": "exercise",
        "ur": "آج میرا دیر رات تک جاگنے کا ارادہ نہیں ہے۔",
        "sd": "اڄ منهنجو دير رات تائين جاڳڻ جو ارادو ناهي."
      },
      {
        "jp": "結婚しないつもりです。",
        "en": "I don't plan to get married.",
        "kind": "exercise",
        "ur": "میرا شادی نہ کرنے کا ارادہ ہے۔",
        "sd": "منهنجو شادي نه ڪرڻ جو ارادو آهي."
      },
      {
        "jp": "しばらくお酒を飲まないつもりです。",
        "en": "I don't plan to drink alcohol for a while.",
        "kind": "exercise",
        "ur": "میرا کچھ عرصے تک شراب نہ پینے کا ارادہ ہے۔",
        "sd": "منهنجو ڪجهه عرصي تائين شراب نه پيئڻ جو ارادو آهي."
      },
      {
        "jp": "あした勉強するつもりです。",
        "en": "I intend to study tomorrow.",
        "kind": "homework",
        "ur": "میرا کل پڑھائی کرنے کا ارادہ ہے۔",
        "sd": "منهنجو سڀاڻي پڙهائي ڪرڻ جو ارادو آهي."
      },
      {
        "jp": "来年会社をやめるつもりです。",
        "en": "I intend to quit my job next year.",
        "kind": "homework",
        "ur": "میرا اگلے سال کمپنی چھوڑنے کا ارادہ ہے۔",
        "sd": "منهنجو ايندڙ سال ڪمپني ڇڏڻ جو ارادو آهي."
      },
      {
        "jp": "会社に行かないつもりです。",
        "en": "I don't plan to go to the office.",
        "kind": "homework",
        "ur": "میرا دفتر نہ جانے کا ارادہ ہے۔",
        "sd": "منهنجو آفيس نه وڃڻ جو ارادو آهي."
      }
    ]
  },
  {
    "id": "n4-r09",
    "level": "N4",
    "lessonNumber": 9,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "Adjective + する (adjective + suru)",
    "kana": "形容詞[けいようし] ＋ する",
    "romaji": "Adjective + suru",
    "meaning": "Make ~ [adjective] / Turn ~ into [adjective]",
    "category": "Adjectives & Modifiers",
    "formation": "い-adjective (drop い + く) + する\nな-adjective + に + する",
    "explanation": "Attaches する to adjectives to express actively making or changing something into a certain state ('make the room bright', 'make the coffee sweet', 'make life convenient'). For い-adjectives, change い to く + する; for な-adjectives, add に + する.",
    "examples": [
      {
        "jp": "へやをあかるくします。",
        "romaji": "",
        "en": "I make the room bright."
      },
      {
        "jp": "へやをきれいにします。",
        "romaji": "",
        "en": "I make the room clean."
      },
      {
        "jp": "コーヒーをあまくします。",
        "romaji": "",
        "en": "I make the coffee sweet."
      },
      {
        "jp": "音をおおきくしてください。",
        "romaji": "",
        "en": "Please make the volume louder."
      },
      {
        "jp": "スマホはせいかつをべんりにしました。",
        "romaji": "",
        "en": "Smartphones made life convenient."
      }
    ],
    "quiz": {
      "prompt": "部屋[へや]を（　　）します。",
      "promptEn": "I will make the room clean.",
      "options": [
        "きれいに",
        "きれいく",
        "きれいだに",
        "きれいな"
      ],
      "correctIndex": 0,
      "explanation": "きれい is a な-adjective, so add に before する → きれいにします (make clean)."
    },
    "verbForm": "Adjective + する",
    "exercises": [
      {
        "jp": "スープをあたたかくする。",
        "en": "I will warm up the soup.",
        "kind": "exercise",
        "ur": "میں سوپ گرم کروں گا۔",
        "sd": "مان سوپ گرم ڪندس."
      },
      {
        "jp": "かみをみじかくする。",
        "en": "I will make my hair short.",
        "kind": "exercise",
        "ur": "میں اپنے بال چھوٹے کرواؤں گا۔",
        "sd": "مان پنهنجا وار ننڍا ڪرائيندس."
      },
      {
        "jp": "おとをちいさくしてください。",
        "en": "Please make the sound quiet.",
        "kind": "exercise",
        "ur": "براہِ کرم آواز کم کر دیں۔",
        "sd": "مهرباني ڪري آواز گهٽ ڪريو."
      },
      {
        "jp": "スマホはわたしたちのせいかつをべんりにした。",
        "en": "Smartphones have made our lives convenient.",
        "kind": "exercise",
        "ur": "اسمارٹ فون نے ہماری زندگی کو آسان بنا دیا ہے۔",
        "sd": "اسمارٽ فون اسان جي زندگيءَ کي آسان بڻائي ڇڏيو آهي."
      },
      {
        "jp": "へやをあかるくする。",
        "en": "I make the room bright.",
        "kind": "homework",
        "ur": "میں کمرے کو روشن کرتا ہوں۔",
        "sd": "مان ڪمري کي روشن ڪريان ٿو."
      },
      {
        "jp": "へやをきれいにする。",
        "en": "I make the room clean.",
        "kind": "homework",
        "ur": "میں کمرے کو صاف کرتا ہوں۔",
        "sd": "مان ڪمري کي صاف ڪريان ٿو."
      },
      {
        "jp": "おとをおおきくしてください。",
        "en": "Please make the volume louder.",
        "kind": "homework",
        "ur": "براہِ کرم آواز بلند کر دیں۔",
        "sd": "مهرباني ڪري آواز وڌايو."
      }
    ]
  },
  {
    "id": "n4-34",
    "level": "N4",
    "lessonNumber": 10,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～はじめる (-hajimeru)",
    "kana": "〜はじめる",
    "romaji": "~hajimeru",
    "meaning": "Begin to ~ / Start ~ing",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (ます-stem) + 始める\nVerb (ます-stem) + 始めます",
    "explanation": "Attaches to a verb's ます-stem to indicate that an action or natural phenomenon begins (e.g. 'start raining', 'begin studying'). Emphasizes the initial onset of the action.",
    "examples": [
      {
        "jp": "雨がふり始めた。",
        "romaji": "",
        "en": "It started to rain."
      },
      {
        "jp": "春が来て、さくらがさき始めた。",
        "romaji": "",
        "en": "Spring came, and the cherry blossoms started to bloom."
      },
      {
        "jp": "先月から、ねこをかい始めました。",
        "romaji": "",
        "en": "I started keeping a cat last month."
      },
      {
        "jp": "人があつまり始めました。",
        "romaji": "",
        "en": "People started to gather."
      },
      {
        "jp": "空がだんだんくらくなり始めた。",
        "romaji": "",
        "en": "The sky started to get darker little by little."
      }
    ],
    "quiz": {
      "prompt": "桜[さくら]の花[はな]が（　　）ました。",
      "promptEn": "The cherry blossoms began to bloom.",
      "options": [
        "咲[さ]き始[はじ]め",
        "咲[さ]く始[はじ]め",
        "咲[さ]いて始[はじ]め",
        "咲[さ]き終[お]わり"
      ],
      "correctIndex": 0,
      "explanation": "Take the ます-stem 咲き (from 咲きます) + 始める → 咲き始めました (started blooming)."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "電車がうごき始めた。",
        "en": "The train started to move.",
        "kind": "exercise",
        "ur": "ٹرین چلنے لگی۔",
        "sd": "ٽرين هلڻ لڳي."
      },
      {
        "jp": "先月からねこをかい始めた。",
        "en": "I started to have a cat last month.",
        "kind": "exercise",
        "ur": "پچھلے مہینے سے میں نے بلی پالنی شروع کی۔",
        "sd": "گذريل مهيني کان مون ٻلي پالڻ شروع ڪئي."
      },
      {
        "jp": "春が来てさくらがさき始めた。",
        "en": "Spring has come and the cherry blossoms have started to bloom.",
        "kind": "exercise",
        "ur": "بہار آ گئی اور چیری کے پھول کھلنے لگے۔",
        "sd": "بهار اچي وئي ۽ چيري جا گل ٽڙڻ لڳا."
      },
      {
        "jp": "ゆきがふり始めた。",
        "en": "It started to snow.",
        "kind": "homework",
        "ur": "برف باری ہونے لگی۔",
        "sd": "برفباري پوڻ لڳي."
      },
      {
        "jp": "かれはたべ始めた。",
        "en": "He started to eat.",
        "kind": "homework",
        "ur": "اس نے کھانا شروع کیا۔",
        "sd": "هن کائڻ شروع ڪيو."
      },
      {
        "jp": "にほんごをべんきょうし始めた。",
        "en": "I started to study Japanese.",
        "kind": "homework",
        "ur": "میں نے جاپانی زبان سیکھنا شروع کیا۔",
        "sd": "مون جاپاني ٻولي سکڻ شروع ڪئي."
      }
    ]
  },
  {
    "id": "n4-r11",
    "level": "N4",
    "lessonNumber": 11,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～つづける (-tsuzukeru)",
    "kana": "〜つづける",
    "romaji": "~tsuzukeru",
    "meaning": "Continue to ~ / Keep ~ing",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (ます-stem) + つづける\nVerb (ます-stem) + つづけます",
    "explanation": "Attaches to a verb's ます-stem to show continuing the same action steadily without stopping ('keep running', 'continue working', 'rain nonstop').",
    "examples": [
      {
        "jp": "日本語を勉強しつづけています。",
        "romaji": "",
        "en": "I continue studying Japanese."
      },
      {
        "jp": "あきらめないで、がんばりつづけましょう。",
        "romaji": "",
        "en": "Let's continue doing our best without giving up."
      },
      {
        "jp": "彼は走り続けた。",
        "romaji": "",
        "en": "He continued running."
      }
    ],
    "quiz": {
      "prompt": "毎日[まいにち]３０分[ぷん]（　　）います。",
      "promptEn": "I keep running for 30 minutes every day.",
      "options": [
        "走[はし]り続[つづ]けて",
        "走[はし]る続[つづ]けて",
        "走[はし]って続[つづ]けて",
        "走[はし]り終[お]わって"
      ],
      "correctIndex": 0,
      "explanation": "Use the ます-stem 走り (from 走ります) + 続ける → 走り続けています."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "男の子は夜まで泣き続けた。",
        "en": "The boy kept crying until night.",
        "kind": "exercise",
        "ur": "لڑکا رات تک روتا رہا۔",
        "sd": "ڇوڪرو رات تائين روئندو رهيو."
      },
      {
        "jp": "このカメラを10年間使い続けている。",
        "en": "I have been using this camera for 10 years.",
        "kind": "exercise",
        "ur": "میں یہ کیمرہ ۱۰ سال سے مسلسل استعمال کر رہا ہوں۔",
        "sd": "مان هي ڪيمرا ۱۰ سالن کان لڳاتار استعمال ڪري رهيو آهيان."
      },
      {
        "jp": "桜は2週間きれいに咲き続けた。",
        "en": "The cherry blossoms continue to bloom beautifully for two weeks.",
        "kind": "exercise",
        "ur": "چیری کے پھول دو ہفتوں تک خوبصورتی سے کھلتے رہے۔",
        "sd": "چيري جا گل ٻن هفتن تائين سهڻي نموني ٽڙندا رهيا."
      },
      {
        "jp": "日本語を勉強しつづけます。",
        "en": "I will continue to study Japanese.",
        "kind": "homework",
        "ur": "میں جاپانی سیکھنا جاری رکھوں گا۔",
        "sd": "مان جاپاني سکڻ جاري رکندس."
      },
      {
        "jp": "彼はおそくまでべんきょうしつづけた。",
        "en": "He kept studying until late.",
        "kind": "homework",
        "ur": "وہ دیر تک پڑھتا رہا۔",
        "sd": "هو دير تائين پڙهندو رهيو."
      },
      {
        "jp": "まいにちはたらきつづけた。",
        "en": "I continued working every day.",
        "kind": "homework",
        "ur": "میں روزانہ کام کرتا رہا۔",
        "sd": "مان روزانو ڪم ڪندو رهيس."
      }
    ]
  },
  {
    "id": "n4-r12",
    "level": "N4",
    "lessonNumber": 12,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～おわる (-owaru)",
    "kana": "〜おわる",
    "romaji": "~owaru",
    "meaning": "Finish ~ing / Complete doing ~",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (ます-stem) + おわる\nVerb (ます-stem) + おわります",
    "explanation": "Attaches to a verb's ます-stem to indicate completing an action cleanly from start to finish (e.g. 'finished reading the book', 'finished writing the report'). Unlike 〜てしまう, 〜終わる simply reports neutral completion without regret.",
    "examples": [
      {
        "jp": "本を読み終わったので、図書館に返します。",
        "romaji": "",
        "en": "Because I finished reading the book, I will return it to the library."
      },
      {
        "jp": "この本を読みおわりました。",
        "romaji": "",
        "en": "I finished reading this book."
      },
      {
        "jp": "ごはんをたべおわってから、でかけます。",
        "romaji": "",
        "en": "I'll go out after I finish eating."
      }
    ],
    "quiz": {
      "prompt": "ご飯[はん]を（　　）から、お茶[ちゃ]を飲[の]みました。",
      "promptEn": "After finishing eating dinner, I drank tea.",
      "options": [
        "食[た]べ終[お]わって",
        "食[た]べる終[お]わって",
        "食[た]べて終[お]わって",
        "食[た]べ続[つづ]けて"
      ],
      "correctIndex": 0,
      "explanation": "Verb stem 食べ + 終わる → 食べ終わる (finish eating)."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "映画を見おわりました。",
        "en": "I finished watching the movie.",
        "kind": "exercise",
        "ur": "میں نے فلم دیکھ لی۔",
        "sd": "مون فلم ڏسي پوري ڪئي."
      },
      {
        "jp": "コンピューターを使いおわったあと、電源を切ってください。",
        "en": "After you finish using the computer, please turn it off.",
        "kind": "exercise",
        "ur": "کمپیوٹر استعمال کرنے کے بعد، براہِ کرم پاور بند کر دیں۔",
        "sd": "ڪمپيوٽر استعمال ڪرڻ کان پوءِ، مهرباني ڪري بند ڪري ڇڏيو."
      },
      {
        "jp": "宿題しおわったあと、お風呂に入ります。",
        "en": "After I finish my homework, I will take a bath.",
        "kind": "exercise",
        "ur": "ہوم ورک ختم کرنے کے بعد، میں نہاؤں گا۔",
        "sd": "هوم ورڪ ختم ڪرڻ کان پوءِ، مان وهنجندس."
      },
      {
        "jp": "レポートを書きおわりました。",
        "en": "I finished writing the report.",
        "kind": "homework",
        "ur": "میں نے رپورٹ لکھنا ختم کر لیا۔",
        "sd": "مون رپورٽ لکي پوري ڪئي."
      },
      {
        "jp": "せんたくしおわったので、でかけます。",
        "en": "I've finished doing the laundry, so I'm going out.",
        "kind": "homework",
        "ur": "کپڑے دھونے کا کام ختم ہو گیا، اس لیے میں باہر جا رہا ہوں۔",
        "sd": "ڪپڙا ڌوئڻ جو ڪم پورو ٿي ويو آهي، تنهنڪري مان ٻاهر وڃي رهيو آهيان."
      },
      {
        "jp": "ひるごはんを食べおわったあと、すこしねます。",
        "en": "After I finish eating lunch, I take a short nap.",
        "kind": "homework",
        "ur": "دوپہر کا کھانا کھانے کے بعد، میں تھوڑی دیر سوتا ہوں۔",
        "sd": "منجهند جو ماني کائڻ کان پوءِ، مان ٿوري دير سمهان ٿو."
      }
    ]
  },
  {
    "id": "n4-06",
    "level": "N4",
    "lessonNumber": 13,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "て form + も (te-form + mo)",
    "kana": "〜ても",
    "romaji": "~ te mo",
    "meaning": "Even if ~ / Even though ~",
    "category": "Conditionals",
    "formation": "Verb (て-form) + も\nい-adj (くて) + も\nな-adj で + も\nNoun で + も",
    "explanation": "States that the main clause holds true regardless of the condition in the first clause. Negative: 〜なくても.",
    "examples": [
      {
        "jp": "たくさん食べても、彼は太らない。",
        "romaji": "",
        "en": "Even if he eats a lot, he doesn't gain weight."
      },
      {
        "jp": "たいへんでも、がんばります。",
        "romaji": "",
        "en": "Even if it's difficult, I'll do my best."
      },
      {
        "jp": "あめがふっても、いきます。",
        "romaji": "",
        "en": "I will go even if it rains."
      },
      {
        "jp": "たかくても、かいます。",
        "romaji": "",
        "en": "I will buy it even if it's expensive."
      },
      {
        "jp": "いそがしくても、れんらくします。",
        "romaji": "",
        "en": "I will contact you even if I'm busy."
      }
    ],
    "quiz": {
      "prompt": "いくら（　　）、わかりませんでした。",
      "promptEn": "No matter how much I thought about it, I couldn’t understand.",
      "options": [
        "考えても",
        "考えるても",
        "考えたら",
        "考えれば"
      ],
      "correctIndex": 0,
      "explanation": "いくら often pairs with 〜ても (\"no matter how much ~\")."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "さむくても、毎日あるきます。",
        "en": "I walk everyday even if it's cold.",
        "kind": "exercise",
        "ur": "سردی ہونے کے باوجود، میں روز پیدل چلتا ہوں۔",
        "sd": "سيءُ هوندي به، مان روز پيادل هلان ٿو."
      },
      {
        "jp": "週末でも、七時におきます。",
        "en": "Even on weekends, I wake up at 7 o'clock.",
        "kind": "exercise",
        "ur": "ویک اینڈ پر بھی، میں سات بجے اٹھتا ہوں۔",
        "sd": "ويڪ اينڊ تي به، مان ستين وڳي اٿان ٿو."
      },
      {
        "jp": "1時間まっても、彼はきませんでした。",
        "en": "Even though I waited for one hour, he didn't come.",
        "kind": "exercise",
        "ur": "ایک گھنٹہ انتظار کرنے کے باوجود، وہ نہیں آیا۔",
        "sd": "هڪ ڪلاڪ انتظار ڪرڻ باوجود، هو نه آيو."
      },
      {
        "jp": "ゆきがふっても、かれはまいにちジョギングします。",
        "en": "Even if it snows, he jogs every day.",
        "kind": "homework",
        "ur": "برف گرنے کے باوجود، وہ روز جاگنگ کرتا ہے۔",
        "sd": "برف پوڻ باوجود، هو روز جاگنگ ڪري ٿو."
      },
      {
        "jp": "まずしくても、かれらはしあわせでした。",
        "en": "They were happy even if they were poor.",
        "kind": "homework",
        "ur": "غریب ہونے کے باوجود، وہ خوش تھے۔",
        "sd": "غريب هوندي به، اهي خوش هئا."
      },
      {
        "jp": "とおくても、このみせにいきたいです。",
        "en": "Even if it's far, I want to go to this shop.",
        "kind": "homework",
        "ur": "دور ہونے کے باوجود، میں اس دکان پر جانا چاہتا ہوں۔",
        "sd": "پري هوندي به، مان هن دڪان تي وڃڻ چاهيان ٿو."
      }
    ]
  },
  {
    "id": "n4-86",
    "level": "N4",
    "lessonNumber": 14,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～よてい (-yotei)",
    "kana": "〜よていです",
    "romaji": "~ yotei desu",
    "meaning": "Be scheduled to ~ / Plan to ~",
    "category": "Desire, Intent & Ability",
    "formation": "Verb (dictionary form) + 予定\nNoun + の + 予定",
    "explanation": "Describes an official schedule, itinerary, or settled plan (less personal/emotional than つもりだ).",
    "examples": [
      {
        "jp": "明日、友だちと映画を見に行く予定です。",
        "romaji": "",
        "en": "I'm scheduled to go to see a movie with my friend tomorrow."
      },
      {
        "jp": "来週は、出張の予定です。",
        "romaji": "",
        "en": "I have a business trip scheduled next week."
      },
      {
        "jp": "来週、日本に行く予定です。",
        "romaji": "",
        "en": "I'm scheduled to go to Japan next week."
      },
      {
        "jp": "今日は会議の予定です。",
        "romaji": "",
        "en": "I have a meeting scheduled today."
      },
      {
        "jp": "朝七時半の飛行機に乗る予定です。",
        "romaji": "",
        "en": "I'm scheduled to take a flight at 7:30 in the morning."
      }
    ],
    "quiz": {
      "prompt": "飛行機[ひこうき]は九時[くじ]に成田[なりた]に（　　）予定[よてい]です。",
      "promptEn": "The airplane is scheduled to arrive at Narita at 9 o’clock.",
      "options": [
        "着く",
        "着いた",
        "着いて",
        "着きます"
      ],
      "correctIndex": 0,
      "explanation": "予定です follows the verb dictionary form (着く)."
    },
    "verbForm": "Dictionary form",
    "exercises": [
      {
        "jp": "来月、ひっこす予定です。",
        "en": "I'm scheduled to move next month.",
        "kind": "exercise",
        "ur": "اگلے مہینے میرا گھر تبدیل کرنے کا پروگرام ہے۔",
        "sd": "ايندڙ مهيني منهنجو گهر مٽائڻ جو پروگرام آهي."
      },
      {
        "jp": "午後は、かいぎの予定です。",
        "en": "I have a meeting scheduled in the afternoon.",
        "kind": "exercise",
        "ur": "دوپہر کو میٹنگ طے ہے۔",
        "sd": "منجهند جو ميٽنگ مقرر آهي."
      },
      {
        "jp": "年末年始は、国へ帰って家族に会う予定です。",
        "en": "I'm planning to go back to my home country and see my family during the New Year holidays.",
        "kind": "exercise",
        "ur": "نئے سال کی چھٹیوں میں، میں اپنے ملک واپس جا کر خاندان سے ملوں گا۔",
        "sd": "نئين سال جي موڪلن ۾، مان پنهنجي ملڪ واپس وڃي خاندان سان ملڻ وارو آهيان."
      },
      {
        "jp": "今週末は、イベントの予定です。",
        "en": "I have an event scheduled this weekend.",
        "kind": "homework",
        "ur": "اس ویک اینڈ پر ایک تقریب طے ہے۔",
        "sd": "هن ويڪ اينڊ تي هڪ تقريب مقرر آهي."
      },
      {
        "jp": "朝7時半の飛行機に乗る予定です。",
        "en": "I'm scheduled to take a flight at 7:30 in the morning.",
        "kind": "homework",
        "ur": "صبح ساڑھے سات بجے کی پرواز سے جانے کا پروگرام ہے۔",
        "sd": "صبح ساڍي ستين وڳي جي فلائٽ ۾ وڃڻ جو پروگرام آهي."
      },
      {
        "jp": "空港の近くのホテルに泊まる予定です。",
        "en": "I'm planning to stay at a hotel near the airport.",
        "kind": "homework",
        "ur": "ایئرپورٹ کے قریب ہوٹل میں ٹھہرنے کا ارادہ ہے۔",
        "sd": "ايئرپورٽ جي ويجهو هوٽل ۾ ترسڻ جو پروگرام آهي."
      }
    ]
  },
  {
    "id": "n4-26",
    "level": "N4",
    "lessonNumber": 15,
    "unit": "Unit 1 · Suffixes, Aspect & Expectations",
    "pattern": "～はず (-hazu)",
    "kana": "〜はずです",
    "romaji": "~ hazu desu",
    "meaning": "Should be ~ / Expected to ~",
    "category": "Conjecture & Appearance",
    "formation": "Verb / い-adj (plain form) + はず\nな-adj な / である + はず\nNoun の / である + はず",
    "explanation": "Expresses strong expectation based on objective logic, schedule, or evidence. Negative: 〜はずがない (\"cannot possibly be ~\").",
    "examples": [
      {
        "jp": "そのレストランはいつもこんでいるから、料理はおいしいはずです。",
        "romaji": "",
        "en": "That restaurant is always crowded, so the food should be good."
      },
      {
        "jp": "今日は祝日だから、道は混んでいるはずだ。",
        "romaji": "",
        "en": "It's a holiday today, so the roads should be crowded."
      },
      {
        "jp": "もう3月の末だから、桜はもうすぐ咲くはずだ。",
        "romaji": "",
        "en": "It's already the end of March, so the cherry blossoms should bloom soon."
      },
      {
        "jp": "彼は毎日勉強しているから、日本語が上手なはずだ。",
        "romaji": "",
        "en": "He studies every day, so his Japanese should be good."
      }
    ],
    "quiz": {
      "prompt": "昨日[きのう]送[おく]った手紙[てがみ]は、明日[あした]（　　）はずです。",
      "promptEn": "The letter I sent yesterday should arrive tomorrow.",
      "options": [
        "着く",
        "着いて",
        "着いた",
        "着き"
      ],
      "correctIndex": 0,
      "explanation": "Future expectation uses dictionary form (着く) + はずです."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "平日だから、銀行はあいているはずです。",
        "en": "It's a weekday, so the bank should be open.",
        "kind": "exercise",
        "ur": "آج کام کا دن ہے، اس لیے بینک کھلا ہونا چاہیے۔",
        "sd": "اڄ ڪم جو ڏينهن آهي، تنهنڪري بينڪ کليل هجڻ گهرجي."
      },
      {
        "jp": "電車はもうすぐくるはず。",
        "en": "The train should be coming soon.",
        "kind": "exercise",
        "ur": "ٹرین جلد آ جانی چاہیے۔",
        "sd": "ٽرين جلد اچڻ گهرجي."
      },
      {
        "jp": "もう3がつまつだから、さくらはもうすぐさくはずです。",
        "en": "It's already the end of March, so the cherry blossoms should bloom soon.",
        "kind": "exercise",
        "ur": "مارچ کا آخر ہے، اس لیے چیری کے پھول جلد کھلنے چاہئیں۔",
        "sd": "مارچ جو آخر آهي، تنهنڪري چيري جا گل جلد ٽڙڻ گهرجن."
      },
      {
        "jp": "このみせは、ごぜん9じにあくはずです。",
        "en": "This shop should open at 9 a.m.",
        "kind": "homework",
        "ur": "یہ دکان صبح ۹ بجے کھلنی چاہیے۔",
        "sd": "هي دڪان صبح ۹ وڳي کلڻ گهرجي."
      },
      {
        "jp": "もうよるだから、かれはいえにいるはずだ。",
        "en": "It's already night, so he should be at home.",
        "kind": "homework",
        "ur": "اب رات ہو چکی ہے، اس لیے وہ گھر پر ہونا چاہیے۔",
        "sd": "هاڻي رات ٿي وئي آهي، تنهنڪري هو گهر تي هجڻ گهرجي."
      },
      {
        "jp": "きょうはしゅくじつだから、みちはこんでいるはずだ。",
        "en": "It's a holiday today, so the roads should be crowded.",
        "kind": "homework",
        "ur": "آج عام تعطیل ہے، اس لیے سڑکوں پر بھیڑ ہونی چاہیے۔",
        "sd": "اڄ عام موڪل آهي، تنهنڪري رستن تي رش هجڻ گهرجي."
      }
    ]
  },
  {
    "id": "n4-51",
    "level": "N4",
    "lessonNumber": 16,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "て form (te-form for \"because\")",
    "kana": "〜て（原因[げんいん]・理由[りゆう]）",
    "romaji": "Te-form (for 'because')",
    "meaning": "Because ~ / Due to ~ (feelings, reactions & natural outcomes)",
    "category": "Connectors & Sentence Enders",
    "formation": "Verb (て-form) + 結果 / 理由\nい-adj (くて)\nな-adj + で\nNoun + で",
    "explanation": "The て-form can connect a cause to its natural result — especially emotional reactions ('happy to hear', 'surprised by'), inability ('too busy to go'), or apologies/thanks ('sorry for being late'). The second clause cannot be an intentional command or strong volition.",
    "examples": [
      {
        "jp": "頭がいたくて、勉強できませんでした。",
        "romaji": "",
        "en": "I couldn't study because I had a headache."
      },
      {
        "jp": "雪で、電車がおくれました。",
        "romaji": "",
        "en": "The train was delayed because of the snow."
      },
      {
        "jp": "雨が降って、道が混みました。",
        "romaji": "",
        "en": "It rained, so the roads became crowded."
      },
      {
        "jp": "忙しくて、洗濯できませんでした。",
        "romaji": "",
        "en": "I was busy, so I couldn't do the laundry."
      }
    ],
    "quiz": {
      "prompt": "道[みち]が（　　）、約束[やくそく]の時間[じかん]に遅[おく]れてすみません。",
      "promptEn": "Because the road was crowded, I'm sorry for being late for our appointment.",
      "options": [
        "混[こ]んで",
        "混[こ]むて",
        "混[こ]んだので",
        "混[こ]まないから"
      ],
      "correctIndex": 0,
      "explanation": "Verb て-form (混む → 混んで) naturally introduces a reason for an outcome or apology."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "ニュースを見て、びっくりしました。",
        "en": "I was surprised to see the news.",
        "kind": "exercise",
        "ur": "خبریں دیکھ کر میں حیران رہ گیا۔",
        "sd": "خبرون ڏسي مان حيران ٿي ويس."
      },
      {
        "jp": "うるさくて、集中できません。",
        "en": "It's noisy here, so I can't concentrate.",
        "kind": "exercise",
        "ur": "شور کی وجہ سے میں توجہ نہیں دے پا رہا ہوں۔",
        "sd": "شور سبب مان ڌيان نٿو ڏئي سگهان."
      },
      {
        "jp": "かぜで、仕事を休みました。",
        "en": "I took the day off work because of a cold.",
        "kind": "exercise",
        "ur": "زکام کی وجہ سے میں نے کام سے چھٹی لی۔",
        "sd": "زڪام سبب مون ڪم تان موڪل ورتي."
      },
      {
        "jp": "はいゆうはびょうきでなくなりました。",
        "en": "The actor died of illness.",
        "kind": "homework",
        "ur": "اداکار بیماری کے باعث انتقال کر گئے۔",
        "sd": "اداکار بيماريءَ سبب لاڏاڻو ڪري ويو."
      },
      {
        "jp": "じこででんしゃがとまりました。",
        "en": "The train stopped because of an accident.",
        "kind": "homework",
        "ur": "حادثے کی وجہ سے ٹرین رک گئی۔",
        "sd": "حادثي سبب ٽرين بيهي رهي."
      },
      {
        "jp": "てんきがわるくてざんねんです。",
        "en": "It's a shame that the weather is bad.",
        "kind": "homework",
        "ur": "موسم خراب ہونے کی وجہ سے افسوس ہے۔",
        "sd": "موسم خراب هجڻ سبب افسوس آهي."
      }
    ]
  },
  {
    "id": "n4-38",
    "level": "N4",
    "lessonNumber": 17,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "～あいだ (-aida)",
    "kana": "〜あいだ",
    "romaji": "~aida",
    "meaning": "While / During the entire time ~",
    "category": "Time & Sequence",
    "formation": "V (plain) + あいだ\nイAい + あいだ\nナAな + あいだ\nNの + あいだ",
    "explanation": "Expresses that a continuous action or state happens throughout the ENTIRE duration of A ('While I'm away, please water the plants' / 'While the baby is sleeping, I read'). Unlike 〜間に, no に is used because action B lasts the whole period.",
    "examples": [
      {
        "jp": "雨がふっているあいだ、家にいました。",
        "romaji": "",
        "en": "I stayed at home (the whole time) while it was raining."
      },
      {
        "jp": "夏休みのあいだ、日本にいました。",
        "romaji": "",
        "en": "I was in Japan during (the entire) summer vacation."
      },
      {
        "jp": "授業の間、けいたいを使わないでください。",
        "romaji": "",
        "en": "Please don't use your phone during the class."
      },
      {
        "jp": "電車に乗っている間、音楽を聞いていました。",
        "romaji": "",
        "en": "I was listening to music while I was on the train."
      },
      {
        "jp": "お母さんが料理している間、子どもはテレビを見ていました。",
        "romaji": "",
        "en": "The child was watching TV while the mother was cooking."
      }
    ],
    "quiz": {
      "prompt": "父[ちち]が旅行[りょこう]している（　　）、私[わたし]が犬[いぬ]の世話[せわ]をしました。",
      "promptEn": "During the entire time my father was traveling, I took care of the dog.",
      "options": [
        "間[あいだ]",
        "間[あいだ]に",
        "あとで",
        "ながら"
      ],
      "correctIndex": 0,
      "explanation": "Because taking care of the dog continued throughout the whole trip, use 間 (without に)."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "授業の間、けいたいを使わないでください。",
        "en": "Please don't use your phone during the class.",
        "kind": "exercise",
        "ur": "کلاس کے دوران، براہِ کرم موبائل استعمال نہ کریں۔",
        "sd": "ڪلاس دوران، مهرباني ڪري موبائل استعمال نه ڪريو."
      },
      {
        "jp": "電車に乗っている間、音楽を聞いていました。",
        "en": "I was listening to music while I was on the train.",
        "kind": "exercise",
        "ur": "ٹرین میں سفر کے دوران، میں موسیقی سن رہا تھا۔",
        "sd": "ٽرين ۾ سفر دوران، مان موسيقي ٻڌي رهيو هوس."
      },
      {
        "jp": "お母さんが料理している間、子どもはテレビを見ていました。",
        "en": "The child was watching TV while the mother was cooking.",
        "kind": "exercise",
        "ur": "جب امی کھانا پکا رہی تھیں، بچہ ٹی وی دیکھ رہا تھا۔",
        "sd": "جڏهن امڙ کاڌو پچائي رهي هئي، ٻار ٽي وي ڏسي رهيو هو."
      },
      {
        "jp": "子どもがねているあいだ、へやをそうじしました。",
        "en": "I cleaned the room while the child was sleeping.",
        "kind": "homework",
        "ur": "جب بچہ سو رہا تھا، میں نے کمرہ صاف کیا۔",
        "sd": "جڏهن ٻار سمهي رهيو هو، مون ڪمرو صاف ڪيو."
      },
      {
        "jp": "げんきなあいだ、たくさんりょこうしたいです。",
        "en": "I want to travel a lot while I'm healthy.",
        "kind": "homework",
        "ur": "جب تک میں تندرست ہوں، بہت سفر کرنا چاہتا ہوں۔",
        "sd": "جيستائين مان تندرست آهيان، گهڻو سفر ڪرڻ چاهيان ٿو."
      },
      {
        "jp": "りょこうのあいだ、たくさんしゃしんをとりました。",
        "en": "I took a lot of photos during the trip.",
        "kind": "homework",
        "ur": "سفر کے دوران، میں نے بہت سی تصویریں کھینچیں۔",
        "sd": "سفر دوران، مون گهڻيون تصويرون ڪڍيون."
      }
    ]
  },
  {
    "id": "n4-r18",
    "level": "N4",
    "lessonNumber": 18,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "～あいだに (-aida ni)",
    "kana": "〜あいだに",
    "romaji": "~aida ni",
    "meaning": "While / At some point during ~",
    "category": "Time & Sequence",
    "formation": "Verb (dictionary form) + あいだに\nVerb (ている form) + あいだに\nNoun + の + あいだに",
    "explanation": "Adding に after 間 marks a single point or short action occurring at some moment DURING an ongoing period A ('While the baby was asleep, I finished cleaning' / 'A friend came while I was out').",
    "examples": [
      {
        "jp": "日本にいるあいだに、富士山に登りました。",
        "romaji": "",
        "en": "I climbed Mt. Fuji while I was in Japan (at some point during my stay)."
      },
      {
        "jp": "ひるやすみのあいだに、コーヒーを飲んだ。",
        "romaji": "",
        "en": "I drank coffee during my lunch break."
      },
      {
        "jp": "授業のあいだに、先生に質問しました。",
        "romaji": "",
        "en": "I asked the teacher a question during the class."
      },
      {
        "jp": "留守のあいだに、友だちが来ました。",
        "romaji": "",
        "en": "A friend came while I was away."
      },
      {
        "jp": "雨が降っているあいだに、買い物に行きました。",
        "romaji": "",
        "en": "I went shopping while it was raining."
      }
    ],
    "quiz": {
      "prompt": "電車[でんしゃ]に乗[の]っている（　　）、雨[あめ]が降[ふ]ってきました。",
      "promptEn": "While I was riding the train, it started to rain.",
      "options": [
        "間[あいだ]に",
        "間[あいだ]",
        "うちに",
        "ながら"
      ],
      "correctIndex": 0,
      "explanation": "Because rain started at a specific point while riding the train, use 間に."
    },
    "verbForm": "Dictionary form\nている form",
    "exercises": [
      {
        "jp": "ねている間に、じしんがあった。",
        "en": "There was an earthquake while I was sleeping.",
        "kind": "exercise",
        "ur": "جب میں سو رہا تھا، زلزلہ آیا۔",
        "sd": "جڏهن مان سمهي رهيو هوس، زلزلو آيو."
      },
      {
        "jp": "おふろに入っている間に、友だちから電話があった。",
        "en": "I got a call from a friend while I was taking a bath.",
        "kind": "exercise",
        "ur": "جب میں نہا رہا تھا، دوست کا فون آیا۔",
        "sd": "جڏهن مان وهنجي رهيو هوس، دوست جو فون آيو."
      },
      {
        "jp": "電車を待っている間に、じどうはんばいきで飲み物を買った。",
        "en": "I bought a drink from a vending machine while I was waiting for the train.",
        "kind": "exercise",
        "ur": "ٹرین کا انتظار کرتے ہوئے، میں نے وینڈنگ مشین سے مشروب خریدا۔",
        "sd": "ٽرين جو انتظار ڪندي، مون وينڊنگ مشين مان پيئڻ جي شيءِ خريد ڪئي."
      },
      {
        "jp": "子どもがねているあいだに、ゆうはんをつくります。",
        "en": "I cook dinner while my child is sleeping.",
        "kind": "homework",
        "ur": "جب میرا بچہ سو رہا ہوتا ہے، میں رات کا کھانا بناتی ہوں۔",
        "sd": "جڏهن منهنجو ٻار سمهيل هوندو آهي، مان رات جي ماني ٺاهيندي آهيان."
      },
      {
        "jp": "ひるやすみのあいだに、レストランをよやくしました。",
        "en": "I made a restaurant reservation during my lunch break.",
        "kind": "homework",
        "ur": "دوپہر کے وقفے کے دوران، میں نے ریستوران بک کروایا۔",
        "sd": "منجهند جي وقفي دوران، مون ريسٽورينٽ بُڪ ڪرايو."
      },
      {
        "jp": "さんぽしているあいだに、あめがふりはじめました。",
        "en": "It started to rain while I was taking a walk.",
        "kind": "homework",
        "ur": "جب میں چہل قدمی کر رہا تھا، بارش شروع ہو گئی۔",
        "sd": "جڏهن مان سير ڪري رهيو هوس، برسات شروع ٿي وئي."
      }
    ]
  },
  {
    "id": "n4-16",
    "level": "N4",
    "lessonNumber": 19,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "～ことにする (-koto ni suru)",
    "kana": "〜ことにする",
    "romaji": "~ koto ni suru",
    "meaning": "Decide to ~ (personal choice)",
    "category": "Desire, Intent & Ability",
    "formation": "Verb (dictionary form) + ことにする\nVerb (ない-form) + ことにする",
    "explanation": "Indicates a conscious decision made by the subject. 〜ことにしている expresses a self-imposed habit or rule.",
    "examples": [
      {
        "jp": "お酒をやめることにした。",
        "romaji": "",
        "en": "I decided to quit drinking alcohol."
      },
      {
        "jp": "夜は、テレビを見ないことにしました。",
        "romaji": "",
        "en": "I decided not to watch TV at night."
      },
      {
        "jp": "けんこうのために、毎日30分うんどうすることにしました。",
        "romaji": "",
        "en": "I decided to exercise for 30 minutes every day for my health."
      },
      {
        "jp": "今日は甘いものを食べないことにしました。",
        "romaji": "",
        "en": "Today I decided not to eat sweets."
      },
      {
        "jp": "来年日本に行くことにします。",
        "romaji": "",
        "en": "I've decided to go to Japan next year."
      }
    ],
    "quiz": {
      "prompt": "来月[らいげつ]から日本語[にほんご]の学校[がっこう]に（　　）ことにしました。",
      "promptEn": "I decided to attend a Japanese language school starting next month.",
      "options": [
        "通う",
        "通って",
        "通った",
        "通い"
      ],
      "correctIndex": 0,
      "explanation": "ことにする attaches to the dictionary form (通う) or ない-form."
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "けんこうのために、毎日30分うんどうすることにしました。",
        "en": "I decided to exercise for 30 minutes every day for my health.",
        "kind": "exercise",
        "ur": "صحت کے لیے، میں نے روزانہ ۳۰ منٹ ورزش کرنے کا فیصلہ کیا۔",
        "sd": "صحت لاءِ، مون روزانو ۳۰ منٽ ورزش ڪرڻ جو فيصلو ڪيو."
      },
      {
        "jp": "7月に、テストを受けることにしました。",
        "en": "I decided to take a test in July.",
        "kind": "exercise",
        "ur": "جولائی میں، میں نے امتحان دینے کا فیصلہ کیا۔",
        "sd": "جولاءِ ۾، مون امتحان ڏيڻ جو فيصلو ڪيو."
      },
      {
        "jp": "ちょきんのために、あまり外食しないことにしました。",
        "en": "I decided not to eat out very often to save money.",
        "kind": "exercise",
        "ur": "پیسے بچانے کے لیے، میں نے باہر کم کھانے کا فیصلہ کیا۔",
        "sd": "پئسا بچائڻ لاءِ، مون ٻاهر گهٽ کائڻ جو فيصلو ڪيو."
      },
      {
        "jp": "きょうはゆきがふっているので、いえにいることにしました。",
        "en": "Because it's snowing today, I decided to stay at home.",
        "kind": "homework",
        "ur": "آج برف باری ہو رہی ہے، اس لیے میں نے گھر پر رہنے کا فیصلہ کیا۔",
        "sd": "اڄ برفباري پئي پوي، تنهنڪري مون گهر تي رهڻ جو فيصلو ڪيو."
      },
      {
        "jp": "りゅうがくするために、ちょきんすることにしました。",
        "en": "I decided to save money in order to study abroad.",
        "kind": "homework",
        "ur": "بیرون ملک تعلیم کے لیے، میں نے پیسے بچانے کا فیصلہ کیا۔",
        "sd": "ٻاهرين ملڪ پڙهائي لاءِ، مون پئسا بچائڻ جو فيصلو ڪيو."
      },
      {
        "jp": "しけんまで、ゲームをしないことにしました。",
        "en": "I decided not to play games until the exam.",
        "kind": "homework",
        "ur": "امتحان تک، میں نے گیم نہ کھیلنے کا فیصلہ کیا۔",
        "sd": "امتحان تائين، مون گيم نه کيڏڻ جو فيصلو ڪيو."
      }
    ]
  },
  {
    "id": "n4-17",
    "level": "N4",
    "lessonNumber": 20,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "～ことになる (-koto ni naru)",
    "kana": "〜ことになる",
    "romaji": "~ koto ni naru",
    "meaning": "It has been decided that ~ (external decision / outcome)",
    "category": "Desire, Intent & Ability",
    "formation": "Verb (dictionary form) + ことになる\nVerb (ない-form) + ことになる",
    "explanation": "Indicates a decision made by an organization, circumstances, or another party rather than solely the speaker’s personal will.",
    "examples": [
      {
        "jp": "手術を受けることになった。",
        "romaji": "",
        "en": "It has been decided that I will have surgery. (It turned out that I will have surgery.)"
      },
      {
        "jp": "来月、ちがう町にひっこすことになりました。",
        "romaji": "",
        "en": "It has been decided that I will move to a different town next month. (It turns out that I will move to a different town next month.)"
      },
      {
        "jp": "来月から日本で働くことになりました。",
        "romaji": "",
        "en": "It's been decided that I'll work in Japan starting next month."
      },
      {
        "jp": "雨のため、試合は中止になることになりました。",
        "romaji": "",
        "en": "Because of the rain, it has been decided that the game will be canceled."
      },
      {
        "jp": "会議はオンラインで行うことになりました。",
        "romaji": "",
        "en": "It's been decided that the meeting will be held online."
      }
    ],
    "quiz": {
      "prompt": "会議[かいぎ]の結果[けっか]、新しいプロジェクトを始[はじ]める（　　）。",
      "promptEn": "As a result of the meeting, it was decided to start a new project.",
      "options": [
        "ことにしました",
        "ことになりました",
        "ようになりました",
        "つもりです"
      ],
      "correctIndex": 1,
      "explanation": "A company/meeting decision uses 〜ことになりました."
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "体調が悪いので、しごとを一週間休むことになった。",
        "en": "Because my health is not good, it was decided that I will take a week off work.",
        "kind": "exercise",
        "ur": "طبیعت خراب ہونے کی وجہ سے طے ہوا کہ میں ایک ہفتہ کام سے چھٹی لوں گا۔",
        "sd": "طبيعت خراب هجڻ سبب طئي ٿيو ته مان هڪ هفتو ڪم تان موڪل وٺندس."
      },
      {
        "jp": "一日から十日まで、中国に出張することになった。",
        "en": "It has been decided that I will go on a business trip to China from the 1st to the 10th.",
        "kind": "exercise",
        "ur": "طے پایا ہے کہ یکم سے دس تاریخ تک میں چین کاروباری دورے پر جاؤں گا۔",
        "sd": "طئي ٿيو آهي ته پهرين کان ڏهين تاريخ تائين مان چين ڪاروباري دوري تي ويندس."
      },
      {
        "jp": "ズームでかいぎをすることになりました。",
        "en": "It's been decided that we do the meeting on Zoom.",
        "kind": "homework",
        "ur": "طے ہوا ہے کہ ہم زوم پر میٹنگ کریں گے۔",
        "sd": "طئي ٿيو آهي ته اسان زوم تي ميٽنگ ڪنداسين."
      },
      {
        "jp": "らいげつ、みせをしめることになりました。",
        "en": "It's been decided that we close the store next month.",
        "kind": "homework",
        "ur": "طے ہوا ہے کہ ہم اگلے مہینے دکان بند کر دیں گے۔",
        "sd": "طئي ٿيو آهي ته اسان ايندڙ مهيني دڪان بند ڪنداسين."
      },
      {
        "jp": "りこんすることになりました。",
        "en": "We ended up getting divorced.",
        "kind": "homework",
        "ur": "آخرکار ہماری طلاق طے ہو گئی۔",
        "sd": "نيٺ اسان جي طلاق طئي ٿي وئي."
      }
    ]
  },
  {
    "id": "n4-r21",
    "level": "N4",
    "lessonNumber": 21,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "ことがある (koto ga aru)",
    "kana": "ことがある（辞書形・ない形）",
    "romaji": "V-dict / V-nai + koto ga aru",
    "meaning": "Sometimes ~ / There are times when ~",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (dictionary form) + ことがある\nVerb (ない-form) + ことがある\nVerb (dictionary form) + こともある (when contrasting/adding \"also/too\" to a usual habit or situation)\nVerb (ない-form) + こともある",
    "explanation": "At N4 level, attaching ことがある to the Dictionary Form or ない-form (instead of the た-form!) means 'sometimes ~' or 'there are times when ~ happens' — describing occasional habits or situations rather than past experience.",
    "examples": [
      {
        "jp": "仕事のあとで、友だちと飲みに行くことがあります。",
        "romaji": "",
        "en": "I sometimes go out for drinks with friends after work."
      },
      {
        "jp": "ふだんは電車で行きますが、バスで行くこともあります。",
        "romaji": "",
        "en": "I usually go by train, but I sometimes go by bus too."
      },
      {
        "jp": "朝はパンを食べますが、ごはんを食べることもあります。",
        "romaji": "",
        "en": "I usually eat bread in the morning, but I sometimes eat rice."
      },
      {
        "jp": "雨の日は家にいることがあります。",
        "romaji": "",
        "en": "On rainy days, I sometimes stay at home."
      },
      {
        "jp": "電車が遅れることがあります。",
        "romaji": "",
        "en": "Trains are sometimes late."
      }
    ],
    "quiz": {
      "prompt": "週末[しゅうまつ]は、レストランで食事[しょくじ]を（　　）ことがあります。",
      "promptEn": "On weekends, I sometimes eat a meal at a restaurant.",
      "options": [
        "する",
        "した",
        "して",
        "しよう"
      ],
      "correctIndex": 0,
      "explanation": "Use Dictionary Form (する) + ことがある for 'sometimes do ~'. (Past た-form した + ことがある means 'have done before'.)"
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "予定は、変わることがあります。",
        "en": "Plans sometimes change.",
        "kind": "exercise",
        "ur": "منصوبے کبھی کبھی بدل جاتے ہیں۔",
        "sd": "منصوبا ڪڏهن ڪڏهن بدلجي ويندا آهن."
      },
      {
        "jp": "朝はパンを食べますが、ごはんを食べることもあります。",
        "en": "I usually eat bread in the morning, but I sometimes eat rice too.",
        "kind": "exercise",
        "ur": "صبح میں عام طور پر ڈبل روٹی کھاتا ہوں، لیکن کبھی کبھی چاول بھی کھاتا ہوں۔",
        "sd": "صبح جو مان عام طور بريڊ کائيندو آهيان، پر ڪڏهن ڪڏهن چانور به کائيندو آهيان."
      },
      {
        "jp": "雨の日は家にいますが、出かけることもあります。",
        "en": "On rainy days, I usually stay home, but I sometimes go out too.",
        "kind": "exercise",
        "ur": "بارش کے دنوں میں میں گھر پر رہتا ہوں، لیکن کبھی کبھی باہر بھی جاتا ہوں۔",
        "sd": "برسات جي ڏينهن ۾ مان گهر تي رهندو آهيان، پر ڪڏهن ڪڏهن ٻاهر به ويندو آهيان."
      },
      {
        "jp": "ふだんはオフィスで働きますが、家やカフェで働くこともあります。",
        "en": "I usually work at the office, but I sometimes work at home or at a café.",
        "kind": "homework",
        "ur": "عام طور پر میں دفتر میں کام کرتا ہوں، لیکن کبھی کبھی گھر یا کیفے میں بھی کام کرتا ہوں۔",
        "sd": "عام طور تي مان آفيس ۾ ڪم ڪندو آهيان، پر ڪڏهن ڪڏهن گهر يا ڪيفي ۾ به ڪم ڪندو آهيان."
      },
      {
        "jp": "雨が強い日は、タクシーを使うことがあります。",
        "en": "On days when the rain is heavy, I sometimes use a taxi.",
        "kind": "homework",
        "ur": "تیز بارش کے دنوں میں، میں کبھی کبھی ٹیکسی استعمال کرتا ہوں۔",
        "sd": "تيز برسات جي ڏينهن ۾، مان ڪڏهن ڪڏهن ٽيڪسي استعمال ڪندو آهيان."
      },
      {
        "jp": "天気がいい日は、もう少し遠くまで歩くことがあります。",
        "en": "When the weather is nice, I sometimes walk a little farther.",
        "kind": "homework",
        "ur": "موسم اچھا ہونے پر، میں کبھی کبھی تھوڑا دور تک پیدل چلتا ہوں۔",
        "sd": "موسم سٺي هجڻ تي، مان ڪڏهن ڪڏهن ٿورو پري تائين پيادل هلندو آهيان."
      }
    ]
  },
  {
    "id": "n4-01",
    "level": "N4",
    "lessonNumber": 22,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "Potential Form (kanoukei)",
    "kana": "〜られる・〜える",
    "romaji": "~ rareru / ~ eru",
    "meaning": "Can ~ / Be able to ~",
    "category": "Desire, Intent & Ability",
    "formation": "• Group 1: Change final う-sound to え-sound + る (e.g., 書く → 書ける / 話す → 話せる)\n• Group 2: Drop る + られる (e.g., 食べる → 食べられる / 見る → 見られる)\n• Group 3: する → できる / 来る → 来られる\n• Particle Rule: Object particle を usually changes to が (Noun + が + Potential Verb)",
    "explanation": "Expresses personal ability or circumstantial possibility. Objects of potential verbs are usually marked with が rather than を.",
    "examples": [
      {
        "jp": "日本語が話せます。",
        "romaji": "",
        "en": "I can speak Japanese."
      },
      {
        "jp": "漢字が書けますか。",
        "romaji": "",
        "en": "Can you write kanji?"
      },
      {
        "jp": "辛い食べ物が食べられません。",
        "romaji": "",
        "en": "I can’t eat spicy food."
      }
    ],
    "quiz": {
      "prompt": "この店[みせ]ではクレジットカードが（　　）。",
      "promptEn": "Credit cards can be used at this shop.",
      "options": [
        "使います",
        "使えます",
        "使われます",
        "使わせます"
      ],
      "correctIndex": 1,
      "explanation": "Potential form of 使う (u → e + る) is 使える → 使えます."
    },
    "verbForm": "Group 1 (u-verbs)\nGroup 2 (ru-verbs)\nGroup 3 (irregular)",
    "exercises": [
      {
        "jp": "今晩、来られますか。",
        "en": "Can you come tonight?",
        "kind": "exercise",
        "ur": "کیا آپ آج رات آ سکتے ہیں؟",
        "sd": "ڇا اوهان اڄ رات اچي سگهو ٿا؟"
      },
      {
        "jp": "泳げます。",
        "en": "I can swim.",
        "kind": "exercise",
        "ur": "میں تیر سکتا ہوں۔",
        "sd": "مان تري سگهان ٿو."
      },
      {
        "jp": "日本の新聞が読めます。",
        "en": "I can read Japanese newspapers.",
        "kind": "exercise",
        "ur": "میں جاپانی اخبار پڑھ سکتا ہوں۔",
        "sd": "مان جاپاني اخبار پڙهي سگهان ٿو."
      },
      {
        "jp": "車が運転できます。",
        "en": "I can drive a car.",
        "kind": "homework",
        "ur": "میں گاڑی چلا سکتا ہوں۔",
        "sd": "مان گاڏي هلائي سگهان ٿو."
      },
      {
        "jp": "お箸が使えますか。",
        "en": "Can you use chopsticks?",
        "kind": "homework",
        "ur": "کیا آپ چاپ اسٹکس استعمال کر سکتے ہیں؟",
        "sd": "ڇا اوهان چاپ اسٽڪس استعمال ڪري سگهو ٿا؟"
      },
      {
        "jp": "昨日の夜はよく寝られませんでした。",
        "en": "I couldn’t sleep well last night.",
        "kind": "homework",
        "ur": "کل رات میں اچھی طرح سو نہیں سکا۔",
        "sd": "گذريل رات مان چڱيءَ طرح سمهي نه سگهيس."
      }
    ]
  },
  {
    "id": "n4-49",
    "level": "N4",
    "lessonNumber": 23,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "かどうか (ka dou ka)",
    "kana": "〜かどうか",
    "romaji": "~ ka dou ka",
    "meaning": "Whether ~ or not",
    "category": "Connectors & Sentence Enders",
    "formation": "Verb (plain form) + かどうか\nい-adjective (plain form) + かどうか\nな-adjective + かどうか\nNoun + かどうか",
    "explanation": "Embeds a yes/no question inside a larger sentence (e.g., \"I don’t know whether he will come or not\").",
    "examples": [
      {
        "jp": "明日、雨が降るかどうかわかりません。",
        "romaji": "",
        "en": "I don’t know whether it will rain or not tomorrow."
      },
      {
        "jp": "彼女がコーヒーが好きかどうか知っていますか。",
        "romaji": "",
        "en": "Do you know whether she likes coffee or not?"
      }
    ],
    "quiz": {
      "prompt": "この料理[りょうり]が（　　）かどうか、食べてみないとわかりません。",
      "promptEn": "I won’t know whether this dish is delicious or not unless I try it.",
      "options": [
        "おいしい",
        "おいしいだ",
        "おいしくて",
        "おいしいな"
      ],
      "correctIndex": 0,
      "explanation": "かどうか follows plain forms directly (おいしい)."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "彼が来るかどうかわからない。",
        "en": "I don’t know whether he is coming or not.",
        "kind": "exercise",
        "ur": "مجھے نہیں معلوم کہ وہ آئے گا یا نہیں۔",
        "sd": "مون کي خبر ناهي ته هو ايندو يا نه."
      },
      {
        "jp": "お店が開いているかどうか調べます。",
        "en": "I am checking whether this shop is open now.",
        "kind": "exercise",
        "ur": "میں پتہ کر رہا ہوں کہ دکان کھلی ہے یا نہیں۔",
        "sd": "مان پتو لڳائي رهيو آهيان ته دڪان کليل آهي يا نه."
      },
      {
        "jp": "この電車が新宿に止まるかどうかわからない。",
        "en": "I don’t know whether this train stops at Shinjuku or not.",
        "kind": "exercise",
        "ur": "مجھے نہیں معلوم کہ یہ ٹرین شنجوکو پر رکتی ہے یا نہیں۔",
        "sd": "مون کي خبر ناهي ته هي ٽرين شنجوڪو تي بيهي ٿي يا نه."
      },
      {
        "jp": "行くかどうか、まだわかりません。",
        "en": "I don’t know whether I will go or not.",
        "kind": "homework",
        "ur": "مجھے ابھی نہیں معلوم کہ میں جاؤں گا یا نہیں۔",
        "sd": "مون کي اڃا خبر ناهي ته مان ويندس يا نه."
      },
      {
        "jp": "雨が降るかどうか、調べます。",
        "en": "I’ll check whether it will rain or not.",
        "kind": "homework",
        "ur": "میں دیکھوں گا کہ بارش ہو گی یا نہیں۔",
        "sd": "مان چڪاس ڪندس ته برسات پوندي يا نه."
      },
      {
        "jp": "その店が開いているかどうか、確認してください。",
        "en": "Please check whether the store is open or not.",
        "kind": "homework",
        "ur": "براہِ کرم چیک کریں کہ وہ دکان کھلی ہے یا نہیں۔",
        "sd": "مهرباني ڪري چڪاس ڪريو ته اهو دڪان کليل آهي يا نه."
      }
    ]
  },
  {
    "id": "n4-50",
    "level": "N4",
    "lessonNumber": 24,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "～か (-ka - embedded question)",
    "kana": "疑問詞＋〜か",
    "romaji": "Question Word + ~ ka",
    "meaning": "Embedded wh-question (\"where ~\", \"what ~\", \"when ~\")",
    "category": "Connectors & Sentence Enders",
    "formation": "Question word + Verb (plain form) + か + Verb/Expression\nQuestion word + い-adjective (plain form) + か + Verb/Expression\nQuestion word + な-adjective + か + Verb/Expression\nQuestion word + Noun + か + Verb/Expression",
    "explanation": "Turns a wh-question into an embedded noun clause inside verbs like 知る, わかる, 覚える, 聞く.",
    "examples": [
      {
        "jp": "駅がどこにあるかわかりません。",
        "romaji": "",
        "en": "I don’t know where the station is."
      },
      {
        "jp": "会議が何時から始まるか教えてください。",
        "romaji": "",
        "en": "Please tell me what time the meeting starts."
      }
    ],
    "quiz": {
      "prompt": "山田[やまだ]さんが何時[なんじ]に（　　）か、教[おし]えてください。",
      "promptEn": "Please tell me what time Mr. Yamada will arrive.",
      "options": [
        "着く",
        "着くだ",
        "着きます",
        "着くの"
      ],
      "correctIndex": 0,
      "explanation": "Embedded questions use plain form (着く) before か."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "これが何かわかりません。",
        "en": "I don’t know what this is.",
        "kind": "exercise",
        "ur": "مجھے نہیں معلوم کہ یہ کیا ہے۔",
        "sd": "مون کي خبر ناهي ته هي ڇا آهي."
      },
      {
        "jp": "トイレがどこにあるか教えてください。",
        "en": "Please tell me where the restroom is.",
        "kind": "exercise",
        "ur": "براہِ کرم بتائیے کہ باتھ روم کہاں ہے۔",
        "sd": "مهرباني ڪري ٻڌايو ته غسل خانو ڪٿي آهي."
      },
      {
        "jp": "電車がいつ着くか知っていますか。",
        "en": "Do you know when the train arrives?",
        "kind": "exercise",
        "ur": "کیا آپ کو معلوم ہے کہ ٹرین کب پہنچے گی؟",
        "sd": "ڇا اوهان کي خبر آهي ته ٽرين ڪڏهن پهچندي؟"
      },
      {
        "jp": "何時から始まるか、教えてください。",
        "en": "Please tell me what time it starts.",
        "kind": "homework",
        "ur": "براہِ کرم بتائیے کہ یہ کتنے بجے شروع ہو گا۔",
        "sd": "مهرباني ڪري ٻڌايو ته هي ڪهڙي وڳي شروع ٿيندو."
      },
      {
        "jp": "彼が来るか、わかりません。",
        "en": "I don’t know whether he will come or not.",
        "kind": "homework",
        "ur": "مجھے نہیں معلوم کہ وہ آئے گا یا نہیں۔",
        "sd": "مون کي خبر ناهي ته هو ايندو يا نه."
      },
      {
        "jp": "この電車が新宿に行くか、確認します。",
        "en": "I’ll check whether this train goes to Shinjuku.",
        "kind": "homework",
        "ur": "میں چیک کروں گا کہ یہ ٹرین شنجوکو جاتی ہے یا نہیں۔",
        "sd": "مان چڪاس ڪندس ته هي ٽرين شنجوڪو وڃي ٿي يا نه."
      }
    ]
  },
  {
    "id": "n4-71",
    "level": "N4",
    "lessonNumber": 25,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "という (to iu)",
    "kana": "という",
    "romaji": "to iu",
    "meaning": "Called ~ / Named ~ / Means that ~",
    "category": "Connectors & Sentence Enders",
    "formation": "Noun + という + Noun\nNoun + っていう + Noun (casual)\nNoun + って + Noun (casual)",
    "explanation": "Links a specific name, word, or clause to a noun or definition: (1) introducing something unfamiliar ('a town called Kamakura', 'a person named Tanaka'), or (2) defining what a word/sign means ('A means B').",
    "examples": [
      {
        "jp": "これは桜という花です。",
        "romaji": "",
        "en": "This is a flower called sakura."
      },
      {
        "jp": "日本には富士山という山があります。",
        "romaji": "",
        "en": "There is a mountain called Mount Fuji in Japan."
      },
      {
        "jp": "これはドラえもんっていうアニメです。",
        "romaji": "",
        "en": "This is an anime called Doraemon."
      },
      {
        "jp": "友達にケンって人がいます。",
        "romaji": "",
        "en": "I have a friend called Ken."
      }
    ],
    "quiz": {
      "prompt": "昨日[きのう]、「さくら」（　　）レストランへ行[い]きました。",
      "promptEn": "Yesterday I went to a restaurant called 'Sakura'.",
      "options": [
        "という",
        "といった",
        "というのは",
        "とみえる"
      ],
      "correctIndex": 0,
      "explanation": "Place という between the name and the category noun: 「さくら」というレストラン."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun",
    "exercises": [
      {
        "jp": "おもてなしという言葉を知っていますか。",
        "en": "Do you know the word \"omotenashi\"?",
        "kind": "exercise",
        "ur": "کیا آپ لفظ \"اوموتیناشی\" جانتے ہیں؟",
        "sd": "ڇا اوهان لفظ \"اوموتيناشي\" ڄاڻو ٿا؟"
      },
      {
        "jp": "トトロという映画を一度見たことがあります。",
        "en": "I have seen a movie called Totoro once.",
        "kind": "exercise",
        "ur": "میں نے ایک بار \"توتورو\" نام کی فلم دیکھی ہے۔",
        "sd": "مون هڪ ڀيرو \"توتورو\" نالي فلم ڏٺي آهي."
      },
      {
        "jp": "昨夜はさくらというレストランに行きました。",
        "en": "I went to a restaurant called Sakura last night.",
        "kind": "exercise",
        "ur": "کل رات میں ساکورا نام کے ریستوران گیا تھا۔",
        "sd": "گذريل رات مان ساڪورا نالي ريسٽورينٽ ويو هوس."
      },
      {
        "jp": "トトロという映画を知っていますか。",
        "en": "Do you know a movie called Totoro?",
        "kind": "homework",
        "ur": "کیا آپ \"توتورو\" نام کی فلم جانتے ہیں؟",
        "sd": "ڇا اوهان \"توتورو\" نالي فلم ڄاڻو ٿا؟"
      },
      {
        "jp": "日本にはおもてなしという文化があります。",
        "en": "Japan has a culture called omotenashi.",
        "kind": "homework",
        "ur": "جاپان میں \"اوموتیناشی\" نام کی ایک ثقافت ہے۔",
        "sd": "جاپان ۾ \"اوموتيناشي\" نالي هڪ ثقافت آهي."
      },
      {
        "jp": "ゆきという友達がいます。",
        "en": "I have a friend called Yuki.",
        "kind": "homework",
        "ur": "میری یُوکی نام کی ایک دوست ہے۔",
        "sd": "منهنجي يوڪي نالي هڪ دوست آهي."
      }
    ]
  },
  {
    "id": "n4-r26",
    "level": "N4",
    "lessonNumber": 26,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "しか～ない (shika ~ nai)",
    "kana": "〜しか〜ない",
    "romaji": "~ shika ~ nai",
    "meaning": "Only ~ (with a nuance of \"not enough\")",
    "category": "Comparisons & Degree",
    "formation": "Noun + しか + Verb (negative form)",
    "explanation": "Must always pair with a negative verb! Emphasizes insufficiency (\"nothing more than ~\").",
    "examples": [
      {
        "jp": "お金が100円しかありません。",
        "romaji": "",
        "en": "I only have 100 yen."
      },
      {
        "jp": "彼と10分しか話しませんでした。",
        "romaji": "",
        "en": "I only talked with him for 10 minutes."
      },
      {
        "jp": "りんごを一つしか食べませんでした。",
        "romaji": "",
        "en": "I only ate one apple."
      }
    ],
    "quiz": {
      "prompt": "パンが一つ（　　）残[のこ]っていません。",
      "promptEn": "There is only one piece of bread left.",
      "options": [
        "だけ",
        "しか",
        "ほど",
        "ばかり"
      ],
      "correctIndex": 1,
      "explanation": "Because the predicate is negative (残っていません), use しか."
    },
    "verbForm": "Negative form",
    "exercises": [
      {
        "jp": "今日は授業が一つしかありません。",
        "en": "Today there is only one class.",
        "kind": "exercise",
        "ur": "آج صرف ایک ہی کلاس ہے۔",
        "sd": "اڄ صرف هڪ ئي ڪلاس آهي."
      },
      {
        "jp": "1月は休みが3日しかありませんでした。",
        "en": "In January I only had three days off.",
        "kind": "exercise",
        "ur": "جنوری میں مجھے صرف ۳ دن کی چھٹی ملی تھی۔",
        "sd": "جنوري ۾ مون کي صرف ۳ ڏينهن جي موڪل ملي هئي."
      },
      {
        "jp": "試験まであと1週間しかありません。",
        "en": "There is only one week left until the exam.",
        "kind": "exercise",
        "ur": "امتحان میں اب صرف ۱ ہفتہ باقی ہے۔",
        "sd": "امتحان تائين هاڻي صرف ۱ هفتو باقي آهي."
      },
      {
        "jp": "今日は1時間しか勉強しませんでした。",
        "en": "I studied for only one hour today.",
        "kind": "homework",
        "ur": "آج میں نے صرف ۱ گھنٹہ پڑھائی کی۔",
        "sd": "اڄ مون صرف ۱ ڪلاڪ پڙهائي ڪئي."
      },
      {
        "jp": "この町には小さい店しかありません。",
        "en": "There are only small shops in this town.",
        "kind": "homework",
        "ur": "اس قصبے میں صرف چھوٹی دکانیں ہیں۔",
        "sd": "هن شهر ۾ صرف ننڍا دڪان آهن."
      },
      {
        "jp": "ひらがなしか知りません。",
        "en": "I only know hiragana.",
        "kind": "homework",
        "ur": "مجھے صرف ہیراگانا آتی ہے۔",
        "sd": "مون کي صرف هيراگانا اچي ٿي."
      }
    ]
  },
  {
    "id": "n4-03",
    "level": "N4",
    "lessonNumber": 27,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "たら (-tara - if)",
    "kana": "〜たら（条件[じょうけん]：もし〜）",
    "romaji": "~tara (if / conditional)",
    "meaning": "If ~ (conditional for future/hypothetical events)",
    "category": "Conditionals",
    "formation": "Verb (past plain form) + ら\nい-adjective (past plain form) + ら\nな-adjective (past plain form) + ら\nNoun (past plain form) + ら",
    "explanation": "Formed by adding ら to the plain past (た-form) of verbs, adjectives, or nouns. Expresses 'If ~ happens' or 'If ~ is the case' for specific situations, invitations, plans, or requests once condition A is satisfied.",
    "examples": [
      {
        "jp": "雨が降ったら、家にいます。",
        "romaji": "",
        "en": "If it rains, I will stay home."
      },
      {
        "jp": "お金があったら、旅行します。",
        "romaji": "",
        "en": "If I have money, I will travel."
      }
    ],
    "quiz": {
      "prompt": "安[やす]（　　）、そのカメラを買[か]いたいです。",
      "promptEn": "If it is cheap, I want to buy that camera.",
      "options": [
        "かったら",
        "くたら",
        "いったら",
        "だったら"
      ],
      "correctIndex": 0,
      "explanation": "Past form of い-adjective 安い is 安かった; add ら → 安かったら (if it's cheap)."
    },
    "verbForm": "Past plain form (た-form)",
    "exercises": [
      {
        "jp": "日本に行ったら、寿司を食べたいです。",
        "en": "If I go to Japan, I would like to eat sushi.",
        "kind": "exercise",
        "ur": "اگر میں جاپان جاؤں گا، تو سوشی کھانا چاہوں گا۔",
        "sd": "جيڪڏهن مان جاپان ويس، ته سوشي کائڻ چاهيندس."
      },
      {
        "jp": "雨が降らなかったら、散歩します。",
        "en": "If it doesn’t rain, I will take a walk.",
        "kind": "exercise",
        "ur": "اگر بارش نہ ہوئی، تو میں چہل قدمی کروں گا۔",
        "sd": "جيڪڏهن برسات نه پئي، ته مان سير ڪندس."
      },
      {
        "jp": "仕事が忙しかったら、早く帰れません。",
        "en": "If work is busy, I cannot go home early.",
        "kind": "exercise",
        "ur": "اگر کام مصروف ہو، تو میں جلدی گھر نہیں آ سکتا۔",
        "sd": "جيڪڏهن ڪم مصروف هجي، ته مان جلد گهر نٿو اچي سگهان."
      },
      {
        "jp": "わからないことがあったら、聞いてください。",
        "en": "If there is something you don’t understand, please ask me.",
        "kind": "exercise",
        "ur": "اگر کوئی بات سمجھ نہ آئے، تو براہِ کرم پوچھ لیجیے۔",
        "sd": "جيڪڏهن ڪا ڳالهه سمجهه ۾ نه اچي، ته مهرباني ڪري پڇجو."
      },
      {
        "jp": "時間があったら、旅行したいです。",
        "en": "If I have time, I would like to travel.",
        "kind": "homework",
        "ur": "اگر وقت ملے، تو میں سفر کرنا چاہتا ہوں۔",
        "sd": "جيڪڏهن وقت ملي، ته مان سفر ڪرڻ چاهيان ٿو."
      },
      {
        "jp": "明日晴れたら、公園に行きましょう。",
        "en": "If tomorrow is sunny, let’s go to the park.",
        "kind": "homework",
        "ur": "اگر کل دھوپ نکلی، تو چلیں پارک چلتے ہیں۔",
        "sd": "جيڪڏهن سڀاڻي اس نڪتي، ته هلون پارڪ هلون."
      },
      {
        "jp": "暇だったら、行きます。",
        "en": "If it’s free, I will go.",
        "kind": "homework",
        "ur": "اگر فرصت ہوئی، تو میں جاؤں گا۔",
        "sd": "جيڪڏهن فرصت هوندي، ته مان ويندس."
      }
    ]
  },
  {
    "id": "n4-84",
    "level": "N4",
    "lessonNumber": 28,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "たら (-tara - when)",
    "kana": "〜たら（時[とき]：〜たあとで）",
    "romaji": "~tara (when / after ~)",
    "meaning": "When ~ / Once ~ happens (sequence & discovery)",
    "category": "Time & Sequence",
    "formation": "Short past form (た-form) + ら",
    "explanation": "Besides 'if', 〜たら means 'when / once A finishes, do B' for things certain to occur (like getting home or turning 20), AND describes unexpected past discoveries ('When I opened the window, it was snowing').",
    "examples": [
      {
        "jp": "春になったら、花が咲きます。",
        "romaji": "",
        "en": "When spring comes, flowers bloom."
      },
      {
        "jp": "宿題が終わったら、ゲームをします。",
        "romaji": "",
        "en": "After I finish my homework, I will play games."
      }
    ],
    "quiz": {
      "prompt": "この仕事[しごと]が（　　）、コーヒーを飲[の]みに行[い]きましょう。",
      "promptEn": "When this work finishes, let's go drink coffee.",
      "options": [
        "終[お]わったら",
        "終[お]わると",
        "終[お]わるなら",
        "終[お]われば"
      ],
      "correctIndex": 0,
      "explanation": "Use 〜たら (終わったら) when B happens right after A completes ('when/once A is done, let's do B')."
    },
    "verbForm": "Short past form (た-form)",
    "exercises": [
      {
        "jp": "12時になったら、店が混みます。",
        "en": "When it becomes 12, the shop gets crowded.",
        "kind": "exercise",
        "ur": "۱۲ بجتے ہی دکان میں بھیڑ ہو جاتی ہے۔",
        "sd": "۱۲ وڳڻ شرط دڪان ۾ رش ٿي ويندي آهي."
      },
      {
        "jp": "ボタンを押したら、店員が来ます。",
        "en": "When you press the button, a staff member will come.",
        "kind": "exercise",
        "ur": "بٹن دبانے پر ملازم آ جائے گا۔",
        "sd": "بٽڻ دٻائڻ تي ملازم اچي ويندو."
      },
      {
        "jp": "スケジュールを確認したら、予約します。",
        "en": "After I check the schedule, I will make a reservation.",
        "kind": "exercise",
        "ur": "شیڈول چیک کرنے کے بعد میں بکنگ کروں گا۔",
        "sd": "شيڊول چڪاس ڪرڻ کان پوءِ مان بُڪنگ ڪندس."
      },
      {
        "jp": "服を着替えたら、出かけます。",
        "en": "After I change my clothes, I will go out.",
        "kind": "exercise",
        "ur": "کپڑے بدلنے کے بعد میں باہر جاؤں گا۔",
        "sd": "ڪپڙا مٽائڻ کان پوءِ مان ٻاهر ويندس."
      },
      {
        "jp": "家に帰ったら、電話します。",
        "en": "When I get home, I will call you.",
        "kind": "homework",
        "ur": "گھر پہنچنے پر میں فون کروں گا۔",
        "sd": "گهر پهچڻ تي مان فون ڪندس."
      },
      {
        "jp": "春になったら、旅行に行きます。",
        "en": "When spring comes, I will travel.",
        "kind": "homework",
        "ur": "بہار آنے پر میں سفر پر جاؤں گا۔",
        "sd": "بهار اچڻ تي مان سفر تي ويندس."
      },
      {
        "jp": "食べ終わったら、コーヒーを飲みます。",
        "en": "After I finish eating, I will drink coffee.",
        "kind": "homework",
        "ur": "کھانا ختم کرنے کے بعد میں کافی پیوں گا۔",
        "sd": "ماني کائي پوري ڪرڻ کان پوءِ مان ڪافي پيئندس."
      }
    ]
  },
  {
    "id": "n4-91",
    "level": "N4",
    "lessonNumber": 29,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "Noun が する (noun ga suru)",
    "kana": "〜がする",
    "romaji": "~ ga suru",
    "meaning": "Sense / Smell / Taste / Sound / Feel ~",
    "category": "Verb Forms & Aspect",
    "formation": "Noun + がする",
    "explanation": "Describes perceiving a sensory impression or feeling (\"smells good\", \"hear a sound\", \"have a feeling that...\").",
    "examples": [
      {
        "jp": "変な音がする。",
        "romaji": "",
        "en": "I hear a strange sound."
      },
      {
        "jp": "いい匂いがする。",
        "romaji": "",
        "en": "It smells good."
      },
      {
        "jp": "外で大きい音がしました。",
        "romaji": "",
        "en": "I heard a loud sound outside."
      },
      {
        "jp": "このスープは変な味がする。",
        "romaji": "",
        "en": "This soup tastes strange."
      },
      {
        "jp": "寒気がする。",
        "romaji": "",
        "en": "I feel chills."
      }
    ],
    "quiz": {
      "prompt": "このスープは変[へん]な味[あじ]（　　）します。",
      "promptEn": "This soup has a strange taste.",
      "options": [
        "を",
        "が",
        "に",
        "で"
      ],
      "correctIndex": 1,
      "explanation": "Sensory nouns take が before します."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun (音, におい, 味, 感じ, 気, 寒気, etc.)",
    "exercises": [
      {
        "jp": "何か焦げる匂いがする。",
        "en": "I smell something burning.",
        "kind": "exercise",
        "ur": "مجھے کسی چیز کے جلنے کی بو آ رہی ہے۔",
        "sd": "مون کي ڪنهن شيءِ جي سڙڻ جي بوءِ اچي رهي آهي."
      },
      {
        "jp": "この水は変な味がする。",
        "en": "This water tastes strange.",
        "kind": "exercise",
        "ur": "اس پانی کا ذائقہ عجیب ہے۔",
        "sd": "هن پاڻيءَ جو ذائقو عجيب آهي."
      },
      {
        "jp": "昨日の夜、大きい音がした。",
        "en": "I heard a loud noise last night.",
        "kind": "exercise",
        "ur": "کل رات ایک تیز آواز آئی تھی۔",
        "sd": "گذريل رات هڪ وڏو آواز آيو هو."
      },
      {
        "jp": "変な感じがする。",
        "en": "I have a strange feeling.",
        "kind": "exercise",
        "ur": "مجھے عجیب سا احساس ہو رہا ہے۔",
        "sd": "مون کي عجيب احساس ٿي رهيو آهي."
      },
      {
        "jp": "いいにおいがします。",
        "en": "It smells good.",
        "kind": "homework",
        "ur": "اچھی خوشبو آ رہی ہے۔",
        "sd": "سٺي خوشبو اچي رهي آهي."
      },
      {
        "jp": "変な味がします。",
        "en": "It tastes strange.",
        "kind": "homework",
        "ur": "عجیب ذائقہ لگ رہا ہے۔",
        "sd": "عجيب ذائقو لڳي رهيو آهي."
      },
      {
        "jp": "寒気がします。",
        "en": "I feel chills.",
        "kind": "homework",
        "ur": "مجھے کپکپی محسوس ہو رہی ہے۔",
        "sd": "مون کي سردي لڳڻ جهڙو محسوس ٿي رهيو آهي."
      }
    ]
  },
  {
    "id": "n4-23",
    "level": "N4",
    "lessonNumber": 30,
    "unit": "Unit 2 · Decisions, Potential, Questions & Conditionals",
    "pattern": "そう (-sou - I heard)",
    "kana": "〜そうです（伝聞）",
    "romaji": "~ sou desu (hearsay)",
    "meaning": "I heard that ~ / They say that ~",
    "category": "Conjecture & Appearance",
    "formation": "Plain Form (with だ for Noun/な-Adj) + そうだ",
    "explanation": "Reports information heard from someone else or the news. Attaches to full plain forms (including だ), unlike appearance そうだ.",
    "examples": [
      {
        "jp": "天気予報[てんきよほう]によると、明日[あした]は雪[ゆき]が降[ふ]るそうです。",
        "romaji": "Tenki yohou ni yoru to, ashita wa yuki ga furu sou desu.",
        "en": "According to the weather forecast, it will snow tomorrow."
      },
      {
        "jp": "田中[たなか]さんは来月[らいげつ]結婚[けっこん]するそうです。",
        "romaji": "Tanaka-san wa raigetsu kekkon suru sou desu.",
        "en": "I heard that Mr. Tanaka is getting married next month."
      }
    ],
    "quiz": {
      "prompt": "ニュースによると、あそこのレストランはとても（　　）そうです。",
      "promptEn": "According to the news, that restaurant is very famous.",
      "options": [
        "有名",
        "有名だ",
        "有名な",
        "有名で"
      ],
      "correctIndex": 1,
      "explanation": "Hearsay そうです requires だ after nouns and na-adjectives: 有名だそうです."
    }
  },
  {
    "id": "n4-22",
    "level": "N4",
    "lessonNumber": 31,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "そう (-sou - looks like)",
    "kana": "〜そうです",
    "romaji": "~ sou desu",
    "meaning": "Looks ~ / Seems about to ~",
    "category": "Conjecture & Appearance",
    "formation": "Verb stem + そうです\nい-adjective (without い) + そうです\nな-adjective + そうです",
    "explanation": "Expresses a visual impression (\"looks delicious\") or an imminent event (\"looks like it’s about to rain\").",
    "examples": [
      {
        "jp": "あのケーキはおいしそうです。",
        "romaji": "",
        "en": "That cake looks delicious."
      },
      {
        "jp": "あのケーキはおいしくなさそうです。",
        "romaji": "",
        "en": "That cake doesn’t look delicious."
      },
      {
        "jp": "彼は元気そうです。",
        "romaji": "",
        "en": "He looks healthy."
      },
      {
        "jp": "彼は元気じゃなさそうです。",
        "romaji": "",
        "en": "He doesn’t look healthy."
      },
      {
        "jp": "コップが落ちそうです。",
        "romaji": "",
        "en": "The glass is about to fall."
      },
      {
        "jp": "雨は降りそうもありません。",
        "romaji": "",
        "en": "It doesn’t look like it will rain."
      }
    ],
    "quiz": {
      "prompt": "かばんから本[ほん]が（　　）ですよ。",
      "promptEn": "The book looks like it’s about to fall out of your bag!",
      "options": [
        "落ちそう",
        "落ちるそう",
        "落ちたそう",
        "落ちてそう"
      ],
      "correctIndex": 0,
      "explanation": "Appearance 〜そう attaches to the verb stem: 落ち + そう."
    },
    "verbForm": "Verb stem",
    "exercises": [
      {
        "jp": "あの男の人は忙しそうです。",
        "en": "That man looks busy.",
        "kind": "exercise",
        "ur": "وہ آدمی مصروف لگتا ہے۔",
        "sd": "اهو ماڻهو مصروف لڳي ٿو."
      },
      {
        "jp": "彼らはとても暇そうです。",
        "en": "They look very bored.",
        "kind": "exercise",
        "ur": "وہ لوگ بہت فارغ لگتے ہیں۔",
        "sd": "اهي ماڻهو تمام واندا لڳن ٿا."
      },
      {
        "jp": "赤ちゃんが泣きそうです。",
        "en": "The baby looks like he/she is about to cry.",
        "kind": "exercise",
        "ur": "بچہ رونے والا لگتا ہے۔",
        "sd": "ٻار روئڻ وارو لڳي ٿو."
      },
      {
        "jp": "木が倒れそうです。",
        "en": "The tree looks like it is about to fall.",
        "kind": "exercise",
        "ur": "درخت گرنے والا لگتا ہے۔",
        "sd": "وڻ ڪرڻ وارو لڳي ٿو."
      },
      {
        "jp": "花が咲きそうです。",
        "en": "The flowers look like they are about to bloom.",
        "kind": "exercise",
        "ur": "پھول کھلنے والے لگتے ہیں۔",
        "sd": "گل ٽڙڻ وارا لڳن ٿا."
      },
      {
        "jp": "雨が降りそうです。",
        "en": "It looks like it’s going to rain.",
        "kind": "homework",
        "ur": "ایسا لگتا ہے بارش ہونے والی ہے۔",
        "sd": "ائين لڳي ٿو ته برسات پوڻ واري آهي."
      },
      {
        "jp": "このケーキはおいしそうです。",
        "en": "This cake looks delicious.",
        "kind": "homework",
        "ur": "یہ کیک مزیدار لگتا ہے۔",
        "sd": "هي ڪيڪ مزيدار لڳي ٿو."
      },
      {
        "jp": "彼は元気そうです。",
        "en": "He looks healthy.",
        "kind": "homework",
        "ur": "وہ تندرست نظر آتا ہے۔",
        "sd": "هو تندرست نظر اچي ٿو."
      }
    ]
  },
  {
    "id": "n4-56",
    "level": "N4",
    "lessonNumber": 32,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "～ておく (-te oku)",
    "kana": "〜ておく",
    "romaji": "~te oku",
    "meaning": "Do ~ in advance / Leave as is",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (て-form) + おく",
    "explanation": "Indicates doing something ahead of time in preparation for a future event, or leaving something in a certain state.",
    "examples": [
      {
        "jp": "旅行の前にホテルを予約しておきます。",
        "romaji": "",
        "en": "I will reserve a hotel before the trip."
      },
      {
        "jp": "暑いので、ドアを開けておきます。",
        "romaji": "",
        "en": "It's hot, so I will leave the door open."
      }
    ],
    "quiz": {
      "prompt": "お客[きゃく]さんが来[く]る前[まえ]に、部屋[へや]を掃除[そうじ]して（　　）。",
      "promptEn": "Let’s clean the room in advance before the guests arrive.",
      "options": [
        "おきます",
        "います",
        "あります",
        "みます"
      ],
      "correctIndex": 0,
      "explanation": "Preparing ahead of time uses 〜ておきます."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "彼らが来る前に夕食を作っておく。",
        "en": "I will prepare dinner before they come.",
        "kind": "exercise",
        "ur": "ان کے آنے سے پہلے میں رات کا کھانا تیار کر رکھوں گا۔",
        "sd": "انهن جي اچڻ کان اڳ مان رات جو کاڌو تيار ڪري رکندس."
      },
      {
        "jp": "エアコンをつけておく。",
        "en": "I will turn on the air conditioner in advance.",
        "kind": "exercise",
        "ur": "میں پہلے سے اے سی چلا رکھوں گا۔",
        "sd": "مان اڳواٽ اي سي هلائي رکندس."
      },
      {
        "jp": "タクシーを呼んでおく。",
        "en": "I will call a taxi in advance.",
        "kind": "exercise",
        "ur": "میں پہلے سے ٹیکسی بلا رکھوں گا۔",
        "sd": "مان اڳواٽ ٽيڪسي گهرائي رکندس."
      },
      {
        "jp": "窓を閉めておきます。",
        "en": "I leave the window closed.",
        "kind": "exercise",
        "ur": "میں کھڑکی بند کر کے رکھتا ہوں۔",
        "sd": "مان دري بند ڪري رکان ٿو."
      },
      {
        "jp": "テレビをつけておきます。",
        "en": "I leave the TV on.",
        "kind": "exercise",
        "ur": "میں ٹی وی چلا کر رکھتا ہوں۔",
        "sd": "مان ٽي وي هلائي رکان ٿو."
      },
      {
        "jp": "資料を机に置いておきます。",
        "en": "I leave the documents on the table.",
        "kind": "exercise",
        "ur": "میں دستاویزات میز پر رکھ دیتا ہوں۔",
        "sd": "مان دستاويز ميز تي رکي ڇڏيان ٿو."
      },
      {
        "jp": "ドアを閉めておきます。",
        "en": "I’ll close the door in advance.",
        "kind": "homework",
        "ur": "میں پہلے سے دروازہ بند کر دوں گا۔",
        "sd": "مان اڳواٽ دروازو بند ڪري رکندس."
      },
      {
        "jp": "旅行の前にホテルを予約しておきました。",
        "en": "I booked the hotel beforehand.",
        "kind": "homework",
        "ur": "سفر سے پہلے میں نے ہوٹل بک کر رکھا تھا۔",
        "sd": "سفر کان اڳ مون هوٽل اڳواٽ بُڪ ڪري ڇڏيو هو."
      },
      {
        "jp": "あとで使うので、コピーしておいてください。",
        "en": "Please make a copy in advance because we’ll use it later.",
        "kind": "homework",
        "ur": "بعد میں استعمال کرنا ہے، اس لیے براہِ کرم پہلے سے کاپی کر کے رکھیے۔",
        "sd": "بعد ۾ استعمال ڪرڻو آهي، تنهنڪري مهرباني ڪري اڳواٽ ڪاپي ڪري رکو."
      }
    ]
  },
  {
    "id": "n4-69",
    "level": "N4",
    "lessonNumber": 33,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "～てある (-te aru)",
    "kana": "〜てある（N4確認）",
    "romaji": "~te aru",
    "meaning": "Has been done (and remains ready)",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (て-form) + ある\nObject + が + Verb (て-form) + ある",
    "explanation": "Contrasts with 〜ている (intransitive state, e.g., 窓が開いている) by implying someone intentionally did it for a purpose (窓が開けてある).",
    "examples": [
      {
        "jp": "ドアが開けてあります。",
        "romaji": "",
        "en": "The door has been opened."
      },
      {
        "jp": "テーブルにメニューが置いてあります。",
        "romaji": "",
        "en": "The menu has been placed on the table."
      }
    ],
    "quiz": {
      "prompt": "パーティーの準備[じゅんび]はもう（　　）あります。",
      "promptEn": "Preparations for the party have already been made.",
      "options": [
        "して",
        "し",
        "する",
        "した"
      ],
      "correctIndex": 0,
      "explanation": "〜てある requires the て-form of a transitive verb (して)."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "書類がコピーしてあります。",
        "en": "The documents have been copied.",
        "kind": "exercise",
        "ur": "دستاویزات کاپی کر کے رکھی گئی ہیں۔",
        "sd": "دستاويز ڪاپي ڪري رکيا ويا آهن."
      },
      {
        "jp": "紙に名前が書いてあります。",
        "en": "My name is written on the paper.",
        "kind": "exercise",
        "ur": "کاغذ پر نام لکھا ہوا ہے۔",
        "sd": "ڪاغذ تي نالو لکيل آهي."
      },
      {
        "jp": "壁に絵が飾ってあります。",
        "en": "A picture is hung on the wall.",
        "kind": "exercise",
        "ur": "دیوار پر تصویر سجائی گئی ہے۔",
        "sd": "ڀت تي تصوير سجايل آهي."
      },
      {
        "jp": "晩ごはんは用意してあります。",
        "en": "Dinner has been prepared.",
        "kind": "homework",
        "ur": "رات کا کھانا تیار رکھا ہے۔",
        "sd": "رات جي ماني تيار رکيل آهي."
      },
      {
        "jp": "答えは20ページに書いてあります。",
        "en": "The answer is written on page 20.",
        "kind": "homework",
        "ur": "جواب صفحہ ۲۰ پر لکھا ہوا ہے۔",
        "sd": "جواب صفحي ۲۰ تي لکيل آهي."
      },
      {
        "jp": "窓が閉めてあります。",
        "en": "The window is closed.",
        "kind": "homework",
        "ur": "کھڑکی بند کر کے رکھی گئی ہے۔",
        "sd": "دري بند ڪري رکيل آهي."
      }
    ]
  },
  {
    "id": "n4-46",
    "level": "N4",
    "lessonNumber": 34,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "～なさい (-nasai)",
    "kana": "〜なさい",
    "romaji": "~ nasai",
    "meaning": "Do ~ (firm instruction from teacher/parent)",
    "category": "Requests & Obligations",
    "formation": "Verb (ます-stem) + なさい",
    "explanation": "A direct command used by parents to children, teachers to students, or on exam instructions. Not used toward superiors.",
    "examples": [
      {
        "jp": "早く寝なさい。",
        "romaji": "",
        "en": "Go to bed early."
      },
      {
        "jp": "静かにしなさい。",
        "romaji": "",
        "en": "Be quiet."
      }
    ],
    "quiz": {
      "prompt": "危[あぶ]ないですから、ここで（　　）なさい。",
      "promptEn": "Because it is dangerous, stop right here.",
      "options": [
        "止まる",
        "止まり",
        "止まって",
        "止まれ"
      ],
      "correctIndex": 1,
      "explanation": "なさい attaches directly to the verb stem (止まり)."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "手を洗いなさい。",
        "en": "Wash your hands.",
        "kind": "exercise",
        "ur": "ہاتھ دھوؤ۔",
        "sd": "هٿ ڌو."
      },
      {
        "jp": "歯を磨きなさい。",
        "en": "Brush your teeth.",
        "kind": "exercise",
        "ur": "دانت صاف کرو۔",
        "sd": "ڏند صاف ڪر."
      },
      {
        "jp": "謝りなさい。",
        "en": "Apologize.",
        "kind": "exercise",
        "ur": "معافی مانگو۔",
        "sd": "معافي گهر."
      },
      {
        "jp": "こっちに来なさい。",
        "en": "Come over here.",
        "kind": "exercise",
        "ur": "ادھر آؤ۔",
        "sd": "هيڏانهن اچ."
      },
      {
        "jp": "部屋を片付けなさい。",
        "en": "Tidy up your room.",
        "kind": "homework",
        "ur": "کمرہ صاف کرو۔",
        "sd": "ڪمرو صاف ڪر."
      },
      {
        "jp": "野菜を食べなさい。",
        "en": "Eat your vegetables.",
        "kind": "homework",
        "ur": "سبزیاں کھاؤ۔",
        "sd": "ڀاڄيون کاءُ."
      },
      {
        "jp": "テストのために勉強しなさい。",
        "en": "Study for the test.",
        "kind": "homework",
        "ur": "ٹیسٹ کے لیے پڑھائی کرو۔",
        "sd": "ٽيسٽ لاءِ پڙهائي ڪر."
      }
    ]
  },
  {
    "id": "n4-105",
    "level": "N4",
    "lessonNumber": 35,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "A は B ほど ～ない (A wa B hodo ~ nai)",
    "kana": "〜ほど〜ない",
    "romaji": "~ hodo ~ nai",
    "meaning": "Not as ~ as",
    "category": "Comparisons & Degree",
    "formation": "A は B ほど + negative form",
    "explanation": "Compares two things in a negative statement, meaning A is less ~ than B.",
    "examples": [
      {
        "jp": "今日は昨日ほど寒くない。",
        "romaji": "",
        "en": "Today is not as cold as yesterday."
      },
      {
        "jp": "平日は週末ほど混んでいない。",
        "romaji": "",
        "en": "Weekdays are not as crowded as weekends."
      }
    ],
    "quiz": {
      "prompt": "昨日[きのう]は今日[きょう]（　　）暑[あつ]くなかったです。",
      "promptEn": "Yesterday was not as hot as today.",
      "options": [
        "より",
        "ほど",
        "いちばん",
        "ほう"
      ],
      "correctIndex": 1,
      "explanation": "ほど pairs with negative predicates (暑くなかった) to mean \"not as ~ as\"."
    },
    "verbForm": "ない-form",
    "exercises": [
      {
        "jp": "今回のテストは前回のテストほど難しくない。",
        "en": "This test is not as difficult as the last test.",
        "kind": "exercise",
        "ur": "اس بار کا ٹیسٹ پچھلے ٹیسٹ جتنا مشکل نہیں ہے۔",
        "sd": "هن ڀيري جي ٽيسٽ گذريل ٽيسٽ جيتري ڏکي ناهي."
      },
      {
        "jp": "この電車は新幹線ほど速くない。",
        "en": "This train is not as fast as the Shinkansen.",
        "kind": "exercise",
        "ur": "یہ ٹرین شِن کان سین جتنی تیز نہیں ہے۔",
        "sd": "هي ٽرين شن ڪان سين جيتري تيز ناهي."
      },
      {
        "jp": "横浜は東京ほど賑やかじゃない。",
        "en": "Yokohama is not as lively as Tokyo.",
        "kind": "exercise",
        "ur": "یوکوہاما ٹوکیو جتنا بارونق نہیں ہے۔",
        "sd": "يوڪوهاما ٽوڪيو جيترو رونق وارو ناهي."
      },
      {
        "jp": "今日は昨日ほど暑くない。",
        "en": "Today is not as hot as yesterday.",
        "kind": "homework",
        "ur": "آج کل (گزشتہ کل) جتنی گرمی نہیں ہے۔",
        "sd": "اڄ ڪالهه جيتري گرمي ناهي."
      },
      {
        "jp": "日本語は漢字ほど難しくない。",
        "en": "Japanese is not as difficult as kanji.",
        "kind": "homework",
        "ur": "جاپانی زبان کانجی جتنی مشکل نہیں ہے۔",
        "sd": "جاپاني ٻولي ڪانجي جيتري ڏکي ناهي."
      },
      {
        "jp": "私の部屋はあなたの部屋ほど広くない。",
        "en": "My room is not as big as yours.",
        "kind": "homework",
        "ur": "میرا کمرہ آپ کے کمرے جتنا کشادہ نہیں ہے۔",
        "sd": "منهنجو ڪمرو اوهان جي ڪمري جيترو ويڪرو ناهي."
      }
    ]
  },
  {
    "id": "n4-05",
    "level": "N4",
    "lessonNumber": 36,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "～なら (-nara)",
    "kana": "〜なら",
    "romaji": "~ nara",
    "meaning": "If it’s about ~ / As for ~ (given that)",
    "category": "Conditionals",
    "formation": "Noun + なら\nVerb (plain form) + なら\nい-adjective + なら\nな-adjective + なら",
    "explanation": "Picks up a topic or assumption introduced by the listener and gives advice or a recommendation based on it.",
    "examples": [
      {
        "jp": "日本語を勉強するなら、このアプリがおすすめです。",
        "romaji": "",
        "en": "If you want to study Japanese, this app is recommended."
      },
      {
        "jp": "京都へ行くなら、秋がいいですよ。",
        "romaji": "",
        "en": "If you go to Kyoto, autumn is good."
      },
      {
        "jp": "鍵なら、机の上にあるよ。",
        "romaji": "",
        "en": "As for the key, it’s on the desk."
      }
    ],
    "quiz": {
      "prompt": "「日本[にほん]の映画[えいが]を見[み]たいです。」「日本の映画[えいが]（　　）、これがおすすめですよ。」",
      "promptEn": "\"I want to watch a Japanese movie.\" \"If it’s Japanese movies, I recommend this one.\"",
      "options": [
        "たら",
        "なら",
        "と",
        "ば"
      ],
      "correctIndex": 1,
      "explanation": "なら responds to the topic \"Japanese movies\" raised by the speaker."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "疲れているなら、休んでください。",
        "en": "If you’re tired, please rest.",
        "kind": "exercise",
        "ur": "اگر آپ تھکے ہوئے ہیں، تو براہِ کرم آرام کیجیے۔",
        "sd": "جيڪڏهن اوهان ٿڪل آهيو، ته مهرباني ڪري آرام ڪريو."
      },
      {
        "jp": "大阪へ行くなら、たこ焼きを食べてみて。",
        "en": "If you go to Osaka, try takoyaki.",
        "kind": "exercise",
        "ur": "اگر آپ اوساکا جائیں، تو تاکویاکی کھا کر دیکھیے۔",
        "sd": "جيڪڏهن اوهان اوساڪا وڃو، ته تاڪوياڪي کائي ڏسجو."
      },
      {
        "jp": "暇なら、ランチを食べましょう。",
        "en": "If you are free tomorrow, let’s have lunch.",
        "kind": "exercise",
        "ur": "اگر آپ فارغ ہیں، تو چلیں دوپہر کا کھانا کھائیں۔",
        "sd": "جيڪڏهن اوهان واندا آهيو، ته هلون منجهند جي ماني کائون."
      },
      {
        "jp": "時間がないなら、タクシーで行きましょう。",
        "en": "If you don’t have time, let’s go by taxi.",
        "kind": "homework",
        "ur": "اگر وقت نہیں ہے، تو چلیں ٹیکسی سے چلتے ہیں۔",
        "sd": "جيڪڏهن وقت ناهي، ته هلون ٽيڪسي ۾ هلون."
      },
      {
        "jp": "日本の文化に興味があるなら、この本がおすすめです。",
        "en": "If you are interested in Japanese culture, this book is recommended.",
        "kind": "homework",
        "ur": "اگر آپ کو جاپانی ثقافت میں دلچسپی ہے، تو یہ کتاب تجویز کی جاتی ہے۔",
        "sd": "جيڪڏهن اوهان کي جاپاني ثقافت ۾ دلچسپي آهي، ته هي ڪتاب بهترين آهي."
      },
      {
        "jp": "寿司なら、あのレストランがおいしいですよ。",
        "en": "If it’s sushi, that restaurant is delicious.",
        "kind": "homework",
        "ur": "اگر سوشی کھانی ہو، تو وہ ریستوران بہت مزیدار ہے۔",
        "sd": "جيڪڏهن سوشي کائڻي هجي، ته اهو ريسٽورينٽ تمام مزيدار آهي."
      }
    ]
  },
  {
    "id": "n4-93",
    "level": "N4",
    "lessonNumber": 37,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "Quantity + も (quantity + mo)",
    "kana": "数量詞[すうりょうし] ＋ も",
    "romaji": "Quantity + mo",
    "meaning": "As many as ~ / As much as ~ (surprise at a large amount)",
    "category": "Comparisons & Degree",
    "formation": "Number / Quantity + も",
    "explanation": "Attaching the particle も directly after a number or time duration emphasizes that the speaker feels the quantity is surprisingly large ('read as many as 10 books', 'waited for a whole 2 hours').",
    "examples": [
      {
        "jp": "りんごを3個も食べました。",
        "romaji": "",
        "en": "I ate as many as 3 apples."
      },
      {
        "jp": "パーティーに30人も来ました。",
        "romaji": "",
        "en": "As many as 30 people came to the party."
      },
      {
        "jp": "2時間も勉強しました。",
        "romaji": "",
        "en": "I studied as many as 2 hours."
      }
    ],
    "quiz": {
      "prompt": "このかばんは１０万円[まんえん]（　　）しました。",
      "promptEn": "This bag cost as much as 100,000 yen!",
      "options": [
        "も",
        "しか",
        "を",
        "まで"
      ],
      "correctIndex": 0,
      "explanation": "Use も after a quantity with an affirmative verb to show surprise at how big/expensive it is."
    },
    "formLabel": "Form of Word",
    "verbForm": "Number\nQuantity",
    "exercises": [
      {
        "jp": "昨日は地震が3回もありました。",
        "en": "There were as many as 3 earthquakes yesterday.",
        "kind": "exercise",
        "ur": "کل ۳ بار زلزلہ آیا۔",
        "sd": "ڪالهه ۳ ڀيرا زلزلو آيو."
      },
      {
        "jp": "彼はビールを7杯も飲みました。",
        "en": "He drank as many as 7 glasses of beer.",
        "kind": "exercise",
        "ur": "اس نے ۷ گلاس تک بیئر پی۔",
        "sd": "هن ۷ گلاس تائين بيئر پيتي."
      },
      {
        "jp": "彼女は毎月本を10冊も読みます。",
        "en": "She reads as many as 10 books every month.",
        "kind": "exercise",
        "ur": "وہ ہر مہینے ۱۰ کتابیں تک پڑھتی ہے۔",
        "sd": "هوءَ هر مهيني ۱۰ ڪتابن تائين پڙهي ٿي."
      },
      {
        "jp": "昨日は2時間も歩きました。",
        "en": "I walked for as many as 2 hours yesterday.",
        "kind": "homework",
        "ur": "کل میں ۲ گھنٹے تک پیدل چلا۔",
        "sd": "ڪالهه مان ۲ ڪلاڪن تائين پيادل هليس."
      },
      {
        "jp": "本を5冊も買いました。",
        "en": "I bought as many as 5 books.",
        "kind": "homework",
        "ur": "میں نے ۵ کتابیں تک خریدیں۔",
        "sd": "مون ۵ ڪتابن تائين خريد ڪيا."
      },
      {
        "jp": "このクラスには学生が50人もいます。",
        "en": "There are as many as 50 students in this class.",
        "kind": "homework",
        "ur": "اس کلاس میں ۵۰ طلبہ تک ہیں۔",
        "sd": "هن ڪلاس ۾ ۵۰ شاگردن تائين آهن."
      }
    ]
  },
  {
    "id": "n4-r38",
    "level": "N4",
    "lessonNumber": 38,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "Noun に する (noun ni suru)",
    "kana": "名詞[めいし] ＋ にする",
    "romaji": "Noun + ni suru",
    "meaning": "Decide on ~ / Choose ~ (order or selection)",
    "category": "Desire, Intent & Ability",
    "formation": "Noun + にする",
    "explanation": "Used to state your choice or decision among options — very common at restaurants when ordering ('I'll have the curry'), shopping ('I'll take the blue one'), or picking a schedule ('Let's set the meeting for Friday').",
    "examples": [
      {
        "jp": "コーヒーにする。",
        "romaji": "",
        "en": "I’ll have coffee."
      },
      {
        "jp": "この本にする。",
        "romaji": "",
        "en": "I’ll choose this book."
      },
      {
        "jp": "パスタにします。",
        "romaji": "",
        "en": "I’ll have pasta."
      },
      {
        "jp": "私はこれにします。",
        "romaji": "",
        "en": "I’ll choose this one."
      }
    ],
    "quiz": {
      "prompt": "Ａ：「何[なに]を飲[の]みますか。」 Ｂ：「お茶[ちゃ]（　　）。」",
      "promptEn": "A: 'What will you drink?' B: 'I'll go with tea.'",
      "options": [
        "にします",
        "になります",
        "をします",
        "がします"
      ],
      "correctIndex": 0,
      "explanation": "Noun + にします expresses choosing or ordering an option ('I'll have tea')."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun",
    "exercises": [
      {
        "jp": "いつにする？",
        "en": "When shall we meet?",
        "kind": "exercise",
        "ur": "کب طے کریں؟",
        "sd": "ڪڏهن مقرر ڪريون؟"
      },
      {
        "jp": "土曜日にしましょう。",
        "en": "Let’s make it Saturday.",
        "kind": "exercise",
        "ur": "چلیں ہفتے کا دن طے کرتے ہیں۔",
        "sd": "هلون ڇنڇر جو ڏينهن مقرر ڪريون."
      },
      {
        "jp": "どこにする？",
        "en": "Where should we meet?",
        "kind": "exercise",
        "ur": "کہاں طے کریں؟",
        "sd": "ڪٿي مقرر ڪريون؟"
      },
      {
        "jp": "東京駅にしましょう。",
        "en": "Let’s meet at Tokyo Station.",
        "kind": "exercise",
        "ur": "چلیں ٹوکیو اسٹیشن طے کرتے ہیں۔",
        "sd": "هلون ٽوڪيو اسٽيشن مقرر ڪريون."
      },
      {
        "jp": "今晩の夕食はカレーにします。",
        "en": "I’ll have curry for dinner tonight.",
        "kind": "homework",
        "ur": "آج رات کے کھانے میں، میں کری کا انتخاب کرتا ہوں۔",
        "sd": "اڄ رات جي مانيءَ لاءِ، مان ڪري چونڊيان ٿو."
      },
      {
        "jp": "今週末は公園にしましょう。",
        "en": "Let’s go to the park this weekend.",
        "kind": "homework",
        "ur": "چلیں اس ویک اینڈ پر پارک جانا طے کرتے ہیں۔",
        "sd": "هلون هن ويڪ اينڊ تي پارڪ وڃڻ طئي ڪريون."
      },
      {
        "jp": "安いほうにします。",
        "en": "I’ll choose the cheaper one.",
        "kind": "homework",
        "ur": "میں سستا والا منتخب کروں گا۔",
        "sd": "مان سستو وارو چونڊيندس."
      }
    ]
  },
  {
    "id": "n4-12",
    "level": "N4",
    "lessonNumber": 39,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "～ていただけませんか？ (-te itadakemasen ka?)",
    "kana": "〜ていただけませんか",
    "romaji": "~te itadakemasen ka",
    "meaning": "Could you please do ~ for me?",
    "category": "Giving & Receiving",
    "formation": "Verb (て-form) + いただけませんか",
    "explanation": "Polite way of requesting a favor. 〜ていただけませんか is very polite (to superiors/strangers); 〜てくれませんか is polite-casual (to friends/peers).",
    "examples": [
      {
        "jp": "手伝っていただけませんか。",
        "romaji": "",
        "en": "Could you please help me?"
      },
      {
        "jp": "ファイルを送っていただけませんか。",
        "romaji": "",
        "en": "Could you please send me the file?"
      }
    ],
    "quiz": {
      "prompt": "社長[しゃちょう]、この書類[しょるい]を見[み]て（　　）か。",
      "promptEn": "Company President, could you please look at this document?",
      "options": [
        "あげません",
        "くれません",
        "いただけません",
        "やりません"
      ],
      "correctIndex": 2,
      "explanation": "Addressing a company president requires the humble/polite 〜ていただけませんか."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "もう一度説明していただけませんか。",
        "en": "Could you please explain it again?",
        "kind": "exercise",
        "ur": "کیا آپ براہِ کرم دوبارہ سمجھا سکتے ہیں؟",
        "sd": "ڇا اوهان مهرباني ڪري ٻيهر سمجهائي سگهو ٿا؟"
      },
      {
        "jp": "朝7時に起こしていただけませんか。",
        "en": "Could you please wake me up at 7 a.m.?",
        "kind": "exercise",
        "ur": "کیا آپ براہِ کرم مجھے صبح ۷ بجے جگا سکتے ہیں؟",
        "sd": "ڇا اوهان مهرباني ڪري مون کي صبح ۷ وڳي اٿاري سگهو ٿا؟"
      },
      {
        "jp": "この文章を英語に訳していただけませんか。",
        "en": "Could you please translate this sentence into English?",
        "kind": "exercise",
        "ur": "کیا آپ براہِ کرم اس جملے کا انگریزی میں ترجمہ کر سکتے ہیں؟",
        "sd": "ڇا اوهان مهرباني ڪري هن جملي جو انگريزيءَ ۾ ترجمو ڪري سگهو ٿا؟"
      },
      {
        "jp": "少し待っていただけませんか。",
        "en": "Could you please wait a moment?",
        "kind": "homework",
        "ur": "کیا آپ براہِ کرم تھوڑا انتظار کر سکتے ہیں؟",
        "sd": "ڇا اوهان مهرباني ڪري ٿورو انتظار ڪري سگهو ٿا؟"
      },
      {
        "jp": "お名前を教えていただけませんか。",
        "en": "Could you please tell me your name?",
        "kind": "homework",
        "ur": "کیا آپ براہِ کرم اپنا نام بتا سکتے ہیں؟",
        "sd": "ڇا اوهان مهرباني ڪري پنهنجو نالو ٻڌائي سگهو ٿا؟"
      },
      {
        "jp": "この書類を確認していただけませんか。",
        "en": "Could you please check this document?",
        "kind": "homework",
        "ur": "کیا آپ براہِ کرم یہ دستاویز چیک کر سکتے ہیں؟",
        "sd": "ڇا اوهان مهرباني ڪري هي دستاويز چڪاس ڪري سگهو ٿا؟"
      }
    ]
  },
  {
    "id": "n4-25",
    "level": "N4",
    "lessonNumber": 40,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "～らしい (-rashii - it seems)",
    "kana": "〜らしい（伝聞[でんぶん]・推量[すいりょう]）",
    "romaji": "~rashii (it seems / I heard)",
    "meaning": "It seems ~ / Apparently ~ (based on rumor or indirect info)",
    "category": "Conjecture & Appearance",
    "formation": "Verb (plain form) + らしい\nい-adjective + らしい\nな-adjective + らしい\nNoun + らしい",
    "explanation": "Expresses conjecture based on hearsay, news, gossip, or indirect clues rather than direct observation ('Apparently the train stopped' / 'I heard Tanaka is quitting'). No だ is used before らしい.",
    "examples": [
      {
        "jp": "彼女は医者らしい。",
        "romaji": "",
        "en": "It seems that she is a doctor."
      },
      {
        "jp": "これはとても便利らしい。",
        "romaji": "",
        "en": "It seems that this is very useful."
      },
      {
        "jp": "彼は今朝寝坊したらしい。",
        "romaji": "",
        "en": "It seems that he overslept this morning."
      },
      {
        "jp": "彼女は会社へ行く途中で事故に遭ったらしい。",
        "romaji": "",
        "en": "It seems she got into an accident while heading to work."
      }
    ],
    "quiz": {
      "prompt": "この店[みせ]のラーメンはとてもおいしい（　　）です。",
      "promptEn": "Apparently the ramen at this shop is very delicious.",
      "options": [
        "らしい",
        "そうな",
        "ようだ",
        "ばかり"
      ],
      "correctIndex": 0,
      "explanation": "For rumor/reputation you heard from others, attach らしい directly to the い-adjective: おいしいらしい."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "ここは禁煙らしい。",
        "en": "It seems smoking is not allowed here.",
        "kind": "exercise",
        "ur": "لگتا ہے یہاں سگریٹ نوشی منع ہے۔",
        "sd": "لڳي ٿو ته هتي سگريٽ پيئڻ منع آهي."
      },
      {
        "jp": "駅の前にマンションができるらしい。",
        "en": "It seems an apartment building will be built in front of the station.",
        "kind": "exercise",
        "ur": "سنا ہے اسٹیشن کے سامنے ایک اپارٹمنٹ عمارت بننے والی ہے۔",
        "sd": "ٻڌو آهي ته اسٽيشن جي سامهون هڪ اپارٽمينٽ بلڊنگ ٺهڻ واري آهي."
      },
      {
        "jp": "台風で枝が折れたらしい。",
        "en": "It seems a branch broke because of the typhoon.",
        "kind": "exercise",
        "ur": "لگتا ہے طوفان کی وجہ سے شاخ ٹوٹ گئی۔",
        "sd": "لڳي ٿو ته طوفان سبب ٽاري ٽٽي پئي."
      },
      {
        "jp": "彼は今お店に向かっているらしい。",
        "en": "He is on his way to the shop now, it seems.",
        "kind": "homework",
        "ur": "لگتا ہے وہ ابھی دکان کی طرف آ رہا ہے۔",
        "sd": "لڳي ٿو ته هو هاڻي دڪان ڏانهن اچي رهيو آهي."
      },
      {
        "jp": "明日雨が降るらしい。",
        "en": "It seems it will rain tomorrow.",
        "kind": "homework",
        "ur": "سنا ہے کل بارش ہو گی۔",
        "sd": "ٻڌو آهي ته سڀاڻي برسات پوندي."
      },
      {
        "jp": "あのレストランはおいしいらしい。",
        "en": "It seems that restaurant is delicious.",
        "kind": "homework",
        "ur": "سنا ہے وہ ریستوران بہت لذیذ ہے۔",
        "sd": "ٻڌو آهي ته اهو ريسٽورينٽ تمام لذيذ آهي."
      }
    ]
  },
  {
    "id": "n4-r41",
    "level": "N4",
    "lessonNumber": 41,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "～らしい (-rashii - typical)",
    "kana": "名詞[めいし] ＋ らしい",
    "romaji": "Noun + rashii (-like / typical)",
    "meaning": "Typical of ~ / Just like a true ~",
    "category": "Adjectives & Modifiers",
    "formation": "Noun + らしい",
    "explanation": "When attached directly to a noun referring to a type of person, season, or thing, らしい means 'typical of ~' or 'fitting the ideal image of ~' (e.g. 'spring-like weather', 'just like Kenji', 'manly/childlike').",
    "examples": [
      {
        "jp": "夏らしい日。",
        "romaji": "",
        "en": "A typical summer day."
      },
      {
        "jp": "子どもらしい。",
        "romaji": "",
        "en": "Child-like."
      },
      {
        "jp": "彼は男らしいです。",
        "romaji": "",
        "en": "He is manly."
      },
      {
        "jp": "子どもらしい考えね。",
        "romaji": "",
        "en": "That’s a child-like idea."
      }
    ],
    "quiz": {
      "prompt": "この絵[え]はとても（　　）ですね。",
      "promptEn": "This drawing is very childlike (typical of a child), isn't it?",
      "options": [
        "子[こ]どもらしい",
        "子[こ]どもそうな",
        "子[こ]どもだらしい",
        "子[こ]どものよう"
      ],
      "correctIndex": 0,
      "explanation": "Noun + らしい expresses qualities typical of that noun: 子どもらしい (childlike / typical of a kid)."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun",
    "exercises": [
      {
        "jp": "この映画はとても彼らしいね。",
        "en": "This movie is very typical of him.",
        "kind": "exercise",
        "ur": "یہ فلم بالکل ان کے مزاج جیسی ہے۔",
        "sd": "هي فلم بلڪل هن جي طبيعت جهڙي آهي."
      },
      {
        "jp": "秋らしい涼しい風が吹いている。",
        "en": "A cool autumn-like breeze is blowing.",
        "kind": "exercise",
        "ur": "خزاں جیسی ٹھنڈی ہوا چل رہی ہے۔",
        "sd": "سرءُ جهڙي ٿڌي هوا گهلي رهي آهي."
      },
      {
        "jp": "ここは京都らしいいい雰囲気がありますね。",
        "en": "This place has a nice Kyoto-like atmosphere.",
        "kind": "exercise",
        "ur": "یہاں کیوٹو جیسا خوبصورت ماحول ہے۔",
        "sd": "هتي ڪيوٽو جهڙو سهڻو ماحول آهي."
      },
      {
        "jp": "今日は春らしい暖かい天気ですね。",
        "en": "It’s a warm, spring-like day today.",
        "kind": "homework",
        "ur": "آج بہار جیسا خوشگوار گرم موسم ہے۔",
        "sd": "اڄ بهار جهڙو خوشگوار گرم موسم آهي."
      },
      {
        "jp": "日本らしいデザインですね。",
        "en": "That’s a very Japanese-style design.",
        "kind": "homework",
        "ur": "یہ بالکل جاپانی طرز کا ڈیزائن ہے۔",
        "sd": "هي بلڪل جاپاني طرز جو ڊزائن آهي."
      },
      {
        "jp": "彼女は先生らしい人です。",
        "en": "She is a very teacher-like person.",
        "kind": "homework",
        "ur": "وہ بالکل استاد جیسی شخصیت رکھتی ہیں۔",
        "sd": "هوءَ بلڪل استاد جهڙي شخصيت رکي ٿي."
      }
    ]
  },
  {
    "id": "n4-31",
    "level": "N4",
    "lessonNumber": 42,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "～のに (-noni)",
    "kana": "〜のに",
    "romaji": "~ noni",
    "meaning": "Even though ~, unexpectedly ~ (regret/surprise)",
    "category": "Connectors & Sentence Enders",
    "formation": "Verb (plain form) + のに\nい-adjective + のに\nな-adjective + なのに\nNoun + なのに",
    "explanation": "Connects two clauses when the outcome is contrary to expectations, often carrying surprise, disappointment, or complaint.",
    "examples": [
      {
        "jp": "たくさん勉強したのに、落ちました。",
        "romaji": "",
        "en": "I studied a lot, but I failed."
      },
      {
        "jp": "春なのに、暖かくない。",
        "romaji": "",
        "en": "Even though it’s spring, it’s not warm."
      },
      {
        "jp": "急いだのに、間に合わなかった。",
        "romaji": "",
        "en": "Even though I hurried, I didn’t make it in time."
      }
    ],
    "quiz": {
      "prompt": "今日[きょう]は日曜日[にちようび]（　　）、仕事[しごと]に行[い]かなければなりません。",
      "promptEn": "Even though today is Sunday, I have to go to work.",
      "options": [
        "から",
        "ので",
        "なのに",
        "のに"
      ],
      "correctIndex": 2,
      "explanation": "Sunday (日曜日) is a noun, so it requires な before のに → なのに."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "このレストランは有名なのに、お客さんが少ない。",
        "en": "This restaurant is famous, but there aren’t many customers.",
        "kind": "exercise",
        "ur": "یہ ریستوران مشہور ہونے کے باوجود، گاہک کم ہیں۔",
        "sd": "هي ريسٽورينٽ مشهور هجڻ باوجود، گراهڪ گهٽ آهن."
      },
      {
        "jp": "約束したのに、彼は来なかった。",
        "en": "Even though he promised, he didn’t come.",
        "kind": "exercise",
        "ur": "وعدہ کرنے کے باوجود، وہ نہیں آیا۔",
        "sd": "واعدو ڪرڻ باوجود، هو نه آيو."
      },
      {
        "jp": "たくさん練習しているのに、上手にならない。",
        "en": "Even though I practice a lot, I’m not getting better.",
        "kind": "exercise",
        "ur": "اتنی مشق کرنے کے باوجود، بہتری نہیں آ رہی۔",
        "sd": "ايتري مشق ڪرڻ باوجود، بهتري نٿي اچي."
      },
      {
        "jp": "雨が降っているのに、彼は出かけました。",
        "en": "Even though it’s raining, he went out.",
        "kind": "homework",
        "ur": "بارش ہونے کے باوجود، وہ باہر نکل گیا۔",
        "sd": "برسات پوڻ باوجود، هو ٻاهر هليو ويو."
      },
      {
        "jp": "学生なのに、勉強しません。",
        "en": "Even though he is a student, he doesn’t study.",
        "kind": "homework",
        "ur": "طالب علم ہونے کے باوجود، وہ پڑھائی نہیں کرتا۔",
        "sd": "شاگرد هجڻ باوجود، هو پڙهائي نٿو ڪري."
      },
      {
        "jp": "高いのに、おいしくない。",
        "en": "Even though it’s expensive, it’s not delicious.",
        "kind": "homework",
        "ur": "مہنگا ہونے کے باوجود، مزیدار نہیں ہے۔",
        "sd": "مهانگو هجڻ باوجود، مزيدار ناهي."
      }
    ]
  },
  {
    "id": "n4-53",
    "level": "N4",
    "lessonNumber": 43,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "ような / ように (you na / you ni - like/such as)",
    "kana": "〜ような・〜ように",
    "romaji": "~ you na / ~ you ni",
    "meaning": "Like ~ / Similar to ~ / Such as ~",
    "category": "Comparisons & Degree",
    "formation": "Noun + のような + Noun\nNoun + のように + Verb",
    "explanation": "Compares something to a simile or representative example (\"like snow\", \"such as sushi\"). Use ような before nouns and ように before verbs/adjectives.",
    "examples": [
      {
        "jp": "彼は先生のような人です。",
        "romaji": "",
        "en": "He is a person like a teacher."
      },
      {
        "jp": "これは夢のような話です。",
        "romaji": "",
        "en": "This is a story like a dream."
      },
      {
        "jp": "彼女はモデルのように歩きます。",
        "romaji": "",
        "en": "She walks like a model."
      },
      {
        "jp": "鳥のように空を飛びたいです。",
        "romaji": "",
        "en": "I want to fly in the sky like a bird."
      },
      {
        "jp": "彼は先生のように話します。",
        "romaji": "",
        "en": "He speaks like a teacher."
      }
    ],
    "quiz": {
      "prompt": "魚[さかな]（　　）泳[およ]ぎたいです。",
      "promptEn": "I want to swim like a fish.",
      "options": [
        "のような",
        "のように",
        "みたいな",
        "らしく"
      ],
      "correctIndex": 1,
      "explanation": "Modifying the verb 泳ぐ requires のように."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun",
    "exercises": [
      {
        "jp": "彼女はロボットのように踊ります。",
        "en": "She dances like a robot.",
        "kind": "exercise",
        "ur": "وہ روبوٹ کی طرح ناچتی ہے۔",
        "sd": "هوءَ روبوٽ وانگر نچي ٿي."
      },
      {
        "jp": "天国のような場所ですね。",
        "en": "This is a place like heaven.",
        "kind": "exercise",
        "ur": "یہ جنت جیسی جگہ ہے۔",
        "sd": "هي جنت جهڙي جاءِ آهي."
      },
      {
        "jp": "魚のように泳ぎたい。",
        "en": "I want to swim like a fish.",
        "kind": "exercise",
        "ur": "میں مچھلی کی طرح تیرنا چاہتا ہوں۔",
        "sd": "مان مڇيءَ وانگر ترڻ چاهيان ٿو."
      },
      {
        "jp": "彼は猫のような目をしています。",
        "en": "He has eyes like a cat.",
        "kind": "exercise",
        "ur": "اس کی آنکھیں بلی جیسی ہیں۔",
        "sd": "هن جون اکيون ٻليءَ جهڙيون آهن."
      },
      {
        "jp": "彼女は歌手のように歌います。",
        "en": "She sings like a singer.",
        "kind": "homework",
        "ur": "وہ گلوکارہ کی طرح گاتی ہے۔",
        "sd": "هوءَ ڳائڻيءَ وانگر ڳائي ٿي."
      },
      {
        "jp": "ここは絵のような町ですね。",
        "en": "This is a town like a picture.",
        "kind": "homework",
        "ur": "یہ تصویر جیسا خوبصورت قصبہ ہے۔",
        "sd": "هي تصوير جهڙو سهڻو شهر آهي."
      },
      {
        "jp": "彼は風のように走ります。",
        "en": "He runs like the wind.",
        "kind": "homework",
        "ur": "وہ ہوا کی طرح دوڑتا ہے۔",
        "sd": "هو هوا وانگر ڊوڙي ٿو."
      }
    ]
  },
  {
    "id": "n4-r44",
    "level": "N4",
    "lessonNumber": 44,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "みたいな / みたいに (mitai na / mitai ni - like/such as)",
    "kana": "〜みたいな・〜みたいに",
    "romaji": "mitai na / mitai ni",
    "meaning": "Like ~ / Similar to ~ (conversational)",
    "category": "Adjectives & Modifiers",
    "formation": "Noun + みたいな + Noun\nNoun + みたいに + Verb / Adjective",
    "explanation": "The conversational equivalent of ような / ように (Lesson 43). Attaches directly to a noun WITHOUT needing の ('a voice like a singer's', 'swim like a fish'). Used widely in daily speech.",
    "examples": [
      {
        "jp": "彼は先生みたいな人です。",
        "romaji": "",
        "en": "He is a person like a teacher."
      },
      {
        "jp": "これは夢みたいな話です。",
        "romaji": "",
        "en": "This is a story like a dream."
      },
      {
        "jp": "彼女はモデルみたいに歩きます。",
        "romaji": "",
        "en": "She walks like a model."
      },
      {
        "jp": "鳥みたいに空を飛びたいです。",
        "romaji": "",
        "en": "I want to fly in the sky like a bird."
      }
    ],
    "quiz": {
      "prompt": "子[こ]ども（　　）泣[な]かないでください。",
      "promptEn": "Please don't cry like a child.",
      "options": [
        "みたいに",
        "みたいな",
        "ように",
        "ような"
      ],
      "correctIndex": 0,
      "explanation": "Modifying a verb (泣く) takes みたいに, and nouns attach directly without の: 子どもみたいに."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun",
    "exercises": [
      {
        "jp": "このロボットは人間みたいに動く。",
        "en": "This robot moves like a human.",
        "kind": "exercise",
        "ur": "یہ روبوٹ انسان کی طرح حرکت کرتا ہے۔",
        "sd": "هي روبوٽ انسان وانگر چرپر ڪري ٿو."
      },
      {
        "jp": "このスープは家庭料理みたいな味がする。",
        "en": "This soup tastes like home cooking.",
        "kind": "exercise",
        "ur": "اس سوپ کا ذائقہ گھر کے کھانے جیسا ہے۔",
        "sd": "هن سوپ جو ذائقو گهر جي کاڌي جهڙو آهي."
      },
      {
        "jp": "彼はAIみたいに仕事が早い。",
        "en": "He works incredibly fast, like AI.",
        "kind": "exercise",
        "ur": "وہ اے آئی کی طرح تیزی سے کام کرتا ہے۔",
        "sd": "هو اي آءِ وانگر تيزيءَ سان ڪم ڪري ٿو."
      },
      {
        "jp": "ここは映画みたいな町ですね。",
        "en": "This is a town like a movie.",
        "kind": "homework",
        "ur": "یہ فلم جیسا شہر ہے۔",
        "sd": "هي فلم جهڙو شهر آهي."
      },
      {
        "jp": "今日は春みたいに暖かいです。",
        "en": "It’s warm like spring today.",
        "kind": "homework",
        "ur": "آج بہار کی طرح گرم موسم ہے۔",
        "sd": "اڄ بهار وانگر گرم موسم آهي."
      },
      {
        "jp": "彼女は子どもみたいに話します。",
        "en": "She speaks like a child.",
        "kind": "homework",
        "ur": "وہ بچے کی طرح بولتی ہے۔",
        "sd": "هوءَ ٻار وانگر ڳالهائي ٿي."
      }
    ]
  },
  {
    "id": "n4-24",
    "level": "N4",
    "lessonNumber": 45,
    "unit": "Unit 3 · Appearance, Preparation, Requests & Resemblance",
    "pattern": "ようだ / みたいだ (you da / mitai da - seems like)",
    "kana": "〜ようだ・〜みたいだ",
    "romaji": "~ you da / ~ mitai da",
    "meaning": "It seems that ~ / Looks like ~ (based on evidence)",
    "category": "Conjecture & Appearance",
    "formation": "Verb (plain) + みたいだ / ようだ\nい-adjective + みたいだ / ようだ\nな-adjective + みたいだ / なようだ\nNoun + みたいだ / のようだ",
    "explanation": "Makes a reasoned guess based on sensory clues or situation. みたいだ is the more conversational equivalent of ようだ.",
    "examples": [
      {
        "jp": "雨が降るみたいです / 雨が降るようです。",
        "romaji": "",
        "en": "It seems like it will rain."
      },
      {
        "jp": "彼は日本人みたいです / 彼は日本人のようです。",
        "romaji": "",
        "en": "He seems to be Japanese."
      },
      {
        "jp": "ゆきさんは疲れているようです。",
        "romaji": "",
        "en": "It looks like Yuki is tired."
      },
      {
        "jp": "電車が遅れているみたいです。",
        "romaji": "",
        "en": "It seems like the train is late."
      }
    ],
    "quiz": {
      "prompt": "玄関[げんかん]に靴[くつ]がないから、もう（　　）ようです。",
      "promptEn": "Since there are no shoes at the entrance, it seems they have already left.",
      "options": [
        "出かける",
        "出かけた",
        "出かけ",
        "出かけて"
      ],
      "correctIndex": 1,
      "explanation": "Evidence shows they already left, so use past plain form 出かけた + ようです."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "田中さんは怒っているようです。",
        "en": "It seems like Tanaka-san is angry.",
        "kind": "exercise",
        "ur": "ایسا لگتا ہے تاناکا صاحب ناراض ہیں۔",
        "sd": "ائين لڳي ٿو ته تاناڪا صاحب ناراض آهن."
      },
      {
        "jp": "みかさんは留学に興味があるみたいです。",
        "en": "It looks like Mika is interested in studying abroad.",
        "kind": "exercise",
        "ur": "لگتا ہے میکا بیرون ملک تعلیم میں دلچسپی رکھتی ہے۔",
        "sd": "لڳي ٿو ته ميڪا ٻاهرين ملڪ پڙهائيءَ ۾ دلچسپي رکي ٿي."
      },
      {
        "jp": "この機械は壊れているようです。",
        "en": "It seems like this machine is broken.",
        "kind": "exercise",
        "ur": "ایسا لگتا ہے یہ مشین خراب ہے۔",
        "sd": "ائين لڳي ٿو ته هي مشين خراب آهي."
      },
      {
        "jp": "外は寒いみたいです。",
        "en": "It seems like it’s cold outside.",
        "kind": "homework",
        "ur": "لگتا ہے باہر سردی ہے۔",
        "sd": "لڳي ٿو ته ٻاهر سيءُ آهي."
      },
      {
        "jp": "彼は今日忙しいようです。",
        "en": "It seems like he is busy today.",
        "kind": "homework",
        "ur": "ایسا لگتا ہے وہ آج مصروف ہے۔",
        "sd": "ائين لڳي ٿو ته هو اڄ مصروف آهي."
      },
      {
        "jp": "彼女は学生みたいです。",
        "en": "It looks like she is a student.",
        "kind": "homework",
        "ur": "لگتا ہے وہ طالبہ ہے۔",
        "sd": "لڳي ٿو ته هوءَ شاگردياڻي آهي."
      }
    ]
  },
  {
    "id": "n4-08",
    "level": "N4",
    "lessonNumber": 46,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "Passive Form (ukemi)",
    "kana": "〜られる・〜れる",
    "romaji": "~ rareru / ~ reru",
    "meaning": "Be ~ed (passive / suffering passive)",
    "category": "Voice (Passive & Causative)",
    "formation": "A は B に + Passive verb\nA は B によって + Passive verb (for creations/inventions)\nGroup 1: u-sound → a-sound + れる (e.g., 書く → 書かれる / 買う → 買われる)\nGroup 2: Drop る + られる (e.g., 食べる → 食べられる)\nGroup 3: する → される / 来る → 来られる",
    "explanation": "Marks passive actions (\"was praised by the teacher\") as well as the Japanese \"suffering passive\" for unwelcome events (\"had my foot stepped on\", \"got rained on\").",
    "examples": [
      {
        "jp": "先生に褒められました。",
        "romaji": "",
        "en": "I was praised by the teacher."
      },
      {
        "jp": "私は母に起こされました。",
        "romaji": "",
        "en": "I was woken up by my mother."
      },
      {
        "jp": "この物語はシェイクスピアによって書かれた。",
        "romaji": "",
        "en": "This story was written by Shakespeare."
      },
      {
        "jp": "私は蜂に刺された。",
        "romaji": "",
        "en": "I was stung by a bee."
      },
      {
        "jp": "電車で誰かに押された。",
        "romaji": "",
        "en": "I was pushed by someone on the train."
      }
    ],
    "quiz": {
      "prompt": "兄[あに]に私[わたし]のパソコンを（　　）しまいました。",
      "promptEn": "My older brother broke my computer (on me).",
      "options": [
        "壊して",
        "壊されて",
        "壊させて",
        "壊れて"
      ],
      "correctIndex": 1,
      "explanation": "兄に marks the agent in a suffering passive: 壊す → 壊される → 壊されて."
    },
    "verbForm": "Passive form (受け身)",
    "exercises": [
      {
        "jp": "この絵はピカソによって描かれた。",
        "en": "This picture was painted by Picasso.",
        "kind": "exercise",
        "ur": "یہ تصویر پکاسو نے بنائی تھی۔",
        "sd": "هي تصوير پڪاسو ٺاهي هئي."
      },
      {
        "jp": "友達に晩御飯に誘われた。",
        "en": "I was invited to dinner by my friend.",
        "kind": "exercise",
        "ur": "مجھے دوست کی طرف سے رات کے کھانے کی دعوت ملی۔",
        "sd": "مون کي دوست طرفان رات جي مانيءَ جي دعوت ملي."
      },
      {
        "jp": "子供の時、先生に叱られた。",
        "en": "When I was a child, I was scolded by my teacher.",
        "kind": "exercise",
        "ur": "بچپن میں استاد نے مجھے ڈانٹا تھا۔",
        "sd": "ننڍپڻ ۾ استاد مون کي ڇنڊ پٽي هئي."
      },
      {
        "jp": "この本は、たくさんの人に読まれている。",
        "en": "This book is read by many people.",
        "kind": "homework",
        "ur": "یہ کتاب بہت سے لوگ پڑھتے ہیں۔",
        "sd": "هي ڪتاب گهڻا ماڻهو پڙهن ٿا."
      },
      {
        "jp": "私は、彼に笑われた。",
        "en": "I was laughed at by him.",
        "kind": "homework",
        "ur": "اس نے مجھ پر ہنسی اڑائی۔",
        "sd": "هن مون تي کل ڪئي."
      },
      {
        "jp": "電車で財布を盗まれました。",
        "en": "My wallet was stolen on the train.",
        "kind": "homework",
        "ur": "ٹرین میں میرا بٹوا چوری ہو گیا۔",
        "sd": "ٽرين ۾ منهنجو بٽوئو چوري ٿي ويو."
      }
    ]
  },
  {
    "id": "n4-35",
    "level": "N4",
    "lessonNumber": 47,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～出す (-dasu)",
    "kana": "〜だす",
    "romaji": "~ dasu",
    "meaning": "Suddenly start to ~ / Burst out ~ing",
    "category": "Verb Forms & Aspect",
    "formation": "Verb stem + 出す",
    "explanation": "Similar to 〜始める, but emphasizes an abrupt, unexpected, or spontaneous start (e.g., burst out laughing, suddenly rain).",
    "examples": [
      {
        "jp": "赤ちゃんが泣き出しました。",
        "romaji": "",
        "en": "The baby started crying."
      },
      {
        "jp": "カバンから本を取り出しました。",
        "romaji": "",
        "en": "I took a book out of my bag."
      }
    ],
    "quiz": {
      "prompt": "外[そと]へ出[で]たら、雨[あめ]が（　　）。",
      "promptEn": "As soon as I stepped outside, it suddenly started raining.",
      "options": [
        "降り出しました",
        "降る出しました",
        "降って出しました",
        "降り終わりました"
      ],
      "correctIndex": 0,
      "explanation": "Verb stem 降り + 出しました expresses sudden onset."
    },
    "verbForm": "Verb stem",
    "exercises": [
      {
        "jp": "止まっていた時計が急に動き出した。",
        "en": "The stopped clock suddenly started moving.",
        "kind": "exercise",
        "ur": "رکی ہوئی گھڑی اچانک چلنے لگی۔",
        "sd": "بيٺل گهڙي اوچتو هلڻ لڳي."
      },
      {
        "jp": "その話を聞いて、高校の先生を思い出した。",
        "en": "When I heard that story, I remembered my high school teacher.",
        "kind": "exercise",
        "ur": "وہ بات سن کر مجھے ہائی اسکول کے استاد یاد آ گئے۔",
        "sd": "اها ڳالهه ٻڌي مون کي هاءِ اسڪول جا استاد ياد اچي ويا."
      },
      {
        "jp": "あの会社は新しい商品を生み出している。",
        "en": "That company is creating new products.",
        "kind": "exercise",
        "ur": "وہ کمپنی نئی مصنوعات تیار کر رہی ہے۔",
        "sd": "اها ڪمپني نيون شيون تيار ڪري رهي آهي."
      },
      {
        "jp": "彼は、急に笑い出した。",
        "en": "He suddenly started laughing.",
        "kind": "homework",
        "ur": "وہ اچانک ہنسنے لگا۔",
        "sd": "هو اوچتو کلڻ لڳو."
      },
      {
        "jp": "子供が、店から飛び出した。",
        "en": "A child suddenly ran out of the store.",
        "kind": "homework",
        "ur": "بچہ دکان سے باہر بھاگ نکلا۔",
        "sd": "ٻار دڪان مان ٻاهر ڊوڙي نڪتو."
      },
      {
        "jp": "彼は、ポケットから指輪を取り出した。",
        "en": "He took a ring out of his pocket.",
        "kind": "homework",
        "ur": "اس نے جیب سے انگوٹھی نکالی۔",
        "sd": "هن کيسي مان منڊي ڪڍي."
      }
    ]
  },
  {
    "id": "n4-09",
    "level": "N4",
    "lessonNumber": 48,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "Causative Form (shieki)",
    "kana": "〜させる・〜せる",
    "romaji": "~ saseru / ~ seru",
    "meaning": "Make someone do ~ / Let someone do ~",
    "category": "Voice (Passive & Causative)",
    "formation": "Group 1: u-sound → a-sound + せる (e.g., 書く → 書かせる / 買う → 買わせる)\nGroup 2: Remove る + させる (e.g., 食べる → 食べさせる)\nGroup 3: する → させる / 来る → こさせる",
    "explanation": "Indicates either forcing someone to do something or granting permission to do something. The person caused takes を (for intransitive) or に (for transitive verbs).",
    "examples": [
      {
        "jp": "母は子どもに野菜を食べさせます。",
        "romaji": "",
        "en": "The mother makes her child eat vegetables."
      },
      {
        "jp": "先生は学生に早く帰らせました。",
        "romaji": "",
        "en": "The teacher let the students go home early."
      }
    ],
    "quiz": {
      "prompt": "部長[ぶちょう]は田中[たなか]さんを大阪[おおさか]へ（　　）。",
      "promptEn": "The department manager sent Mr. Tanaka on a business trip to Osaka.",
      "options": [
        "出張させました",
        "出張されました",
        "出張できました",
        "出張しました"
      ],
      "correctIndex": 0,
      "explanation": "The manager made/had Tanaka go on a business trip: 出張する → 出張させる."
    },
    "verbForm": "Causative form (使役形)",
    "exercises": [
      {
        "jp": "マネージャーはみんなを外で待たせた。",
        "en": "The manager made everyone wait outside.",
        "kind": "exercise",
        "ur": "مینیجر نے سب کو باہر انتظار کروایا۔",
        "sd": "مئنيجر سڀني کان ٻاهر انتظار ڪرايو."
      },
      {
        "jp": "上司は時々私に残業させる。",
        "en": "My boss makes me work overtime sometimes.",
        "kind": "exercise",
        "ur": "باس کبھی کبھی مجھ سے اوورٹائم کرواتے ہیں۔",
        "sd": "باس ڪڏهن ڪڏهن مون کان اوورٽائيم ڪرائيندو آهي."
      },
      {
        "jp": "弟にパソコンを使わせる。",
        "en": "I let my younger brother use my computer.",
        "kind": "exercise",
        "ur": "میں چھوٹے بھائی کو کمپیوٹر استعمال کرنے دیتا ہوں۔",
        "sd": "مان ننڍي ڀاءُ کي ڪمپيوٽر استعمال ڪرڻ ڏيان ٿو."
      },
      {
        "jp": "先生は学生に日本語を勉強させました。",
        "en": "The teacher made the students study Japanese.",
        "kind": "homework",
        "ur": "استاد نے طلبہ سے جاپانی پڑھوائی۔",
        "sd": "استاد شاگردن کان جاپاني پڙهائي."
      },
      {
        "jp": "父はわたしに車を運転させました。",
        "en": "My father let me drive the car.",
        "kind": "homework",
        "ur": "والد نے مجھے گاڑی چلانے کی اجازت دی۔",
        "sd": "پيءُ مون کي گاڏي هلائڻ جي اجازت ڏني."
      },
      {
        "jp": "両親はわたしに夜おそく出かけさせません。",
        "en": "My parents don’t let me go out late at night.",
        "kind": "homework",
        "ur": "والدین مجھے رات کو دیر سے باہر جانے نہیں دیتے۔",
        "sd": "ماءُ پيءُ مون کي رات جو دير سان ٻاهر وڃڻ نٿا ڏين."
      }
    ]
  },
  {
    "id": "n4-r49",
    "level": "N4",
    "lessonNumber": 49,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～させてください (-sasete kudasai)",
    "kana": "〜させてください",
    "romaji": "~sasete kudasai",
    "meaning": "Please let me do ~",
    "category": "Voice (Passive & Causative)",
    "formation": "V (Causative-te form) + ください",
    "explanation": "Combines the Causative て-form with ください to politely ask permission to do something yourself ('Please let me go home early', 'Please allow me to introduce myself'). Very common in workplaces and polite Japanese.",
    "examples": [
      {
        "jp": "今日は体調が悪いので、先に帰らせてください。",
        "romaji": "",
        "en": "I'm not feeling well today, so please let me go home early."
      },
      {
        "jp": "この仕事に興味があるので、私にもやらせてください。",
        "romaji": "",
        "en": "I am interested in this job, so please let me do it too."
      }
    ],
    "quiz": {
      "prompt": "大切[たいせつ]な話[はなし]なので、私[わたし]に説明[せつめい]（　　）。",
      "promptEn": "It's an important matter, so please let me explain it.",
      "options": [
        "させてください",
        "されてください",
        "してください",
        "してみてください"
      ],
      "correctIndex": 0,
      "explanation": "Causative of する is させる → て-form させて + ください = させてください ('please let me ~')."
    },
    "verbForm": "Causative-て form",
    "exercises": [
      {
        "jp": "状況を報告させてください。",
        "en": "Please let me report the situation.",
        "kind": "exercise",
        "ur": "براہِ کرم مجھے صورتحال کی اطلاع دینے دیجیے۔",
        "sd": "مهرباني ڪري مون کي صورتحال جو احوال ڏيڻ ڏيو."
      },
      {
        "jp": "テーマを選ばせてください。",
        "en": "Please let me choose the theme.",
        "kind": "exercise",
        "ur": "براہِ کرم مجھے موضوع منتخب کرنے دیجیے۔",
        "sd": "مهرباني ڪري مون کي موضوع چونڊڻ ڏيو."
      },
      {
        "jp": "少しの間、荷物をここに置かせてください。",
        "en": "Please let me put this luggage here for a moment.",
        "kind": "exercise",
        "ur": "براہِ کرم تھوڑی دیر کے لیے مجھے سامان یہاں رکھنے دیجیے۔",
        "sd": "مهرباني ڪري ٿوري دير لاءِ مون کي سامان هتي رکڻ ڏيو."
      },
      {
        "jp": "説明させてください。",
        "en": "Please let me explain.",
        "kind": "homework",
        "ur": "براہِ کرم مجھے وضاحت کرنے دیجیے۔",
        "sd": "مهرباني ڪري مون کي وضاحت ڪرڻ ڏيو."
      },
      {
        "jp": "発表させてください。",
        "en": "Please let me give the presentation.",
        "kind": "homework",
        "ur": "براہِ کرم مجھے پریزنٹیشن دینے دیجیے۔",
        "sd": "مهرباني ڪري مون کي پريزنٽيشن ڏيڻ ڏيو."
      },
      {
        "jp": "空港まで送らせてください。",
        "en": "Please let me take you to the airport.",
        "kind": "homework",
        "ur": "براہِ کرم مجھے آپ کو ایئرپورٹ تک چھوڑنے دیجیے۔",
        "sd": "مهرباني ڪري مون کي اوهان کي ايئرپورٽ تائين ڇڏڻ ڏيو."
      }
    ]
  },
  {
    "id": "n4-45",
    "level": "N4",
    "lessonNumber": 50,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～たらどうですか？ (-tara dou desu ka?)",
    "kana": "〜たらどうですか",
    "romaji": "~ tara dou desu ka",
    "meaning": "Why don’t you ~? (gentle suggestion)",
    "category": "Requests & Obligations",
    "formation": "V (Past Tense) + らどうですか",
    "explanation": "Offers a polite, gentle suggestion to someone looking for advice (softer than 〜たほうがいい).",
    "examples": [
      {
        "jp": "少し休んだらどうですか。",
        "romaji": "",
        "en": "Why don't you take a short rest?"
      },
      {
        "jp": "この店に行ったらどうですか。",
        "romaji": "",
        "en": "How about going to this shop?"
      }
    ],
    "quiz": {
      "prompt": "その漢字[かんじ]が読[よ]めないなら、辞書[じしょ]で（　　）どうですか。",
      "promptEn": "If you can’t read that kanji, why don’t you look it up in a dictionary?",
      "options": [
        "調べたら",
        "調べるたら",
        "調べて",
        "調べれば"
      ],
      "correctIndex": 0,
      "explanation": "調べる → た-form 調べた + らどうですか = 調べたらどうですか."
    },
    "verbForm": "た-form",
    "exercises": [
      {
        "jp": "塩を入れたらどうですか。",
        "en": "Why don't you add some salt?",
        "kind": "exercise",
        "ur": "تھوڑا نمک ڈال لیں تو کیسا رہے گا؟",
        "sd": "ٿورو لوڻ وجهو ته ڪيئن رهندو؟"
      },
      {
        "jp": "自転車で行ったらどうですか。",
        "en": "Why don't you go by bicycle?",
        "kind": "exercise",
        "ur": "سائیکل سے جائیں تو کیسا رہے گا؟",
        "sd": "سائيڪل تي وڃو ته ڪيئن رهندو؟"
      },
      {
        "jp": "動物園に連れて行ったらどうですか。",
        "en": "Why don't you take him to the zoo?",
        "kind": "exercise",
        "ur": "اسے چڑیا گھر لے جائیں تو کیسا رہے گا؟",
        "sd": "هن کي چڙيا گهر وٺي وڃو ته ڪيئن رهندو؟"
      },
      {
        "jp": "毎日運動したらどうですか。",
        "en": "Why don't you exercise every day? (Prompt: 最近食べすぎて太ってしまった。)",
        "kind": "homework",
        "ur": "روزانہ ورزش کریں تو کیسا رہے گا؟",
        "sd": "روزانو ورزش ڪريو ته ڪيئن رهندو؟"
      },
      {
        "jp": "店員に聞いたらどうですか。",
        "en": "How about asking the shop staff? (Prompt: スマホを買い換えたいんだけど、どれがいいかわからないな。)",
        "kind": "homework",
        "ur": "دکان کے عملے سے پوچھ لیں تو کیسا رہے گا؟",
        "sd": "دڪان جي عملي کان پڇو ته ڪيئن رهندو؟"
      },
      {
        "jp": "何回も書いたらどうですか。",
        "en": "Why don't you write them many times? (Prompt: 漢字がなかなか覚えられないんだよね。)",
        "kind": "homework",
        "ur": "کئی بار لکھ کر مشق کریں تو کیسا رہے گا؟",
        "sd": "ڪيترا ڀيرا لکي مشق ڪريو ته ڪيئن رهندو؟"
      }
    ]
  },
  {
    "id": "n4-90",
    "level": "N4",
    "lessonNumber": 51,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～たらいいですか？ (-tara ii desu ka?)",
    "kana": "〜ばいいですか・〜たらいいですか",
    "romaji": "~ ba ii desu ka / ~ tara ii desu ka",
    "meaning": "What/Where/How should I ~?",
    "category": "Requests & Obligations",
    "formation": "V (Past Tense) + らいいですか",
    "explanation": "Extremely common pattern for asking for instructions or advice (\"What should I do?\", \"Which bus should I take?\").",
    "examples": [
      {
        "jp": "どうしたらいいですか。",
        "romaji": "",
        "en": "What should I do?"
      },
      {
        "jp": "日本でアパートを借りたいです。まず何をしたらいいですか。",
        "romaji": "",
        "en": "I want to rent an apartment in Japan. What should I do first?"
      },
      {
        "jp": "道に迷いました。どうしたらいいですか。",
        "romaji": "",
        "en": "I’m lost. What should I do?"
      }
    ],
    "quiz": {
      "prompt": "すみません、駅[えき]へはどう（　　）いいですか。",
      "promptEn": "Excuse me, how should I go to the station?",
      "options": [
        "行けば",
        "行くば",
        "行くと",
        "行くなら"
      ],
      "correctIndex": 0,
      "explanation": "Asking for directions/advice uses ば-form: 行く → 行けばいいですか."
    },
    "verbForm": "た-form",
    "exercises": [
      {
        "jp": "食器はどこに返却したらいいですか。",
        "en": "Where should I return the dishes?",
        "kind": "exercise",
        "ur": "برتن کہاں واپس رکھنے چاہئیں؟",
        "sd": "ٿانوَ ڪٿي واپس رکڻ گهرجن؟"
      },
      {
        "jp": "彼女の誕生日に何を買ったらいいですか。",
        "en": "What do you think I should buy for my girlfriend's birthday?",
        "kind": "exercise",
        "ur": "اپنی گرل فرینڈ کی سالگرہ پر کیا خریدنا چاہیے؟",
        "sd": "پنهنجي گرل فرينڊ جي سالگره تي ڇا خريد ڪرڻ گهرجي؟"
      },
      {
        "jp": "来月、東京に出張します。どのホテルに泊まったらいいですか。",
        "en": "I'm going on a business trip to Tokyo next month. Which hotel should I stay at?",
        "kind": "exercise",
        "ur": "اگلے مہینے ٹوکیو کاروباری دورے پر جاؤں گا۔ کس ہوٹل میں ٹھہرنا چاہیے؟",
        "sd": "ايندڙ مهيني ٽوڪيو ڪاروباري دوري تي ويندس. ڪهڙي هوٽل ۾ ترسڻ گهرجي؟"
      },
      {
        "jp": "JLPT N4に合格したいです。毎日どのくらい勉強したらいいですか。",
        "en": "I want to pass the JLPT N4. How much should I study every day?",
        "kind": "exercise",
        "ur": "میں JLPT N4 پاس کرنا چاہتا ہوں۔ روزانہ کتنی پڑھائی کرنی چاہیے؟",
        "sd": "مان JLPT N4 پاس ڪرڻ چاهيان ٿو. روزانو ڪيتري پڙهائي ڪرڻ گهرجي؟"
      },
      {
        "jp": "どこで日本語を勉強したらいいですか。",
        "en": "Where should I study Japanese?",
        "kind": "homework",
        "ur": "جاپانی زبان کہاں سیکھنی چاہیے؟",
        "sd": "جاپاني ٻولي ڪٿي سکڻ گهرجي؟"
      },
      {
        "jp": "どうやって行ったらいいですか。",
        "en": "How should I get there?",
        "kind": "homework",
        "ur": "وہاں کیسے جانا چاہیے؟",
        "sd": "اتي ڪيئن وڃڻ گهرجي؟"
      },
      {
        "jp": "いつ出発したらいいですか。",
        "en": "When should I leave?",
        "kind": "homework",
        "ur": "کب روانہ ہونا چاہیے؟",
        "sd": "ڪڏهن روانو ٿيڻ گهرجي؟"
      }
    ]
  },
  {
    "id": "n4-29",
    "level": "N4",
    "lessonNumber": 52,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～んです / のです (-n desu / no desu)",
    "kana": "〜んです・〜のです",
    "romaji": "~ n desu / ~ no desu",
    "meaning": "The reason is ~ / It is that ~ (seeking or giving explanation)",
    "category": "Connectors & Sentence Enders",
    "formation": "V (plain) + のだ / んだ\ni-adj (plain) + のだ / んだ\nna-adj + な + のだ / んだ\nNoun + な + のだ / んだ\nPolite:\nV (plain) + のです / んです\ni-adj (plain) + のです / んです\nna-adj + な + のです / んです\nNoun + な + のです / んです",
    "explanation": "Connects a statement to a visible situation or gives/asks for an explanation (\"Why are you crying? — I hurt my leg [〜んです]\").",
    "examples": [
      {
        "jp": "今日は休みなんです。",
        "romaji": "",
        "en": "The thing is, today is my day off."
      },
      {
        "jp": "どうして学校に行かなかったんですか。— 風邪だったんです。",
        "romaji": "",
        "en": "Why didn't you go to school? — The reason is that I was sick."
      },
      {
        "jp": "もうすぐ試験なんですか。— はい、来週JLPTを受けるんです。",
        "romaji": "",
        "en": "Do you have an exam soon? — Yes, I'm taking the JLPT next week."
      }
    ],
    "quiz": {
      "prompt": "「顔色[かおいろ]が悪[わる]いですね。」「ええ、昨日[きのう]よく（　　）んです。」",
      "promptEn": "\"You look pale.\" \"Yes, it’s that I didn’t sleep well yesterday.\"",
      "options": [
        "寝なかった",
        "寝ません",
        "寝ない",
        "寝なかっただ"
      ],
      "correctIndex": 0,
      "explanation": "Before んです, use the plain past negative 寝なかった."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "元気がないですね。どうしたんですか。— 友達にもらった指輪をなくしてしまったんです。",
        "en": "You don't seem fine. What happened? — I lost a ring that my friend gave me.",
        "kind": "exercise",
        "ur": "آپ اداس لگ رہے ہیں، کیا ہوا؟ — دوست کی دی ہوئی انگوٹھی مجھ سے کھو گئی۔",
        "sd": "اوهان اداس لڳو ٿا، ڇا ٿيو؟ — دوست جي ڏنل منڊي مون کان گم ٿي وئي."
      },
      {
        "jp": "嬉しそうですね。何かいいことがあったんですか。— 今度、友達とディズニーランドに行くことになったんです。",
        "en": "You look happy. Did something good happen? — I'm going to Disneyland with my friend soon.",
        "kind": "exercise",
        "ur": "آپ خوش لگ رہے ہیں، کیا کوئی اچھی بات ہوئی؟ — جلد ہی دوست کے ساتھ ڈزنی لینڈ جانے والا ہوں۔",
        "sd": "اوهان خوش لڳو ٿا، ڇا ڪا سٺي ڳالهه ٿي؟ — جلد ئي دوست سان گڏ ڊزني لينڊ وڃڻ وارو آهيان."
      },
      {
        "jp": "どうして急いでいるんですか。— 1時の電車に乗らないといけないんです。",
        "en": "Why are you in a hurry? — I have to catch the 1 o'clock train.",
        "kind": "exercise",
        "ur": "آپ اتنی جلدی میں کیوں ہیں؟ — مجھے ایک بجے کی ٹرین پکڑنی ہے۔",
        "sd": "اوهان ايتري تڪڙ ۾ ڇو آهيو؟ — مون کي هڪ وڳي واري ٽرين پڪڙڻي آهي."
      },
      {
        "jp": "明日から大阪に出張に行くんです。",
        "en": "I'm going on a business trip to Osaka starting tomorrow. (Prompt: 荷物が多いですね。どこかへ行くんですか。)",
        "kind": "homework",
        "ur": "کل سے اوساکا کے کاروباری دورے پر جا رہا ہوں۔",
        "sd": "سڀاڻي کان اوساڪا جي ڪاروباري دوري تي وڃي رهيو آهيان."
      },
      {
        "jp": "明日のプレゼンの準備をしているんです。",
        "en": "I'm preparing for tomorrow's presentation. (Prompt: 忙しそうですね。何をしているんですか。)",
        "kind": "homework",
        "ur": "کل کی پریزنٹیشن کی تیاری کر رہا ہوں۔",
        "sd": "سڀاڻي جي پريزنٽيشن جي تياري ڪري رهيو آهيان."
      },
      {
        "jp": "はい、今晩用事があるんです。",
        "en": "Yes, I have an appointment tonight. (Prompt: 今日は早いですね。もう帰るんですか。)",
        "kind": "homework",
        "ur": "جی ہاں، آج شام میرا ایک کام ہے۔",
        "sd": "جي ها، اڄ شام منهنجو هڪ ضروري ڪم آهي."
      }
    ]
  },
  {
    "id": "n4-15",
    "level": "N4",
    "lessonNumber": 53,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～ようと思っている (-you to omotte iru)",
    "kana": "〜ようとおもっています",
    "romaji": "~ you to omotte imasu",
    "meaning": "I am thinking of doing ~ / I intend to ~",
    "category": "Desire, Intent & Ability",
    "formation": "Volitional form + と思う / と思っている",
    "explanation": "Expresses a speaker’s intention or decision. Using 〜と思っている conveys a decision held for some time (and can describe third persons too).",
    "examples": [
      {
        "jp": "今日は早く寝ようと思います。",
        "romaji": "",
        "en": "I think I will go to bed early today."
      },
      {
        "jp": "来年、日本へ行こうと思っています。",
        "romaji": "",
        "en": "I'm planning to go to Japan next year."
      },
      {
        "jp": "昼ご飯の後で散歩しようと思います。",
        "romaji": "",
        "en": "I think I'll take a walk after lunch."
      },
      {
        "jp": "来年の春に引っ越そうと思っています。",
        "romaji": "",
        "en": "I'm planning to move next spring."
      }
    ],
    "quiz": {
      "prompt": "夏休[なつやす]みに沖縄[おきなわ]へ（　　）と思[おも]っています。",
      "promptEn": "I am thinking of going to Okinawa during summer vacation.",
      "options": [
        "行く",
        "行こう",
        "行った",
        "行きます"
      ],
      "correctIndex": 1,
      "explanation": "〜と思う for intentions takes the volitional form (行こう)."
    },
    "verbForm": "Volitional form",
    "exercises": [
      {
        "jp": "レストランがいっぱいなので、他のところで食べようと思います。",
        "en": "The restaurant is full, so I think I'll eat somewhere else.",
        "kind": "exercise",
        "ur": "ریستوران بھرا ہوا ہے، اس لیے میں کسی اور جگہ کھانے کا سوچ رہا ہوں۔",
        "sd": "ريسٽورينٽ ڀريل آهي، تنهنڪري مان ڪنهن ٻئي هنڌ کائڻ جو سوچي رهيو آهيان."
      },
      {
        "jp": "傘を持ってくるのを忘れたので、駅で買おうと思います。",
        "en": "I forgot to bring my umbrella, so I think I'll buy one at the station.",
        "kind": "exercise",
        "ur": "میں چھتری لانا بھول گیا، اس لیے اسٹیشن سے خریدنے کا سوچ رہا ہوں۔",
        "sd": "مان ڇٽي آڻڻ وساري ويس، تنهنڪري اسٽيشن تان خريد ڪرڻ جو سوچي رهيو آهيان."
      },
      {
        "jp": "日本の文化にずっと興味があるので、日本に留学しようと思っています。",
        "en": "I've been interested in Japanese culture for a long time, so I am planning to study abroad in Japan.",
        "kind": "exercise",
        "ur": "مجھے طویل عرصے سے جاپانی ثقافت میں دلچسپی ہے، اس لیے میں جاپان میں تعلیم حاصل کرنے کا سوچ رہا ہوں۔",
        "sd": "مون کي گهڻي وقت کان جاپاني ثقافت ۾ دلچسپي آهي، تنهنڪري مان جاپان ۾ پڙهائي ڪرڻ جو ارادو رکان ٿو."
      },
      {
        "jp": "長い間お金を貯めているので、将来自分の家を買おうと思っています。",
        "en": "I've been saving money for a long time, so I'm planning to buy my own house in the future.",
        "kind": "exercise",
        "ur": "میں کافی عرصے سے پیسے جمع کر رہا ہوں، اس لیے مستقبل میں اپنا گھر خریدنے کا سوچ رہا ہوں۔",
        "sd": "مان گهڻي عرصي کان پئسا گڏ ڪري رهيو آهيان، تنهنڪري مستقبل ۾ پنهنجو گهر خريد ڪرڻ جو ارادو رکان ٿو."
      },
      {
        "jp": "将来、自分の会社を作ろうと思っています。",
        "en": "I'm planning to start my own company in the future.",
        "kind": "homework",
        "ur": "مستقبل میں، میں اپنی کمپنی شروع کرنے کا ارادہ رکھتا ہوں۔",
        "sd": "مستقبل ۾، مان پنهنجي ڪمپني شروع ڪرڻ جو ارادو رکان ٿو."
      },
      {
        "jp": "今年はもっと日本語を勉強しようと思っています。",
        "en": "I'm planning to study Japanese more this year.",
        "kind": "homework",
        "ur": "اس سال میں جاپانی زبان مزید پڑھنے کا سوچ رہا ہوں۔",
        "sd": "هن سال مان جاپاني ٻولي وڌيڪ پڙهڻ جو سوچي رهيو آهيان."
      },
      {
        "jp": "来月からジムに通おうと思っています。",
        "en": "I'm planning to start going to the gym next month.",
        "kind": "homework",
        "ur": "اگلے مہینے سے میں جم جانا شروع کرنے کا ارادہ رکھتا ہوں۔",
        "sd": "ايندڙ مهيني کان مان جم وڃڻ شروع ڪرڻ جو ارادو رکان ٿو."
      }
    ]
  },
  {
    "id": "n4-14",
    "level": "N4",
    "lessonNumber": 54,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～ようとする (-you to suru)",
    "kana": "〜ようとする",
    "romaji": "~you to suru",
    "meaning": "Try to ~ / Be about to ~",
    "category": "Desire, Intent & Ability",
    "formation": "Volitional form + とする",
    "explanation": "Attaches とする to the verb's Volitional form (Group 1: u→o+う; Group 2: る→よう; する→しよう; 来る→こよう) to show (1) attempting/making an effort to do something, or (2) being right on the verge of doing something when interrupted.",
    "examples": [
      {
        "jp": "鳥が飛ぼうとします。",
        "romaji": "",
        "en": "The bird tries to fly."
      },
      {
        "jp": "赤ちゃんが立とうとしています。",
        "romaji": "",
        "en": "The baby is trying to stand up."
      },
      {
        "jp": "家を出ようとしたとき、電話が鳴りました。",
        "romaji": "",
        "en": "Just as I was about to leave the house, the phone rang."
      },
      {
        "jp": "猫がドアを開けようとしています。",
        "romaji": "",
        "en": "The cat is trying to open the door."
      },
      {
        "jp": "寝ようとしたとき、友達からメッセージが来ました。",
        "romaji": "",
        "en": "Just as I was about to sleep, I got a message from a friend."
      }
    ],
    "quiz": {
      "prompt": "家[いえ]を出[で]（　　）したら、電話[でんわ]が鳴[な]りました。",
      "promptEn": "Just as I was about to leave the house, the phone rang.",
      "options": [
        "ようと",
        "ると",
        "てと",
        "ないと"
      ],
      "correctIndex": 0,
      "explanation": "Group 2 verb 出る takes volitional 出よう, then add とする → 出ようとしたら."
    },
    "verbForm": "Volitional form",
    "exercises": [
      {
        "jp": "子どもが一人で食べようとしています。",
        "en": "The child is trying to eat by himself.",
        "kind": "exercise",
        "ur": "بچہ خود اکیلے کھانے کی کوشش کر رہا ہے۔",
        "sd": "ٻار پاڻ اڪيلو کائڻ جي ڪوشش ڪري رهيو آهي."
      },
      {
        "jp": "家を出ようとしたとき、雨が降り始めました。",
        "en": "I was about to leave the house when it started raining.",
        "kind": "exercise",
        "ur": "جب میں گھر سے نکلنے ہی والا تھا، بارش شروع ہو گئی۔",
        "sd": "جڏهن مان گهر مان نڪرڻ وارو هوس، برسات شروع ٿي وئي."
      },
      {
        "jp": "犬がボールを取ろうとしています。",
        "en": "The dog is trying to catch the ball.",
        "kind": "exercise",
        "ur": "کتا گیند پکڑنے کی کوشش کر رہا ہے۔",
        "sd": "ڪتو بال پڪڙڻ جي ڪوشش ڪري رهيو آهي."
      },
      {
        "jp": "赤ちゃんが歩こうとしています。",
        "en": "The baby is trying to walk.",
        "kind": "homework",
        "ur": "بچہ چلنے کی کوشش کر رہا ہے۔",
        "sd": "ٻار هلڻ جي ڪوشش ڪري رهيو آهي."
      },
      {
        "jp": "シャワーを浴びようとしたとき、電話が鳴りました。",
        "en": "I was about to take a shower when the phone rang.",
        "kind": "homework",
        "ur": "جب میں نہانے ہی والا تھا، فون کی گھنٹی بجی۔",
        "sd": "جڏهن مان وهنجڻ وارو هوس، فون جي گهنٽي وڳي."
      },
      {
        "jp": "窓を開けようとしましたが、開きませんでした。",
        "en": "I tried to open the window, but it wouldn't open.",
        "kind": "homework",
        "ur": "میں نے کھڑکی کھولنے کی کوشش کی، لیکن نہیں کھلی۔",
        "sd": "مون دري کولڻ جي ڪوشش ڪئي، پر نه کلي."
      }
    ]
  },
  {
    "id": "n4-32",
    "level": "N4",
    "lessonNumber": 55,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～し、～し (-shi, -shi)",
    "kana": "〜し、〜し",
    "romaji": "~ shi, ~ shi",
    "meaning": "Not only ~, but also ~ (listing reasons or qualities)",
    "category": "Connectors & Sentence Enders",
    "formation": "Verb (Plain form) + し、〜し\nい-Adjective + し、〜し\nな-Adjective + だし、〜し\nNoun + だし、〜し",
    "explanation": "Lists multiple qualities or reasons supporting a conclusion. Replaces が/を with も when emphasizing accumulation.",
    "examples": [
      {
        "jp": "彼は面白いし、親切だし、本当にいい人です。",
        "romaji": "",
        "en": "He is funny, kind, and a really nice person."
      },
      {
        "jp": "彼は面白いし、親切だし、彼が好きです。",
        "romaji": "",
        "en": "Because he's funny, kind, and so much more, I like him."
      },
      {
        "jp": "天気もよかったし、時間もあったし、公園に行きました。",
        "romaji": "",
        "en": "Because the weather was nice and I had time, I went to the park."
      }
    ],
    "quiz": {
      "prompt": "彼女[かのじょ]は頭[あたま]もいい（　　）、とても親切[しんせつ]です。",
      "promptEn": "She is smart and also very kind.",
      "options": [
        "し",
        "が",
        "と",
        "のに"
      ],
      "correctIndex": 0,
      "explanation": "し lists multiple positive qualities (\"both smart and kind\")."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "この町は静かだし、安全だし、きれいです。",
        "en": "This town is quiet, safe, and beautiful.",
        "kind": "exercise",
        "ur": "یہ قصبہ پرسکون بھی ہے، محفوظ بھی ہے، اور خوبصورت بھی۔",
        "sd": "هي شهر پرسڪون به آهي، محفوظ به آهي، ۽ سهڻو به آهي."
      },
      {
        "jp": "このレストランは安いし、おいしいし、店員さんも親切です。",
        "en": "This restaurant is cheap, the food is delicious, and the staff are nice.",
        "kind": "exercise",
        "ur": "یہ ریستوران سستا بھی ہے، کھانا مزیدار بھی ہے، اور عملہ بھی اچھا ہے۔",
        "sd": "هي ريسٽورينٽ سستو به آهي، ماني لذيذ به آهي، ۽ عملو به مهربان آهي."
      },
      {
        "jp": "明日は休みだし、天気もいいし、出かけましょう。",
        "en": "Because tomorrow is a holiday and the weather will be nice, let's go out.",
        "kind": "exercise",
        "ur": "کل چھٹی بھی ہے اور موسم بھی اچھا ہے، تو چلیں باہر چلتے ہیں۔",
        "sd": "سڀاڻي موڪل به آهي ۽ موسم به سٺي آهي، ته هلون ٻاهر گھمون."
      },
      {
        "jp": "安いし、駅に近いし、ここによく来ます。",
        "en": "Because it's inexpensive and close to the station, I come here often.",
        "kind": "exercise",
        "ur": "سستا بھی ہے اور اسٹیشن کے قریب بھی، اس لیے میں یہاں اکثر آتا ہوں۔",
        "sd": "سستو به آهي ۽ اسٽيشن جي ويجهو به آهي، تنهنڪري مان هتي اڪثر ايندو آهيان."
      },
      {
        "jp": "彼女は歌が上手だし、ダンスも上手です。",
        "en": "She sings well, and she's also good at dancing.",
        "kind": "homework",
        "ur": "وہ گاتی بھی اچھا ہے اور رقص میں بھی ماہر ہے۔",
        "sd": "هوءَ ڳائي به سٺو ٿي ۽ ناچ ۾ به ماهر آهي."
      },
      {
        "jp": "このホテルは駅に近いし、部屋もきれいです。",
        "en": "This hotel is close to the station, and the rooms are clean too.",
        "kind": "homework",
        "ur": "یہ ہوٹل اسٹیشن کے قریب بھی ہے اور کمرے بھی صاف ہیں۔",
        "sd": "هي هوٽل اسٽيشن جي ويجهو به آهي ۽ ڪمرا به صاف آهن."
      },
      {
        "jp": "眠いし、明日は早いし、もう寝ます。",
        "en": "I'm sleepy and I have an early morning tomorrow, so I'm going to bed.",
        "kind": "homework",
        "ur": "نیند بھی آ رہی ہے اور کل صبح جلدی اٹھنا ہے، اس لیے اب سونے جا رہا ہوں۔",
        "sd": "ننڊ به اچي رهي آهي ۽ سڀاڻي سوير اٿڻو آهي، تنهنڪري هاڻي سمهڻ وڃان ٿو."
      }
    ]
  },
  {
    "id": "n4-92",
    "level": "N4",
    "lessonNumber": 56,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "Transitive / Intransitive (tadoushi / jidoushi)",
    "kana": "自動詞・他動詞（〜ている vs 〜てある）",
    "romaji": "Jidoushi / Tadoushi",
    "meaning": "Intransitive (automatic state) vs Transitive (deliberate action)",
    "category": "Verb Forms & Aspect",
    "formation": "Transitive: Subject + は + Object + を + Transitive Verb\nIntransitive: Subject + が + Intransitive Verb",
    "explanation": "Core N4 grammar: Intransitive + ている describes an observed state (電気がついている \"the light is on\"). Transitive + てある describes an intentional state (電気がつけてある \"someone left the light on\").",
    "examples": [
      {
        "jp": "ドアを開けます。 / ドアが開きます。",
        "romaji": "",
        "en": "I open the door. / The door opens."
      },
      {
        "jp": "車を止めます。 / 車が止まります。",
        "romaji": "",
        "en": "I stop the car. / The car stops."
      },
      {
        "jp": "電気をつける。 / 電気がつく。",
        "romaji": "",
        "en": "I turn on the lights. / The lights turn on."
      },
      {
        "jp": "いすを並べる。 / いすが並ぶ。",
        "romaji": "",
        "en": "I line up the chairs. / The chairs line up."
      },
      {
        "jp": "仕事を見つける。 / 仕事が見つかる。",
        "romaji": "",
        "en": "I find the job. / The job is found."
      },
      {
        "jp": "話を続ける。 / 話が続く。",
        "romaji": "",
        "en": "We continue the story. / The story continues."
      },
      {
        "jp": "値段を上げる。 / 値段が上がる。",
        "romaji": "",
        "en": "I raise the price. / The price goes up."
      },
      {
        "jp": "値段を下げる。 / 値段が下がる。",
        "romaji": "",
        "en": "I lower the price. / The price goes down."
      },
      {
        "jp": "パソコンをこわす。 / パソコンがこわれる。",
        "romaji": "",
        "en": "I break the computer. / The computer breaks."
      },
      {
        "jp": "子どもを起こす。 / 子どもが起きる。",
        "romaji": "",
        "en": "I wake up the child. / The child wakes up."
      },
      {
        "jp": "パンを焼く。 / パンが焼ける。",
        "romaji": "",
        "en": "I bake bread. / Bread is baked."
      },
      {
        "jp": "じゅぎょうを始める。 / じゅぎょうが始まる。",
        "romaji": "",
        "en": "I start the class. / The class starts."
      }
    ],
    "quiz": {
      "prompt": "あ、ドアが（　　）いますよ。閉[し]めましょうか。",
      "promptEn": "Oh, the door is open. Shall I close it?",
      "options": [
        "開いて",
        "開けて",
        "開く",
        "開け"
      ],
      "correctIndex": 0,
      "explanation": "Intransitive 開く (to open on its own / be open) pairs with 〜ています → 開いています."
    },
    "verbForm": "Transitive Verb (他動詞)\nIntransitive Verb (自動詞)"
  },
  {
    "id": "n4-37",
    "level": "N4",
    "lessonNumber": 57,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～たばかり (-ta bakari)",
    "kana": "〜たばかりです",
    "romaji": "~ta bakari desu",
    "meaning": "Just ~ed (feels very recent to speaker)",
    "category": "Time & Sequence",
    "formation": "Verb (た-form) + ばかりです",
    "explanation": "While 〜たところ means literally seconds/minutes ago, 〜たばかり expresses subjective recency (even weeks or months ago, e.g., \"I just graduated last month\").",
    "examples": [
      {
        "jp": "空港に着いたばかりです。",
        "romaji": "",
        "en": "I just arrived at the airport."
      },
      {
        "jp": "先月日本に来たばかりです。",
        "romaji": "",
        "en": "I came to Japan just last month."
      },
      {
        "jp": "去年買ったばかりなのに、もう壊れました。",
        "romaji": "",
        "en": "I only bought it last year, but it has already broken."
      }
    ],
    "quiz": {
      "prompt": "この靴[くつ]は昨日[きのう]（　　）ばかりなのに、もう汚[よご]れました。",
      "promptEn": "Even though I just bought these shoes yesterday, they’re already dirty.",
      "options": [
        "買う",
        "買った",
        "買って",
        "買い"
      ],
      "correctIndex": 1,
      "explanation": "ばかり attaches to the past plain form (買った)."
    },
    "verbForm": "た-form",
    "exercises": [
      {
        "jp": "この赤ちゃんは生まれたばかりです。",
        "en": "This baby was just born.",
        "kind": "exercise",
        "ur": "یہ بچہ ابھی ابھی پیدا ہوا ہے۔",
        "sd": "هي ٻار هاڻي ئي پيدا ٿيو آهي."
      },
      {
        "jp": "新しい仕事に応募したばかりなので、まだ返事をもらっていません。",
        "en": "I have just applied for a new job, so I haven't received a reply yet.",
        "kind": "exercise",
        "ur": "میں نے ابھی ابھی نئی نوکری کے لیے درخواست دی ہے، اس لیے ابھی جواب نہیں ملا۔",
        "sd": "مون هاڻي ئي نئين نوڪريءَ لاءِ درخواست ڏني آهي، تنهنڪري اڃا جواب ناهي مليو."
      },
      {
        "jp": "ペンキを塗ったばかりだから、触らないでください。",
        "en": "Please don't touch it because it was just painted.",
        "kind": "exercise",
        "ur": "ابھی ابھی پینٹ کیا گیا ہے، اس لیے براہِ کرم ہاتھ نہ لگائیے۔",
        "sd": "هاڻي ئي رنگ ڪيو ويو آهي، تنهنڪري مهرباني ڪري هٿ نه لڳايو."
      },
      {
        "jp": "ご飯を食べたばかりです。",
        "en": "I have just eaten.",
        "kind": "homework",
        "ur": "میں نے ابھی ابھی کھانا کھایا ہے۔",
        "sd": "مون هاڻي ئي ماني کاڌي آهي."
      },
      {
        "jp": "さっき家に帰ったばかりです。",
        "en": "I just got home.",
        "kind": "homework",
        "ur": "میں ابھی ابھی گھر واپس آیا ہوں۔",
        "sd": "مان هاڻي ئي گهر واپس آيو آهيان."
      },
      {
        "jp": "新しい仕事を始めたばかりです。",
        "en": "I have just started a new job.",
        "kind": "homework",
        "ur": "میں نے ابھی ابھی نیا کام شروع کیا ہے۔",
        "sd": "مون هاڻي ئي نئون ڪم شروع ڪيو آهي."
      }
    ]
  },
  {
    "id": "n4-42",
    "level": "N4",
    "lessonNumber": 58,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～がる (-garu)",
    "kana": "〜たがる・〜がる",
    "romaji": "~ tagaru / ~ garu",
    "meaning": "Shows signs of wanting to ~ / Seems to feel ~",
    "category": "Desire, Intent & Ability",
    "formation": "い-Adjective (remove い) + がる\nな-Adjective + がる\nVerb (たい-form, remove い) + がる",
    "explanation": "Because たい, ほしい, 寂しい, and 怖い describe internal feelings, Japanese uses 〜がる (usually 〜がっている) to report how a third person appears to feel.",
    "examples": [
      {
        "jp": "私は怖いです。 / 子どもが怖がっています。",
        "romaji": "",
        "en": "I am scared. / The child seems scared."
      },
      {
        "jp": "私は新しいゲームが欲しいです。 / 新しいゲームを欲しがっています。",
        "romaji": "",
        "en": "I want a new game. / (He/She) wants a new game."
      },
      {
        "jp": "私は京都に行きたいです。 / 京都に行きたがっています。",
        "romaji": "",
        "en": "I want to go to Kyoto. / (He/She) wants to go to Kyoto."
      },
      {
        "jp": "私は恥ずかしいです。 / 弟は恥ずかしがっています。",
        "romaji": "",
        "en": "I feel embarrassed. / My younger brother seems embarrassed."
      },
      {
        "jp": "私は大きいテレビが欲しいです。 / 父は大きいテレビを欲しがっています。",
        "romaji": "",
        "en": "I want a big TV. / My father wants a big TV."
      },
      {
        "jp": "私は海で泳ぎたいです。 / 海で泳ぎたがっています。",
        "romaji": "",
        "en": "I want to swim in the sea. / (He/She) wants to swim in the sea."
      }
    ],
    "quiz": {
      "prompt": "弟[おとうと]は今年[ことし]の夏[なつ]、富士山[ふじさん]に（　　）。",
      "promptEn": "My younger brother wants to climb Mt. Fuji this summer.",
      "options": [
        "登りたいです",
        "登りたがっています",
        "登りやすいです",
        "登りそうです"
      ],
      "correctIndex": 1,
      "explanation": "For a third person’s desire (弟), use Verb stem + たがっています."
    },
    "verbForm": "たい-form (remove い)",
    "exercises": [
      {
        "jp": "その社員は、ミスをするのを怖がっています。",
        "en": "The employee is afraid of making a mistake.",
        "kind": "exercise",
        "ur": "وہ ملازم غلطی کرنے سے ڈر رہا ہے۔",
        "sd": "اهو ملازم غلطي ڪرڻ کان ڊڄي رهيو آهي."
      },
      {
        "jp": "弟は、新しいスマホをほしがっています。",
        "en": "My younger brother wants a new smartphone.",
        "kind": "exercise",
        "ur": "میرا چھوٹا بھائی نیا اسمارٹ فون لینا چاہتا ہے۔",
        "sd": "منهنجو ننڍو ڀاءُ نئون اسمارٽ فون وٺڻ چاهي ٿو."
      },
      {
        "jp": "彼女は、会議に参加したがっています。",
        "en": "She wants to participate in the meeting.",
        "kind": "exercise",
        "ur": "وہ میٹنگ میں شرکت کرنا چاہتی ہے۔",
        "sd": "هوءَ ميٽنگ ۾ شرڪت ڪرڻ چاهي ٿي."
      },
      {
        "jp": "子どもが一人で留守番するのを嫌がっています。",
        "en": "The child does not want to stay home alone.",
        "kind": "homework",
        "ur": "بچہ اکیلے گھر کی دیکھ بھال کرنے سے ناخوش ہے۔",
        "sd": "ٻار اڪيلو گهر سنڀالڻ کان ناخوش آهي."
      },
      {
        "jp": "犬が外に出たがっています。",
        "en": "The dog wants to go outside.",
        "kind": "homework",
        "ur": "کتا باہر جانا چاہتا ہے۔",
        "sd": "ڪتو ٻاهر وڃڻ چاهي ٿو."
      },
      {
        "jp": "小さな男の子が寂しがっています。",
        "en": "The little boy seems lonely.",
        "kind": "homework",
        "ur": "چھوٹا لڑکا اداس اور تنہا محسوس کر رہا ہے۔",
        "sd": "ننڍو ڇوڪرو اداس ۽ اڪيلائي محسوس ڪري رهيو آهي."
      }
    ]
  },
  {
    "id": "n4-103",
    "level": "N4",
    "lessonNumber": 59,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～ていく (-te iku)",
    "kana": "〜ていく（動作の継続・移動）",
    "romaji": "~te iku (spatial/away)",
    "meaning": "Do ~ and go / Go away doing ~",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (て-form) + いく",
    "explanation": "Indicates doing an action and then moving away, or moving away while continuing an action (e.g., \"The bird flew away\").",
    "examples": [
      {
        "jp": "これから、だんだん暖かくなっていきます。",
        "romaji": "",
        "en": "It will gradually get warmer from now on."
      },
      {
        "jp": "鳥が空へ飛んでいきました。",
        "romaji": "",
        "en": "The bird flew away into the sky."
      }
    ],
    "quiz": {
      "prompt": "雨[あめ]が降[ふ]りそうですから、傘[かさ]を（　　）いきなさい。",
      "promptEn": "It looks like it will rain, so take an umbrella with you.",
      "options": [
        "持って",
        "持ち",
        "持つ",
        "持った"
      ],
      "correctIndex": 0,
      "explanation": "持って + いく means \"take along with you\"."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "この町の人口は、減っていきます。",
        "en": "The population of this town will continue to decrease.",
        "kind": "exercise",
        "ur": "اس قصبے کی آبادی کم ہوتی جا رہی ہے۔",
        "sd": "هن شهر جي آبادي گهٽجندي وڃي پئي."
      },
      {
        "jp": "AIは、どんどん進化していきます。",
        "en": "AI will continue to evolve rapidly.",
        "kind": "exercise",
        "ur": "اے آئی تیزی سے ترقی کرتا جائے گا۔",
        "sd": "اي آءِ تيزيءَ سان ترقي ڪندو ويندو."
      },
      {
        "jp": "男の人は、駅の方へ歩いていきました。",
        "en": "The man walked away toward the station.",
        "kind": "exercise",
        "ur": "وہ آدمی اسٹیشن کی طرف پیدل چلا گیا۔",
        "sd": "اهو ماڻهو اسٽيشن طرف پيادل هليو ويو."
      },
      {
        "jp": "子どもはどんどん成長していきます。",
        "en": "Children grow up very quickly.",
        "kind": "homework",
        "ur": "بچے تیزی سے بڑے ہوتے جاتے ہیں۔",
        "sd": "ٻار تيزيءَ سان وڏا ٿيندا وڃن ٿا."
      },
      {
        "jp": "練習を続ければ、少しずつ上手になっていきます。",
        "en": "If you keep practicing, you will gradually get better.",
        "kind": "homework",
        "ur": "اگر آپ مشق جاری رکھیں، تو آہستہ آہستہ بہتر ہوتے جائیں گے۔",
        "sd": "جيڪڏهن اوهان مشق جاري رکو، ته آهستي آهستي بهتر ٿيندا ويندا."
      },
      {
        "jp": "彼は何も言わずに部屋を出ていきました。",
        "en": "He left the room without saying anything.",
        "kind": "homework",
        "ur": "وہ کچھ کہے بغیر کمرے سے باہر چلا گیا۔",
        "sd": "هو ڪجهه چوڻ کانسواءِ ڪمري مان ٻاهر نڪري ويو."
      }
    ]
  },
  {
    "id": "n4-104",
    "level": "N4",
    "lessonNumber": 60,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～てくる (-te kuru)",
    "kana": "〜てくる（往復）",
    "romaji": "~te kuru (round trip)",
    "meaning": "Go do ~ and come back",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (て-form) + くる",
    "explanation": "Indicates stepping out briefly to perform an action and returning to the starting point.",
    "examples": [
      {
        "jp": "だんだん寒くなってきました。",
        "romaji": "",
        "en": "It has gradually gotten colder."
      },
      {
        "jp": "犬がこちらへ走ってきました。",
        "romaji": "",
        "en": "A dog ran toward me."
      },
      {
        "jp": "これからだんだん寒くなっていきます。",
        "romaji": "",
        "en": "It will gradually get colder from now on."
      },
      {
        "jp": "犬が公園の方へ走っていきました。",
        "romaji": "",
        "en": "The dog ran away toward the park."
      }
    ],
    "quiz": {
      "prompt": "ちょっと郵便局[ゆうびんきょく]へ手紙[てがみ]を（　　）きます。",
      "promptEn": "I’ll go mail this letter at the post office and come right back.",
      "options": [
        "出して",
        "出し",
        "出す",
        "出した"
      ],
      "correctIndex": 0,
      "explanation": "出してきます expresses going to do something and coming back."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "観光客が増えてきました。",
        "en": "The number of tourists has been increasing.",
        "kind": "exercise",
        "ur": "سیاحوں کی تعداد بڑھتی آ رہی ہے۔",
        "sd": "سياحن جو تعداد وڌندو اچي پيو."
      },
      {
        "jp": "お腹がすいてきました。",
        "en": "I'm getting hungry.",
        "kind": "exercise",
        "ur": "مجھے بھوک لگنے لگی ہے۔",
        "sd": "مون کي بک لڳڻ شروع ٿي آهي."
      },
      {
        "jp": "鳥がこちらへ飛んできました。",
        "en": "A bird flew toward us.",
        "kind": "exercise",
        "ur": "ایک پرندہ ہماری طرف اڑ کر آیا۔",
        "sd": "هڪ پکي اسان طرف اڏامي آيو."
      },
      {
        "jp": "日本語が少しずつ分かってきました。",
        "en": "I have gradually started to understand Japanese.",
        "kind": "homework",
        "ur": "مجھے آہستہ آہستہ جاپانی سمجھ آنے لگی ہے۔",
        "sd": "مون کي آهستي آهستي جاپاني سمجهه ۾ اچڻ لڳي آهي."
      },
      {
        "jp": "雨が降ってきました。",
        "en": "It has started raining.",
        "kind": "homework",
        "ur": "بارش شروع ہو گئی ہے۔",
        "sd": "برسات پوڻ شروع ٿي وئي آهي."
      },
      {
        "jp": "彼が部屋に入ってきました。",
        "en": "He came into the room.",
        "kind": "homework",
        "ur": "وہ کمرے میں داخل ہوا۔",
        "sd": "هو ڪمري ۾ داخل ٿيو."
      }
    ]
  },
  {
    "id": "n4-36",
    "level": "N4",
    "lessonNumber": 61,
    "unit": "Unit 4 · Voice (Passive/Causative), Volition & Change",
    "pattern": "～ところ (-tokoro)",
    "kana": "〜ところです",
    "romaji": "~ tokoro desu",
    "meaning": "Just about to ~ / Currently ~ing / Just finished ~ing",
    "category": "Time & Sequence",
    "formation": "Verb (Dictionary form) + ところ\nVerb (て-form + いる) + ところ\nVerb (た-form) + ところ",
    "explanation": "Pinpoints the exact moment in the timeline of an action: 食べる (about to eat), 食べている (in the middle of eating), 食べた (just finished eating).",
    "examples": [
      {
        "jp": "今、家を出るところです。",
        "romaji": "",
        "en": "I'm about to leave the house."
      },
      {
        "jp": "今、昼ご飯を食べているところです。",
        "romaji": "",
        "en": "I am eating lunch right now."
      },
      {
        "jp": "エッセイを書き終わったところです。",
        "romaji": "",
        "en": "I have just finished writing an essay."
      }
    ],
    "quiz": {
      "prompt": "「田中[たなか]さん、もう帰[かえ]りましたか。」「いいえ、今[いま]（　　）ところです。」",
      "promptEn": "\"Did Mr. Tanaka go home yet?\" \"No, he is just about to leave right now.\"",
      "options": [
        "帰る",
        "帰った",
        "帰らない",
        "帰って"
      ],
      "correctIndex": 0,
      "explanation": "Since he hasn’t left yet (\"about to go home\"), use dictionary form 帰る + ところです."
    },
    "verbForm": "Dictionary form\nて-form + いる\nた-form",
    "exercises": [
      {
        "jp": "式が始まるところです。",
        "en": "The ceremony is about to begin.",
        "kind": "exercise",
        "ur": "تقریب ابھی شروع ہونے ہی والی ہے۔",
        "sd": "تقريب هاڻي شروع ٿيڻ واري آهي."
      },
      {
        "jp": "警察は事故の原因を調べているところです。",
        "en": "The police are investigating the cause of the accident.",
        "kind": "exercise",
        "ur": "پولیس حادثے کی وجہ کی تفتیش کر رہی ہے۔",
        "sd": "پوليس حادثي جي سبب جي جاچ ڪري رهي آهي."
      },
      {
        "jp": "申込書を提出したところです。",
        "en": "I have just submitted the application form.",
        "kind": "exercise",
        "ur": "میں نے ابھی درخواست فارم جمع کروایا ہے۔",
        "sd": "مون هاڻي ئي درخواست فارم جمع ڪرايو آهي."
      },
      {
        "jp": "映画は今から始まるところです。",
        "en": "The movie is about to begin.",
        "kind": "homework",
        "ur": "فلم ابھی شروع ہونے والی ہے۔",
        "sd": "فلم هاڻي شروع ٿيڻ واري آهي."
      },
      {
        "jp": "母は晩ご飯を作っているところです。",
        "en": "My mother is cooking dinner right now.",
        "kind": "homework",
        "ur": "امی اس وقت رات کا کھانا بنا رہی ہیں۔",
        "sd": "امڙ هن وقت رات جي ماني ٺاهي رهي آهي."
      },
      {
        "jp": "駅に着いたところです。",
        "en": "I have just arrived at the station.",
        "kind": "homework",
        "ur": "میں ابھی ابھی اسٹیشن پہنچا ہوں۔",
        "sd": "مان هاڻي ئي اسٽيشن پهتو آهيان."
      }
    ]
  },
  {
    "id": "n4-r63",
    "level": "N4",
    "lessonNumber": 62,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "なかなか～ない (nakanaka ~ nai)",
    "kana": "なかなか〜ない",
    "romaji": "nakanaka ~ nai",
    "meaning": "Not easily ~ / Cannot seem to ~ (even though expected)",
    "category": "Comparisons & Degree",
    "formation": "なかなか + Verb (Negative form)",
    "explanation": "Paired with a negative verb, なかなか expresses that something does not happen easily or quickly despite waiting or trying — conveying frustration or surprise ('The bus won't come', 'I can't seem to memorize kanji').",
    "examples": [
      {
        "jp": "夜、なかなか寝られません。",
        "romaji": "",
        "en": "I can't fall asleep easily at night."
      },
      {
        "jp": "バスがなかなか来ません。",
        "romaji": "",
        "en": "The bus still hasn't arrived."
      },
      {
        "jp": "日本語がなかなか上手になりません。",
        "romaji": "",
        "en": "I'm not improving at Japanese as quickly as I hoped."
      }
    ],
    "quiz": {
      "prompt": "この病気[びょうき]はなかなか（　　）。",
      "promptEn": "This illness won't heal easily.",
      "options": [
        "治[なお]りません",
        "治[なお]ります",
        "治[なお]りました",
        "治[なお]ってください"
      ],
      "correctIndex": 0,
      "explanation": "なかなか with the meaning 'not easily / taking forever' MUST take a negative verb: 治りません."
    },
    "verbForm": "Negative form (ない-form)\nNegative form (ません)",
    "exercises": [
      {
        "jp": "いいアパートがなかなか見つかりません。",
        "en": "I can't find a good apartment easily.",
        "kind": "exercise",
        "ur": "اچھا اپارٹمنٹ آسانی سے نہیں مل رہا۔",
        "sd": "سٺو اپارٽمينٽ آسانيءَ سان نٿو ملي."
      },
      {
        "jp": "風邪がなかなか治りません。",
        "en": "My cold is not getting better.",
        "kind": "exercise",
        "ur": "زکام آسانی سے ٹھیک نہیں ہو رہا۔",
        "sd": "زڪام آسانيءَ سان ٺيڪ نٿو ٿئي."
      },
      {
        "jp": "薬がなかなか効きません。",
        "en": "The medicine isn't working easily.",
        "kind": "exercise",
        "ur": "دوا آسانی سے اثر نہیں کر رہی۔",
        "sd": "دوا آسانيءَ سان اثر نٿي ڪري."
      },
      {
        "jp": "漢字をなかなか覚えられません。",
        "en": "I can't remember kanji easily.",
        "kind": "homework",
        "ur": "کانجی آسانی سے یاد نہیں ہو رہی۔",
        "sd": "ڪانجي آسانيءَ سان ياد نٿي ٿئي."
      },
      {
        "jp": "荷物がなかなか届きません。",
        "en": "The package is taking a long time to arrive.",
        "kind": "homework",
        "ur": "پارسل پہنچنے میں کافی وقت لگ رہا ہے۔",
        "sd": "پارسل پهچڻ ۾ گهڻو وقت لڳي رهيو آهي."
      }
    ]
  },
  {
    "id": "n4-30",
    "level": "N4",
    "lessonNumber": 63,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～ので (-node)",
    "kana": "〜ので",
    "romaji": "~ node",
    "meaning": "Because ~, so ~ (soft, objective cause)",
    "category": "Connectors & Sentence Enders",
    "formation": "Verb (Plain form) + ので\nい-Adjective + ので\nな-Adjective + なので\nNoun + なので",
    "explanation": "Expresses cause and effect more objectively and politely than から. Often used when making excuses or polite requests.",
    "examples": [
      {
        "jp": "今日は休みなので、家でゆっくりします。",
        "romaji": "",
        "en": "I will relax at home because today is my day off."
      },
      {
        "jp": "平日は入場料が安いので、月曜日に行くことにしました。",
        "romaji": "",
        "en": "The entrance fee is cheaper on weekdays, so we decided to visit on Monday."
      }
    ],
    "quiz": {
      "prompt": "明日[あした]は試験[しけん]（　　）ので、早[はや]く寝[ね]ます。",
      "promptEn": "Since there is an exam tomorrow, I will go to bed early.",
      "options": [
        "だ",
        "な",
        "の",
        "で"
      ],
      "correctIndex": 1,
      "explanation": "Nouns and na-adjectives take な before ので."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "電池が切れたので、時計が止まりました。",
        "en": "The battery died, so the clock stopped.",
        "kind": "exercise",
        "ur": "بیٹری ختم ہو گئی، اس لیے گھڑی رک گئی۔",
        "sd": "بيٽري ختم ٿي وئي، تنهنڪري گهڙي بيهي رهي."
      },
      {
        "jp": "道が狭いので、大きい車は通れません。",
        "en": "The road is narrow, so large vehicles cannot pass through.",
        "kind": "exercise",
        "ur": "سڑک تنگ ہے، اس لیے بڑی گاڑیاں نہیں گزر سکتیں۔",
        "sd": "رستو سوڙهو آهي، تنهنڪري وڏيون گاڏيون نٿيون گذري سگهن."
      },
      {
        "jp": "美術館は今日閉まっているので、中に入れません。",
        "en": "The museum is closed today, so we cannot enter.",
        "kind": "exercise",
        "ur": "میوزیم آج بند ہے، اس لیے اندر نہیں جا سکتے۔",
        "sd": "عجائب گهر اڄ بند آهي، تنهنڪري اندر نٿا وڃي سگهون."
      },
      {
        "jp": "大雪で配達が遅れたので、お店に連絡しました。",
        "en": "The delivery was delayed because of the heavy snow, so I contacted the store.",
        "kind": "homework",
        "ur": "شدید برف باری سے ترسیل میں تاخیر ہوئی، اس لیے میں نے دکان سے رابطہ کیا۔",
        "sd": "سخت برفباري سبب پهچائڻ ۾ دير ٿي، تنهنڪري مون دڪان سان رابطو ڪيو."
      },
      {
        "jp": "この荷物は壊れやすいので、丁寧に運んでください。",
        "en": "This package is fragile, so please carry it carefully.",
        "kind": "homework",
        "ur": "یہ سامان نازک ہے، اس لیے براہِ کرم احتیاط سے اٹھائیے۔",
        "sd": "هي سامان نازڪ آهي، تنهنڪري مهرباني ڪري احتياط سان کڻو."
      },
      {
        "jp": "この建物は工事中なので、裏口を使ってください。",
        "en": "This building is under construction, so please use the back entrance.",
        "kind": "homework",
        "ur": "اس عمارت میں مرمت کا کام جاری ہے، اس لیے براہِ کرم پچھلا دروازہ استعمال کریں۔",
        "sd": "هن عمارت ۾ تعمير جو ڪم هلندڙ آهي، تنهنڪري مهرباني ڪري پويون دروازو استعمال ڪريو."
      }
    ]
  },
  {
    "id": "n4-95",
    "level": "N4",
    "lessonNumber": 64,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～のは～です (-no wa ~ desu)",
    "kana": "〜のは〜です",
    "romaji": "~no wa ~ desu",
    "meaning": "What / The one who ~ is ... (cleft focus sentence)",
    "category": "Connectors & Sentence Enders",
    "formation": "Verb (Plain form) + のは + Noun / Adjective + です\nい-Adjective + のは + Noun / Adjective + です\nな-Adjective + なのは + Noun / Adjective + です\nNoun + なのは + Noun / Adjective + です",
    "explanation": "Nominalizes an entire verb/adjective clause with のは as the topic, placing emphasis on the specific answer right before です ('The one who broke it was me', 'Where I want to go is Kyoto', 'Why I study Japanese is for work').",
    "examples": [
      {
        "jp": "日本語を勉強するとき、一番難しいのは漢字です。",
        "romaji": "",
        "en": "When studying Japanese, the most difficult thing is kanji."
      },
      {
        "jp": "一番好きなのは、温泉に入ることです。",
        "romaji": "",
        "en": "What I like most is taking a hot spring bath."
      },
      {
        "jp": "この仕事で特に大切なのは、お客さんの話をよく聞くことです。",
        "romaji": "",
        "en": "What is especially important in this job is listening carefully to customers."
      }
    ],
    "quiz": {
      "prompt": "日本[にほん]へ来[き]た（　　）、来年[らいねん]の春[はる]です。",
      "promptEn": "When I came to Japan was last/next spring (Focus: Spring).",
      "options": [
        "のは",
        "のが",
        "のを",
        "ことに"
      ],
      "correctIndex": 0,
      "explanation": "Use のは to frame the background clause and highlight the key info right before です."
    },
    "verbForm": "Plain form",
    "exercises": [
      {
        "jp": "海外で生活するとき、一番難しいのは、違う文化に慣れることです。",
        "en": "The most difficult thing about living abroad is getting used to a different culture.",
        "kind": "exercise",
        "ur": "بیرون ملک رہتے ہوئے سب سے مشکل بات مختلف ثقافت کی عادت ڈالنا ہے۔",
        "sd": "ٻاهرين ملڪ رهندي سڀ کان ڏکيو ڪم مختلف ثقافت جي عادت وجهڻ آهي."
      },
      {
        "jp": "チームで働くとき、一番大切なのは、しっかりコミュニケーションを取ることです。",
        "en": "The most important thing when working in a team is communicating well.",
        "kind": "exercise",
        "ur": "ٹیم میں کام کرتے وقت سب سے اہم بات اچھی طرح بات چیت کرنا ہے۔",
        "sd": "ٽيم ۾ ڪم ڪرڻ وقت سڀ کان اهم ڳالهه چڱيءَ طرح رابطي ۾ رهڻ آهي."
      }
    ]
  },
  {
    "id": "n4-04",
    "level": "N4",
    "lessonNumber": 65,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "ば Form (ba-form)",
    "kana": "〜ば",
    "romaji": "~ ba",
    "meaning": "If ~ (general/logical condition)",
    "category": "Conditionals",
    "formation": "Verb (ば-form) / Verb (ない-form, remove い + ければ)\nい-Adjective (remove い + ければ / く + なければ)\nな-Adjective + ならば / でなければ\nNoun + ならば / でなければ",
    "explanation": "Expresses a general condition (\"if condition A is met, B follows\"). Also used for giving advice (〜ばいい) and proverbs.",
    "examples": [
      {
        "jp": "早く起きれば、電車に間に合います。",
        "romaji": "",
        "en": "If you get up early, you catch the train."
      },
      {
        "jp": "春になれば、暖かくなります。",
        "romaji": "",
        "en": "When spring comes, it gets warmer."
      },
      {
        "jp": "試験に合格したければ、毎日少しずつ復習してください。",
        "romaji": "",
        "en": "If you want to pass the exam, please review a little every day."
      }
    ],
    "quiz": {
      "prompt": "薬[くすり]を（　　）、すぐ良[よ]くなります。",
      "promptEn": "If you take medicine, you will get better soon.",
      "options": [
        "飲めば",
        "飲むば",
        "飲めれば",
        "飲んだば"
      ],
      "correctIndex": 0,
      "explanation": "飲む (Group 1) → 飲め + ば = 飲めば."
    },
    "verbForm": "Conditional form (ば-form)",
    "exercises": [
      {
        "jp": "学生でなければ、この割引は利用できません。",
        "en": "If you are not a student, you cannot use this discount.",
        "kind": "exercise",
        "ur": "اگر آپ طالب علم نہیں ہیں، تو آپ اس رعایت سے فائدہ نہیں اٹھا سکتے۔",
        "sd": "جيڪڏهن اوهان شاگرد ناهيو، ته هيءَ رعايت حاصل نٿا ڪري سگهو."
      },
      {
        "jp": "十分に睡眠を取れば、仕事でもっと集中できるようになります。",
        "en": "If you get enough sleep, you will be able to concentrate better at work.",
        "kind": "exercise",
        "ur": "اگر آپ کافی نیند لیں، تو کام پر بہتر توجہ دے سکیں گے۔",
        "sd": "جيڪڏهن اوهان پوري ننڊ ڪريو، ته ڪم تي وڌيڪ چڱيءَ طرح ڌيان ڏئي سگهندا."
      },
      {
        "jp": "金曜日までに申込書を提出しなければ、イベントに参加できません。",
        "en": "If you do not submit the application form by Friday, you cannot participate in the event.",
        "kind": "exercise",
        "ur": "اگر آپ جمعے تک درخواست جمع نہیں کروائیں گے، تو تقریب میں شریک نہیں ہو سکیں گے۔",
        "sd": "جيڪڏهن اوهان جمعي تائين درخواست جمع نه ڪرائيندا، ته تقريب ۾ شرڪت نه ڪري سگهندا."
      },
      {
        "jp": "春になれば、桜が咲きます。",
        "en": "When spring comes, the cherry blossoms bloom.",
        "kind": "homework",
        "ur": "جب بہار آتی ہے، تو چیری کے پھول کھلتے ہیں۔",
        "sd": "جڏهن بهار ايندو آهي، ته چيري جا گل ٽڙندا آهن."
      }
    ]
  },
  {
    "id": "n4-55",
    "level": "N4",
    "lessonNumber": 66,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～ばかり (-bakari)",
    "kana": "〜ばかり",
    "romaji": "~bakari",
    "meaning": "Nothing but ~ / Only ~ / Keep doing ~",
    "category": "Comparisons & Degree",
    "formation": "Noun + ばかり\nVerb (て-form) + ばかりいる",
    "explanation": "Expresses that something is overly concentrated on one thing or action — often with mild annoyance or surprise: (1) Noun + ばかり ('nothing but meat'), (2) Vて + ばかりいる ('do nothing but play games'), or (3) Number + ばかり ('about/around').",
    "examples": [
      {
        "jp": "この町は観光客ばかりです。",
        "romaji": "",
        "en": "This town is full of tourists."
      },
      {
        "jp": "最近、弟はアルバイトをサボって、ゲームをしてばかりいます。",
        "romaji": "",
        "en": "Recently, my younger brother has been skipping his part-time job and doing nothing but playing games."
      }
    ],
    "quiz": {
      "prompt": "最近[さいきん]、甘[あま]いもの（　　）食[た]べています。",
      "promptEn": "Recently I've been eating nothing but sweet things.",
      "options": [
        "ばかり",
        "しか",
        "ほど",
        "ずつ"
      ],
      "correctIndex": 0,
      "explanation": "Noun + ばかり means 'only / nothing but ~' (with an affirmative verb, often implying too much of one thing)."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "このクラスは大学生ばかりです。",
        "en": "This class has mostly university students.",
        "kind": "exercise",
        "ur": "اس کلاس میں زیادہ تر یونیورسٹی کے طلبہ ہیں۔",
        "sd": "هن ڪلاس ۾ گهڻو ڪري يونيورسٽي جا شاگرد آهن."
      },
      {
        "jp": "父は家で仕事の話をしてばかりいます。",
        "en": "My father does nothing but talk about work at home.",
        "kind": "exercise",
        "ur": "والد گھر پر بس کام ہی کی باتیں کرتے رہتے ہیں۔",
        "sd": "پيءُ گهر تي رڳو ڪم جون ئي ڳالهيون ڪندو رهي ٿو."
      },
      {
        "jp": "最近、コンビニの食べ物ばかり食べています。",
        "en": "Recently, I have been eating convenience store food all the time.",
        "kind": "exercise",
        "ur": "آج کل میں ہر وقت کنوینینس اسٹور کا کھانا ہی کھا رہا ہوں۔",
        "sd": "اڄ ڪلهه مان هر وقت ڪنوينينس اسٽور جو کاڌو ئي کائي رهيو آهيان."
      },
      {
        "jp": "甘いものばかり食べないでください。",
        "en": "Please don't eat only sweet things.",
        "kind": "homework",
        "ur": "براہِ کرم صرف میٹھی چیزیں ہی نہ کھائیے۔",
        "sd": "مهرباني ڪري رڳو مٺيون شيون ئي نه کائو."
      },
      {
        "jp": "彼は文句を言ってばかりいます。",
        "en": "He is always complaining.",
        "kind": "homework",
        "ur": "وہ ہمیشہ شکایت ہی کرتا رہتا ہے۔",
        "sd": "هو هميشه شڪايت ئي ڪندو رهي ٿو."
      }
    ]
  },
  {
    "id": "n4-85",
    "level": "N4",
    "lessonNumber": 67,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "まで / までに (made / made ni)",
    "kana": "まで vs までに",
    "romaji": "made vs made ni",
    "meaning": "Until (continuous) vs By (deadline)",
    "category": "Time & Sequence",
    "formation": "Time / Action (Dictionary form) + まで\nTime / Action (Dictionary form) + までに",
    "explanation": "A vital JLPT contrast: まで shows an action or state continues non-stop UNTIL a time ('study until 5:00'), while までに sets a strict DEADLINE by which a one-time action must finish ('submit the report by 5:00').",
    "examples": [
      {
        "jp": "9時まで勉強します。",
        "romaji": "",
        "en": "I will study until 9:00."
      },
      {
        "jp": "9時までに宿題をします。",
        "romaji": "",
        "en": "I will do my homework by 9:00."
      },
      {
        "jp": "図書館は平日は夜8時まで開いています。",
        "romaji": "",
        "en": "The library is open until 8:00 p.m. on weekdays."
      },
      {
        "jp": "金曜日までに申込書を提出してください。",
        "romaji": "",
        "en": "Please submit the application form by Friday."
      }
    ],
    "quiz": {
      "prompt": "この本[ほん]は来週[らいしゅう]の水曜日[すいようび]（　　）返[かえ]さなければなりません。",
      "promptEn": "You must return this book by next Wednesday.",
      "options": [
        "までに",
        "まで",
        "から",
        "ごろ"
      ],
      "correctIndex": 0,
      "explanation": "Returning a book is a single action with a deadline → use までに ('by next Wednesday')."
    },
    "verbForm": "Dictionary form",
    "exercises": [
      {
        "jp": "工事は今月の終わりまで続きます。",
        "en": "The construction work will continue until the end of this month.",
        "kind": "exercise",
        "ur": "تعمیراتی کام اس مہینے کے آخر تک جاری رہے گا۔",
        "sd": "تعميراتي ڪم هن مهيني جي آخر تائين جاري رهندو."
      },
      {
        "jp": "会議の日までに必要な書類を準備してください。",
        "en": "Please prepare the necessary documents by the day of the meeting.",
        "kind": "exercise",
        "ur": "میٹنگ کے دن تک ضروری دستاویزات تیار کر لیجیے۔",
        "sd": "ميٽنگ جي ڏينهن تائين ضروري دستاويز تيار ڪري رکو."
      },
      {
        "jp": "展示会は次の日曜日まで開かれます。",
        "en": "The exhibition will be held until next Sunday.",
        "kind": "exercise",
        "ur": "نمائش اگلے اتوار تک جاری رہے گی۔",
        "sd": "نمائش ايندڙ آچر تائين هلندي رهندي."
      },
      {
        "jp": "今日中に（今日の終わりまでに）担当者に連絡してください。",
        "en": "Please contact the person in charge by the end of today.",
        "kind": "exercise",
        "ur": "آج ختم ہونے سے پہلے متعلقہ ذمہ دار شخص سے رابطہ کیجیے۔",
        "sd": "اڄ پورو ٿيڻ تائين لاڳاپيل ذميوار شخص سان رابطو ڪريو."
      },
      {
        "jp": "会議は午後3時まで続きます。",
        "en": "The meeting will continue until 3:00 p.m.",
        "kind": "homework",
        "ur": "میٹنگ دوپہر ۳ بجے تک جاری رہے گی۔",
        "sd": "ميٽنگ منجهند ۳ وڳي تائين جاري رهندي."
      },
      {
        "jp": "午後3時までに会議の資料を準備してください。",
        "en": "Please prepare the meeting materials by 3:00 p.m.",
        "kind": "homework",
        "ur": "دوپہر ۳ بجے تک میٹنگ کا مواد تیار کر لیجیے۔",
        "sd": "منجهند ۳ وڳي تائين ميٽنگ جو مواد تيار ڪري وٺو."
      }
    ]
  },
  {
    "id": "n4-40",
    "level": "N4",
    "lessonNumber": 68,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～まま (-mama)",
    "kana": "〜まま",
    "romaji": "~ mama",
    "meaning": "With ~ still in that state / Leaving ~ as is",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (た-form / ない-form) + まま\nい-Adjective + まま\nな-Adjective + なまま\nNoun + のまま",
    "explanation": "Describes an action occurring while an unchanged condition persists (often something unexpected or undesirable, like sleeping with glasses on).",
    "examples": [
      {
        "jp": "ドアを開けたまま、寝ました。",
        "romaji": "",
        "en": "I slept with the door left open."
      },
      {
        "jp": "テレビをつけたまま、寝てしまいました。",
        "romaji": "",
        "en": "I fell asleep with the TV on."
      },
      {
        "jp": "鍵をかけないまま、出かけてしまいました。",
        "romaji": "",
        "en": "I went out without locking the door."
      },
      {
        "jp": "この町は10年前のままです。",
        "romaji": "",
        "en": "This town is still the same as it was 10 years ago."
      }
    ],
    "quiz": {
      "prompt": "窓[まど]を（　　）まま出[で]かけてしまいました。",
      "promptEn": "I went out leaving the window open.",
      "options": [
        "開ける",
        "開けた",
        "開けて",
        "開け"
      ],
      "correctIndex": 1,
      "explanation": "まま follows the Verb た-form (開けた) for a resulting state left unchanged."
    },
    "verbForm": "た-form\nない-form",
    "exercises": [
      {
        "jp": "コートを着たまま、待合室で待ちました。",
        "en": "He waited in the waiting room with his coat on.",
        "kind": "exercise",
        "ur": "اس نے کوٹ پہنے ہوئے ہی انتظار گاہ میں انتظار کیا۔",
        "sd": "هن ڪوٽ پاتل حالت ۾ ئي ويٽنگ روم ۾ انتظار ڪيو."
      },
      {
        "jp": "財布を持たないまま、コンビニに行きました。",
        "en": "I went to the convenience store without taking my wallet.",
        "kind": "exercise",
        "ur": "میں بٹوا لیے بغیر کنوینینس اسٹور چلا گیا۔",
        "sd": "مان بٽوئو کڻڻ کانسواءِ ڪنوينينس اسٽور هليو ويس."
      },
      {
        "jp": "部屋は午後ずっと静かなままでした。",
        "en": "The room stayed quiet all afternoon.",
        "kind": "exercise",
        "ur": "کمرہ پوری دوپہر خاموش رہا۔",
        "sd": "ڪمرو سڄي منجهند خاموش رهيو."
      },
      {
        "jp": "この建物は前のままです。",
        "en": "This building is still the same as before.",
        "kind": "exercise",
        "ur": "یہ عمارت ابھی بھی پہلے جیسی ہے۔",
        "sd": "هي عمارت اڃا به اڳ جهڙي آهي."
      },
      {
        "jp": "窓を開けたままにしてください。",
        "en": "Please leave the window open.",
        "kind": "homework",
        "ur": "براہِ کرم کھڑکی کھلی رہنے دیجیے۔",
        "sd": "مهرباني ڪري دري کليل رهڻ ڏيو."
      },
      {
        "jp": "彼は晩ご飯を食べないまま、寝ました。",
        "en": "He went to sleep without eating dinner.",
        "kind": "homework",
        "ur": "وہ رات کا کھانا کھائے بغیر سو گیا۔",
        "sd": "هو رات جي ماني کائڻ کانسواءِ سمهي پيو."
      },
      {
        "jp": "私の気持ちは昔のままです。",
        "en": "My feelings are still the same as before.",
        "kind": "homework",
        "ur": "میرے جذبات ابھی بھی پرانے جیسے ہیں۔",
        "sd": "منهنجا جذبا اڃا به اڳ جهڙا آهن."
      }
    ]
  },
  {
    "id": "n4-19",
    "level": "N4",
    "lessonNumber": 69,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～ようにする (-you ni suru)",
    "kana": "〜ようにする",
    "romaji": "~ you ni suru",
    "meaning": "Try to ~ / Make sure to ~",
    "category": "Desire, Intent & Ability",
    "formation": "Verb (Dictionary form) + ようにする\nVerb (ない-form) + ようにする",
    "explanation": "Expresses making a conscious effort or adopting a habit to achieve or avoid something.",
    "examples": [
      {
        "jp": "毎日30分歩くようにしています。",
        "romaji": "",
        "en": "I try to walk for 30 minutes every day."
      },
      {
        "jp": "寝る前にスマホを使わないようにしています。",
        "romaji": "",
        "en": "I try not to use my phone before going to bed."
      },
      {
        "jp": "これからは、もっと早く寝るようにします。",
        "romaji": "",
        "en": "From now on, I'll try to go to bed earlier."
      }
    ],
    "quiz": {
      "prompt": "風邪[かぜ]をひかないように、手[て]を（　　）しています。",
      "promptEn": "I make a habit of washing my hands so I don’t catch a cold.",
      "options": [
        "洗うように",
        "洗うことに",
        "洗えるように",
        "洗ったように"
      ],
      "correctIndex": 0,
      "explanation": "Making an ongoing effort uses 〜ようにしています."
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "出かける前に、天気予報を確認するようにしています。",
        "en": "I try to check the weather forecast before going out.",
        "kind": "exercise",
        "ur": "باہر نکلنے سے پہلے میں موسم کی پیش گوئی چیک کرنے کی کوشش کرتا ہوں۔",
        "sd": "ٻاهر نڪرڻ کان اڳ مان موسم جي اڳڪٿي چڪاس ڪرڻ جي ڪوشش ڪندو آهيان."
      },
      {
        "jp": "毎晩、しっかり睡眠をとるようにしています。",
        "en": "I try to get enough sleep every night.",
        "kind": "exercise",
        "ur": "میں ہر رات پوری نیند لینے کی کوشش کرتا ہوں۔",
        "sd": "مان هر رات پوري ننڊ وٺڻ جي ڪوشش ڪندو آهيان."
      },
      {
        "jp": "同じ間違いを繰り返さないようにしています。",
        "en": "I try not to make the same mistake again.",
        "kind": "exercise",
        "ur": "میں کوشش کرتا ہوں کہ وہی غلطی دوبارہ نہ دہراؤں۔",
        "sd": "مان ڪوشش ڪندو آهيان ته اها ئي غلطي ٻيهر نه دهرايان."
      },
      {
        "jp": "毎朝スケジュールを確認するようにしています。",
        "en": "I try to check my schedule every morning.",
        "kind": "homework",
        "ur": "میں ہر صبح اپنا شیڈول چیک کرنے کی کوشش کرتا ہوں۔",
        "sd": "مان هر صبح پنهنجو شيڊول چڪاس ڪرڻ جي ڪوشش ڪندو آهيان."
      },
      {
        "jp": "大切な約束を忘れないようにしています。",
        "en": "I try not to forget important appointments.",
        "kind": "homework",
        "ur": "میں کوشش کرتا ہوں کہ اہم وعدے نہ بھولوں۔",
        "sd": "مان ڪوشش ڪندو آهيان ته اهم واعدا نه وساريان."
      },
      {
        "jp": "疲れたときは、少し休む（休憩をとる）ようにしています。",
        "en": "I try to take a short break when I get tired.",
        "kind": "homework",
        "ur": "جب تھک جاتا ہوں تو تھوڑا آرام کرنے کی کوشش کرتا ہوں۔",
        "sd": "جڏهن ٿڪجي پوندو آهيان ته ٿورو آرام ڪرڻ جي ڪوشش ڪندو آهيان."
      }
    ]
  },
  {
    "id": "n4-18",
    "level": "N4",
    "lessonNumber": 70,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～ようになる (-you ni naru)",
    "kana": "〜ようになる",
    "romaji": "~ you ni naru",
    "meaning": "Reach the point where ~ / Come to ~ (gradual change)",
    "category": "Verb Forms & Aspect",
    "formation": "Verb (Dictionary form) + ようになる\nVerb (ない-form) + ようになる",
    "explanation": "Describes a gradual shift in ability or habit (e.g., couldn’t speak Japanese before, now can).",
    "examples": [
      {
        "jp": "日本に来てから、自分で料理するようになりました。",
        "romaji": "",
        "en": "I started cooking for myself after coming to Japan."
      },
      {
        "jp": "引っ越してから、車を利用しないようになりました。",
        "romaji": "",
        "en": "After moving, I stopped using a car."
      }
    ],
    "quiz": {
      "prompt": "毎日[まいにち]練習[れんしゅう]したので、漢字[かんじ]が（　　）なりました。",
      "promptEn": "Because I practiced every day, I became able to write kanji.",
      "options": [
        "書けるように",
        "書くように",
        "書けることに",
        "書いたように"
      ],
      "correctIndex": 0,
      "explanation": "Acquiring a new ability uses Potential Verb + ようになる."
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "同僚と日本語でコミュニケーションが取れるようになりました。",
        "en": "I became able to communicate with my coworkers in Japanese.",
        "kind": "exercise",
        "ur": "میں ساتھی کارکنوں کے ساتھ جاپانی میں بات چیت کرنے کے قابل ہو گیا ہوں۔",
        "sd": "مان ساٿي ڪارڪنن سان جاپانيءَ ۾ ڳالهه ٻولهه ڪرڻ جي قابل ٿي ويو آهيان."
      },
      {
        "jp": "同じ間違いを繰り返さないようになりました。",
        "en": "I stopped repeating the same mistake.",
        "kind": "exercise",
        "ur": "اب میں وہی غلطی دوبارہ نہیں دہراتا۔",
        "sd": "هاڻي مان اها ئي غلطي ٻيهر نٿو دهرايان."
      },
      {
        "jp": "将来のことをあまり心配しないようになりました。",
        "en": "I stopped worrying too much about the future.",
        "kind": "exercise",
        "ur": "اب میں مستقبل کے بارے میں زیادہ فکر نہیں کرتا۔",
        "sd": "هاڻي مان مستقبل بابت گهڻي فڪر نٿو ڪريان."
      },
      {
        "jp": "理由をもっとはっきり説明できるようになりました。",
        "en": "I became able to explain the reason more clearly.",
        "kind": "homework",
        "ur": "میں وجہ کو زیادہ واضح طور پر بیان کرنے کے قابل ہو گیا ہوں۔",
        "sd": "مان سبب کي وڌيڪ چٽيءَ طرح بيان ڪرڻ جي قابل ٿي ويو آهيان."
      },
      {
        "jp": "最近、決める前に大切な情報を確認するようになりました。",
        "en": "Recently, I started checking important information before making a decision.",
        "kind": "homework",
        "ur": "حال ہی میں، میں نے فیصلہ کرنے سے پہلے اہم معلومات چیک کرنا شروع کر دیا ہے۔",
        "sd": "تازو، مون فيصلو ڪرڻ کان اڳ اهم معلومات چڪاس ڪرڻ شروع ڪيو آهي."
      },
      {
        "jp": "他の人と自分を比べないようになりました。",
        "en": "I stopped comparing myself with other people.",
        "kind": "homework",
        "ur": "اب میں خود کا دوسروں سے موازنہ نہیں کرتا۔",
        "sd": "هاڻي مان پنهنجو ٻين سان مقابلو نٿو ڪريان."
      }
    ]
  },
  {
    "id": "n4-r72",
    "level": "N4",
    "lessonNumber": 71,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～といい (-to ii)",
    "kana": "〜といい",
    "romaji": "~to ii",
    "meaning": "I hope ~ / It would be nice if ~",
    "category": "Desire, Intent & Ability",
    "formation": "Verb (Dictionary form) + といい (な / ね / よ)\nVerb (ない-form) + といい (な / ね / よ)",
    "explanation": "Literally 'if ~ happens, that's good', used to express a warm hope or wish for yourself or others ('I hope it doesn't rain tomorrow', 'I hope you pass the exam'). Often ends with ですね (for others) or なあ (to yourself).",
    "examples": [
      {
        "jp": "早く条件に合う部屋が見つかるといいな。",
        "romaji": "",
        "en": "I hope I can find a suitable apartment soon."
      },
      {
        "jp": "イベントが中止にならないといいね。",
        "romaji": "",
        "en": "I hope the event isn't cancelled."
      },
      {
        "jp": "到着する前にホテルに連絡するといいよ。",
        "romaji": "",
        "en": "It would be a good idea to contact the hotel before you arrive."
      }
    ],
    "quiz": {
      "prompt": "早[はや]く元気[げんき]に（　　）といいですね。",
      "promptEn": "I hope you get well soon.",
      "options": [
        "なる",
        "なって",
        "なろう",
        "なった"
      ],
      "correctIndex": 0,
      "explanation": "Put the plain non-past verb (なる) before といい(ですね) to express a hope for the future."
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "荷物が明日までに届くといいな。",
        "en": "I hope the package arrives by tomorrow.",
        "kind": "exercise",
        "ur": "کاش پارسل کل تک پہنچ جائے۔",
        "sd": "اميد آهي ته پارسل سڀاڻي تائين پهچي وڃي."
      },
      {
        "jp": "新しい環境に早く慣れるといいですね。",
        "en": "I hope you get used to your new environment soon.",
        "kind": "exercise",
        "ur": "امید ہے آپ جلد نئے ماحول کے عادی ہو جائیں گے۔",
        "sd": "اميد آهي ته اوهان جلد نئين ماحول جا عادي ٿي ويندا."
      },
      {
        "jp": "進路について悩んでいるなら、先生に相談するといいですよ。",
        "en": "If you're worried about your future career, you should consult your teacher.",
        "kind": "exercise",
        "ur": "اگر آپ مستقبل کے کیریئر کے بارے میں پریشان ہیں، تو استاد سے مشورہ کرنا بہتر ہے۔",
        "sd": "جيڪڏهن اوهان مستقبل جي ڪيريئر بابت پريشان آهيو، ته استاد سان صلاح ڪرڻ بهتر آهي."
      },
      {
        "jp": "旅行の前に体調がよくなるといいな。",
        "en": "I hope my condition improves before the trip.",
        "kind": "homework",
        "ur": "کاش سفر سے پہلے میری طبیعت بہتر ہو جائے۔",
        "sd": "اميد آهي ته سفر کان اڳ منهنجي طبيعت بهتر ٿي وڃي."
      },
      {
        "jp": "引っ越そうと思っているなら、決める前にいくつかの地域を比べるといいですよ。",
        "en": "If you are planning to move, you should compare several neighborhoods before deciding.",
        "kind": "homework",
        "ur": "اگر آپ منتقل ہونے کا سوچ رہے ہیں، تو فیصلہ کرنے سے پہلے کئی علاقوں کا موازنہ کرنا بہتر ہے۔",
        "sd": "جيڪڏهن اوهان لڏڻ جو سوچي رهيا آهيو، ته فيصلو ڪرڻ کان اڳ ڪيترن ئي علائقن جي ڀيٽ ڪرڻ بهتر آهي."
      },
      {
        "jp": "問題が早く解決するといいですね。",
        "en": "I hope the problem is solved soon (for you).",
        "kind": "homework",
        "ur": "امید ہے یہ مسئلہ جلد حل ہو جائے گا۔",
        "sd": "اميد آهي ته هي مسئلو جلد حل ٿي ويندو."
      }
    ]
  },
  {
    "id": "n4-21",
    "level": "N4",
    "lessonNumber": 72,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～ように (-you ni - so that)",
    "kana": "〜ように",
    "romaji": "~ you ni",
    "meaning": "So that ~ (non-volitional / potential goal)",
    "category": "Connectors & Sentence Enders",
    "formation": "Verb (Dictionary form) + ように\nVerb (ない-form) + ように",
    "explanation": "Unlike ために (which takes volitional verbs with the same subject), ように takes potential verbs, negative verbs (ない), or verbs with different subjects to express \"so that\".",
    "examples": [
      {
        "jp": "将来、日本の会社で働けるように、ビジネス日本語を勉強しています。",
        "romaji": "",
        "en": "I'm studying business Japanese so that I can work at a Japanese company in the future."
      },
      {
        "jp": "大切な約束を忘れないように、スマホに予定を登録しました。",
        "romaji": "",
        "en": "I added the appointment to my smartphone so that I wouldn't forget."
      },
      {
        "jp": "後ろの席の人にも聞こえるように、もう少し大きな声で説明してください。",
        "romaji": "",
        "en": "Please explain a little louder so that the people sitting in the back can hear you too."
      }
    ],
    "quiz": {
      "prompt": "電車[でんしゃ]に遅[おく]れない（　　）、早[はや]く家[いえ]を出[で]ました。",
      "promptEn": "I left home early so that I wouldn’t be late for the train.",
      "options": [
        "ために",
        "ように",
        "そうに",
        "らしい"
      ],
      "correctIndex": 1,
      "explanation": "Negative goal (遅れない) requires ように, not ために."
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "大切な情報を忘れないように、メモを取っています。",
        "en": "I take notes so that I don't forget important information.",
        "kind": "exercise",
        "ur": "تاکہ اہم معلومات نہ بھولوں، میں نوٹس لکھ رہا ہوں۔",
        "sd": "جيئن اهم معلومات نه وساريان، مان نوٽس لکي رهيو آهيان."
      },
      {
        "jp": "日本語で自分の意見をはっきり説明できるように、毎日練習しています。",
        "en": "I'm practicing every day so that I can explain my opinions clearly in Japanese.",
        "kind": "exercise",
        "ur": "تاکہ جاپانی میں اپنی رائے واضح بیان کر سکوں، میں روز مشق کر رہا ہوں۔",
        "sd": "جيئن جاپانيءَ ۾ پنهنجي راءِ واضح بيان ڪري سگهان، مان روز مشق ڪري رهيو آهيان."
      },
      {
        "jp": "みんなにお知らせが聞こえるように、音量を調整しました。",
        "en": "I adjusted the volume so that everyone could hear the announcement.",
        "kind": "exercise",
        "ur": "تاکہ سب کو اعلان سنائی دے سکے، میں نے آواز کو ایڈجسٹ کیا۔",
        "sd": "جيئن سڀني کي اعلان ٻڌڻ ۾ اچي سگهي، مون آواز درست ڪيو."
      },
      {
        "jp": "途中で道に迷わないように、行き方をメモしました。",
        "en": "I wrote down the directions so that I wouldn't get lost on the way.",
        "kind": "homework",
        "ur": "تاکہ راستے میں بھٹک نہ جاؤں، میں نے راستہ لکھ لیا۔",
        "sd": "جيئن واٽ تي گم نه ٿيان، مون رستو لکي ورتو."
      },
      {
        "jp": "字幕なしで日本語の会話が理解できるように、リスニング力を伸ばそうとしています。",
        "en": "I'm trying to improve my listening skills so that I can understand Japanese conversations without subtitles.",
        "kind": "homework",
        "ur": "تاکہ بغیر سب ٹائٹلز کے جاپانی گفتگو سمجھ سکوں، میں سننے کی مہارت بہتر بنانے کی کوشش کر رہا ہوں۔",
        "sd": "جيئن سب ٽائيٽلز کانسواءِ جاپاني ڳالهه ٻولهه سمجهي سگهان، مان ٻڌڻ جي مهارت وڌائڻ جي ڪوشش ڪري رهيو آهيان."
      },
      {
        "jp": "間違えないように、書類をよく確認してください。",
        "en": "Please check the documents carefully so that you don't make any mistakes.",
        "kind": "homework",
        "ur": "تاکہ غلطی نہ ہو، براہِ کرم دستاویزات کو اچھی طرح چیک کیجیے۔",
        "sd": "جيئن غلطي نه ٿئي، مهرباني ڪري دستاويز چڱيءَ طرح چڪاس ڪريو."
      }
    ]
  },
  {
    "id": "n4-10",
    "level": "N4",
    "lessonNumber": 73,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "～させられる (-saserareru - causative-passive)",
    "kana": "〜させられる",
    "romaji": "~ saserareru",
    "meaning": "Be forced to do ~ (unwillingly)",
    "category": "Voice (Passive & Causative)",
    "formation": "Group 1: u-sound → a-sound + せられる (or される)\nGroup 2: Remove る + させられる\nGroup 3: する → させられる / 来る → こさせられる",
    "explanation": "Combines causative + passive to express being made to do something against one’s will. Group 1 verbs (except す-ending) frequently contract to 〜される (e.g., 書かされる).",
    "examples": [
      {
        "jp": "先生に難しい漢字の意味を調べさせられました。",
        "romaji": "",
        "en": "I was made to look up the meanings of difficult kanji by my teacher."
      },
      {
        "jp": "会議でみんなの前で発表させられました。",
        "romaji": "",
        "en": "I was made to give a presentation in front of everyone at the meeting."
      }
    ],
    "quiz": {
      "prompt": "先輩[せんぱい]にお酒[さけ]をたくさん（　　）。",
      "promptEn": "I was forced by my senior colleague to drink a lot of alcohol.",
      "options": [
        "飲ませました",
        "飲まれました",
        "飲まされました",
        "飲めました"
      ],
      "correctIndex": 2,
      "explanation": "飲む → causative-passive 飲ませられる / 飲まされる → 飲まされました."
    },
    "verbForm": "Causative-Passive form",
    "exercises": [
      {
        "jp": "コーチに公園の周りを走らされました（走らせられました）。",
        "en": "I was made to run around the park by my coach.",
        "kind": "exercise",
        "ur": "کوچ نے مجھ سے زبردستی پارک کے گرد دوڑ لگوائی۔",
        "sd": "ڪوچ مون کان زبردستي پارڪ جي چوڌاري ڊوڙ لڳرائي."
      },
      {
        "jp": "兄に駅まで重い荷物を持たせられました（持たされました）。",
        "en": "I was made to carry his heavy luggage to the station by my older brother.",
        "kind": "exercise",
        "ur": "بڑے بھائی نے مجھ سے اسٹیشن تک بھاری سامان اٹھوایا۔",
        "sd": "وڏي ڀاءُ مون کان اسٽيشن تائين ڳرو سامان کڻايو."
      },
      {
        "jp": "友達に寒い外で30分待たされました（待たせられました）。",
        "en": "I was made to wait outside in the cold for 30 minutes by my friend.",
        "kind": "exercise",
        "ur": "دوست نے مجھ سے سرد موسم میں باہر ۳۰ منٹ تک انتظار کروایا۔",
        "sd": "دوست مون کان سيءَ ۾ ٻاهر ۳۰ منٽ انتظار ڪرايو."
      },
      {
        "jp": "授業中に先生に長い作文を書かせられました（書かされました）。",
        "en": "I was made to write a long essay during class by my teacher.",
        "kind": "homework",
        "ur": "کلاس کے دوران استاد نے مجھ سے ایک لمبا مضمون لکھوایا۔",
        "sd": "ڪلاس دوران استاد مون کان هڪ ڊگهو مضمون لکرايو."
      },
      {
        "jp": "上司に大切な会議に参加させられました。",
        "en": "I was made to participate in an important meeting by my boss.",
        "kind": "homework",
        "ur": "باس نے مجھے ایک اہم میٹنگ میں زبردستی شامل کروایا۔",
        "sd": "باس مون کي هڪ اهم ميٽنگ ۾ زبردستي شامل ڪرايو."
      },
      {
        "jp": "友達に昼ご飯代を払わせられました（払わされました）。",
        "en": "I was made to pay for lunch by my friend.",
        "kind": "homework",
        "ur": "دوست نے مجھ سے دوپہر کے کھانے کے پیسے دلوائے۔",
        "sd": "دوست مون کان منجهند جي مانيءَ جا پئسا ڏياريا."
      }
    ]
  },
  {
    "id": "n4-r75",
    "level": "N4",
    "lessonNumber": 74,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "と Conditional (to conditional)",
    "kana": "〜と",
    "romaji": "~ to",
    "meaning": "Whenever ~ / If ~ (inevitable result)",
    "category": "Conditionals",
    "formation": "Verb (Dictionary form) + と\nVerb (ない-form) + と\nい-Adjective + と\nな-Adjective + だと\nNoun + だと",
    "explanation": "Used for natural laws, machine operations, and directions where B inevitably follows A.",
    "examples": [
      {
        "jp": "このボタンを押すと、画面が明るくなります。",
        "romaji": "",
        "en": "When you press this button, the screen gets brighter."
      },
      {
        "jp": "締め切りまでに書類を提出しないと、申し込めません。",
        "romaji": "",
        "en": "If you don't submit the documents by the deadline, you won't be able to apply."
      },
      {
        "jp": "緊張すると、つい早口になってしまいます。",
        "romaji": "",
        "en": "When I get nervous, I tend to speak too fast."
      },
      {
        "jp": "引き出しを開けると、古い写真が見つかりました。",
        "romaji": "",
        "en": "When I opened the drawer, I found an old photograph."
      },
      {
        "jp": "予定を確認すると、会議の時間が変わっていました。",
        "romaji": "",
        "en": "When I checked the schedule, I realized that the meeting time had changed."
      }
    ],
    "quiz": {
      "prompt": "冬[ふゆ]に（　　）と、日が短[みじか]くなります。",
      "promptEn": "When winter comes, the days become shorter.",
      "options": [
        "なって",
        "なる",
        "なった",
        "なります"
      ],
      "correctIndex": 1,
      "explanation": "Conditional と requires the plain dictionary form (なる)."
    },
    "verbForm": "Dictionary form\nない-form",
    "exercises": [
      {
        "jp": "内容をよく確認しないと、間違えるかもしれません。",
        "en": "If you don't check the details carefully, you might make a mistake.",
        "kind": "exercise",
        "ur": "اگر آپ تفصیلات کو غور سے نہیں دیکھیں گے، تو شاید غلطی ہو جائے۔",
        "sd": "جيڪڏهن اوهان تفصيل ڌيان سان نه ڏسندا، ته شايد غلطي ٿي وڃي."
      },
      {
        "jp": "季節が変わると、よく体調を崩します。",
        "en": "When the seasons change, I often get sick.",
        "kind": "exercise",
        "ur": "جب موسم بدلتا ہے، تو اکثر طبیعت خراب ہو جاتی ہے۔",
        "sd": "جڏهن موسم بدلجي ٿو، ته اڪثر طبيعت خراب ٿي پوندي آهي."
      },
      {
        "jp": "封筒を開けると、中に昔の友人からの手紙が入っていました。",
        "en": "When I opened the envelope, there was a letter from an old friend inside.",
        "kind": "exercise",
        "ur": "جب میں نے لفافہ کھولا، تو اندر ایک پرانے دوست کا خط تھا۔",
        "sd": "جڏهن مون لفافو کوليو، ته اندر هڪ پراڻي دوست جو خط هو."
      },
      {
        "jp": "あの角を右に曲がると、駅が見えます。",
        "en": "If you turn right at that corner, you will see the station.",
        "kind": "homework",
        "ur": "اس کونے سے دائیں مڑیں، تو اسٹیشن نظر آ جاتا ہے۔",
        "sd": "ان ڪنڊ تان ساڄي مڙو، ته اسٽيشن نظر اچي ويندو."
      },
      {
        "jp": "窓を開けると、涼しい風が入ってきました。",
        "en": "When I opened the window, a cool breeze came in.",
        "kind": "homework",
        "ur": "کھڑکی کھولی تو ٹھنڈی ہوا اندر آ گئی۔",
        "sd": "دري کولي ته ٿڌي هوا اندر اچي وئي."
      },
      {
        "jp": "毎日練習しないと、上手になりません。",
        "en": "If you don't practice every day, you won't improve.",
        "kind": "homework",
        "ur": "اگر روز مشق نہ کریں، تو مہارت حاصل نہیں ہو گی۔",
        "sd": "جيڪڏهن روز مشق نه ڪريو، ته مهارت حاصل نه ٿيندي."
      }
    ]
  },
  {
    "id": "n4-11",
    "level": "N4",
    "lessonNumber": 75,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "てあげる / てもらう / てくれる (-te ageru / -te morau / -te kureru)",
    "kana": "〜てあげる・〜てくれる・〜てもらう",
    "romaji": "~te ageru / ~te kureru / ~te morau",
    "meaning": "Do ~ for someone / Do ~ for me / Have someone do ~",
    "category": "Giving & Receiving",
    "formation": "Verb (て-form) + あげる\nVerb (て-form) + もらう\nVerb (て-form) + くれる",
    "explanation": "Expresses favors and actions done for others: 〜てあげる (I do for others), 〜てくれる (someone does for me), 〜てもらう (I receive the favor of someone doing ~).",
    "examples": [
      {
        "jp": "妹が風邪をひいたので、代わりに買い物に行ってあげました。",
        "romaji": "",
        "en": "My younger sister caught a cold, so I went shopping for her."
      },
      {
        "jp": "日本人の友達に説明書を翻訳してもらいました。",
        "romaji": "",
        "en": "I had a Japanese friend translate the instructions for me."
      },
      {
        "jp": "友達が空港まで送ってくれました。",
        "romaji": "",
        "en": "My friend drove me to the airport."
      },
      {
        "jp": "弟のパソコンを直してあげました。",
        "romaji": "",
        "en": "I fixed the computer for my younger brother."
      }
    ],
    "quiz": {
      "prompt": "道[みち]がわからなかったので、親切[しんせつ]な人[ひと]に駅[えき]まで案内[あんない]して（　　）。",
      "promptEn": "Since I didn’t know the way, I had a kind person guide me to the station.",
      "options": [
        "あげました",
        "くれました",
        "もらいました",
        "やりました"
      ],
      "correctIndex": 2,
      "explanation": "親切な人に marks the person from whom the speaker received the favor → もらいました."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "ホテルのスタッフに施設の使い方を説明してもらいました。",
        "en": "I had a hotel staff member explain how to use the facilities.",
        "kind": "exercise",
        "ur": "میں نے ہوٹل کے عملے سے سہولیات استعمال کرنے کا طریقہ سمجھوایا۔",
        "sd": "مون هوٽل جي عملي کان سهولتن جي استعمال جو طريقو سمجهايو."
      },
      {
        "jp": "留守の間、隣の人が植物の世話をしてくれました。",
        "en": "My neighbor took care of my plants while I was away.",
        "kind": "exercise",
        "ur": "میری غیر موجودگی میں پڑوسی نے پودوں کی دیکھ بھال کی۔",
        "sd": "منهنجي غيرموجودگيءَ ۾ پاڙيسري ٻوٽن جي سنڀال ڪئي."
      },
      {
        "jp": "雨が降っていたので、同僚に傘を貸してあげました。",
        "en": "I lent my coworker my umbrella because it was raining.",
        "kind": "exercise",
        "ur": "بارش ہو رہی تھی، اس لیے میں نے ساتھی کارکن کو اپنی چھتری ادھار دی۔",
        "sd": "برسات پئي پئي، تنهنڪري مون ساٿي ڪارڪن کي پنهنجي ڇٽي ڏني."
      },
      {
        "jp": "友達に契約の内容を確認してもらいました。",
        "en": "I had my friend check the details of the contract.",
        "kind": "exercise",
        "ur": "میں نے دوست سے معاہدے کی تفصیلات چیک کروائیں۔",
        "sd": "مون دوست کان معاهدي جا تفصيل چڪاس ڪرايا."
      },
      {
        "jp": "同僚にレポートの間違いを直してもらいました。",
        "en": "I had my coworker correct the mistakes in my report.",
        "kind": "homework",
        "ur": "میں نے ساتھی کارکن سے اپنی رپورٹ کی غلطیاں درست کروائیں۔",
        "sd": "مون ساٿي ڪارڪن کان پنهنجي رپورٽ جون غلطيون درست ڪرايون."
      },
      {
        "jp": "友達が駅まで迎えに来てくれました。",
        "en": "My friend picked me up at the station.",
        "kind": "homework",
        "ur": "میرا دوست مجھے اسٹیشن تک لینے آیا۔",
        "sd": "منهنجو دوست مون کي اسٽيشن تائين وٺڻ آيو."
      },
      {
        "jp": "友達が駅の近くでアパートを探すのを手伝ってあげました。",
        "en": "I helped my friend look for an apartment near the station.",
        "kind": "homework",
        "ur": "میں نے اسٹیشن کے قریب اپارٹمنٹ ڈھونڈنے میں دوست کی مدد کی۔",
        "sd": "مون اسٽيشن جي ويجهو اپارٽمينٽ ڳولڻ ۾ دوست جي مدد ڪئي."
      }
    ]
  },
  {
    "id": "n4-61",
    "level": "N4",
    "lessonNumber": 76,
    "unit": "Unit 5 · Conditionals, Clauses, Favors & Keigo",
    "pattern": "お（ご）～します (o (go) ~ shimasu)",
    "kana": "お〜します・ご〜します",
    "romaji": "o ~ shimasu / go ~ shimasu",
    "meaning": "Humble action (lowering oneself to show respect)",
    "category": "Honorific & Humble",
    "formation": "お + Verb (ます-stem) + します\nご + Noun + します",
    "explanation": "Humble (Kenjougo) pattern used when the speaker does something for a superior, teacher, or customer.",
    "examples": [
      {
        "jp": "電車の時刻表をお調べします。",
        "romaji": "",
        "en": "I'll check the train schedule for you."
      },
      {
        "jp": "明日、会社まで書類をお届けします。",
        "romaji": "",
        "en": "I'll deliver the documents to your office tomorrow."
      },
      {
        "jp": "準備が終わったら、ご連絡します。",
        "romaji": "",
        "en": "I'll contact you when the preparations are finished."
      }
    ],
    "quiz": {
      "prompt": "駅[えき]まで車[くるま]でお（　　）します。",
      "promptEn": "I will take you to the station by car.",
      "options": [
        "送り",
        "送る",
        "送って",
        "送られ"
      ],
      "correctIndex": 0,
      "explanation": "Humble form uses お + Verb stem (送り) + します."
    },
    "verbForm": "ます-stem\nNoun + します (Group 3 verbs)",
    "exercises": [
      {
        "jp": "ご予約の内容をお調べします。",
        "en": "I'll check the details of your reservation.",
        "kind": "exercise",
        "ur": "میں آپ کی بکنگ کی تفصیلات چیک کرتا ہوں۔",
        "sd": "مان اوهان جي بُڪنگ جا تفصيل چڪاس ڪريان ٿو."
      },
      {
        "jp": "入り口までスーツケースをお運びします。",
        "en": "I'll carry your suitcase to the entrance.",
        "kind": "exercise",
        "ur": "میں آپ کا سوٹ کیس دروازے تک پہنچا دیتا ہوں۔",
        "sd": "مان اوهان جو سوٽ ڪيس داخلي دروازي تائين کڻي وڃان ٿو."
      },
      {
        "jp": "ホテルの中をご案内します。",
        "en": "I'll show you around the hotel.",
        "kind": "exercise",
        "ur": "میں آپ کو ہوٹل کے اندر کی سیر کرواتا ہوں۔",
        "sd": "مان اوهان کي هوٽل جو اندريون حصو گھمائي ڏيکاريان ٿو."
      },
      {
        "jp": "新しいアパートの写真をお見せします。",
        "en": "I'll show you the photos of the new apartment.",
        "kind": "exercise",
        "ur": "میں آپ کو نئے اپارٹمنٹ کی تصویریں دکھاتا ہوں۔",
        "sd": "مان اوهان کي نئين اپارٽمينٽ جون تصويرون ڏيکاريان ٿو."
      },
      {
        "jp": "明日、空港までお迎えします。",
        "en": "I'll pick you up at the airport tomorrow.",
        "kind": "homework",
        "ur": "کل میں آپ کو ایئرپورٹ سے لینے آؤں گا۔",
        "sd": "سڀاڻي مان اوهان کي ايئرپورٽ تان وٺڻ ايندس."
      },
      {
        "jp": "この書類の書き方をご説明します。",
        "en": "I'll explain how to fill out this form.",
        "kind": "homework",
        "ur": "میں آپ کو یہ فارم پُر کرنے کا طریقہ بتاتا ہوں۔",
        "sd": "مان اوهان کي هي فارم ڀرڻ جو طريقو ٻڌايان ٿو."
      },
      {
        "jp": "窓側の席をお取り（ご予約）します。",
        "en": "I'll reserve a seat for you near the window.",
        "kind": "homework",
        "ur": "میں آپ کے لیے کھڑکی کے پاس نشست بک کر دیتا ہوں۔",
        "sd": "مان اوهان لاءِ دري وٽ سيٽ بُڪ ڪري ڏيان ٿو."
      }
    ]
  }
];
