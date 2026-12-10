import type { RawGrammarRule } from "../types/grammar";

export const N5_GRAMMAR_RULES: RawGrammarRule[] = [
  {
    "id": "n5-01",
    "level": "N5",
    "lessonNumber": 1,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "X は Y です (X wa Y desu)",
    "kana": "〜は〜です",
    "romaji": "X wa Y desu",
    "meaning": "X is Y (basic polite sentence)",
    "category": "Copula & Existence",
    "formation": "Noun (Topic X) + は + Noun (Y) + です",
    "explanation": "This is the #1 sentence pattern in Japanese for introducing yourself, naming objects, or stating simple facts ('X is Y'). Put what you are talking about before は (always pronounced 'wa', not 'ha'), put what it is after は, and end politely with です — e.g. 私は学生です ('I am a student').",
    "examples": [
      {
        "jp": "私[わたし]は学生[がくせい]です。",
        "romaji": "Watashi wa gakusei desu.",
        "en": "I am a student.",
        "ur": "میں طالب علم ہوں۔",
        "sd": "مان شاگرد آهيان."
      },
      {
        "jp": "田中[たなか]さんは会社員[かいしゃいん]です。",
        "romaji": "Tanaka-san wa kaishain desu.",
        "en": "Mr./Ms. Tanaka is an office worker.",
        "ur": "تاناکا صاحب آفس ورکر ہیں۔",
        "sd": "تاناڪا صاحب آفيس ورڪر آهي."
      },
      {
        "jp": "これは日本語[にほんご]の本[ほん]です。",
        "romaji": "Kore wa nihongo no hon desu.",
        "en": "This is a Japanese book.",
        "ur": "یہ جاپانی زبان کی کتاب ہے۔",
        "sd": "هيءَ جاپاني ٻوليءَ جو ڪتاب آهي."
      },
      {
        "jp": "山田[やまだ]さんは先生[せんせい]です。",
        "romaji": "Yamada-san wa sensei desu.",
        "en": "Mr./Ms. Yamada is a teacher.",
        "ur": "یامادا صاحب استاد ہیں۔",
        "sd": "يامادا صاحب استاد آهي."
      }
    ],
    "quiz": {
      "prompt": "私[わたし]（　　）日本人[にほんじん]です。",
      "promptEn": "I am Japanese.",
      "options": [
        "は",
        "を",
        "に",
        "で"
      ],
      "correctIndex": 0,
      "explanation": "は marks the topic X in X は Y です."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun₁ + は + Noun₂ + です",
    "exercises": [
      {
        "jp": "私は学生です。",
        "en": "I am a student.",
        "ur": "میں طالب علم ہوں۔",
        "sd": "مان شاگرد آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "これは本です。",
        "en": "This is a book.",
        "ur": "یہ کتاب ہے۔",
        "sd": "هي ڪتاب آهي.",
        "kind": "exercise"
      },
      {
        "jp": "田中さんは会社員です。",
        "en": "Mr. Tanaka is an office worker.",
        "ur": "تاناکا صاحب آفس ورکر ہیں۔",
        "sd": "تاناڪا صاحب آفيس ورڪر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "山田さんは先生です。",
        "en": "Mr. Yamada is a teacher.",
        "ur": "یامادا صاحب استاد ہیں۔",
        "sd": "يامادا صاحب استاد آهي.",
        "kind": "homework"
      },
      {
        "jp": "それは私の傘です。",
        "en": "That is my umbrella.",
        "ur": "وہ میری چھتری ہے۔",
        "sd": "اها منهنجي ڇٽي آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-14",
    "level": "N5",
    "lessonNumber": 2,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "X は Y です (Advanced)",
    "kana": "〜ではありません・でした",
    "romaji": "X wa Y dewa arimasen / deshita",
    "meaning": "X is not Y / X was Y / X was not Y",
    "category": "Copula & Existence",
    "formation": "Present Negative: Noun + ではありません (じゃありません)\nPast Affirmative: Noun + でした\nPast Negative: Noun + ではありませんでした",
    "explanation": "Use these endings to turn 'X is Y' into 'is not', 'was', or 'was not'. Swap です for ではありません (or spoken じゃありません) to say 'is not', use でした for 'was', and ではありませんでした for 'was not' — e.g. 昨日は雨でした ('Yesterday was rainy').",
    "examples": [
      {
        "jp": "ここは図書館[としょかん]ではありません。",
        "romaji": "Koko wa toshokan dewa arimasen.",
        "en": "This is not a library.",
        "ur": "یہ لائبریری نہیں ہے۔",
        "sd": "هي لائبريري ناهي."
      },
      {
        "jp": "昨日[きのう]は雨[あめ]でした。",
        "romaji": "Kinou wa ame deshita.",
        "en": "Yesterday was rainy.",
        "ur": "کل بارش تھی۔",
        "sd": "ڪالھ برسات هئي."
      },
      {
        "jp": "日曜日[にちようび]は仕事[しごと]ではありませんでした。",
        "romaji": "Nichiyoubi wa shigoto dewa arimasen deshita.",
        "en": "Sunday was not a workday.",
        "ur": "اتوار کو کام نہیں تھا۔",
        "sd": "آچر تي ڪم نه هو."
      },
      {
        "jp": "私[わたし]は医者[いしゃ]じゃありません。",
        "romaji": "Watashi wa isha ja arimasen.",
        "en": "I am not a doctor.",
        "ur": "میں ڈاکٹر نہیں ہوں۔",
        "sd": "مان ڊاڪٽر ناهيان."
      }
    ],
    "quiz": {
      "prompt": "いいえ、それは私[わたし]のかばん（　　）。",
      "promptEn": "No, that is not my bag.",
      "options": [
        "です",
        "でした",
        "ではありません",
        "ませんか"
      ],
      "correctIndex": 2,
      "explanation": "Present negative of です is ではありません (or じゃありません)."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun + ではありません\nNoun + でした\nNoun + ではありませんでした",
    "exercises": [
      {
        "jp": "ここは図書館ではありません。",
        "en": "This is not a library.",
        "ur": "یہ لائبریری نہیں ہے۔",
        "sd": "هيءَ لائبريري ناهي.",
        "kind": "exercise"
      },
      {
        "jp": "昨日は雨でした。",
        "en": "Yesterday was rainy.",
        "ur": "کل بارش تھی۔",
        "sd": "ڪالھ برسات هئي.",
        "kind": "exercise"
      },
      {
        "jp": "私は先生ではありません。",
        "en": "I am not a teacher.",
        "ur": "میں استاد نہیں ہوں۔",
        "sd": "مان استاد ناهيان.",
        "kind": "exercise"
      },
      {
        "jp": "昨日は休みではありませんでした。",
        "en": "Yesterday was not a holiday.",
        "ur": "کل چھٹی نہیں تھی۔",
        "sd": "ڪالھ موڪل نه هئي.",
        "kind": "homework"
      },
      {
        "jp": "先週のテストは簡単でした。",
        "en": "Last week's test was easy.",
        "ur": "پچھلے ہفتے کا ٹیسٹ آسان تھا۔",
        "sd": "گذريل هفتي جو ٽيسٽ سولو هو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-12",
    "level": "N5",
    "lessonNumber": 3,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "か (ka - question particle)",
    "kana": "か",
    "romaji": "ka",
    "meaning": "Sentence-ending question marker; or (between nouns)",
    "category": "Particles",
    "formation": "Polite Sentence + か (Question)\nNoun A + か + Noun B (A or B)",
    "explanation": "Putting か at the very end of any polite sentence turns it into a yes/no or wh-question — you don't even have to change word order! When placed between two nouns, か means 'or', like お茶かコーヒー ('tea or coffee').",
    "examples": [
      {
        "jp": "お名前[なまえ]は何[なん]ですか。",
        "romaji": "Onamae wa nan desu ka.",
        "en": "What is your name?",
        "ur": "آپ کا نام کیا ہے؟",
        "sd": "توهان جو نالو ڇا آهي؟"
      },
      {
        "jp": "お茶[ちゃ]かコーヒーを飲[の]みますか。",
        "romaji": "Ocha ka koohii o nomimasu ka.",
        "en": "Will you drink tea or coffee?",
        "ur": "کیا آپ چائے پئیں گے یا کافی؟",
        "sd": "ڇا توهان چانهه پيئندؤ يا ڪافي؟"
      },
      {
        "jp": "これはあなたのペンですか。",
        "romaji": "Kore wa anata no pen desu ka.",
        "en": "Is this your pen?",
        "ur": "کیا یہ آپ کا قلم ہے؟",
        "sd": "ڇا هي توهان جو قلم آهي؟"
      },
      {
        "jp": "田中[たなか]さんは今日[きょう]来[き]ますか。",
        "romaji": "Tanaka-san wa kyou kimasu ka.",
        "en": "Is Mr. Tanaka coming today?",
        "ur": "کیا تاناکا صاحب آج آئیں گے؟",
        "sd": "ڇا تاناڪا صاحب اڄ ايندو؟"
      }
    ],
    "quiz": {
      "prompt": "土曜日[どようび]（　　）日曜日[にちようび]に会いましょう。",
      "promptEn": "Let’s meet on Saturday or Sunday.",
      "options": [
        "か",
        "を",
        "が",
        "も"
      ],
      "correctIndex": 0,
      "explanation": "か between two nouns expresses \"or\"."
    },
    "formLabel": "Form of Word",
    "verbForm": "Sentence + か\nNoun₁ + か + Noun₂",
    "exercises": [
      {
        "jp": "お名前は何ですか。",
        "en": "What is your name?",
        "ur": "آپ کا نام کیا ہے؟",
        "sd": "توهان جو نالو ڇا آهي؟",
        "kind": "exercise"
      },
      {
        "jp": "これはあなたの本ですか。",
        "en": "Is this your book?",
        "ur": "کیا یہ آپ کی کتاب ہے؟",
        "sd": "ڇا هي توهان جو ڪتاب آهي؟",
        "kind": "exercise"
      },
      {
        "jp": "お茶かコーヒーを飲みますか。",
        "en": "Will you drink tea or coffee?",
        "ur": "کیا آپ چائے یا کافی پئیں گے؟",
        "sd": "ڇا توهان چانهه يا ڪافي پيئندؤ؟",
        "kind": "exercise"
      },
      {
        "jp": "田中さんは学生ですか。",
        "en": "Is Mr. Tanaka a student?",
        "ur": "کیا تاناکا صاحب طالب علم ہیں؟",
        "sd": "ڇا تاناڪا صاحب شاگرد آهي؟",
        "kind": "homework"
      },
      {
        "jp": "電車かバスで行きます。",
        "en": "I will go by train or bus.",
        "ur": "میں ٹرین یا بس سے جاؤں گا۔",
        "sd": "مان ٽرين يا بس ذريعي ويندس.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-03",
    "level": "N5",
    "lessonNumber": 4,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "を (wo particle)",
    "kana": "を",
    "romaji": "o / wo",
    "meaning": "Marks the direct object of a transitive verb",
    "category": "Particles",
    "formation": "Object Noun + を + Transitive Verb\nSpace Noun + を + Motion Verb",
    "explanation": "Think of を (pronounced simply 'o') as a tag showing WHICH thing receives the action — put it right after the object you eat, drink, read, or watch: 朝ごはんを食べます ('eat breakfast'). With movement verbs like 歩く (walk) or 渡る (cross), it marks the path you pass through.",
    "examples": [
      {
        "jp": "朝[あさ]ごはんを食[た]べます。",
        "romaji": "Asagohan o tabemasu.",
        "en": "I eat breakfast.",
        "ur": "میں ناشتہ کھاتا ہوں۔",
        "sd": "مان ناشتو کائيندو آهيان."
      },
      {
        "jp": "公園[こうえん]を散歩[さんぽ]します。",
        "romaji": "Kouen o sanpo shimasu.",
        "en": "I take a walk through the park.",
        "ur": "میں پارک میں چہل قدمی کرتا ہوں۔",
        "sd": "مان پارڪ ۾ گهمندو آهيان."
      },
      {
        "jp": "毎日[まいにち]、日本語[にほんご]の本[ほん]を読[よ]みます。",
        "romaji": "Mainichi, nihongo no hon o yomimasu.",
        "en": "I read a Japanese book every day.",
        "ur": "میں روزانہ جاپانی کتاب پڑھتا ہوں۔",
        "sd": "مان روزانو جاپاني ڪتاب پڙهان ٿو."
      },
      {
        "jp": "夜[よる]に映画[えいが]を見[み]ました。",
        "romaji": "Yoru ni eiga o mimashita.",
        "en": "I watched a movie at night.",
        "ur": "رات کو میں نے فلم دیکھی۔",
        "sd": "رات جو مون فلم ڏٺي."
      }
    ],
    "quiz": {
      "prompt": "毎日[まいにち]コーヒー（　　）飲[の]みます。",
      "promptEn": "I drink coffee every day.",
      "options": [
        "が",
        "に",
        "を",
        "で"
      ],
      "correctIndex": 2,
      "explanation": "コーヒー is the direct object of the verb 飲みます (to drink), so use を."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun + を",
    "exercises": [
      {
        "jp": "朝ごはんを食べます。",
        "en": "I eat breakfast.",
        "ur": "میں ناشتہ کھاتا ہوں۔",
        "sd": "مان ناشتو کائيندو آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "毎日コーヒーを飲みます。",
        "en": "I drink coffee every day.",
        "ur": "میں روزانہ کافی پیتا ہوں۔",
        "sd": "مان روزانو ڪافي پيئندو آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "公園を散歩します。",
        "en": "I take a walk in the park.",
        "ur": "میں پارک میں چہل قدمی کرتا ہوں۔",
        "sd": "مان پارڪ ۾ گهمندو آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "日本語の本を読みます。",
        "en": "I read a Japanese book.",
        "ur": "میں جاپانی کتاب پڑھتا ہوں۔",
        "sd": "مان جاپاني ڪتاب پڙهان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "昨日、映画を見ました。",
        "en": "I watched a movie yesterday.",
        "ur": "کل میں نے فلم دیکھی۔",
        "sd": "ڪالھ مون فلم ڏٺي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r05",
    "level": "N5",
    "lessonNumber": 5,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "を (wo particle with verbs)",
    "kana": "〜を + 動詞",
    "romaji": "wo + verbs",
    "meaning": "Direct objects & places passed/left with を",
    "category": "Particles",
    "formation": "Object + を + Action Verb\nPlace + を + 出ます・降ります・歩きます・渡ります",
    "explanation": "Besides everyday objects (写真をとる 'take a photo'), を has a special job with movement verbs: it marks a place you leave (家を出る 'leave home'), get off from (電車を降りる 'get off the train'), walk along, or cross (橋を渡る 'cross the bridge').",
    "examples": [
      {
        "jp": "毎朝[まいあさ]公園[こうえん]を散歩[さんぽ]します。",
        "romaji": "Maiasa kouen o sanpo shimasu.",
        "en": "I take a walk through the park every morning.",
        "ur": "میں ہر صبح پارک میں چہل قدمی کرتا ہوں۔",
        "sd": "مان هر صبح پارڪ ۾ گهمندو آهيان."
      },
      {
        "jp": "七時[しちじ]に家[いえ]を出[で]ます。",
        "romaji": "Shichiji ni ie o demasu.",
        "en": "I leave home at 7 o'clock.",
        "ur": "میں سات بجے گھر سے نکلتا ہوں۔",
        "sd": "مان ستين بجي گهر کان نڪرندو آهيان."
      },
      {
        "jp": "この橋[はし]を渡[わた]ってください。",
        "romaji": "Kono hashi o watatte kudasai.",
        "en": "Please cross this bridge.",
        "ur": "براہِ کرم یہ پل پار کریں۔",
        "sd": "مهرباني ڪري هي پل پار ڪريو."
      },
      {
        "jp": "大学[だいがく]を卒業[そつぎょう]しました。",
        "romaji": "Daigaku o sotsugyou shimashita.",
        "en": "I graduated from university.",
        "ur": "میں نے یونیورسٹی سے گریجویشن کیا۔",
        "sd": "مون يونيورسٽي مان گريجوئيشن ڪئي."
      }
    ],
    "quiz": {
      "prompt": "この橋[はし]（　　）渡[わた]ってください。",
      "promptEn": "Please cross this bridge.",
      "options": [
        "に",
        "を",
        "で",
        "へ"
      ],
      "correctIndex": 1,
      "explanation": "Movement verbs like 渡る (cross), 歩く (walk along), 出る (exit) take を for the place traversed or exited."
    },
    "formLabel": "Form of Word",
    "verbForm": "Object Noun + を\nPath・Exit Noun + を",
    "exercises": [
      {
        "jp": "七時に家を出ます。",
        "en": "I leave home at 7 o'clock.",
        "ur": "میں 7 بجے گھر سے نکلتا ہوں۔",
        "sd": "مان 7 وڳي گهر کان نڪران ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "この橋を渡ってください。",
        "en": "Please cross this bridge.",
        "ur": "براہِ کرم یہ پل پار کریں۔",
        "sd": "مهرباني ڪري هي پل پار ڪريو.",
        "kind": "exercise"
      },
      {
        "jp": "毎朝公園を散歩します。",
        "en": "I walk in the park every morning.",
        "ur": "میں ہر صبح پارک میں چہل قدمی کرتا ہوں۔",
        "sd": "مان هر صبح پارڪ ۾ گهمان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "東京駅で電車を降ります。",
        "en": "I get off the train at Tokyo Station.",
        "ur": "میں ٹوکیو اسٹیشن پر ٹرین سے اترتا ہوں۔",
        "sd": "مان ٽوڪيو اسٽيشن تي ٽرين مان لهان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "私は去年大学を卒業しました。",
        "en": "I graduated from university last year.",
        "ur": "میں نے پچھلے سال یونیورسٹی مکمل کی۔",
        "sd": "مون گذريل سال يونيورسٽي مڪمل ڪئي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-21",
    "level": "N5",
    "lessonNumber": 6,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "～ました / ～ません / ～ませんでした (Past & negative verb forms)",
    "kana": "〜ます・ません・ました・ませんでした",
    "romaji": "~mashita / ~masen / ~masen deshita",
    "meaning": "Polite present, past & negative verb endings",
    "category": "Verb Forms & Aspect",
    "formation": "Present Affirmative: Verb Stem + ます\nPresent Negative: Verb Stem + ません\nPast Affirmative: Verb Stem + ました\nPast Negative: Verb Stem + ませんでした",
    "explanation": "These 4 polite endings handle every verb tense at N5: add 〜ます to the stem for 'do / will do', 〜ません for 'don't / won't', 〜ました for 'did', and 〜ませんでした for 'didn't'. Notice that present habits and the future share 〜ます — time words like 昨日 or 明日 show when!",
    "examples": [
      {
        "jp": "昨日[きのう]テレビを見[み]ませんでした。",
        "romaji": "Kinou terebi o mimasen deshita.",
        "en": "I did not watch TV yesterday.",
        "ur": "میں نے کل ٹی وی نہیں دیکھا۔",
        "sd": "مون ڪالھ ٽي وي نه ڏٺي."
      },
      {
        "jp": "今朝[けさ]コーヒーを飲[の]みました。",
        "romaji": "Kesa koohii o nomimashita.",
        "en": "I drank coffee this morning.",
        "ur": "میں نے آج صبح کافی پی۔",
        "sd": "مون اڄ صبح ڪافي پيتي."
      },
      {
        "jp": "毎日[まいにち]、日本語[にほんご]を勉強[べんきょう]します。",
        "romaji": "Mainichi, nihongo o benkyou shimasu.",
        "en": "I study Japanese every day.",
        "ur": "میں روزانہ جاپانی پڑھتا ہوں۔",
        "sd": "مان روزانو جاپاني پڙهان ٿو."
      },
      {
        "jp": "今日[きょう]はコーヒーを飲[の]みません。",
        "romaji": "Kyou wa koohii o nomimasen.",
        "en": "I won't drink coffee today.",
        "ur": "آج میں کافی نہیں پیوں گا۔",
        "sd": "اڄ مان ڪافي نه پيئندس."
      }
    ],
    "quiz": {
      "prompt": "きのう、宿題[しゅくだい]をし（　　）。",
      "promptEn": "Yesterday, I did not do my homework.",
      "options": [
        "ます",
        "ません",
        "ました",
        "ませんでした"
      ],
      "correctIndex": 3,
      "explanation": "Past negative polite verb ending is 〜ませんでした."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "今朝コーヒーを飲みました。",
        "en": "I drank coffee this morning.",
        "ur": "میں نے آج صبح کافی پی۔",
        "sd": "مون اڄ صبح ڪافي پيتي.",
        "kind": "exercise"
      },
      {
        "jp": "昨日テレビを見ませんでした。",
        "en": "I didn't watch TV yesterday.",
        "ur": "کل میں نے ٹی وی نہیں دیکھا۔",
        "sd": "ڪالھ مون ٽي وي نه ڏٺي.",
        "kind": "exercise"
      },
      {
        "jp": "明日学校へ行きます。",
        "en": "I will go to school tomorrow.",
        "ur": "کل میں اسکول جاؤں گا۔",
        "sd": "سڀاڻي مان اسڪول ويندس.",
        "kind": "exercise"
      },
      {
        "jp": "今日は朝ごはんを食べませんでした。",
        "en": "I didn't eat breakfast today.",
        "ur": "آج میں نے ناشتہ نہیں کیا۔",
        "sd": "اڄ مون ناشتو نه ڪيو.",
        "kind": "homework"
      },
      {
        "jp": "私は肉を食べません。",
        "en": "I don't eat meat.",
        "ur": "میں گوشت نہیں کھاتا۔",
        "sd": "مان گوشت ناهيان کائيندو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-04",
    "level": "N5",
    "lessonNumber": 7,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "に (ni particle)",
    "kana": "に",
    "romaji": "ni",
    "meaning": "At (specific time), to (destination), in (existence)",
    "category": "Particles",
    "formation": "Exact Time / Date + に + Verb\nLocation + に + あります・います (Existence)\nDestination + に + 行きます・来ます・着きます\nRecipient + に + あげます・教えます",
    "explanation": "Think of に as a pinpoint target marker. Use it for: 1) Exact clock time or date (七時に 'at 7:00'), 2) Where something exists (部屋にいる 'in the room'), 3) Where you head/arrive (駅に着く 'arrive at the station'), and 4) Who receives something (友達にあげる 'give to a friend').",
    "examples": [
      {
        "jp": "七時[しちじ]に起[お]きます。",
        "romaji": "Shichiji ni okimasu.",
        "en": "I wake up at 7 o’clock.",
        "ur": "میں 7 بجے اٹھتا ہوں۔",
        "sd": "مان 7 وڳي اٿندو آهيان."
      },
      {
        "jp": "机[つくえ]の上[うえ]に本[ほん]があります。",
        "romaji": "Tsukue no ue ni hon ga arimasu.",
        "en": "There is a book on the desk.",
        "ur": "میز پر کتاب رکھی ہے۔",
        "sd": "ميز تي ڪتاب رکيل آهي."
      },
      {
        "jp": "友達[ともだち]にメールを送[おく]りました。",
        "romaji": "Tomodachi ni meeru o okurimashita.",
        "en": "I sent an email to my friend.",
        "ur": "میں نے دوست کو ای میل بھیجی۔",
        "sd": "مون دوست کي اي ميل موڪلي."
      },
      {
        "jp": "六時[ろくじ]に駅[えき]に着[つ]きます。",
        "romaji": "Rokuji ni eki ni tsukimasu.",
        "en": "I arrive at the station at 6 o'clock.",
        "ur": "میں 6 بجے اسٹیشن پہنچوں گا۔",
        "sd": "مان 6 وڳي اسٽيشن پهچندس."
      }
    ],
    "quiz": {
      "prompt": "来月[らいげつ]の十日[とおか]（　　）東京[とうきょう]へ行[い]きます。",
      "promptEn": "I will go to Tokyo on the 10th of next month.",
      "options": [
        "で",
        "を",
        "に",
        "は"
      ],
      "correctIndex": 2,
      "explanation": "Specific calendar dates and clock times require に."
    },
    "formLabel": "Form of Word",
    "verbForm": "Time + に\nPlace + に\nPerson + に",
    "exercises": [
      {
        "jp": "七時に起きます。",
        "en": "I wake up at 7 o'clock.",
        "ur": "میں 7 بجے اٹھتا ہوں۔",
        "sd": "مان 7 وڳي اٿان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "机の上に本があります。",
        "en": "There is a book on the desk.",
        "ur": "میز پر کتاب ہے۔",
        "sd": "ميز تي ڪتاب آهي.",
        "kind": "exercise"
      },
      {
        "jp": "友達にプレゼントをあげました。",
        "en": "I gave a present to my friend.",
        "ur": "میں نے دوست کو تحفہ دیا۔",
        "sd": "مون دوست کي تحفو ڏنو.",
        "kind": "exercise"
      },
      {
        "jp": "駅に六時に着きます。",
        "en": "I arrive at the station at 6 o'clock.",
        "ur": "میں 6 بجے اسٹیشن پہنچتا ہوں۔",
        "sd": "مان 6 وڳي اسٽيشن پهچان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "部屋に猫がいます。",
        "en": "There is a cat in the room.",
        "ur": "کمرے میں بلی ہے۔",
        "sd": "ڪمري ۾ ٻلي آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r08",
    "level": "N5",
    "lessonNumber": 8,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "に vs を",
    "kana": "に と を の違[ちが]い",
    "romaji": "ni vs wo",
    "meaning": "Target/destination (に) vs direct object/path (を)",
    "category": "Particles",
    "formation": "に: 乗る (get on)・着く (arrive)・入る (enter)・会う (meet)\nを: 降りる (get off)・出る (leave)・食べる (eat)・見る (watch)",
    "explanation": "Learners often mix up に and を with travel verbs. Easy trick: boarding or entering moves TOWARD a spot, so use に (電車に乗る 'get on the train', 部屋に入る 'enter the room'). Getting off, exiting, or passing through uses を (電車を降りる 'get off the train', 家を出る 'leave home').",
    "examples": [
      {
        "jp": "駅[えき]で電車[でんしゃ]に乗[の]ります。",
        "romaji": "Eki de densha ni norimasu.",
        "en": "I get on the train at the station.",
        "ur": "میں اسٹیشن پر ٹرین میں سوار ہوتا ہوں۔",
        "sd": "مان اسٽيشن تي ٽرين ۾ چڙهان ٿو."
      },
      {
        "jp": "次[つぎ]の駅[えき]で電車[でんしゃ]を降[お]ります。",
        "romaji": "Tsugi no eki de densha o orimasu.",
        "en": "I get off the train at the next station.",
        "ur": "میں اگلے اسٹیشن پر ٹرین سے اترتا ہوں۔",
        "sd": "مان ايندڙ اسٽيشن تي ٽرين مان لهندس."
      },
      {
        "jp": "朝[あさ]、友達[ともだち]に会[あ]いました。",
        "romaji": "Asa, tomodachi ni aimashita.",
        "en": "I met my friend in the morning.",
        "ur": "صبح میں اپنے دوست سے ملا۔",
        "sd": "صبح مان پنهنجي دوست سان مليس."
      },
      {
        "jp": "部屋[へや]に入[はい]ってください。",
        "romaji": "Heya ni haitte kudasai.",
        "en": "Please enter the room.",
        "ur": "براہِ کرم کمرے میں آئیں۔",
        "sd": "مهرباني ڪري ڪمري ۾ اچو."
      }
    ],
    "quiz": {
      "prompt": "朝[あさ]、バス（　　）乗[の]って学校[がっこう]へ行[い]きます。",
      "promptEn": "In the morning, I get on the bus and go to school.",
      "options": [
        "を",
        "に",
        "で",
        "が"
      ],
      "correctIndex": 1,
      "explanation": "乗る (get on / board) takes に, whereas 降りる (get off) takes を."
    },
    "formLabel": "Form of Word",
    "verbForm": "Target・Board + に\nObject・Exit + を",
    "exercises": [
      {
        "jp": "駅で電車に乗ります。",
        "en": "I get on the train at the station.",
        "ur": "میں اسٹیشن پر ٹرین میں سوار ہوتا ہوں۔",
        "sd": "مان اسٽيشن تي ٽرين ۾ چڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "次の駅で電車を降ります。",
        "en": "I get off the train at the next station.",
        "ur": "میں اگلے اسٹیشن پر ٹرین سے اترتا ہوں۔",
        "sd": "مان ايندڙ اسٽيشن تي ٽرين مان لهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "昨日、友達に会いました。",
        "en": "I met my friend yesterday.",
        "ur": "کل میں اپنے دوست سے ملا۔",
        "sd": "ڪالھ مان پنهنجي دوست سان مليس.",
        "kind": "exercise"
      },
      {
        "jp": "八時に家を出ます。",
        "en": "I leave home at 8 o'clock.",
        "ur": "میں 8 بجے گھر سے نکلتا ہوں۔",
        "sd": "مان 8 وڳي گهر کان نڪران ٿو.",
        "kind": "homework"
      },
      {
        "jp": "バスに乗って会社へ行きます。",
        "en": "I take the bus to go to the company.",
        "ur": "میں بس پر سوار ہو کر کمپنی جاتا ہوں۔",
        "sd": "مان بس تي چڙهي ڪمپني وڃان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-05",
    "level": "N5",
    "lessonNumber": 9,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "で (de particle)",
    "kana": "で（場所[ばしょ]）",
    "romaji": "de (place of action)",
    "meaning": "At / In (where an action happens)",
    "category": "Particles",
    "formation": "Place Noun + で + Action Verb",
    "explanation": "Use で right after a place when you want to say WHERE an active action happens — like studying at the library, eating at a cafe, or buying fruit at the supermarket. Remember the golden rule: 'exist/be there' takes に (部屋にいる), while 'do something there' takes で (部屋で勉強する).",
    "examples": [
      {
        "jp": "図書館[としょかん]で日本語[にほんご]を勉強[べんきょう]します。",
        "romaji": "Toshokan de nihongo wo benkyou shimasu.",
        "en": "I study Japanese at the library.",
        "ur": "میں لائبریری میں جاپانی پڑھتا ہوں۔",
        "sd": "مان لائبريريءَ ۾ جاپاني پڙهان ٿو."
      },
      {
        "jp": "昨日[きのう]、レストランで昼[ひる]ごはんを食[た]べました。",
        "romaji": "Kinou, resutoran de hirugohan wo tabemashita.",
        "en": "Yesterday, I ate lunch at a restaurant.",
        "ur": "کل میں نے ریسٹورنٹ میں دوپہر کا کھانا کھایا۔",
        "sd": "ڪالھ مون ريسٽورنٽ ۾ منجهند جي ماني کاڌي."
      },
      {
        "jp": "スーパーでりんごを買[か]いました。",
        "romaji": "Suupaa de ringo o kaimashita.",
        "en": "I bought apples at the supermarket.",
        "ur": "میں نے سپر مارکیٹ سے سیب خریدے۔",
        "sd": "مون سپرمارڪيٽ مان صوف خريد ڪيا."
      },
      {
        "jp": "部屋[へや]で音楽[おんがく]を聞[き]きます。",
        "romaji": "Heya de ongaku o kikimasu.",
        "en": "I listen to music in my room.",
        "ur": "میں اپنے کمرے میں موسیقی سنتا ہوں۔",
        "sd": "مان پنهنجي ڪمري ۾ موسيقي ٻڌان ٿو."
      }
    ],
    "quiz": {
      "prompt": "部屋[へや]（　　）音楽[おんがく]を聞[き]きます。",
      "promptEn": "I listen to music in my room.",
      "options": [
        "で",
        "に",
        "を",
        "へ"
      ],
      "correctIndex": 0,
      "explanation": "Listening to music is an active event taking place in the room, so use で."
    },
    "formLabel": "Form of Word",
    "verbForm": "Place + で",
    "exercises": [
      {
        "jp": "図書館で日本語を勉強します。",
        "en": "I study Japanese at the library.",
        "ur": "میں لائبریری میں جاپانی پڑھتا ہوں۔",
        "sd": "مان لائبريريءَ ۾ جاپاني پڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "レストランで昼ごはんを食べました。",
        "en": "I ate lunch at a restaurant.",
        "ur": "میں نے ریسٹورنٹ میں دوپہر کا کھانا کھایا۔",
        "sd": "مون ريسٽورنٽ ۾ منجهند جي ماني کاڌي.",
        "kind": "exercise"
      },
      {
        "jp": "スーパーでパンを買いました。",
        "en": "I bought bread at the supermarket.",
        "ur": "میں نے سپر مارکیٹ سے ڈبل روٹی خریدی۔",
        "sd": "مون سپرمارڪيٽ مان ماني خريد ڪئي.",
        "kind": "exercise"
      },
      {
        "jp": "部屋で音楽を聞きます。",
        "en": "I listen to music in my room.",
        "ur": "میں کمرے میں موسیقی سنتا ہوں۔",
        "sd": "مان ڪمري ۾ موسيقي ٻڌان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "公園でテニスをします。",
        "en": "I play tennis at the park.",
        "ur": "میں پارک میں ٹینس کھیلتا ہوں۔",
        "sd": "مان پارڪ ۾ ٽينس کيڏان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r10",
    "level": "N5",
    "lessonNumber": 10,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "で (de particle for means)",
    "kana": "〜で (手段[しゅだん]・道具[どうぐ])",
    "romaji": "de (means / tool / language)",
    "meaning": "By means of (transport, tool, language)",
    "category": "Particles",
    "formation": "Vehicle + で (by bus/train)\nTool・Material + で (with a pen/chopsticks)\nLanguage + で (in Japanese)",
    "explanation": "Besides marking where an action happens, で also means 'by' or 'using' — attach it after any vehicle (バスで行く 'go by bus'), tool (はしで食べる 'eat with chopsticks'), or language (日本語で話す 'speak in Japanese'). Only walking doesn't use で (say 歩いて行きます).",
    "examples": [
      {
        "jp": "毎日[まいにち]バスで会社[かいしゃ]へ行[い]きます。",
        "romaji": "Mainichi basu de kaisha e ikimasu.",
        "en": "I go to the office by bus every day.",
        "ur": "میں روز بس کے ذریعے دفتر جاتا ہوں۔",
        "sd": "مان روز بس ذريعي آفيس ويندو آهيان."
      },
      {
        "jp": "日本語[にほんご]でレポートを書[か]きました。",
        "romaji": "Nihongo de repooto o kakimashita.",
        "en": "I wrote the report in Japanese.",
        "ur": "میں نے جاپانی زبان میں رپورٹ لکھی۔",
        "sd": "مون جاپاني زبان ۾ رپورٽ لکي."
      },
      {
        "jp": "はしでごはんを食べ[た]ます。",
        "romaji": "Hashi de gohan o tabemasu.",
        "en": "I eat rice with chopsticks.",
        "ur": "میں چوپ اسٹکس سے چاول کھاتا ہوں۔",
        "sd": "مان چوپ اسٽڪس سان چانور کائيندو آهيان."
      },
      {
        "jp": "ペンで名前[なまえ]を書[か]いてください。",
        "romaji": "Pen de namae o kaite kudasai.",
        "en": "Please write your name with a pen.",
        "ur": "براہِ کرم قلم سے اپنا نام لکھیں۔",
        "sd": "مهرباني ڪري قلم سان پنهنجو نالو لکو."
      }
    ],
    "quiz": {
      "prompt": "はし（　　）ごはんを食[た]べます。",
      "promptEn": "I eat rice with chopsticks.",
      "options": [
        "に",
        "を",
        "で",
        "へ"
      ],
      "correctIndex": 2,
      "explanation": "で marks the tool or instrument used (はしで = with chopsticks)."
    },
    "formLabel": "Form of Word",
    "verbForm": "Transport・Tool・Language + で",
    "exercises": [
      {
        "jp": "毎日バスで会社へ行きます。",
        "en": "I go to the office by bus every day.",
        "ur": "میں روزانہ بس سے دفتر جاتا ہوں۔",
        "sd": "مان روزانو بس ذريعي آفيس وڃان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "日本語でレポートを書きました。",
        "en": "I wrote the report in Japanese.",
        "ur": "میں نے جاپانی میں رپورٹ لکھی۔",
        "sd": "مون جاپانيءَ ۾ رپورٽ لکي.",
        "kind": "exercise"
      },
      {
        "jp": "はしでごはんを食べます。",
        "en": "I eat meals with chopsticks.",
        "ur": "میں چوپ اسٹکس سے کھانا کھاتا ہوں۔",
        "sd": "مان چوپ اسٽڪس سان ماني کائيندو آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "電車で学校へ行きます。",
        "en": "I go to school by train.",
        "ur": "میں ٹرین سے اسکول جاتا ہوں۔",
        "sd": "مان ٽرين ذريعي اسڪول وڃان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "ペンで名前を書きます。",
        "en": "I write my name with a pen.",
        "ur": "میں قلم سے اپنا نام لکھتا ہوں۔",
        "sd": "مان قلم سان پنهنجو نالو لکان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-68",
    "level": "N5",
    "lessonNumber": 11,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "で (de particle review)",
    "kana": "〜で (総まとめ)",
    "romaji": "de (complete review)",
    "meaning": "Review of で: place, means, group, price & time limit",
    "category": "Particles",
    "formation": "Place + で (location of action)\nTool・Vehicle + で (means)\nNumber of people + で (in a group)\nPrice・Time + で (total cost or limit)",
    "explanation": "Everything で does at N5 fits one clear idea: setting the stage, tool, or boundary of an action. Use it for action places (駅で), transport/tools (電車で), group size (一人で 'alone', 三人で 'as three'), total price (全部で千円 '1,000 yen in total'), and time needed (1時間で 'in 1 hour').",
    "examples": [
      {
        "jp": "友達[ともだち]と二人[ふたり]で映画[えいが]を見[み]ました。",
        "romaji": "Tomodachi to futari de eiga o mimashita.",
        "en": "I watched a movie together as two with my friend.",
        "ur": "میں نے دوست کے ساتھ مل کر دو لوگوں میں فلم دیکھی۔",
        "sd": "مون دوست سان گڏ ٻن ڄڻن گڏجي فلم ڏٺي."
      },
      {
        "jp": "一時間[いちじかん]で家[いえ]に帰[かえ]れます。",
        "romaji": "Ichijikan de ie ni kaeremasu.",
        "en": "I can get home in one hour.",
        "ur": "میں ایک گھنٹے میں گھر واپس پہنچ سکتا ہوں۔",
        "sd": "مان هڪ ڪلاڪ ۾ گهر پهچي سگهان ٿو."
      },
      {
        "jp": "りんごは三[みっ]つで五百円[ごひゃくえん]です。",
        "romaji": "Ringo wa mittsu de gohyakuen desu.",
        "en": "Apples are 500 yen for three.",
        "ur": "تین سیب 500 ین کے ہیں۔",
        "sd": "ٽي صوف 500 ين جا آهن."
      },
      {
        "jp": "いつも一人[ひとり]で朝[あさ]ごはんを食べ[た]ます。",
        "romaji": "Itsumo hitori de asagohan o tabemasu.",
        "en": "I always eat breakfast alone.",
        "ur": "میں ہمیشہ اکیلے ناشتہ کرتا ہوں۔",
        "sd": "مان هميشه اڪيلو ناشتو ڪندو آهيان."
      }
    ],
    "quiz": {
      "prompt": "このりんごは三[みっ]つ（　　）五百円[ごひゃくえん]です。",
      "promptEn": "These apples are 500 yen for three.",
      "options": [
        "に",
        "で",
        "を",
        "へ"
      ],
      "correctIndex": 1,
      "explanation": "で marks a grouped quantity or total scope (三つで = for three)."
    },
    "formLabel": "Form of Word",
    "verbForm": "Place・Means・Group・Limit + で",
    "exercises": [
      {
        "jp": "友達と二人で映画を見ました。",
        "en": "I watched a movie together with my friend (two of us).",
        "ur": "میں نے دوست کے ساتھ مل کر دو لوگوں میں فلم دیکھی۔",
        "sd": "مون دوست سان گڏ ٻن ڄڻن فلم ڏٺي.",
        "kind": "exercise"
      },
      {
        "jp": "一時間で家に帰れます。",
        "en": "I can return home in one hour.",
        "ur": "میں ایک گھنٹے میں گھر واپس پہنچ سکتا ہوں۔",
        "sd": "مان هڪ ڪلاڪ ۾ گهر موٽي سگهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "一人で東京へ行きました。",
        "en": "I went to Tokyo alone.",
        "ur": "میں اکیلا ٹوکیو گیا۔",
        "sd": "مان اڪيلو ٽوڪيو ويس.",
        "kind": "exercise"
      },
      {
        "jp": "全部で千円です。",
        "en": "It is 1,000 yen in total.",
        "ur": "کل ملا کر 1000 ین ہیں۔",
        "sd": "سڀ ملائي 1000 ين آهن.",
        "kind": "homework"
      },
      {
        "jp": "みんなで日本語を勉強します。",
        "en": "Everyone studies Japanese together.",
        "ur": "سب مل کر جاپانی پڑھتے ہیں۔",
        "sd": "سڀ گڏجي جاپاني پڙهن ٿا.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-51",
    "level": "N5",
    "lessonNumber": 12,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "副詞 (fukushi / adverbs)",
    "kana": "副詞[ふくし]（頻度[ひんど]・程度[ていど]）",
    "romaji": "fukushi (adverbs part 1)",
    "meaning": "Frequency & degree adverbs (いつも, よく, とても, 少し)",
    "category": "Adjectives & Modifiers",
    "formation": "いつも (always)・よく (often)\nときどき (sometimes)\nとても (very)・少し (a little) + Verb・Adjective",
    "explanation": "These everyday adverbs tell HOW OFTEN you do something or HOW MUCH of a quality there is in positive sentences: いつも ('always'), よく ('often / well'), ときどき ('sometimes'), とても ('very'), and 少し ('a little'). Just drop them right before the verb or adjective — no particle needed!",
    "examples": [
      {
        "jp": "私[わたし]はいつも七時[しちじ]に起[お]きます。",
        "romaji": "Watashi wa itsumo shichiji ni okimasu.",
        "en": "I always wake up at 7 o'clock.",
        "ur": "میں ہمیشہ سات بجے اٹھتا ہوں۔",
        "sd": "مان هميشه ستين بجي اٿندو آهيان."
      },
      {
        "jp": "日本語[にほんご]が少し[すこし]わかります。",
        "romaji": "Nihongo ga sukoshi wakarimasu.",
        "en": "I understand a little Japanese.",
        "ur": "میں تھوڑی جاپانی سمجھتا ہوں۔",
        "sd": "مان ٿوري جاپاني سمجهان ٿو."
      },
      {
        "jp": "ときどき友達[ともだち]とカフェへ行[い]きます。",
        "romaji": "Tokidoki tomodachi to kafe e ikimasu.",
        "en": "Sometimes I go to a cafe with friends.",
        "ur": "کبھی کبھی میں دوستوں کے ساتھ کیفے جاتا ہوں۔",
        "sd": "ڪڏهن ڪڏهن مان دوستن سان ڪيفي وڃان ٿو."
      },
      {
        "jp": "この料理[りょうり]はとてもおいしいです。",
        "romaji": "Kono ryouri wa totemo oishii desu.",
        "en": "This dish is very delicious.",
        "ur": "یہ کھانا بہت مزیدار ہے۔",
        "sd": "هي کاڌو تمام لذيذ آهي."
      }
    ],
    "quiz": {
      "prompt": "この料理[りょうり]は（　　）おいしいです。",
      "promptEn": "This dish is very delicious.",
      "options": [
        "あまり",
        "ぜんぜん",
        "とても",
        "まだ"
      ],
      "correctIndex": 2,
      "explanation": "とても ('very') pairs with affirmative adjectives; あまり and ぜんぜん require negative verbs/adjectives."
    },
    "formLabel": "Form of Word",
    "verbForm": "Adverb (no particle)",
    "exercises": [
      {
        "jp": "私はいつも七時に起きます。",
        "en": "I always wake up at 7 o'clock.",
        "ur": "میں ہمیشہ 7 بجے اٹھتا ہوں۔",
        "sd": "مان هميشه 7 وڳي اٿان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "日本語が少しわかります。",
        "en": "I understand a little Japanese.",
        "ur": "مجھے تھوڑی جاپانی سمجھ آتی ہے۔",
        "sd": "مون کي ٿوري جاپاني سمجهه ۾ اچي ٿي.",
        "kind": "exercise"
      },
      {
        "jp": "この本はとてもおもしろいです。",
        "en": "This book is very interesting.",
        "ur": "یہ کتاب بہت دلچسپ ہے۔",
        "sd": "هي ڪتاب تمام دلچسپ آهي.",
        "kind": "exercise"
      },
      {
        "jp": "ときどき図書館で勉強します。",
        "en": "Sometimes I study at the library.",
        "ur": "کبھی کبھی میں لائبریری میں پڑھتا ہوں۔",
        "sd": "ڪڏهن ڪڏهن مان لائبريريءَ ۾ پڙهان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "日曜日はよく音楽を聞きます。",
        "en": "On Sundays, I often listen to music.",
        "ur": "اتوار کو میں اکثر موسیقی سنتا ہوں۔",
        "sd": "آچر تي مان اڪثر موسيقي ٻڌندو آهيان.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-52",
    "level": "N5",
    "lessonNumber": 13,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "副詞 (fukushi / adverbs Part 2)",
    "kana": "副詞[ふくし]パート2（否定[ひてい]と使[つか]う）",
    "romaji": "fukushi (adverbs part 2)",
    "meaning": "Negative adverbs (あまり〜ない, ぜんぜん〜ない)",
    "category": "Adjectives & Modifiers",
    "formation": "あまり + Negative Verb / 〜くない / 〜ではない (not much)\nぜんぜん + Negative Verb / 〜くない / 〜ではない (not at all)",
    "explanation": "Both あまり and ぜんぜん are 'negative-only' adverbs — whenever you use them in N5, the verb or adjective at the end MUST be negative! あまり〜ない means 'not much / not very' (あまり食べません 'don't eat much'), while ぜんぜん〜ない means 'not at all' (ぜんぜんわかりません 'don't understand at all').",
    "examples": [
      {
        "jp": "最近[さいきん]、テレビをあまり見[み]ません。",
        "romaji": "Saikin, terebi o amari mimasen.",
        "en": "Lately, I don't watch TV very much.",
        "ur": "آج کل میں زیادہ ٹی وی نہیں دیکھتا۔",
        "sd": "اڄڪله مان گهڻو ٽي وي ناهيان ڏسندو."
      },
      {
        "jp": "辛[から]い料理[りょうり]はぜんぜん食[た]べません。",
        "romaji": "Karai ryouri wa zenzen tabemasen.",
        "en": "I don't eat spicy food at all.",
        "ur": "میں مصالحے دار کھانا بالکل نہیں کھاتا۔",
        "sd": "مان مصالحيدار کاڌو بلڪل ناهيان کائيندو."
      },
      {
        "jp": "昨日[きのう]はあまり寒[さむ]くなかったです。",
        "romaji": "Kinou wa amari samukunakatta desu.",
        "en": "Yesterday was not very cold.",
        "ur": "کل زیادہ سردی نہیں تھی۔",
        "sd": "ڪالھ گهڻي سردي نه هئي."
      },
      {
        "jp": "漢字[かんじ]がぜんぜんわかりません。",
        "romaji": "Kanji ga zenzen wakarimasen.",
        "en": "I don't understand kanji at all.",
        "ur": "مجھے کانجی بالکل سمجھ نہیں آتی۔",
        "sd": "مون کي ڪانجي بلڪل سمجهه ۾ نٿي اچي."
      }
    ],
    "quiz": {
      "prompt": "このテストはぜんぜん（　　）。",
      "promptEn": "This test wasn't difficult at all.",
      "options": [
        "難[むずか]しいです",
        "難[むずか]しかったです",
        "難[むずか]しくなかったです",
        "あまり難[むずか]しい"
      ],
      "correctIndex": 2,
      "explanation": "ぜんぜん must pair with a negative predicate (難しくなかったです)."
    },
    "formLabel": "Form of Word",
    "verbForm": "あまり + Negative\nぜんぜん + Negative",
    "exercises": [
      {
        "jp": "テレビをあまり見ません。",
        "en": "I don't watch TV very much.",
        "ur": "میں ٹی وی زیادہ نہیں دیکھتا۔",
        "sd": "مان ٽي وي گهڻو نه ڏسان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "辛い料理はぜんぜん食べません。",
        "en": "I don't eat spicy food at all.",
        "ur": "میں تیکھا کھانا بالکل نہیں کھاتا۔",
        "sd": "مان تيز مصالحي وارو کاڌو بلڪل ناهيان کائيندو.",
        "kind": "exercise"
      },
      {
        "jp": "今日はあまり暑くないです。",
        "en": "Today is not very hot.",
        "ur": "آج زیادہ گرمی نہیں ہے۔",
        "sd": "اڄ گهڻي گرمي ناهي.",
        "kind": "exercise"
      },
      {
        "jp": "英語がぜんぜんわかりません。",
        "en": "I don't understand English at all.",
        "ur": "مجھے انگریزی بالکل نہیں آتی۔",
        "sd": "مون کي انگريزي بلڪل نٿي اچي.",
        "kind": "homework"
      },
      {
        "jp": "先週はあまり忙しくなかったです。",
        "en": "Last week was not very busy.",
        "ur": "پچھلا ہفتہ زیادہ مصروف نہیں تھا۔",
        "sd": "گذريل هفتو گهڻو مصروف نه هو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-80",
    "level": "N5",
    "lessonNumber": 14,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "副詞 (fukushi / adverbs Part 3)",
    "kana": "副詞[ふくし]パート3（時間[じかん]・量[りょう]・様子[ようす]）",
    "romaji": "fukushi (adverbs part 3)",
    "meaning": "Quantity, time & manner adverbs (もう, まだ, たくさん, ゆっくり)",
    "category": "Adjectives & Modifiers",
    "formation": "もう (already)・まだ (still)\nたくさん (a lot)・いっしょに (together)\nすぐ (right away)・ゆっくり (slowly)",
    "explanation": "These six everyday words add natural detail to your sentences: もう ('already'), まだ ('still / not yet'), たくさん ('a lot / many'), いっしょに ('together'), すぐ ('right away'), and ゆっくり ('slowly / take it easy'). Place them cleanly before the verb phrase.",
    "examples": [
      {
        "jp": "日曜[にちよう]日にゆっくり休[やす]みました。",
        "romaji": "Nichiyoubi ni yukkuri yasumimashita.",
        "en": "I rested leisurely on Sunday.",
        "ur": "میں نے اتوار کو آرام سے چھٹی منائی۔",
        "sd": "مون آچر تي آرام سان آرام ڪيو."
      },
      {
        "jp": "テーブルの上[うえ]に本[ほん]がたくさんあります。",
        "romaji": "Teeburu no ue ni hon ga takusan arimasu.",
        "en": "There are many books on the table.",
        "ur": "میز کے اوپر بہت ساری کتابیں ہیں۔",
        "sd": "ميز جي مٿان گهڻا ڪتاب آهن."
      },
      {
        "jp": "もう昼[ひる]ごはんを食べ[た]ましたか。",
        "romaji": "Mou hirugohan o tabemashita ka.",
        "en": "Have you already eaten lunch?",
        "ur": "کیا آپ دوپہر کا کھانا کھا چکے ہیں؟",
        "sd": "ڇا توهان منجهند جي ماني کائي چڪا آهيو؟"
      },
      {
        "jp": "友達[ともだち]といっしょに家[いえ]へ帰[かえ]ります。",
        "romaji": "Tomodachi to issho ni ie e kaerimasu.",
        "en": "I go home together with my friend.",
        "ur": "میں دوست کے ساتھ مل کر گھر جاتا ہوں۔",
        "sd": "مان دوست سان گڏجي گهر موٽان ٿو."
      }
    ],
    "quiz": {
      "prompt": "もうすぐ始[はじ]まりますから、（　　）来[き]てください。",
      "promptEn": "It's starting soon, so please come right away.",
      "options": [
        "ぜんぜん",
        "すぐ",
        "まだ",
        "あまり"
      ],
      "correctIndex": 1,
      "explanation": "すぐ means 'right away / immediately'."
    },
    "formLabel": "Form of Word",
    "verbForm": "Adverb (no particle)",
    "exercises": [
      {
        "jp": "日曜日にゆっくり休みました。",
        "en": "I rested leisurely on Sunday.",
        "ur": "اتوار کو میں نے آرام سے وقت گزارا۔",
        "sd": "آچر تي مون آرام سان ويساهه کنيو.",
        "kind": "exercise"
      },
      {
        "jp": "机の上に本がたくさんあります。",
        "en": "There are many books on the desk.",
        "ur": "میز پر بہت ساری کتابیں ہیں۔",
        "sd": "ميز تي گهڻا ڪتاب آهن.",
        "kind": "exercise"
      },
      {
        "jp": "いっしょに映画を見ましょう。",
        "en": "Let's watch a movie together.",
        "ur": "چلیں مل کر فلم دیکھتے ہیں۔",
        "sd": "هلو گڏجي فلم ڏسون.",
        "kind": "exercise"
      },
      {
        "jp": "もう宿題をしました。",
        "en": "I already did my homework.",
        "ur": "میں نے ہوم ورک پہلے ہی کر لیا ہے۔",
        "sd": "مون هوم ورڪ اڳي ئي ڪري ورتو آهي.",
        "kind": "homework"
      },
      {
        "jp": "すぐ帰りますから待ってください。",
        "en": "I will be right back, so please wait.",
        "ur": "میں فوراً واپس آ رہا ہوں، براہِ کرم انتظار کریں۔",
        "sd": "مان فورن موٽان ٿو، مهرباني ڪري انتظار ڪريو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-22",
    "level": "N5",
    "lessonNumber": 15,
    "unit": "Unit 1 · Core Sentences, Particles & Adverbs",
    "pattern": "～ましょう (-mashou)",
    "kana": "〜ましょう",
    "romaji": "~mashou",
    "meaning": "Let's ~ (warm suggestion or agreement)",
    "category": "Requests & Obligations",
    "formation": "Verb (ます-stem) + ましょう",
    "explanation": "Add ましょう to a verb's ます-stem to say 'Let's ~!' when suggesting an activity together, or when happily agreeing to someone's invitation. For example: 食べます → 食べましょう ('Let's eat!'), 休みます → 休みましょう ('Let's rest!').",
    "examples": [
      {
        "jp": "ちょっと休[やす]みましょう。",
        "romaji": "Chotto yasumimashou.",
        "en": "Let's take a short rest.",
        "ur": "چلیں تھوڑا آرام کرتے ہیں۔",
        "sd": "هلو ته ٿورو آرام ڪريون."
      },
      {
        "jp": "いっしょに昼[ひる]ごはんを食[た]べましょう。",
        "romaji": "Issho ni hirugohan o tabemashou.",
        "en": "Let's eat lunch together.",
        "ur": "آئیں ساتھ دوپہر کا کھانا کھاتے ہیں۔",
        "sd": "اچو ته گڏجي منجهند جي ماني کائون."
      },
      {
        "jp": "明日[あした]、図書館[としょかん]で勉強[べんきょう]しましょう。",
        "romaji": "Ashita, toshokan de benkyou shimashou.",
        "en": "Let's study at the library tomorrow.",
        "ur": "چلیں کل لائبریری میں پڑھتے ہیں۔",
        "sd": "هلو سڀاڻي لائبريريءَ ۾ پڙهون."
      },
      {
        "jp": "そろそろ家[いえ]へ帰[かえ]りましょう。",
        "romaji": "Sorosoro ie e kaerimashou.",
        "en": "Let's head home soon.",
        "ur": "چلیں اب گھر چلتے ہیں۔",
        "sd": "هلو هاڻي گهر هلون."
      }
    ],
    "quiz": {
      "prompt": "もう五時[ごじ]ですね。そろそろ帰り（　　）。",
      "promptEn": "It's already 5 o'clock. Let's head home soon.",
      "options": [
        "ますか",
        "ましょう",
        "ません",
        "ました"
      ],
      "correctIndex": 1,
      "explanation": "Verb stem + ましょう expresses 'Let's ~'."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "ちょっと休みましょう。",
        "en": "Let's take a short rest.",
        "ur": "چلیں تھوڑا آرام کرتے ہیں۔",
        "sd": "هلو ٿورو آرام ڪريون.",
        "kind": "exercise"
      },
      {
        "jp": "いっしょに昼ごはんを食べましょう。",
        "en": "Let's eat lunch together.",
        "ur": "چلیں مل کر دوپہر کا کھانا کھاتے ہیں۔",
        "sd": "هلو گڏجي منجهند جي ماني کائون.",
        "kind": "exercise"
      },
      {
        "jp": "ここで写真を撮りましょう。",
        "en": "Let's take a photo here.",
        "ur": "چلیں یہاں تصویر بناتے ہیں۔",
        "sd": "هلو هتي تصوير ڪڍون.",
        "kind": "exercise"
      },
      {
        "jp": "図書館で勉強しましょう。",
        "en": "Let's study at the library.",
        "ur": "چلیں لائبریری میں پڑھائی کرتے ہیں۔",
        "sd": "هلو لائبريريءَ ۾ پڙهون.",
        "kind": "homework"
      },
      {
        "jp": "駅へ行きましょう。",
        "en": "Let's go to the station.",
        "ur": "چلیں اسٹیشن چلتے ہیں۔",
        "sd": "هلو اسٽيشن هلون.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-65",
    "level": "N5",
    "lessonNumber": 16,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "～ましょうか (-mashou ka)",
    "kana": "〜ましょうか",
    "romaji": "~ mashou ka",
    "meaning": "Shall I ~? (offer help) / Shall we ~?",
    "category": "Requests & Obligations",
    "formation": "Verb (ます-stem) + ましょうか",
    "explanation": "Adding か to ましょう turns 'Let's' into a warm, helpful offer: 'Shall I ~ for you?' or 'Shall we ~?'. Use it whenever you notice someone carrying heavy bags (持ちましょうか 'Shall I carry it?') or want to offer help politely.",
    "examples": [
      {
        "jp": "荷物[にもつ]を持[も]ちましょうか。",
        "romaji": "Nimotsu o mochimashou ka.",
        "en": "Shall I carry your luggage?",
        "ur": "کیا میں آپ کا سامان اٹھا دوں؟",
        "sd": "ڇا مان توهان جو سامان کڻي ڏيان؟"
      },
      {
        "jp": "駅[えき]まで迎[むか]えに行[い]きましょうか。",
        "romaji": "Eki made mukae ni ikimashou ka.",
        "en": "Shall I come pick you up at the station?",
        "ur": "کیا میں اسٹیشن پر آپ کو لینے آؤں؟",
        "sd": "ڇا مان اسٽيشن تي توهان کي وٺڻ اچان؟"
      },
      {
        "jp": "暑[あつ]いですね。窓[まど]を開[あ]けましょうか。",
        "romaji": "Atsui desu ne. Mado o akemashou ka.",
        "en": "It's hot, isn't it? Shall I open the window?",
        "ur": "گرمی ہے نا، کیا میں کھڑکی کھول دوں؟",
        "sd": "گرمي آهي نه، ڇا مان دري کوليان؟"
      },
      {
        "jp": "傘[かさ]を貸[か]しましょうか。",
        "romaji": "Kasa o kashimashou ka.",
        "en": "Shall I lend you an umbrella?",
        "ur": "کیا میں آپ کو چھتری ادھار دوں؟",
        "sd": "ڇا مان توهان کي ڇٽي ڏيان؟"
      }
    ],
    "quiz": {
      "prompt": "「寒[さむ]いですね。窓[まど]を（　　）か。」「ええ、お願いします。」",
      "promptEn": "\"It’s cold, isn’t it? Shall I close the window?\" \"Yes, please.\"",
      "options": [
        "閉めましょう",
        "閉めます",
        "閉めて",
        "閉めません"
      ],
      "correctIndex": 0,
      "explanation": "Offering to do something for the listener uses 〜ましょうか."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "荷物を持ちましょうか。",
        "en": "Shall I carry your luggage?",
        "ur": "کیا میں آپ کا سامان اٹھا دوں؟",
        "sd": "ڇا مان توهان جو سامان کڻان؟",
        "kind": "exercise"
      },
      {
        "jp": "窓を開けましょうか。",
        "en": "Shall I open the window?",
        "ur": "کیا میں کھڑکی کھول دوں؟",
        "sd": "ڇا مان دري کوليان؟",
        "kind": "exercise"
      },
      {
        "jp": "駅まで迎えに行きましょうか。",
        "en": "Shall I go pick you up at the station?",
        "ur": "کیا میں اسٹیشن پر آپ کو لینے آؤں؟",
        "sd": "ڇا مان اسٽيشن تائين وٺڻ اچان؟",
        "kind": "exercise"
      },
      {
        "jp": "手伝いましょうか。",
        "en": "Shall I help you?",
        "ur": "کیا میں آپ کی مدد کروں؟",
        "sd": "ڇا مان توهان جي مدد ڪريان؟",
        "kind": "homework"
      },
      {
        "jp": "お茶を入れましょうか。",
        "en": "Shall I make some tea?",
        "ur": "کیا میں چائے بناؤں؟",
        "sd": "ڇا مان چانهه ٺاهيان؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-09",
    "level": "N5",
    "lessonNumber": 17,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "と (to particle)",
    "kana": "と",
    "romaji": "to",
    "meaning": "And (exhaustive list), with (person)",
    "category": "Particles",
    "formation": "Noun A + と + Noun B (A and B — complete list)\nPerson + と + Verb (do together with Person)",
    "explanation": "と does two easy jobs between nouns: 1) Joins a COMPLETE list of items like 'bread and eggs' (パンと卵), and 2) Shows the partner you do something WITH, like 'travel with family' (家族と旅行する). Just remember: never use と to connect two verbs or adjectives!",
    "examples": [
      {
        "jp": "パンと卵[たまご]を買[か]いました。",
        "romaji": "Pan to tamago o kaimashita.",
        "en": "I bought bread and eggs.",
        "ur": "میں نے ڈبل روٹی اور انڈے خریدے۔",
        "sd": "مون ڊبل روٽي ۽ آنا خريد ڪيا."
      },
      {
        "jp": "家族[かぞく]と旅行[りょこう]します。",
        "romaji": "Kazoku to ryokou shimasu.",
        "en": "I travel with my family.",
        "ur": "میں اپنے خاندان کے ساتھ سفر کرتا ہوں۔",
        "sd": "مان پنهنجي خاندان سان گڏ سفر ڪندو آهيان."
      },
      {
        "jp": "日曜日[にちようび]に友達[ともだち]とテニスをしました。",
        "romaji": "Nichiyoubi ni tomodachi to tenisu o shimashita.",
        "en": "I played tennis with my friend on Sunday.",
        "ur": "اتوار کو میں نے دوست کے ساتھ ٹینس کھیلا۔",
        "sd": "آچر تي مون دوست سان ٽينس کيڏي."
      },
      {
        "jp": "りんごとバナナを買[か]いました。",
        "romaji": "Ringo to banana o kaimashita.",
        "en": "I bought apples and bananas.",
        "ur": "میں نے سیب اور کیلے خریدے۔",
        "sd": "مون صوف ۽ ڪيلا خريد ڪيا."
      }
    ],
    "quiz": {
      "prompt": "日曜日[にちようび]に姉[あね]（　　）買[か]い物[もの]に行[い]きました。",
      "promptEn": "On Sunday, I went shopping with my older sister.",
      "options": [
        "と",
        "を",
        "へ",
        "が"
      ],
      "correctIndex": 0,
      "explanation": "と marks the person accompanying the action."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun₁ + と + Noun₂\nPerson + と",
    "exercises": [
      {
        "jp": "パンと卵を買いました。",
        "en": "I bought bread and eggs.",
        "ur": "میں نے ڈبل روٹی اور انڈے خریدے۔",
        "sd": "مون ماني ۽ آنا خريد ڪيا.",
        "kind": "exercise"
      },
      {
        "jp": "家族と旅行します。",
        "en": "I travel with my family.",
        "ur": "میں خاندان کے ساتھ سفر کرتا ہوں۔",
        "sd": "مان خاندان سان سفر ڪريان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "友達とカフェへ行きました。",
        "en": "I went to a cafe with my friend.",
        "ur": "میں دوست کے ساتھ کیفے گیا۔",
        "sd": "مان دوست سان ڪيفي ويس.",
        "kind": "exercise"
      },
      {
        "jp": "りんごとバナナを食べました。",
        "en": "I ate apples and bananas.",
        "ur": "میں نے سیب اور کیلے کھائے۔",
        "sd": "مون صوف ۽ ڪيلا کاڌا.",
        "kind": "homework"
      },
      {
        "jp": "兄と映画を見ました。",
        "en": "I watched a movie with my older brother.",
        "ur": "میں نے بڑے بھائی کے ساتھ فلم دیکھی۔",
        "sd": "مون وڏي ڀاءُ سان فلم ڏٺي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r18",
    "level": "N5",
    "lessonNumber": 18,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "～ませんか (-masenka)",
    "kana": "〜ませんか",
    "romaji": "~masenka",
    "meaning": "Won't you ~? / Would you like to ~? (polite invitation)",
    "category": "Requests & Obligations",
    "formation": "Verb (ます-stem) + ませんか",
    "explanation": "Want to invite someone politely without pressuring them? Replace ます with ませんか! Literally 'Won't you ~?', it gives the listener room to answer 'Yes, let's!' (ええ、〜ましょう) or politely excuse themselves — e.g. いっしょにお茶を飲みませんか ('Won't you have tea with me?').",
    "examples": [
      {
        "jp": "土曜日[どようび]に映画[えいが]を見[み]ませんか。",
        "romaji": "Doyoubi ni eiga o mimasen ka.",
        "en": "Would you like to watch a movie on Saturday?",
        "ur": "کیا آپ ہفتے کو فلم دیکھنا چاہیں گے؟",
        "sd": "ڇا توهان ڇنڇر تي فلم ڏسڻ پسند ڪندؤ؟"
      },
      {
        "jp": "いっしょにお茶[ちゃ]を飲[の]みませんか。",
        "romaji": "Issho ni ocha o nomimasen ka.",
        "en": "Won't you have some tea with me?",
        "ur": "کیا آپ میرے ساتھ چائے پینا پسند کریں گے؟",
        "sd": "ڇا توهان مون سان گڏ چانھ پيئندؤ؟"
      },
      {
        "jp": "明日[あした]、いっしょに昼[ひる]ごはんを食[た]べませんか。",
        "romaji": "Ashita, issho ni hirugohan o tabemasen ka.",
        "en": "Would you like to eat lunch together tomorrow?",
        "ur": "کیا آپ کل ساتھ دوپہر کا کھانا کھائیں گے؟",
        "sd": "ڇا سڀاڻي گڏجي منجهند جي ماني کائيندؤ؟"
      },
      {
        "jp": "今晩[こんばん]、日本[にほん]料理[りょうり]を食べ[た]ませんか。",
        "romaji": "Konban, nihonryouri o tabemasen ka.",
        "en": "Won't you have Japanese food tonight?",
        "ur": "کیا آج رات جاپانی کھانا کھائیں گے؟",
        "sd": "ڇا اڄ رات جاپاني کاڌو کائيندؤ؟"
      }
    ],
    "quiz": {
      "prompt": "明日[あした]、テニスをし（　　）。",
      "promptEn": "Won't you play tennis tomorrow?",
      "options": [
        "ませんか",
        "ましょう",
        "ません",
        "ましたか"
      ],
      "correctIndex": 0,
      "explanation": "Verb stem + ませんか is a polite invitation ('Won't you ~?')."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "土曜日に映画を見ませんか。",
        "en": "Would you like to watch a movie on Saturday?",
        "ur": "کیا آپ ہفتے کو فلم دیکھیں گے؟",
        "sd": "ڇا ڇنڇر تي فلم ڏسندؤ؟",
        "kind": "exercise"
      },
      {
        "jp": "いっしょにお茶を飲みませんか。",
        "en": "Won't you drink tea together?",
        "ur": "کیا آپ ساتھ چائے پئیں گے؟",
        "sd": "ڇا گڏجي چانهه پيئندؤ؟",
        "kind": "exercise"
      },
      {
        "jp": "明日いっしょに昼ごはんを食べませんか。",
        "en": "Would you like to eat lunch together tomorrow?",
        "ur": "کیا کل ساتھ دوپہر کا کھانا کھائیں گے؟",
        "sd": "ڇا سڀاڻي گڏجي منجهند جي ماني کائيندؤ؟",
        "kind": "exercise"
      },
      {
        "jp": "来週、公園へ行きませんか。",
        "en": "Would you like to go to the park next week?",
        "ur": "کیا اگلے ہفتے پارک چلیں گے؟",
        "sd": "ڇا ايندڙ هفتي پارڪ هلندؤ؟",
        "kind": "homework"
      },
      {
        "jp": "日曜日、テニスをしませんか。",
        "en": "Won't you play tennis on Sunday?",
        "ur": "کیا اتوار کو ٹینس کھیلیں گے؟",
        "sd": "ڇا آچر تي ٽينس کيڏندؤ؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r19",
    "level": "N5",
    "lessonNumber": 19,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "時間 + に (time + ni)",
    "kana": "時間[じかん] ＋ に",
    "romaji": "time + ni",
    "meaning": "Specific point in time (at ~ o'clock / on ~ date)",
    "category": "Time & Sequence",
    "formation": "Clock Time + に (at 6:30)\nMonth / Date + に (in April / on May 5th)\nDay of Week + に (on Monday)",
    "explanation": "When does an action happen at a specific moment on the clock or calendar? Put に right after that numbered time, month, date, or day of the week — e.g. 七時に起きます ('wake up at 7') or 四月に日本へ行きます ('go to Japan in April').",
    "examples": [
      {
        "jp": "毎朝[まいあさ]六時[ろくじ]半[はん]に起[お]きます。",
        "romaji": "Maiasa rokuji han ni okimasu.",
        "en": "I wake up at 6:30 every morning.",
        "ur": "میں ہر صبح ساڑھے چھ بجے اٹھتا ہوں۔",
        "sd": "مان هر صبح ساڍي ڇهين بجي اٿندو آهيان."
      },
      {
        "jp": "来年[らいねん]の四月[しがつ]に日本[にほん]へ行[い]きます。",
        "romaji": "Rainen no shigatsu ni Nihon e ikimasu.",
        "en": "I am going to Japan next April.",
        "ur": "میں اگلے سال اپریل میں جاپان جاؤں گا۔",
        "sd": "مان ايندڙ سال اپريل ۾ جاپان ويندس."
      },
      {
        "jp": "夜[よる]十時[じゅうじ]半[はん]に寝[ね]ます。",
        "romaji": "Yoru juujihan ni nemasu.",
        "en": "I go to bed at 10:30 PM.",
        "ur": "میں رات ساڑھے دس بجے سوتا ہوں۔",
        "sd": "مان رات ساڍي ڏهين وڳي سمهان ٿو."
      },
      {
        "jp": "十二月[じゅうにがつ]二十五日[にじゅうごにち]にパーティーがあります。",
        "romaji": "Juunigatsu nijuugonichi ni paatii ga arimasu.",
        "en": "There is a party on December 25th.",
        "ur": "25 دسمبر کو پارٹی ہے۔",
        "sd": "25 ڊسمبر تي پارٽي آهي."
      }
    ],
    "quiz": {
      "prompt": "夜[よる]十一時[じゅういちじ]（　　）寝[ね]ます。",
      "promptEn": "I go to sleep at 11 PM.",
      "options": [
        "を",
        "に",
        "で",
        "へ"
      ],
      "correctIndex": 1,
      "explanation": "Specific clock times (十一時) take に."
    },
    "formLabel": "Form of Word",
    "verbForm": "Numbered Time + に\nDate・Day + に",
    "exercises": [
      {
        "jp": "毎朝六時半に起きます。",
        "en": "I wake up at 6:30 every morning.",
        "ur": "میں ہر صبح ساڑھے 6 بجے اٹھتا ہوں۔",
        "sd": "مان هر صبح ساڍي 6 وڳي اٿان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "来年の四月に日本へ行きます。",
        "en": "I am going to Japan next April.",
        "ur": "میں اگلے سال اپریل میں جاپان جاؤں گا۔",
        "sd": "مان ايندڙ سال اپريل ۾ جاپان ويندس.",
        "kind": "exercise"
      },
      {
        "jp": "夜十時に寝ます。",
        "en": "I go to bed at 10 PM.",
        "ur": "میں رات 10 بجے سوتا ہوں۔",
        "sd": "مان رات 10 وڳي سمهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "土曜日に友達に会います。",
        "en": "I will meet my friend on Saturday.",
        "ur": "میں ہفتے کو دوست سے ملوں گا۔",
        "sd": "مان ڇنڇر تي دوست سان ملندس.",
        "kind": "homework"
      },
      {
        "jp": "八時に朝ごはんを食べます。",
        "en": "I eat breakfast at 8 o'clock.",
        "ur": "میں 8 بجے ناشتہ کھاتا ہوں۔",
        "sd": "مان 8 وڳي ناشتو کائيندو آهيان.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r20",
    "level": "N5",
    "lessonNumber": 20,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "曜日 (youbi / days of the week)",
    "kana": "曜日[ようび]（月〜日[にち]）",
    "romaji": "youbi (days of the week)",
    "meaning": "Days of the week (Monday through Sunday)",
    "category": "Time & Sequence",
    "formation": "月曜日 (Mon) · 火曜日 (Tue) · 水曜日 (Wed)\n木曜日 (Thu) · 金曜日 (Fri) · 土曜日 (Sat) · 日曜日 (Sun)\nQuestion: 何曜日 (なんようび - what day?)",
    "explanation": "All 7 Japanese days end with 曜日 (ようび, day of the week) and begin with an element from nature: 月 (Moon = Mon), 火 (Fire = Tue), 水 (Water = Wed), 木 (Wood = Thu), 金 (Gold = Fri), 土 (Earth = Sat), and 日 (Sun = Sun). Ask 'what day?' with 何曜日 (なんようび).",
    "examples": [
      {
        "jp": "今日[きょう]は何曜日[なんようび]ですか。— 火曜日[かようび]です。",
        "romaji": "Kyou wa nan'youbi desu ka. — Kayoubi desu.",
        "en": "What day is today? — It is Tuesday.",
        "ur": "آج کون سا دن ہے؟ — منگل ہے۔",
        "sd": "اڄ ڪهڙو ڏينهن آهي؟ — اڱارو آهي."
      },
      {
        "jp": "毎週[まいしゅう]金曜日[きんようび]に日本語[にほんご]を勉強[べんきょう]します。",
        "romaji": "Maishuu kinyoubi ni Nihongo o benkyou shimasu.",
        "en": "I study Japanese every Friday.",
        "ur": "میں ہر جمعہ کو جاپانی پڑھتا ہوں۔",
        "sd": "مان هر جمعي تي جاپاني پڙهندو آهيان."
      },
      {
        "jp": "土曜日[どようび]と日曜日[にちようび]は休[やす]みです。",
        "romaji": "Doyoubi to nichiyoubi wa yasumi desu.",
        "en": "Saturday and Sunday are days off.",
        "ur": "ہفتہ اور اتوار چھٹی ہوتی ہے۔",
        "sd": "ڇنڇر ۽ آچر موڪل آهي."
      },
      {
        "jp": "テストは水曜日[すいようび]にあります。",
        "romaji": "Tesuto wa suiyoubi ni arimasu.",
        "en": "The test is on Wednesday.",
        "ur": "ٹیسٹ بدھ کے دن ہے۔",
        "sd": "ٽيسٽ اربع تي آهي."
      }
    ],
    "quiz": {
      "prompt": "水曜日[すいようび]の次[つぎ]は（　　）です。",
      "promptEn": "The day after Wednesday is Thursday.",
      "options": [
        "火曜日[かようび]",
        "木曜日[もくようび]",
        "金曜日[きんようび]",
        "土曜日[どようび]"
      ],
      "correctIndex": 1,
      "explanation": "After 水曜日 (Wednesday) comes 木曜日 (Thursday)."
    },
    "formLabel": "Form of Word",
    "verbForm": "月・火・水・木・金・土・日 + 曜日",
    "exercises": [
      {
        "jp": "今日は火曜日です。",
        "en": "Today is Tuesday.",
        "ur": "آج منگل ہے۔",
        "sd": "اڄ اڱارو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "毎週金曜日に日本語を勉強します。",
        "en": "I study Japanese every Friday.",
        "ur": "میں ہر جمعہ کو جاپانی پڑھتا ہوں۔",
        "sd": "مان هر جمعي تي جاپاني پڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "土曜日と日曜日が休みです。",
        "en": "Saturday and Sunday are holidays.",
        "ur": "ہفتہ اور اتوار چھٹی کے دن ہیں۔",
        "sd": "ڇنڇر ۽ آچر موڪل جا ڏينهن آهن.",
        "kind": "exercise"
      },
      {
        "jp": "明日は水曜日です。",
        "en": "Tomorrow is Wednesday.",
        "ur": "کل بدھ ہے۔",
        "sd": "سڀاڻي اربع آهي.",
        "kind": "homework"
      },
      {
        "jp": "月曜日に会社へ行きます。",
        "en": "I go to the company on Monday.",
        "ur": "میں پیر کو دفتر جاتا ہوں۔",
        "sd": "مان سومر تي آفيس وڃان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r21",
    "level": "N5",
    "lessonNumber": 21,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "月・日 (tsuki / hi / months and dates)",
    "kana": "月[がつ]・日[にち]（カレンダーの読[よ]み方[かた]）",
    "romaji": "tsuki / hi (months & dates)",
    "meaning": "Months (〜月) and calendar dates (1日〜31日)",
    "category": "Time & Sequence",
    "formation": "Months: 一月〜十二月 (watch 4月 しがつ, 7月 しちがつ, 9月 くがつ)\nDates: 1日 ついたち 〜 10日 とおか, 14日 じゅうよっか, 20日 はつか, 24日 にじゅうよっか",
    "explanation": "Months simply add 月 (がつ) to the number — just watch out for 4 (しがつ), 7 (しちがつ), and 9 (くがつ)! For calendar dates (1st–31st), days 1–10 plus the 14th, 20th (はつか), and 24th use special native Japanese readings while other dates simply end in 〜にち.",
    "examples": [
      {
        "jp": "誕生日[たんじょうび]は五月[ごがつ]五日[いつか]です。",
        "romaji": "Tanjoubi wa gogatsu itsuka desu.",
        "en": "My birthday is May 5th.",
        "ur": "میرا جنم دن پانچ مئی ہے۔",
        "sd": "منهنجي سالگره پنج مئي آهي."
      },
      {
        "jp": "今日[きょう]は四月[しがつ]一日[ついたち]です。",
        "romaji": "Kyou wa shigatsu tsuitachi desu.",
        "en": "Today is April 1st.",
        "ur": "آج یکم اپریل ہے۔",
        "sd": "اڄ پهرين اپريل آهي."
      },
      {
        "jp": "七月[しちがつ]二十日[はつか]から夏休[なつやす]みです。",
        "romaji": "Shichigatsu hatsuka kara natsuyasumi desu.",
        "en": "Summer vacation starts from July 20th.",
        "ur": "گرمیوں کی چھٹیاں 20 جولائی سے ہیں۔",
        "sd": "اونھاري جون موڪلون 20 جولاءِ کان آهن."
      },
      {
        "jp": "九月[くがつ]に学校[がっこう]が始[はじ]まります。",
        "romaji": "Kugatsu ni gakkou ga hajimarimasu.",
        "en": "School starts in September.",
        "ur": "اسکول ستمبر میں شروع ہوتا ہے۔",
        "sd": "اسڪول سيپٽمبر ۾ شروع ٿيندو آهي."
      }
    ],
    "quiz": {
      "prompt": "「20日」の正[ただ]しい読[よ]み方[かた]はどれですか。",
      "promptEn": "What is the correct reading of the 20th day of the month?",
      "options": [
        "にじゅうにち",
        "はつか",
        "ふつか",
        "とおか"
      ],
      "correctIndex": 1,
      "explanation": "The 20th day of the month (20日) has the special reading はつか (hatsuka)."
    },
    "formLabel": "Form of Word",
    "verbForm": "Number + 月 (がつ)\nNumber + 日 (にち・か)",
    "exercises": [
      {
        "jp": "今日は四月一日です。",
        "en": "Today is April 1st.",
        "ur": "آج یکم اپریل ہے۔",
        "sd": "اڄ پهرين اپريل آهي.",
        "kind": "exercise"
      },
      {
        "jp": "誕生日は五月五日です。",
        "en": "My birthday is May 5th.",
        "ur": "میری سالگرہ 5 مئی کو ہے۔",
        "sd": "منهنجي سالگره 5 مئي تي آهي.",
        "kind": "exercise"
      },
      {
        "jp": "九月に学校が始まります。",
        "en": "School begins in September.",
        "ur": "اسکول ستمبر میں شروع ہوتا ہے۔",
        "sd": "اسڪول سيپٽمبر ۾ شروع ٿئي ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "七月二十日に日本へ行きます。",
        "en": "I will go to Japan on July 20th.",
        "ur": "میں 20 جولائی کو جاپان جاؤں گا۔",
        "sd": "مان 20 جولاءِ تي جاپان ويندس.",
        "kind": "homework"
      },
      {
        "jp": "明日は十月十日です。",
        "en": "Tomorrow is October 10th.",
        "ur": "کل 10 اکتوبر ہے۔",
        "sd": "سڀاڻي 10 آڪٽوبر آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r22",
    "level": "N5",
    "lessonNumber": 22,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "に (ni omitted in time expressions)",
    "kana": "時間[じかん]の「に」の省略[しょうりゃく]",
    "romaji": "ni omitted in time expressions",
    "meaning": "Relative time words that do NOT take に (今日, 明日, 毎日)",
    "category": "Time & Sequence",
    "formation": "Relative Time Words (今日・昨日・明日・先週・来月・毎日) + No に",
    "explanation": "Do NOT add に after relative time words whose meaning depends on 'today' or repetition! Words like 今日 (today), 昨日 (yesterday), 明日 (tomorrow), 今週 (this week), 来年 (next year), and 毎日 (every day) stand directly before the sentence without に.",
    "examples": [
      {
        "jp": "今日[きょう]、友達[ともだち]が家[いえ]に来[き]ます。",
        "romaji": "Kyou, tomodachi ga ie ni kimasu.",
        "en": "My friend is coming to my house today.",
        "ur": "آج میرا دوست میرے گھر آ رہا ہے۔",
        "sd": "اڄ منهنجو دوست منهنجي گهر اچي رهيو آهي."
      },
      {
        "jp": "毎週[まいしゅう]日曜[にちよう]日にスーパーへ行[い]きます。",
        "romaji": "Maishuu nichiyoubi ni suupaa e ikimasu.",
        "en": "I go to the supermarket every Sunday.",
        "ur": "میں ہر اتوار کو سپرمارکیٹ جاتا ہوں۔",
        "sd": "مان هر آچر تي سپرمارڪيٽ ويندو آهيان."
      },
      {
        "jp": "明日[あした]、京都[きょうと]へ行[い]きます。",
        "romaji": "Ashita, Kyouto e ikimasu.",
        "en": "Tomorrow I am going to Kyoto.",
        "ur": "کل میں کیوٹو جاؤں گا۔",
        "sd": "سڀاڻي مان ڪيوٽو ويندس."
      },
      {
        "jp": "来年[らいねん]、大学[だいがく]に入[はい]ります。",
        "romaji": "Rainen, daigaku ni hairimasu.",
        "en": "Next year I will enter university.",
        "ur": "اگلے سال میں یونیورسٹی میں داخلہ لوں گا۔",
        "sd": "ايندڙ سال مان يونيورسٽيءَ ۾ داخل ٿيندس."
      }
    ],
    "quiz": {
      "prompt": "（　　）図書館[としょかん]で勉強[べんきょう]しました。",
      "promptEn": "I studied at the library yesterday.",
      "options": [
        "昨日[きのう]に",
        "昨日[きのう]",
        "昨日[きのう]を",
        "昨日[きのう]で"
      ],
      "correctIndex": 1,
      "explanation": "Relative time nouns like 昨日 (yesterday) do NOT take に."
    },
    "formLabel": "Form of Word",
    "verbForm": "今日・昨日・明日\n毎日・今年 (no に)",
    "exercises": [
      {
        "jp": "今日友達が家に来ます。",
        "en": "My friend is coming to my house today.",
        "ur": "آج میرا دوست گھر آ رہا ہے۔",
        "sd": "اڄ منهنجو دوست گهر اچي رهيو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "明日京都へ行きます。",
        "en": "Tomorrow I will go to Kyoto.",
        "ur": "کل میں کیوٹو جاؤں گا۔",
        "sd": "سڀاڻي مان ڪيوٽو ويندس.",
        "kind": "exercise"
      },
      {
        "jp": "毎日日本語を勉強します。",
        "en": "I study Japanese every day.",
        "ur": "میں روزانہ جاپانی پڑھتا ہوں۔",
        "sd": "مان روزانو جاپاني پڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "昨日映画を見ました。",
        "en": "I watched a movie yesterday.",
        "ur": "کل میں نے فلم دیکھی۔",
        "sd": "ڪالھ مون فلم ڏٺي.",
        "kind": "homework"
      },
      {
        "jp": "来年日本へ行きます。",
        "en": "I will go to Japan next year.",
        "ur": "اگلے سال میں جاپان جاؤں گا۔",
        "sd": "ايندڙ سال مان جاپان ويندس.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r23",
    "level": "N5",
    "lessonNumber": 23,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "時間 (duration)",
    "kana": "期間[きかん]（〜時間[じかん]・〜日間[かかん]・〜週間[しゅうかん]）",
    "romaji": "jikan / kikan (duration)",
    "meaning": "Expressing duration (〜時間, 〜日間, 〜週間, 〜か月, 〜年)",
    "category": "Time & Sequence",
    "formation": "Number + 時間 (hours) / 日間 (days) / 週間 (weeks) / か月 (months) / 年 (years)\nPlace right before the verb (no に)",
    "explanation": "To say HOW LONG an action lasts ('for 2 hours', 'for 3 days', 'for 6 months'), attach counters like 時間 (hours), 日間 (days), 週間 (weeks), か月 (months), or 年 (years). Unlike clock times, duration counters never take に — and add ぐらい for 'about'.",
    "examples": [
      {
        "jp": "毎日[まいにち]二時間[にじかん]ぐらい日本語[にほんご]を勉強[べんきょう]します。",
        "romaji": "Mainichi nijikan gurai Nihongo o benkyou shimasu.",
        "en": "I study Japanese for about two hours every day.",
        "ur": "میں روزانہ تقریباً دو گھنٹے جاپانی پڑھتا ہوں۔",
        "sd": "مان روز تقريبن ٻه ڪلاڪ جاپاني پڙهندو آهيان."
      },
      {
        "jp": "京都[きょうと]に三日間[みっかかん]います。",
        "romaji": "Kyouto ni mikkakan imasu.",
        "en": "I will be in Kyoto for three days.",
        "ur": "میں تین دن تک کیوٹو میں رہوں گا۔",
        "sd": "مان ٽي ڏينهن ڪيوٽو ۾ رهندس."
      },
      {
        "jp": "日本[にほん]に一年[いちねん]住[す]みました。",
        "romaji": "Nihon ni ichinen sumimashita.",
        "en": "I lived in Japan for one year.",
        "ur": "میں جاپان میں ایک سال رہا۔",
        "sd": "مان جاپان ۾ هڪ سال رهيس."
      },
      {
        "jp": "駅[えき]まで十五分[じゅうごふん]かかります。",
        "romaji": "Eki made juugofun kakarimasu.",
        "en": "It takes 15 minutes to the station.",
        "ur": "اسٹیشن تک 15 منٹ لگتے ہیں۔",
        "sd": "اسٽيشن تائين 15 منٽ لڳن ٿا."
      }
    ],
    "quiz": {
      "prompt": "飛行機[ひこうき]で日本[にほん]まで（　　）かかります。",
      "promptEn": "It takes 7 hours to Japan by plane.",
      "options": [
        "七時[しちじ]",
        "七時間[ななじかん]",
        "七時間[ななじかん]に",
        "七日[なのか]"
      ],
      "correctIndex": 1,
      "explanation": "Duration takes 〜時間 (without に), not point-in-time 〜時."
    },
    "formLabel": "Form of Word",
    "verbForm": "〜時間 (hours)\n〜日間 (days)\n〜週間・〜か月・〜年",
    "exercises": [
      {
        "jp": "毎日二時間ぐらい日本語を勉強します。",
        "en": "I study Japanese for about two hours every day.",
        "ur": "میں روزانہ تقریباً دو گھنٹے جاپانی پڑھتا ہوں۔",
        "sd": "مان روزانو تقريبن ٻه ڪلاڪ جاپاني پڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "京都に三日間います。",
        "en": "I will be in Kyoto for three days.",
        "ur": "میں تین دن کیوٹو میں رہوں گا۔",
        "sd": "مان ٽي ڏينهن ڪيوٽو ۾ رهندس.",
        "kind": "exercise"
      },
      {
        "jp": "日本に一年住みました。",
        "en": "I lived in Japan for one year.",
        "ur": "میں جاپان میں ایک سال رہا۔",
        "sd": "مان جاپان ۾ هڪ سال رهيس.",
        "kind": "exercise"
      },
      {
        "jp": "一週間日本にいます。",
        "en": "I will be in Japan for one week.",
        "ur": "میں ایک ہفتے کے لیے جاپان میں ہوں۔",
        "sd": "مان هڪ هفتي لاءِ جاپان ۾ آهيان.",
        "kind": "homework"
      },
      {
        "jp": "毎日八時間寝ます。",
        "en": "I sleep eight hours every day.",
        "ur": "میں روزانہ آٹھ گھنٹے سوتا ہوں۔",
        "sd": "مان روزانو اٺ ڪلاڪ سمهان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-11",
    "level": "N5",
    "lessonNumber": 24,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "時間表現 (time expressions review)",
    "kana": "時間表現[じかんひょうげん]（〜から〜まで・ごろ・ぐらい）",
    "romaji": "jikan hyougen (time expressions review)",
    "meaning": "From ~ to ~ (から〜まで) & approx time (ごろ vs ぐらい)",
    "category": "Time & Sequence",
    "formation": "Start Time + から + End Time + まで\nClock Time + ごろ (around 3 o'clock)\nDuration + ぐらい (about 2 hours)",
    "explanation": "Use から ('from') and まで ('until/to') to state when something starts and finishes (9時から5時まで 'from 9 to 5'). For approximations, don't mix up ごろ and ぐらい: ごろ means 'around' a point in time (3時ごろ), while ぐらい means 'about' a length of time (2時間ぐらい).",
    "examples": [
      {
        "jp": "銀行[ぎんこう]は九時[くじ]から三時[さんじ]までです。",
        "romaji": "Ginkou wa kuji kara sanji made desu.",
        "en": "The bank is open from 9:00 to 3:00.",
        "ur": "بینک نو بجے سے تین بجے تک کھلتا ہے۔",
        "sd": "بئنڪ نئين بجي کان ٽين بجي تائين کليل هوندو آهي."
      },
      {
        "jp": "毎晩[まいばん]十一時[じゅういちじ]ごろ寝[ね]ます。",
        "romaji": "Maiban juuichiji goro nemasu.",
        "en": "I go to bed around 11 o'clock every night.",
        "ur": "میں ہر رات تقریباً گیارہ بجے سوتا ہوں۔",
        "sd": "مان هر رات تقريبن يارهين بجي سمهندو آهيان."
      },
      {
        "jp": "月曜日[げつようび]から金曜日[きんようび]まで働[はたら]きます。",
        "romaji": "Getsuyoubi kara kinyoubi made hatarakimasu.",
        "en": "I work from Monday to Friday.",
        "ur": "میں پیر سے جمعہ تک کام کرتا ہوں۔",
        "sd": "مان سومر کان جمعي تائين ڪم ڪريان ٿو."
      },
      {
        "jp": "駅[えき]から家[いえ]まで十分[じゅっぷん]ぐらいかかります。",
        "romaji": "Eki kara ie made juppun gurai kakarimasu.",
        "en": "It takes about 10 minutes from the station to home.",
        "ur": "اسٹیشن سے گھر تک تقریباً 10 منٹ لگتے ہیں۔",
        "sd": "اسٽيشن کان گهر تائين تقريبن 10 منٽ لڳن ٿا."
      }
    ],
    "quiz": {
      "prompt": "昼休[ひるやす]みは十二時[じゅうにじ]（　　）一時[いちじ]までです。",
      "promptEn": "Lunch break is from 12:00 to 1:00.",
      "options": [
        "に",
        "から",
        "で",
        "ごろ"
      ],
      "correctIndex": 1,
      "explanation": "から ('from') pairs with まで ('until') for time spans."
    },
    "formLabel": "Form of Word",
    "verbForm": "から〜まで\n〜ごろ (point)\n〜ぐらい (duration)",
    "exercises": [
      {
        "jp": "銀行は九時から三時までです。",
        "en": "The bank is open from 9:00 to 3:00.",
        "ur": "بینک 9 بجے سے 3 بجے تک کھلتا ہے۔",
        "sd": "بينڪ 9 کان 3 وڳي تائين کليل آهي.",
        "kind": "exercise"
      },
      {
        "jp": "毎晩十一時ごろ寝ます。",
        "en": "I go to bed around 11 o'clock every night.",
        "ur": "میں ہر رات تقریباً 11 بجے سوتا ہوں۔",
        "sd": "مان هر رات تقريبن 11 وڳي سمهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "月曜日から金曜日まで働きます。",
        "en": "I work from Monday to Friday.",
        "ur": "میں پیر سے جمعہ تک کام کرتا ہوں۔",
        "sd": "مان سومر کان جمعي تائين ڪم ڪريان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "昼ごはんは十二時から一時までです。",
        "en": "Lunch is from 12:00 to 1:00.",
        "ur": "دوپہر کا کھانا 12 سے 1 بجے تک ہے۔",
        "sd": "منجهند جي ماني 12 کان 1 وڳي تائين آهي.",
        "kind": "homework"
      },
      {
        "jp": "毎日一時間ぐらい歩きます。",
        "en": "I walk for about one hour every day.",
        "ur": "میں روزانہ تقریباً ایک گھنٹہ چلتا ہوں۔",
        "sd": "مان روزانو تقريبن هڪ ڪلاڪ هلان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-19",
    "level": "N5",
    "lessonNumber": 25,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "あります / います (arimasu / imasu)",
    "kana": "あります・います",
    "romaji": "arimasu / imasu",
    "meaning": "There is / There are (inanimate vs animate existence)",
    "category": "Copula & Existence",
    "formation": "Place + に + Thing + が + あります (non-living)\nPlace + に + Person / Animal + が + います (living)",
    "explanation": "Japanese uses two different verbs for 'there is / there are': use あります for objects, plants, and places (e.g. 机の上に本があります 'There is a book on the desk'), and います for living people and animals (e.g. 部屋に猫がいます 'There is a cat in the room').",
    "examples": [
      {
        "jp": "机[つくえ]の上[うえ]に日本語[にほんご]の本[ほん]があります。",
        "romaji": "Tsukue no ue ni nihongo no hon ga arimasu.",
        "en": "There is a Japanese book on the desk.",
        "ur": "میز کے اوپر جاپانی زبان کی کتاب ہے۔",
        "sd": "ميز جي مٿان جاپاني زبان جو ڪتاب آهي."
      },
      {
        "jp": "公園[こうえん]に犬[いぬ]と子どもがいます。",
        "romaji": "Kouen ni inu to kodomo ga imasu.",
        "en": "There is a dog and children in the park.",
        "ur": "پارک میں کتا اور بچے موجود ہیں۔",
        "sd": "پارڪ ۾ ڪتو ۽ ٻار موجود آهن."
      },
      {
        "jp": "駅[えき]の前[まえ]に大[おお]きい銀行[ぎんこう]があります。",
        "romaji": "Eki no mae ni ookii ginkou ga arimasu.",
        "en": "There is a big bank in front of the station.",
        "ur": "اسٹیشن کے سامنے ایک بڑا بینک ہے۔",
        "sd": "اسٽيشن جي اڳيان هڪ وڏو بينڪ آهي."
      },
      {
        "jp": "教室[きょうしつ]に先生[せんせい]がいます。",
        "romaji": "Kyoushitsu ni sensei ga imasu.",
        "en": "There is a teacher in the classroom.",
        "ur": "کلاس روم میں استاد ہیں۔",
        "sd": "ڪلاس روم ۾ استاد آهي."
      }
    ],
    "quiz": {
      "prompt": "教室[きょうしつ]の中[なか]に先生[せんせい]が（　　）。",
      "promptEn": "There is a teacher inside the classroom.",
      "options": [
        "います",
        "あります",
        "です",
        "します"
      ],
      "correctIndex": 0,
      "explanation": "Because a teacher (先生) is a living person, use います (not あります)."
    },
    "verbForm": "あります (inanimate)\nいます (living)",
    "exercises": [
      {
        "jp": "机の上に日本語の本があります。",
        "en": "There is a Japanese book on the desk.",
        "ur": "میز پر جاپانی کتاب ہے۔",
        "sd": "ميز تي جاپاني ڪتاب آهي.",
        "kind": "exercise"
      },
      {
        "jp": "公園に犬と子どもがいます。",
        "en": "There are a dog and children in the park.",
        "ur": "پارک میں کتا اور بچے ہیں۔",
        "sd": "پارڪ ۾ ڪتو ۽ ٻار آهن.",
        "kind": "exercise"
      },
      {
        "jp": "教室に先生がいます。",
        "en": "There is a teacher in the classroom.",
        "ur": "کلاس روم میں استاد ہیں۔",
        "sd": "ڪلاس روم ۾ استاد آهي.",
        "kind": "exercise"
      },
      {
        "jp": "部屋にテレビがあります。",
        "en": "There is a TV in the room.",
        "ur": "کمرے میں ٹی وی ہے۔",
        "sd": "ڪمري ۾ ٽي وي آهي.",
        "kind": "homework"
      },
      {
        "jp": "あそこに猫がいます。",
        "en": "There is a cat over there.",
        "ur": "وہاں ایک بلی ہے۔",
        "sd": "اتي هڪ ٻلي آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-20",
    "level": "N5",
    "lessonNumber": 26,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "あります / います (arimasu / imasu advanced)",
    "kana": "ありません・いません（否定[ひてい]・過去[かこ]・助数詞[じょすうし]）",
    "romaji": "arimasu / imasu (advanced)",
    "meaning": "Negative, past & counters with あります / います",
    "category": "Copula & Existence",
    "formation": "Place に Noun は ありません / いません (there isn't)\nPlace に Noun が ありました / いました (there was)\nPlace に Noun が [Counter] あります / います",
    "explanation": "To say 'there is no ~' or 'there was ~', simply conjugate あります / います like any verb: ありません / いません ('there isn't'), ありました / いました ('there was'). When counting how many items or people are there, drop the counter right before the verb: 学生が五人います ('There are 5 students').",
    "examples": [
      {
        "jp": "冷蔵庫[れいぞうこ]の中[なか]に牛乳[ぎゅうにゅう]がありません。",
        "romaji": "Reizouko no naka ni gyuunyuu ga arimasen.",
        "en": "There is no milk in the fridge.",
        "ur": "فریج کے اندر دودھ نہیں ہے۔",
        "sd": "فرج جي اندر کير ناهي."
      },
      {
        "jp": "教室[きょうしつ]に学生[がくせい]が五人[ごにん]います。",
        "romaji": "Kyoushitsu ni gakusei ga gonin imasu.",
        "en": "There are five students in the classroom.",
        "ur": "کلاس روم میں پانچ طلبہ ہیں۔",
        "sd": "ڪلاس روم ۾ پنج شاگرد آهن."
      },
      {
        "jp": "机[つくえ]の上[うえ]にペンが二本[にほん]あります。",
        "romaji": "Tsukue no ue ni pen ga nihon arimasu.",
        "en": "There are two pens on the desk.",
        "ur": "میز پر دو قلم ہیں۔",
        "sd": "ميز تي ٻه قلم آهن."
      },
      {
        "jp": "昨日[きのう]、公園[こうえん]にだれもいませんでした。",
        "romaji": "Kinou, kouen ni dare mo imasen deshita.",
        "en": "Yesterday, there was nobody in the park.",
        "ur": "کل پارک میں کوئی بھی نہیں تھا۔",
        "sd": "ڪالھ پارڪ ۾ ڪو به نه هو."
      }
    ],
    "quiz": {
      "prompt": "きのう、公園[こうえん]にだれも（　　）。",
      "promptEn": "There was nobody in the park yesterday.",
      "options": [
        "ありませんでした",
        "いませんでした",
        "いません",
        "ありました"
      ],
      "correctIndex": 1,
      "explanation": "Nobody (だれも) refers to people (animate) in the past, so いませんでした."
    },
    "verbForm": "ありません・いません\nありました・いました",
    "exercises": [
      {
        "jp": "冷蔵庫の中に牛乳がありません。",
        "en": "There is no milk in the fridge.",
        "ur": "فریج میں دودھ نہیں ہے۔",
        "sd": "فرج ۾ کير ناهي.",
        "kind": "exercise"
      },
      {
        "jp": "教室に学生が五人います。",
        "en": "There are five students in the classroom.",
        "ur": "کلاس روم میں پانچ طالب علم ہیں۔",
        "sd": "ڪلاس روم ۾ پنج شاگرد آهن.",
        "kind": "exercise"
      },
      {
        "jp": "昨日公園にだれもいませんでした。",
        "en": "Nobody was in the park yesterday.",
        "ur": "کل پارک میں کوئی نہیں تھا۔",
        "sd": "ڪالھ پارڪ ۾ ڪو به نه هو.",
        "kind": "exercise"
      },
      {
        "jp": "机の上にりんごが三つあります。",
        "en": "There are three apples on the desk.",
        "ur": "میز پر تین سیب ہیں۔",
        "sd": "ميز تي ٽي صوف آهن.",
        "kind": "homework"
      },
      {
        "jp": "部屋にだれもいません。",
        "en": "There is nobody in the room.",
        "ur": "کمرے میں کوئی نہیں ہے۔",
        "sd": "ڪمري ۾ ڪو به ناهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r27",
    "level": "N5",
    "lessonNumber": 27,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "あります / います (arimasu / imasu other uses)",
    "kana": "あります・います（所有[しょゆう]・予定[よてい]）",
    "romaji": "arimasu / imasu (other uses)",
    "meaning": "Other uses: having (time/family/money) & events occurring",
    "category": "Copula & Existence",
    "formation": "Person は + Thing / Time / Money + が + あります (to have)\nPerson は + Family / Pet + が + います (to have)\nPlace + で + Event + が + あります (event takes place)",
    "explanation": "あります and います don't just mean 'there is' — they also mean 'to HAVE'! Say 時間があります ('I have time') or 兄が二人います ('I have two older brothers'). Plus, when an event like a party or test happens at a place, use で + あります (学校でテストがあります 'There is a test at school').",
    "examples": [
      {
        "jp": "今週[こんしゅう]の土曜日[どようび]にパーティーがあります。",
        "romaji": "Konshuu no doyoubi ni paatii ga arimasu.",
        "en": "There is a party this Saturday.",
        "ur": "اس ہفتے کے دن پارٹی ہے۔",
        "sd": "هن ڇنڇر تي پارٽي آهي."
      },
      {
        "jp": "私[わたし]は兄[あに]が二人[ふたり]います。",
        "romaji": "Watashi wa ani ga futari imasu.",
        "en": "I have two older brothers.",
        "ur": "میرے دو بڑے بھائی ہیں۔",
        "sd": "منهنجا ٻه وڏا ڀائر آهن."
      },
      {
        "jp": "今日[きょう]は時間[じかん]がありません。",
        "romaji": "Kyou wa jikan ga arimasen.",
        "en": "I don't have time today.",
        "ur": "آج میرے پاس وقت نہیں ہے۔",
        "sd": "اڄ مون وٽ وقت ناهي."
      },
      {
        "jp": "明日[あした]、学校[がっこう]でテストがあります。",
        "romaji": "Ashita, gakkou de tesuto ga arimasu.",
        "en": "Tomorrow, there is a test at school.",
        "ur": "کل اسکول میں ٹیسٹ ہے۔",
        "sd": "سڀاڻي اسڪول ۾ ٽيسٽ آهي."
      }
    ],
    "quiz": {
      "prompt": "明日[あした]、学校[がっこう]（　　）テストがあります。",
      "promptEn": "Tomorrow, there is a test at school.",
      "options": [
        "に",
        "で",
        "を",
        "へ"
      ],
      "correctIndex": 1,
      "explanation": "When あります means an event/test/party takes place at a venue, the place takes で (not に)."
    },
    "verbForm": "Noun が あります (have things)\nEvent が あります (event happens)\nNoun が います (have family)",
    "exercises": [
      {
        "jp": "今週の土曜日にパーティーがあります。",
        "en": "There is a party this Saturday.",
        "ur": "اس ہفتے کے روز پارٹی ہے۔",
        "sd": "هن هفتي ڇنڇر تي پارٽي آهي.",
        "kind": "exercise"
      },
      {
        "jp": "私は兄が二人います。",
        "en": "I have two older brothers.",
        "ur": "میرے دو بڑے بھائی ہیں۔",
        "sd": "منهنجا ٻه وڏا ڀائر آهن.",
        "kind": "exercise"
      },
      {
        "jp": "明日学校でテストがあります。",
        "en": "There is a test at school tomorrow.",
        "ur": "کل اسکول میں ٹیسٹ ہے۔",
        "sd": "سڀاڻي اسڪول ۾ ٽيسٽ آهي.",
        "kind": "exercise"
      },
      {
        "jp": "今日は時間がありません。",
        "en": "I don't have time today.",
        "ur": "آج میرے پاس وقت نہیں ہے۔",
        "sd": "اڄ مون وٽ وقت ناهي.",
        "kind": "homework"
      },
      {
        "jp": "私は姉が一人います。",
        "en": "I have one older sister.",
        "ur": "میری ایک بڑی بہن ہے۔",
        "sd": "منهنجي هڪ وڏي ڀيڻ آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-08",
    "level": "N5",
    "lessonNumber": 28,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "も (mo particle)",
    "kana": "も",
    "romaji": "mo",
    "meaning": "Also, too, as well (or neither in negative)",
    "category": "Particles",
    "formation": "Noun + も (replaces は / が / を)\nQuestion Word + も + Negative (nothing / nobody)",
    "explanation": "も works like 'also' or 'too' — and it completely replaces は, が, and を (never write はも or をも!). For example: 私も学生です ('I am also a student'). In negative sentences after question words like 何 or だれ, も means 'not any' — 何も食べません ('eat nothing').",
    "examples": [
      {
        "jp": "私[わたし]も会社員[かいしゃいん]です。",
        "romaji": "Watashi mo kaishain desu.",
        "en": "I am also an office worker.",
        "ur": "میں بھی دفتری ملازم ہوں۔",
        "sd": "مان به آفيس جو ملازم آهيان."
      },
      {
        "jp": "何[なに]も食[た]べませんでした。",
        "romaji": "Nani mo tabemasen deshita.",
        "en": "I didn’t eat anything.",
        "ur": "میں نے کچھ بھی نہیں کھایا۔",
        "sd": "مون ڪجهه به نه کاڌو."
      },
      {
        "jp": "この本[ほん]もとてもおもしろいです。",
        "romaji": "Kono hon mo totemo oishii/omoshiroi desu.",
        "en": "This book is also very interesting.",
        "ur": "یہ کتاب بھی بہت دلچسپ ہے۔",
        "sd": "هي ڪتاب به تمام دلچسپ آهي."
      },
      {
        "jp": "日曜日[にちようび]、どこへも行[い]きませんでした。",
        "romaji": "Nichiyoubi, doko e mo ikimasen deshita.",
        "en": "I didn't go anywhere on Sunday.",
        "ur": "اتوار کو میں کہیں بھی نہیں گیا۔",
        "sd": "آچر تي مان ڪٿي به نه ويس."
      }
    ],
    "quiz": {
      "prompt": "兄[あに]は医者[いしゃ]です。姉[あね]（　　）医者[いしゃ]です。",
      "promptEn": "My older brother is a doctor. My older sister is also a doctor.",
      "options": [
        "は",
        "も",
        "と",
        "の"
      ],
      "correctIndex": 1,
      "explanation": "も replaces は to express \"also / as well\"."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun + も",
    "exercises": [
      {
        "jp": "私も会社員です。",
        "en": "I am also an office worker.",
        "ur": "میں بھی آفس ورکر ہوں۔",
        "sd": "مان به آفيس ورڪر آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "何も食べませんでした。",
        "en": "I didn't eat anything.",
        "ur": "میں نے کچھ بھی نہیں کھایا۔",
        "sd": "مون ڪجهه به نه کاڌو.",
        "kind": "exercise"
      },
      {
        "jp": "この本もおもしろいです。",
        "en": "This book is also interesting.",
        "ur": "یہ کتاب بھی دلچسپ ہے۔",
        "sd": "هي ڪتاب به دلچسپ آهي.",
        "kind": "exercise"
      },
      {
        "jp": "昨日どこへも行きませんでした。",
        "en": "I didn't go anywhere yesterday.",
        "ur": "کل میں کہیں بھی نہیں گیا۔",
        "sd": "ڪالھ مان ڪٿي به نه ويس.",
        "kind": "homework"
      },
      {
        "jp": "兄も医者です。",
        "en": "My older brother is also a doctor.",
        "ur": "میرا بڑا بھائی بھی ڈاکٹر ہے۔",
        "sd": "منهنجو وڏو ڀاءُ به ڊاڪٽر آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r29",
    "level": "N5",
    "lessonNumber": 29,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "位置 (location words)",
    "kana": "位置[いち]（上[うえ]・下[した]・前[まえ]・後[うし]ろ・中[なか]・外[そと]）",
    "romaji": "ichi (location words)",
    "meaning": "Core position words (on, under, in front, behind, inside, next to)",
    "category": "Copula & Existence",
    "formation": "Reference Noun + の + 上 (on) / 下 (under) / 前 (in front) / 後ろ (behind) / 中 (inside) / 外 (outside) / 隣 (next to) / 近く (near) + に",
    "explanation": "In Japanese, position words work like regular nouns linked by の — literally 'the top of the desk' (机の上) or 'the inside of the bag' (かばんの中). Master the core 8: 上 (on/above), 下 (under), 前 (in front), 後ろ (behind), 中 (inside), 外 (outside), 隣 (next to), and 近く (near).",
    "examples": [
      {
        "jp": "机[つくえ]の上[うえ]にカメラがあります。",
        "romaji": "Tsukue no ue ni kamera ga arimasu.",
        "en": "There is a camera on top of the desk.",
        "ur": "میز کے اوپر کیمرہ ہے۔",
        "sd": "ميز جي مٿان ڪئميرا آهي."
      },
      {
        "jp": "かばんの中[なか]に財布[さいふ]が入[はい]っています。",
        "romaji": "Kaban no naka ni saifu ga haitte imasu.",
        "en": "My wallet is inside the bag.",
        "ur": "بیگ کے اندر بٹوہ ہے۔",
        "sd": "ٿيلهي جي اندر پرس آهي."
      },
      {
        "jp": "いすの下[した]に猫[ねこ]がいます。",
        "romaji": "Isu no shita ni neko ga imasu.",
        "en": "There is a cat under the chair.",
        "ur": "کرسی کے نیچے بلی ہے۔",
        "sd": "ڪرسيءَ جي هيٺان ٻلي آهي."
      },
      {
        "jp": "銀行[ぎんこう]の隣[となり]に郵便局[ゆうびんきょく]があります。",
        "romaji": "Ginkou no tonari ni yuubinkyoku ga arimasu.",
        "en": "There is a post office next to the bank.",
        "ur": "بینک کے برابر میں ڈاکخانہ ہے۔",
        "sd": "بينڪ جي ڀرسان ٽپال آفيس آهي."
      }
    ],
    "quiz": {
      "prompt": "いすの（　　）に猫[ねこ]がいます。",
      "promptEn": "There is a cat under the chair.",
      "options": [
        "上[うえ]",
        "下[した]",
        "中[なか]",
        "前[まえ]"
      ],
      "correctIndex": 1,
      "explanation": "下 (した) means 'under / below'."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun + の + Position Word",
    "exercises": [
      {
        "jp": "机の上にカメラがあります。",
        "en": "There is a camera on the desk.",
        "ur": "میز پر کیمرہ ہے۔",
        "sd": "ميز تي ڪيمرا آهي.",
        "kind": "exercise"
      },
      {
        "jp": "いすの下に猫がいます。",
        "en": "There is a cat under the chair.",
        "ur": "کرسی کے نیچے بلی ہے۔",
        "sd": "ڪرسيءَ جي هيٺان ٻلي آهي.",
        "kind": "exercise"
      },
      {
        "jp": "銀行の隣に郵便局があります。",
        "en": "There is a post office next to the bank.",
        "ur": "بینک کے برابر میں ڈاکخانہ ہے۔",
        "sd": "بينڪ جي ڀرسان ٽپال گهر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "かばんの中に財布があります。",
        "en": "There is a wallet inside the bag.",
        "ur": "بیگ کے اندر بٹوا ہے۔",
        "sd": "ٿيلهي جي اندر پرس آهي.",
        "kind": "homework"
      },
      {
        "jp": "駅の前にカフェがあります。",
        "en": "There is a cafe in front of the station.",
        "ur": "اسٹیشن کے سامنے کیفے ہے۔",
        "sd": "اسٽيشن جي اڳيان ڪيفي آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r30",
    "level": "N5",
    "lessonNumber": 30,
    "unit": "Unit 2 · Invitations, Time, Existence & Locations",
    "pattern": "位置 (location words advanced)",
    "kana": "位置[いち]（右[みぎ]・左[ひだり]・間[あいだ]・向[む]かい・そば）",
    "romaji": "ichi (location words advanced)",
    "meaning": "Advanced location (right, left, between A and B, across from)",
    "category": "Copula & Existence",
    "formation": "Noun A + と + Noun B + の + 間 (between A and B)\nNoun + の + 右 (right) / 左 (left) / そば (beside) / 向かい (across from)",
    "explanation": "Build clear directions with 右 (right), 左 (left), そば (beside), and 向かい (across from). Whenever something sits BETWEEN two landmarks, always link the two nouns with と and add の間: 銀行と図書館の間 ('between the bank and the library').",
    "examples": [
      {
        "jp": "郵便局[ゆうびんきょく]は銀行[ぎんこう]と図書館[としょかん]の間[あいだ]にあります。",
        "romaji": "Yuubinkyoku wa ginkou to toshokan no aida ni arimasu.",
        "en": "The post office is between the bank and the library.",
        "ur": "ڈاکخانہ بینک اور لائبریری کے درمیان ہے۔",
        "sd": "ٽپال آفيس بئنڪ ۽ لائبريريءَ جي وچ ۾ آهي."
      },
      {
        "jp": "交差点[こうさてん]を右[みぎ]に曲[ま]がってください。",
        "romaji": "Kousaten o migi ni magatte kudasai.",
        "en": "Please turn right at the intersection.",
        "ur": "چوراہے سے دائیں مڑ جائیں۔",
        "sd": "چوڪ وٽان ساڄي پاسي مڙو."
      },
      {
        "jp": "公園[こうえん]のそばにきれいなカフェがあります。",
        "romaji": "Kouen no soba ni kirei na kafe ga arimasu.",
        "en": "There is a pretty cafe beside the park.",
        "ur": "پارک کے پاس ایک خوبصورت کیفے ہے۔",
        "sd": "پارڪ جي ڀرسان هڪ سهڻو ڪيفي آهي."
      },
      {
        "jp": "駅[えき]の向[む]かいにホテルがあります。",
        "romaji": "Eki no mukai ni hoteru ga arimasu.",
        "en": "There is a hotel across from the station.",
        "ur": "اسٹیشن کے عین سامنے ہوٹل ہے۔",
        "sd": "اسٽيشن جي سامهون هوٽل آهي."
      }
    ],
    "quiz": {
      "prompt": "ポストは駅[えき]（　　）本屋[ほんや]の間[あいだ]にあります。",
      "promptEn": "The mailbox is between the station and the bookstore.",
      "options": [
        "の",
        "と",
        "に",
        "で"
      ],
      "correctIndex": 1,
      "explanation": "'Between A and B' always uses A と B の 間."
    },
    "formLabel": "Form of Word",
    "verbForm": "A と B の 間\nNoun + の + 右・左・そば・向かい",
    "exercises": [
      {
        "jp": "郵便局は銀行と図書館の間にあります。",
        "en": "The post office is between the bank and the library.",
        "ur": "ڈاکخانہ بینک اور لائبریری کے درمیان ہے۔",
        "sd": "ٽپال آفيس بينڪ ۽ لائبريريءَ جي وچ ۾ آهي.",
        "kind": "exercise"
      },
      {
        "jp": "交差点を右に曲がってください。",
        "en": "Please turn right at the intersection.",
        "ur": "چوراہے پر دائیں مڑیں۔",
        "sd": "چوڪ تي ساڄي مڙو.",
        "kind": "exercise"
      },
      {
        "jp": "駅の向かいにホテルがあります。",
        "en": "There is a hotel across from the station.",
        "ur": "اسٹیشن کے سامنے ہوٹل ہے۔",
        "sd": "اسٽيشن جي سامهون هوٽل آهي.",
        "kind": "exercise"
      },
      {
        "jp": "左に曲がってください。",
        "en": "Please turn left.",
        "ur": "براہِ کرم بائیں مڑیں۔",
        "sd": "مهرباني ڪري کاٻي مڙو.",
        "kind": "homework"
      },
      {
        "jp": "学校のそばに公園があります。",
        "en": "There is a park near the school.",
        "ur": "اسکول کے پاس ایک پارک ہے۔",
        "sd": "اسڪول جي ڀرسان هڪ پارڪ آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-07",
    "level": "N5",
    "lessonNumber": 31,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "の (no particle)",
    "kana": "の",
    "romaji": "no",
    "meaning": "Of, ’s (connects nouns)",
    "category": "Particles",
    "formation": "Owner / Category (Noun 1) + の + Main Noun (Noun 2)",
    "explanation": "の connects two nouns — just like 'of' or apostrophe-'s' in English, but in reverse order! Put the owner, topic, or origin FIRST, then の, then the main noun: 私の傘 ('my umbrella'), 日本語の本 ('Japanese language book'), 東京の大学 ('a university in Tokyo').",
    "examples": [
      {
        "jp": "これは私[わたし]の傘[かさ]です。",
        "romaji": "Kore wa watashi no kasa desu.",
        "en": "This is my umbrella.",
        "ur": "یہ میری چھتری ہے۔",
        "sd": "هي منهنجي ڇٽي آهي."
      },
      {
        "jp": "日本語[にほんご]の本[ほん]を読[よ]みます。",
        "romaji": "Nihongo no hon o yomimasu.",
        "en": "I read a Japanese book.",
        "ur": "میں جاپانی زبان کی کتاب پڑھتا ہوں۔",
        "sd": "مان جاپاني ٻوليءَ جو ڪتاب پڙهان ٿو."
      },
      {
        "jp": "山田[やまだ]さんはさくら大学[だいがく]の学生[がくせい]です。",
        "romaji": "Yamada-san wa Sakura daigaku no gakusei desu.",
        "en": "Mr. Yamada is a student at Sakura University.",
        "ur": "یامادا صاحب ساکورا یونیورسٹی کے طالب علم ہیں۔",
        "sd": "يامادا صاحب ساڪورا يونيورسٽيءَ جو شاگرد آهي."
      },
      {
        "jp": "あの黒[くろ]いのは私[わたし]の車[くるま]です。",
        "romaji": "Ano kuroi no wa watashi no kuruma desu.",
        "en": "That black one is my car.",
        "ur": "وہ کالی گاڑی میری ہے۔",
        "sd": "اها ڪاري گاڏي منهنجي آهي."
      }
    ],
    "quiz": {
      "prompt": "あれは山田[やまだ]さん（　　）車[くるま]です。",
      "promptEn": "That is Mr. Yamada’s car.",
      "options": [
        "は",
        "に",
        "の",
        "と"
      ],
      "correctIndex": 2,
      "explanation": "の shows possession between 山田さん and 車."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun₁ + の + Noun₂",
    "exercises": [
      {
        "jp": "これは私の傘です。",
        "en": "This is my umbrella.",
        "ur": "یہ میری چھتری ہے۔",
        "sd": "هيءَ منهنجي ڇٽي آهي.",
        "kind": "exercise"
      },
      {
        "jp": "日本語の本を読みます。",
        "en": "I read a Japanese book.",
        "ur": "میں جاپانی زبان کی کتاب پڑھتا ہوں۔",
        "sd": "مان جاپاني ٻوليءَ جو ڪتاب پڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "あれは山田さんの車です。",
        "en": "That is Mr. Yamada's car.",
        "ur": "وہ یامادا صاحب کی گاڑی ہے۔",
        "sd": "اها يامادا صاحب جي گاڏي آهي.",
        "kind": "exercise"
      },
      {
        "jp": "私は東京大学の学生です。",
        "en": "I am a student at Tokyo University.",
        "ur": "میں ٹوکیو یونیورسٹی کا طالب علم ہوں۔",
        "sd": "مان ٽوڪيو يونيورسٽيءَ جو شاگرد آهيان.",
        "kind": "homework"
      },
      {
        "jp": "これは日本のカメラです。",
        "en": "This is a Japanese camera.",
        "ur": "یہ جاپان کا کیمرہ ہے۔",
        "sd": "هيءَ جاپان جي ڪيمرا آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-16",
    "level": "N5",
    "lessonNumber": 32,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "これ / それ / あれ / どれ (kore / sore / are / dore)",
    "kana": "これ・それ・あれ・どれ",
    "romaji": "kore / sore / are / dore",
    "meaning": "This one, that one, that one over there, which one",
    "category": "Copula & Existence",
    "formation": "これ (this one near me)\nそれ (that one near you)\nあれ (that one far from both)\nどれ (which one of 3+)",
    "explanation": "Use これ, それ, あれ, and どれ as standalone pronouns ('this one / that one / which one?') when you point at something WITHOUT saying the noun right after them: これ ('near me'), それ ('near the listener'), あれ ('far from both of us'), どれ ('which one?').",
    "examples": [
      {
        "jp": "これはいくらですか。",
        "romaji": "Kore wa ikura desu ka.",
        "en": "How much is this?",
        "ur": "یہ کتنے کا ہے؟",
        "sd": "هي ڪيتري جو آهي؟"
      },
      {
        "jp": "あなたのペンはどれですか。",
        "romaji": "Anata no pen wa dore desu ka.",
        "en": "Which one is your pen?",
        "ur": "آپ کا قلم کون سا ہے؟",
        "sd": "توهان جو قلم ڪهڙو آهي؟"
      },
      {
        "jp": "それは日本の辞書[じしょ]です。",
        "romaji": "Sore wa nihon no jisho desu.",
        "en": "That (near you) is a Japanese dictionary.",
        "ur": "وہ (آپ کے پاس) جاپانی لغت ہے۔",
        "sd": "اهو (توهان وٽ) جاپاني لغت آهي."
      },
      {
        "jp": "あれは図書館[としょかん]です。",
        "romaji": "Are wa toshokan desu.",
        "en": "That over there is the library.",
        "ur": "وہ سامنے والی عمارت لائبریری ہے۔",
        "sd": "هاها پري واري عمارت لائبريري آهي."
      }
    ],
    "quiz": {
      "prompt": "（遠くの建物を見て）（　　）は何[なん]ですか。",
      "promptEn": "(Looking at a distant building) What is that over there?",
      "options": [
        "これ",
        "それ",
        "あれ",
        "あの"
      ],
      "correctIndex": 2,
      "explanation": "あれ stands alone as a pronoun for something distant from both speakers."
    },
    "formLabel": "Form of Word",
    "verbForm": "Demonstrative Pronoun\nこれ・それ・あれ・どれ",
    "exercises": [
      {
        "jp": "これはいくらですか。",
        "en": "How much is this?",
        "ur": "یہ کتنے کا ہے؟",
        "sd": "هي ڪيتري جو آهي؟",
        "kind": "exercise"
      },
      {
        "jp": "あなたのペンはどれですか。",
        "en": "Which one is your pen?",
        "ur": "آپ کا قلم کون سا ہے؟",
        "sd": "توهان جو قلم ڪهڙو آهي؟",
        "kind": "exercise"
      },
      {
        "jp": "それは私の辞書です。",
        "en": "That is my dictionary.",
        "ur": "وہ میری لغت ہے۔",
        "sd": "اها منهنجي لغت آهي.",
        "kind": "exercise"
      },
      {
        "jp": "あれは何ですか。",
        "en": "What is that over there?",
        "ur": "وہ وہاں کیا ہے؟",
        "sd": "هو پري ڇا آهي؟",
        "kind": "homework"
      },
      {
        "jp": "これは新しいスマートフォンです。",
        "en": "This is a new smartphone.",
        "ur": "یہ نیا اسمارٹ فون ہے۔",
        "sd": "هي نئون اسمارٽ فون آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-17",
    "level": "N5",
    "lessonNumber": 33,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "この / その / あの / どの (kono / sono / ano / dono)",
    "kana": "この・その・あの・どの",
    "romaji": "kono / sono / ano / dono",
    "meaning": "This ~, that ~, that ~ over there, which ~",
    "category": "Adjectives & Modifiers",
    "formation": "この + Noun (this ~)\nその + Noun (that ~)\nあの + Noun (that ~ over there)\nどの + Noun (which ~?)",
    "explanation": "Unlike これ/それ/あれ, these four words MUST always stand right before a noun! Say この本 ('this book'), その店 ('that shop near you'), あの人 ('that person over there'), or どの傘 ('which umbrella?'). Easy memory trick: -re stands alone; -no needs a noun.",
    "examples": [
      {
        "jp": "この本[ほん]はとてもおもしろいです。",
        "romaji": "Kono hon wa totemo omoshiroi desu.",
        "en": "This book is very interesting.",
        "ur": "یہ کتاب بہت دلچسپ ہے۔",
        "sd": "هي ڪتاب تمام دلچسپ آهي."
      },
      {
        "jp": "どの人[ひと]が田中[たなか]さんですか。",
        "romaji": "Dono hito ga Tanaka-san desu ka.",
        "en": "Which person is Mr. Tanaka?",
        "ur": "تاناکا صاحب کون سے شخص ہیں؟",
        "sd": "تاناڪا صاحب ڪهڙا ماڻهو آهن؟"
      },
      {
        "jp": "そのかばんはいくらですか。",
        "romaji": "Sono kaban wa ikura desu ka.",
        "en": "How much is that bag (near you)?",
        "ur": "وہ بیگ کتنے کا ہے؟",
        "sd": "اهو ٿيلهو ڪيتري جو آهي؟"
      },
      {
        "jp": "あの人[ひと]は山田[やまだ]さんです。",
        "romaji": "Ano hito wa Yamada-san desu.",
        "en": "That person over there is Mr. Yamada.",
        "ur": "وہ سامنے والے صاحب یامادا ہیں۔",
        "sd": "هو پري وارو ماڻهو يامادا صاحب آهي."
      }
    ],
    "quiz": {
      "prompt": "（　　）時計[とけい]はだれのですか。",
      "promptEn": "Whose watch is that?",
      "options": [
        "それ",
        "その",
        "ここ",
        "どれ"
      ],
      "correctIndex": 1,
      "explanation": "Because 時計 (watch) follows immediately, use the modifier その."
    },
    "formLabel": "Form of Word",
    "verbForm": "この・その・あの・どの + Noun",
    "exercises": [
      {
        "jp": "この本はとてもおもしろいです。",
        "en": "This book is very interesting.",
        "ur": "یہ کتاب بہت دلچسپ ہے۔",
        "sd": "هي ڪتاب تمام دلچسپ آهي.",
        "kind": "exercise"
      },
      {
        "jp": "どの人が田中さんですか。",
        "en": "Which person is Mr. Tanaka?",
        "ur": "تاناکا صاحب کون سے شخص ہیں؟",
        "sd": "تاناڪا صاحب ڪهڙو ماڻهو آهي؟",
        "kind": "exercise"
      },
      {
        "jp": "そのかばんは私のです。",
        "en": "That bag is mine.",
        "ur": "وہ بیگ میرا ہے۔",
        "sd": "اهو ٿيلهو منهنجو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "あの人は先生です。",
        "en": "That person over there is a teacher.",
        "ur": "وہ سامنے والا شخص استاد ہے۔",
        "sd": "هو پري وارو ماڻهو استاد آهي.",
        "kind": "homework"
      },
      {
        "jp": "このコーヒーはおいしいです。",
        "en": "This coffee is delicious.",
        "ur": "یہ کافی مزیدار ہے۔",
        "sd": "هيءَ ڪافي لذيذ آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-18",
    "level": "N5",
    "lessonNumber": 34,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "ここ / そこ / あそこ / どこ (koko / soko / asoko / doko)",
    "kana": "ここ・そこ・あそこ・どこ",
    "romaji": "koko / soko / asoko / doko",
    "meaning": "Here, there, over there, where",
    "category": "Copula & Existence",
    "formation": "ここ (here, where I am)\nそこ (there, near you)\nあそこ (over there, far from both)\nどこ (where?)",
    "explanation": "These four words point out PLACES using the exact same distance logic: ここ ('here' where I am), そこ ('there' near you), あそこ ('over there' away from both of us), and どこ ('where?'). Polite versions are こちら, そちら, あちら, and どちら.",
    "examples": [
      {
        "jp": "トイレはどこですか。",
        "romaji": "Toire wa doko desu ka.",
        "en": "Where is the restroom?",
        "ur": "واش روم کہاں ہے؟",
        "sd": "غسل خانو ڪٿي آهي؟"
      },
      {
        "jp": "あそこに銀行[ぎんこう]があります。",
        "romaji": "Asoko ni ginkou ga arimasu.",
        "en": "There is a bank over there.",
        "ur": "وہاں دور ایک بینک ہے۔",
        "sd": "اتي پرڀرو هڪ بئنڪ آهي."
      },
      {
        "jp": "ここが私[わたし]の教室[きょうしつ]です。",
        "romaji": "Koko ga watashi no kyoushitsu desu.",
        "en": "Here is my classroom.",
        "ur": "یہاں میرا کلاس روم ہے۔",
        "sd": "هتي منهنجو ڪلاس روم آهي."
      },
      {
        "jp": "お国[くに]はどちらですか。",
        "romaji": "Okuni wa dochira desu ka.",
        "en": "Where are you from? (polite)",
        "ur": "آپ کا تعلق کس ملک سے ہے؟ (شائستہ)",
        "sd": "توهان ڪهڙي ملڪ کان آهيو؟ (مهذب)"
      }
    ],
    "quiz": {
      "prompt": "受付[うけつけ]は（　　）ですか。",
      "promptEn": "Where is the reception desk?",
      "options": [
        "だれ",
        "どれ",
        "どこ",
        "どの"
      ],
      "correctIndex": 2,
      "explanation": "どこ asks \"where\" for a location."
    },
    "formLabel": "Form of Word",
    "verbForm": "Location Pronoun\nここ・そこ・あそこ・どこ",
    "exercises": [
      {
        "jp": "トイレはどこですか。",
        "en": "Where is the restroom?",
        "ur": "واش روم کہاں ہے؟",
        "sd": "غسل خانو ڪٿي آهي؟",
        "kind": "exercise"
      },
      {
        "jp": "あそこに銀行があります。",
        "en": "There is a bank over there.",
        "ur": "وہاں سامنے بینک ہے۔",
        "sd": "اتي سامهون بينڪ آهي.",
        "kind": "exercise"
      },
      {
        "jp": "ここは静かな公園です。",
        "en": "Here is a quiet park.",
        "ur": "یہاں ایک پرسکون پارک ہے۔",
        "sd": "هتي هڪ پرسڪون پارڪ آهي.",
        "kind": "exercise"
      },
      {
        "jp": "エレベーターはあそこです。",
        "en": "The elevator is over there.",
        "ur": "لفٹ وہاں ہے۔",
        "sd": "لفٽ اتي پري آهي.",
        "kind": "homework"
      },
      {
        "jp": "あなたの学校はどこですか。",
        "en": "Where is your school?",
        "ur": "آپ کا اسکول کہاں ہے؟",
        "sd": "توهان جو اسڪول ڪٿي آهي؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-23",
    "level": "N5",
    "lessonNumber": 35,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "い-形容詞 (i-adjective)",
    "kana": "〜い / 〜くない / 〜かった",
    "romaji": "~i / ~kunai / ~katta",
    "meaning": "Conjugating i-adjectives (present, negative, past)",
    "category": "Adjectives & Modifiers",
    "formation": "Present: [Stem]い + です\nNegative: [Stem]くないです\nPast: [Stem]かったです\nPast Negative: [Stem]くなかったです",
    "explanation": "い-adjectives change their own ending to show negative or past tense — just drop the final い and add くない ('not ~'), かった ('was ~'), or くなかった ('wasn't ~'), keeping です at the end for politeness. One famous exception: いい (good) becomes よくない and よかった!",
    "examples": [
      {
        "jp": "昨日[きのう]の映画[えいが]はとてもおもしろかったです。",
        "romaji": "Kinou no eiga wa totemo omoshirokatta desu.",
        "en": "Yesterday’s movie was very interesting.",
        "ur": "کل کی فلم بہت دلچسپ تھی۔",
        "sd": "ڪالھ واري فلم تمام دلچسپ هئي."
      },
      {
        "jp": "このテストは難[むずか]しくないです。",
        "romaji": "Kono tesuto wa muzukashikunai desu.",
        "en": "This test is not difficult.",
        "ur": "یہ امتحان مشکل نہیں ہے۔",
        "sd": "هي امتحان ڏکيو ناهي."
      },
      {
        "jp": "今日[きょう]はとても暑[あつ]いです。",
        "romaji": "Kyou wa totemo atsui desu.",
        "en": "Today is very hot.",
        "ur": "آج بہت گرمی ہے۔",
        "sd": "اڄ تمام گهڻي گرمي آهي."
      },
      {
        "jp": "昨日[きのう]の天気[てんき]はよかったです。",
        "romaji": "Kinou no tenki wa yokatta desu.",
        "en": "Yesterday's weather was good.",
        "ur": "کل کا موسم اچھا تھا۔",
        "sd": "ڪالھ جو موسم سٺو هو."
      }
    ],
    "quiz": {
      "prompt": "先週[せんしゅう]はあまり（　　）です。",
      "promptEn": "Last week was not very cold.",
      "options": [
        "寒くない",
        "寒かった",
        "寒くなかった",
        "寒いじゃなかった"
      ],
      "correctIndex": 2,
      "explanation": "Past negative of 寒い (cold) is 寒くなかった."
    },
    "formLabel": "Form of Word",
    "verbForm": "い-Adjective Stem (keep い)\nい-Adjective Stem + くない・かった",
    "exercises": [
      {
        "jp": "昨日の映画はとてもおもしろかったです。",
        "en": "Yesterday's movie was very interesting.",
        "ur": "کل کی فلم بہت دلچسپ تھی۔",
        "sd": "ڪالھ واري فلم تمام دلچسپ هئي.",
        "kind": "exercise"
      },
      {
        "jp": "このテストは難しくないです。",
        "en": "This test is not difficult.",
        "ur": "یہ ٹیسٹ مشکل نہیں ہے۔",
        "sd": "هي ٽيسٽ ڏکيو ناهي.",
        "kind": "exercise"
      },
      {
        "jp": "今日はとても暑いです。",
        "en": "Today is very hot.",
        "ur": "آج بہت گرمی ہے۔",
        "sd": "اڄ تمام گرمي آهي.",
        "kind": "exercise"
      },
      {
        "jp": "昨日の天気はよかったです。",
        "en": "Yesterday's weather was good.",
        "ur": "کل کا موسم اچھا تھا۔",
        "sd": "ڪالھ جو موسم سٺو هو.",
        "kind": "homework"
      },
      {
        "jp": "あの店はあまり高くなかったです。",
        "en": "That shop was not very expensive.",
        "ur": "وہ دکان زیادہ مہنگی نہیں تھی۔",
        "sd": "اهو دڪان گهڻو مهانگو نه هو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-24",
    "level": "N5",
    "lessonNumber": 36,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "な-形容詞 (na-adjective)",
    "kana": "〜な / 〜じゃない / 〜だった",
    "romaji": "~na / ~ja nai / ~datta",
    "meaning": "Conjugating na-adjectives (modifying nouns & predicates)",
    "category": "Adjectives & Modifiers",
    "formation": "Before Noun: [Stem] + な + Noun\nPresent: [Stem] + です / ではありません\nPast: [Stem] + でした / ではありませんでした",
    "explanation": "な-adjectives (like 静か 'quiet', 有名 'famous', 好き 'liked') conjugate just like nouns! When sitting at the end of a sentence, use です / ではありません / でした / ではありませんでした (never くない!). Only add な when putting the adjective directly before a noun, like 静かな町 ('a quiet town').",
    "examples": [
      {
        "jp": "奈良[なら]は静[しず]かな町[まち]です。",
        "romaji": "Nara wa shizuka na machi desu.",
        "en": "Nara is a quiet town.",
        "ur": "نارا ایک پرسکون شہر ہے۔",
        "sd": "نارا هڪ پرسڪون شهر آهي."
      },
      {
        "jp": "昨日[きのう]は暇[ひま]ではありませんでした。",
        "romaji": "Kinou wa hima dewa arimasen deshita.",
        "en": "I was not free yesterday.",
        "ur": "کل میں فارغ نہیں تھا۔",
        "sd": "ڪالھ مان واندو نه هوس."
      },
      {
        "jp": "この町[まち]はとても便利[べんり]です。",
        "romaji": "Kono machi wa totemo benri desu.",
        "en": "This town is very convenient.",
        "ur": "یہ شہر بہت آسان اور سہولت والا ہے۔",
        "sd": "هي شهر تمام سهولتن وارو آهي."
      },
      {
        "jp": "田中[たなか]さんは親切[しんせつ]な人[ひと]です。",
        "romaji": "Tanaka-san wa shinsetsu na hito desu.",
        "en": "Mr. Tanaka is a kind person.",
        "ur": "تاناکا صاحب مہربان انسان ہیں۔",
        "sd": "تاناڪا صاحب مهربان ماڻهو آهي."
      }
    ],
    "quiz": {
      "prompt": "この町[まち]は（　　）人[ひと]が多[おお]いです。",
      "promptEn": "There are many kind people in this town.",
      "options": [
        "親切",
        "親切な",
        "親切い",
        "親切の"
      ],
      "correctIndex": 1,
      "explanation": "親切 is a na-adjective, so it requires な before a noun (人)."
    },
    "formLabel": "Form of Word",
    "verbForm": "な-Adjective Stem + な\nな-Adjective Stem + です",
    "exercises": [
      {
        "jp": "奈良は静かな町です。",
        "en": "Nara is a quiet town.",
        "ur": "نارا ایک پرسکون شہر ہے۔",
        "sd": "نارا هڪ پرسڪون شهر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "昨日は暇ではありませんでした。",
        "en": "I was not free yesterday.",
        "ur": "کل میں فارغ نہیں تھا۔",
        "sd": "ڪالھ مان واندو نه هوس.",
        "kind": "exercise"
      },
      {
        "jp": "この町はとても便利です。",
        "en": "This town is very convenient.",
        "ur": "یہ شہر بہت سہولت والا ہے۔",
        "sd": "هي شهر تمام سهولتن وارو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "田中さんは親切な人です。",
        "en": "Mr. Tanaka is a kind person.",
        "ur": "تاناکا صاحب مہربان انسان ہیں۔",
        "sd": "تاناڪا صاحب مهربان ماڻهو آهي.",
        "kind": "homework"
      },
      {
        "jp": "この公園はとてもきれいです。",
        "en": "This park is very clean and pretty.",
        "ur": "یہ پارک بہت خوبصورت اور صاف ہے۔",
        "sd": "هي پارڪ تمام سهڻو ۽ صاف آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r37",
    "level": "N5",
    "lessonNumber": 37,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "形容詞 (adjective modification)",
    "kana": "形容詞[けいようし]の修飾[しゅうしょく]",
    "romaji": "adjective modification",
    "meaning": "Modifying nouns with い-adjectives & な-adjectives",
    "category": "Adjectives & Modifiers",
    "formation": "い-Adjective + Noun (no extra word)\nな-Adjective + な + Noun\nどんな + Noun (what kind of ~?)",
    "explanation": "When placing an adjective directly in front of a noun, follow one simple rule: い-adjectives attach directly (大きい家 'a big house'), while な-adjectives MUST take な in between (きれいな花 'a pretty flower'). Care must be taken with きれい (pretty) and 嫌い (dislike) — they end in い but are actually な-adjectives!",
    "examples": [
      {
        "jp": "京都[きょうと]は静[しず]かで有名[ゆうめい]な町[まち]です。",
        "romaji": "Kyouto wa shizuka de yuumei na machi desu.",
        "en": "Kyoto is a quiet and famous town.",
        "ur": "کیوٹو ایک پرسکون اور مشہور شہر ہے۔",
        "sd": "ڪيوٽو هڪ پرسڪون ۽ مشهور شهر آهي."
      },
      {
        "jp": "昨日[きのう]、面白[おもしろ]い本[ほん]を買[か]いました。",
        "romaji": "Kinou, omoshiroi hon o kaimashita.",
        "en": "Yesterday I bought an interesting book.",
        "ur": "کل میں نے ایک دلچسپ کتاب خریدی۔",
        "sd": "ڪالھ مون هڪ دلچسپ ڪتاب خريد ڪيو."
      },
      {
        "jp": "東京[とうきょう]はにぎやかで便利[べんり]な町[まち]です。",
        "romaji": "Toukyou wa nigiyaka de benri na machi desu.",
        "en": "Tokyo is a lively and convenient city.",
        "ur": "ٹوکیو ایک رونق والا اور آسان شہر ہے۔",
        "sd": "ٽوڪيو هڪ رونق ۽ سهولت وارو شهر آهي."
      },
      {
        "jp": "駅[えき]の近[ちか]くに高[たか]いビルがあります。",
        "romaji": "Eki no chikaku ni takai biru ga arimasu.",
        "en": "There is a tall building near the station.",
        "ur": "اسٹیشن کے قریب ایک اونچی عمارت ہے۔",
        "sd": "اسٽيشن جي ويجهو هڪ اوچي عمارت آهي."
      }
    ],
    "quiz": {
      "prompt": "親切[しんせつ]（　　）先生[せんせい]に教[おし]えてもらいました。",
      "promptEn": "A kind teacher taught me.",
      "options": [
        "い",
        "な",
        "の",
        "だ"
      ],
      "correctIndex": 1,
      "explanation": "親切 (kind) is a な-adjective, so it takes な before a noun (親切な先生)."
    },
    "formLabel": "Form of Word",
    "verbForm": "い-Adjective + Noun\nな-Adjective + な + Noun",
    "exercises": [
      {
        "jp": "昨日おもしろい本を買いました。",
        "en": "Yesterday I bought an interesting book.",
        "ur": "کل میں نے ایک دلچسپ کتاب خریدی۔",
        "sd": "ڪالھ مون هڪ دلچسپ ڪتاب خريد ڪيو.",
        "kind": "exercise"
      },
      {
        "jp": "京都は静かで有名な町です。",
        "en": "Kyoto is a quiet and famous town.",
        "ur": "کیوٹو ایک پرسکون اور مشہور شہر ہے۔",
        "sd": "ڪيوٽو هڪ پرسڪون ۽ مشهور شهر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "駅の近くに高いビルがあります。",
        "en": "There is a tall building near the station.",
        "ur": "اسٹیشن کے قریب ایک اونچی عمارت ہے۔",
        "sd": "اسٽيشن ويجهو هڪ اوچي عمارت آهي.",
        "kind": "exercise"
      },
      {
        "jp": "新しい靴を買いたいです。",
        "en": "I want to buy new shoes.",
        "ur": "میں نئے جوتے خریدنا چاہتا ہوں۔",
        "sd": "مان نوان بوٽ خريدڻ چاهيان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "きれいな花を買いました。",
        "en": "I bought pretty flowers.",
        "ur": "میں نے خوبصورت پھول خریدے۔",
        "sd": "مون سهڻا گل خريد ڪيا.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-02",
    "level": "N5",
    "lessonNumber": 38,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "名詞 が 形容詞 (noun ga adjective)",
    "kana": "名詞[めいし] ＋ が ＋ 形容詞[けいようし]",
    "romaji": "noun ga adjective",
    "meaning": "Noun が Adjective (preferences, skills & attributes)",
    "category": "Particles",
    "formation": "Person は + Thing が + 好き / 嫌い / 上手 / 下手 / ほしい\nSubject は + Part が + い-Adj / な-Adj (traits)",
    "explanation": "When talking about what someone likes (好き), dislikes (嫌い), is good/bad at (上手・下手), or wants (ほしい), Japanese uses an adjective instead of a verb — so mark the target with が (never を!), e.g. 私は音楽が好きです ('I like music'). It also describes body/place traits like ゾウは鼻が長いです ('Elephants have long trunks').",
    "examples": [
      {
        "jp": "私[わたし]は音楽[おんがく]が好[す]きです。",
        "romaji": "Watashi wa ongaku ga suki desu.",
        "en": "I like music.",
        "ur": "مجھے موسیقی پسند ہے۔",
        "sd": "مون کي موسيقي پسند آهي."
      },
      {
        "jp": "ゾウは鼻[はな]が長[なが]いです。",
        "romaji": "Zou wa hana ga nagai desu.",
        "en": "Elephants have long trunks.",
        "ur": "ہاتھی کی سونڈ لمبی ہوتی ہے۔",
        "sd": "هاٿيءَ جي سونڍ ڊگهي هوندي آهي."
      },
      {
        "jp": "田中[たなか]さんは料理[りょうり]が上手[じょうず]です。",
        "romaji": "Tanaka-san wa ryouri ga jouzu desu.",
        "en": "Mr. Tanaka is good at cooking.",
        "ur": "تاناکا صاحب کھانا پکانے میں ماہر ہیں۔",
        "sd": "تاناڪا صاحب کاڌو پچائڻ ۾ ماهر آهي."
      },
      {
        "jp": "新しいパソコンがほしいです。",
        "romaji": "Atarashii pasokon ga hoshii desu.",
        "en": "I want a new computer.",
        "ur": "مجھے ایک نیا کمپیوٹر چاہیے۔",
        "sd": "مون کي هڪ نئون ڪمپيوٽر گهرجي."
      }
    ],
    "quiz": {
      "prompt": "鈴木[すずき]さんはテニス（　　）上手[じょうず]です。",
      "promptEn": "Suzuki-san is good at tennis.",
      "options": [
        "を",
        "に",
        "が",
        "で"
      ],
      "correctIndex": 2,
      "explanation": "Adjectives of skill and preference like 上手 (good at) and 好き (like) take が."
    },
    "formLabel": "Form of Word",
    "verbForm": "Topic は + Noun が + Adjective",
    "exercises": [
      {
        "jp": "私は音楽が好きです。",
        "en": "I like music.",
        "ur": "مجھے موسیقی پسند ہے۔",
        "sd": "مون کي موسيقي پسند آهي.",
        "kind": "exercise"
      },
      {
        "jp": "田中さんは料理が上手です。",
        "en": "Mr. Tanaka is good at cooking.",
        "ur": "تاناکا صاحب کھانا پکانے میں ماہر ہیں۔",
        "sd": "تاناڪا صاحب رڌ پچاءُ ۾ ماهر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "新しいパソコンがほしいです。",
        "en": "I want a new laptop/computer.",
        "ur": "مجھے نیا کمپیوٹر چاہیے۔",
        "sd": "مون کي نئون ڪمپيوٽر گهرجي.",
        "kind": "exercise"
      },
      {
        "jp": "私はコーヒーが嫌いです。",
        "en": "I dislike coffee.",
        "ur": "مجھے کافی ناپسند ہے۔",
        "sd": "مون کي ڪافي ناپسند آهي.",
        "kind": "homework"
      },
      {
        "jp": "妹は背が高いです。",
        "en": "My younger sister is tall.",
        "ur": "میری چھوٹی بہن لمبی ہے۔",
        "sd": "منهنجي ننڍي ڀيڻ قد ۾ وڏي آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-46",
    "level": "N5",
    "lessonNumber": 39,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "から / ので (reason / \"because\")",
    "kana": "〜から・〜ので",
    "romaji": "kara / node",
    "meaning": "Because ~, so ~ (reason & cause)",
    "category": "Connectors & Sentence Enders",
    "formation": "Reason + から + Result\nReason (Verb・い-Adj Plain / な-Adj・Noun + な) + ので + Result",
    "explanation": "Put から after a reason to say 'because...' or 'so...' — like 雨が降っていますから、傘を持っていきます ('Because it's raining, I'll take an umbrella'). ので works the same way but sounds softer and more polite when giving an excuse (remember to add な after a noun or な-adjective: 日曜日なので).",
    "examples": [
      {
        "jp": "雨[あめ]が降[ふ]っていますから、傘[かさ]を持[も]っていきます。",
        "romaji": "Ame ga futte imasu kara, kasa o motte ikimasu.",
        "en": "Because it is raining, I'll take an umbrella.",
        "ur": "بارش ہو رہی ہے اس لیے میں چھتری لے کر جاؤں گا۔",
        "sd": "برسات پئجي رهي آهي ان ڪري مان ڇٽي کڻي ويندس."
      },
      {
        "jp": "今日[きょう]は日曜日[にちようび]なので、学校[がっこう]は休[やす]みです。",
        "romaji": "Kyou wa nichiyoubi nanode, gakkou wa yasumi desu.",
        "en": "Since today is Sunday, school is closed.",
        "ur": "چونکہ آج اتوار ہے، اسکول کی چھٹی ہے۔",
        "sd": "جيئن ته اڄ آچر آهي، اسڪول بند آهي."
      },
      {
        "jp": "時間[じかん]がありませんから、タクシーで行[い]きましょう。",
        "romaji": "Jikan ga arimasen kara, takushii de ikimashou.",
        "en": "Because we don't have time, let's go by taxi.",
        "ur": "کیونکہ وقت نہیں ہے، اس لیے ٹیکسی سے چلتے ہیں۔",
        "sd": "ڇاڪاڻ ته وقت ناهي، تنهنڪري ٽيڪسيءَ ۾ هلون."
      },
      {
        "jp": "駅[えき]から近[ちか]いので、とても便利[べんり]です。",
        "romaji": "Eki kara chikai node, totemo benri desu.",
        "en": "Since it is close to the station, it is very convenient.",
        "ur": "کیونکہ یہ اسٹیشن کے قریب ہے، اس لیے بہت سہولت والا ہے۔",
        "sd": "ڇاڪاڻ ته اسٽيشن کان ويجهو آهي، تنهنڪري تمام سهولتمند آهي."
      }
    ],
    "quiz": {
      "prompt": "時間[じかん]がない（　　）、タクシーで行[い]きましょう。",
      "promptEn": "Since there is no time, let's go by taxi.",
      "options": [
        "ので",
        "のに",
        "ても",
        "ながら"
      ],
      "correctIndex": 0,
      "explanation": "ので attaches to plain form ない to mean 'since / because'."
    },
    "formLabel": "Form of Word",
    "verbForm": "Clause + から\nPlain (+ な) + ので",
    "exercises": [
      {
        "jp": "雨が降っていますから、家で休みます。",
        "en": "Because it is raining, I will rest at home.",
        "ur": "کیونکہ بارش ہو رہی ہے، میں گھر پر آرام کروں گا۔",
        "sd": "ڇاڪاڻ ته برسات پئي پوي، مان گهر ۾ آرام ڪندس.",
        "kind": "exercise"
      },
      {
        "jp": "今日は日曜日なので、会社は休みです。",
        "en": "Since today is Sunday, the company is closed.",
        "ur": "کیونکہ آج اتوار ہے، دفتر کی چھٹی ہے۔",
        "sd": "ڇاڪاڻ ته اڄ آچر آهي، آفيس بند آهي.",
        "kind": "exercise"
      },
      {
        "jp": "寒いから、窓を閉めてください。",
        "en": "Because it's cold, please close the window.",
        "ur": "کیونکہ سردی ہے، براہِ کرم کھڑکی بند کر دیں۔",
        "sd": "ڇاڪاڻ ته ٿڌ آهي، مهرباني ڪري دري بند ڪريو.",
        "kind": "exercise"
      },
      {
        "jp": "病気なので、今日は学校を休みます。",
        "en": "Since I am sick, I will take the day off school today.",
        "ur": "کیونکہ میں بیمار ہوں، آج اسکول سے چھٹی کروں گا۔",
        "sd": "ڇاڪاڻ ته مان بيمار آهيان، اڄ اسڪول کان موڪل ڪندس.",
        "kind": "homework"
      },
      {
        "jp": "時間がありますから、歩いていきましょう。",
        "en": "Because we have time, let's walk there.",
        "ur": "کیونکہ ہمارے پاس وقت ہے، چلیں پیدل چلتے ہیں۔",
        "sd": "ڇاڪاڻ ته اسان وٽ وقت آهي، هلون پنڌ هلئون.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-25",
    "level": "N5",
    "lessonNumber": 40,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "～て form (te-form)",
    "kana": "〜て形[けい]（動詞[どうし]の活用[かつよう]）",
    "romaji": "~te form",
    "meaning": "Te-form verb conjugation rules (Group 1, 2 & 3)",
    "category": "Verb Forms & Aspect",
    "formation": "Group 1: う・つ・る → って  |  む・ぶ・ぬ → んで\nGroup 1: く → いて (例外 行く→行って)  |  ぐ → いで  |  す → して\nGroup 2: drop る + て\nGroup 3: する → して  |  来る → きて",
    "explanation": "The て-form is Japan's Swiss-army verb shape! It doesn't carry tense by itself — instead it acts like a glue link so you can say 'Please do ~' (〜てください), 'is doing' (〜ています), 'Do A and then B', or ask permission (〜てもいいですか). Master these 5 sound patterns once and dozens of N5 & N4 grammar patterns unlock immediately.",
    "examples": [
      {
        "jp": "辞書[じしょ]を買[か]って、日本語[にほんご]を勉強[べんきょう]します。",
        "romaji": "Jisho o katte, Nihongo o benkyou shimasu.",
        "en": "I'll buy a dictionary and study Japanese.",
        "ur": "میں لغت خرید کر جاپانی پڑھوں گا۔",
        "sd": "مان ڊڪشنري خريد ڪري جاپاني پڙهندس."
      },
      {
        "jp": "明日[あした]、早[はや]く起[お]きてください。",
        "romaji": "Ashita, hayaku okite kudasai.",
        "en": "Please wake up early tomorrow.",
        "ur": "براہِ کرم کل جلدی اٹھیں۔",
        "sd": "مهرباني ڪري سڀاڻي سوير اٿجو."
      },
      {
        "jp": "駅[えき]で電車[でんしゃ]に乗[の]って、会社[かいしゃ]へ行[い]きます。",
        "romaji": "Eki de densha ni notte, kaisha e ikimasu.",
        "en": "I get on the train at the station and go to work.",
        "ur": "میں اسٹیشن سے ٹرین میں بیٹھ کر دفتر جاتا ہوں۔",
        "sd": "مان اسٽيشن تان ٽرين ۾ چڙهي آفيس وڃان ٿو."
      },
      {
        "jp": "本[ほん]を読[よ]んで、感想[かんそう]を書[か]きました。",
        "romaji": "Hon o yonde, kansou o kakimashita.",
        "en": "I read the book and wrote my impressions.",
        "ur": "میں نے کتاب پڑھ کر اپنے تاثرات لکھے۔",
        "sd": "مون ڪتاب پڙهي پنهنجا تاثر لکيا."
      }
    ],
    "quiz": {
      "prompt": "動詞[どうし]「行[い]く」のて形[けい]はどれですか。",
      "promptEn": "What is the te-form of 行く (iku)?",
      "options": [
        "いいて",
        "いって",
        "いんで",
        "いして"
      ],
      "correctIndex": 1,
      "explanation": "行く is the famous exception for く verbs: 行く → 行って (not いいて)."
    },
    "verbForm": "Group 1: って・んで・いて・いで・して\nGroup 2: stem + て\nGroup 3: して・きて",
    "exercises": [
      {
        "jp": "本を買って、家に帰りました。",
        "en": "I bought a book and went home.",
        "ur": "میں نے کتاب خریدی اور گھر واپس گیا۔",
        "sd": "مون ڪتاب خريد ڪيو ۽ گهر موٽي آيس.",
        "kind": "exercise"
      },
      {
        "jp": "手を洗って、朝ごはんを食べます。",
        "en": "I wash my hands and eat breakfast.",
        "ur": "میں ہاتھ دھو کر ناشتہ کرتا ہوں۔",
        "sd": "مان هٿ ڌوئي ناشتو ڪريان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "駅へ行って、切符を買います。",
        "en": "I go to the station and buy a ticket.",
        "ur": "میں اسٹیشن جا کر ٹکٹ خریدتا ہوں۔",
        "sd": "مان اسٽيشن وڃي ٽڪيٽ خريد ڪريان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "音楽を聞いて、部屋を掃除しました。",
        "en": "I listened to music and cleaned my room.",
        "ur": "میں نے موسیقی سن کر کمرے کی صفائی کی۔",
        "sd": "مون موسيقي ٻڌي ڪمرو صاف ڪيو.",
        "kind": "homework"
      },
      {
        "jp": "コーヒーを飲んで、仕事を始めます。",
        "en": "I drink coffee and start working.",
        "ur": "میں کافی پی کر کام شروع کرتا ہوں۔",
        "sd": "مان ڪافي پي ڪم شروع ڪريان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-27",
    "level": "N5",
    "lessonNumber": 41,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "～てください (-te kudasai)",
    "kana": "〜てください",
    "romaji": "~te kudasai",
    "meaning": "Please do ~",
    "category": "Requests & Obligations",
    "formation": "Verb て-form + ください",
    "explanation": "Put ください right after any て-form verb to politely ask someone to do something — 'Please write your name' (書いてください) or 'Please speak slowly' (ゆっくり話してください). Think of it as the polite everyday way to make a friendly request or give helpful instructions.",
    "examples": [
      {
        "jp": "ここに名前[なまえ]を書[か]いてください。",
        "romaji": "Koko ni namae o kaite kudasai.",
        "en": "Please write your name here.",
        "ur": "براہِ کرم یہاں اپنا نام لکھیں۔",
        "sd": "مهرباني ڪري هتي پنهنجو نالو لکو."
      },
      {
        "jp": "もう少[すこ]しゆっくり話[はな]してください。",
        "romaji": "Mou sukoshi yukkuri hanashite kudasai.",
        "en": "Please speak a little more slowly.",
        "ur": "براہِ کرم ذرا آہستہ بولیں۔",
        "sd": "مهرباني ڪري ٿورو آهستي ڳالهايو."
      },
      {
        "jp": "ちょっと待[ま]ってください。",
        "romaji": "Chotto matte kudasai.",
        "en": "Please wait a moment.",
        "ur": "براہِ کرم ذرا انتظار کیجیے۔",
        "sd": "مهرباني ڪري ٿورو انتظار ڪريو."
      },
      {
        "jp": "窓[まど]を開[あ]けてください。",
        "romaji": "Mado o akete kudasai.",
        "en": "Please open the window.",
        "ur": "براہِ کرم کھڑکی کھول دیجیے۔",
        "sd": "مهرباني ڪري دري کولي ڇڏيو."
      }
    ],
    "quiz": {
      "prompt": "暑[あつ]いですから、窓[まど]を（　　）ください。",
      "promptEn": "Since it is hot, please open the window.",
      "options": [
        "開ける",
        "開けて",
        "開けって",
        "開いた"
      ],
      "correctIndex": 1,
      "explanation": "開ける is an Ichidan (ru-verb), so its te-form is 開けて."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "ここに名前を書いてください。",
        "en": "Please write your name here.",
        "ur": "براہِ کرم یہاں اپنا نام لکھیے۔",
        "sd": "مهرباني ڪري هتي پنهنجو نالو لکو.",
        "kind": "exercise"
      },
      {
        "jp": "もう少しゆっくり話してください。",
        "en": "Please speak a little more slowly.",
        "ur": "براہِ کرم تھوڑا اور آہستہ بولیے۔",
        "sd": "مهرباني ڪري ٿورو وڌيڪ آهستي ڳالهايو.",
        "kind": "exercise"
      },
      {
        "jp": "ちょっと待ってください。",
        "en": "Please wait a moment.",
        "ur": "براہِ کرم ذرا انتظار کریں۔",
        "sd": "مهرباني ڪري ٿورو ترسو.",
        "kind": "exercise"
      },
      {
        "jp": "ドアを閉めてください。",
        "en": "Please close the door.",
        "ur": "براہِ کرم دروازہ بند کر دیں۔",
        "sd": "مهرباني ڪري دروازو بند ڪريو.",
        "kind": "homework"
      },
      {
        "jp": "この漢字を読んでください。",
        "en": "Please read this kanji.",
        "ur": "براہِ کرم یہ کانجی پڑھیے۔",
        "sd": "مهرباني ڪري هيءَ ڪانجي پڙهو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-29",
    "level": "N5",
    "lessonNumber": 42,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "～ています (-te imasu - present continuous)",
    "kana": "〜ています（進行中[しんこうちゅう]）",
    "romaji": "~te imasu (present continuous)",
    "meaning": "Is currently ~ing (action happening right now)",
    "category": "Verb Forms & Aspect",
    "formation": "Verb て-form + います (polite)\nVerb て-form + いる (plain)",
    "explanation": "Attach います to a て-form verb to describe an action happening right now ('is eating', 'is raining') — just like English '-ing'. Put it in the past (〜ていました) to say 'was doing'. In casual chat with friends, Japanese speakers often shorten ている to てる (食べてる).",
    "examples": [
      {
        "jp": "今[いま]、外[そと]で雨[あめ]が降[ふ]っています。",
        "romaji": "Ima, soto de ame ga futte imasu.",
        "en": "It is raining outside right now.",
        "ur": "اس وقت باہر بارش ہو رہی ہے۔",
        "sd": "هن وقت ٻاهر برسات پئجي رهي آهي."
      },
      {
        "jp": "兄[あに]は部屋[へや]で音楽[おんがく]を聞[き]いています。",
        "romaji": "Ani wa heya de ongaku o kiite imasu.",
        "en": "My older brother is listening to music in his room.",
        "ur": "میرا بڑا بھائی کمرے میں موسیقی سن رہا ہے۔",
        "sd": "منهنجو وڏو ڀاءُ ڪمري ۾ موسيقي ٻڌي رهيو آهي."
      },
      {
        "jp": "母[はは]は台所[だいどころ]で料理[りょうり]を作[つく]っています。",
        "romaji": "Haha wa daidokoro de ryouri o tsukutte imasu.",
        "en": "My mother is cooking in the kitchen.",
        "ur": "میری امّی باورچی خانے میں کھانا بنا رہی ہیں۔",
        "sd": "منهنجي امڙ رڌڻي ۾ ماني پچائي رهي آهي."
      },
      {
        "jp": "学生[がくせい]たちは教室[きょうしつ]で日本語[にほんご]を勉強[べんきょう]しています。",
        "romaji": "Gakuseitachi wa kyoushitsu de Nihongo o benkyou shite imasu.",
        "en": "The students are studying Japanese in the classroom.",
        "ur": "طلبہ کمرۂ جماعت میں جاپانی پڑھ رہے ہیں۔",
        "sd": "شاگرد ڪلاس روم ۾ جاپاني پڙهي رهيا آهن."
      }
    ],
    "quiz": {
      "prompt": "すみません、田中[たなか]さんは今[いま]電話[でんわ]で（　　）。",
      "promptEn": "Excuse me, Tanaka-san is talking on the phone right now.",
      "options": [
        "話[はな]します",
        "話[はな]しています",
        "話[はな]しました",
        "話[はな]してください"
      ],
      "correctIndex": 1,
      "explanation": "An action happening right now uses Verbて + います (話しています)."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "今、雨が降っています。",
        "en": "It is raining right now.",
        "ur": "ابھی بارش ہو رہی ہے۔",
        "sd": "هاڻي برسات پئي پوي.",
        "kind": "exercise"
      },
      {
        "jp": "兄は部屋で音楽を聞いています。",
        "en": "My older brother is listening to music in his room.",
        "ur": "بڑے بھائی کمرے میں موسیقی سن رہے ہیں۔",
        "sd": "منهنجو وڏو ڀاءُ ڪمري ۾ موسيقي ٻڌي رهيو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "田中さんは電話をかけています。",
        "en": "Mr. Tanaka is making a phone call.",
        "ur": "تاناکا صاحب فون پر بات کر رہے ہیں۔",
        "sd": "تاناڪا صاحب فون ڪري رهيو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "姉は今コーヒーを飲んでいます。",
        "en": "My older sister is drinking coffee right now.",
        "ur": "بڑی بہن ابھی کافی پی رہی ہیں۔",
        "sd": "منهنجي وڏي ڀيڻ هاڻي ڪافي پي رهي آهي.",
        "kind": "homework"
      },
      {
        "jp": "みんな図書館で本を読んでいます。",
        "en": "Everyone is reading books at the library.",
        "ur": "سب لوگ لائبریری میں کتابیں پڑھ رہے ہیں۔",
        "sd": "سڀ لائبريريءَ ۾ ڪتاب پڙهي رهيا آهن.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r43",
    "level": "N5",
    "lessonNumber": 43,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "Vて、Vます (V-te, V-masu)",
    "kana": "Vて、Vます（動作[どうさ]の連続[れんぞく]）",
    "romaji": "V-te, V-masu",
    "meaning": "Chaining consecutive verb actions (do A, then B)",
    "category": "Verb Forms & Aspect",
    "formation": "Verb₁ て-form + Verb₂ て-form + Verb₃ ます\nVerb₁ て-form + Verb₂ ます・ました",
    "explanation": "Chain two or more actions in exact time order by putting every verb before the last one into the て-form: 朝起きて、顔を洗って、ごはんを食べます ('I wake up, wash my face, and eat breakfast'). Notice that ONLY the final verb shows past, present, or negative tense — every て-form verb before it automatically shares that tense.",
    "examples": [
      {
        "jp": "毎朝[まいあさ]六時[ろくじ]に起[お]きて、シャワーを浴[あ]びて、朝[あさ]ごはんを食[た]べます。",
        "romaji": "Maiasa rokuji ni okite, shawaa o abite, asagohan o tabemasu.",
        "en": "Every morning I wake up at 6, take a shower, and eat breakfast.",
        "ur": "میں ہر صبح چھ بجے اٹھتا ہوں، نہاتا ہوں اور ناشتہ کرتا ہوں۔",
        "sd": "مان هر صبح ڇهين بجي اٿان ٿو، وهنجي ناشتو ڪندو آهيان."
      },
      {
        "jp": "昨日[きのう]は図書館[としょかん]へ行[い]って、本[ほん]を借[か]りました。",
        "romaji": "Kinou wa toshokan e itte, hon o karimashita.",
        "en": "Yesterday I went to the library and borrowed a book.",
        "ur": "کل میں لائبریری گیا اور کتاب ادھار لی۔",
        "sd": "ڪالھ مان لائبريري ويس ۽ ڪتاب اڌار کنيو."
      },
      {
        "jp": "仕事[しごと]が終[お]わって、スーパーで買い物[かいもの]をして、家[いえ]へ帰[かえ]りました。",
        "romaji": "Shigoto ga owatte, suupaa de kaimono o shite, ie e kaerimashita.",
        "en": "I finished work, shopped at the supermarket, and went home.",
        "ur": "کام ختم کر کے، سپر مارکیٹ سے خریداری کر کے گھر واپس آیا۔",
        "sd": "ڪم ختم ڪري، سپر مارڪيٽ تان خريداري ڪري، گهر موٽي آيس."
      },
      {
        "jp": "パソコンを開[ひら]いて、メールを書[か]きます。",
        "romaji": "Pasokon o hiraite, meeru o kakimasu.",
        "en": "I open my laptop and write an email.",
        "ur": "لیپ ٹاپ کھول کر ای میل لکھتا ہوں۔",
        "sd": "ليپ ٽاپ کولي اي ميل لکان ٿو."
      }
    ],
    "quiz": {
      "prompt": "スーパーで野菜[やさい]を（　　）、うちへ帰[かえ]りました。",
      "promptEn": "I bought vegetables at the supermarket and went home.",
      "options": [
        "買[か]います",
        "買[か]った",
        "買[か]って",
        "買[か]う"
      ],
      "correctIndex": 2,
      "explanation": "Sequential verbs before the final verb use the て-form (買って)."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "朝起きて、コーヒーを飲みます。",
        "en": "I wake up in the morning and drink coffee.",
        "ur": "صبح اٹھ کر کافی پیتا ہوں۔",
        "sd": "صبح جو اٿي ڪافي پيئان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "図書館へ行って、本を借りました。",
        "en": "I went to the library and borrowed a book.",
        "ur": "لائبریری جا کر کتاب ادھار لی۔",
        "sd": "لائبريري وڃي ڪتاب اڌار ورتو.",
        "kind": "exercise"
      },
      {
        "jp": "駅で降りて、バスに乗ります。",
        "en": "I get off at the station and take a bus.",
        "ur": "اسٹیشن پر اتر کر بس میں بیٹھتا ہوں۔",
        "sd": "اسٽيشن تي لهي بس ۾ چڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "シャワーを浴びて、早く寝ました。",
        "en": "I took a shower and went to bed early.",
        "ur": "نہا کر جلدی سو گیا۔",
        "sd": "وهنجي جلدي سمهي پيس.",
        "kind": "homework"
      },
      {
        "jp": "昼ごはんを食べて、公園を散歩します。",
        "en": "I eat lunch and take a walk in the park.",
        "ur": "دوپہر کا کھانا کھا کر پارک میں چہل قدمی کرتا ہوں۔",
        "sd": "منجهند جي ماني کائي پارڪ ۾ سير ڪريان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-30",
    "level": "N5",
    "lessonNumber": 44,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "～てもいい / ～てはいけない (-te mo ii / -te wa ikenai)",
    "kana": "〜てもいい・〜てはいけない",
    "romaji": "~te mo ii / ~te wa ikenai",
    "meaning": "Permission ('may I ~?') & prohibition ('must not ~')",
    "category": "Requests & Obligations",
    "formation": "Permission: Verb て-form + もいいです(か)\nProhibition: Verb て-form + はいけません",
    "explanation": "Ask or grant permission with Vて + もいいですか ('May I...? / It's okay to...'), and politely forbid something with Vて + はいけません ('You must not...'). Remember that は in はいけません is always pronounced 'wa'. To reply 'No, you mustn't', soften it in real life with すみません、ちょっと… rather than a blunt だめ.",
    "examples": [
      {
        "jp": "ここで写真[しゃしん]を撮[と]ってもいいですか。",
        "romaji": "Koko de shashin o totte mo ii desu ka.",
        "en": "May I take photos here?",
        "ur": "کیا میں یہاں تصویر کھینچ سکتا ہوں؟",
        "sd": "ڇا مان هتي فوٽو ڪڍي سگهان ٿو؟"
      },
      {
        "jp": "教室[きょうしつ]でたばこを吸[す]ってはいけません。",
        "romaji": "Kyoushitsu de tabako o sutte wa ikemasen.",
        "en": "You must not smoke in the classroom.",
        "ur": "کلاس روم میں سگریٹ نوشی کی اجازت نہیں ہے۔",
        "sd": "ڪلاس روم ۾ سگريٽ پيئڻ منع آهي."
      },
      {
        "jp": "ここに座[すわ]ってもいいですか。",
        "romaji": "Koko ni suwatte mo ii desu ka.",
        "en": "May I sit here?",
        "ur": "کیا میں یہاں بیٹھ سکتا ہوں؟",
        "sd": "ڇا مان هتي ويهي سگهان ٿو؟"
      },
      {
        "jp": "美術館[びじゅつかん]で絵[え]に触[さわ]ってはいけません。",
        "romaji": "Bijutsukan de e ni sawatte wa ikemasen.",
        "en": "You must not touch the paintings at the art museum.",
        "ur": "آرٹ میوزیم میں تصویروں کو چھونا منع ہے۔",
        "sd": "آرٽ ميوزيم ۾ تصويرن کي هٿ لائڻ منع آهي."
      }
    ],
    "quiz": {
      "prompt": "このペンを使[つか]っ（　　）いいですか。",
      "promptEn": "May I use this pen?",
      "options": [
        "ては",
        "ても",
        "たり",
        "てから"
      ],
      "correctIndex": 1,
      "explanation": "Vて + もいいですか asks permission ('May I ~?')."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "ここで写真を撮ってもいいですか。",
        "en": "May I take photos here?",
        "ur": "کیا میں یہاں تصویر کھینچ سکتا ہوں؟",
        "sd": "ڇا مان هتي فوٽو ڪڍي سگهان ٿو؟",
        "kind": "exercise"
      },
      {
        "jp": "教室で携帯を使ってはいけません。",
        "en": "You must not use your phone in the classroom.",
        "ur": "کلاس روم میں موبائل استعمال کرنا منع ہے۔",
        "sd": "ڪلاس روم ۾ موبائل استعمال ڪرڻ منع آهي.",
        "kind": "exercise"
      },
      {
        "jp": "このペンを使ってもいいですか。",
        "en": "May I use this pen?",
        "ur": "کیا میں یہ قلم استعمال کر سکتا ہوں؟",
        "sd": "ڇا مان هي قلم استعمال ڪري سگهان ٿو؟",
        "kind": "exercise"
      },
      {
        "jp": "図書館で大きい声で話してはいけません。",
        "en": "You must not talk loudly in the library.",
        "ur": "لائبریری میں اونچی آواز میں بات کرنا منع ہے۔",
        "sd": "لائبريريءَ ۾ وڏي آواز سان ڳالهائڻ منع آهي.",
        "kind": "homework"
      },
      {
        "jp": "窓を開けてもいいですか。",
        "en": "May I open the window?",
        "ur": "کیا میں کھڑکی کھول سکتا ہوں؟",
        "sd": "ڇا مان دري کولي سگهان ٿو؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-62",
    "level": "N5",
    "lessonNumber": 45,
    "unit": "Unit 3 · Demonstratives, Adjectives & Te-Form",
    "pattern": "もう～ました / まだ～ (mou ~mashita / mada ~)",
    "kana": "もう〜ました・まだ〜ていません",
    "romaji": "mou ~mashita / mada ~te imasen",
    "meaning": "Already did ~ (もう〜ました) vs Not yet (まだ〜ていません)",
    "category": "Time & Sequence",
    "formation": "Already done: もう + Verb ました\nNot yet: まだ + Verb ていません",
    "explanation": "Pair もう ('already') with the past tense ました to ask or confirm if something is done: もう食べましたか ('Have you eaten yet?'). To reply 'No, not yet', DON'T say 食べませんでした — always use まだ〜ていません ('I haven't eaten yet') to show the action still hasn't happened up to now!",
    "examples": [
      {
        "jp": "もう昼[ひる]ごはんを食[た]べましたか。— いいえ、まだ食[た]べていません。",
        "romaji": "Mou hirugohan o tabemashita ka. — Iie, mada tabete imasen.",
        "en": "Have you eaten lunch yet? — No, I haven't eaten yet.",
        "ur": "کیا آپ دوپہر کا کھانا کھا چکے ہیں؟ — نہیں، ابھی نہیں کھایا۔",
        "sd": "ڇا توهان منجهند جي ماني کائي ڇڏي آهي؟ — نه، اڃا ناهي کاڌي."
      },
      {
        "jp": "レポートはもう出[だ]しました。",
        "romaji": "Repooto wa mou dashimashita.",
        "en": "I have already submitted the report.",
        "ur": "میں رپورٹ پہلے ہی جمع کروا چکا ہوں۔",
        "sd": "مان رپورٽ اڳي ئي جمع ڪرائي چڪو آهيان."
      },
      {
        "jp": "宿題[しゅくだい]はもう終[お]わりましたか。— はい、もう終[お]わりました。",
        "romaji": "Shukudai wa mou owarimashita ka. — Hai, mou owarimashita.",
        "en": "Have you finished your homework yet? — Yes, I already finished it.",
        "ur": "کیا ہوم ورک ختم ہو گیا؟ — جی ہاں، پہلے ہی ختم ہو گیا۔",
        "sd": "ڇا هوم ورڪ ختم ٿي ويو؟ — ها، اڳي ئي ختم ٿي ويو."
      },
      {
        "jp": "田中[たなか]さんはまだ来[き]ていません。",
        "romaji": "Tanaka-san wa mada kite imasen.",
        "en": "Mr. Tanaka hasn't arrived yet.",
        "ur": "تاناکا صاحب ابھی تک نہیں آئے ہیں۔",
        "sd": "تاناڪا صاحب اڃا تائين ناهي آيو."
      }
    ],
    "quiz": {
      "prompt": "もう荷物[にもつ]を送[おく]りましたか。— いいえ、（　　）送[おく]っていません。",
      "promptEn": "Have you sent the package yet? — No, I haven't sent it yet.",
      "options": [
        "もう",
        "まだ",
        "よく",
        "とても"
      ],
      "correctIndex": 1,
      "explanation": "いいえ、まだ〜ていません means 'No, I haven't ~ yet'."
    },
    "verbForm": "た-form (past)\nて-form + いません",
    "exercises": [
      {
        "jp": "もう昼ごはんを食べましたか。",
        "en": "Have you eaten lunch yet?",
        "ur": "کیا آپ نے دوپہر کا کھانا کھا لیا؟",
        "sd": "ڇا توهان منجهند جي ماني کائي ورتي؟",
        "kind": "exercise"
      },
      {
        "jp": "いいえ、まだ食べていません。",
        "en": "No, I haven't eaten yet.",
        "ur": "نہیں، ابھی تک نہیں کھایا۔",
        "sd": "نه، اڃا تائين ناهي کاڌي.",
        "kind": "exercise"
      },
      {
        "jp": "レポートはもう出しました。",
        "en": "I have already submitted the report.",
        "ur": "میں نے رپورٹ پہلے ہی جمع کرا دی ہے۔",
        "sd": "مون رپورٽ اڳي ئي جمع ڪرائي ڇڏي آهي.",
        "kind": "exercise"
      },
      {
        "jp": "切符はまだ買っていません。",
        "en": "I haven't bought the ticket yet.",
        "ur": "میں نے ابھی تک ٹکٹ نہیں خریدا ہے۔",
        "sd": "مون اڃا تائين ٽڪيٽ ناهي خريد ڪيو.",
        "kind": "homework"
      },
      {
        "jp": "駅にもう着きましたか。",
        "en": "Have you arrived at the station already?",
        "ur": "کیا آپ اسٹیشن پہنچ چکے ہیں؟",
        "sd": "ڇا توهان اسٽيشن تي پهچي چڪا آهيو؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r46",
    "level": "N5",
    "lessonNumber": 46,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～ています (-te imasu - resultant state)",
    "kana": "〜ています（結果[けっか]の状態[じょうたい]）",
    "romaji": "~te imasu (resultant state)",
    "meaning": "Ongoing state resulting from a past action (know, live, married, wearing)",
    "category": "Verb Forms & Aspect",
    "formation": "State / Occupation / Habit Verb て-form + います",
    "explanation": "Besides ongoing actions ('is eating'), ています also describes ongoing RESULTS or everyday states — things like 'I live in Tokyo' (住んでいます), 'I am married' (結婚しています), 'I know him' (知っています), or 'I work at a bank' (働いています). Note the classic negative trap: 'I don't know' is 知りません (NOT 知っていません!).",
    "examples": [
      {
        "jp": "姉[あね]は東京[とうきょう]に住[す]んでいます。",
        "romaji": "Ane wa Toukyou ni sunde imasu.",
        "en": "My older sister lives in Tokyo.",
        "ur": "میری بڑی بہن ٹوکیو میں رہتی ہے۔",
        "sd": "منهنجي وڏي ڀيڻ ٽوڪيو ۾ رهي ٿي."
      },
      {
        "jp": "山田[やまだ]さんは眼鏡[めがね]をかけています。",
        "romaji": "Yamada-san wa megane o kakete imasu.",
        "en": "Mr. Yamada is wearing glasses.",
        "ur": "یامادا صاحب نے عینک لگائی ہوئی ہے۔",
        "sd": "يامادا صاحب چشمو پاتو آهي."
      },
      {
        "jp": "佐藤[さとう]さんは去年[きょねん]結婚[けっこん]して、今[いま]大阪[おおさか]に住[す]んでいます。",
        "romaji": "Satou-san wa kyonen kekkon shite, ima Oosaka ni sunde imasu.",
        "en": "Ms. Sato got married last year and now lives in Osaka.",
        "ur": "ساتو صاحبہ کی پچھلے سال شادی ہوئی اور اب وہ اوساکا میں رہتی ہیں۔",
        "sd": "ساتو صاحبه جي گذريل سال شادي ٿي ۽ هاڻي هوءَ اوساڪا ۾ رهي ٿي."
      },
      {
        "jp": "私[わたし]は銀行[ぎんこう]で働[はたら]いています。",
        "romaji": "Watashi wa ginkou de hataraite imasu.",
        "en": "I work at a bank.",
        "ur": "میں ایک بینک میں کام کرتا ہوں۔",
        "sd": "مان هڪ بينڪ ۾ ڪم ڪريان ٿو."
      }
    ],
    "quiz": {
      "prompt": "この人[ひと]の名前[なまえ]を（　　）か。— はい、知[し]っています。",
      "promptEn": "Do you know this person's name? — Yes, I know it.",
      "options": [
        "知[し]ります",
        "知[し]っています",
        "知[し]りました",
        "知[し]って"
      ],
      "correctIndex": 1,
      "explanation": "'To know' as a current state is 知っています (negative: 知りません)."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "姉は東京に住んでいます。",
        "en": "My older sister lives in Tokyo.",
        "ur": "میری بڑی بہن ٹوکیو میں رہتی ہیں۔",
        "sd": "منهنجي وڏي ڀيڻ ٽوڪيو ۾ رهي ٿي.",
        "kind": "exercise"
      },
      {
        "jp": "山田さんは眼鏡をかけています。",
        "en": "Mr. Yamada wears glasses.",
        "ur": "یامادا صاحب عینک لگاتے ہیں۔",
        "sd": "يامادا صاحب عينڪ پائيندو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "その電話番号を知っていますか。",
        "en": "Do you know that phone number?",
        "ur": "کیا آپ وہ فون نمبر جانتے ہیں؟",
        "sd": "ڇا توهان اهو فون نمبر ڄاڻو ٿا؟",
        "kind": "exercise"
      },
      {
        "jp": "父は病院で働いています。",
        "en": "My father works at a hospital.",
        "ur": "میرے والد اسپتال میں کام کرتے ہیں۔",
        "sd": "منهنجو پيءُ اسپتال ۾ ڪم ڪندو آهي.",
        "kind": "homework"
      },
      {
        "jp": "母は毎日日本語を教えています。",
        "en": "My mother teaches Japanese every day.",
        "ur": "میری امّی روزانہ جاپانی سکھاتی ہیں۔",
        "sd": "منهنجي امڙ روزانو جاپاني سيکاريندي آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-42",
    "level": "N5",
    "lessonNumber": 47,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～てから (-te kara)",
    "kana": "〜てから",
    "romaji": "~te kara",
    "meaning": "After doing ~ / Since doing ~",
    "category": "Time & Sequence",
    "formation": "Verb₁ て-form + から + Verb₂",
    "explanation": "Put から right after a て-form verb to mean 'AFTER doing A, I do B' — emphasizing that A must completely finish first before B happens: 仕事が終わってから、飲みに行きましょう ('After work finishes, let's go for a drink'). Notice you only use Vて+から once or twice in a sentence, unlike chaining multiple て-forms.",
    "examples": [
      {
        "jp": "仕事[しごと]が終[お]わってから、飲[の]みに行[い]きましょう。",
        "romaji": "Shigoto ga owatte kara, nomi ni ikimashou.",
        "en": "Let’s go for a drink after work finishes.",
        "ur": "کام ختم ہونے کے بعد چلیں کچھ پینے چلتے ہیں۔",
        "sd": "ڪم ختم ٿيڻ کان پوءِ هلو ڪجهه پيئڻ هلون."
      },
      {
        "jp": "家[いえ]に帰[かえ]ってから、宿題[しゅくだい]をしました。",
        "romaji": "Ie ni kaette kara, shukudai o shimashita.",
        "en": "After returning home, I did my homework.",
        "ur": "گھر واپس آنے کے بعد میں نے ہوم ورک کیا۔",
        "sd": "گهر واپس اچڻ کان پوءِ مون هوم ورڪ ڪيو."
      },
      {
        "jp": "昼[ひる]ごはんを食べ[た]てから、図書館[としょかん]へ行[い]きます。",
        "romaji": "Hirugohan o tabete kara, toshokan e ikimasu.",
        "en": "After eating lunch, I will go to the library.",
        "ur": "دوپہر کا کھانا کھانے کے بعد لائبریری جاؤں گا۔",
        "sd": "منجهند جي ماني کائڻ کان پوءِ لائبريري ويندس."
      },
      {
        "jp": "手[て]を洗[あら]ってから、食[た]べてください。",
        "romaji": "Te o aratte kara, tabete kudasai.",
        "en": "Please wash your hands before eating (lit. eat after washing hands).",
        "ur": "براہِ کرم ہاتھ دھونے کے بعد کھائیں۔",
        "sd": "مهرباني ڪري هٿ ڌوئڻ کان پوءِ کائو."
      }
    ],
    "quiz": {
      "prompt": "手[て]を（　　）から、ごはんを食[た]べます。",
      "promptEn": "I eat after washing my hands.",
      "options": [
        "洗う",
        "洗った",
        "洗って",
        "洗うて"
      ],
      "correctIndex": 2,
      "explanation": "〜てから attaches to the verb te-form (洗って)."
    },
    "verbForm": "て-form",
    "exercises": [
      {
        "jp": "仕事が終わってから、映画を見ます。",
        "en": "After work finishes, I will watch a movie.",
        "ur": "کام ختم ہونے کے بعد فلم دیکھوں گا۔",
        "sd": "ڪم ختم ٿيڻ کان پوءِ فلم ڏسندس.",
        "kind": "exercise"
      },
      {
        "jp": "家に帰ってから、宿題をしました。",
        "en": "After returning home, I did my homework.",
        "ur": "گھر واپس آنے کے بعد میں نے ہوم ورک کیا۔",
        "sd": "گهر موٽڻ کان پوءِ مون هوم ورک ڪيو.",
        "kind": "exercise"
      },
      {
        "jp": "朝ごはんを食べてから、出かけます。",
        "en": "After eating breakfast, I will go out.",
        "ur": "ناشتہ کرنے کے بعد باہر جاؤں گا۔",
        "sd": "ناشتو ڪرڻ کان پوءِ ٻاهر ويندس.",
        "kind": "exercise"
      },
      {
        "jp": "テストが終わってから、友達と遊びます。",
        "en": "After the test finishes, I'll hang out with friends.",
        "ur": "ٹیسٹ ختم ہونے کے بعد دوستوں کے ساتھ گھوموں گا۔",
        "sd": "ٽيسٽ ختم ٿيڻ کان پوءِ دوستن سان گڏ گهمندس.",
        "kind": "homework"
      },
      {
        "jp": "音楽を聞いてから、寝ました。",
        "en": "After listening to music, I went to sleep.",
        "ur": "موسیقی سننے کے بعد میں سو گیا۔",
        "sd": "موسيقي ٻڌڻ کان پوءِ مان سمهي پيس.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-36",
    "level": "N5",
    "lessonNumber": 48,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "Verb Stem + に 行く (verb stem + ni iku)",
    "kana": "〜にいく・くる・かえる",
    "romaji": "~ ni iku / kuru / kaeru",
    "meaning": "Go / come / return in order to ~",
    "category": "Desire, Intent & Ability",
    "formation": "Place へ + Verb ます-stem + に + 行く・来る・帰る\nPlace へ + Action Noun + に + 行く・来る・帰る",
    "explanation": "To say 'go/come/return somewhere TO do something', strip ます from the action verb (買い → 買います) or use a noun like 買い物 ('shopping'), add に, and finish with a movement verb (行く・来る・帰る) — e.g. デパートへ靴を買いに行きます ('go to the department store to buy shoes').",
    "examples": [
      {
        "jp": "デパートへ靴[くつ]を買[か]いに行[い]きます。",
        "romaji": "Depaato e kutsu o kai ni ikimasu.",
        "en": "I am going to the department store to buy shoes.",
        "ur": "میں جوتے خریدنے ڈیپارٹمنٹ اسٹور جا رہا ہوں۔",
        "sd": "مان بوٽ خريد ڪرڻ ڊپارٽمينٽ اسٽور وڃي رهيو آهيان."
      },
      {
        "jp": "友[とも]だちの家[いえ]へ遊[あそ]びに行[い]きました。",
        "romaji": "Tomodachi no ie e asobi ni ikimashita.",
        "en": "I went to my friend’s house to hang out.",
        "ur": "میں دوست کے گھر ملنے/گھومنے گیا تھا۔",
        "sd": "مان دوست جي گهر ملڻ ويو هوس."
      },
      {
        "jp": "日本[にほん]へ料理[りょうり]の勉強[べんきょう]に来[き]ました。",
        "romaji": "Nihon e ryouri no benkyou ni kimashita.",
        "en": "I came to Japan to study cooking.",
        "ur": "میں کھانا پکانے کی تعلیم حاصل کرنے جاپان آیا ہوں۔",
        "sd": "مان رڌ پچاءُ سکڻ لاءِ جاپان آيو آهيان."
      },
      {
        "jp": "郵便局[ゆうびんきょく]へ手紙[てがみ]を出[だ]しに行[い]きます。",
        "romaji": "Yuubinkyoku e tegami o dashi ni ikimasu.",
        "en": "I am going to the post office to mail a letter.",
        "ur": "میں خط پوسٹ کرنے ڈاک خانے جا رہا ہوں۔",
        "sd": "مان خط موڪلڻ لاءِ پوسٽ آفيس وڃان پيو."
      }
    ],
    "quiz": {
      "prompt": "週末[しゅうまつ]、映画[えいが]を（　　）行[い]きます。",
      "promptEn": "This weekend I am going to see a movie.",
      "options": [
        "見に",
        "見るに",
        "見てに",
        "見たに"
      ],
      "correctIndex": 0,
      "explanation": "Verb stem of 見る is 見, followed by に + 行きます."
    },
    "verbForm": "ます-stem\nAction Noun",
    "exercises": [
      {
        "jp": "デパートへ靴を買いに行きます。",
        "en": "I am going to the department store to buy shoes.",
        "ur": "میں ڈپارٹمنٹ اسٹور جوتے خریدنے جا رہا ہوں۔",
        "sd": "مان ڊپارٽمينٽ اسٽور بوٽ خريد ڪرڻ وڃان پيو.",
        "kind": "exercise"
      },
      {
        "jp": "友達の家へ遊びに行きました。",
        "en": "I went to my friend's house to hang out.",
        "ur": "میں دوست کے گھر ملنے/گھومنے گیا تھا۔",
        "sd": "مان دوست جي گهر گهمڻ ويس.",
        "kind": "exercise"
      },
      {
        "jp": "喫茶店へコーヒーを飲みに行きましょう。",
        "en": "Let's go to the café to drink coffee.",
        "ur": "چلیں کیفے کافی پینے چلتے ہیں۔",
        "sd": "هلون ڪيفي تي ڪافي پيئڻ هلئون.",
        "kind": "exercise"
      },
      {
        "jp": "図書館へ本を返しに行きます。",
        "en": "I'm going to the library to return a book.",
        "ur": "میں کتاب واپس کرنے لائبریری جا رہا ہوں۔",
        "sd": "مان ڪتاب موٽائڻ لائبريري وڃان پيو.",
        "kind": "homework"
      },
      {
        "jp": "駅へ友達を迎えに行きます。",
        "en": "I am going to the station to pick up my friend.",
        "ur": "میں دوست کو لینے اسٹیشن جا رہا ہوں۔",
        "sd": "مان دوست کي وٺڻ اسٽيشن وڃان پيو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-26",
    "level": "N5",
    "lessonNumber": 49,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～て form (te-form of adjectives and nouns)",
    "kana": "〜くて・〜で",
    "romaji": "~kute / ~de",
    "meaning": "And (joining two adjectives or nouns)",
    "category": "Adjectives & Modifiers",
    "formation": "い-Adjective (drop い) + くて + Adj₂\nな-Adjective / Noun + で + Adj₂ / Noun₂",
    "explanation": "Just like verbs use て-form to connect actions, adjectives and nouns have their own link forms for saying '...and...': swap the final い of an い-adjective for くて (広い → 広くて明るい 'spacious and bright'), and add で after a な-adjective or noun (親切で元気 'kind and energetic'). Tip: link two positives or two negatives smoothly — use が ('but') if contrasting positive and negative!",
    "examples": [
      {
        "jp": "この部屋[へや]は広[ひろ]くて明[あか]るいです。",
        "romaji": "Kono heya wa hirokute akarui desu.",
        "en": "This room is spacious and bright.",
        "ur": "یہ کمرہ کشادہ اور روشن ہے۔",
        "sd": "هي ڪمرو ويڪرو ۽ روشن آهي."
      },
      {
        "jp": "田中[たなか]さんは親切[しんせつ]で元気[げんき]です。",
        "romaji": "Tanaka-san wa shinsetsu de genki desu.",
        "en": "Mr. Tanaka is kind and energetic.",
        "ur": "تاناکا صاحب مہربان اور چست ہیں۔",
        "sd": "تاناڪا صاحب مهربان ۽ چست آهن."
      },
      {
        "jp": "このレストランは安[やす]くておいしいです。",
        "romaji": "Kono resutoran wa yasukute oishii desu.",
        "en": "This restaurant is cheap and delicious.",
        "ur": "یہ ریسٹورنٹ سستا اور مزیدار ہے۔",
        "sd": "هي ريسٽورنٽ سستو ۽ لذيذ آهي."
      },
      {
        "jp": "山田[やまだ]さんは日本人[にほんじん]で、英語[えいご]の先生[せんせい]です。",
        "romaji": "Yamada-san wa Nihonjin de, Eigo no sensei desu.",
        "en": "Mr. Yamada is Japanese and is an English teacher.",
        "ur": "یامادا صاحب جاپانی ہیں اور انگریزی کے استاد ہیں۔",
        "sd": "يامادا صاحب جاپاني آهي ۽ انگريزي جو استاد آهي."
      }
    ],
    "quiz": {
      "prompt": "このりんごは（　　）おいしいです。",
      "promptEn": "This apple is cheap and delicious.",
      "options": [
        "安いで",
        "安くて",
        "安い",
        "安く"
      ],
      "correctIndex": 1,
      "explanation": "To connect the i-adjective 安い to another adjective, replace い with くて."
    },
    "formLabel": "Form of Word",
    "verbForm": "い-Adj stem + くて\nな-Adj + で\nNoun + で",
    "exercises": [
      {
        "jp": "この部屋は広くて明るいです。",
        "en": "This room is spacious and bright.",
        "ur": "یہ کمرہ کشادہ اور روشن ہے۔",
        "sd": "هي ڪمرو کليل ۽ روشن آهي.",
        "kind": "exercise"
      },
      {
        "jp": "田中さんは親切で元気です。",
        "en": "Mr. Tanaka is kind and energetic.",
        "ur": "تاناکا صاحب مہربان اور توانا ہیں۔",
        "sd": "تاناڪا صاحب مهربان ۽ چست آهي.",
        "kind": "exercise"
      },
      {
        "jp": "このケーキは甘くておいしいです。",
        "en": "This cake is sweet and delicious.",
        "ur": "یہ کیک میٹھا اور مزیدار ہے۔",
        "sd": "هي ڪيڪ مٺو ۽ مزيدار آهي.",
        "kind": "exercise"
      },
      {
        "jp": "京都は静かで美しい町です。",
        "en": "Kyoto is a quiet and beautiful town.",
        "ur": "کیوٹو ایک پرسکون اور خوبصورت شہر ہے۔",
        "sd": "ڪيوٽو هڪ پرسڪون ۽ خوبصورت شهر آهي.",
        "kind": "homework"
      },
      {
        "jp": "あの人は学生で、アルバイトをしています。",
        "en": "That person is a student and works part-time.",
        "ur": "وہ شخص طالب علم ہے اور پارٹ ٹائم کام کرتا ہے۔",
        "sd": "اهو ماڻهو شاگرد آهي ۽ پارٽ ٽائيم ڪم ڪري ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-54",
    "level": "N5",
    "lessonNumber": 50,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～のが 好き (-no ga suki)",
    "kana": "〜のがすき・じょうず・へた",
    "romaji": "~ no ga suki / jouzu / heta",
    "meaning": "Like / good at / bad at doing ~",
    "category": "Desire, Intent & Ability",
    "formation": "Verb Dictionary Form + のが + 好きです・上手です・下手です",
    "explanation": "Put の right after any dictionary-form verb to turn that action into a noun ('doing X' / 'to do X'), then follow it with が 好き ('like doing'), が 上手 ('good at doing'), or が 下手 ('bad at doing'): 料理を作るのが好きです ('I like cooking'). Using の lets you talk about hobbies and skills effortlessly!",
    "examples": [
      {
        "jp": "私[わたし]は料理[りょうり]を作[つく]るのが好[す]きです。",
        "romaji": "Watashi wa ryouri o tsukuru no ga suki desu.",
        "en": "I like making food (cooking).",
        "ur": "مجھے کھانا بنانا پسند ہے۔",
        "sd": "مون کي ماني پچائڻ پسند آهي."
      },
      {
        "jp": "彼[かれ]は絵[え]を描[か]くのがとても上手[じょうず]です。",
        "romaji": "Kare wa e o kaku no ga totemo jouzu desu.",
        "en": "He is very good at drawing pictures.",
        "ur": "وہ تصویریں بنانے میں بہت ماہر ہے۔",
        "sd": "هو تصويرون ٺاهڻ ۾ تمام ماهر آهي."
      },
      {
        "jp": "わたしは泳[およ]ぐのが下手[へた]です。",
        "romaji": "Watashi wa oyogu no ga heta desu.",
        "en": "I am bad at swimming.",
        "ur": "مجھے تیراکی اچھی نہیں آتی۔",
        "sd": "مان ترڻ ۾ ڪمزور آهيان."
      },
      {
        "jp": "朝[あさ]早[はや]く起[お]きるのが大変[たいへん]です。",
        "romaji": "Asa hayaku okiru no ga taihen desu.",
        "en": "Waking up early in the morning is tough.",
        "ur": "صبح جلدی اٹھنا مشکل ہوتا ہے۔",
        "sd": "صبح جو جلدي اٿڻ ڏکيو هوندو آهي."
      }
    ],
    "quiz": {
      "prompt": "マリアさんは歌[うた]を（　　）のが上手[じょうず]です。",
      "promptEn": "Maria is good at singing songs.",
      "options": [
        "歌って",
        "歌い",
        "歌う",
        "歌った"
      ],
      "correctIndex": 2,
      "explanation": "Nominalizer の follows the verb dictionary form (歌う)."
    },
    "verbForm": "Dictionary form",
    "exercises": [
      {
        "jp": "私は料理を作るのが好きです。",
        "en": "I like cooking food.",
        "ur": "مجھے کھانا بنانا پسند ہے۔",
        "sd": "مون کي ماني پچائڻ پسند آهي.",
        "kind": "exercise"
      },
      {
        "jp": "彼は絵を描くのがとても上手です。",
        "en": "He is very good at drawing pictures.",
        "ur": "وہ تصویریں بنانے میں بہت ماہر ہے۔",
        "sd": "هو تصويرون ٺاهڻ ۾ تمام ماهر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "私は歌を歌うのが下手です。",
        "en": "I am bad at singing songs.",
        "ur": "مجھے گانا گانا اچھا نہیں آتا۔",
        "sd": "مان گانو ڳائڻ ۾ ڪمزور آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "日本語を話すのが楽しいです。",
        "en": "Speaking Japanese is fun.",
        "ur": "جاپانی بولنا مزے دار ہے۔",
        "sd": "جاپاني ڳالهائڻ مزيدار آهي.",
        "kind": "homework"
      },
      {
        "jp": "毎朝走るのが好きです。",
        "en": "I like running every morning.",
        "ur": "مجھے ہر صبح دوڑنا پسند ہے۔",
        "sd": "مون کي هر صبح ڊوڙڻ پسند آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r51",
    "level": "N5",
    "lessonNumber": 51,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "何か / 何も (something / anything)",
    "kana": "何[なに]か・何[なに]も（不定詞[ふていし]）",
    "romaji": "nanika / nanimo (something / anything)",
    "meaning": "Something/someone/somewhere (〜か) vs Nothing/nobody (〜も〜ない)",
    "category": "Particles",
    "formation": "何か・だれか・どこか (something / someone / somewhere)\n何も・だれも・どこも + Negative Verb (nothing / no one / nowhere)",
    "explanation": "Add か to a question word to mean 'something / someone / somewhere' (何か食べたい 'want to eat something'). Swap か for も and finish with a negative verb to mean 'nothing / nobody / nowhere' (何も食べません 'eat nothing'). Remember: never put は, が, or を after 何か or 何も!",
    "examples": [
      {
        "jp": "おなかがすきましたから、何[なに]か食[た]べたいです。",
        "romaji": "Onaka ga sukimashita kara, nanika tabetai desu.",
        "en": "I'm hungry, so I want to eat something.",
        "ur": "مجھے بھوک لگی ہے اس لیے کچھ کھانا چاہتا ہوں۔",
        "sd": "مون کي بک لڳي آهي ان ڪري ڪجھ کائڻ چاهيان ٿو."
      },
      {
        "jp": "朝[あさ]、時間[じかん]がなくて何[なに]も食[た]べませんでした。",
        "romaji": "Asa, jikan ga nakute nanimo tabemasen deshita.",
        "en": "I didn't have time this morning, so I didn't eat anything.",
        "ur": "صبح وقت نہیں تھا اس لیے میں نے کچھ نہیں کھایا۔",
        "sd": "صبح وقت نه هو ان ڪري مون ڪجھ به نه کاڌو."
      },
      {
        "jp": "休[やす]みにどこかへ行[い]きますか。— いいえ、どこへも行[い]きません。",
        "romaji": "Yasumi ni dokoka e ikimasu ka. — Iie, doko e mo ikimasen.",
        "en": "Are you going anywhere on the holiday? — No, I'm not going anywhere.",
        "ur": "کیا چھٹی میں کہیں جا رہے ہیں؟ — نہیں، کہیں بھی نہیں جا رہا۔",
        "sd": "ڇا موڪل تي ڪيڏانهن وڃو پيا؟ — نه، ڪيڏانهن به نه پيو وڃان."
      },
      {
        "jp": "部屋[へや]にだれもいませんでした。",
        "romaji": "Heya ni daremo imasen deshita.",
        "en": "There was nobody in the room.",
        "ur": "کمرے میں کوئی بھی نہیں تھا۔",
        "sd": "ڪمري ۾ ڪو به نه هو."
      }
    ],
    "quiz": {
      "prompt": "日曜日[にちようび]は（　　）行[い]きませんでした。",
      "promptEn": "I didn't go anywhere on Sunday.",
      "options": [
        "どこか",
        "どこへも",
        "だれか",
        "なにか"
      ],
      "correctIndex": 1,
      "explanation": "Negative sentences use どこへも / どこにも ('not anywhere / nowhere')."
    },
    "formLabel": "Form of Word",
    "verbForm": "Question Word + か\nQuestion Word + も + Negative",
    "exercises": [
      {
        "jp": "おなかがすきましたから、何か食べたいです。",
        "en": "I'm hungry, so I want to eat something.",
        "ur": "بھوک لگی ہے، اس لیے کچھ کھانا چاہتا ہوں۔",
        "sd": "بک لڳي آهي، تنهنڪري ڪجھ کائڻ چاهيان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "今朝は何も食べませんでした。",
        "en": "This morning I didn't eat anything.",
        "ur": "آج صبح میں نے کچھ بھی نہیں کھایا۔",
        "sd": "اڄ صبح مون ڪجھ به نه کاڌو.",
        "kind": "exercise"
      },
      {
        "jp": "日曜日にどこかへ行きましたか。",
        "en": "Did you go somewhere on Sunday?",
        "ur": "کیا اتوار کو کہیں گئے تھے؟",
        "sd": "ڇا آچر تي ڪٿي ويا هئا؟",
        "kind": "exercise"
      },
      {
        "jp": "教室にだれもいません。",
        "en": "There is nobody in the classroom.",
        "ur": "کلاس روم میں کوئی بھی نہیں ہے۔",
        "sd": "ڪلاس روم ۾ ڪو به ناهي.",
        "kind": "homework"
      },
      {
        "jp": "部屋にだれかいますか。",
        "en": "Is someone in the room?",
        "ur": "کیا کمرے میں کوئی ہے؟",
        "sd": "ڇا ڪمري ۾ ڪو آهي؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-64",
    "level": "N5",
    "lessonNumber": 52,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～かた (-kata)",
    "kana": "〜かた",
    "romaji": "~ kata",
    "meaning": "How to ~ / Way of ~ing",
    "category": "Verb Forms & Aspect",
    "formation": "Verb ます-stem + 方 (かた)\nNoun の + Verb ます-stem + 方",
    "explanation": "To say 'how to do X' or 'the way of doing X', just drop ます from any polite verb and add 方 (かた): 読む → 読み方 ('how to read'), 作る → 作り方 ('how to make'). Because the result works like a regular noun, any object before it takes の instead of を: 漢字の読み方 ('how to read kanji').",
    "examples": [
      {
        "jp": "この漢字[かんじ]の読[よ]み方[かた]を教[おし]えてください。",
        "romaji": "Kono kanji no yomikata o oshiete kudasai.",
        "en": "Please teach me how to read this kanji.",
        "ur": "براہِ کرم مجھے اس کانجی کو پڑھنے کا طریقہ سکھائیں۔",
        "sd": "مهرباني ڪري مون کي هن ڪانجي پڙهڻ جو طريقو سيکاريو."
      },
      {
        "jp": "おすしの作[つく]り方[かた]がわかりますか。",
        "romaji": "Osushi no tsukurikata ga wakarimasu ka.",
        "en": "Do you know how to make sushi?",
        "ur": "کیا آپ کو سوشی بنانے کا طریقہ آتا ہے؟",
        "sd": "ڇا توهان کي سوشي ٺاهڻ جو طريقو اچي ٿو؟"
      },
      {
        "jp": "この機械[きかい]の使[つか]い方[かた]がわかりません。",
        "romaji": "Kono kikai no tsukaikata ga wakarimasen.",
        "en": "I don't know how to use this machine.",
        "ur": "مجھے اس مشین کو چلانے کا طریقہ نہیں آتا۔",
        "sd": "مون کي هن مشين هلائڻ جو طريقو نٿو اچي."
      },
      {
        "jp": "日本語[にほんご]の書[か]き方[かた]を練習[れんしゅう]しています。",
        "romaji": "Nihongo no kakikata o renshuu shite imasu.",
        "en": "I am practicing how to write Japanese.",
        "ur": "میں جاپانی لکھنے کا طریقہ مشق کر رہا ہوں۔",
        "sd": "مان جاپاني لکڻ جي طريقي جي مشق ڪري رهيو آهيان."
      }
    ],
    "quiz": {
      "prompt": "切符[きっぷ]の（　　）がわかりません。",
      "promptEn": "I don’t know how to buy a ticket.",
      "options": [
        "買う方",
        "買い方",
        "買って方",
        "買った方"
      ],
      "correctIndex": 1,
      "explanation": "方 attaches to the verb stem: 買い + 方 = 買い方."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "この漢字の読み方を教えてください。",
        "en": "Please teach me how to read this kanji.",
        "ur": "براہِ کرم مجھے اس کانجی کو پڑھنے کا طریقہ سکھائیں۔",
        "sd": "مهرباني ڪري مون کي هن ڪانجي پڙهڻ جو طريقو سيکاريو.",
        "kind": "exercise"
      },
      {
        "jp": "おすしの作り方がわかりますか。",
        "en": "Do you know how to make sushi?",
        "ur": "کیا آپ سوشی بنانے کا طریقہ جانتے ہیں؟",
        "sd": "ڇا توهان سوشي ٺاهڻ جو طريقو ڄاڻو ٿا؟",
        "kind": "exercise"
      },
      {
        "jp": "この切符の買い方がわかりません。",
        "en": "I don't know how to buy this ticket.",
        "ur": "مجھے یہ ٹکٹ خریدنے کا طریقہ معلوم نہیں۔",
        "sd": "مون کي هي ٽڪيٽ خريد ڪرڻ جو طريقو خبر ناهي.",
        "kind": "exercise"
      },
      {
        "jp": "駅への行き方を聞きました。",
        "en": "I asked how to get to the station.",
        "ur": "میں نے اسٹیشن جانے کا راستہ/طریقہ پوچھا۔",
        "sd": "مون اسٽيشن وڃڻ جو طريقو پڇيو.",
        "kind": "homework"
      },
      {
        "jp": "パソコンの使い方を習いました。",
        "en": "I learned how to use a computer.",
        "ur": "میں نے کمپیوٹر چلانے کا طریقہ سیکھا۔",
        "sd": "مون ڪمپيوٽر هلائڻ جو طريقو سکيو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r53",
    "level": "N5",
    "lessonNumber": 53,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～ない form (nai-form)",
    "kana": "〜ない形[けい]（動詞[どうし]の普通形否定[ふつうけいひてい]）",
    "romaji": "~nai form",
    "meaning": "Plain negative verb conjugation (ない-form)",
    "category": "Verb Forms & Aspect",
    "formation": "Group 1: last kana → あ-row + ない (例外 う → わ + ない: 買う→買わない)\nGroup 2: drop る + ない (食べる→食べない)\nGroup 3: する→しない  |  来る→こない  |  ある→ない",
    "explanation": "The ない-form is the casual/plain negative of a verb ('won't do' / 'don't do') AND the building block for 'Please don't' (ないでください) and 'must' (ないといけません). For Group 1 verbs, shift the final u-sound to its a-sound + ない (飲む → 飲まない, 行く → 行かない); watch out for verbs ending in う which change to わ (買う → 買わない, NOT 買あない) and ある → simply ない.",
    "examples": [
      {
        "jp": "今日[きょう]はお酒[さけ]を飲[の]まない。",
        "romaji": "Kyou wa osake o nomanai.",
        "en": "I won't drink alcohol today (plain).",
        "ur": "آج میں مشروب نہیں پیوں گا۔",
        "sd": "اڄ مان شراب نه پيئندس."
      },
      {
        "jp": "明日[あした]、彼[かれ]は来[こ]ないと思います。",
        "romaji": "Ashita, kare wa konai to omoimasu.",
        "en": "I think he won't come tomorrow.",
        "ur": "میرے خیال میں کل وہ نہیں آئے گا۔",
        "sd": "منهنجي خيال ۾ هو سڀاڻي نه ايندو."
      },
      {
        "jp": "昨日[きのう]はテレビを見[み]なかった。",
        "romaji": "Kinou wa terebi o minakatta.",
        "en": "Yesterday I didn't watch TV (plain).",
        "ur": "کل میں نے ٹی وی نہیں دیکھا۔",
        "sd": "ڪالھ مون ٽي وي نه ڏٺو."
      },
      {
        "jp": "肉[にく]をあまり食[た]べない。",
        "romaji": "Niku o amari tabenai.",
        "en": "I don't eat meat much (plain).",
        "ur": "میں گوشت زیادہ نہیں کھاتا۔",
        "sd": "مان گوشت گهڻو نٿو کائان."
      }
    ],
    "quiz": {
      "prompt": "動詞[どうし]「買[か]う」のない形[けい]はどれですか。",
      "promptEn": "What is the nai-form of 買う (kau)?",
      "options": [
        "かいない",
        "かわない",
        "かあない",
        "からない"
      ],
      "correctIndex": 1,
      "explanation": "Group 1 verbs ending in う change to わ + ない (買う → 買わない, NOT 買あない)."
    },
    "verbForm": "Group 1: あ-stem + ない\nGroup 2: drop る + ない\nGroup 3: しない・こない",
    "exercises": [
      {
        "jp": "今日はお酒を飲まない。",
        "en": "I won't drink alcohol today.",
        "ur": "آج میں شراب نہیں پیوں گا۔",
        "sd": "اڄ مان شراب نه پيئندس.",
        "kind": "exercise"
      },
      {
        "jp": "明日は学校へ行かない。",
        "en": "Tomorrow I won't go to school.",
        "ur": "کل میں اسکول نہیں جاؤں گا۔",
        "sd": "سڀاڻي مان اسڪول نه ويندس.",
        "kind": "exercise"
      },
      {
        "jp": "朝ごはんを食べない。",
        "en": "I don't eat breakfast.",
        "ur": "میں ناشتہ نہیں کرتا۔",
        "sd": "مان ناشتو نٿو ڪريان.",
        "kind": "exercise"
      },
      {
        "jp": "高いから買わない。",
        "en": "Because it's expensive, I won't buy it.",
        "ur": "کیونکہ مہنگا ہے، میں نہیں خریدوں گا۔",
        "sd": "ڇاڪاڻ ته مهانگو آهي، مان نه خريد ڪندس.",
        "kind": "homework"
      },
      {
        "jp": "今晩は遅くまで起きない。",
        "en": "Tonight I won't stay up late.",
        "ur": "آج رات میں دیر تک نہیں جاگوں گا۔",
        "sd": "اڄ رات مان دير تائين نه جاڳندس.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-28",
    "level": "N5",
    "lessonNumber": 54,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～ないでください (-nai de kudasai)",
    "kana": "〜ないでください",
    "romaji": "~naide kudasai",
    "meaning": "Please do not ~",
    "category": "Requests & Obligations",
    "formation": "Verb ない-form + でください",
    "explanation": "Put でください right after any ない-form verb to politely ask someone NOT to do something ('Please don't...'): 写真を撮らないでください ('Please don't take photos'). Compare it directly with 〜てください ('Please do') and 〜てはいけません (stricter 'You must not').",
    "examples": [
      {
        "jp": "ここで写真[しゃしん]を撮[と]らないでください。",
        "romaji": "Koko de shashin o toranaide kudasai.",
        "en": "Please do not take photos here.",
        "ur": "براہِ کرم یہاں تصاویر نہ اتاریں۔",
        "sd": "مهرباني ڪري هتي تصويرون نه ڪڍو."
      },
      {
        "jp": "心配[しんぱい]しないでください。",
        "romaji": "Shinpai shinaide kudasai.",
        "en": "Please don’t worry.",
        "ur": "براہِ کرم فکر نہ کریں۔",
        "sd": "مهرباني ڪري فڪر نه ڪريو."
      },
      {
        "jp": "ここに車[くるま]を止[と]めないでください。",
        "romaji": "Koko ni kuruma o tomenaide kudasai.",
        "en": "Please do not park your car here.",
        "ur": "براہِ کرم یہاں گاڑی کھڑی نہ کریں۔",
        "sd": "مهرباني ڪري هتي گاڏي بيهاريو نه."
      },
      {
        "jp": "この手紙[てがみ]を忘[わす]れないでください。",
        "romaji": "Kono tegami o wasurenaide kudasai.",
        "en": "Please don't forget this letter.",
        "ur": "براہِ کرم یہ خط مت بھولیے گا۔",
        "sd": "مهرباني ڪري هي خط نه وساريجو."
      }
    ],
    "quiz": {
      "prompt": "テストの時[とき]、辞書[じしょ]を（　　）ください。",
      "promptEn": "During the test, please do not use a dictionary.",
      "options": [
        "使わないで",
        "使わなくて",
        "使わなて",
        "使いません"
      ],
      "correctIndex": 0,
      "explanation": "Negative request uses the ない-form + でください: 使わないでください."
    },
    "verbForm": "ない-form",
    "exercises": [
      {
        "jp": "ここで写真を撮らないでください。",
        "en": "Please do not take photos here.",
        "ur": "براہِ کرم یہاں تصویر نہ کھینچیں۔",
        "sd": "مهرباني ڪري هتي فوٽو نه ڪڍو.",
        "kind": "exercise"
      },
      {
        "jp": "心配しないでください。",
        "en": "Please don't worry.",
        "ur": "براہِ کرم فکر نہ کریں۔",
        "sd": "مهرباني ڪري فڪر نه ڪريو.",
        "kind": "exercise"
      },
      {
        "jp": "大きい声で話さないでください。",
        "en": "Please don't talk in a loud voice.",
        "ur": "براہِ کرم اونچی آواز میں بات نہ کریں۔",
        "sd": "مهرباني ڪري وڏي آواز سان نه ڳالهايو.",
        "kind": "exercise"
      },
      {
        "jp": "ここに荷物を置かないでください。",
        "en": "Please don't put luggage here.",
        "ur": "براہِ کرم یہاں سامان نہ رکھیں۔",
        "sd": "مهرباني ڪري هتي سامان نه رکو.",
        "kind": "homework"
      },
      {
        "jp": "名前を忘れないでください。",
        "en": "Please don't forget your name (to write).",
        "ur": "براہِ کرم نام مت بھولیں۔",
        "sd": "مهرباني ڪري نالو نه وساريو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-79",
    "level": "N5",
    "lessonNumber": 55,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～ないで (-nai de)",
    "kana": "〜ないで",
    "romaji": "~nai de",
    "meaning": "Without doing A, do B / Instead of doing A",
    "category": "Verb Forms & Aspect",
    "formation": "Verb₁ ない-form + で + Verb₂",
    "explanation": "Without ください at the end, V₁ないで + V₂ means 'do V₂ WITHOUT doing V₁' — like 朝ごはんを食べないで学校へ行きました ('I went to school without eating breakfast') or 辞書を見ないで読みます ('read without looking at a dictionary'). Think of it as the negative partner to て-form linking.",
    "examples": [
      {
        "jp": "朝[あさ]ごはんを食[た]べないで学校[がっこう]へ行[い]きました。",
        "romaji": "Asagohan o tabenaide gakkou e ikimashita.",
        "en": "I went to school without eating breakfast.",
        "ur": "میں ناشتہ کیے بغیر اسکول چلا گیا۔",
        "sd": "مان ناشتو ڪرڻ کانسواءِ اسڪول هليو ويس."
      },
      {
        "jp": "辞書[じしょ]を見[み]ないで漢字[かんじ]を書[か]きました。",
        "romaji": "Jisho o minaide kanji o kakimashita.",
        "en": "I wrote the kanji without looking at a dictionary.",
        "ur": "میں نے لغت دیکھے بغیر کانجی لکھی۔",
        "sd": "مون ڊڪشنري ڏسڻ کانسواءِ کانجي لکي."
      },
      {
        "jp": "傘[かさ]を持[も]たないで出[で]かけました。",
        "romaji": "Kasa o motanaide dekakemashita.",
        "en": "I went out without taking an umbrella.",
        "ur": "میں چھتری لیے بغیر باہر نکل گیا۔",
        "sd": "مان ڇٽي کڻڻ کانسواءِ ٻاهر نڪري ويس."
      },
      {
        "jp": "砂糖[さとう]を入[い]れないでコーヒーを飲[の]みます。",
        "romaji": "Satou o irenaide koohii o nomimasu.",
        "en": "I drink coffee without putting sugar in it.",
        "ur": "میں چینی ڈالے بغیر کافی پیتا ہوں۔",
        "sd": "مان کنڊ وجھڻ کانسواءِ ڪافي پيئان ٿو."
      }
    ],
    "quiz": {
      "prompt": "傘[かさ]を（　　）、出[で]かけてしまいました。",
      "promptEn": "I went out without taking an umbrella.",
      "options": [
        "持[も]たないで",
        "持[も]って",
        "持[も]つないで",
        "持[も]たなくて"
      ],
      "correctIndex": 0,
      "explanation": "Verb ない-form (持たない) + で expresses 'without doing ~'."
    },
    "verbForm": "ない-form",
    "exercises": [
      {
        "jp": "朝ごはんを食べないで学校へ行きました。",
        "en": "I went to school without eating breakfast.",
        "ur": "میں ناشتہ کیے بغیر اسکول گیا۔",
        "sd": "مان ناشتو ڪرڻ کانسواءِ اسڪول ويس.",
        "kind": "exercise"
      },
      {
        "jp": "辞書を見ないで漢字を書きました。",
        "en": "I wrote the kanji without looking at a dictionary.",
        "ur": "میں نے ڈکشنری دیکھے بغیر کانجی لکھی۔",
        "sd": "مون ڊڪشنري ڏسڻ کانسواءِ ڪانجي لکي.",
        "kind": "exercise"
      },
      {
        "jp": "靴を脱がないで部屋に入りました。",
        "en": "I entered the room without taking off my shoes.",
        "ur": "وہ جوتے اتارے بغیر کمرے میں داخل ہو گیا۔",
        "sd": "هو بوٽ لاهڻ کانسواءِ ڪمري ۾ داخل ٿيو.",
        "kind": "exercise"
      },
      {
        "jp": "何も買わないで店を出ました。",
        "en": "I left the shop without buying anything.",
        "ur": "میں کچھ خریدے بغیر دکان سے نکل آیا۔",
        "sd": "مان ڪجھ خريد ڪرڻ کانسواءِ دڪان مان نڪري آيس.",
        "kind": "homework"
      },
      {
        "jp": "電気を消さないで寝てしまいました。",
        "en": "I fell asleep without turning off the light.",
        "ur": "میں بتی بجھائے بغیر سو گیا۔",
        "sd": "مان بتي وسائڻ کانسواءِ سمهي پيس.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-32",
    "level": "N5",
    "lessonNumber": 56,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～ないといけない (-nai to ikenai)",
    "kana": "〜ないといけない（〜なければならない）",
    "romaji": "~nai to ikenai",
    "meaning": "Must do ~ / Have to do ~",
    "category": "Requests & Obligations",
    "formation": "Verb ない-form + といけません\nVerb ない-stem + ければなりません\nVerb ない-stem + くてはいけません",
    "explanation": "To say 'I have to / must do X', take the ない-form and add either といけません (most common in speech) or drop い and add ければなりません (slightly more formal): 勉強しないといけません / 勉強しなければなりません ('I have to study'). Literally you are saying 'If I don't do X, it won't go well!'",
    "examples": [
      {
        "jp": "明日[あした]テストがありますから、勉強[べんきょう]しないといけません。",
        "romaji": "Ashita tesuto ga arimasu kara, benkyou shinai to ikemasen.",
        "en": "I have a test tomorrow, so I have to study.",
        "ur": "کل میرا ٹیسٹ ہے اس لیے مجھے پڑھنا ہو گا۔",
        "sd": "سڀاڻي منهنجو ٽيسٽ آهي ان ڪري مون کي پڙهڻو پوندو."
      },
      {
        "jp": "もう九時[くじ]ですから、家[いえ]に帰[かえ]らないといけません。",
        "romaji": "Mou kuji desu kara, ie ni kaeranai to ikemasen.",
        "en": "It's already 9 o'clock, so I have to go home.",
        "ur": "اب نو بج گئے ہیں اس لیے گھر جانا ہوگا۔",
        "sd": "هاڻي نَو بجي ويا آهن ان ڪري گهر وڃڻو پوندو."
      },
      {
        "jp": "毎日[まいにち]薬[くすり]を飲[の]まなければなりません。",
        "romaji": "Mainichi kusuri o nomanakereba narimasen.",
        "en": "I must take medicine every day.",
        "ur": "مجھے روزانہ دوا کھانی پڑتی ہے۔",
        "sd": "مون کي روزانو دوا کائڻي پوي ٿي."
      },
      {
        "jp": "パスポートを見[み]せなくてはいけません。",
        "romaji": "Pasupooto o misenakute wa ikemasen.",
        "en": "You have to show your passport.",
        "ur": "آپ کو پاسپورٹ دکھانا ضروری ہے۔",
        "sd": "توهان کي پاسپورٽ ڏيکارڻ ضروري آهي."
      }
    ],
    "quiz": {
      "prompt": "薬[くすり]を（　　）いけません。",
      "promptEn": "I have to take my medicine.",
      "options": [
        "飲[の]まない",
        "飲[の]まないと",
        "飲[の]むと",
        "飲[の]んで"
      ],
      "correctIndex": 1,
      "explanation": "Verb ない-form + と + いけません means 'must / have to'."
    },
    "verbForm": "ない-stem (drop い)",
    "exercises": [
      {
        "jp": "明日テストがありますから、勉強しないといけません。",
        "en": "I have a test tomorrow, so I have to study.",
        "ur": "کل میرا ٹیسٹ ہے، اس لیے مجھے پڑھنا ہوگا۔",
        "sd": "سڀاڻي منهنجو ٽيسٽ آهي، تنهنڪري پڙهڻو پوندو.",
        "kind": "exercise"
      },
      {
        "jp": "もう九時ですから、家に帰らないといけません。",
        "en": "It's already 9 o'clock, so I have to go home.",
        "ur": "نو بج چکے ہیں، اس لیے مجھے گھر واپس جانا ہوگا۔",
        "sd": "نوَ وڄي چڪا آهن، تنهنڪري گهر موٽڻو پوندو.",
        "kind": "exercise"
      },
      {
        "jp": "明日の朝、早く起きなければなりません。",
        "en": "I must wake up early tomorrow morning.",
        "ur": "مجھے کل صبح جلدی اٹھنا ہے۔",
        "sd": "مون کي سڀاڻي صبح جو جلدي اٿڻو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "金曜日にレポートを出さなければなりません。",
        "en": "I have to submit the report on Friday.",
        "ur": "مجھے جمعہ کو رپورٹ جمع کرانی ہے۔",
        "sd": "مون کي جمعي تي رپورٽ جمع ڪرائڻي آهي.",
        "kind": "homework"
      },
      {
        "jp": "靴を脱がないといけません。",
        "en": "You have to take off your shoes.",
        "ur": "آپ کو جوتے اتارنے ہوں گے۔",
        "sd": "توهان کي بوٽ لاهڻا پوندا.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-45",
    "level": "N5",
    "lessonNumber": 57,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～ながら (-nagara)",
    "kana": "〜ながら",
    "romaji": "~ nagara",
    "meaning": "While doing A, do B (simultaneous actions)",
    "category": "Time & Sequence",
    "formation": "Verb₁ ます-stem + ながら + Verb₂",
    "explanation": "Put ながら right onto a verb stem (ます dropped) to say someone does two things AT THE SAME TIME — 'I study while listening to music' (音楽を聞きながら勉強します). Remember which verb goes where: the secondary background action takes ながら, and the main action you want to focus on goes at the end!",
    "examples": [
      {
        "jp": "音楽[おんがく]を聞[き]きながら勉強[べんきょう]します。",
        "romaji": "Ongaku o kikinagara benkyou shimasu.",
        "en": "I study while listening to music.",
        "ur": "میں موسیقی سنتے ہوئے پڑھائی کرتا ہوں۔",
        "sd": "مان موسيقي ٻڌندي پڙهائي ڪندو آهيان."
      },
      {
        "jp": "テレビを見[み]ながらごはんを食[た]べないでください。",
        "romaji": "Terebi o minagara gohan o tabenaide kudasai.",
        "en": "Please don’t eat while watching TV.",
        "ur": "براہِ کرم ٹی وی دیکھتے ہوئے کھانا نہ کھائیں۔",
        "sd": "مهرباني ڪري ٽي وي ڏسندي ماني نه کائو."
      },
      {
        "jp": "コーヒーを飲[の]みながら、新聞[しんぶん]を読[よ]みます。",
        "romaji": "Koohii o nominagara, shinbun o yomimasu.",
        "en": "I read the newspaper while drinking coffee.",
        "ur": "میں کافی پیتے ہوئے اخبار پڑھتا ہوں۔",
        "sd": "مان ڪافي پيئندي اخبار پڙهان ٿو."
      },
      {
        "jp": "歩[ある]きながら、スマホを見[み]てはいけません。",
        "romaji": "Arukinagara, sumaho o mite wa ikemasen.",
        "en": "You must not look at your smartphone while walking.",
        "ur": "چلتے ہوئے اسمارٹ فون دیکھنا منع ہے۔",
        "sd": "هلندي اسمارٽ فون ڏسڻ منع آهي."
      }
    ],
    "quiz": {
      "prompt": "コーヒーを（　　）新聞[しんぶん]を読[よ]みました。",
      "promptEn": "I read the newspaper while drinking coffee.",
      "options": [
        "飲むながら",
        "飲みながら",
        "飲んでながら",
        "飲んだながら"
      ],
      "correctIndex": 1,
      "explanation": "ながら attaches directly to the verb stem (飲み)."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "音楽を聞きながら勉強します。",
        "en": "I study while listening to music.",
        "ur": "میں موسیقی سنتے ہوئے پڑھتا ہوں۔",
        "sd": "مان موسيقي ٻڌندي پڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "テレビを見ながらごはんを食べないでください。",
        "en": "Please don't eat while watching TV.",
        "ur": "براہِ کرم ٹی وی دیکھتے ہوئے کھانا مت کھائیں۔",
        "sd": "مهرباني ڪري ٽي وي ڏسندي ماني نه کائو.",
        "kind": "exercise"
      },
      {
        "jp": "アルバイトをしながら大学に通っています。",
        "en": "I attend university while working part-time.",
        "ur": "میں پارٹ ٹائم کام کرتے ہوئے یونیورسٹی میں پڑھتا ہوں۔",
        "sd": "مان پارٽ ٽائيم ڪم ڪندي يونيورسٽيءَ ۾ پڙهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "友達と話しながら歩きました。",
        "en": "I walked while talking with my friend.",
        "ur": "میں دوست سے بات کرتے ہوئے چلا۔",
        "sd": "مان دوست سان ڳالهائيندي هليس.",
        "kind": "homework"
      },
      {
        "jp": "お茶を飲みながら休みましょう。",
        "en": "Let's rest while drinking tea.",
        "ur": "چلیں چائے پیتے ہوئے آرام کرتے ہیں۔",
        "sd": "هلون چانهه پيئندي آرام ڪريون.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-33",
    "level": "N5",
    "lessonNumber": 58,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "～なくてもいい (-nakute mo ii)",
    "kana": "〜なくてもいいです",
    "romaji": "~nakute mo ii desu",
    "meaning": "Don’t have to ~ / Need not ~",
    "category": "Requests & Obligations",
    "formation": "Verb ない-stem + くてもいいです",
    "explanation": "Drop the final い from a ない-form verb and add くてもいいです to say 'You don't have to...' or 'It's okay even if you don't...': 明日は来なくてもいいです ('You don't have to come tomorrow'). This is the direct opposite of ないといけません ('must').",
    "examples": [
      {
        "jp": "明日[あした]は来[こ]なくてもいいです。",
        "romaji": "Ashita wa konakute mo ii desu.",
        "en": "You don’t have to come tomorrow.",
        "ur": "آپ کو کل آنے کی ضرورت نہیں ہے۔",
        "sd": "توهان کي سڀاڻي اچڻ جي ضرورت ناهي."
      },
      {
        "jp": "靴[くつ]を脱[ぬ]がなくてもいいですよ。",
        "romaji": "Kutsu o nuganakute mo ii desu yo.",
        "en": "You don’t need to take off your shoes.",
        "ur": "جوتے اتارنے کی ضرورت نہیں ہے۔",
        "sd": "بوٽ لاهڻ جي ضرورت ناهي."
      },
      {
        "jp": "時間[じかん]がありますから、急[いそ]がなくてもいいです。",
        "romaji": "Jikan ga arimasu kara, isoganakute mo ii desu.",
        "en": "Because we have time, you don't have to hurry.",
        "ur": "کیونکہ وقت ہے، جلدی کرنے کی ضرورت نہیں۔",
        "sd": "ڇاڪاڻ ته وقت آهي، تڪڙ ڪرڻ جي ضرورت ناهي."
      },
      {
        "jp": "名前[なまえ]は漢字[かんじ]で書[か]かなくてもいいですか。",
        "romaji": "Namae wa kanji de kakanakute mo ii desu ka.",
        "en": "Is it okay if I don't write my name in kanji?",
        "ur": "کیا نام کانجی میں نہ لکھیں تو ٹھیک ہے؟",
        "sd": "ڇا نالو ڪانجيءَ ۾ نه لکون ته ٺيڪ آهي؟"
      }
    ],
    "quiz": {
      "prompt": "「今[いま]、お金[かね]を払[はら]わなければなりませんか。」「いいえ、今[いま]（　　）いいです。」",
      "promptEn": "\"Do I have to pay now?\" \"No, you don’t have to pay now.\"",
      "options": [
        "払わなくても",
        "払わなければ",
        "払っても",
        "払わないで"
      ],
      "correctIndex": 0,
      "explanation": "払わなくてもいいです means \"you don’t have to pay\"."
    },
    "verbForm": "ない-stem (drop い)",
    "exercises": [
      {
        "jp": "明日は来なくてもいいです。",
        "en": "You don't have to come tomorrow.",
        "ur": "کل آپ کو آنے کی ضرورت نہیں ہے۔",
        "sd": "سڀاڻي توهان کي اچڻ جي ضرورت ناهي.",
        "kind": "exercise"
      },
      {
        "jp": "靴を脱がなくてもいいですよ。",
        "en": "You don't need to take off your shoes.",
        "ur": "جوتے اتارنے کی ضرورت نہیں ہے جی۔",
        "sd": "بوٽ لاهڻ جي ضرورت ناهي سائين.",
        "kind": "exercise"
      },
      {
        "jp": "全部食べなくてもいいです。",
        "en": "You don't have to eat all of it.",
        "ur": "سارا کھانا ضروری نہیں ہے۔",
        "sd": "سڀ کائڻ ضروري ناهي.",
        "kind": "exercise"
      },
      {
        "jp": "今日は料理を作らなくてもいいです。",
        "en": "You don't have to cook today.",
        "ur": "آج کھانا بنانے کی ضرورت نہیں ہے۔",
        "sd": "اڄ ماني پچائڻ جي ضرورت ناهي.",
        "kind": "homework"
      },
      {
        "jp": "名前を書かなくてもいいですか。",
        "en": "Do I not have to write my name?",
        "ur": "کیا نام لکھنا ضروری نہیں ہے؟",
        "sd": "ڇا نالو لکڻ ضروري ناهي؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-48",
    "level": "N5",
    "lessonNumber": 59,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "A は B より ～ (A wa B yori ~)",
    "kana": "A は B より 〜",
    "romaji": "A wa B yori ~",
    "meaning": "A is more ~ than B",
    "category": "Comparisons & Degree",
    "formation": "Noun A + は + Noun B + より + Adjective です",
    "explanation": "To compare two things ('A is MORE ~ than B'), put は after A and より right after B: 東京は大阪より大きいです ('Tokyo is bigger than Osaka'). Unlike English, you don't add '-er' or 'more' to the adjective — より automatically carries the meaning 'than B'.",
    "examples": [
      {
        "jp": "新幹線[しんかんせん]はバスより速[はや]いです。",
        "romaji": "Shinkansen wa basu yori hayai desu.",
        "en": "The Shinkansen is faster than the bus.",
        "ur": "بلٹ ٹرین بس سے زیادہ تیز ہے۔",
        "sd": "بلٽ ٽرين بس کان وڌيڪ تيز آهي."
      },
      {
        "jp": "今日[きょう]は昨日[きのう]より暖[あたた]かいです。",
        "romaji": "Kyou wa kinou yori atatakai desu.",
        "en": "Today is warmer than yesterday.",
        "ur": "آج کل سے زیادہ گرم ہے۔",
        "sd": "اڄ ڪالھ کان وڌيڪ گرم آهي."
      },
      {
        "jp": "電車[でんしゃ]は車[くるま]より便利[べんり]です。",
        "romaji": "Densha wa kuruma yori benri desu.",
        "en": "Trains are more convenient than cars.",
        "ur": "ٹرین گاڑی سے زیادہ آسان ہے۔",
        "sd": "ٽرين گاڏيءَ کان وڌيڪ سهولتمند آهي."
      },
      {
        "jp": "兄[あに]は私[わたし]より背[せ]が高[たか]いです。",
        "romaji": "Ani wa watashi yori se ga takai desu.",
        "en": "My older brother is taller than me.",
        "ur": "میرے بڑے بھائی مجھ سے لمبے ہیں۔",
        "sd": "منهنجو وڏو ڀاءُ مون کان ڊگهو آهي."
      }
    ],
    "quiz": {
      "prompt": "東京[とうきょう]は京都[きょうと]（　　）大[おお]きいです。",
      "promptEn": "Tokyo is bigger than Kyoto.",
      "options": [
        "ほど",
        "より",
        "から",
        "いちばん"
      ],
      "correctIndex": 1,
      "explanation": "A は B より Adjective means 'A is more ~ than B'."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun₁ + は + Noun₂ + より",
    "exercises": [
      {
        "jp": "新幹線はバスより速いです。",
        "en": "The bullet train is faster than the bus.",
        "ur": "بلٹ ٹرین بس سے زیادہ تیز ہے۔",
        "sd": "بلٽ ٽرين بس کان وڌيڪ تيز آهي.",
        "kind": "exercise"
      },
      {
        "jp": "今日は昨日より暖かいです。",
        "en": "Today is warmer than yesterday.",
        "ur": "آج کل سے زیادہ گرم ہے۔",
        "sd": "اڄ ڪالھ کان وڌيڪ گرم آهي.",
        "kind": "exercise"
      },
      {
        "jp": "東京は大阪より大きいです。",
        "en": "Tokyo is bigger than Osaka.",
        "ur": "ٹوکیو اوساکا سے زیادہ بڑا ہے۔",
        "sd": "ٽوڪيو اوساڪا کان وڌيڪ وڏو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "冬は秋より寒いです。",
        "en": "Winter is colder than autumn.",
        "ur": "سردیاں خزاں سے زیادہ ٹھنڈی ہیں۔",
        "sd": "سيارو سرءَ کان وڌيڪ ٿڌو هوندو آهي.",
        "kind": "homework"
      },
      {
        "jp": "英語は日本語より簡単ですか。",
        "en": "Is English easier than Japanese?",
        "ur": "کیا انگریزی جاپانی سے زیادہ آسان ہے؟",
        "sd": "ڇا انگريزي جاپانيءَ کان وڌيڪ سولي آهي؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-72",
    "level": "N5",
    "lessonNumber": 60,
    "unit": "Unit 4 · Verb Expressions, Nai-Form & Comparisons",
    "pattern": "A のほうが B より ～ (A no hou ga B yori ~)",
    "kana": "A のほうが B より 〜",
    "romaji": "A no hou ga B yori ~",
    "meaning": "A is the one that is more ~ than B (and asking 'which?')",
    "category": "Comparisons & Degree",
    "formation": "Question: A と B と どちらが + Adj ですか\nAnswer: A (B より) のほうが + Adj です",
    "explanation": "Ask 'Which is more ~ between A and B?' with A と B と どちらが〜ですか (in casual speech どちら shrinks to どっち). To answer, put のほうが ('the side of ~') after your chosen noun: 夏より冬のほうが好きです ('Between summer and winter, I prefer winter').",
    "examples": [
      {
        "jp": "バスより電車[でんしゃ]のほうが速[はや]いです。",
        "romaji": "Basu yori densha no hou ga hayai desu.",
        "en": "The train is faster than the bus.",
        "ur": "بس کے مقابلے میں ٹرین زیادہ تیز ہے۔",
        "sd": "بس جي مقابلي ۾ ٽرين وڌيڪ تيز آهي."
      },
      {
        "jp": "夏[なつ]と冬[ふゆ]とどちらが好[す]きですか。— 冬[ふゆ]のほうが好[す]きです。",
        "romaji": "Natsu to fuyu to dochira ga suki desu ka. — Fuyu no hou ga suki desu.",
        "en": "Which do you like better, summer or winter? — I like winter better.",
        "ur": "آپ کو گرمی اور سردی میں سے کون سا پسند ہے؟ — مجھے سردی زیادہ پسند ہے۔",
        "sd": "توهان کي گرميءَ ۽ سرديءَ مان ڪهڙي پسند آهي؟ — مون کي سردي وڌيڪ پسند آهي."
      },
      {
        "jp": "お茶[ちゃ]とコーヒーと、どちらが好[す]きですか。— コーヒーのほうが好[す]きです。",
        "romaji": "Ocha to koohii to, dochira ga suki desu ka. — Koohii no hou ga suki desu.",
        "en": "Which do you like better, tea or coffee? — I like coffee better.",
        "ur": "چائے اور کافی میں سے آپ کو کیا زیادہ پسند ہے؟ — مجھے کافی زیادہ پسند ہے۔",
        "sd": "چانهه ۽ ڪافي مان توهان کي ڪهڙي وڌيڪ پسند آهي؟ — مون کي ڪافي وڌيڪ پسند آهي."
      },
      {
        "jp": "日本語[にほんご]より英語[えいご]のほうがむずかしいですか。",
        "romaji": "Nihongo yori Eigo no hou ga muzukashii desu ka.",
        "en": "Is English harder than Japanese?",
        "ur": "کیا جاپانی سے زیادہ انگریزی مشکل ہے؟",
        "sd": "ڇا جاپانيءَ کان انگريزي وڌيڪ ڏکي آهي؟"
      }
    ],
    "quiz": {
      "prompt": "コーヒーと紅茶[こうちゃ]とどちらが好きですか。— コーヒー（　　）好きです。",
      "promptEn": "Which do you prefer, coffee or black tea? — I prefer coffee.",
      "options": [
        "より",
        "のほうが",
        "がいちばん",
        "ほど"
      ],
      "correctIndex": 1,
      "explanation": "Answering a どちらが comparison question uses 〜のほうが."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun + のほうが + Adj\nA と B と どちらが + Adj",
    "exercises": [
      {
        "jp": "バスより電車のほうが速いです。",
        "en": "The train is faster than the bus.",
        "ur": "بس کے مقابلے میں ٹرین زیادہ تیز ہے۔",
        "sd": "بس جي مقابلي ۾ ٽرين وڌيڪ تيز آهي.",
        "kind": "exercise"
      },
      {
        "jp": "夏と冬とどちらが好きですか。",
        "en": "Which do you like better, summer or winter?",
        "ur": "گرمی اور سردی میں سے آپ کو کون سا موسم زیادہ پسند ہے؟",
        "sd": "اونهاري ۽ سياري مان توهان کي ڪهڙو وڌيڪ پسند آهي؟",
        "kind": "exercise"
      },
      {
        "jp": "冬のほうが好きです。",
        "en": "I like winter better.",
        "ur": "مجھے سردی زیادہ پسند ہے۔",
        "sd": "مون کي سيارو وڌيڪ پسند آهي.",
        "kind": "exercise"
      },
      {
        "jp": "犬と猫とどちらが好きですか。",
        "en": "Which do you like better, dogs or cats?",
        "ur": "کتے اور بلی میں سے آپ کو کون سا زیادہ پسند ہے؟",
        "sd": "ڪتي ۽ ٻليءَ مان توهان کي ڪهڙو وڌيڪ پسند آهي؟",
        "kind": "homework"
      },
      {
        "jp": "肉より魚のほうが体にいいです。",
        "en": "Fish is better for your health than meat.",
        "ur": "گوشت سے زیادہ مچھلی صحت کے لیے اچھی ہے۔",
        "sd": "گوشت کان مڇي صحت لاءِ وڌيڪ سٺي آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-49",
    "level": "N5",
    "lessonNumber": 61,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "名詞 が いちばん ～ (noun ga ichiban ~)",
    "kana": "〜のなかで〜がいちばん",
    "romaji": "~ no naka de ~ ga ichiban",
    "meaning": "Among ~, X is the most ~",
    "category": "Comparisons & Degree",
    "formation": "Category (+ の中) で + Item + がいちばん + Adjective です\nQuestion Word (どれ・だれ・いつ・どこ) + がいちばん + Adj ですか",
    "explanation": "When picking #1 out of 3 or more items ('the best / most'), set the group with [Group]の中で, name the winner with が, and add いちばん ('number one / most') right before the adjective: スポーツの中でサッカーがいちばん好きです ('Among sports, I like soccer best'). To ask 'which/who/where is the most ~?', swap the item for 何・だれ・どこ・どれ・いつ!",
    "examples": [
      {
        "jp": "スポーツの中[なか]でサッカーがいちばん好[す]きです。",
        "romaji": "Supootsu no naka de sakkaa ga ichiban suki desu.",
        "en": "Among sports, I like soccer the most.",
        "ur": "کھیلوں میں مجھے فٹبال سب سے زیادہ پسند ہے۔",
        "sd": "راندين ۾ مون کي فٽبال سڀ کان وڌيڪ پسند آهي."
      },
      {
        "jp": "一年[いちねん]でいつがいちばん寒[さむ]いですか。",
        "romaji": "Ichinen de itsu ga ichiban samui desu ka.",
        "en": "When is it coldest in the year?",
        "ur": "سال میں سب سے زیادہ سردی کب ہوتی ہے؟",
        "sd": "سال ۾ سڀ کان وڌيڪ سيءُ ڪڏهن پوندو آهي؟"
      },
      {
        "jp": "家族[かぞく]の中[なか]でだれがいちばん早[はや]く起[お]きますか。",
        "romaji": "Kazoku no naka de dare ga ichiban hayaku okimasu ka.",
        "en": "Who wakes up earliest in your family?",
        "ur": "آپ کے خاندان میں سب سے جلدی کون اٹھتا ہے؟",
        "sd": "توهان جي گهر ۾ سڀ کان جلدي ڪير اٿندو آهي؟"
      },
      {
        "jp": "日本[にほん]でどこがいちばん有名[ゆうめい]ですか。",
        "romaji": "Nihon de doko ga ichiban yuumei desu ka.",
        "en": "Where is the most famous place in Japan?",
        "ur": "جاپان میں سب سے مشہور جگہ کون سی ہے؟",
        "sd": "جاپان ۾ سڀ کان مشهور هنڌ ڪهڙو آهي؟"
      }
    ],
    "quiz": {
      "prompt": "果物[くだもの]の中[なか]でりんご（　　）いちばん好[す]きです。",
      "promptEn": "Among fruits, I like apples the most.",
      "options": [
        "は",
        "を",
        "が",
        "に"
      ],
      "correctIndex": 2,
      "explanation": "が marks the superlative subject before いちばん."
    },
    "formLabel": "Form of Word",
    "verbForm": "Category + の中で\nItem + がいちばん + Adj",
    "exercises": [
      {
        "jp": "スポーツの中でサッカーがいちばん好きです。",
        "en": "Among sports, I like soccer the most.",
        "ur": "کھیلوں میں مجھے فٹ بال سب سے زیادہ پسند ہے۔",
        "sd": "راندين ۾ مون کي فٽبال سڀ کان وڌيڪ پسند آهي.",
        "kind": "exercise"
      },
      {
        "jp": "一年でいつがいちばん寒いですか。",
        "en": "When is it coldest in the year?",
        "ur": "سال میں سب سے زیادہ سردی کب ہوتی ہے؟",
        "sd": "سال ۾ سڀ کان وڌيڪ ٿڌ ڪڏهن پوندي آهي؟",
        "kind": "exercise"
      },
      {
        "jp": "日本料理の中ですしがいちばんおいしいです。",
        "en": "Among Japanese dishes, sushi is the most delicious.",
        "ur": "جاپانی کھانوں میں سوشی سب سے زیادہ مزیدار ہے۔",
        "sd": "جاپاني کاڌن ۾ سوشي سڀ کان وڌيڪ لذيذ آهي.",
        "kind": "exercise"
      },
      {
        "jp": "クラスでだれがいちばん背が高いですか。",
        "en": "Who is the tallest in the class?",
        "ur": "کلاس میں سب سے لمبا کون ہے؟",
        "sd": "ڪلاس ۾ سڀ کان ڊگهو ڪير آهي؟",
        "kind": "homework"
      },
      {
        "jp": "果物の中でバナナがいちばん好きです。",
        "en": "Among fruits, I like bananas the most.",
        "ur": "پھلوں میں مجھے کیلا سب سے زیادہ پسند ہے۔",
        "sd": "ميون ۾ مون کي ڪيلو سڀ کان وڌيڪ پسند آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-66",
    "level": "N5",
    "lessonNumber": 62,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "Adjective + の (adjective + no)",
    "kana": "〜の",
    "romaji": "~ no",
    "meaning": "The one that ~ (replaces noun)",
    "category": "Adjectives & Modifiers",
    "formation": "い-Adjective + の ('the ~ one')\nな-Adjective + な + の\nVerb Plain Form + の",
    "explanation": "When everyone already knows which noun you're talking about (like shirts, bags, or apples), don't repeat the noun — just put の right after an adjective or plain verb to mean 'the ... one' or 'the ... ones': 赤いのをください ('Give me the red one please'). Remember that な-adjectives keep な before の (静かなの).",
    "examples": [
      {
        "jp": "赤[あか]いのを三[みっ]つください。",
        "romaji": "Akai no o mittsu kudasai.",
        "en": "Please give me three red ones.",
        "ur": "براہِ کرم مجھے تین لال والے دیں۔",
        "sd": "مهرباني ڪري مون کي ٽي ڳاڙها وارا ڏيو."
      },
      {
        "jp": "もっと安[やす]いのはありませんか。",
        "romaji": "Motto yasui no wa arimasen ka.",
        "en": "Don’t you have a cheaper one?",
        "ur": "کیا آپ کے پاس کوئی سستا والا نہیں ہے؟",
        "sd": "ڇا توهان وٽ ڪو سستو وارو ناهي؟"
      },
      {
        "jp": "静[しず]かなのが好[す]きです。",
        "romaji": "Shizuka na no ga suki desu.",
        "en": "I like a quiet one.",
        "ur": "مجھے پرسکون والا پسند ہے۔",
        "sd": "مون کي پرسڪون وارو پسند آهي."
      },
      {
        "jp": "母[はは]が作[つく]ったのを食[た]べました。",
        "romaji": "Haha ga tsukutta no o tabemashita.",
        "en": "I ate the one my mother made.",
        "ur": "میں نے وہ کھایا جو امّی نے بنایا تھا۔",
        "sd": "مون اهو کاڌو جيڪو امڙ ٺاهيو هو."
      }
    ],
    "quiz": {
      "prompt": "このかばんは大[おお]きいです。もっと（　　）がほしいです。",
      "promptEn": "This bag is big. I want a smaller one.",
      "options": [
        "小さい",
        "小さいの",
        "小さな",
        "小さくの"
      ],
      "correctIndex": 1,
      "explanation": "の replaces the noun かばん after the adjective 小さい."
    },
    "formLabel": "Form of Word",
    "verbForm": "い-Adj + の\nな-Adj + な + の\nPlain Verb + の",
    "exercises": [
      {
        "jp": "赤いのを三つください。",
        "en": "Please give me three red ones.",
        "ur": "براہِ کرم تین لال والے دے دیں۔",
        "sd": "مهرباني ڪري ٽي ڳاڙها وارا ڏيو.",
        "kind": "exercise"
      },
      {
        "jp": "もっと安いのはありませんか。",
        "en": "Don't you have a cheaper one?",
        "ur": "کیا اس سے زیادہ سستا والا نہیں ہے؟",
        "sd": "ڇا ان کان وڌيڪ سستو وارو ناهي؟",
        "kind": "exercise"
      },
      {
        "jp": "大きいのより小さいのがいいです。",
        "en": "I prefer a small one over a big one.",
        "ur": "بڑے والے سے چھوٹا والا بہتر ہے۔",
        "sd": "وڏي واري کان ننڍو وارو سٺو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "きれいなのを一つ選びました。",
        "en": "I chose one pretty one.",
        "ur": "میں نے ایک خوبصورت والا چن لیا۔",
        "sd": "مون هڪ سهڻو وارو چونڊيو.",
        "kind": "homework"
      },
      {
        "jp": "新しいのを買いたいです。",
        "en": "I want to buy a new one.",
        "ur": "میں نیا والا خریدنا چاہتا ہوں۔",
        "sd": "مان نئون وارو خريد ڪرڻ چاهيان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-34",
    "level": "N5",
    "lessonNumber": 63,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～たい form (-tai form)",
    "kana": "〜たいです",
    "romaji": "~tai desu",
    "meaning": "I want to ~ (speaker’s desire)",
    "category": "Desire, Intent & Ability",
    "formation": "Verb ます-stem + たいです\n(Negative: Verb ます-stem + たくないです)",
    "explanation": "To say what YOU want to do ('I want to eat / go / buy'), drop ます and add たいです: 食べます → 食べたいです. Because たい acts just like an い-adjective, 'don't want to' is たくないです and 'wanted to' is たかったです. You can also mark the object with either を or が — both are correct, though が often puts extra focus on what you crave!",
    "examples": [
      {
        "jp": "日本[にほん]のおすしが食[た]べたいです。",
        "romaji": "Nihon no osushi ga tabetai desu.",
        "en": "I want to eat Japanese sushi.",
        "ur": "میں جاپانی سوشی کھانا چاہتا ہوں۔",
        "sd": "مان جاپاني سوشي کائڻ چاهيان ٿو."
      },
      {
        "jp": "今日[きょう]はどこへも行[い]きたくないです。",
        "romaji": "Kyou wa doko e mo ikitakunai desu.",
        "en": "I don’t want to go anywhere today.",
        "ur": "آج میرا کہیں جانے کا دل نہیں ہے۔",
        "sd": "اڄ منهنجو ڪٿي به وڃڻ جو دل ناهي."
      },
      {
        "jp": "来年[らいねん]、日本[にほん]へ旅行[りょこう]に行[い]きたいです。",
        "romaji": "Rainen, Nihon e ryokou ni ikitai desu.",
        "en": "Next year, I want to go on a trip to Japan.",
        "ur": "اگلے سال میں جاپان کے سفر پر جانا چاہتا ہوں۔",
        "sd": "ايندڙ سال مان جاپان جي سفر تي وڃڻ چاهيان ٿو."
      },
      {
        "jp": "冷[つめ]たい水[みず]が飲[の]みたいです。",
        "romaji": "Tsumetai mizu ga nomitai desu.",
        "en": "I want to drink cold water.",
        "ur": "میں ٹھنڈا پانی پینا چاہتا ہوں۔",
        "sd": "مان ٿڌو پاڻي پيئڻ چاهيان ٿو."
      }
    ],
    "quiz": {
      "prompt": "夏休[なつやす]みに海[うみ]へ（　　）です。",
      "promptEn": "I want to go to the beach during summer vacation.",
      "options": [
        "行くたい",
        "行きたい",
        "行きたく",
        "行ってたい"
      ],
      "correctIndex": 1,
      "explanation": "Verb stem of 行く is 行き, plus たいです → 行きたいです."
    },
    "verbForm": "ます-stem",
    "exercises": [
      {
        "jp": "日本のおすしが食べたいです。",
        "en": "I want to eat Japanese sushi.",
        "ur": "میں جاپانی سوشی کھانا چاہتا ہوں۔",
        "sd": "مان جاپاني سوشي کائڻ چاهيان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "今日はどこへも行きたくないです。",
        "en": "I don't want to go anywhere today.",
        "ur": "آج میں کہیں بھی جانا نہیں چاہتا۔",
        "sd": "اڄ مان ڪيڏانهن به وڃڻ نٿو چاهيان.",
        "kind": "exercise"
      },
      {
        "jp": "新しいカメラを買いたいです。",
        "en": "I want to buy a new camera.",
        "ur": "میں نیا کیمرہ خریدنا چاہتا ہوں۔",
        "sd": "مان نئون ڪيمرا خريد ڪرڻ چاهيان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "夏休みに海へ行きたいです。",
        "en": "I want to go to the beach during summer vacation.",
        "ur": "گرمی کی چھٹیوں میں سمندر پر جانا چاہتا ہوں۔",
        "sd": "اونهاري جي موڪلن ۾ سمنڊ تي وڃڻ چاهيان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "日本の映画を見たいです。",
        "en": "I want to watch a Japanese movie.",
        "ur": "میں جاپانی فلم دیکھنا چاہتا ہوں۔",
        "sd": "مان جاپاني فلم ڏسڻ چاهيان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r64",
    "level": "N5",
    "lessonNumber": 64,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～た form (ta-form)",
    "kana": "〜た形[けい]（動詞[どうし]の普通形過去[ふつうけいかこ]）",
    "romaji": "~ta form",
    "meaning": "Plain past verb conjugation (た-form)",
    "category": "Verb Forms & Aspect",
    "formation": "Exact same sound change as て-form, just swap て→た and で→だ:\n書いて → 書いた  |  読んで → 読んだ  |  行って → 行った\n食べる → 食べた  |  する → した  |  来る → きた",
    "explanation": "If you already know the て-form, congratulations — you ALREADY know the た-form (plain past tense)! Simply change every て to た and every で to だ (行って → 行った, 読んで → 読んだ, 食べて → 食べた). Use た-form in casual past conversation AND inside key patterns like 'have done before' (たことがある) or 'should do' (たほうがいい).",
    "examples": [
      {
        "jp": "昨日[きのう]の夜[よる]、早[はや]く寝[ね]た。",
        "romaji": "Kinou no yoru, hayaku neta.",
        "en": "Last night, I went to bed early (plain).",
        "ur": "کل رات میں جلدی سو گیا۔",
        "sd": "ڪالھ رات مان سوير سمهي پيس."
      },
      {
        "jp": "友達[ともだち]からもらったケーキを食[た]べました。",
        "romaji": "Tomodachi kara moratta keeki o tabemashita.",
        "en": "I ate the cake I got from my friend.",
        "ur": "میں نے دوست سے ملا ہوا کیک کھایا۔",
        "sd": "مون دوست کان مليل ڪيڪ کاڌو."
      },
      {
        "jp": "昨日[きのう]の映画[えいが]はとてもおもしろかった。",
        "romaji": "Kinou no eiga wa totemo omoshirokatta.",
        "en": "Yesterday's movie was very interesting (plain).",
        "ur": "کل کی فلم بہت دلچسپ تھی۔",
        "sd": "ڪالھ واري فلم تمام دلچسپ هئي."
      },
      {
        "jp": "日本[にほん]で買[か]ったお土産[みやげ]をあげました。",
        "romaji": "Nihon de katta omiyage o agemashita.",
        "en": "I gave the souvenir I bought in Japan.",
        "ur": "میں نے جاپان سے خریدا ہوا تحفہ دیا۔",
        "sd": "مون جاپان مان خريد ڪيل تحفو ڏنو."
      }
    ],
    "quiz": {
      "prompt": "動詞[どうし]「飲[の]む」のた形[けい]はどれですか。",
      "promptEn": "What is the ta-form of 飲む (nomu)?",
      "options": [
        "のんだ",
        "のんた",
        "のみた",
        "のった"
      ],
      "correctIndex": 0,
      "explanation": "飲む → 飲んで in te-form, so its ta-form is 飲んだ (nonda)."
    },
    "verbForm": "Group 1: った・んだ・いた・いだ・した\nGroup 2: stem + た\nGroup 3: した・きた",
    "exercises": [
      {
        "jp": "昨日の夜、早く寝た。",
        "en": "Last night, I went to bed early.",
        "ur": "کل رات میں جلدی سو گیا۔",
        "sd": "ڪالھ رات مان جلدي سمهي پيس.",
        "kind": "exercise"
      },
      {
        "jp": "友達からもらったケーキを食べました。",
        "en": "I ate the cake I got from my friend.",
        "ur": "میں نے وہ کیک کھایا جو دوست سے ملا تھا۔",
        "sd": "مون اهو ڪيڪ کاڌو جيڪو دوست کان مليو هو.",
        "kind": "exercise"
      },
      {
        "jp": "駅で友達に会った。",
        "en": "I met my friend at the station.",
        "ur": "میں اسٹیشن پر دوست سے ملا۔",
        "sd": "مان اسٽيشن تي دوست سان مليس.",
        "kind": "exercise"
      },
      {
        "jp": "図書館で本を読んだ。",
        "en": "I read a book at the library.",
        "ur": "میں نے لائبریری میں کتاب پڑھی۔",
        "sd": "مون لائبريريءَ ۾ ڪتاب پڙهيو.",
        "kind": "homework"
      },
      {
        "jp": "日曜日、公園へ行った。",
        "en": "On Sunday, I went to the park.",
        "ur": "اتوار کو میں پارک گیا۔",
        "sd": "آچر تي مان پارڪ ويس.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-38",
    "level": "N5",
    "lessonNumber": 65,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～たことがある (-ta koto ga aru)",
    "kana": "〜たことがあります",
    "romaji": "~ta koto ga arimasu",
    "meaning": "Have had the experience of ~ing",
    "category": "Verb Forms & Aspect",
    "formation": "Verb た-form + ことがあります (have done)\nVerb た-form + ことがありません (have never done)",
    "explanation": "Put ことがあります right after a た-form verb to talk about past life experiences — 'I have climbed Mt. Fuji before' (登ったことがあります) or 'I have never eaten natto' (食べたことがありません). Be careful not to use this for yesterday or last week! It is ONLY for talking about whether an experience exists in your life at all.",
    "examples": [
      {
        "jp": "富士山[ふじさん]に登[のぼ]ったことがあります。",
        "romaji": "Fujisan ni nobotta koto ga arimasu.",
        "en": "I have climbed Mt. Fuji before.",
        "ur": "میں پہلے ماؤنٹ فوجی پر چڑھ چکا ہوں۔",
        "sd": "مان اڳ ۾ مائونٽ فوجيءَ تي چڙهي چڪو آهيان."
      },
      {
        "jp": "納豆[なっとう]を食[た]べたことがありません。",
        "romaji": "Nattou o tabeta koto ga arimasen.",
        "en": "I have never eaten natto.",
        "ur": "میں نے کبھی ناتّو نہیں کھایا۔",
        "sd": "مون ڪڏهن به ناتّو ناهي کاڌو."
      },
      {
        "jp": "一度[いちど]、京都[きょうと]へ行[い]ったことがあります。",
        "romaji": "Ichido, Kyouto e itta koto ga arimasu.",
        "en": "I have been to Kyoto once.",
        "ur": "میں ایک بار کیوٹو جا چکا ہوں۔",
        "sd": "مان هڪ ڀيرو ڪيوٽو وڃي چڪو آهيان."
      },
      {
        "jp": "馬[うま]に乗[の]ったことがありますか。",
        "romaji": "Uma ni notta koto ga arimasu ka.",
        "en": "Have you ever ridden a horse?",
        "ur": "کیا آپ نے کبھی گھوڑے کی سواری کی ہے؟",
        "sd": "ڇا توهان ڪڏهن گهوڙي تي سواري ڪئي آهي؟"
      }
    ],
    "quiz": {
      "prompt": "日本[にほん]へ（　　）ことがありますか。",
      "promptEn": "Have you ever been to Japan?",
      "options": [
        "行く",
        "行って",
        "行った",
        "行かない"
      ],
      "correctIndex": 2,
      "explanation": "Past experience uses the た-form (行った) + ことがあります."
    },
    "verbForm": "た-form (Plain Past)",
    "exercises": [
      {
        "jp": "富士山に登ったことがあります。",
        "en": "I have climbed Mt. Fuji before.",
        "ur": "میں ماؤنٹ فوجی پر چڑھ چکا ہوں۔",
        "sd": "مان مائونٽ فوجيءَ تي چڙهيو آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "納豆を食べたことがありません。",
        "en": "I have never eaten natto.",
        "ur": "میں نے کبھی ناتو نہیں کھایا ہے۔",
        "sd": "مون ڪڏهن ناتو ناهي کاڌو.",
        "kind": "exercise"
      },
      {
        "jp": "日本へ行ったことがありますか。",
        "en": "Have you ever been to Japan?",
        "ur": "کیا آپ کبھی جاپان گئے ہیں؟",
        "sd": "ڇا توهان ڪڏهن جاپان ويا آهيو؟",
        "kind": "exercise"
      },
      {
        "jp": "日本の映画を見たことがあります。",
        "en": "I have seen a Japanese movie before.",
        "ur": "میں جاپانی فلم دیکھ چکا ہوں۔",
        "sd": "مان جاپاني فلم ڏسي چڪو آهيان.",
        "kind": "homework"
      },
      {
        "jp": "スキーをしたことがありません。",
        "en": "I have never skied before.",
        "ur": "میں نے کبھی اسکیئنگ نہیں کی ہے۔",
        "sd": "مون ڪڏهن اسڪائينگ ناهي ڪئي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-39",
    "level": "N5",
    "lessonNumber": 66,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～たり、～たりする (-tari, -tari suru)",
    "kana": "〜たり〜たりします",
    "romaji": "~tari ~tari shimasu",
    "meaning": "Do things like A and B",
    "category": "Verb Forms & Aspect",
    "formation": "Verb₁ た-form + り + Verb₂ た-form + り + します・しました",
    "explanation": "Use 〜たり〜たりします to list a couple of sample activities without implying a strict order — just like saying 'I do things like reading and listening to music' (読んだり、聞いたりします). Every listed verb takes た + り, and the final します (or しました for past) sets the tense for the whole sentence.",
    "examples": [
      {
        "jp": "日曜日[にちようび]は本[ほん]を読[よ]んだり、音楽[おんがく]を聞[き]いたりします。",
        "romaji": "Nichiyoubi wa hon o yondari, ongaku o kiitari shimasu.",
        "en": "On Sundays, I do things like reading books and listening to music.",
        "ur": "اتوار کو میں کتابیں پڑھنا اور موسیقی سننا وغیرہ کرتا ہوں۔",
        "sd": "آچر تي مان ڪتاب پڙهڻ ۽ موسيقي ٻڌڻ وغيره ڪندو آهيان."
      },
      {
        "jp": "昨日[きのう]は掃除[そうじ]したり、洗濯[せんたく]したりしました。",
        "romaji": "Kinou wa souji shitari, sentaku shitari shimashita.",
        "en": "Yesterday I did cleaning, laundry, and things like that.",
        "ur": "کل میں نے صفائی اور کپڑے دھونا وغیرہ کیا۔",
        "sd": "ڪالھ مون صفائي ۽ ڪپڙا ڌوئڻ وغيره ڪيا."
      },
      {
        "jp": "休[やす]みの日[ひ]は買い物[かいもの]をしたり、映画[えいが]を見[み]たりします。",
        "romaji": "Yasumi no hi wa kaimono o shitari, eiga o mitari shimasu.",
        "en": "On days off, I do things like shopping and watching movies.",
        "ur": "چھٹی کے دن میں خریداری اور فلم دیکھنے جیسے کام کرتا ہوں۔",
        "sd": "موڪل جي ڏينهن مان خريداري ڪرڻ ۽ فلم ڏسڻ جهڙا ڪم ڪندو آهيان."
      },
      {
        "jp": "先週末[せんしゅうまつ]、友達[ともだち]と遊[あそ]んだり、料理[りょうり]を作[つく]ったりしました。",
        "romaji": "Senshuumatsu, tomodachi to asondari, ryouri o tsukuttari shimashita.",
        "en": "Last weekend, I did things like hanging out with friends and cooking.",
        "ur": "پچھلے ویک اینڈ پر دوستوں کے ساتھ گھومنے اور کھانا پکانے جیسے کام کیے۔",
        "sd": "گذريل هفتي جي آخر ۾ دوستن سان گهمڻ ۽ ماني پچائڻ جهڙا ڪم ڪيا."
      }
    ],
    "quiz": {
      "prompt": "休[やす]みの日[ひ]は映画[えいが]を（　　）、買[か]い物[もの]をしたりします。",
      "promptEn": "On my days off, I watch movies, go shopping, and so on.",
      "options": [
        "見て",
        "見たり",
        "見るたり",
        "見った"
      ],
      "correctIndex": 1,
      "explanation": "た-form of 見る is 見た, adding り gives 見たり."
    },
    "verbForm": "た-form",
    "exercises": [
      {
        "jp": "日曜日は本を読んだり、音楽を聞いたりします。",
        "en": "On Sundays, I do things like reading books and listening to music.",
        "ur": "اتوار کو میں کتاب پڑھنے اور موسیقی سننے جیسے کام کرتا ہوں۔",
        "sd": "آچر تي مان ڪتاب پڙهڻ ۽ موسيقي ٻڌڻ جهڙا ڪم ڪندو آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "昨日は掃除したり、洗濯したりしました。",
        "en": "Yesterday I did cleaning, laundry, and things like that.",
        "ur": "کل میں نے صفائی اور کپڑے دھونے جیسے کام کیے۔",
        "sd": "ڪالھ مون صفائي ۽ ڪپڙا ڌوئڻ جهڙا ڪم ڪيا.",
        "kind": "exercise"
      },
      {
        "jp": "休みの日はテレビを見たり、寝たりします。",
        "en": "On holidays, I watch TV, sleep, and things like that.",
        "ur": "چھٹی کے دن ٹی وی دیکھنے اور سونے جیسے کام کرتا ہوں۔",
        "sd": "موڪل جي ڏينهن ٽي وي ڏسڻ ۽ سمهڻ جهڙا ڪم ڪريان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "京都でお寺を見たり、写真を撮ったりしました。",
        "en": "In Kyoto, I visited temples, took photos, and such.",
        "ur": "کیوٹو میں مندر دیکھنے اور تصویریں کھینچنے جیسے کام کیے۔",
        "sd": "ڪيوٽو ۾ مندر ڏسڻ ۽ فوٽو ڪڍڻ جهڙا ڪم ڪيا.",
        "kind": "homework"
      },
      {
        "jp": "週末は日本語を勉強したり、買い物をしたりします。",
        "en": "On weekends, I study Japanese, go shopping, and so on.",
        "ur": "ویک اینڈ پر جاپانی پڑھنے اور خریداری جیسے کام کرتا ہوں۔",
        "sd": "هفتي جي آخر ۾ جاپاني پڙهڻ ۽ خريداري ڪرڻ جهڙا ڪم ڪندو آهيان.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r67",
    "level": "N5",
    "lessonNumber": 67,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～ほうがいい (-hou ga ii)",
    "kana": "〜ほうがいい",
    "romaji": "~hou ga ii",
    "meaning": "You'd better do ~ / should not ~ (advice)",
    "category": "Requests & Obligations",
    "formation": "Verb た-form + ほうがいいです (You should / had better...)\nVerb ない-form + ほうがいいです (You shouldn't / had better not...)",
    "explanation": "When giving practical advice ('You'd better... / You should...'), use the た-form + ほうがいいです (早く寝たほうがいいですよ 'You should go to bed early'). To advise NOT doing something ('You shouldn't...'), use the ない-form + ほうがいいです (飲まないほうがいいです). Tip: reserve this mostly for friendly tips — using it directly to a boss can sound bossy!",
    "examples": [
      {
        "jp": "風邪[かぜ]ですから、早[はや]く寝[ね]たほうがいいですよ。",
        "romaji": "Kaze desu kara, hayaku neta hou ga ii desu yo.",
        "en": "Since you have a cold, you'd better go to bed early.",
        "ur": "آپ کو نزلہ ہے اس لیے جلدی سو جانا بہتر ہوگا۔",
        "sd": "توهان کي زڪام آهي ان ڪري سوير سمهڻ بهتر ٿيندو."
      },
      {
        "jp": "夜[よる]遅[おそ]くコーヒーを飲[の]まないほうがいいです。",
        "romaji": "Yoru osoku koohii o nomanai hou ga ii desu.",
        "en": "You shouldn't drink coffee late at night.",
        "ur": "رات دیر گئے کافی نہ پینا ہی بہتر ہے۔",
        "sd": "رات جو دير سان ڪافي نه پيئڻ ئي بهتر آهي."
      },
      {
        "jp": "薬[くすり]を飲[の]んだほうがいいですよ。",
        "romaji": "Kusuri o nonda hou ga ii desu yo.",
        "en": "You'd better take some medicine.",
        "ur": "آپ کو دوا کھا لینی چاہیے۔",
        "sd": "توهان کي دوا کائي وٺڻ گهرجي."
      },
      {
        "jp": "あまり無理[むり]をしないほうがいいです。",
        "romaji": "Amari muri o shinai hou ga ii desu.",
        "en": "You shouldn't push yourself too hard.",
        "ur": "زیادہ خود پر بوجھ نہ ڈالنا بہتر ہے۔",
        "sd": "گهڻو پاڻ تي بار نه وجهڻ بهتر آهي."
      }
    ],
    "quiz": {
      "prompt": "毎日[まいにち]、野菜[やさい]をもっと（　　）ほうがいいです。",
      "promptEn": "You should eat more vegetables every day.",
      "options": [
        "食[た]べて",
        "食[た]べた",
        "食[た]べます",
        "食[た]べるの"
      ],
      "correctIndex": 1,
      "explanation": "Giving advice uses Verb た-form (食べた) + ほうがいい."
    },
    "verbForm": "た-form (should do)\nない-form (should not)",
    "exercises": [
      {
        "jp": "風邪ですから、早く寝たほうがいいですよ。",
        "en": "Since you have a cold, you'd better go to bed early.",
        "ur": "کیونکہ نزلہ ہے، جلدی سو جانا بہتر ہوگا۔",
        "sd": "ڇاڪاڻ ته زڪام آهي، جلدي سمهي پوڻ بهتر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "夜遅くコーヒーを飲まないほうがいいです。",
        "en": "You shouldn't drink coffee late at night.",
        "ur": "رات دیر گئے کافی نہ پینا بہتر ہے۔",
        "sd": "رات جو دير سان ڪافي نه پيئڻ بهتر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "毎日少し運動したほうがいいです。",
        "en": "It's better to exercise a little every day.",
        "ur": "روزانہ تھوڑی ورزش کرنا بہتر ہے۔",
        "sd": "روزانو ٿوري ورزش ڪرڻ بهتر آهي.",
        "kind": "exercise"
      },
      {
        "jp": "寒いから、コートを着たほうがいいです。",
        "en": "Since it's cold, you should wear a coat.",
        "ur": "کیونکہ سردی ہے، کوٹ پہن لینا بہتر ہے۔",
        "sd": "ڇاڪاڻ ته ٿڌ آهي، ڪوٽ پائڻ بهتر آهي.",
        "kind": "homework"
      },
      {
        "jp": "明日テストだから、ゲームをしないほうがいいです。",
        "en": "Since there's a test tomorrow, you shouldn't play games.",
        "ur": "کل ٹیسٹ ہے، اس لیے گیم نہ کھیلنا بہتر ہے۔",
        "sd": "سڀاڻي ٽيسٽ آهي، تنهنڪري گيم نه کيڏڻ بهتر آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-44",
    "level": "N5",
    "lessonNumber": 68,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～とき (-toki)",
    "kana": "〜とき",
    "romaji": "~ toki",
    "meaning": "When ~ / At the time of ~",
    "category": "Time & Sequence",
    "formation": "Verb Plain / い-Adj + 時 (とき)\nな-Adj + な + 時  |  Noun + の + 時",
    "explanation": "Put 時 (とき, 'when') right after a clause to say WHEN something happened or happens — just remember な after a な-adjective (暇な時 'when free') and の after a noun (子どもの時 'when a child'). Watch the verb tense before 時: dictionary form means BEFORE the event completes (日本へ行く時 'on the way to Japan'), while た-form means AFTER (日本へ行った時 'when I arrived in Japan').",
    "examples": [
      {
        "jp": "日本[にほん]へ行[い]く時[とき]、カメラを買[か]いました。",
        "romaji": "Nihon e iku toki, kamera o kaimashita.",
        "en": "When going to Japan (before leaving), I bought a camera.",
        "ur": "جاپان جاتے وقت میں نے کیمرہ خریدا۔",
        "sd": "جاپان ويندي وقت مون ڪئميرا خريد ڪئي."
      },
      {
        "jp": "暇[ひま]な時[とき]、よく本[ほん]を読[よ]みます。",
        "romaji": "Hima na toki, yoku hon o yomimasu.",
        "en": "When I am free, I often read books.",
        "ur": "جب میں فارغ ہوتا ہوں تو اکثر کتابیں پڑھتا ہوں۔",
        "sd": "جڏهن مان واندو هوندو آهيان ته اڪثر ڪتاب پڙهندو آهيان."
      },
      {
        "jp": "子[こ]どもの時[とき]、よくこの公園[こうえん]で遊[あそ]びました。",
        "romaji": "Kodomo no toki, yoku kono kouen de asobimashita.",
        "en": "When I was a child, I often played in this park.",
        "ur": "بچپن میں، میں اکثر اس پارک میں کھیلتا تھا۔",
        "sd": "ننڍپڻ ۾، مان گهڻو ڪري هن پارڪ ۾ کيڏندو هوس."
      },
      {
        "jp": "眠[ねむ]い時[とき]、コーヒーを飲[の]みます。",
        "romaji": "Nemui toki, koohii o nomimasu.",
        "en": "When I feel sleepy, I drink coffee.",
        "ur": "جب نیند آ رہی ہو تو میں کافی پیتا ہوں۔",
        "sd": "جڏهن ننڊ ايندي آهي تڏهن مان ڪافي پيئان ٿو."
      }
    ],
    "quiz": {
      "prompt": "子[こ]どもの（　　）、よく川[かわ]で泳[およ]ぎました。",
      "promptEn": "When I was a child, I often swam in the river.",
      "options": [
        "時",
        "の時",
        "な時",
        "だった"
      ],
      "correctIndex": 1,
      "explanation": "子ども is a noun, so it connects to 時 with の (子どもの時)."
    },
    "verbForm": "Plain Verb (辞書形・た)\nい-Adj\nな-Adj + な\nNoun + の",
    "exercises": [
      {
        "jp": "日本へ行く時、カメラを買いました。",
        "en": "When going to Japan (before leaving), I bought a camera.",
        "ur": "جاپان جاتے وقت (روانگی سے پہلے) میں نے کیمرہ خریدا۔",
        "sd": "جاپان وڃڻ وقت (نڪرڻ کان اڳ) مون ڪيمرا خريد ڪئي.",
        "kind": "exercise"
      },
      {
        "jp": "暇な時、よく本を読みます。",
        "en": "When I am free, I often read books.",
        "ur": "جب فارغ ہوتا ہوں تو اکثر کتابیں پڑھتا ہوں۔",
        "sd": "جڏهن واندو هوندو آهيان تڏهن گهڻو ڪري ڪتاب پڙهندو آهيان.",
        "kind": "exercise"
      },
      {
        "jp": "子どもの時、よく泳ぎました。",
        "en": "When I was a child, I often swam.",
        "ur": "بچپن میں، میں اکثر تیراکی کرتا تھا۔",
        "sd": "ننڍپڻ ۾، مان گهڻو ترندو هوس.",
        "kind": "exercise"
      },
      {
        "jp": "家に帰った時、母に電話します。",
        "en": "When I get home, I call my mother.",
        "ur": "جب گھر پہنچ جاتا ہوں تو امّی کو فون کرتا ہوں۔",
        "sd": "جڏهن گهر پهچي ويندو آهيان ته امڙ کي فون ڪندو آهيان.",
        "kind": "homework"
      },
      {
        "jp": "時間がない時、バスで行きます。",
        "en": "When I don't have time, I go by bus.",
        "ur": "جب وقت نہ ہو تو بس سے جاتا ہوں۔",
        "sd": "جڏهن وقت نه هوندو آهي ته بس ذريعي ويندو آهيان.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-10",
    "level": "N5",
    "lessonNumber": 69,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "A や B (A ya B)",
    "kana": "や",
    "romaji": "ya",
    "meaning": "And (non-exhaustive list, \"things like A and B\")",
    "category": "Particles",
    "formation": "Noun A + や + Noun B (+ など)",
    "explanation": "Whereas と lists EVERY single item ('A and B, period'), や picks just a couple of sample examples ('A, B, and things like that'). Often speakers finish the list with など ('etc.') right after the last noun: ペンやノートなど ('pens, notebooks, and such').",
    "examples": [
      {
        "jp": "かばんの中[なか]にペンやノートなどがあります。",
        "romaji": "Kaban no naka ni pen ya nooto nado ga arimasu.",
        "en": "Inside the bag there are pens, notebooks, and such.",
        "ur": "بیگ کے اندر قلم، کاپیاں وغیرہ ہیں۔",
        "sd": "ٿيلهي اندر قلم، ڪاپيون وغيره آهن."
      },
      {
        "jp": "休[やす]みの日[ひ]に映画[えいが]や音楽[おんがく]を楽[たの]しみます。",
        "romaji": "Yasumi no hi ni eiga ya ongaku o tanoshimimasu.",
        "en": "On days off, I enjoy movies, music, and things like that.",
        "ur": "چھٹی کے دن فلمیں اور موسیقی وغیرہ سے لطف اٹھاتا ہوں۔",
        "sd": "موڪل جي ڏينهن فلمون ۽ موسيقي وغيره ڏسندو/ٻڌندو آهيان."
      },
      {
        "jp": "机[つくえ]の上[うえ]にパソコンや辞書[じしょ]などがあります。",
        "romaji": "Tsukue no ue ni pasokon ya jisho nado ga arimasu.",
        "en": "There are things like a laptop and a dictionary on the desk.",
        "ur": "میز پر لیپ ٹاپ اور ڈکشنری وغیرہ رکھی ہیں۔",
        "sd": "ميز تي ليپ ٽاپ ۽ ڊڪشنري وغيره رکيل آهن."
      },
      {
        "jp": "冷蔵庫[れいぞうこ]の中[なか]に牛乳[ぎゅうにゅう]や卵[たまご]があります。",
        "romaji": "Reizouko no naka ni gyuunyuu ya tamago ga arimasu.",
        "en": "There are things like milk and eggs in the fridge.",
        "ur": "فریج کے اندر دودھ اور انڈے وغیرہ ہیں۔",
        "sd": "فرج اندر کير ۽ آنا وغيره آهن."
      }
    ],
    "quiz": {
      "prompt": "部屋[へや]にテレビ（　　）机[つくえ]などがあります。",
      "promptEn": "In the room there is a TV, a desk, and so on.",
      "options": [
        "と",
        "や",
        "の",
        "に"
      ],
      "correctIndex": 1,
      "explanation": "や pairs naturally with など for a partial list of examples."
    },
    "formLabel": "Form of Word",
    "verbForm": "Noun₁ + や + Noun₂ (+ など)",
    "exercises": [
      {
        "jp": "かばんの中にペンやノートなどがあります。",
        "en": "Inside the bag there are pens, notebooks, and such.",
        "ur": "بیگ کے اندر قلم اور کاپی وغیرہ ہیں۔",
        "sd": "بيگ اندر قلم ۽ ڪاپي وغيره آهن.",
        "kind": "exercise"
      },
      {
        "jp": "休みの日に映画や音楽を楽しみます。",
        "en": "On days off, I enjoy movies, music, and things like that.",
        "ur": "چھٹی کے دن میں فلموں اور موسیقی وغیرہ سے لطف اٹھاتا ہوں۔",
        "sd": "موڪل جي ڏينهن مان فلمن ۽ موسيقيءَ وغيره جو مزو وٺان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "スーパーでりんごやバナナを買いました。",
        "en": "At the supermarket I bought apples, bananas, and such.",
        "ur": "سپر مارکیٹ سے میں نے سیب اور کیلے وغیرہ خریدے۔",
        "sd": "سپر مارڪيٽ تان مون صوف ۽ ڪيلا وغيره خريد ڪيا.",
        "kind": "exercise"
      },
      {
        "jp": "町に病院や銀行などがあります。",
        "en": "In town there are hospitals, banks, and the like.",
        "ur": "شہر میں اسپتال اور بینک وغیرہ ہیں۔",
        "sd": "شهر ۾ اسپتالون ۽ بينڪون وغيره آهن.",
        "kind": "homework"
      },
      {
        "jp": "部屋に机やいすなどがあります。",
        "en": "In the room there are a desk, chairs, and so on.",
        "ur": "کمرے میں میز اور کرسیاں وغیرہ ہیں۔",
        "sd": "ڪمري ۾ ميز ۽ ڪرسيون وغيره آهن.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-40",
    "level": "N5",
    "lessonNumber": 70,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "なる (naru)",
    "kana": "〜になる・〜くなる",
    "romaji": "~ ni naru / ~ku naru",
    "meaning": "To become ~ (change of state)",
    "category": "Verb Forms & Aspect",
    "formation": "い-Adjective (drop い) + くなる・なります\nな-Adjective / Noun + になる・なります",
    "explanation": "Use なる ('to become') whenever something naturally changes state over time: swap the final い of an い-adjective for くなる (寒い → 寒くなります 'gets cold'), and add になる after a noun or な-adjective (医者になります 'become a doctor', 静かになります 'become quiet'). Compare with します (someone actively makes it change)!",
    "examples": [
      {
        "jp": "春[はる]になって、暖[あたた]かくなりました。",
        "romaji": "Haru ni natte, atatakaku narimashita.",
        "en": "Spring has come and it has become warm.",
        "ur": "بہار آ گئی اور موسم گرم ہو گیا ہے۔",
        "sd": "بهار اچي وئي ۽ موسم گرم ٿي وئي آهي."
      },
      {
        "jp": "将来[しょうらい]、医者[いしゃ]になりたいです。",
        "romaji": "Shourai, isha ni naritai desu.",
        "en": "In the future, I want to become a doctor.",
        "ur": "مستقبل میں میں ڈاکٹر بننا چاہتا ہوں۔",
        "sd": "مستقبل ۾ مان ڊاڪٽر بڻجڻ چاهيان ٿو."
      },
      {
        "jp": "夜[よる]になって、町[まち]が静[しず]かになりました。",
        "romaji": "Yoru ni natte, machi ga shizuka ni narimashita.",
        "en": "Night fell, and the town became quiet.",
        "ur": "رات ہو گئی اور شہر پرسکون ہو گیا۔",
        "sd": "رات پئجي وئي ۽ شهر پرسڪون ٿي ويو."
      },
      {
        "jp": "毎日[まいにち]練習[れんしゅう]して、日本語[にほんご]が上手[じょうず]になりました。",
        "romaji": "Mainichi renshuu shite, Nihongo ga jouzu ni narimashita.",
        "en": "By practicing every day, I became good at Japanese.",
        "ur": "روزانہ مشق کر کے میری جاپانی اچھی ہو گئی۔",
        "sd": "روزانو مشق ڪري منهنجي جاپاني سٺي ٿي وئي."
      }
    ],
    "quiz": {
      "prompt": "日本語[にほんご]がだんだん（　　）なりましたね。",
      "promptEn": "Your Japanese has gradually become skillful, hasn’t it?",
      "options": [
        "上手",
        "上手に",
        "上手くて",
        "上手な"
      ],
      "correctIndex": 1,
      "explanation": "上手 is a na-adjective, so it takes に before なります."
    },
    "verbForm": "い-Adj stem + くなる\nな-Adj + になる\nNoun + になる",
    "exercises": [
      {
        "jp": "春になって、暖かくなりました。",
        "en": "Spring came, and it became warm.",
        "ur": "بہار آ گئی اور موسم گرم ہو گیا۔",
        "sd": "بهار اچي ويو ۽ موسم گرم ٿي وئي.",
        "kind": "exercise"
      },
      {
        "jp": "将来、医者になりたいです。",
        "en": "In the future, I want to become a doctor.",
        "ur": "مستقبل میں، میں ڈاکٹر بننا چاہتا ہوں۔",
        "sd": "مستقبل ۾، مان ڊاڪٽر بڻجڻ چاهيان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "五時になって、暗くなりました。",
        "en": "It reached 5 o'clock and got dark.",
        "ur": "پانچ بجے اور اندھیرا ہو گیا۔",
        "sd": "پنج وڳا ۽ اونداهي ٿي وئي.",
        "kind": "exercise"
      },
      {
        "jp": "日本語がだんだん上手になりました。",
        "en": "My Japanese gradually got better.",
        "ur": "میری جاپانی آہستہ آہستہ بہتر ہو گئی۔",
        "sd": "منهنجي جاپاني آهستي آهستي سٺي ٿي وئي.",
        "kind": "homework"
      },
      {
        "jp": "部屋の電気がついて、明るくなりました。",
        "en": "The room light turned on and it became bright.",
        "ur": "کمرے کی بتی جلی اور روشنی ہو گئی۔",
        "sd": "ڪمري جي بتي ٻري ۽ روشني ٿي وئي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-55",
    "level": "N5",
    "lessonNumber": 71,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～と思います (-to omoimasu)",
    "kana": "〜とおもいます",
    "romaji": "~ to omoimasu",
    "meaning": "I think that ~",
    "category": "Conjecture & Appearance",
    "formation": "Verb / い-Adj Plain Form + と思います\nNoun / な-Adj + だ + と思います",
    "explanation": "Share your opinion or prediction by putting your sentence into PLAIN form and adding と思います ('I think that...'): 明日雨が降ると思います ('I think it will rain tomorrow'). Remember two small rules: nouns and な-adjectives MUST include だ before と (雨だと思います), and use 思っています when talking about someone else's ongoing opinion.",
    "examples": [
      {
        "jp": "明日[あした]は雨[あめ]が降[ふ]ると思[おも]います。",
        "romaji": "Ashita wa ame ga furu to omoimasu.",
        "en": "I think it will rain tomorrow.",
        "ur": "میرا خیال ہے کل بارش ہوگی۔",
        "sd": "منهنجو خيال آهي ته سڀاڻي مينهن پوندو."
      },
      {
        "jp": "この本[ほん]はとてもいいと思[おも]います。",
        "romaji": "Kono hon wa totemo ii to omoimasu.",
        "en": "I think this book is very good.",
        "ur": "میرا خیال ہے یہ کتاب بہت اچھی ہے۔",
        "sd": "منهنجو خيال آهي ته هي ڪتاب تمام سٺو آهي."
      },
      {
        "jp": "田中[たなか]さんはもう帰[かえ]ったと思[おも]います。",
        "romaji": "Tanaka-san wa mou kaetta to omoimasu.",
        "en": "I think Mr. Tanaka has already gone home.",
        "ur": "میرے خیال میں تاناکا صاحب پہلے ہی گھر جا چکے ہیں۔",
        "sd": "منهنجي خيال ۾ تاناڪا صاحب اڳي ئي گهر هليو ويو آهي."
      },
      {
        "jp": "この町[まち]はとても便利[べんり]だと思[おも]います。",
        "romaji": "Kono machi wa totemo benri da to omoimasu.",
        "en": "I think this town is very convenient.",
        "ur": "میرے خیال میں یہ شہر بہت سہولت والا ہے۔",
        "sd": "منهنجي خيال ۾ هي شهر تمام سهولتمند آهي."
      }
    ],
    "quiz": {
      "prompt": "田中[たなか]さんはもう家[いえ]に（　　）と思[おも]います。",
      "promptEn": "I think Mr. Tanaka has already gone home.",
      "options": [
        "帰ります",
        "帰った",
        "帰って",
        "帰り"
      ],
      "correctIndex": 1,
      "explanation": "Before と思います, verbs must be in plain form (帰った)."
    },
    "verbForm": "Plain Form Clause (Noun・な-Adj + だ)",
    "exercises": [
      {
        "jp": "明日は雨が降ると思います。",
        "en": "I think it will rain tomorrow.",
        "ur": "میرے خیال میں کل بارش ہوگی۔",
        "sd": "منهنجي خيال ۾ سڀاڻي برسات پوندي.",
        "kind": "exercise"
      },
      {
        "jp": "この本はとてもいいと思います。",
        "en": "I think this book is very good.",
        "ur": "میرے خیال میں یہ کتاب بہت اچھی ہے۔",
        "sd": "منهنجي خيال ۾ هي ڪتاب تمام سٺو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "彼は今日来ないと思います。",
        "en": "I think he won't come today.",
        "ur": "میرے خیال میں وہ آج نہیں آئے گا۔",
        "sd": "منهنجي خيال ۾ هو اڄ نه ايندو.",
        "kind": "exercise"
      },
      {
        "jp": "日本のおすしはおいしいと思います。",
        "en": "I think Japanese sushi is delicious.",
        "ur": "میرے خیال میں جاپانی سوشی مزیدار ہے۔",
        "sd": "منهنجي خيال ۾ جاپاني سوشي لذيذ آهي.",
        "kind": "homework"
      },
      {
        "jp": "その仕事は大変だと思います。",
        "en": "I think that job is tough.",
        "ur": "میرے خیال میں وہ کام مشکل ہے۔",
        "sd": "منهنجي خيال ۾ اهو ڪم ڏکيو آهي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-41",
    "level": "N5",
    "lessonNumber": 72,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～前に (-mae ni)",
    "kana": "〜まえに",
    "romaji": "~ mae ni",
    "meaning": "Before ~",
    "category": "Time & Sequence",
    "formation": "Verb Dictionary Form + 前に + Verb₂\nNoun + の + 前に + Verb₂\nDuration + 前に + Verb₂",
    "explanation": "To say 'before doing X' or 'before event X', ALWAYS use the dictionary form (even if the main sentence is past tense!): 寝る前に歯を磨きます ('I brush my teeth before going to sleep'). With nouns, insert の before 前に (食事の前に 'before the meal'), and with time lengths omit の (三日前に '3 days ago').",
    "examples": [
      {
        "jp": "寝[ね]る前[まえ]に歯[は]を磨[みが]きます。",
        "romaji": "Neru mae ni ha o migakimasu.",
        "en": "I brush my teeth before going to sleep.",
        "ur": "سونے سے پہلے میں دانت صاف کرتا ہوں۔",
        "sd": "سمهڻ کان اڳ مان ڏند صاف ڪندو آهيان."
      },
      {
        "jp": "食事[しょくじ]の前[まえ]に手[て]を洗[あら]いました。",
        "romaji": "Shokuji no mae ni te o araimashita.",
        "en": "I washed my hands before the meal.",
        "ur": "کھانے سے پہلے میں نے ہاتھ دھوئے۔",
        "sd": "مانيءَ کان اڳ مون هٿ ڌوتا."
      },
      {
        "jp": "日本[にほん]へ来[く]る前[まえ]に、日本語[にほんご]を勉強[べんきょう]しました。",
        "romaji": "Nihon e kuru mae ni, Nihongo o benkyou shimashita.",
        "en": "Before coming to Japan, I studied Japanese.",
        "ur": "جاپان آنے سے پہلے میں نے جاپانی سیکھی۔",
        "sd": "جاپان اچڻ کان اڳ مون جاپاني سکي."
      },
      {
        "jp": "三年[さんねん]前[まえ]に大阪[おおさか]へ引[ひ]っ越[こ]しました。",
        "romaji": "Sannen mae ni Oosaka e hikkoshimashita.",
        "en": "I moved to Osaka three years ago.",
        "ur": "تین سال پہلے میں اوساکا منتقل ہوا تھا۔",
        "sd": "ٽي سال اڳ مان اوساڪا لڏي ويس."
      }
    ],
    "quiz": {
      "prompt": "日本[にほん]へ（　　）前[まえ]に、少[すこ]し日本語[にほんご]を勉強[べんきょう]しました。",
      "promptEn": "Before coming to Japan, I studied a little Japanese.",
      "options": [
        "来た",
        "来る",
        "来て",
        "来ます"
      ],
      "correctIndex": 1,
      "explanation": "前に always takes the verb dictionary form (来る), regardless of sentence tense."
    },
    "verbForm": "Dictionary form\nNoun + の",
    "exercises": [
      {
        "jp": "寝る前に歯を磨きます。",
        "en": "I brush my teeth before going to sleep.",
        "ur": "میں سونے سے پہلے دانت برش کرتا ہوں۔",
        "sd": "مان سمهڻ کان اڳ ڏند صاف ڪريان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "食事の前に手を洗いました。",
        "en": "I washed my hands before the meal.",
        "ur": "میں نے کھانے سے پہلے ہاتھ دھوئے۔",
        "sd": "مون ماني کائڻ کان اڳ هٿ ڌوتا.",
        "kind": "exercise"
      },
      {
        "jp": "日本へ来る前に日本語を習いました。",
        "en": "I learned Japanese before coming to Japan.",
        "ur": "جاپان آنے سے پہلے میں نے جاپانی سیکھی۔",
        "sd": "جاپان اچڻ کان اڳ مون جاپاني سکي.",
        "kind": "exercise"
      },
      {
        "jp": "出かける前に電気を消してください。",
        "en": "Please turn off the lights before going out.",
        "ur": "باہر جانے سے پہلے براہِ کرم بتیاں بجھا دیں۔",
        "sd": "ٻاهر وڃڻ کان اڳ مهرباني ڪري بتيون وسائي ڇڏيو.",
        "kind": "homework"
      },
      {
        "jp": "テストの前に図書館で勉強します。",
        "en": "I study at the library before the test.",
        "ur": "میں ٹیسٹ سے پہلے لائبریری میں پڑھتا ہوں۔",
        "sd": "مان ٽيسٽ کان اڳ لائبريريءَ ۾ پڙهان ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-43",
    "level": "N5",
    "lessonNumber": 73,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "～あとで (-ato de)",
    "kana": "〜たあとで",
    "romaji": "~ta ato de",
    "meaning": "After ~ (verb or noun)",
    "category": "Time & Sequence",
    "formation": "Verb た-form + あとで + Verb₂\nNoun + の + あとで + Verb₂",
    "explanation": "The mirror opposite of 前に ('before') is あとで ('after'): ALWAYS pair it with a た-form verb (seen as completed!) or a Noun + の: 映画を見たあとで、晩ごはんを食べました ('After watching the movie, I ate dinner'). Unlike 〜てから, あとで can also follow a noun cleanly (授業のあとで 'after class').",
    "examples": [
      {
        "jp": "映画[えいが]を見[み]たあとで、晩[ばん]ごはんを食[た]べました。",
        "romaji": "Eiga o mita ato de, bangohan o tabemashita.",
        "en": "After watching the movie, I ate dinner.",
        "ur": "فلم دیکھنے کے بعد میں نے رات کا کھانا کھایا۔",
        "sd": "فلم ڏسڻ کان پوءِ مون رات جي ماني کاڌي."
      },
      {
        "jp": "授業[じゅぎょう]のあとで、先生[せんせい]に質問[しつもん]します。",
        "romaji": "Jugyou no ato de, sensei ni shitsumon shimasu.",
        "en": "After class, I will ask the teacher a question.",
        "ur": "کلاس کے بعد میں استاد سے سوال پوچھوں گا۔",
        "sd": "ڪلاس کان پوءِ مان استاد کان سوال پڇندس."
      },
      {
        "jp": "仕事[しごと]のあとで、友達[ともだち]と食事[しょくじ]をしました。",
        "romaji": "Shigoto no ato de, tomodachi to shokuji o shimashita.",
        "en": "After work, I had a meal with a friend.",
        "ur": "کام کے بعد میں نے دوست کے ساتھ کھانا کھایا۔",
        "sd": "ڪم کان پوءِ مون دوست سان گڏ ماني کاڌي."
      },
      {
        "jp": "宿題[しゅくだい]をしたあとで、ゲームをします。",
        "romaji": "Shukudai o shita ato de, geemu o shimasu.",
        "en": "After doing homework, I will play games.",
        "ur": "ہوم ورک کرنے کے بعد گیم کھیلوں گا۔",
        "sd": "هوم ورڪ ڪرڻ کان پوءِ گيم کيڏندس."
      }
    ],
    "quiz": {
      "prompt": "テストが（　　）あとで、みんなでお茶[ちゃ]を飲[の]みましょう。",
      "promptEn": "After the test finishes, let’s all drink tea together.",
      "options": [
        "終わる",
        "終わって",
        "終わった",
        "終わります"
      ],
      "correctIndex": 2,
      "explanation": "あとで requires the Verb た-form (終わった)."
    },
    "verbForm": "た-form (Plain Past)\nNoun + の",
    "exercises": [
      {
        "jp": "映画を見たあとで、晩ごはんを食べました。",
        "en": "After watching the movie, I ate dinner.",
        "ur": "فلم دیکھنے کے بعد میں نے رات کا کھانا کھایا۔",
        "sd": "فلم ڏسڻ کان پوءِ مون رات جي ماني کاڌي.",
        "kind": "exercise"
      },
      {
        "jp": "授業のあとで、先生に質問します。",
        "en": "After class, I will ask the teacher a question.",
        "ur": "کلاس کے بعد میں استاد سے سوال پوچھوں گا۔",
        "sd": "ڪلاس کان پوءِ مان استاد کان سوال پڇندس.",
        "kind": "exercise"
      },
      {
        "jp": "仕事のあとで、スーパーへ行きます。",
        "en": "After work, I will go to the supermarket.",
        "ur": "کام کے بعد میں سپر مارکیٹ جاؤں گا۔",
        "sd": "ڪم کان پوءِ مان سپر مارڪيٽ ويندس.",
        "kind": "exercise"
      },
      {
        "jp": "朝ごはんを食べたあとで、歯を磨きます。",
        "en": "After eating breakfast, I brush my teeth.",
        "ur": "ناشتہ کرنے کے بعد میں دانت برش کرتا ہوں۔",
        "sd": "ناشتو ڪرڻ کان پوءِ مان ڏند صاف ڪريان ٿو.",
        "kind": "homework"
      },
      {
        "jp": "お風呂に入ったあとで、お茶を飲みました。",
        "en": "After taking a bath, I drank tea.",
        "ur": "نہانے کے بعد میں نے چائے پی۔",
        "sd": "وهنجڻ کان پوءِ مون چانهه پيتي.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-r74",
    "level": "N5",
    "lessonNumber": 74,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "V + N (verb modifying noun)",
    "kana": "動詞[どうし]の名詞修飾[めいししゅうしょく]（V＋N）",
    "romaji": "V + N (verb modifying noun)",
    "meaning": "Relative clause: verb phrase modifying a noun",
    "category": "Adjectives & Modifiers",
    "formation": "[Plain-form Verb Clause] + Noun (+ は・が・を...)",
    "explanation": "In English we put 'that/who/which' AFTER a noun ('the cake THAT Mom made'), but in Japanese you put the entire plain-form description directly IN FRONT of the noun with NO linking particle: 母が作ったケーキ ('Mom-made cake'). Inside that description, remember to use plain forms (never ます) and switch any topic は to が!",
    "examples": [
      {
        "jp": "これは母[はは]が作[つく]ったケーキです。",
        "romaji": "Kore wa haha ga tsukutta keeki desu.",
        "en": "This is a cake that my mother made.",
        "ur": "یہ وہ کیک ہے جو میری امی نے بنایا ہے۔",
        "sd": "هي اهو ڪيڪ آهي جيڪو منهنجي امڙ ٺاهيو آهي."
      },
      {
        "jp": "眼鏡[めがね]をかけている人[ひと]が田中[たなか]さんです。",
        "romaji": "Megane o kakete iru hito ga Tanaka-san desu.",
        "en": "The person wearing glasses is Mr. Tanaka.",
        "ur": "عینک پہنے ہوئے شخص تاناکا صاحب ہیں۔",
        "sd": "چشمو پاتل شخص تاناڪا صاحب آهي."
      },
      {
        "jp": "これは私[わたし]が毎日[まいにち]使[つか]う辞書[じしょ]です。",
        "romaji": "Kore wa watashi ga mainichi tsukau jisho desu.",
        "en": "This is the dictionary that I use every day.",
        "ur": "یہ وہ ڈکشنری ہے جو میں روزانہ استعمال کرتا ہوں۔",
        "sd": "هيءَ اها ڊڪشنري آهي جيڪا مان روزانو استعمال ڪندو آهيان."
      },
      {
        "jp": "昨日[きのう]見[み]た映画[えいが]はとても面白[おもしろ]かったです。",
        "romaji": "Kinou mita eiga wa totemo omoshirokatta desu.",
        "en": "The movie I watched yesterday was very interesting.",
        "ur": "کل جو فلم میں نے دیکھی وہ بہت دلچسپ تھی۔",
        "sd": "ڪالھ جيڪا فلم مون ڏٺي اها تمام دلچسپ هئي."
      }
    ],
    "quiz": {
      "prompt": "昨日[きのう]（　　）本[ほん]はとても面白[おもしろ]かったです。",
      "promptEn": "The book I read yesterday was very interesting.",
      "options": [
        "読[よ]みました",
        "読[よ]んで",
        "読[よ]んだ",
        "読[よ]みます"
      ],
      "correctIndex": 2,
      "explanation": "A verb modifying a noun MUST be in plain form (読んだ本, never 読みました本)."
    },
    "verbForm": "Plain Form (辞書形・た・ない・ている)",
    "exercises": [
      {
        "jp": "これは母が作ったケーキです。",
        "en": "This is a cake that my mother made.",
        "ur": "یہ وہ کیک ہے جو میری امّی نے بنایا ہے۔",
        "sd": "هي اهو ڪيڪ آهي جيڪو منهنجي امڙ ٺاهيو آهي.",
        "kind": "exercise"
      },
      {
        "jp": "眼鏡をかけている人が田中さんです。",
        "en": "The person wearing glasses is Mr. Tanaka.",
        "ur": "جو شخص عینک لگائے ہوئے ہے وہ تاناکا صاحب ہیں۔",
        "sd": "جيڪو ماڻهو عينڪ پائي بيٺو آهي اهو تاناڪا صاحب آهي.",
        "kind": "exercise"
      },
      {
        "jp": "昨日買った本を読みました。",
        "en": "I read the book that I bought yesterday.",
        "ur": "میں نے وہ کتاب پڑھی جو کل خریدی تھی۔",
        "sd": "مون اهو ڪتاب پڙهيو جيڪو ڪالھ خريد ڪيو هو.",
        "kind": "exercise"
      },
      {
        "jp": "あそこに座っている人は先生です。",
        "en": "The person sitting over there is the teacher.",
        "ur": "جو شخص وہاں بیٹھا ہے وہ استاد ہے۔",
        "sd": "جيڪو ماڻهو اتي ويٺو آهي اهو استاد آهي.",
        "kind": "homework"
      },
      {
        "jp": "日本へ行く電車はどれですか。",
        "en": "Which is the train that goes to Tokyo/Japan?",
        "ur": "وہ ٹرین کون سی ہے جو وہاں جاتی ہے؟",
        "sd": "اهي ٽرين ڪهڙي آهي جيڪا اتي وڃي ٿي؟",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-37",
    "level": "N5",
    "lessonNumber": 75,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "できます (dekimasu)",
    "kana": "できます（可能[かのう]・能力[のうりょく]）",
    "romaji": "dekimasu",
    "meaning": "Can do [Noun] / Can do [Verb] (ability & availability)",
    "category": "Desire, Intent & Ability",
    "formation": "Verb Dictionary Form + ことができます\nNoun + ができます",
    "explanation": "Say you can do something by attaching ことができます ('can do') to any dictionary-form verb — ここで切符を買うことができます ('You can buy tickets here'). For abilities that are nouns like 'Japanese', 'piano', or 'cooking', skip こと and simply say Noun + ができます (日本語ができます 'I can speak Japanese').",
    "examples": [
      {
        "jp": "私[わたし]は日本語[にほんご]が少し[すこし]できます。",
        "romaji": "Watashi wa Nihongo ga sukoshi dekimasu.",
        "en": "I can speak a little Japanese.",
        "ur": "میں تھوڑی جاپانی بول سکتا ہوں۔",
        "sd": "مان ٿوري جاپاني ڳالهائي سگهان ٿو."
      },
      {
        "jp": "ここで切符[きっぷ]を買[か]うことができます。",
        "romaji": "Koko de kippu o kau koto ga dekimasu.",
        "en": "You can buy tickets here.",
        "ur": "آپ یہاں سے ٹکٹ خرید سکتے ہیں۔",
        "sd": "توهان هتان ٽڪيٽ خريد ڪري سگهو ٿا."
      },
      {
        "jp": "自転車[じてんしゃ]に乗[の]ることができますか。",
        "romaji": "Jitensha ni noru koto ga dekimasu ka.",
        "en": "Can you ride a bicycle?",
        "ur": "کیا آپ سائیکل چلا سکتے ہیں؟",
        "sd": "ڇا توهان سائيڪل هلائي سگهو ٿا؟"
      },
      {
        "jp": "彼[かれ]はピアノがとてもよくできます。",
        "romaji": "Kare wa piano ga totemo yoku dekimasu.",
        "en": "He can play the piano very well.",
        "ur": "وہ پیانو بہت اچھا بجا سکتا ہے۔",
        "sd": "هو پيانو تمام سٺو وڄائي سگهي ٿو."
      }
    ],
    "quiz": {
      "prompt": "私[わたし]はピアノ（　　）できます。",
      "promptEn": "I can play the piano.",
      "options": [
        "を",
        "に",
        "が",
        "で"
      ],
      "correctIndex": 2,
      "explanation": "できます always takes the particle が (ピアノができます)."
    },
    "verbForm": "Dictionary form\nNoun",
    "exercises": [
      {
        "jp": "私は日本語が少しできます。",
        "en": "I can speak a little Japanese.",
        "ur": "مجھے تھوڑی جاپانی آتی ہے۔",
        "sd": "مون کي ٿوري جاپاني اچي ٿي.",
        "kind": "exercise"
      },
      {
        "jp": "ここで切符を買うことができます。",
        "en": "You can buy tickets here.",
        "ur": "آپ یہاں سے ٹکٹ خرید سکتے ہیں۔",
        "sd": "توهان هتان ٽڪيٽ خريد ڪري سگهو ٿا.",
        "kind": "exercise"
      },
      {
        "jp": "百メートル泳ぐことができます。",
        "en": "I can swim 100 meters.",
        "ur": "میں سو میٹر تیر سکتا ہوں۔",
        "sd": "مان سؤ ميٽر تري سگهان ٿو.",
        "kind": "exercise"
      },
      {
        "jp": "カードで払うことができますか。",
        "en": "Can I pay by card?",
        "ur": "کیا میں کارڈ سے ادائیگی کر سکتا ہوں؟",
        "sd": "ڇا مان ڪارڊ ذريعي ادائگي ڪري سگهان ٿو؟",
        "kind": "homework"
      },
      {
        "jp": "兄は料理ができます。",
        "en": "My older brother can cook.",
        "ur": "میرے بڑے بھائی کھانا بنا سکتے ہیں۔",
        "sd": "منهنجو وڏو ڀاءُ ماني پچائي سگهي ٿو.",
        "kind": "homework"
      }
    ]
  },
  {
    "id": "n5-57",
    "level": "N5",
    "lessonNumber": 76,
    "unit": "Unit 5 · Desire, Ta-Form, Clauses & Ability",
    "pattern": "でしょう (deshou)",
    "kana": "〜でしょう",
    "romaji": "deshou",
    "meaning": "Probably ~ / ..., right? (conjecture & soft confirmation)",
    "category": "Conjecture & Appearance",
    "formation": "Verb / い-Adj Plain Form + でしょう\nな-Adj / Noun (no だ) + でしょう",
    "explanation": "End a sentence with でしょう (or casual だろう) to make a polite guess ('probably / I bet') or seek agreement ('wasn't it? / right?'): 明日は晴れるでしょう ('Tomorrow will probably be sunny'). Notice that nouns and な-adjectives attach DIRECTLY to でしょう without だ (静かでしょう 'probably quiet'), and rising intonation asks 'right?'.",
    "examples": [
      {
        "jp": "明日[あした]はたぶん晴[は]れるでしょう。",
        "romaji": "Ashita wa tabun hareru deshou.",
        "en": "Tomorrow will probably be sunny.",
        "ur": "کل غالباً موسم صاف رہے گا۔",
        "sd": "سڀاڻي شايد موسم صاف رهندي."
      },
      {
        "jp": "この映画[えいが]、とても面白[おもしろ]かったでしょう？",
        "romaji": "Kono eiga, totemo omoshirokatta deshou?",
        "en": "This movie was really interesting, wasn't it?",
        "ur": "یہ فلم بہت دلچسپ تھی، ہے نا؟",
        "sd": "هي فلم تمام دلچسپ هئي، آهي نه؟"
      },
      {
        "jp": "もうすぐ春[はる]でしょう。",
        "romaji": "Mou sugu haru deshou.",
        "en": "Spring will probably be here soon.",
        "ur": "بہار غالباً جلد ہی آنے والی ہے۔",
        "sd": "بهار غالباً جلد ئي اچڻ وارو آهي."
      },
      {
        "jp": "北海道[ほっかいどう]の冬[ふゆ]はとても寒[さむ]いでしょう。",
        "romaji": "Hokkaidou no fuyu wa totemo samui deshou.",
        "en": "Winter in Hokkaido is probably very cold.",
        "ur": "ہوکائیدو کی سردی غالباً بہت سخت ہوتی ہوگی۔",
        "sd": "هوڪائيدو جو سيارو غالباً تمام سخت هوندو هوندو."
      }
    ],
    "quiz": {
      "prompt": "夜[よる]はたぶん（　　）でしょう。",
      "promptEn": "It will probably be cold tonight.",
      "options": [
        "寒[さむ]いだ",
        "寒[さむ]い",
        "寒[さむ]いに",
        "寒[さむ]く"
      ],
      "correctIndex": 1,
      "explanation": "でしょう attaches directly to い-adjectives and nouns without だ (寒いでしょう)."
    },
    "verbForm": "Plain Form (no だ)",
    "exercises": [
      {
        "jp": "明日はたぶん晴れるでしょう。",
        "en": "Tomorrow will probably be sunny.",
        "ur": "کل شاید دھوپ نکلے گی۔",
        "sd": "سڀاڻي شايد اس نڪرندي.",
        "kind": "exercise"
      },
      {
        "jp": "この映画はとても面白かったでしょう。",
        "en": "This movie was really interesting, wasn't it?",
        "ur": "یہ فلم بہت دلچسپ تھی نا؟",
        "sd": "هيءَ فلم تمام دلچسپ هئي نه؟",
        "kind": "exercise"
      },
      {
        "jp": "日曜日は道が混むでしょう。",
        "en": "The roads will probably be crowded on Sunday.",
        "ur": "اتوار کو سڑکوں پر غالباً رش ہوگا۔",
        "sd": "آچر تي رستن تي غالباً رش هوندو.",
        "kind": "exercise"
      },
      {
        "jp": "彼はもうすぐ来るでしょう。",
        "en": "He will probably arrive soon.",
        "ur": "وہ غالباً جلد آ جائے گا۔",
        "sd": "هو غالباً جلد اچي ويندو.",
        "kind": "homework"
      },
      {
        "jp": "日本の冬は寒いでしょう。",
        "en": "Winter in Japan is probably cold.",
        "ur": "جاپان میں سردی غالباً زیادہ ہوتی ہوگی۔",
        "sd": "جاپان ۾ سيارو غالباً ٿڌو هوندو.",
        "kind": "homework"
      }
    ]
  }
];
