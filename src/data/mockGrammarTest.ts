import type { MockGrammarQuestion, ParticleOption } from "../types/mockTest";

const CORE_PARTICLES: ParticleOption[] = [
  { value: "は", romaji: "wa" },
  { value: "が", romaji: "ga" },
  { value: "に", romaji: "ni" },
  { value: "で", romaji: "de" },
  { value: "を", romaji: "o" },
  { value: "も", romaji: "mo" },
];

export const MOCK_GRAMMAR_QUESTIONS: MockGrammarQuestion[] = [
  // =========================================================================
  // 1. PARTICLE FILL-IN (wa, ga, ni, de, o, mo) — 6 ruleKeys x 2 variants = 12
  // =========================================================================
  {
    id: "p-wa-1",
    kind: "particle",
    level: "N5",
    ruleKey: "p-wa",
    beforeRuby: "私[わたし]",
    beforeKana: "わたし",
    afterRuby: "毎朝[まいあさ]紅茶[こうちゃ]を飲[の]みます。",
    afterKana: "まいあさこうちゃをのみます。",
    options: CORE_PARTICLES,
    correctValue: "は",
    romaji: "Watashi wa maiasa koucha o nomimasu.",
    en: "As for me, I drink black tea every morning.",
    ur: "میں ہر صبح چائے پیتا / پیتی ہوں۔",
    fullJpSpeech: "私は毎朝紅茶を飲みます。",
    why: {
      ruleTitle: "Topic Marker は (wa)",
      rulePattern: "Noun + は",
      summaryEn:
        "は (pronounced wa) marks the sentence topic — who or what the sentence is about ('As for me...').",
      summaryUr:
        "は (تلفظ wa) جملے کے موضوع (Topic) کو ظاہر کرتا ہے کہ بات کس کے بارے میں ہو رہی ہے۔",
      wrongReasons: [
        {
          choice: "が (ga)",
          reasonEn: "が introduces a new or emphasized subject rather than a broad personal topic like 私.",
          reasonUr: "が عام موضوع کے بجائے نئے یا خاص فاعل پر زور دینے کے لیے آتا ہے۔",
        },
        {
          choice: "を (o)",
          reasonEn: "を marks the direct object receiving an action, never the person performing the verb.",
          reasonUr: "を مفعول (جس پر کام ہو) کو دکھاتا ہے، کام کرنے والے کو نہیں۔",
        },
        {
          choice: "に / で (ni / de)",
          reasonEn: "に marks time or destination and で marks action location/means, not a human topic.",
          reasonUr: "に وقت یا منزل اور で کام کی جگہ/ذریعے کے لیے آتا ہے، موضوع کے لیے نہیں۔",
        },
        {
          choice: "も (mo)",
          reasonEn: "も means 'also/too', which requires a prior comparison not present here.",
          reasonUr: "も کا مطلب 'بھی' ہے، جس کے لیے پہلے کسی اور مثال کا ہونا ضروری ہے۔",
        },
      ],
    },
  },
  {
    id: "p-wa-2",
    kind: "particle",
    level: "N5",
    ruleKey: "p-wa",
    beforeRuby: "きょうの天気[てんき]",
    beforeKana: "きょうのてんき",
    afterRuby: "とても暖[あたた]かいです。",
    afterKana: "とてもあたたかいです。",
    options: CORE_PARTICLES,
    correctValue: "は",
    romaji: "Kyou no tenki wa totemo atatakai desu.",
    en: "Today's weather is very warm.",
    ur: "آج کا موسم بہت گرم / خوشگوار ہے۔",
    fullJpSpeech: "今日の天気はとても暖かいです。",
    why: {
      ruleTitle: "Topic Marker は (wa)",
      rulePattern: "Topic + は + Adjective です",
      summaryEn:
        "は sets 'today's weather' as the topic before describing it with the adjective 暖かい (warm).",
      summaryUr:
        "は 'آج کے موسم' کو موضوع بناتا ہے تاکہ آگے اس کی صفت (گرم) بیان کی جا سکے۔",
      wrongReasons: [
        {
          choice: "を (o)",
          reasonEn: "Adjectives like 暖かいいです do not take a direct object particle を.",
          reasonUr: "صفات (Adjectives) کے ساتھ مفعولی حرف を استعمال نہیں ہوتا۔",
        },
        {
          choice: "で (de) / に (ni)",
          reasonEn: "天気 is not a place of action or time destination here; it is the topic.",
          reasonUr: "天気 یہاں کوئی جگہ یا وقت نہیں بلکہ جملے کا موضوع ہے۔",
        },
        {
          choice: "も (mo)",
          reasonEn: "No second day or item is being compared, so 'also' (も) does not fit.",
          reasonUr: "یہاں کسی دوسرے دن سے موازنہ نہیں ہو رہا، اس لیے も نہیں لگے گا۔",
        },
      ],
    },
  },
  {
    id: "p-ga-1",
    kind: "particle",
    level: "N5",
    ruleKey: "p-ga",
    beforeRuby: "机[つくえ]の上[うえ]にペン",
    beforeKana: "つくえのうえにペン",
    afterRuby: "あります。",
    afterKana: "あります。",
    options: CORE_PARTICLES,
    correctValue: "が",
    romaji: "Tsukue no ue ni pen ga arimasu.",
    en: "There is a pen on top of the desk.",
    ur: "میز کے اوپر ایک قلم موجود ہے۔",
    fullJpSpeech: "机の上にペンがあります。",
    why: {
      ruleTitle: "Existence Subject が (ga)",
      rulePattern: "Place に + Thing が あります",
      summaryEn:
        "Existence verbs あります / います always mark what exists using が after the noun.",
      summaryUr:
        "موجودگی ظاہر کرنے والے افعال あります اور います کے ساتھ موجود چیز پر ہمیشہ が آتا ہے۔",
      wrongReasons: [
        {
          choice: "を (o)",
          reasonEn: "あります is an intransitive existence verb, so it cannot take を.",
          reasonUr: "あります لازم فعل ہے، اس کے ساتھ を کبھی نہیں آتا۔",
        },
        {
          choice: "に (ni)",
          reasonEn: "に already marks the location (机の上に); the existing object takes が.",
          reasonUr: "に پہلے ہی جگہ (میز کے اوپر) دکھا رہا ہے؛ چیز کے ساتھ が آئے گا۔",
        },
        {
          choice: "は (wa) / も (mo)",
          reasonEn: "は would imply contrast ('at least the pen'), whereas neutral 'there is a...' requires が.",
          reasonUr: "عام بیان 'وہاں قلم ہے' کے لیے が آتا ہے، は یا も تضاد یا اضافے کے لیے آتے ہیں۔",
        },
      ],
    },
  },
  {
    id: "p-ga-2",
    kind: "particle",
    level: "N5",
    ruleKey: "p-ga",
    beforeRuby: "田中[たなか]さんは料理[りょうり]",
    beforeKana: "たなかさんはりょうり",
    afterRuby: "とても上手[じょうず]です。",
    afterKana: "とてもじょうずです。",
    options: CORE_PARTICLES,
    correctValue: "が",
    romaji: "Tanaka-san wa ryouri ga totemo jouzu desu.",
    en: "Tanaka-san is very good at cooking.",
    ur: "تاناکا صاحب کھانا پکانے میں بہت ماہر ہیں۔",
    fullJpSpeech: "田中さんは料理がとても上手です。",
    why: {
      ruleTitle: "Skill / Preference が (ga)",
      rulePattern: "Person は + Skill/Thing が 上手・好きです",
      summaryEn:
        "Adjectives of skill, liking, or ability like 上手 (good at), 好き (like), and わかります require が.",
      summaryUr:
        "مہارت، پسند یا صلاحیت دکھانے والے الفاظ (جیسے 上手، 好き، わかります) کے ساتھ が لگتا ہے۔",
      wrongReasons: [
        {
          choice: "を (o)",
          reasonEn: "上手 is a na-adjective, not a transitive action verb, so it cannot take を.",
          reasonUr: "上手 ایک صفت ہے، متعدی فعل نہیں، اس لیے を غلط ہے۔",
        },
        {
          choice: "に (ni) / で (de)",
          reasonEn: "Neither に nor で marks the skill target of 上手です in Japanese.",
          reasonUr: "جاپانی میں 上手です کے ساتھ ہدف بتانے کے لیے に یا で نہیں بلکہ が آتا ہے۔",
        },
        {
          choice: "は (wa)",
          reasonEn: "田中さん already holds the topic particle は; the inner skill noun takes が.",
          reasonUr: "田中さん پر پہلے سے は موجود ہے؛ مہارت (料理) پر が آئے گا۔",
        },
      ],
    },
  },
  {
    id: "p-ni-1",
    kind: "particle",
    level: "N5",
    ruleKey: "p-ni",
    beforeRuby: "毎朝[まいあさ]七時[しちじ]",
    beforeKana: "まいあさしちじ",
    afterRuby: "起[お]きます。",
    afterKana: "おきます。",
    options: CORE_PARTICLES,
    correctValue: "に",
    romaji: "Maiasa shichiji ni okimasu.",
    en: "I wake up at 7 o'clock every morning.",
    ur: "میں ہر صبح سات بجے اٹھتا / اٹھتی ہوں۔",
    fullJpSpeech: "毎朝七時に起きます。",
    why: {
      ruleTitle: "Specific Time Marker に (ni)",
      rulePattern: "Clock Time / Day + に",
      summaryEn:
        "Specific clock times (七時), days of the week, and dates take に to mean 'at / on'.",
      summaryUr:
        "مخصوص وقت (جیسے سات بجے)، دن یا تاریخ بتانے کے لیے وقت کے بعد に آتا ہے۔",
      wrongReasons: [
        {
          choice: "で (de)",
          reasonEn: "で marks locations of actions or tools, not specific clock times.",
          reasonUr: "で کام کی جگہ یا ذریعے کو ظاہر کرتا ہے، گھڑی کے وقت کو نہیں۔",
        },
        {
          choice: "を (o)",
          reasonEn: "起きます (wake up) is intransitive and never takes a time expression with を.",
          reasonUr: "起きます لازم فعل ہے اور وقت کے ساتھ を نہیں لیتا۔",
        },
        {
          choice: "が (ga) / は (wa)",
          reasonEn: "七時 is a time anchor for the verb, not the subject or topic.",
          reasonUr: "七時 یہاں وقت کا تعین کر رہا ہے، جملے کا فاعل یا موضوع نہیں۔",
        },
      ],
    },
  },
  {
    id: "p-ni-2",
    kind: "particle",
    level: "N5",
    ruleKey: "p-ni",
    beforeRuby: "来年[らいねん]の春[はる]、京都[きょうと]",
    beforeKana: "らいねんのはる、きょうと",
    afterRuby: "行[い]きます。",
    afterKana: "いきます。",
    options: CORE_PARTICLES,
    correctValue: "に",
    romaji: "Rainen no haru, Kyouto ni ikimasu.",
    en: "Next spring, I will go to Kyoto.",
    ur: "اگلے سال بہار میں، میں کیوٹو جاؤں گا۔",
    fullJpSpeech: "来年の春、京都に行きます。",
    why: {
      ruleTitle: "Destination Marker に (ni)",
      rulePattern: "Place + に 行きます・来ます・帰ります",
      summaryEn:
        "Movement verbs like 行きます (go), 来ます (come), and 帰ります (return) use に (or へ) for destination.",
      summaryUr:
        "حرکت والے افعال (جیسے جانا، آنا، واپس جانا) کے ساتھ منزل کے لیے に (یا へ) استعمال ہوتا ہے۔",
      wrongReasons: [
        {
          choice: "で (de)",
          reasonEn: "で marks where an action takes place, not the destination you travel to.",
          reasonUr: "で وہاں لگتا ہے جہاں کوئی کام کیا جائے، منزل کی طرف جانے کے لیے نہیں۔",
        },
        {
          choice: "を (o)",
          reasonEn: "を with movement verbs means passing through/leaving a place, not heading to Kyoto.",
          reasonUr: "جانے کے فعل میں を جگہ سے گزرنے یا نکلنے کے لیے آتا ہے، منزل کے لیے نہیں۔",
        },
        {
          choice: "が (ga) / は (wa)",
          reasonEn: "Kyoto is the travel destination, not the subject doing the action.",
          reasonUr: "کیوٹو منزل ہے، کام کرنے والا فاعل یا موضوع نہیں۔",
        },
      ],
    },
  },
  {
    id: "p-de-1",
    kind: "particle",
    level: "N5",
    ruleKey: "p-de",
    beforeRuby: "静[しず]かな図書館[としょかん]",
    beforeKana: "しずかなとしょかん",
    afterRuby: "日本語[にほんご]を勉強[べんきょう]します。",
    afterKana: "にほんごをべんきょうします。",
    options: CORE_PARTICLES,
    correctValue: "で",
    romaji: "Shizuka na toshokan de nihongo o benkyou shimasu.",
    en: "I study Japanese at the quiet library.",
    ur: "میں خاموش لائبریری میں جاپانی پڑھتا ہوں۔",
    fullJpSpeech: "静かな図書館で日本語を勉強します。",
    why: {
      ruleTitle: "Action Location で (de)",
      rulePattern: "Place + で + Action Verb",
      summaryEn:
        "で marks the location where an active verb (勉強します, 食べます, 読みます) takes place.",
      summaryUr:
        "جہاں کوئی کام یا عمل (پڑھنا، کھانا، لکھنا) انجام دیا جائے، اس جگہ کے بعد で آتا ہے۔",
      wrongReasons: [
        {
          choice: "に (ni)",
          reasonEn: "に only marks static existence (います/あります) or destination, not an activity location.",
          reasonUr: "に صرف سکونت/موجودگی یا منزل دکھاتا ہے، کام کرنے کی جگہ کے لیے で آتا ہے۔",
        },
        {
          choice: "を (o)",
          reasonEn: "日本語 already takes を as the direct object; the library is the place.",
          reasonUr: "日本語 پہلے ہی مفعول (を) ہے؛ لائبریری جگہ ہے اس لیے で چاہیے۔",
        },
        {
          choice: "が (ga) / は (wa)",
          reasonEn: "The library is where studying happens, not the subject performing it.",
          reasonUr: "لائبریری پڑھنے کی جگہ ہے، پڑھنے والا فاعل نہیں۔",
        },
      ],
    },
  },
  {
    id: "p-de-2",
    kind: "particle",
    level: "N5",
    ruleKey: "p-de",
    beforeRuby: "いつも自転車[じてんしゃ]",
    beforeKana: "いつもじてんしゃ",
    afterRuby: "駅[えき]へ行[い]きます。",
    afterKana: "えきへいきます。",
    options: CORE_PARTICLES,
    correctValue: "で",
    romaji: "Itsumo jitensha de eki e ikimasu.",
    en: "I always go to the station by bicycle.",
    ur: "میں ہمیشہ سائیکل پر اسٹیشن جاتا ہوں۔",
    fullJpSpeech: "いつも自転車で駅へ行きます。",
    why: {
      ruleTitle: "Means / Transport で (de)",
      rulePattern: "Vehicle / Tool + で",
      summaryEn:
        "で indicates the means of transport ('by bicycle') or tool used to perform an action.",
      summaryUr:
        "سفر کے ذریعے (سائیکل، بس، ٹرین) یا کسی اوزار کو ظاہر کرنے کے لیے で آتا ہے۔",
      wrongReasons: [
        {
          choice: "に (ni)",
          reasonEn: "に is used with 乗ります (ride onto a bike), not for traveling 'by' a vehicle to a destination.",
          reasonUr: "سوار ہونے (乗ります) کے لیے に آتا ہے، بطور ذریعہ سفر کرنے کے لیے で آتا ہے۔",
        },
        {
          choice: "を (o)",
          reasonEn: "You do not use を to express the vehicle used for commuting.",
          reasonUr: "آمدورفت کا ذریعہ بتانے کے لیے を استعمال نہیں ہوتا۔",
        },
        {
          choice: "は / が / も",
          reasonEn: "Bicycle is the method of travel here, not the grammatical subject or topic.",
          reasonUr: "سائیکل یہاں سفر کا ذریعہ ہے، فاعل یا موضوع نہیں۔",
        },
      ],
    },
  },
  {
    id: "p-o-1",
    kind: "particle",
    level: "N5",
    ruleKey: "p-o",
    beforeRuby: "レストランで魚[さかな]",
    beforeKana: "レストランでさかな",
    afterRuby: "食[た]べました。",
    afterKana: "たべました。",
    options: CORE_PARTICLES,
    correctValue: "を",
    romaji: "Resutoran de sakana o tabemashita.",
    en: "I ate fish at the restaurant.",
    ur: "میں نے ریسٹورنٹ میں مچھلی کھائی۔",
    fullJpSpeech: "レストランで魚を食べました。",
    why: {
      ruleTitle: "Direct Object Marker を (o)",
      rulePattern: "Object + を + Transitive Verb",
      summaryEn:
        "を (pronounced o) marks the direct object of an action verb like 食べます (eat) or 飲みます (drink).",
      summaryUr:
        "を (تلفظ o) اس چیز (مفعول) کو ظاہر کرتا ہے جس پر فعل کا اثر ہو، جیسے مچھلی کھانا۔",
      wrongReasons: [
        {
          choice: "が (ga)",
          reasonEn: "Using が would wrongly suggest the fish itself is doing the eating.",
          reasonUr: "اگر が لگائیں تو مطلب ہوگا کہ مچھلی خود کھانے کا کام کر رہی ہے، جو غلط ہے۔",
        },
        {
          choice: "に (ni) / で (de)",
          reasonEn: "レストランで already marks the place; 魚 is the food being eaten.",
          reasonUr: "جگہ پہلے ہی で سے واضح ہے؛ مچھلی کھائی جانے والی چیز (مفعول) ہے۔",
        },
        {
          choice: "は (wa)",
          reasonEn: "は would shift focus awkwardly instead of neutrally marking the eaten object.",
          reasonUr: "عام جملے میں مفعول دکھانے کے لیے を آتا ہے، は نہیں۔",
        },
      ],
    },
  },
  {
    id: "p-o-2",
    kind: "particle",
    level: "N5",
    ruleKey: "p-o",
    beforeRuby: "寝[ね]る前[まえ]にクラシック音楽[おんがく]",
    beforeKana: "ねるまえにクラシックおんがく",
    afterRuby: "聞[き]きます。",
    afterKana: "ききます。",
    options: CORE_PARTICLES,
    correctValue: "を",
    romaji: "Neru mae ni kurashikku ongaku o kikimasu.",
    en: "I listen to classical music before going to bed.",
    ur: "میں سونے سے پہلے کلاسیکی موسیقی سنتا ہوں۔",
    fullJpSpeech: "寝る前にクラシック音楽を聞きます。",
    why: {
      ruleTitle: "Direct Object Marker を (o)",
      rulePattern: "Thing + を 聞きます・見ます",
      summaryEn:
        "Verbs of perception/action like 聞きます (listen) and 見ます (watch) take を after what is listened to or watched.",
      summaryUr:
        "سننے (聞きます) اور دیکھنے (見ます) جیسے افعال کے مفعول کے بعد を آتا ہے۔",
      wrongReasons: [
        {
          choice: "に (ni)",
          reasonEn: "に is used when asking a person (先生に聞く), whereas listening to music uses を.",
          reasonUr: "کسی شخص سے پوچھنے کے لیے に آتا ہے، موسیقی سننے کے لیے を لگتا ہے۔",
        },
        {
          choice: "で (de)",
          reasonEn: "Music is what is being listened to, not the place or tool.",
          reasonUr: "موسیقی سنی جانے والی چیز ہے، کوئی جگہ یا اوزار نہیں۔",
        },
        {
          choice: "が (ga)",
          reasonEn: "聞こえます (can be heard) takes が, but intentional action 聞きます (listen) takes を.",
          reasonUr: "ارادتاً سننے کے فعل 聞きます کے ساتھ を لگتا ہے، が نہیں۔",
        },
      ],
    },
  },
  {
    id: "p-mo-1",
    kind: "particle",
    level: "N5",
    ruleKey: "p-mo",
    beforeRuby: "姉[あね]は医者[いしゃ]です。兄[あに]",
    beforeKana: "あねはいしゃです。あに",
    afterRuby: "医者[いしゃ]です。",
    afterKana: "いしゃです。",
    options: CORE_PARTICLES,
    correctValue: "も",
    romaji: "Ane wa isha desu. Ani mo isha desu.",
    en: "My older sister is a doctor. My older brother is also a doctor.",
    ur: "میری بڑی بہن ڈاکٹر ہیں۔ میرے بڑے بھائی بھی ڈاکٹر ہیں۔",
    fullJpSpeech: "姉は医者です。兄も医者です。",
    why: {
      ruleTitle: "Inclusive Particle も (mo)",
      rulePattern: "Noun + も (also / too)",
      summaryEn:
        "も replaces は/が/を when the same statement applies to another person or thing ('also / too').",
      summaryUr:
        "جب وہی بات کسی دوسرے شخص یا چیز پر بھی لاگو ہو ('بھی') تو は/が/を کی جگہ も آتا ہے۔",
      wrongReasons: [
        {
          choice: "は (wa)",
          reasonEn: "Using は in the second sentence would sound like contrast instead of 'also a doctor'.",
          reasonUr: "دوسرے جملے میں は لگانے سے 'بھی' کا مفہوم نہیں نکلے گا۔",
        },
        {
          choice: "を (o) / に (ni) / で (de)",
          reasonEn: "兄 is the subject being described by です, not an object, time, or place.",
          reasonUr: "兄 یہاں موصوف ہے، مفعول یا جگہ نہیں۔",
        },
      ],
    },
  },
  {
    id: "p-mo-2",
    kind: "particle",
    level: "N5",
    ruleKey: "p-mo",
    beforeRuby: "昨日[きのう]カレーを食[た]べました。今日[きょう]カレー",
    beforeKana: "きのうカレーをたべました。きょうカレー",
    afterRuby: "食[た]べたいです。",
    afterKana: "たべたいです。",
    options: CORE_PARTICLES,
    correctValue: "も",
    romaji: "Kinou karee o tabemashita. Kyou karee mo tabetai desu.",
    en: "Yesterday I ate curry. Today I want to eat curry too.",
    ur: "کل میں نے کری کھائی تھی۔ آج بھی میں کری کھانا چاہتا ہوں۔",
    fullJpSpeech: "昨日カレーを食べました。今日カレーも食べたいです。",
    why: {
      ruleTitle: "Inclusive Particle も (mo)",
      rulePattern: "Object + も (replacing を)",
      summaryEn:
        "も replaces を directly to add 'curry as well / again today' without stacking をも.",
      summaryUr:
        "مفعول کے ساتھ 'بھی' کہنے کے لیے を کو ہٹا کر براہِ راست も لگایا جاتا ہے۔",
      wrongReasons: [
        {
          choice: "を (o)",
          reasonEn: "を is grammatically possible alone, but ignores the explicit context link ('yesterday... today too').",
          reasonUr: "سابقہ جملے ('کل کھائی تھی، آج بھی') کے ربط کے لیے も ضروری ہے۔",
        },
        {
          choice: "に (ni) / で (de)",
          reasonEn: "Curry is the food desired to be eaten, not a time or location.",
          reasonUr: "کری کھائی جانے والی چیز ہے، جگہ یا وقت نہیں۔",
        },
      ],
    },
  },

  // =========================================================================
  // 2. FORM CHANGE (te-form, past, negative, -tai) — 4 ruleKeys x 3 variants = 12
  // =========================================================================
  {
    id: "f-te-1",
    kind: "form",
    level: "N5",
    ruleKey: "f-te",
    targetForm: "te-form",
    targetFormLabel: "Convert to te-form (て形)",
    baseRuby: "書[か]く",
    baseKana: "かく",
    baseRomaji: "kaku",
    baseMeaningEn: "to write",
    contextBeforeRuby: "ここにお名前[なまえ]を",
    contextBeforeKana: "ここにおなまえを",
    contextAfterRuby: "ください。",
    contextAfterKana: "ください。",
    options: [
      { jpRuby: "書[か]いて", kana: "かいて", romaji: "kaite" },
      { jpRuby: "書[か]って", kana: "かって", romaji: "katte" },
      { jpRuby: "書[か]きて", kana: "かきて", romaji: "kakite" },
      { jpRuby: "書[か]いで", kana: "かいで", romaji: "kaide" },
    ],
    correctIndex: 0,
    romaji: "Koko ni onamae o kaite kudasai.",
    en: "Please write your name here.",
    ur: "براہِ کرم یہاں اپنا نام لکھیے۔",
    fullJpSpeech: "ここにお名前を書いてください。",
    why: {
      ruleTitle: "te-form — Verbs ending in く",
      rulePattern: "〜く → 〜いて (Exception: 行く → 行って)",
      summaryEn:
        "Godan verbs ending in く change く into いて before ください (書く → 書いて).",
      summaryUr:
        "く پر ختم ہونے والے افعال て-form میں いて میں بدل جاتے ہیں (書く → 書いて)۔",
      wrongReasons: [
        {
          choice: "買って (katte)",
          reasonEn: "って belongs to う/つ/る verbs (like 買う/待つ) or 行く, not 書く.",
          reasonUr: "って صرف う/つ/る والے افعال یا 行く کے ساتھ آتا ہے، 書く کے ساتھ نہیں۔",
        },
        {
          choice: "書きて (kakite)",
          reasonEn: "Godan verbs do not attach て directly to the masu-stem.",
          reasonUr: "گودان افعال میں stem کے ساتھ براہِ راست て نہیں لگتا۔",
        },
        {
          choice: "書いで (kaide)",
          reasonEn: "いで is for voiced ぐ endings (like 泳ぐ → 泳いで), not unvoiced く.",
          reasonUr: "いで صرف ぐ پر ختم ہونے والے افعال کے لیے ہوتا ہے، く کے لیے نہیں۔",
        },
      ],
    },
  },
  {
    id: "f-te-2",
    kind: "form",
    level: "N5",
    ruleKey: "f-te",
    targetForm: "te-form",
    targetFormLabel: "Convert to te-form (て形)",
    baseRuby: "待[ま]つ",
    baseKana: "まつ",
    baseRomaji: "matsu",
    baseMeaningEn: "to wait",
    contextBeforeRuby: "ロビーで少[すこ]し",
    contextBeforeKana: "ロビーですこし",
    contextAfterRuby: "います。",
    contextAfterKana: "います。",
    options: [
      { jpRuby: "待[ま]いて", kana: "まいて", romaji: "maite" },
      { jpRuby: "待[ま]って", kana: "まって", romaji: "matte" },
      { jpRuby: "待[ま]ちて", kana: "まちて", romaji: "machite" },
      { jpRuby: "待[ま]んで", kana: "まんで", romaji: "mande" },
    ],
    correctIndex: 1,
    romaji: "Robii de sukoshi matte imasu.",
    en: "I am waiting in the lobby for a little while.",
    ur: "میں لابی میں تھوڑی دیر انتظار کر رہا ہوں۔",
    fullJpSpeech: "ロビーで少し待っています。",
    why: {
      ruleTitle: "te-form — Verbs ending in う・つ・る",
      rulePattern: "〜う / つ / る → 〜って",
      summaryEn:
        "Godan verbs ending in う, つ, or る drop the ending and take って (待つ → 待って).",
      summaryUr:
        "う، つ یا る پر ختم ہونے والے گودان افعال て-form میں って لیتے ہیں (待つ → 待って)۔",
      wrongReasons: [
        {
          choice: "待いて (maite)",
          reasonEn: "いて only applies to く verbs, never つ verbs.",
          reasonUr: "いて صرف く والے افعال پر لگتا ہے، つ والے افعال پر نہیں۔",
        },
        {
          choice: "待ちて (machite)",
          reasonEn: "ちて is never used in standard modern conjugation.",
          reasonUr: "جدید جاپانی میں ちて استعمال نہیں ہوتا۔",
        },
        {
          choice: "待んで (mande)",
          reasonEn: "んで belongs to ぬ/ぶ/む verbs (like 読む → 読んで).",
          reasonUr: "んで صرف ぬ/ぶ/む پر ختم ہونے والے افعال کے لیے ہے۔",
        },
      ],
    },
  },
  {
    id: "f-te-3",
    kind: "form",
    level: "N5",
    ruleKey: "f-te",
    targetForm: "te-form",
    targetFormLabel: "Convert to te-form (て形)",
    baseRuby: "泳[およ]ぐ",
    baseKana: "およぐ",
    baseRomaji: "oyogu",
    baseMeaningEn: "to swim",
    contextBeforeRuby: "夏[なつ]は海[うみ]で",
    contextBeforeKana: "なつはうみで",
    contextAfterRuby: "、アイスクリームを食[た]べます。",
    contextAfterKana: "、アイスクリームをたべます。",
    options: [
      { jpRuby: "泳[およ]いて", kana: "およいて", romaji: "oyoite" },
      { jpRuby: "泳[およ]いで", kana: "およいで", romaji: "oyoide" },
      { jpRuby: "泳[およ]って", kana: "およって", romaji: "oyotte" },
      { jpRuby: "泳[およ]ぎて", kana: "およぎて", romaji: "oyogite" },
    ],
    correctIndex: 1,
    romaji: "Natsu wa umi de oyoide, aisukuriimu o tabemasu.",
    en: "In summer, I swim in the ocean and eat ice cream.",
    ur: "گرمیوں میں سمندر میں تیر کر آئس کریم کھاتا ہوں۔",
    fullJpSpeech: "夏は海で泳いで、アイスクリームを食べます。",
    why: {
      ruleTitle: "te-form — Voiced ぐ Verbs",
      rulePattern: "〜ぐ → 〜いで",
      summaryEn:
        "Verbs ending in voiced ぐ keep their voiced sound and turn into いで (泳ぐ → 泳いで).",
      summaryUr:
        "ぐ پر ختم ہونے والے افعال اپنی گونج برقرار رکھتے ہوئے いで بناتے ہیں (泳ぐ → 泳いで)۔",
      wrongReasons: [
        {
          choice: "泳いて (oyoite)",
          reasonEn: "Missing the dakuten (゛); unvoiced いて is for く verbs, whereas ぐ must become いで.",
          reasonUr: "ぐ کے لیے て کے بجائے دال/دے والی آواز (いで) لازمی ہے۔",
        },
        {
          choice: "泳って / 泳ぎて",
          reasonEn: "Neither って nor ぎて is valid for ぐ verbs.",
          reasonUr: "ぐ والے افعال میں って یا ぎて غلط ہے۔",
        },
      ],
    },
  },
  {
    id: "f-past-1",
    kind: "form",
    level: "N5",
    ruleKey: "f-past",
    targetForm: "past",
    targetFormLabel: "Convert to plain past (た形)",
    baseRuby: "行[い]く",
    baseKana: "いく",
    baseRomaji: "iku",
    baseMeaningEn: "to go",
    contextBeforeRuby: "先週[せんしゅう]の日曜日[にちようび]、京都[きょうと]へ",
    contextBeforeKana: "せんしゅうのにちようび、きょうとへ",
    contextAfterRuby: "。",
    contextAfterKana: "。",
    options: [
      { jpRuby: "行[い]いた", kana: "いいた", romaji: "iita" },
      { jpRuby: "行[い]った", kana: "いった", romaji: "itta" },
      { jpRuby: "行[い]きた", kana: "いきた", romaji: "ikita" },
      { jpRuby: "行[い]くだ", kana: "いくだ", romaji: "ikuda" },
    ],
    correctIndex: 1,
    romaji: "Senshuu no nichiyoubi, Kyouto e itta.",
    en: "Last Sunday, I went to Kyoto.",
    ur: "پچھلے اتوار کو میں کیوٹو گیا تھا۔",
    fullJpSpeech: "先週の日曜日、京都へ行った。",
    why: {
      ruleTitle: "Past Plain Form — Key Exception 行く",
      rulePattern: "行く → 行った (NOT いいた)",
      summaryEn:
        "Even though 行く ends in く, it is the famous exception that conjugates like う/つ/る: 行って / 行った.",
      summaryUr:
        "اگرچہ 行く کا اختتام く پر ہوتا ہے، یہ ایک خاص استثنا ہے اور ماضی میں 行った بنتا ہے۔",
      wrongReasons: [
        {
          choice: "行いた (iita)",
          reasonEn: "Regular く verbs become いた (書いた), but 行く is always irregular: 行った.",
          reasonUr: "عام く افعال いた بنتے ہیں، لیکن 行く ہمیشہ 行った ہوتا ہے۔",
        },
        {
          choice: "行きた / 行くだ",
          reasonEn: "Neither attaches た cleanly in Godan plain past conjugation.",
          reasonUr: "یہ دونوں شکلیں ماضی بنانے کے جاپانی اصول کے خلاف ہیں۔",
        },
      ],
    },
  },
  {
    id: "f-past-2",
    kind: "form",
    level: "N5",
    ruleKey: "f-past",
    targetForm: "past",
    targetFormLabel: "Convert to past tense (〜かった)",
    baseRuby: "高[たか]い",
    baseKana: "たかい",
    baseRomaji: "takai",
    baseMeaningEn: "expensive / tall",
    contextBeforeRuby: "あのカメラはとても",
    contextBeforeKana: "あのカメラはとても",
    contextAfterRuby: "です。",
    contextAfterKana: "です。",
    options: [
      { jpRuby: "高[たか]かった", kana: "たかかった", romaji: "takakatta" },
      { jpRuby: "高[たか]いでした", kana: "たかいでした", romaji: "takai deshita" },
      { jpRuby: "高[たか]だった", kana: "たかだった", romaji: "takadatta" },
      { jpRuby: "高[たか]いた", kana: "たかいた", romaji: "takaita" },
    ],
    correctIndex: 0,
    romaji: "Ano kamera wa totemo takakatta desu.",
    en: "That camera was very expensive.",
    ur: "وہ کیمرہ بہت مہنگا تھا۔",
    fullJpSpeech: "あのカメラはとても高かったです。",
    why: {
      ruleTitle: "い-Adjective Past Tense",
      rulePattern: "Adj stem + かった (です)",
      summaryEn:
        "To make an い-adjective past, drop the final い and attach かった (高い → 高かった).",
      summaryUr:
        "い-صفت کو ماضی بنانے کے لیے آخری い ہٹا کر かった لگایا جاتا ہے (高い → 高かった)۔",
      wrongReasons: [
        {
          choice: "高いでした",
          reasonEn: "You cannot attach でした directly after an い-adjective; it must inflect to 〜かったです.",
          reasonUr: "い-صفت کے ساتھ براہِ راست でした نہیں لگتا، صفت خود 〜かった میں بدلتی ہے۔",
        },
        {
          choice: "高だった",
          reasonEn: "だった is only for nouns and な-adjectives, never い-adjectives.",
          reasonUr: "だった صرف اسم یا な-صفت کے لیے آتا ہے، い-صفت کے لیے نہیں۔",
        },
        {
          choice: "高いた",
          reasonEn: "Only verbs take 〜た directly; い-adjectives must replace い with かった.",
          reasonUr: "براہِ راست た صرف افعال لیتے ہیں، صفت میں かった آتا ہے۔",
        },
      ],
    },
  },
  {
    id: "f-past-3",
    kind: "form",
    level: "N5",
    ruleKey: "f-past",
    targetForm: "past",
    targetFormLabel: "Convert to plain past (た形)",
    baseRuby: "見[み]る",
    baseKana: "みる",
    baseRomaji: "miru",
    baseMeaningEn: "to watch / see",
    contextBeforeRuby: "ゆうべ面白[おもしろ]い映画[えいが]を",
    contextBeforeKana: "ゆうべおもしろいえいがを",
    contextAfterRuby: "。",
    contextAfterKana: "。",
    options: [
      { jpRuby: "見[み]った", kana: "みった", romaji: "mitta" },
      { jpRuby: "見[み]た", kana: "みた", romaji: "mita" },
      { jpRuby: "見[み]だ", kana: "みだ", romaji: "mida" },
      { jpRuby: "見[み]りた", kana: "みりた", romaji: "mirita" },
    ],
    correctIndex: 1,
    romaji: "Yuube omoshiroi eiga o mita.",
    en: "I watched an interesting movie last night.",
    ur: "کل رات میں نے ایک دلچسپ فلم دیکھی۔",
    fullJpSpeech: "ゆうべ面白い映画を見た。",
    why: {
      ruleTitle: "Ichidan Verb Past Tense",
      rulePattern: "Ichidan (Group 2) 〜る → 〜た",
      summaryEn:
        "Ichidan verbs like 見る and 食べる simply drop る and add た (見る → 見た).",
      summaryUr:
        "ایچیدان (گروپ 2) افعال جیسے 見る میں صرف る ہٹا کر た لگا دیا جاتا ہے (見る → 見た)۔",
      wrongReasons: [
        {
          choice: "見った (mitta)",
          reasonEn: "った is for Godan る verbs (like 取る → 取った), whereas 見る is an Ichidan verb.",
          reasonUr: "った گودان افعال کے لیے ہوتا ہے، 見る ایچیدان فعل ہے۔",
        },
        {
          choice: "見だ / 見りた",
          reasonEn: "だ is for ぬ/ぶ/む verbs, and りた does not exist for Ichidan verbs.",
          reasonUr: "見だ اور 見りた دونوں غلط تصریف ہیں۔",
        },
      ],
    },
  },
  {
    id: "f-neg-1",
    kind: "form",
    level: "N5",
    ruleKey: "f-neg",
    targetForm: "negative",
    targetFormLabel: "Convert to negative (ない形)",
    baseRuby: "飲[の]む",
    baseKana: "のむ",
    baseRomaji: "nomu",
    baseMeaningEn: "to drink",
    contextBeforeRuby: "夜[よる]はお酒[さけ]を",
    contextBeforeKana: "よるはおさけを",
    contextAfterRuby: "。",
    contextAfterKana: "。",
    options: [
      { jpRuby: "飲[の]まない", kana: "のまない", romaji: "nomanai" },
      { jpRuby: "飲[の]みない", kana: "のみない", romaji: "nominai" },
      { jpRuby: "飲[の]むない", kana: "のむない", romaji: "nomunai" },
      { jpRuby: "飲[の]くない", kana: "のくない", romaji: "nokunai" },
    ],
    correctIndex: 0,
    romaji: "Yoru wa osake o nomanai.",
    en: "I do not drink alcohol at night.",
    ur: "میں رات کو شراب نہیں پیتا۔",
    fullJpSpeech: "夜はお酒を飲まない。",
    why: {
      ruleTitle: "Godan Verb Negative (ない形)",
      rulePattern: "〜u → 〜a + ない",
      summaryEn:
        "For Godan verbs, shift the final -u vowel to its -a vowel row before adding ない (飲む mu → ま + ない = 飲まない).",
      summaryUr:
        "گودان افعال کو منفی بنانے کے لیے آخری آواز (u) کو (a) میں بدل کر ない لگاتے ہیں (飲む → 飲まない)۔",
      wrongReasons: [
        {
          choice: "飲みない (nominai)",
          reasonEn: "み is the polite -ます stem, not the plain negative -a stem.",
          reasonUr: "み پولیٹ (ます) کا تنا ہے، سادہ منفی (ない) کے لیے ま چاہیے۔",
        },
        {
          choice: "飲むない / 飲くない",
          reasonEn: "You cannot attach ない to dictionary form む or invent くない.",
          reasonUr: "لغوی شکل کے آگے براہِ راست ない نہیں لگتا۔",
        },
      ],
    },
  },
  {
    id: "f-neg-2",
    kind: "form",
    level: "N5",
    ruleKey: "f-neg",
    targetForm: "negative",
    targetFormLabel: "Convert to negative (〜くない)",
    baseRuby: "忙[いそが]しい",
    baseKana: "いそがしい",
    baseRomaji: "isogashii",
    baseMeaningEn: "busy",
    contextBeforeRuby: "日曜日[にちようび]はぜんぜん",
    contextBeforeKana: "にちようびはぜんぜん",
    contextAfterRuby: "です。",
    contextAfterKana: "です。",
    options: [
      { jpRuby: "忙[いそが]しくない", kana: "いそがしくない", romaji: "isogashikunai" },
      { jpRuby: "忙[いそが]しいじゃない", kana: "いそがしいじゃない", romaji: "isogashii janai" },
      { jpRuby: "忙[いそが]しない", kana: "いそがしない", romaji: "isogashinai" },
      { jpRuby: "忙[いそが]しじゃない", kana: "いそがしじゃない", romaji: "isogashi janai" },
    ],
    correctIndex: 0,
    romaji: "Nichiyoubi wa zenzen isogashikunai desu.",
    en: "I am not busy at all on Sundays.",
    ur: "اتوار کو میں بالکل مصروف نہیں ہوتا۔",
    fullJpSpeech: "日曜日はぜんぜん忙しくないです。",
    why: {
      ruleTitle: "い-Adjective Negative Form",
      rulePattern: "Adj stem + くない (です)",
      summaryEn:
        "Drop the final い of an い-adjective and add くない (忙しい → 忙しくない).",
      summaryUr:
        "い-صفت کو منفی بنانے کے لیے آخری い ہٹا کر くない لگاتے ہیں (忙しい → 忙しくない)۔",
      wrongReasons: [
        {
          choice: "忙しいじゃない",
          reasonEn: "じゃない is only for nouns and な-adjectives, never standard for い-adjectives.",
          reasonUr: "じゃない صرف اسم یا な-صفت کے ساتھ آتا ہے، い-صفت کے ساتھ くない آتا ہے۔",
        },
        {
          choice: "忙しない / 忙しじゃない",
          reasonEn: "Both omit the required く connector.",
          reasonUr: "دونوں میں لازمی حرف く غائب ہے۔",
        },
      ],
    },
  },
  {
    id: "f-neg-3",
    kind: "form",
    level: "N5",
    ruleKey: "f-neg",
    targetForm: "negative",
    targetFormLabel: "Convert to negative (ない形)",
    baseRuby: "忘[わす]れる",
    baseKana: "わすれる",
    baseRomaji: "wasureru",
    baseMeaningEn: "to forget",
    contextBeforeRuby: "大切[たいせつ]な約束[やくそく]を",
    contextBeforeKana: "たいせつなやくそくを",
    contextAfterRuby: "でください。",
    contextAfterKana: "でください。",
    options: [
      { jpRuby: "忘[わす]れない", kana: "わすれない", romaji: "wasurenai" },
      { jpRuby: "忘[わす]らない", kana: "わすらない", romaji: "wasuranai" },
      { jpRuby: "忘[わす]るない", kana: "わするない", romaji: "wasurunai" },
      { jpRuby: "忘[わす]りない", kana: "わすりない", romaji: "wasurinai" },
    ],
    correctIndex: 0,
    romaji: "Taisetsu na yakusoku o wasurenaide kudasai.",
    en: "Please do not forget this important promise.",
    ur: "براہِ کرم اس اہم وعدے کو مت بھولیے گا۔",
    fullJpSpeech: "大切な約束を忘れないでください。",
    why: {
      ruleTitle: "Ichidan Verb Negative (ない形)",
      rulePattern: "Ichidan 〜る → 〜ない",
      summaryEn:
        "For Ichidan (-eru / -iru) verbs like 忘れる, simply drop る and add ない (忘れる → 忘れない).",
      summaryUr:
        "ایچیدان افعال (جن کے آخر میں -eru یا -iru ہو) میں بس る ہٹا کر ない لگا دیں (忘れる → 忘れない)۔",
      wrongReasons: [
        {
          choice: "忘らない (wasuranai)",
          reasonEn: "Treats 忘れる as a Godan verb; Ichidan verbs never switch る to ら.",
          reasonUr: "忘れる ایچیدان فعل ہے، اس لیے る کو ら میں نہیں بدلا جاتا۔",
        },
        {
          choice: "忘るない / 忘りない",
          reasonEn: "Neither keeps the correct Ichidan stem before ない.",
          reasonUr: "یہ دونوں شکلیں غلط ہیں۔",
        },
      ],
    },
  },
  {
    id: "f-tai-1",
    kind: "form",
    level: "N5",
    ruleKey: "f-tai",
    targetForm: "-tai",
    targetFormLabel: "Convert to -tai (want to)",
    baseRuby: "行[い]く",
    baseKana: "いく",
    baseRomaji: "iku",
    baseMeaningEn: "to go",
    contextBeforeRuby: "来年[らいねん]、日本[にほん]へ",
    contextBeforeKana: "らいねん、にほんへ",
    contextAfterRuby: "です。",
    contextAfterKana: "です。",
    options: [
      { jpRuby: "行[い]きたい", kana: "いきたい", romaji: "ikitai" },
      { jpRuby: "行[い]くたい", kana: "いくたい", romaji: "ikutai" },
      { jpRuby: "行[い]ったい", kana: "いったい", romaji: "ittai" },
      { jpRuby: "行[い]かたい", kana: "いかたい", romaji: "ikatai" },
    ],
    correctIndex: 0,
    romaji: "Rainen, Nihon e ikitai desu.",
    en: "Next year, I want to go to Japan.",
    ur: "اگلے سال میں جاپان جانا چاہتا ہوں۔",
    fullJpSpeech: "来年、日本へ行きたいです。",
    why: {
      ruleTitle: "Desire Form 〜たい (Want to)",
      rulePattern: "Verb (ます-stem) + たいです",
      summaryEn:
        "Attach たい to the ます-stem (remove ます from 行きます → 行き + たい = 行きたい).",
      summaryUr:
        "خواہش ظاہر کرنے کے لیے فعل کی ます-stem (جیسے 行きます سے 行き) کے بعد たい لگاتے ہیں (行きたい)۔",
      wrongReasons: [
        {
          choice: "行くたい (ikutai)",
          reasonEn: "たい never attaches to the dictionary (-u) form.",
          reasonUr: "たい کبھی لغوی شکل (行く) کے ساتھ نہیں لگتا، ہمیشہ ます-stem پر لگتا ہے۔",
        },
        {
          choice: "行ったい / 行かたい",
          reasonEn: "Past stem (行った) and negative stem (行か) cannot take たい.",
          reasonUr: "ماضی یا منفی کی بنیاد کے ساتھ たい نہیں لگتا۔",
        },
      ],
    },
  },
  {
    id: "f-tai-2",
    kind: "form",
    level: "N5",
    ruleKey: "f-tai",
    targetForm: "-tai",
    targetFormLabel: "Convert to -tai (want to)",
    baseRuby: "食[た]べる",
    baseKana: "たべる",
    baseRomaji: "taberu",
    baseMeaningEn: "to eat",
    contextBeforeRuby: "おなかがすきました。温[あたた]かいラーメンが",
    contextBeforeKana: "おなかがすきました。あたたかいラーメンが",
    contextAfterRuby: "です。",
    contextAfterKana: "です。",
    options: [
      { jpRuby: "食[た]べたい", kana: "たべたい", romaji: "tabetai" },
      { jpRuby: "食[た]べるたい", kana: "たべるたい", romaji: "taberutai" },
      { jpRuby: "食[た]べりたい", kana: "たべりたい", romaji: "taberitai" },
      { jpRuby: "食[た]ばたい", kana: "たばたい", romaji: "tabatai" },
    ],
    correctIndex: 0,
    romaji: "Onaka ga sukimashita. Atatakai raamen ga tabetai desu.",
    en: "I'm hungry. I want to eat warm ramen.",
    ur: "مجھے بھوک لگی ہے۔ میں گرم رامین کھانا چاہتا ہوں۔",
    fullJpSpeech: "おなかがすきました。温かいラーメンが食べたいです。",
    why: {
      ruleTitle: "Desire Form 〜たい (Ichidan Verb)",
      rulePattern: "食べる (drop る) → 食べ + たい",
      summaryEn:
        "For Ichidan verbs like 食べる, drop る (giving stem 食べ) and add たい (食べたい).",
      summaryUr:
        "ایچیدان فعل 食べる میں る ہٹا کر たい لگا دیتے ہیں (食べたい)۔",
      wrongReasons: [
        {
          choice: "食べるたい",
          reasonEn: "Left dictionary ending る attached before たい.",
          reasonUr: "たい سے پہلے る کو ہٹانا ضروری ہے۔",
        },
        {
          choice: "食べりたい / 食べばたい",
          reasonEn: "り is not part of 食べる's ます-stem (食べます).",
          reasonUr: "食べる کی ます-stem صرف 食べ ہے، 食べり نہیں۔",
        },
      ],
    },
  },
  {
    id: "f-tai-3",
    kind: "form",
    level: "N5",
    ruleKey: "f-tai",
    targetForm: "-tai",
    targetFormLabel: "Convert to -tai (want to)",
    baseRuby: "買[か]う",
    baseKana: "かう",
    baseRomaji: "kau",
    baseMeaningEn: "to buy",
    contextBeforeRuby: "京都[きょうと]でおみやげを",
    contextBeforeKana: "きょうとでおみやげを",
    contextAfterRuby: "です。",
    contextAfterKana: "です。",
    options: [
      { jpRuby: "買[か]いたい", kana: "かいたい", romaji: "kaitai" },
      { jpRuby: "買[か]うたい", kana: "かうたい", romaji: "kautai" },
      { jpRuby: "買[か]わたい", kana: "かわたい", romaji: "kawatai" },
      { jpRuby: "買[か]ったい", kana: "かったい", romaji: "kattai" },
    ],
    correctIndex: 0,
    romaji: "Kyouto de omiyage o kaitai desu.",
    en: "I want to buy souvenirs in Kyoto.",
    ur: "میں کیوٹو میں تحائف (سوغات) خریدنا چاہتا ہوں۔",
    fullJpSpeech: "京都でおみやげを買いたいです。",
    why: {
      ruleTitle: "Desire Form 〜たい (Godan 〜う)",
      rulePattern: "買います → 買い + たい = 買いたい",
      summaryEn:
        "Verbs ending in う change う to い for the ます-stem (買います), then add たい (買いたい).",
      summaryUr:
        "う پر ختم ہونے والے افعال میں う کو い میں بدل کر (買い) آگے たい لگایا جاتا ہے (買いたい)۔",
      wrongReasons: [
        {
          choice: "買うたい",
          reasonEn: "Uses the plain dictionary ending う instead of the い stem.",
          reasonUr: "う کے بجائے い والی stem ضروری ہے۔",
        },
        {
          choice: "買わたい / 買ったい",
          reasonEn: "わ is the negative stem (買わない) and った is the past stem (買った).",
          reasonUr: "買わ منفی کے لیے اور った ماضی کے لیے ہوتا ہے، たい کے لیے نہیں۔",
        },
      ],
    },
  },

  // =========================================================================
  // 3. SENTENCE ORDER (Arrange shuffled chunks) — 4 ruleKeys x 2 variants = 8
  // =========================================================================
  {
    id: "o-tp-1",
    kind: "order",
    level: "N5",
    ruleKey: "o-time-place",
    promptEn: "Arrange into natural Japanese: 'I drink coffee at a cafe every morning.'",
    chunks: [
      { id: "c1", jpRuby: "毎朝[まいあさ]", kana: "まいあさ", romaji: "maiasa" },
      { id: "c2", jpRuby: "カフェで", kana: "カフェで", romaji: "kafe de" },
      { id: "c3", jpRuby: "コーヒーを", kana: "コーヒーを", romaji: "koohii o" },
      { id: "c4", jpRuby: "飲[の]みます。", kana: "のみます。", romaji: "nomimasu." },
    ],
    validOrders: [
      ["c1", "c2", "c3", "c4"],
      ["c2", "c1", "c3", "c4"],
    ],
    romaji: "Maiasa kafe de koohii o nomimasu.",
    en: "I drink coffee at a cafe every morning.",
    ur: "میں ہر صبح کیفے میں کافی پیتا ہوں۔",
    fullJpSpeech: "毎朝カフェでコーヒーを飲みます。",
    why: {
      ruleTitle: "Japanese Word Order (Time · Place · Object · Verb)",
      rulePattern: "[Time] [Place で] [Object を] [Verb]",
      summaryEn:
        "Japanese is Verb-final (SOV): Time and Place come early, the direct object with を comes right before the verb 飲みます at the very end.",
      summaryUr:
        "جاپانی جملے میں فعل (Verb) ہمیشہ آخر میں آتا ہے؛ وقت اور جگہ شروع میں اور مفعول (を) فعل سے فوراً پہلے آتا ہے۔",
      wrongReasons: [
        {
          choice: "Verb before Object (飲みますコーヒーを)",
          reasonEn: "Unlike English/SVO, Japanese verbs always close the sentence.",
          reasonUr: "انگریزی کے برعکس جاپانی میں فعل مفعول سے پہلے نہیں بلکہ آخر میں آتا ہے۔",
        },
      ],
    },
  },
  {
    id: "o-tp-2",
    kind: "order",
    level: "N5",
    ruleKey: "o-time-place",
    promptEn: "Arrange into natural Japanese: 'Yesterday I studied Kanji at school.'",
    chunks: [
      { id: "c1", jpRuby: "昨日[きのう]", kana: "きのう", romaji: "kinou" },
      { id: "c2", jpRuby: "学校[がっこう]で", kana: "がっこうで", romaji: "gakkou de" },
      { id: "c3", jpRuby: "漢字[かんじ]を", kana: "かんじを", romaji: "kanji o" },
      { id: "c4", jpRuby: "勉強[べんきょう]しました。", kana: "べんきょうしました。", romaji: "benkyou shimashita." },
    ],
    validOrders: [
      ["c1", "c2", "c3", "c4"],
      ["c2", "c1", "c3", "c4"],
    ],
    romaji: "Kinou gakkou de kanji o benkyou shimashita.",
    en: "Yesterday I studied Kanji at school.",
    ur: "کل میں نے اسکول میں کانجی کی پڑھائی کی۔",
    fullJpSpeech: "昨日学校で漢字を勉強しました。",
    why: {
      ruleTitle: "Japanese Word Order (Time · Place · Object · Verb)",
      rulePattern: "昨日 + 学校で + 漢字を + 勉強しました",
      summaryEn:
        "Place time (昨日) and action location (学校で) first, followed by the object (漢字を) and the past verb (勉強しました) at the end.",
      summaryUr:
        "وقت (昨日) اور جگہ (学校で) پہلے آتے ہیں، پھر مفعول (漢字を) اور آخر میں فعل ماضی آتا ہے۔",
      wrongReasons: [
        {
          choice: "Object before Time/Place disruption or Verb non-final",
          reasonEn: "The main conjugated verb 勉強しました must stay at the end of the clause.",
          reasonUr: "جملے کا بنیادی فعل (勉強しました) ہمیشہ آخر میں رہنا چاہیے۔",
        },
      ],
    },
  },
  {
    id: "o-tai-1",
    kind: "order",
    level: "N5",
    ruleKey: "o-tai",
    promptEn: "Arrange: 'Next month I want to visit Tokyo with a friend.'",
    chunks: [
      { id: "c1", jpRuby: "来月[らいげつ]", kana: "らいげつ", romaji: "raigetsu" },
      { id: "c2", jpRuby: "友達[ともだち]と", kana: "ともだちと", romaji: "tomodachi to" },
      { id: "c3", jpRuby: "東京[とうきょう]へ", kana: "とうきょうへ", romaji: "Toukyou e" },
      { id: "c4", jpRuby: "行[い]きたいです。", kana: "いきたいです。", romaji: "ikitai desu." },
    ],
    validOrders: [
      ["c1", "c2", "c3", "c4"],
      ["c2", "c1", "c3", "c4"],
    ],
    romaji: "Raigetsu tomodachi to Toukyou e ikitai desu.",
    en: "Next month I want to visit Tokyo with a friend.",
    ur: "اگلے مہینے میں دوست کے ساتھ ٹوکیو جانا چاہتا ہوں۔",
    fullJpSpeech: "来月友達と東京へ行きたいです。",
    why: {
      ruleTitle: "Companion (と) + Destination (へ) + 〜たいです",
      rulePattern: "Time + Person と + Destination へ + 行きたいです",
      summaryEn:
        "Companion (友達と) precedes destination (東京へ), and the desire predicate 行きたいです closes the sentence.",
      summaryUr:
        "ساتھی (友達と) اور منزل (東京へ) کے بعد آخر میں خواہش والا فعل (行きたいです) آتا ہے۔",
      wrongReasons: [
        {
          choice: "Destination after 行きたいです",
          reasonEn: "Predicates ending in 〜たいです always terminate a Japanese sentence.",
          reasonUr: "〜たいです پر ختم ہونے والا فعل ہمیشہ جملے کے آخر میں ہوتا ہے۔",
        },
      ],
    },
  },
  {
    id: "o-tai-2",
    kind: "order",
    level: "N5",
    ruleKey: "o-tai",
    promptEn: "Arrange: 'Before returning home, I want to buy fresh fruit.'",
    chunks: [
      { id: "c1", jpRuby: "家[いえ]へ帰[かえ]る前[まえ]に", kana: "いえへかえるまえに", romaji: "ie e kaeru mae ni" },
      { id: "c2", jpRuby: "新[あたら]しい果物[くだもの]を", kana: "あたらしいくだものを", romaji: "atarashii kudamono o" },
      { id: "c3", jpRuby: "スーパーで", kana: "スーパーで", romaji: "suupaa de" },
      { id: "c4", jpRuby: "買[か]いたいです。", kana: "かいたいです。", romaji: "kaitai desu." },
    ],
    validOrders: [
      ["c1", "c3", "c2", "c4"],
      ["c1", "c2", "c3", "c4"],
    ],
    romaji: "Ie e kaeru mae ni suupaa de atarashii kudamono o kaitai desu.",
    en: "Before returning home, I want to buy fresh fruit at the supermarket.",
    ur: "گھر واپس جانے سے پہلے میں سپر مارکیٹ سے تازہ پھل خریدنا چاہتا ہوں۔",
    fullJpSpeech: "家へ帰る前にスーパーで買いたいです。",
    why: {
      ruleTitle: "〜前に Clause + Action 〜たいです",
      rulePattern: "[Subordinate Time Clause 前に] + [Place で] + [Object を] + [Verb-たいです]",
      summaryEn:
        "The 'before' clause (家へ帰る前に) sets the time frame first, followed by location, object, and the final 〜たいです verb.",
      summaryUr:
        "'پہلے' والا حصہ (家へ帰る前に) شروع میں وقت طے کرتا ہے، پھر جگہ، مفعول اور آخر میں 買いたいです آتا ہے۔",
      wrongReasons: [
        {
          choice: "買いたいです placed before 帰る前に",
          reasonEn: "In Japanese, subordinate clauses like 前に precede the main clause.",
          reasonUr: "جاپانی میں 前に والا ماتحت جملہ مرکزی فعل سے پہلے آتا ہے۔",
        },
      ],
    },
  },
  {
    id: "o-te-1",
    kind: "order",
    level: "N4",
    ruleKey: "o-te-seq",
    promptEn: "Arrange: 'After finishing dinner, I relax and listen to music.'",
    chunks: [
      { id: "c1", jpRuby: "晩[ばん]ごはんを", kana: "ばんごはんを", romaji: "bangohan o" },
      { id: "c2", jpRuby: "食[た]べてから、", kana: "たべてから、", romaji: "tabete kara," },
      { id: "c3", jpRuby: "ゆっくり音楽[おんがく]を", kana: "ゆっくりおんがくを", romaji: "yukkuri ongaku o" },
      { id: "c4", jpRuby: "聞[き]きます。", kana: "ききます。", romaji: "kikimasu." },
    ],
    validOrders: [["c1", "c2", "c3", "c4"]],
    romaji: "Bangohan o tabete kara, yukkuri ongaku o kikimasu.",
    en: "After eating dinner, I relax and listen to music.",
    ur: "رات کا کھانا کھانے کے بعد، میں آرام سے موسیقی سنتا ہوں۔",
    fullJpSpeech: "晩ごはんを食べてから、ゆっくり音楽を聞きます。",
    why: {
      ruleTitle: "Sequence 〜てから (After doing...)",
      rulePattern: "[Verb-てから], [Next Action]",
      summaryEn:
        "Action 1 (晩ごはんを食べてから) always precedes Action 2 (ゆっくり音楽を聞きます) chronologically.",
      summaryUr:
        "〜てから ('کرنے کے بعد') میں پہلا کام (کھانا کھانا) ہمیشہ دوسرے کام (موسیقی سننا) سے پہلے آتا ہے۔",
      wrongReasons: [
        {
          choice: "Reversed action order",
          reasonEn: "Swapping 晩ごはんを and 音楽を pairs the wrong object with 食べてから.",
          reasonUr: "مفعول بدلنے سے کھانے اور سننے کا تعلق غلط ہو جائے گا۔",
        },
      ],
    },
  },
  {
    id: "o-te-2",
    kind: "order",
    level: "N4",
    ruleKey: "o-te-seq",
    promptEn: "Arrange: 'I take a shower, brush my teeth, and go to sleep.'",
    chunks: [
      { id: "c1", jpRuby: "シャワーを浴[あ]びて、", kana: "シャワーをあびて、", romaji: "shawaa o abite," },
      { id: "c2", jpRuby: "歯[は]をみがいてから、", kana: "はをみがいてから、", romaji: "ha o migaite kara," },
      { id: "c3", jpRuby: "すぐ", kana: "すぐ", romaji: "sugu" },
      { id: "c4", jpRuby: "寝[ね]ます。", kana: "ねます。", romaji: "nemasu." },
    ],
    validOrders: [["c1", "c2", "c3", "c4"]],
    romaji: "Shawaa o abite, ha o migaite kara, sugu nemasu.",
    en: "I take a shower, brush my teeth, and then go straight to sleep.",
    ur: "شاور لے کر اور دانت صاف کرنے کے بعد، میں فوراً سو جاتا ہوں۔",
    fullJpSpeech: "シャワーを浴びて、歯をみがいてから、すぐ寝ます。",
    why: {
      ruleTitle: "Chained Actions (〜て、〜てから)",
      rulePattern: "Action 1-て、Action 2-てから、Final Verb",
      summaryEn:
        "Chronological chains connect with 〜て and 〜てから, ending on the final tense verb 寝ます.",
      summaryUr:
        "تسلسل والے کام 〜て اور 〜てから سے جڑتے ہیں اور آخری فعل (寝ます) جملہ مکمل کرتا ہے۔",
      wrongReasons: [
        {
          choice: "すぐ placed before 浴びて",
          reasonEn: "すぐ ('right away') modifies 寝ます (sleep immediately afterward), so it sits right before 寝ます.",
          reasonUr: "すぐ ('فوراً') سونے کے فعل کی وضاحت کرتا ہے، اس لیے 寝ます سے پہلے آتا ہے۔",
        },
      ],
    },
  },
  {
    id: "o-cmp-1",
    kind: "order",
    level: "N4",
    ruleKey: "o-compare",
    promptEn: "Arrange: 'Summer in Kyoto is hotter than Tokyo.'",
    chunks: [
      { id: "c1", jpRuby: "京都[きょうと]の夏[なつ]は", kana: "きょうとのなつは", romaji: "Kyouto no natsu wa" },
      { id: "c2", jpRuby: "東京[とうきょう]より", kana: "とうきょうより", romaji: "Toukyou yori" },
      { id: "c3", jpRuby: "ずっと", kana: "ずっと", romaji: "zutto" },
      { id: "c4", jpRuby: "暑[あつ]いです。", kana: "あついです。", romaji: "atsui desu." },
    ],
    validOrders: [["c1", "c2", "c3", "c4"]],
    romaji: "Kyouto no natsu wa Toukyou yori zutto atsui desu.",
    en: "Summer in Kyoto is much hotter than in Tokyo.",
    ur: "کیوٹو کی گرمی ٹوکیو کے مقابلے میں کہیں زیادہ گرم ہے۔",
    fullJpSpeech: "京都の夏は東京よりずっと暑いです。",
    why: {
      ruleTitle: "Comparison Pattern (A は B より Adjective)",
      rulePattern: "A は + B より + (ずっと) Adjective です",
      summaryEn:
        "Place the main topic (京都の夏は) first, the baseline with より (東京より) second, and the degree adverb + adjective last.",
      summaryUr:
        "موازنہ کرنے کے لیے موضوع (京都の夏は) پہلے، جس سے موازنہ ہو (東京より) اس کے بعد، اور آخر میں صفت آتی ہے۔",
      wrongReasons: [
        {
          choice: "ずっと placed before 東京より",
          reasonEn: "ずっと ('much / far') intensifies the adjective 暑い, so it comes immediately before 暑いです.",
          reasonUr: "ずっと ('بہت زیادہ') صفت 暑いです پر زور دیتا ہے، اس لیے اس کے فوراً پہلے آتا ہے۔",
        },
      ],
    },
  },
  {
    id: "o-cmp-2",
    kind: "order",
    level: "N4",
    ruleKey: "o-compare",
    promptEn: "Arrange: 'The bullet train is faster than the bus.'",
    chunks: [
      { id: "c1", jpRuby: "新幹線[しんかんせん]は", kana: "しんかんせんは", romaji: "Shinkansen wa" },
      { id: "c2", jpRuby: "バスより", kana: "バスより", romaji: "basu yori" },
      { id: "c3", jpRuby: "はるかに", kana: "はるかに", romaji: "haruka ni" },
      { id: "c4", jpRuby: "速[はや]いです。", kana: "はやいです。", romaji: "hayai desu." },
    ],
    validOrders: [["c1", "c2", "c3", "c4"]],
    romaji: "Shinkansen wa basu yori haruka ni hayai desu.",
    en: "The bullet train is far faster than the bus.",
    ur: "بلٹ ٹرین بس کے مقابلے میں کہیں زیادہ تیز ہے۔",
    fullJpSpeech: "新幹線はバスよりはるかに速いです。",
    why: {
      ruleTitle: "Comparison Pattern (A は B より Adjective)",
      rulePattern: "Topic は + Standard より + Adjective です",
      summaryEn:
        "新幹線は is compared against バスより ('more than the bus'), ending on はるかに速いです ('far faster').",
      summaryUr:
        "بلٹ ٹرین (新幹線は) کا بس (バスより) سے موازنہ ہے، اور آخر میں تیز ہونے کی صفت ہے۔",
      wrongReasons: [
        {
          choice: "バスより placed before 新幹線は",
          reasonEn: "Placing B より before the topic changes emphasis unnaturally; standard order is A は B より.",
          reasonUr: "معیاری ترتیب میں موازنہ کیا جانے والا موضوع (A は) ہمیشہ پہلے آتا ہے۔",
        },
      ],
    },
  },

  // =========================================================================
  // 4. ERROR SPOT (Find & fix 1 mistake in a sentence) — 4 ruleKeys x 2 variants = 8
  // =========================================================================
  {
    id: "e-de-ni-1",
    kind: "error",
    level: "N5",
    ruleKey: "e-de-ni",
    segments: [
      { id: "s1", jpRuby: "毎日[まいにち]", kana: "まいにち", romaji: "mainichi" },
      { id: "s2", jpRuby: "公園[こうえん]に", kana: "こうえんに", romaji: "kouen ni" },
      { id: "s3", jpRuby: "犬[いぬ]と", kana: "いぬと", romaji: "inu to" },
      { id: "s4", jpRuby: "走[はし]ります。", kana: "はしります。", romaji: "hashirimasu." },
    ],
    wrongSegmentId: "s2",
    fixOptions: [
      { jpRuby: "公園[こうえん]で", kana: "こうえんで", romaji: "kouen de" },
      { jpRuby: "公園[こうえん]が", kana: "こうえんが", romaji: "kouen ga" },
      { jpRuby: "公園[こうえん]も", kana: "こうえんも", romaji: "kouen mo" },
    ],
    correctFixIndex: 0,
    romaji: "Mainichi kouen de inu to hashirimasu.",
    en: "Every day I run with my dog at the park.",
    ur: "میں روزانہ پارک میں اپنے کتے کے ساتھ دوڑتا ہوں۔",
    fullJpSpeech: "毎日公園で犬と走ります。",
    why: {
      ruleTitle: "Action Place Mistake: に vs で",
      rulePattern: "Place + で (action) vs に (existence/destination)",
      summaryEn:
        "Running (走ります) is an active verb performed inside the park, so 公園に must be corrected to 公園で.",
      summaryUr:
        "دوڑنا (走ります) ایک عملی فعل ہے جو پارک کے اندر ہو رہا ہے، اس لیے 公園に کی جگہ 公園で ہونا چاہیے۔",
      wrongReasons: [
        {
          choice: "公園に (Incorrect original)",
          reasonEn: "に marks destination ('to the park') or existence, not running around inside a place.",
          reasonUr: "に صرف منزل یا موجودگی بتاتا ہے، کسی جگہ پر کام کرنے کو نہیں۔",
        },
        {
          choice: "公園が / 公園も",
          reasonEn: "The park is the location of running, not the runner or an additive subject.",
          reasonUr: "پارک دوڑنے کی جگہ ہے، دوڑنے والا فاعل نہیں۔",
        },
      ],
    },
  },
  {
    id: "e-de-ni-2",
    kind: "error",
    level: "N5",
    ruleKey: "e-de-ni",
    segments: [
      { id: "s1", jpRuby: "きのう", kana: "きのう", romaji: "kinou" },
      { id: "s2", jpRuby: "駅[えき]のカフェに", kana: "えきのカフェに", romaji: "eki no kafe ni" },
      { id: "s3", jpRuby: "ケーキを", kana: "ケーキを", romaji: "keeki o" },
      { id: "s4", jpRuby: "食[た]べました。", kana: "たべました。", romaji: "tabemashita." },
    ],
    wrongSegmentId: "s2",
    fixOptions: [
      { jpRuby: "駅[えき]のカフェで", kana: "えきのカフェで", romaji: "eki no kafe de" },
      { jpRuby: "駅[えき]のカフェを", kana: "えきのカフェを", romaji: "eki no kafe o" },
      { jpRuby: "駅[えき]のカフェは", kana: "えきのカフェは", romaji: "eki no kafe wa" },
    ],
    correctFixIndex: 0,
    romaji: "Kinou eki no kafe de keeki o tabemashita.",
    en: "Yesterday I ate cake at the station cafe.",
    ur: "کل میں نے اسٹیشن کے کیفے میں کیک کھایا۔",
    fullJpSpeech: "きのう駅のカフェでケーキを食べました。",
    why: {
      ruleTitle: "Action Place Mistake: に vs で",
      rulePattern: "Place + で + 食べました",
      summaryEn:
        "Eating cake (食べました) is an activity taking place at the cafe, so 駅のカフェに must be fixed to 駅のカフェで.",
      summaryUr:
        "کیک کھانا ایک عمل ہے جو کیفے میں ہوا، اس لیے 駅のカフェに کو درست کر کے 駅のカフェで لکھیں گے۔",
      wrongReasons: [
        {
          choice: "駅のカフェに (Incorrect original)",
          reasonEn: "Static location に cannot mark where an active verb like eating happens.",
          reasonUr: "کھانے جیسے فعل کی جگہ بتانے کے لیے に غلط ہے، で لگے گا۔",
        },
        {
          choice: "駅のカフェを / は",
          reasonEn: "ケーキ already takes を as the object; the cafe is the action venue.",
          reasonUr: "کیک پہلے ہی مفعول (を) ہے؛ کیفے صرف کھانے کی جگہ ہے۔",
        },
      ],
    },
  },
  {
    id: "e-past-1",
    kind: "error",
    level: "N5",
    ruleKey: "e-past-tense",
    segments: [
      { id: "s1", jpRuby: "先週[せんしゅう]", kana: "せんしゅう", romaji: "senshuu" },
      { id: "s2", jpRuby: "友達[ともだち]と", kana: "ともだちと", romaji: "tomodachi to" },
      { id: "s3", jpRuby: "映画館[えいがかん]へ", kana: "えいがかんへ", romaji: "eigakan e" },
      { id: "s4", jpRuby: "行[い]きます。", kana: "いきます。", romaji: "ikimasu." },
    ],
    wrongSegmentId: "s4",
    fixOptions: [
      { jpRuby: "行[い]きました。", kana: "いきました。", romaji: "ikimashita." },
      { jpRuby: "行[い]きますか。", kana: "いきますか。", romaji: "ikimasu ka." },
      { jpRuby: "行[い]きましょう。", kana: "いきましょう。", romaji: "ikimashou." },
    ],
    correctFixIndex: 0,
    romaji: "Senshuu tomodachi to eigakan e ikimashita.",
    en: "Last week I went to the movie theater with a friend.",
    ur: "پچھلے ہفتے میں دوست کے ساتھ سنیما گیا تھا۔",
    fullJpSpeech: "先週友達と映画館へ行きました。",
    why: {
      ruleTitle: "Past Time Expression Agreement",
      rulePattern: "先週 / 昨日 / 去年 + Verb-ました",
      summaryEn:
        "Because the sentence starts with 先週 ('last week'), the verb must match past tense: 行きます → 行きました.",
      summaryUr:
        "چونکہ جملے میں ماضی کا وقت 先週 ('پچھلے ہفتے') موجود ہے، اس لیے فعل بھی ماضی (行きました) ہونا ضروری ہے۔",
      wrongReasons: [
        {
          choice: "行きます (Incorrect original)",
          reasonEn: "Non-past 行きます contradicts the past time word 先週 ('last week').",
          reasonUr: "حال/مستقبل کا فعل 行きます پچھلے ہفتے (先週) کے ساتھ مطابقت نہیں رکھتا۔",
        },
        {
          choice: "行きますか / 行きましょう",
          reasonEn: "Neither converts the completed past event into past tense.",
          reasonUr: "یہ دونوں ماضی کا زمانہ نہیں بناتے۔",
        },
      ],
    },
  },
  {
    id: "e-past-2",
    kind: "error",
    level: "N5",
    ruleKey: "e-past-tense",
    segments: [
      { id: "s1", jpRuby: "きのうの夜[よる]", kana: "きのうのよる", romaji: "kinou no yoru" },
      { id: "s2", jpRuby: "日本語[にほんご]の", kana: "にほんごの", romaji: "nihongo no" },
      { id: "s3", jpRuby: "本[ほん]を", kana: "ほんを", romaji: "hon o" },
      { id: "s4", jpRuby: "読[よ]みます。", kana: "よみます。", romaji: "yomimasu." },
    ],
    wrongSegmentId: "s4",
    fixOptions: [
      { jpRuby: "読[よ]みました。", kana: "よみました。", romaji: "yomimashita." },
      { jpRuby: "読[よ]みません。", kana: "よみません。", romaji: "yomimasen." },
      { jpRuby: "読[よ]みたいです。", kana: "よみたいです。", romaji: "yomitai desu." },
    ],
    correctFixIndex: 0,
    romaji: "Kinou no yoru nihongo no hon o yomimashita.",
    en: "Last night I read a Japanese book.",
    ur: "کل رات میں نے جاپانی زبان کی کتاب پڑھی۔",
    fullJpSpeech: "きのうの夜日本語の本を読みました。",
    why: {
      ruleTitle: "Past Time Expression Agreement",
      rulePattern: "きのうの夜 + Verb-ました",
      summaryEn:
        "きのうの夜 ('last night') refers to the past, so 読みます must be changed to past tense 読みました.",
      summaryUr:
        "きのうの夜 ('کل رات') ماضی کو ظاہر کرتا ہے، اس لیے 読みます کو 読みました کرنا ہوگا۔",
      wrongReasons: [
        {
          choice: "読みます (Incorrect original)",
          reasonEn: "読みます is present/future tense and cannot describe last night.",
          reasonUr: "読みます حال یا مستقبل کا فعل ہے، کل رات کے لیے غلط ہے۔",
        },
        {
          choice: "読みません / 読みたいです",
          reasonEn: "Neither uses past tense for the finished reading last night.",
          reasonUr: "دونوں ماضی کی درست صورت نہیں ہیں۔",
        },
      ],
    },
  },
  {
    id: "e-iadj-1",
    kind: "error",
    level: "N5",
    ruleKey: "e-iadj-neg",
    segments: [
      { id: "s1", jpRuby: "このパソコンは", kana: "このパソコンは", romaji: "kono pasokon wa" },
      { id: "s2", jpRuby: "あまり", kana: "あまり", romaji: "amari" },
      { id: "s3", jpRuby: "高[たか]いじゃない", kana: "たかいじゃない", romaji: "takai janai" },
      { id: "s4", jpRuby: "です。", kana: "です。", romaji: "desu." },
    ],
    wrongSegmentId: "s3",
    fixOptions: [
      { jpRuby: "高[たか]くない", kana: "たかくない", romaji: "takakunai" },
      { jpRuby: "高[たか]くなかった", kana: "たかくなかった", romaji: "takakunakatta" },
      { jpRuby: "高[たか]じゃない", kana: "たかじゃない", romaji: "taka janai" },
    ],
    correctFixIndex: 0,
    romaji: "Kono pasokon wa amari takakunai desu.",
    en: "This computer is not very expensive.",
    ur: "یہ کمپیوٹر زیادہ مہنگا نہیں ہے۔",
    fullJpSpeech: "このパソコンはあまり高くないです。",
    why: {
      ruleTitle: "い-Adjective Negative Mistake",
      rulePattern: "高い → 高くないです (NOT 高いじゃない)",
      summaryEn:
        "い-adjectives drop い and add くない. Using noun negative じゃない on 高い is ungrammatical.",
      summaryUr:
        "い-صفت میں じゃない نہیں لگتا؛ آخری い ہٹا کر くない لگانا درست ہے (高くない)۔",
      wrongReasons: [
        {
          choice: "高いじゃない (Incorrect original)",
          reasonEn: "じゃない is reserved for nouns and な-adjectives (like 静かじゃない).",
          reasonUr: "じゃない صرف اسم اور な-صفت کے لیے ہوتا ہے، 高い کے ساتھ غلط ہے۔",
        },
        {
          choice: "高くない vs 高くなかった",
          reasonEn: "There is no past time cue here, so present negative 高くない is the exact fix.",
          reasonUr: "یہاں جملہ حال کا ہے، اس لیے 高くない درست ہے۔",
        },
      ],
    },
  },
  {
    id: "e-iadj-2",
    kind: "error",
    level: "N5",
    ruleKey: "e-iadj-neg",
    segments: [
      { id: "s1", jpRuby: "駅[えき]のそばの", kana: "えきのそばの", romaji: "eki no soba no" },
      { id: "s2", jpRuby: "カレーは", kana: "カレーは", romaji: "karee wa" },
      { id: "s3", jpRuby: "おもしろいじゃない", kana: "おもしろいじゃない", romaji: "omoshiroi janai" },
      { id: "s4", jpRuby: "から、安[やす]い店[みせ]がいい。", kana: "から、やすいみせがいい。", romaji: "kara, yasui mise ga ii." },
    ],
    wrongSegmentId: "s3",
    fixOptions: [
      { jpRuby: "おいしくない", kana: "おいしくない", romaji: "oishikunai" },
      { jpRuby: "おいしいじゃない", kana: "おいしいじゃない", romaji: "oishii janai" },
      { jpRuby: "おもしろくない", kana: "おもしろくない", romaji: "omoshirokunai" },
    ],
    correctFixIndex: 2,
    romaji: "Eki no soba no karee wa omoshirokunai kara, yasui mise ga ii.",
    en: "The curry near the station isn't great/interesting, so an inexpensive shop is better.",
    ur: "اسٹیشن کے قریب والی کری کچھ خاص نہیں، اس لیے سستی دکان بہتر ہے۔",
    fullJpSpeech: "駅のそばのカレーはおもしろくないから、安い店がいい。",
    why: {
      ruleTitle: "い-Adjective Negative Mistake",
      rulePattern: "おもしろい → おもしろくない (NOT おもしろいじゃない)",
      summaryEn:
        "Just like every い-adjective, おもしろい must replace final い with くない → おもしろくない.",
      summaryUr:
        "ہر い-صفت کی طرح おもしろい بھی آخری い ہٹا کر くない بنتا ہے (おもしろくない)۔",
      wrongReasons: [
        {
          choice: "おもしろいじゃない (Incorrect original)",
          reasonEn: "Attaching じゃない directly to an い-adjective is a classic beginner error.",
          reasonUr: "い-صفت کے آگے براہِ راست じゃない لگانا قواعدی غلطی ہے۔",
        },
        {
          choice: "おいしいじゃない",
          reasonEn: "Changes the word and repeats the same じゃない error.",
          reasonUr: "اس میں بھی وہی じゃない والی غلطی دہرائی گئی ہے۔",
        },
      ],
    },
  },
  {
    id: "e-ga-o-1",
    kind: "error",
    level: "N5",
    ruleKey: "e-ga-o",
    segments: [
      { id: "s1", jpRuby: "私[わたし]は", kana: "わたしは", romaji: "watashi wa" },
      { id: "s2", jpRuby: "日本[にほん]のアニメを", kana: "にほんのアニメを", romaji: "nihon no anime o" },
      { id: "s3", jpRuby: "とても", kana: "とても", romaji: "totemo" },
      { id: "s4", jpRuby: "好[す]きです。", kana: "すきです。", romaji: "suki desu." },
    ],
    wrongSegmentId: "s2",
    fixOptions: [
      { jpRuby: "日本[にほん]のアニメが", kana: "にほんのアニメが", romaji: "nihon no anime ga" },
      { jpRuby: "日本[にほん]のアニメで", kana: "にほんのアニメで", romaji: "nihon no anime de" },
      { jpRuby: "日本[にほん]のアニメに", kana: "にほんのアニメに", romaji: "nihon no anime ni" },
    ],
    correctFixIndex: 0,
    romaji: "Watashi wa nihon no anime ga totemo suki desu.",
    en: "I like Japanese anime very much.",
    ur: "مجھے جاپانی اینیمے بہت پسند ہے۔",
    fullJpSpeech: "私は日本のアニメがとても好きです。",
    why: {
      ruleTitle: "Preference Particle Mistake: を vs が",
      rulePattern: "Thing + が 好きです (NOT を)",
      summaryEn:
        "好き (to like) is a な-adjective in Japanese, so what you like takes が, never を.",
      summaryUr:
        "جاپانی میں 好き (پسند) ایک صفت ہے، اس لیے پسند کی جانے والی چیز کے ساتھ を نہیں بلکہ が لگتا ہے۔",
      wrongReasons: [
        {
          choice: "日本のアニメを (Incorrect original)",
          reasonEn: "を only goes with transitive action verbs, whereas 好きです is an adjective.",
          reasonUr: "を صرف فعلی مفعول کے لیے آتا ہے، 好き صفت کے ساتھ غلط ہے۔",
        },
        {
          choice: "日本のアニメで / に",
          reasonEn: "Neither で nor に marks what you like with 好きです.",
          reasonUr: "好き کے ساتھ で یا に نہیں آتا۔",
        },
      ],
    },
  },
  {
    id: "e-ga-o-2",
    kind: "error",
    level: "N4",
    ruleKey: "e-ga-o",
    segments: [
      { id: "s1", jpRuby: "田中[たなか]さんは", kana: "たなかさんは", romaji: "Tanaka-san wa" },
      { id: "s2", jpRuby: "英語[えいご]を", kana: "えいごを", romaji: "eigo o" },
      { id: "s3", jpRuby: "よく", kana: "よく", romaji: "yoku" },
      { id: "s4", jpRuby: "わかります。", kana: "わかります。", romaji: "wakarimasu." },
    ],
    wrongSegmentId: "s2",
    fixOptions: [
      { jpRuby: "英語[えいご]が", kana: "えいごが", romaji: "eigo ga" },
      { jpRuby: "英語[えいご]で", kana: "えいごで", romaji: "eigo de" },
      { jpRuby: "英語[えいご]に", kana: "えいごに", romaji: "eigo ni" },
    ],
    correctFixIndex: 0,
    romaji: "Tanaka-san wa eigo ga yoku wakarimasu.",
    en: "Tanaka-san understands English well.",
    ur: "تاناکا صاحب انگریزی اچھی طرح سمجھتے ہیں۔",
    fullJpSpeech: "田中さんは英語がよくわかります。",
    why: {
      ruleTitle: "Ability / Understanding Particle Mistake: を vs が",
      rulePattern: "Language/Thing + が わかります (NOT を)",
      summaryEn:
        "わかります ('be understandable / understand') always marks the understood thing with が, not を.",
      summaryUr:
        "سمجھ آنے کے فعل わかります کے ساتھ جس چیز کو سمجھا جائے اس پر ہمیشہ が لگتا ہے، を نہیں۔",
      wrongReasons: [
        {
          choice: "英語を (Incorrect original)",
          reasonEn: "Because わかります literally means 'becomes clear/understood', it is intransitive and cannot take を.",
          reasonUr: "わかります لازم فعل ہے (سمجھ میں آنا)، اس لیے を نہیں لگ سکتا۔",
        },
        {
          choice: "英語で / 英語に",
          reasonEn: "英語で means 'in English' (e.g. 英語で話す), not the object understood by わかります.",
          reasonUr: "英語で کا مطلب 'انگریزی میں' ہوتا ہے، یہاں فاعلی حرف が چاہیے۔",
        },
      ],
    },
  },
];
