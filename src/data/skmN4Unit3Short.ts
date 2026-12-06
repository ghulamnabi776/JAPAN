import type { DokkaiPassage } from "../types/studio";
import { createStory } from "./dokkaiStoryBuilder";
import { ANIME_SCENES } from "./scenes";

// Complete Shin Kanzen Master N4 Reading Comprehension:
// Unit 3 Part 1: 内容理解（短文）— もんだい 10–27 (Book pp. 46–63, Answers pp. 5–10)
export const SKM_N4_UNIT3_SHORT: DokkaiPassage[] = [
  createStory({
    id: "skm-u3-10",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 10",
    titleJp: "もんだい10：お土産[みやげ]のお菓子[かし]メモ（リサさんへ）",
    titleEn: "Problem 10 (Memos): Souvenir Sweets Note to Lisa",
    description:
      "Read Aoyama's desk memo to Lisa about distributing 14 travel sweets and calculate how many each person gets.",
    genres: ["Work", "Food", "Daily Life"],
    animeTheme: "trainCommute",
    image: ANIME_SCENES.trainCommute,
    strategyTip: {
      jp: "全部[ぜんぶ]の合計[ごうけい]（14個）から、お客様（AB社の方2人×1個ずつ）を引いて、残[のこ]りを何人（リサ・チン・川田・大木の4人）で分[わ]けるか計算[けいさん]します。",
      en: "Subtract the sweets served to the 2 guests from AB Company (14 − 2 = 12), then divide equally among the 4 remaining staff (12 ÷ 4 = 3).",
      urRo: "Kul 14 mithaiyon mein se AB Company ke 2 mehmaanon ke 2 nikal dein (14 − 2 = 12), phir baqi 4 logon (Lisa, Chin, Kawada, Ooki) mein barabar baant dein (12 ÷ 4 = 3).",
    },
    pages: [
      {
        heading: "問題文[もんだいぶん] & メモ (pp. 46)",
        sentences: [
          {
            jp: "リサさんは事務所[じむしょ]で働[はたら]いています。リサさんの机[つくえ]の上[うえ]に、お菓子[かし]の箱[はこ]と紙[かみ]が置[お]いてありました。",
            romaji: "Risa-san wa jimusho de hataraite imasu. Risa-san no tsukue no ue ni, okashi no hako to kami ga oite arimashita.",
            en: "Lisa works in an office. On Lisa's desk, there was a box of sweets and a note.",
            ur: "لیسا ایک دفتر میں کام کرتی ہیں۔ لیسا کی میز پر مٹھائی کا ایک ڈبہ اور ایک پرچی رکھی ہوئی تھی۔",
            sd: "ليسا آفيس ۾ ڪم ڪندي آهي. ليسا جي ميز تي مٺائي جو دٻو ۽ هڪ پرچي رکيل هئي.",
          },
          {
            jp: "リサさん　このお菓子[かし]は旅行[りょこう]のおみやげです。",
            romaji: "Risa-san, kono okashi wa ryokou no omiyage desu.",
            en: "Lisa, these sweets are a souvenir from my trip.",
            ur: "لیسا، یہ مٹھائیاں میرے سفر کا تحفہ (سوغات) ہیں۔",
            sd: "ليسا، هي مٺائيون منهنجي سفر جو تحفو آهن.",
          },
          {
            jp: "きょうはAB社[しゃ]の方[かた]が2人[ふたり]いらっしゃいますので、お茶[ちゃ]と一緒[いっしょ]に1つずつお出[だ]ししてください。",
            romaji: "Kyou wa AB-sha no kata ga futari irasshaimasu node, ocha to issho ni hitotsu zutsu odashi shite kudasai.",
            en: "Two people from AB Company are visiting today, so please serve one each along with tea.",
            ur: "آج AB کمپنی سے دو مہمان آ رہے ہیں، اس لیے چائے کے ساتھ ہر ایک کو ایک ایک پیش کیجیے۔",
            sd: "اڄ AB ڪمپنيءَ مان ٻه مهمان اچي رهيا آهن، تنهنڪري چانهه سان گڏ هڪ هڪ پيش ڪجو.",
          },
          {
            jp: "お菓子[かし]は全部[ぜんぶ]で14個[こ]入[はい]っています。残[のこ]ったお菓子[かし]はリサさん、チンさん、川田[かわだ]さん、大木[おおき]さんで食[た]べてくださいね。私[わたし]は要[い]りません。　青山[あおやま]",
            romaji: "Okashi wa zenbu de juuyon-ko haitte imasu. Nokotta okashi wa Risa-san, Chin-san, Kawada-san, Ooki-san de tabete kudasai ne. Watashi wa irimasen. Aoyama",
            en: "There are 14 sweets in total inside. Please eat the remaining sweets among Lisa, Chin, Kawada, and Ooki. I don't need any. — Aoyama",
            ur: "اس میں کل 14 مٹھائیاں ہیں۔ بچی ہوئی مٹھائیاں لیسا، چن، کاوادا اور اوکی مل کر کھا لیجیے۔ مجھے نہیں چاہئیں۔ — آؤیاما",
            sd: "ان ۾ ڪل 14 مٺائيون آهن. بچيل مٺائيون ليسا، چن، ڪاوادا ۽ اوڪي گڏجي کائي وٺجو. مون کي نه گهرجن. — آؤياما",
          },
        ],
        vocabNotes: [
          { word: "おみやげ", reading: "おみやげ", meaning: "Souvenir" },
          { word: "残る", reading: "のこる", meaning: "To remain, be left over" },
          { word: "事務所", reading: "じむしょ", meaning: "Office" },
          { word: "いらっしゃる", reading: "いらっしゃる", meaning: "To come / visit (honorific)" },
        ],
      },
    ],
    question: "同じ数で分けたら、リサさんはお菓子を何個もらうことができますか。",
    options: ["2個", "3個", "4個", "5個"],
    answerIndex: 1,
    mcqs: [
      {
        id: "skm-u3-10-q1",
        question: "同[おな]じ数[かず]で分[わ]けたら、リサさんはお菓子[かし]を何個[なんこ]もらうことができますか。",
        questionEn: "If divided equally, how many sweets can Lisa receive?",
        options: ["2個[こ]", "3個[こ]", "4個[こ]", "5個[こ]"],
        answerIndex: 1,
        explanationRomaji:
          "Sahi jawab: 2 (3個). 14 sweets mein se AB Company ke 2 logon ko 1-1 = 2 diye gaye. Baqi 12 sweets 4 logon (Lisa, Chin, Kawada, Ooki) mein baante to 12 ÷ 4 = 3 milte hain.",
        explanationEn:
          "Official Answer (p.5): Of the 14 items, 2 go to the AB Company guests. The remaining 12 are divided among 4 people → 3 sweets each.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-11",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 11",
    titleJp: "もんだい11：冷凍[れいとう]すしの食[た]べ方[かた]",
    titleEn: "Problem 11 (Written Notices): How to Prepare Frozen Sushi",
    description:
      "Read the heating and resting instructions on a pack of frozen sushi to determine when it is ready to eat.",
    genres: ["Food", "Daily Life"],
    animeTheme: "konbiniNight",
    image: ANIME_SCENES.konbiniNight,
    strategyTip: {
      jp: "「何[なに]を何分[なんぷん]するか」の順番[じゅんばん]に注意[ちゅうい]します。温[あたた]める時間（3分）のあと、そのまま待[ま]つ時間（20〜30分）が書[か]いてあります。",
      en: "Track each step and duration in order: microwave 3 minutes, THEN wait 20–30 minutes before taking it out to eat.",
      urRo: "Har marhale ka waqt ghaur se dekhein: pehle 3 minute garam karna hai, aur us ke baad 20–30 minute tak waise hi intezar karna hai.",
    },
    pages: [
      {
        heading: "冷凍[れいとう]すしの食べ方説明 (p. 47)",
        sentences: [
          {
            jp: "これは、冷凍[れいとう]のすしの食[た]べ方[かた]の説明[せつめい]です。",
            romaji: "Kore wa, reitou no sushi no tabekata no setsumei desu.",
            en: "This is an explanation of how to eat frozen sushi.",
            ur: "یہ فروزن (منجمد) سوشی کھانے کے طریقے کی وضاحت ہے۔",
            sd: "هي فروزن سوشي کائڻ جي طريقي جي وضاحت آهي.",
          },
          {
            jp: "外[そと]の袋[ふくろ]から出[だ]して、中[なか]の袋[ふくろ]にフォークで2〜3個[こ]あなを開[あ]けてください。",
            romaji: "Soto no fukuro kara dashite, naka no fukuro ni fooku de ni-san-ko ana wo akete kudasai.",
            en: "Take it out of the outer bag and make 2 to 3 holes in the inner bag with a fork.",
            ur: "باہر والی تھیلی سے نکال کر اندر والی تھیلی میں کانٹے سے 2 سے 3 سوراخ کر دیجیے۔",
            sd: "ٻاهرين ٿيلهِي مان ڪڍي اندرين ٿيلهِي ۾ ڪانٽي سان 2 کان 3 سوراخ ڪريو.",
          },
          {
            jp: "そして、電子[でんし]レンジの500ワットで3分[ぷん]温[あたた]めます。",
            romaji: "Soshite, denshi renji no gohyaku watto de sanpun atatamemasu.",
            en: "Then, warm it up for 3 minutes in a 500-watt microwave.",
            ur: "اس کے بعد مائیکروویو اوون میں 500 واٹ پر 3 منٹ گرم کریں۔",
            sd: "پوءِ مائڪروويو اوون ۾ 500 واٽ تي 3 منٽ گرم ڪريو.",
          },
          {
            jp: "そのあと20〜30分[ぷん]、そのままお待[ま]ちください。それから、中[なか]の袋[ふくろ]から出[だ]して召[め]し上[あ]がってください。",
            romaji: "Sono ato nijuppun kara sanjuppun, sonomama omachi kudasai. Sorekara, naka no fukuro kara dashite meshiagatte kudasai.",
            en: "After that, please wait 20 to 30 minutes as it is. Then take it out of the inner bag and enjoy.",
            ur: "اس کے بعد 20 سے 30 منٹ تک اسے ویسے ہی رہنے دیں۔ پھر اندر والی تھیلی سے نکال کر نوش فرمائیں۔",
            sd: "ان کان پوءِ 20 کان 30 منٽ ائين ئي ترسو. پوءِ اندرين ٿيلهي مان ڪڍي کائو.",
          },
        ],
        vocabNotes: [
          { word: "冷凍", reading: "れいとう", meaning: "Frozen" },
          { word: "あなを開ける", reading: "あなをあける", meaning: "To make a hole" },
          { word: "袋", reading: "ふくろ", meaning: "Bag" },
          { word: "そのまま", reading: "そのまま", meaning: "Without doing anything" },
          { word: "温める", reading: "あたためる", meaning: "To heat up, warm up" },
          { word: "召し上がる", reading: "めしあがる", meaning: "To eat (honorific)" },
        ],
      },
    ],
    question: "すしはいつ食べられますか。",
    options: [
      "温めてから3分したら食べられます。",
      "温めてから20分ぐらいすれば食べられます。",
      "温めたらすぐ食べられます。",
      "20分ぐらい温めたら食べられます。",
    ],
    answerIndex: 1,
    mcqs: [
      {
        id: "skm-u3-11-q1",
        question: "すしはいつ食[た]べられますか。",
        questionEn: "When can you eat the sushi?",
        options: [
          "温[あたた]めてから3分[ぷん]したら食[た]べられます。",
          "温[あたた]めてから20分[ぷん]ぐらいすれば食[た]べられます。",
          "温[あたた]めたらすぐ食[た]べられます。",
          "20分[ぷん]ぐらい温[あたた]めたら食[た]べられます。",
        ],
        answerIndex: 1,
        explanationRomaji:
          "Sahi jawab: 2. 3 minute warm karne ke baad 20–30 minute wait karna hai, isliye 'garam karne ke taqreeban 20 minute baad' khaya ja sakta hai.",
        explanationEn:
          "Official Answer (p.5): 1) Warm for 3 min, then wait 20–30 min. 2) Correct (Lines 3–4). 3) Must wait 20–30 min. 4) Warm for 3 min, not 20 min.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-12",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 12",
    titleJp: "もんだい12：花[はな]の育[そだ]て方[かた]",
    titleEn: "Problem 12 (Written Notices): Care Guide for a Potted Flower",
    description:
      "Identify what is allowed when caring for a gifted flower from the written care instructions.",
    genres: ["Daily Life", "Traditional"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "「やってもいいこと」は何か、「〜ないでください」「〜よくないです」「〜注意しましょう」などの禁止[きんし]と区別[くべつ]して探[さが]します。",
      en: "Distinguish prohibitions ('do not put in cold place', 'don't overwater', 'don't splash petals') from positive advice ('place in a bright sunny spot').",
      urRo: "Mana ki gayi baaton (thandi jagah, zyada paani, phool kaatna) aur ijazat wali baat (roshan jagah rakhna) ke darmiyan farq dekhein.",
    },
    pages: [
      {
        heading: "花の育て方のメモ (p. 48)",
        sentences: [
          {
            jp: "友[とも]だちから花[はな]をもらいました。紙[かみ]にこの花[はな]の育[そだ]て方[かた]が書[か]いてあります。",
            romaji: "Tomodachi kara hana wo moraimashita. Kami ni kono hana no sodatekata ga kaite arimasu.",
            en: "I received a flower from a friend. How to grow this flower is written on a sheet of paper.",
            ur: "مجھے دوست سے ایک پھول ملا۔ کاغذ پر اس پھول کو اگانے کا طریقہ لکھا ہوا ہے۔",
            sd: "مون کي دوست کان هڪ گل مليو. ڪاغذ تي هن گل کي وڌائڻ جو طريقو لکيل آهي.",
          },
          {
            jp: "・寒[さむ]い所[ところ]に置[お]かないでください。外[そと]が10℃以下[いか]になったら、家[いえ]の中[なか]に入[い]れてください。",
            romaji: "Samui tokoro ni okanaide kudasai. Soto ga juu-do ika ni nattara, ie no naka ni irete kudasai.",
            en: "Please do not put it in a cold place. If it drops to 10°C or below outside, bring it inside the house.",
            ur: "・ٹھنڈی جگہ پر نہ رکھیں۔ باہر درجہ حرارت 10 ڈگری یا اس سے کم ہو جائے تو گھر کے اندر لے آئیں۔",
            sd: "・ٿڌي جاءِ تي نه رکو. ٻاهر گرمي پد 10 ڊگري يا گهٽ ٿي وڃي ته گهر اندر کڻي اچو.",
          },
          {
            jp: "・水[みず]は毎日[まいにち]やらなくてもいいです。土[つち]が乾[かわ]いてきたら、やってください。多[おお]すぎるとよくないです。",
            romaji: "Mizu wa mainichi yaranakute mo ii desu. Tsuchi ga kawaite kitara, yatte kudasai. Oosugiru to yokunai desu.",
            en: "You do not have to water it every day. Water it when the soil gets dry. Too much water is not good.",
            ur: "・روزانہ پانی دینا ضروری نہیں ہے۔ جب مٹی خشک ہونے لگے تب دیں۔ بہت زیادہ پانی اچھا نہیں ہے۔",
            sd: "・روزانو پاڻي ڏيڻ ضروري ناهي. جڏهن مٽي سڪي ته ڏيو. گهڻو پاڻي سٺو ناهي.",
          },
          {
            jp: "・水[みず]をやるときは、葉[は]や花[はな]に水[みず]がかからないように注意[ちゅうい]しましょう。",
            romaji: "Mizu wo yaru toki wa, ha ya hana ni mizu ga kakaranai you ni chuui shimashou.",
            en: "When watering, be careful not to get water on the leaves or flowers.",
            ur: "・پانی دیتے وقت خیال رکھیں کہ پتوں یا پھولوں پر پانی نہ پڑے۔",
            sd: "・پاڻي ڏيندي خيال رکو ته پنن يا گلن تي پاڻي نه پوي.",
          },
          {
            jp: "・日[ひ]の光[ひかり]が当[あ]たる明[あか]るい所[ところ]に置[お]けば、きれいな花[はな]がたくさん咲[さ]きます。",
            romaji: "Hi no hikari ga ataru akarui tokoro ni okeba, kirei na hana ga takusan sakimasu.",
            en: "If you place it in a bright spot where sunlight shines, many pretty flowers will bloom.",
            ur: "・اگر اسے دھوپ والی روشن جگہ پر رکھیں تو بہت سے خوبصورت پھول کھلیں گے۔",
            sd: "・جيڪڏهن اس واري روشن جاءِ تي رکندا ته گهڻا سهڻا گل ٽڙندا.",
          },
          {
            jp: "・花[はな]が咲[さ]き終[お]わったら、その花[はな]ははさみで切[き]ってください。",
            romaji: "Hana ga sakiowattara, sono hana wa hasami de kitte kudasai.",
            en: "After a flower finishes blooming, cut that flower off with scissors.",
            ur: "・جب پھول مرجھا جائے (کھلنا ختم ہو جائے) تو اسے قینچی سے کاٹ دیں۔",
            sd: "・جڏهن گل ٽڙڻ بند ٿي وڃي ته ان کي قينچيءَ سان ڪٽي ڇڏيو.",
          },
        ],
        vocabNotes: [
          { word: "育てる", reading: "そだてる", meaning: "To raise, bring up" },
          { word: "乾く", reading: "かわく", meaning: "To dry" },
          { word: "はさみ", reading: "はさみ", meaning: "Scissors" },
          { word: "〜以下", reading: "〜いか", meaning: "~ or less, less than ~" },
          { word: "光が当たる", reading: "ひかりがあたる", meaning: "Sunny, sunlit" },
        ],
      },
    ],
    question: "この花を育てるとき、やってもいいことは何ですか。",
    options: [
      "寒くても家の外に置きます。",
      "毎日水をたくさんやります。",
      "明るい所に置きます。",
      "咲いている花をはさみで切ります。",
    ],
    answerIndex: 2,
    mcqs: [
      {
        id: "skm-u3-12-q1",
        question: "この花[はな]を育[そだ]てるとき、やってもいいことは何[なん]ですか。",
        questionEn: "When raising this flower, what is it okay to do?",
        options: [
          "寒[さむ]くても家[いえ]の外[そと]に置[お]きます。",
          "毎日水[まいにちみず]をたくさんやります。",
          "明[あか]るい所[ところ]に置[お]きます。",
          "咲[さ]いている花[はな]をはさみで切[き]ります。",
        ],
        answerIndex: 2,
        explanationRomaji:
          "Sahi jawab: 3. Dhoop wali roshan jagah (明るい所) par rakhna sahi hai. 1) 10°C se kam par andar rakhna hai; 2) Roz zyada paani nahi dena; 4) Khile hue nahi, murjhane ke baad kaatna hai.",
        explanationEn:
          "Official Answer (p.5): 1) Must not leave outside in cold. 2) Do not overwater daily. 3) Correct (Line 7: sunny bright place). 4) Cut after blooming finishes, not while blooming.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-13",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 13",
    titleJp: "もんだい13：七五三[しちごさん]のお祝[いわ]い",
    titleEn: "Problem 13 (Explanatory Text): Shichi-Go-San Celebration",
    description:
      "Read a short cultural explanation about the traditional Japanese Shichi-Go-San festival in November.",
    genres: ["Traditional", "Daily Life"],
    animeTheme: "shrineFestival",
    image: ANIME_SCENES.shrineFestival,
    strategyTip: {
      jp: "「男の子」と「女の子」の年齢[ねんれい]、着物[きもの]を「買[か]う人」と「借[か]りる人」のどちらが多[おお]いかなど、細[こま]かい比較[ひかく]に気[き]をつけます。",
      en: "Compare exact details carefully: boys celebrate at 3 & 5, girls at 3 & 7; more families rent kimono than buy; tired children often won't smile.",
      urRo: "Ladkon (3, 5) aur ladkiyon (3, 7) ki umar, kimono kharidne vs kiraye par lene walon ki tadad aur bachon ke na muskurane ki wajah ghaur se dekhein.",
    },
    pages: [
      {
        heading: "七五三の習慣 (p. 49)",
        sentences: [
          {
            jp: "11月[がつ]に神社[じんじゃ]に行[い]くと、きれいな着物[きもの]を着[き]た子[こ]どもたちを見[み]ることがあります。これは「七五三[しちごさん]」といわれるお祝[いわ]いです。",
            romaji: "Juuichigatsu ni jinja ni iku to, kirei na kimono wo kita kodomotachi wo miru koto ga arimasu. Kore wa 'Shichigosan' to iwareru oiwai desu.",
            en: "If you go to a Shinto shrine in November, you may see children wearing beautiful kimono. This is a celebration called 'Shichi-Go-San.'",
            ur: "نومبر میں اگر آپ شنتو مندر جائیں تو خوبصورت کیمونو پہنے بچے نظر آتے ہیں۔ یہ 'شیچی گو سان' کہلانے والی تقریب ہے۔",
            sd: "نومبر ۾ مندر وڃو ته سهڻا ڪيمونو پاتل ٻار نظر اچن ٿا. هيءَ 'شيچي گو سان' نالي خوشيءَ جي تقريب آهي.",
          },
          {
            jp: "男[おとこ]の子[こ]が3歳[さい]と5歳[さい]、女[おんな]の子[こ]が3歳[さい]と7歳[さい]のとき、親[おや]は子[こ]どもを連[つ]れて、神社[じんじゃ]やお寺[てら]に行[い]き、子[こ]どもが元気[げんき]に大[おお]きくなることを祈[いの]ります。",
            romaji: "Otoko no ko ga sansai to gosai, onna no ko ga sansai to nanasai no toki, oya wa kodomo wo tsurete, jinja ya otera ni iki, kodomo ga genki ni ookiku naru koto wo inorimasu.",
            en: "When boys are 3 and 5, and girls are 3 and 7, parents take their children to a shrine or temple and pray that they grow up healthy.",
            ur: "جب لڑکے 3 اور 5 سال کے اور لڑکیاں 3 اور 7 سال کی ہوں تو والدین انہیں مندر لے جا کر ان کی صحت و تندرستی کی دعا کرتے ہیں۔",
            sd: "جڏهن ڇوڪرا 3 ۽ 5 سالن جا ۽ ڇوڪريون 3 ۽ 7 سالن جون ٿين ته والدين کين مندر وٺي وڃي تندرستيءَ جي دعا گهرن ٿا.",
          },
          {
            jp: "着物[きもの]は買[か]うと高[たか]いので、今[いま]は買[か]わないで借[か]りる人[ひと]が多[おお]いです。",
            romaji: "Kimono wa kau to takai node, ima wa kawanaide kariru hito ga ooi desu.",
            en: "Because kimono are expensive to buy, many people nowadays rent rather than buy them.",
            ur: "چونکہ کیمونو خریدنا مہنگا پڑتا ہے، اس لیے آج کل خریدنے کے بجائے کرائے پر لینے والے لوگ زیادہ ہیں۔",
            sd: "ڇو ته ڪيمونو خريد ڪرڻ مهانگو آهي، تنهنڪري اڄڪلهه خريدڻ بدران ڪرائي تي وٺندڙ گهڻا آهن.",
          },
          {
            jp: "きれいな着物[きもの]を着[き]たのだから、親[おや]はたくさん写真[しゃしん]をとろうとします。でも、いつもは着[き]ない着物[きもの]を着[き]て、疲[つか]れた子[こ]どもが笑[わら]ってくれなくて、困[こま]る親[おや]も多[おお]いようです。",
            romaji: "Kirei na kimono wo kita no dakara, oya wa takusan shashin wo torou to shimasu. Demo, itsumo wa kinai kimono wo kite, tsukareta kodomo ga waratte kurenakute, komaru oya mo ooi you desu.",
            en: "Since they've dressed in lovely kimono, parents try to take lots of photos. However, tired from wearing unfamiliar kimono, many children won't smile, leaving parents troubled.",
            ur: "خوبصورت کیمونو پہننے کی وجہ سے والدین بہت سی تصویریں لینے کی کوشش کرتے ہیں، مگر غیر مانوس لباس سے تھک کر بچے مسکراتے نہیں اور والدین پریشان ہو جاتے ہیں۔",
            sd: "سهڻو ڪيمونو پائڻ سبب والدين گهڻيون تصويرون ڪڍڻ چاهين ٿا، پر اڻ سونھين لباس کان ٿڪجي ٻار نه کلن ته والدين پريشان ٿي وڃن ٿا.",
          },
        ],
        vocabNotes: [
          { word: "神社", reading: "じんじゃ", meaning: "Shinto shrine" },
          { word: "お祝い", reading: "おいわい", meaning: "Celebration" },
          { word: "祈る", reading: "いのる", meaning: "To pray" },
          { word: "着物", reading: "きもの", meaning: "Kimono" },
          { word: "お寺", reading: "おてら", meaning: "Buddhist temple" },
        ],
      },
    ],
    question: "この文章から「七五三」について、わかることは何ですか。",
    options: [
      "女の子も男の子も7歳と3歳のとき、お祝いをします。",
      "子どもが元気に大きくなることを願って、神社やお寺に行きます。",
      "子どものために着物を買う人が借りる人より多いです。",
      "子どもが着物を着て笑っている写真がとれることが多いです。",
    ],
    answerIndex: 1,
    mcqs: [
      {
        id: "skm-u3-13-q1",
        question: "この文章[ぶんしょう]から「七五三[しちごさん]」について、わかることは何[なん]ですか。",
        questionEn: "From this passage, what do we learn about Shichi-Go-San?",
        options: [
          "女[おんな]の子[こ]も男[おとこ]の子[こ]も7歳[さい]と3歳[さい]のとき、お祝[いわ]いをします。",
          "子[こ]どもが元気[げんき]に大[おお]きくなることを願[ねが]って、神社[じんじゃ]やお寺[てら]に行[い]きます。",
          "子[こ]どものために着物[きもの]を買[か]う人[ひと]が借[か]りる人[ひと]より多[おお]いです。",
          "子[こ]どもが着物[きもの]を着[き]て笑[わら]っている写真[しゃしん]がとれることが多[おお]いです。",
        ],
        answerIndex: 1,
        explanationRomaji:
          "Sahi jawab: 2. Bache tandurust aur sehatmand bade hon, is dua ke liye walidain mandir jate hain. (1: ladke 3 aur 5 par, ladkiyan 3 aur 7 par; 3: kiraye par lene wale zyada hain; 4: bache thak kar muskurate nahi).",
        explanationEn:
          "Official Answer (p.5): 1) Boys celebrate at 3 & 5, girls at 3 & 7. 2) Correct (Line 3). 3) More people rent kimono than buy. 4) Many children don't smile.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-14",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 14",
    titleJp: "もんだい14：近所[きんじょ]の本屋[ほんや]と中村[なかむら]さんの夢[ゆめ]",
    titleEn: "Problem 14 (Short Essay): Nakamura's Cozy Bookstore",
    description:
      "Understand Nakamura's true dream and motivation for opening a cozy neighborhood bookshop.",
    genres: ["Daily Life", "Traditional"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "「中村さんは、自分の部屋にいるような本屋を作るのが夢だったそうだ」という文[ぶん]（2〜3行目）に注目[ちゅうもく]します。「喫茶店のような」は筆者[ひっしゃ]の例[たと]えであり、中村さんの目的[もくてき]ではありません。",
      en: "Notice 'coffee shop' is the author's simile, whereas Nakamura's stated dream is 'making a bookstore like being in one's own room.'",
      urRo: "'Coffee shop jaisa' likhne wale ki tashbeeh hai; Nakamura ka asal khwab 'apne kamre jaisi dukan banana' tha.",
    },
    pages: [
      {
        heading: "近所の本屋 (p. 50)",
        sentences: [
          {
            jp: "近所[きんじょ]に本屋[ほんや]ができた。そこはかべいっぱいに本棚[ほんだな]があって、真[ま]ん中[なか]にソファーとテーブルがあり、コーヒーも飲[の]める。まるで喫茶店[きっさてん]で本[ほん]を読[よ]んでいるようだ。",
            romaji: "Kinjo ni honya ga dekita. Soko wa kabe ippai ni hondana ga atte, mannaka ni sofaa to teeburu ga ari, koohii mo nomeru. Marude kissaten de hon wo yonde iru you da.",
            en: "A bookstore opened in my neighborhood. Walls are lined with bookshelves, a sofa and table sit in the center, and you can even drink coffee. It feels just like reading in a coffee shop.",
            ur: "محلے میں ایک کتابوں کی دکان کھلی ہے۔ وہاں پوری دیوار پر کتابوں کی الماریاں ہیں، بیچ میں صوفہ اور میز ہے، اور کافی بھی پی سکتے ہیں۔ بالکل ایسا لگتا ہے جیسے کیفے میں کتاب پڑھ رہے ہوں۔",
            sd: "پاڙي ۾ هڪ ڪتابن جو دڪان کليو آهي. اتي سڄي ڀت تي ڪتابن جا خانا آهن، وچ ۾ صوفو ۽ ميز آهي، ۽ ڪافي به پي سگهجي ٿي. بلڪل ايئن لڳي ٿو ڄڻ ڪيفي ۾ ڪتاب پڙهي رهيا هجون.",
          },
          {
            jp: "店[みせ]を始[はじ]めた中村[なかむら]さんは、自分[じぶん]の部屋[へや]にいるような本屋[ほんや]を作[つく]るのが夢[ゆめ]だったそうだ。",
            romaji: "Mise wo hajimeta Nakamura-san wa, jibun no heya ni iru you na honya wo tsukuru no ga yume datta sou da.",
            en: "Mr. Nakamura, who started the shop, says it was his dream to create a bookstore that feels like being in one's own room.",
            ur: "دکان شروع کرنے والے ناکامورا صاحب کا خواب تھا کہ ایسی کتابوں کی دکان بنائیں جہاں اپنے کمرے جیسا سکون محسوس ہو۔",
            sd: "دڪان شروع ڪندڙ ناڪامورا صاحب جو خواب هو ته اهڙو ڪتاب گهر ٺاهي جتي پنهنجي ڪمري جهڙو سڪون هجي.",
          },
          {
            jp: "この近[ちか]くには、いい本屋[ほんや]がなかったので、近所[きんじょ]の人[ひと]がその本屋[ほんや]に集[あつ]まるようになった。",
            romaji: "Kono chikaku ni wa, ii honya ga nakatta node, kinjo no hito ga sono honya ni atsumaru you ni natta.",
            en: "Because there had not been a good bookstore nearby, local residents started gathering at that shop.",
            ur: "قریب کوئی اچھی کتابوں کی دکان نہیں تھی، اس لیے محلے کے لوگ وہاں جمع ہونے لگے۔",
            sd: "ويجهو ڪو سٺو ڪتابن جو دڪان نه هو، تنهنڪري پاڙي جا ماڻهو اتي گڏ ٿيڻ لڳا.",
          },
        ],
        vocabNotes: [
          { word: "近所", reading: "きんじょ", meaning: "(In the) neighborhood" },
          { word: "真ん中", reading: "まんなか", meaning: "Right in the middle" },
          { word: "夢", reading: "ゆめ", meaning: "Dream" },
          { word: "喫茶店", reading: "きっさてん", meaning: "Coffee shop" },
        ],
      },
    ],
    question: "中村さんはどうしてこの本屋を作りましたか。",
    options: [
      "自分の部屋にいるような本屋を作りたかったから。",
      "喫茶店のような本屋を作りたかったから。",
      "周りにいい本屋がなかったから。",
      "近所の人が集まる本屋を作りたかったから。",
    ],
    answerIndex: 0,
    mcqs: [
      {
        id: "skm-u3-14-q1",
        question: "中村[なかむら]さんはどうしてこの本屋[ほんや]を作[つく]りましたか。",
        questionEn: "Why did Mr. Nakamura create this bookstore?",
        options: [
          "自分[じぶん]の部屋[へや]にいるような本屋[ほんや]を作[つく]りたかったから。",
          "喫茶店[きっさてん]のような本屋[ほんや]を作[つく]りたかったから。",
          "周[まわ]りにいい本屋[ほんや]がなかったから。",
          "近所[きんじょ]の人[ひと]が集[あつ]まる本屋[ほんや]を作[つく]りたかったから。",
        ],
        answerIndex: 0,
        explanationRomaji:
          "Sahi jawab: 1. Passage mein saaf likha hai ke Nakamura ka khwab apne kamre jaisa mehsoos karwane wala bookshop banana tha.",
        explanationEn:
          "Official Answer (p.6): 1) Correct (Lines 2–3). 2) Coffee shop is only the writer's impression. 3 & 4) True facts about the shop afterwards, not Nakamura's reason for opening it.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-15",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 15",
    titleJp: "もんだい15：社長[しゃちょう]の多[おお]い趣味[しゅみ]",
    titleEn: "Problem 15 (Short Essay): The Boss With Many Hobbies",
    description:
      "Read a funny essay by an employee about the company president's singing, violin, and baking hobbies.",
    genres: ["Work", "Social"],
    animeTheme: "trainCommute",
    image: ANIME_SCENES.trainCommute,
    strategyTip: {
      jp: "書[か]いた人（「私」）の気持[きも]ちを表[あらわ]す「〜てしまう」に注目[ちゅうもく]します。「バイオリンが大変だった」と言[い]っているのは加藤[かとう]さんで、私[わたし]ではありません。",
      en: "Track who feels what: Kato remarks about the past violin, while the narrator ('I') gets sleepy hearing the president sing (~てしまいます) and gained weight from his tasty cake.",
      urRo: "Alag logon ke ehsaas alag rakhein: Violin ki baat Kato ne ki, lekin 'Main' (narrator) gaana sun kar so jaane se pareshan hai (眠くなってしまいます).",
    },
    pages: [
      {
        heading: "趣味が多い社長 (p. 51)",
        sentences: [
          {
            jp: "私[わたし]は去年[きょねん]、働[はたら]き始[はじ]めましたが、私[わたし]の会社[かいしゃ]の社長[しゃちょう]は趣味[しゅみ]が多[おお]い人[ひと]です。",
            romaji: "Watashi wa kyonen, hatarakihajimemashita ga, watashi no kaisha no shachou wa shumi ga ooi hito desu.",
            en: "I started working last year, and my company president is a person with many hobbies.",
            ur: "میں نے پچھلے سال کام شروع کیا، اور میری کمپنی کے صدر بہت سے مشاغل رکھنے والے انسان ہیں۔",
            sd: "مون گذريل سال ڪم شروع ڪيو، ۽ منهنجي ڪمپنيءَ جو صدر گهڻن شوقن وارو ماڻهو آهي.",
          },
          {
            jp: "社長[しゃちょう]は去年[きょねん]から歌[うた]を習[なら]い始[はじ]めました。月[つき]に1度[ど]、社員[しゃいん]を食堂[しょくどう]に集[あつ]め、自分[じぶん]の歌[うた]を聞[き]かせます。歌[うた]はへたではないのですが、私[わたし]は聞[き]いていると眠[ねむ]くなってしまいます。",
            romaji: "Shachou wa kyonen kara uta wo naraihajimemashita. Tsuki ni ichido, shain wo shokudou ni atsume, jibun no uta wo kikasemasu. Uta wa heta de wa nai no desu ga, watashi wa kiite iru to nemuku natte shimaimasu.",
            en: "He started taking singing lessons last year. Once a month he gathers staff in the cafeteria to listen to him sing. His singing isn't bad, but as I listen, I end up getting sleepy.",
            ur: "انہوں نے پچھلے سال سے گانا سیکھنا شروع کیا۔ مہینے میں ایک بار ملازمین کو کینٹین میں جمع کر کے اپنا گانا سناتے ہیں۔ گانا برا نہیں، مگر سنتے ہوئے مجھے نیند آنے لگتی ہے۔",
            sd: "هنن گذريل سال کان گانو سکڻ شروع ڪيو. مهيني ۾ هڪ ڀيرو عملي کي ڪينٽين ۾ گڏ ڪري پنهنجو گانو ٻڌائن ٿا. گانو خراب ناهي پر ٻڌندي مون کي ننڊ اچڻ لڳندي آهي.",
          },
          {
            jp: "会社[かいしゃ]に20年[ねん]勤[つと]めている加藤[かとう]さんは、社長[しゃちょう]がバイオリンを習[なら]っていたときのほうが大変[たいへん]だったと言[い]います。",
            romaji: "Kaisha ni nijuunen tsutomete iru Katou-san wa, shachou ga baiorin wo naratte ita toki no hou ga taihen datta to iimasu.",
            en: "Kato, who has worked at the company for 20 years, says it was much worse back when the president was learning the violin.",
            ur: "کمپنی میں 20 سال سے کام کرنے والے کاتو صاحب کہتے ہیں کہ جب صدر وائلن سیکھ رہے تھے تو اس وقت حال زیادہ برا تھا۔",
            sd: "ڪمپنيءَ ۾ 20 سالن کان ڪم ڪندڙ ڪاتو صاحب چوي ٿو ته جڏهن صدر وائلن سکي رهيو هو تڏهن وڌيڪ ڏکيو وقت هو.",
          },
          {
            jp: "社長[しゃちょう]は最近[さいきん]ケーキ作[づく]りも始[はじ]めました。家[いえ]で作[つく]ったケーキを会社[かいしゃ]に持[も]ってきて、社員[しゃいん]に食[た]べさせます。おいしいのですが、私[わたし]は最近[さいきん]太[ふと]ってしまいました。",
            romaji: "Shachou wa saikin keeki-zukuri mo hajimemashita. Ie de tsukutta keeki wo kaisha ni motte kite, shain ni tabesasemasu. Oishii no desu ga, watashi wa saikin futotte shimaimashita.",
            en: "Recently the president also started baking cakes. He brings homemade cakes to work and makes employees eat them. They are delicious, yet I've gained weight recently.",
            ur: "صدر صاحب نے حال ہی میں کیک بنانا بھی شروع کر دیا ہے۔ گھر کا بنا کیک آفس لا کر سب کو کھلاتے ہیں۔ لذیذ تو ہے مگر میرا وزن حال ہی میں بڑھ گیا ہے۔",
            sd: "صدر صاحب هاڻي ڪيڪ ٺاهڻ به شروع ڪيو آهي. گهر جو ٺهيل ڪيڪ آفيس آڻي سڀني کي کارائين ٿا. سوادلو ته آهي پر مان هاڻي ٿلهو ٿي ويو آهيان.",
          },
        ],
        vocabNotes: [
          { word: "バイオリン", reading: "バイオリン", meaning: "Violin" },
          { word: "社員", reading: "しゃいん", meaning: "Employee" },
          { word: "集める", reading: "あつめる", meaning: "To gather" },
          { word: "最近", reading: "さいきん", meaning: "Recently" },
          { word: "太る", reading: "ふとる", meaning: "To grow fat / gain weight" },
        ],
      },
    ],
    question: "「私」は社長の趣味について、どのように言っていますか。",
    options: [
      "月に1度、食堂に集められるのがいやです。",
      "バイオリンがへたなので大変です。",
      "ケーキがまずくて、あまり食べられません。",
      "歌を聞くと眠くなるので困っています。",
    ],
    answerIndex: 3,
    mcqs: [
      {
        id: "skm-u3-15-q1",
        question: "「私[わたし]」は社長[しゃちょう]の趣味[しゅみ]について、どのように言[い]っていますか。",
        questionEn: "What does 'I' say about the president's hobbies?",
        options: [
          "月[つき]に1度[ど]、食堂[しょくどう]に集[あつ]められるのがいやです。",
          "バイオリンがへたなので大変[たいへん]です。",
          "ケーキがまずくて、あまり食[た]べられません。",
          "歌[うた]を聞[き]くと眠[ねむ]くなるので困[こま]っています。",
        ],
        answerIndex: 3,
        explanationRomaji:
          "Sahi jawab: 4. Narrator ne kaha 'sunte waqt neend aane lagti hai (〜てしまいます)'. 1) Na-pasand nahi likha; 2) Violin wali baat Kato ne kahi; 3) Cake mazedaar hai, badmaza nahi.",
        explanationEn:
          "Official Answer (p.6): 1) Doesn't say he hates gathering. 2) Kato mentioned the violin. 3) The cake is delicious. 4) Correct (Line 3: gets sleepy listening).",
      },
    ],
  }),

  createStory({
    id: "skm-u3-16",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 16",
    titleJp: "もんだい16：先週[せんしゅう]の日曜日[にちようび]の母[はは]の日[ひ]",
    titleEn: "Problem 16 (Short Essay): Mother's Day Last Sunday",
    description:
      "Track the exact timeline (Saturday vs Sunday vs after returning home) for each sibling's Mother's Day gift.",
    genres: ["Family", "Daily Life"],
    animeTheme: "ramenShop",
    image: ANIME_SCENES.ramenShop,
    strategyTip: {
      jp: "質問[しつもん]は「先週[せんしゅう]の日曜日[にちようび]について」です。土曜日[どようび]（料理）や「帰国[きこく]したあと」（バッグ）や「今度[こんど]のテスト」（まだ）と混[ま]ぜないようにしましょう。",
      en: "The question asks ONLY about 'last Sunday.' Cooking was on Saturday, the bag was given after returning to Japan, and the test is an upcoming one.",
      urRo: "Sawal sirf 'pichle Itwar' ke baare mein hai: khana Hafte (Saturday) ko banaya, bag wapsi ke baad diya, test abhi hona hai — sirf email Itwar ko bheji gayi.",
    },
    pages: [
      {
        heading: "母の日のプレゼント (p. 52)",
        sentences: [
          {
            jp: "先週[せんしゅう]の日曜日[にちようび]は母[はは]の日[ひ]でした。",
            romaji: "Senshuu no nichiyoubi wa haha no hi deshita.",
            en: "Last Sunday was Mother's Day.",
            ur: "پچھلے اتوار کو مدرز ڈے (ماؤں کا عالمی دن) تھا۔",
            sd: "گذريل آچر تي مدرز ڊي (ماءُ جو عالمي ڏينهن) هو.",
          },
          {
            jp: "私[わたし]は、日曜日[にちようび]は用事[ようじ]があったので、土曜日[どようび]に母[はは]が好[す]きな料理[りょうり]を作[つく]ってあげました。",
            romaji: "Watashi wa, nichiyoubi wa youji ga atta node, doyoubi ni haha ga suki na ryouri wo tsukutte agemashita.",
            en: "Since I had errands on Sunday, I cooked my mother's favorite dish for her on Saturday.",
            ur: "چونکہ اتوار کو مجھے کام تھا، اس لیے میں نے ہفتے کو امی کی پسندیدہ ڈش بنا کر کھلائی۔",
            sd: "ڇو ته آچر تي مون کي ڪم هو، تنهنڪري ڇنڇر تي امڙ جي پسنديده ڊش پچائي کارائي.",
          },
          {
            jp: "姉[あね]は仕事[しごと]でパリに行[い]っていたので、母[はは]にメールだけ送[おく]り、帰国[きこく]したあと、パリで買[か]ったバッグをあげました。",
            romaji: "Ane wa shigoto de Pari ni itte ita node, haha ni meeru dake okuri, kikoku shita ato, Pari de katta baggu wo agemashita.",
            en: "My older sister was in Paris for work, so she only sent an email to our mother, and after returning home gave her a bag she bought in Paris.",
            ur: "میری بڑی بہن کام سے پیرس گئی ہوئی تھی، اس لیے اس نے امی کو صرف ای میل بھیجی اور وطن واپسی کے بعد پیرس سے خریدا ہوا بیگ دیا۔",
            sd: "منهنجي وڏي ڀيڻ ڪم سان پيرس ويل هئي، تنهنڪري امڙ کي رڳو اي ميل موڪلي ۽ واپس اچي پيرس مان ورتل بيگ ڏنو.",
          },
          {
            jp: "弟[おとうと]は「何[なん]でもしてあげます」と書[か]いた紙[かみ]を5枚[まい]あげました。母[はは]が弟[おとうと]に「じゃ、今度[こんど]のテストで100点[てん]取[と]ってくれる？」というと、弟[おとうと]は「あ、それは無理[むり]！」と答[こた]えました。",
            romaji: "Otouto wa 'Nandemo shite agemasu' to kaita kami wo go-mai agemashita. Haha ga otouto ni 'Ja, kondo no tesuto de hyakuten totte kureru?' to iu to, otouto wa 'A, sore wa muri!' to kotaemashita.",
            en: "My younger brother gave her 5 slips of paper saying 'I'll do anything for you.' When Mom asked him 'Then will you get 100 points on your next test?', he answered 'Oh, that's impossible!'",
            ur: "چھوٹے بھائی نے 5 پرچیاں دیں جن پر لکھا تھا 'میں آپ کے لیے کچھ بھی کروں گا۔' جب امی نے پوچھا 'تو پھر اگلے ٹیسٹ میں 100 نمبر لاؤ گے؟' تو اس نے کہا 'ارے، وہ تو ناممکن ہے!'",
            sd: "ننڍي ڀاءُ 5 پرچيون ڏنيون جن تي لکيل هو 'مان توهان لاءِ ڪجهه به ڪندس.' جڏهن امڙ پڇيو 'ته پوءِ ايندڙ ٽيسٽ ۾ 100 مارڪون کڻندين؟' ته هن چيو 'اوه، اهو ته ناممڪن آهي!'",
          },
        ],
        vocabNotes: [
          { word: "帰国する", reading: "きこくする", meaning: "To return to one's home country" },
          { word: "無理（な）", reading: "むり", meaning: "Impossible, unreasonable" },
          { word: "用事", reading: "ようじ", meaning: "Errand / business" },
        ],
      },
    ],
    question: "先週の日曜日について書かれていることはどれですか。",
    options: [
      "母は姉にバッグをもらいました。",
      "弟は母のために100点を取ってあげました。",
      "母は姉にメールをもらいました。",
      "私は母に料理を作ってあげました。",
    ],
    answerIndex: 2,
    mcqs: [
      {
        id: "skm-u3-16-q1",
        question: "先週[せんしゅう]の日曜日[にちようび]について書[か]かれていることはどれですか。",
        questionEn: "Which statement is written about last Sunday?",
        options: [
          "母[はは]は姉[あね]にバッグをもらいました。",
          "弟[おとうと]は母[はは]のために100点[てん]を取[と]ってあげました。",
          "母[はは]は姉[あね]にメールをもらいました。",
          "私[わたし]は母[はは]に料理[りょうり]を作[つく]ってあげました。",
        ],
        answerIndex: 2,
        explanationRomaji:
          "Sahi jawab: 3. Bahan ne Mother's Day (Itwar) par sirf email bheji. Bag wapsi ke baad diya, khana Saturday ko bana, aur bhai ne 100 marks se inkar kar diya.",
        explanationEn:
          "Official Answer (p.7): 1) Bag was given after returning home, not Sunday. 2) Upcoming test hasn't happened yet. 3) Correct (Line 3). 4) Cooking was on Saturday.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-17",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 17",
    titleJp: "もんだい17：物[もの]にも住所[じゅうしょ]を決[き]める",
    titleEn: "Problem 17 (Explanatory Text): Giving Things an 'Address'",
    description:
      "Read a practical organizing essay about keeping everyday items in fixed places so you never lose them.",
    genres: ["Daily Life", "School"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "「物[もの]に住所[じゅうしょ]を決[き]める」とは、ペンや鍵[かぎ]に文字[もじ]を書[か]くことではなく、「決[き]まった場所[ばしょ]に置[お]くこと」だという比喩[ひゆ]（たとえ）を理解[りかい]します。",
      en: "Understand the metaphor: 'deciding an address for items' doesn't mean writing addresses on them—it means keeping every item in its designated place.",
      urRo: "'Cheezon ka pata tai karna' ka matlab un par likhna nahi balki har cheez ko usi ki muqarrar jagah par wapas rakhna hai.",
    },
    pages: [
      {
        heading: "物の住所 (p. 53)",
        sentences: [
          {
            jp: "あなたは使[つか]いたい物[もの]がいつもすぐに見[み]つかりますか。見[み]つからないという人[ひと]は、それぞれの物[もの]の住所[じゅうしょ]が決[き]まっていないことが多[おお]いです。",
            romaji: "Anata wa tsukaitai mono ga itsumo sugu ni mitsukarimasu ka. Mitsukaranai to iu hito wa, sorezore no mono no juusho ga kimatte inai koto ga ooi desu.",
            en: "Do you always quickly find things you want to use? Often, people who can't find them haven't decided an 'address' for each item.",
            ur: "کیا آپ کو وہ چیزیں فوراً مل جاتی ہیں جو آپ استعمال کرنا چاہتے ہیں؟ جن لوگوں کو چیزیں نہیں ملتیں، عموماً ان کی چیزوں کا کوئی مقررہ 'پتہ' طے نہیں ہوتا۔",
            sd: "ڇا توهان کي اهي شيون فوراً ملي وڃن ٿيون جيڪي استعمال ڪرڻ چاهيو؟ جن کي شيون نٿيون ملن، اڪثر سندن شين جو ڪو مقرر هنڌ طئه ناهي هوندو.",
          },
          {
            jp: "人[ひと]に住所[じゅうしょ]があるように、物[もの]にも住所[じゅうしょ]を決[き]めます。例[たと]えば、ペンは机[つくえ]のいちばん上[うえ]の引[ひ]き出[だ]し、かぎは玄関[げんかん]の横[よこ]の棚[たな]というように、全部[ぜんぶ]の物[もの]を決[き]まった場所[ばしょ]に置[お]くのです。",
            romaji: "Hito ni juusho ga aru you ni, mono ni mo juusho wo kimemasu. Tatoeba, pen wa tsukue no ichiban ue no hikidashi, kagi wa genkan no yoko no tana to iu you ni, zenbu no mono wo kimatta basho ni oku no desu.",
            en: "Just like people have addresses, decide addresses for items too. For example, pens go in the top desk drawer and keys on the shelf beside the entrance—keep every item in a fixed spot.",
            ur: "جیسے انسانوں کا پتہ ہوتا ہے ویسے ہی چیزوں کا بھی پتہ مقرر کریں۔ مثلاً قلم میز کے سب سے اوپر والے دراز میں اور چابیاں دروازے کے پاس شیلف پر — ہر چیز کو طے شدہ جگہ پر رکھیں۔",
            sd: "جيئن ماڻهن جو پتو هوندو آهي تيئن شين جو پتو به طئه ڪريو. مثال طور قلم ميز جي مٿئين دراز ۾ ۽ چاٻيون دروازي ڀرسان خانن ۾ رکو.",
          },
          {
            jp: "そして、何[なに]かを使[つか]ったら、忙[いそが]しくても必[かなら]ず初[はじ]めにあった場所[ばしょ]に置[お]きましょう。そうすれば、次[つぎ]に使[つか]いたいとき、すぐに見[み]つけることができます。",
            romaji: "Soshite, nanika wo tsukattara, isogashikute mo kanarazu hajime ni atta basho ni okimashou. Sou sureba, tsugi ni tsukaitai toki, sugu ni mitsukeru koto ga dekimasu.",
            en: "And once you use something, even if you're busy, always return it to where it originally belonged. That way, next time you want it, you can find it immediately.",
            ur: "اور جب کوئی چیز استعمال کر لیں تو مصروف ہونے کے باوجود اسے ضرور اس کی اصل جگہ پر واپس رکھیں۔ اس طرح اگلی بار آپ اسے فوراً ڈھونڈ سکیں گے۔",
            sd: "۽ جڏهن ڪا شيءِ استعمال ڪريو ته مصروفيت باوجود ان کي پنهنجي اصل جاءِ تي رکو، ته جيئن ايندڙ ڀيري فوراً ملي سگهي.",
          },
        ],
        vocabNotes: [
          { word: "それぞれ", reading: "それぞれ", meaning: "Each, respectively" },
          { word: "引き出し", reading: "ひきだし", meaning: "Drawer" },
          { word: "棚", reading: "たな", meaning: "Shelf" },
        ],
      },
    ],
    question: "使いたい物がすぐに見つかるようにするには、どうすればいいですか。",
    options: [
      "使う前に、物に住所を書きます。",
      "使ったあと、物を決まった場所に置きます。",
      "物を使ったら、引き出しに片付けます。",
      "物を使ったあと、棚に置きます。",
    ],
    answerIndex: 1,
    mcqs: [
      {
        id: "skm-u3-17-q1",
        question: "使[つか]いたい物[もの]がすぐに見[み]つかるようにするには、どうすればいいですか。",
        questionEn: "What should you do so items are easy to find immediately?",
        options: [
          "使[つか]う前[まえ]に、物[もの]に住所[じゅうしょ]を書[か]きます。",
          "使[つか]ったあと、物[もの]を決[き]まった場所[ばしょ]に置[お]きます。",
          "物[もの]を使[つか]ったら、引[ひ]き出[だ]しに片付[かたづ]けます。",
          "物[もの]を使[つか]ったあと、棚[たな]に置[お]きます。",
        ],
        answerIndex: 1,
        explanationRomaji:
          "Sahi jawab: 2. Istemal ke baad har cheez ko us ki muqarrara jagah (決まった場所) par wapas rakhna chahiye. Drawer aur shelf sirf pen aur chabi ki misalein theen.",
        explanationEn:
          "Official Answer (p.7): 1) You don't write on objects. 2) Correct (Line 5: always put things back in their designated places). 3 & 4) Drawer/shelf were only examples for pens/keys.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-18",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 18",
    titleJp: "もんだい18：ユースホステルの人気[にんき]",
    titleEn: "Problem 18 (Explanatory Text): Revival of Youth Hostels",
    description:
      "Learn about the history and renewed popularity of youth hostels among travelers of all ages in Japan.",
    genres: ["Travel", "Social"],
    animeTheme: "trainCommute",
    image: ANIME_SCENES.trainCommute,
    strategyTip: {
      jp: "「1951年[ねん]（初[はじ]めて日本[にほん]にできた）」と「1970年ごろ（500以上[いじょう]）」、および「最近[さいきん]また人気[にんき]が出[で]てきた」理由[りゆう]を正確[せいかく]に読[よ]み取[と]ります。",
      en: "Don't confuse 1951 (first opened in Japan) with 1970 (500+ locations). Note that 50s–60s travelers also use them frequently today.",
      urRo: "1951 (pehle khula) aur 1970 (500+ the) mein farq rakhein, aur dekhein ke ab 50 aur 60 ki umar ke log bhi aam taur par rukte hain.",
    },
    pages: [
      {
        heading: "ユースホステルについて (p. 54)",
        sentences: [
          {
            jp: "ユースホステルは、だれでも安[やす]く泊[と]まれるホテルです。ドイツで生[う]まれ、日本[にほん]には1951年[ねん]に初[はじ]めてできました。",
            romaji: "Yuusu hosuteru wa, dare demo yasuku tomareru hoteru desu. Doitsu de umare, Nihon ni wa 1951-nen ni hajimete dekimashita.",
            en: "A youth hostel is a hotel where anyone can stay inexpensively. Originating in Germany, the first one in Japan opened in 1951.",
            ur: "یوتھ ہوسٹل ایک ایسا ہوٹل ہے جہاں کوئی بھی کم قیمت میں ٹھہر سکتا ہے۔ یہ جرمنی میں شروع ہوا اور جاپان میں پہلی بار 1951 میں کھلا۔",
            sd: "يوٿ هاسٽل اهڙو هوٽل آهي جتي ڪو به سستو رهي سگهي ٿو. هي جرمنيءَ ۾ شروع ٿيو ۽ جاپان ۾ 1951 ۾ پهريون ڀيرو کليو.",
          },
          {
            jp: "1970年[ねん]ごろには500以上[いじょう]ありましたが、今[いま]では約[やく]220になってしまいました。しかし、最近[さいきん]また人気[にんき]が出[で]てきました。値段[ねだん]が安[やす]く、他[ほか]の客[きゃく]と話[はなし]ができるからです。",
            romaji: "1970-nen goro ni wa gohyaku ijou arimashita ga, ima de wa yaku nihyaku-nijuu ni natte shimaimashita. Shikashi, saikin mata ninki ga dete kimashita. Nedan ga yasuku, hoka no kyaku to hanashi ga dekiru kara desu.",
            en: "Around 1970 there were over 500, though today there are only about 220. However, they have recently grown popular again because they are affordable and guests can chat with other travelers.",
            ur: "1970 کے آس پاس 500 سے زیادہ تھے مگر اب کم ہو کر تقریباً 220 رہ گئے ہیں۔ تاہم حال ہی میں یہ دوبارہ مقبول ہو رہے ہیں کیونکہ قیمت کم ہے اور دوسرے مہمانوں سے بات چیت ہو جاتی ہے۔",
            sd: "1970 جي لڳ ڀڳ 500 کان وڌيڪ هئا پر هاڻي تقريباً 220 رهجي ويا آهن. پر هاڻي وري مقبول ٿي رهيا آهن ڇو ته سستا آهن ۽ ٻين مسافرن سان ڳالهه ٻولهه ٿي سگهي ٿي.",
          },
          {
            jp: "若[わか]いときに泊[と]まったことがある50代[だい]や60代[だい]の人[ひと]もよく利用[りよう]するそうです。特[とく]に人気[にんき]があるのは、昔[むかし]の学校[がっこう]を使[つか]っていたり、いろいろなイベントがあったりするユースホステルです。",
            romaji: "Wakai toki ni tomatta koto ga aru gojuu-dai ya rokujuu-dai no hito mo yoku riyou suru sou desu. Toku ni ninki ga aru no wa, mukashi no gakkou wo tsukatte itari, iroiro na ibento ga attari suru yuusu hosuteru desu.",
            en: "People in their 50s and 60s who stayed when young also frequently use them. Especially popular are hostels housed in old schools or holding various events.",
            ur: "50 اور 60 کی دہائی کے لوگ جو جوانی میں وہاں رکے تھے وہ بھی اب اکثر استعمال کرتے ہیں۔ خاص طور پر پرانے اسکولوں کی عمارتوں والے یا مختلف ایونٹس والے ہوسٹل مقبول ہیں۔",
            sd: "50 ۽ 60 جي ڏهاڪي جا ماڻهو جيڪي جوانيءَ ۾ ترسيا هئا سي به اڪثر ايندا آهن. خاص طور پراڻن اسڪولن يا پروگرامن وارا هاسٽل مشهور آهن.",
          },
        ],
        vocabNotes: [
          { word: "ユースホステル", reading: "ゆーすほすてる", meaning: "Youth hostel" },
          { word: "ドイツ", reading: "どいつ", meaning: "Germany" },
          { word: "イベント", reading: "いべんと", meaning: "Event" },
          { word: "泊まる", reading: "とまる", meaning: "To stay, spend the night" },
          { word: "人気が出る", reading: "にんきがでる", meaning: "To grow popular" },
          { word: "約〜", reading: "やく〜", meaning: "Approximately ~" },
        ],
      },
    ],
    question: "ユースホステルについて、書かれていることはどれですか。",
    options: [
      "初めて日本にできたのは1970年です。",
      "値段が安くないので今は人気がありません。",
      "若くない人たちもよく泊まっています。",
      "昔の学校は古いので、ユースホステルに使えません。",
    ],
    answerIndex: 2,
    mcqs: [
      {
        id: "skm-u3-18-q1",
        question: "ユースホステルについて、書[か]かれていることはどれですか。",
        questionEn: "What is written about youth hostels?",
        options: [
          "初[はじ]めて日本[にほん]にできたのは1970年[ねん]です。",
          "値段[ねだん]が安[やす]くないので今[いま]は人気[にんき]がありません。",
          "若[わか]くない人[ひと]たちもよく泊[と]まっています。",
          "昔[むかし]の学校[がっこう]は古[ふる]いので、ユースホステルに使[つか]えません。",
        ],
        answerIndex: 2,
        explanationRomaji:
          "Sahi jawab: 3. 50 aur 60 saal ki umar ke log (jo jawan nahi hain) bhi aksar rukte hain. (1: Japan mein 1951 mein bana; 2: sasta aur maqbool hai; 4: purane school istemal hote hain).",
        explanationEn:
          "Official Answer (p.7): 1) Built in Japan in 1951. 2) Price is low and it is popular again. 3) Correct (Lines 4–5: 50s–60s stay often). 4) Old schools ARE used.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-19",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 19",
    titleJp: "もんだい19：日本語試験[にほんごしけん]のスケジュール（ウェブサイト）",
    titleEn: "Problem 19 (Notifications): Japanese Exam Schedule & Payment",
    description:
      "Read the month-by-month flow chart for taking the Japanese exam and identify when and how payment is made.",
    genres: ["School", "Daily Life"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "「試験[しけん]のお金[かね]を払[はら]う」ところ（4月[がつ]の欄[らん]）を見[み]ます。「〜か〜（どちらか）」で、両方[りょうほう]ではないことに注意[ちゅうい]します。",
      en: "Go straight to the '4月' (April) box. Notice '〜か、〜' means EITHER the website OR a bank, NOT both.",
      urRo: "Sidha 'April' (4月) wale khane mein dekhein: Website YA Bank mein se kisi ek jagah paise dene hain (dono jagah nahi).",
    },
    pages: [
      {
        heading: "試験を受けるスケジュール (p. 55)",
        sentences: [
          {
            jp: "下[した]は「日本語試験[にほんごしけん]」についてのウェブサイトです。試験[しけん]を受[う]けるためのスケジュールが書[か]いてあります。",
            romaji: "Shita wa 'Nihongo Shiken' ni tsuite no webusaito desu. Shiken wo ukeru tame no sukejuuru ga kaite arimasu.",
            en: "Below is the website for the 'Japanese Language Exam.' The schedule for taking the exam is written there.",
            ur: "ذیل میں 'جاپانی زبان کے امتحان' کی ویب سائٹ ہے، جس پر امتحان دینے کا شیڈول لکھا ہے۔",
            sd: "هيٺ 'جاپاني ٻوليءَ جي امتحان' جي ويب سائيٽ آهي، جنهن تي امتحان ڏيڻ جو شيڊول لکيل آهي.",
          },
        ],
        structuredTable: {
          title: "★試験[しけん]を受[う]けたい人[ひと]は、下[した]のようにしてください。",
          headers: ["時期", "手続きの内容"],
          rows: [
            ["2月[がつ]", "日本語試験[にほんごしけん]のウェブサイトでいつ試験[しけん]があるか見[み]る。"],
            ["3月[がつ]", "日本語試験[にほんごしけん]のウェブサイトに登録[とうろく]するか、本屋[ほんや]で申[もう]し込[こ]み書[しょ]を買[か]う。"],
            ["4月[がつ]", "日本語試験[にほんごしけん]のウェブサイトで申[もう]し込[こ]んでお金[かね]を払[はら]うか、銀行[ぎんこう]でお金[かね]を払[はら]って申[もう]し込[こ]み書[しょ]を郵送[ゆうそう]する。"],
            ["6月[がつ]", "日本語試験[にほんごしけん]の受験票[じゅけんひょう]が家[いえ]に送[おく]られてくる。"],
            ["7月[がつ]", "試験[しけん]を受[う]ける。"],
            ["9月[がつ]", "日本語試験[にほんごしけん]ウェブサイトで、試験[しけん]に合格[ごうかく]したかどうかを見[み]る。"],
          ],
        },
        vocabNotes: [
          { word: "登録する", reading: "とうろくする", meaning: "To register" },
          { word: "郵送する", reading: "ゆうそうする", meaning: "To send by mail" },
          { word: "受験票", reading: "じゅけんひょう", meaning: "Examination admission card" },
          { word: "申し込み", reading: "もうしこみ", meaning: "Application" },
          { word: "試験を受ける", reading: "しけんをうける", meaning: "To take an examination" },
          { word: "合格する", reading: "ごうかくする", meaning: "To pass, qualify" },
        ],
      },
    ],
    question: "試験のお金はどのように払いますか。",
    options: [
      "3月にウェブサイトと本屋の両方で払います。",
      "3月にウェブサイトか本屋のどちらかで払います。",
      "4月にウェブサイトと銀行の両方で払います。",
      "4月にウェブサイトか銀行のどちらかで払います。",
    ],
    answerIndex: 3,
    mcqs: [
      {
        id: "skm-u3-19-q1",
        question: "試験[しけん]のお金[かね]はどのように払[はら]いますか。",
        questionEn: "How do you pay the exam fee?",
        options: [
          "3月[がつ]にウェブサイトと本屋[ほんや]の両方[りょうほう]で払[はら]います。",
          "3月[がつ]にウェブサイトか本屋[ほんや]のどちらかで払[はら]います。",
          "4月[がつ]にウェブサイトと銀行[ぎんこう]の両方[りょうほう]で払[はら]います。",
          "4月[がつ]にウェブサイトか銀行[ぎんこう]のどちらかで払[はら]います。",
        ],
        answerIndex: 3,
        explanationRomaji:
          "Sahi jawab: 4. April (4月) mein ya to website par pay karein YA bank mein ja kar pay karein (〜か〜 = either/or).",
        explanationEn:
          "Official Answer (p.8): Check the April step (Lines 7–8): 'either pay online via the website OR pay at a bank and mail the form.'",
      },
    ],
  }),

  createStory({
    id: "skm-u3-20",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 20",
    titleJp: "もんだい20：Cクラスの夏休[なつやす]みパーティーメール",
    titleEn: "Problem 20 (Email): C-Class End-of-Term Party Invite",
    description:
      "Read Kang Yura's email to C Class and figure out what Ali must do if he wants to attend without drinking alcohol.",
    genres: ["School", "Food", "Social"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "「何をするか（メールで出席＋お酒を飲まないこと）」と「いつまでにするか（7月18日）」の両方[りょうほう]を確認[かくにん]します。7月28日はパーティーの日[ひ]です。",
      en: "Separate the reply deadline (July 18 by email) from the event date (July 28 at the restaurant).",
      urRo: "Reply ki aakhri tareekh (18 July, email se) aur party ki tareekh (28 July) ko alag rakhein.",
    },
    pages: [
      {
        heading: "カンさんからのメール (p. 56)",
        sentences: [
          {
            jp: "アリさんは、Cクラスの学生[がくせい]です。同[おな]じクラスのカンさんからメールが来[き]ました。",
            romaji: "Ari-san wa, Shii-kurasu no gakusei desu. Onaji kurasu no Kan-san kara meeru ga kimashita.",
            en: "Ali is a student in C Class. An email came from Kang in the same class.",
            ur: "علی C کلاس کا طالب علم ہے۔ اسی کلاس کی کانگ کی طرف سے ایک ای میل آئی ہے۔",
            sd: "علي C ڪلاس جو شاگرد آهي. ساڳئي ڪلاس جي ڪانگ طرفان هڪ اي ميل آئي آهي.",
          },
          {
            jp: "Cクラスの皆[みな]さんへ　こんにちは。カン・ユラです。もうすぐ夏休[なつやす]みですね！試験[しけん]が終[お]わったら、パーティーをしたいと思[おも]います。",
            romaji: "Shii-kurasu no minasan e. Konnichiwa. Kan Yura desu. Mousugu natsuyasumi desu ne! Shiken ga owattara, paatii wo shitai to omoimasu.",
            en: "To everyone in C Class: Hello, I'm Kang Yura. Summer vacation is almost here! When exams finish, I'd like to hold a party.",
            ur: "C کلاس کے سب دوستو: سلام، میں کانگ یورا ہوں۔ جلد ہی گرمیوں کی چھٹیاں ہونے والی ہیں! امتحانات ختم ہونے پر پارٹی کرنا چاہتی ہوں۔",
            sd: "C ڪلاس جا سڀ ساٿي: سلام، مان ڪانگ يورا آهيان. جلد ئي اونهاري جون موڪلون ٿيڻ واريون آهن! امتحان ختم ٿيڻ تي پارٽي ڪرڻ چاهيان ٿي.",
          },
          {
            jp: "日にち：7月[がつ]28日[にち]（土[ど]）18:00〜20:00　場所[ばしょ]：レストラン エル (http://kurobaa-yamatominami.com)　費用[ひよう]：2,500円[えん]",
            romaji: "Hinichi: Shichigatsu nijuuhachinichi (Do) 18:00–20:00. Basho: Resutoran Eru. Hiyou: Nisen-gohyaku-en.",
            en: "Date: July 28 (Sat) 18:00–20:00. Place: Restaurant Elle. Fee: ¥2,500.",
            ur: "تاریخ: 28 جولائی (ہفتہ) شام 6 سے 8 بجے تک۔ مقام: ریسٹورنٹ ایل۔ فیس: 2,500 ین۔",
            sd: "تاريخ: 28 جولاءِ (ڇنڇر) شام 6 کان 8 تائين. جاءِ: ريسٽورنٽ ايل. فيس: 2,500 ين.",
          },
          {
            jp: "出席[しゅっせき]か欠席[けっせき]か、カンまでメールをお願[ねが]いします。また、お酒[さけ]を飲[の]まない人はそのことを一緒[いっしょ]に連絡[れんらく]してください。",
            romaji: "Shusseki ka kesseki ka, Kan made meeru wo onegai shimasu. Mata, osake wo nomanai hito wa sono koto wo issho ni renraku shite kudasai.",
            en: "Please email Kang whether you will attend or be absent. Also, if you don't drink alcohol, please let me know that as well.",
            ur: "شرکت کریں گے یا نہیں، برائے مہربانی کانگ کو ای میل کریں۔ نیز جو لوگ شراب نہیں پیتے وہ اس کی اطلاع بھی ساتھ دیں۔",
            sd: "شريڪ ٿيندا يا نه، مهرباني ڪري ڪانگ کي اي ميل ڪريو. گڏوگڏ جيڪي شراب نٿا پيئن اهي اهو به ٻڌائين.",
          },
          {
            jp: "返事[へんじ]の締[し]め切[き]りは7月[がつ]18日[にち]（水[すい]）です。では、皆[みな]さん、よろしくお願[ねが]いします！　カン・ユラ (yurak@mail.co.xx)",
            romaji: "Henji no shimekiri wa shichigatsu juuhachinichi (Sui) desu. Dewa, minasan, yoroshiku onegai shimasu! Kan Yura",
            en: "The reply deadline is Wednesday, July 18. Best regards everyone! — Kang Yura",
            ur: "جواب دینے کی آخری تاریخ بدھ 18 جولائی ہے۔ شکریہ! — کانگ یورا",
            sd: "جواب موڪلڻ جي آخري تاريخ اربع 18 جولاءِ آهي. مهرباني! — ڪانگ يورا",
          },
        ],
        vocabNotes: [
          { word: "費用", reading: "ひよう", meaning: "Cost" },
          { word: "欠席", reading: "けっせき", meaning: "Absence" },
          { word: "締め切り", reading: "しめきり", meaning: "Deadline" },
          { word: "出席", reading: "しゅっせき", meaning: "Attendance" },
          { word: "連絡する", reading: "れんらくする", meaning: "To let know, tell" },
        ],
      },
    ],
    question: "アリさんは出席したいと思いますが、お酒は飲みません。何をしなければなりませんか。",
    options: [
      "7月18日にカンさんに会って、出席とお酒を飲まないことを伝えます。",
      "7月18日までにカンさんに出席とお酒を飲まないことをメールします。",
      "7月28日に店に行って、カンさんにお酒を飲まないことを伝えます。",
      "7月28日までにカンさんに出席とお酒を飲まないことをメールします。",
    ],
    answerIndex: 1,
    mcqs: [
      {
        id: "skm-u3-20-q1",
        question: "アリさんは出席[しゅっせき]したいと思[おも]いますが、お酒[さけ]は飲[の]みません。何[なに]をしなければなりませんか。",
        questionEn: "Ali wants to attend, but doesn't drink alcohol. What must he do?",
        options: [
          "7月[がつ]18日[にち]にカンさんに会[あ]って、出席[しゅっせき]とお酒[さけ]を飲[の]まないことを伝[つた]えます。",
          "7月[がつ]18日[にち]までにカンさんに出席[しゅっせき]とお酒[さけ]を飲[の]まないことをメールします。",
          "7月[がつ]28日[にち]に店[みせ]に行[い]って、カンさんにお酒[さけ]を飲[の]まないことを伝[つた]えます。",
          "7月[がつ]28日[にち]までにカンさんに出席[しゅっせき]とお酒[さけ]を飲[の]まないことをメールします。",
        ],
        answerIndex: 1,
        explanationRomaji:
          "Sahi jawab: 2. 18 July tak (締切) Kang ko EMAIL kar ke batana hai ke wo aayega aur alcohol nahi piyega.",
        explanationEn:
          "Official Answer (p.8): 1) Must email, not meet in person. 2) Correct (Lines 9–11). 3) Must contact by email before party. 4) Deadline is July 18, not 28.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-21",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 21",
    titleJp: "もんだい21：レイ君[くん]と「白雪姫[しらゆきひめ]」の絵本[えほん]",
    titleEn: "Problem 21 (Short Essay): Little Rei and Snow White",
    description:
      "Read a humorous nursery-school anecdote from Asahi Shimbun about why Rei-kun's mother smiled happily.",
    genres: ["Family", "Daily Life"],
    animeTheme: "ramenShop",
    image: ANIME_SCENES.ramenShop,
    strategyTip: {
      jp: "筆者は「悪[わる]い女王[じょおう]のページ」とは言[い]わずに「白雪姫[しらゆきひめ]の絵本を見[み]ると『ママ』と言[い]う」とだけ伝[つた]えました。お母さんの勘違[かんちが]い（うれしい誤解）を捉[とら]えます。",
      en: "Rei pointed to the frightening Wicked Queen when saying 'Mama', but the teacher didn't specify which page—so Mom gladly assumed he meant lovely Snow White!",
      urRo: "Bachay ne darawani malika ko 'Mama' kaha tha, magar teacher ne page nahi bataya, isliye maa ko laga ke bachay ne khoobsurat Snow White ko 'Mama' samjha!",
    },
    pages: [
      {
        heading: "保育園のレイ君 (p. 57)",
        sentences: [
          {
            jp: "私[わたし]が働[はたら]いている保育園[ほいくえん]に、1歳[さい]のレイ君[くん]という男[おとこ]の子[こ]がいます。レイ君[くん]は、白雪姫[しらゆきひめ]の絵本[えほん]が大好[だいす]きです。",
            romaji: "Watashi ga hataraite iru hoikuen ni, issai no Rei-kun to iu otoko no ko ga imasu. Rei-kun wa, Shirayukihime no ehon ga daisuki desu.",
            en: "At the nursery school where I work, there is a 1-year-old boy named Rei. Rei loves the picture book 'Snow White.'",
            ur: "جس نرسری اسکول میں میں کام کرتی ہوں وہاں 1 سال کا رے نامی ایک لڑکا ہے۔ اسے 'اسنو وائٹ' کی تصویری کتاب بہت پسند ہے۔",
            sd: "جنهن نرسري اسڪول ۾ مان ڪم ڪريان ٿي اتي 1 سال جو ري نالي ڇوڪرو آهي. هن کي 'سنو وائيٽ' جو تصويري ڪتاب تمام گهڻو پسند آهي.",
          },
          {
            jp: "私[わたし]が白雪姫[しらゆきひめ]の絵本[えほん]を読[よ]んであげると、悪[わる]い女王[じょおう]が怖[こわ]い顔[かお]をしているページで、レイ君[くん]はいつも「ママ」と言[い]って指[ゆび]を指[さ]します。",
            romaji: "Watashi ga Shirayukihime no ehon wo yonde ageru to, warui joou ga kowai kao wo shite iru peeji de, Rei-kun wa itsumo 'Mama' to itte yubi wo sashimasu.",
            en: "When I read the Snow White picture book to him, on the page where the Wicked Queen makes a scary face, Rei always says 'Mama' and points at her.",
            ur: "جب میں اسے اسنو وائٹ کی کتاب پڑھ کر سناتی ہوں تو جس صفحے پر ظالم ملکہ ڈراؤنا چہرہ بناتی ہے، رے ہمیشہ اس کی طرف انگلی اٹھا کر 'ماما' کہتا ہے۔",
            sd: "جڏهن مان کيس سنو وائيٽ پڙهي ٻڌائيندي آهيان ته جنهن صفحي تي ظالم راڻي ڊيڄاريندڙ منهن ٺاهي ٿي، ري هميشه اتي آڱر کڻي 'ماما' چوندو آهي.",
          },
          {
            jp: "ある日[ひ]、レイ君[くん]のお母[かあ]さんに「レイ君[くん]は白雪姫[しらゆきひめ]の絵本[えほん]を見[み]ると、いつも『ママ』と言[い]うんですよ」と話[はな]すと、お母[かあ]さんはうれしそうに笑[わら]いました。どのページのことかは、言[い]わないことにしました。",
            romaji: "Aru hi, Rei-kun no okaasan ni 'Rei-kun wa Shirayukihime no ehon wo miru to, itsumo Mama to iun desu yo' to hanasu to, okaasan wa ureshisou ni waraimashita. Dono peeji no koto ka wa, iwanai koto ni shimashita.",
            en: "One day, when I told Rei's mother 'Whenever Rei looks at the Snow White book he says Mama,' his mother smiled happily. I decided not to mention which page it was.",
            ur: "ایک دن میں نے رے کی امی سے کہا 'رے جب بھی اسنو وائٹ کی کتاب دیکھتا ہے تو ماما کہتا ہے،' تو وہ خوشی سے مسکرانے لگیں۔ میں نے یہ نہ بتانے کا فیصلہ کیا کہ وہ کون سا صفحہ تھا۔",
            sd: "هڪ ڏينهن مون ري جي امڙ کي ٻڌايو ته 'جڏهن به سنو وائيٽ ڏسي ٿو ته ماما چوي ٿو،' ته هوءَ خوشيءَ سان کلڻ لڳي. مون اهو نه ٻڌائڻ جو فيصلو ڪيو ته ڪهڙو صفحو هو.",
          },
        ],
        vocabNotes: [
          { word: "保育園", reading: "ほいくえん", meaning: "Nursery school" },
          { word: "白雪姫", reading: "しらゆきひめ", meaning: "Snow White" },
          { word: "女王", reading: "じょおう", meaning: "Queen" },
          { word: "指を指す", reading: "ゆびをさす", meaning: "To point" },
          { word: "怖い", reading: "こわい", meaning: "Frightening" },
          { word: "ある日", reading: "あるひ", meaning: "One day" },
        ],
      },
    ],
    question: "レイ君のお母さんはどうしてうれしそうに笑いましたか。",
    options: [
      "私がレイ君に絵本を読んであげるから。",
      "レイ君は白雪姫が好きだから。",
      "レイ君が白雪姫を「ママ」と言ったと思ったから。",
      "レイ君が悪い女王を「ママ」と言ったと思ったから。",
    ],
    answerIndex: 2,
    mcqs: [
      {
        id: "skm-u3-21-q1",
        question: "レイ君[くん]のお母[かあ]さんはどうしてうれしそうに笑[わら]いましたか。",
        questionEn: "Why did Rei-kun's mother smile so happily?",
        options: [
          "私[わたし]がレイ君[くん]に絵本[えほん]を読[よ]んであげるから。",
          "レイ君[くん]は白雪姫[しらゆきひめ]が好[す]きだから。",
          "レイ君[くん]が白雪姫[しらゆきひめ]を「ママ」と言[い]ったと思[おも]ったから。",
          "レイ君[くん]が悪[わる]い女王[じょおう]を「ママ」と言[い]ったと思[おも]ったから。",
        ],
        answerIndex: 2,
        explanationRomaji:
          "Sahi jawab: 3. Maa ne samjha ke Rei ne khubsoorat Snow White ko 'Mama' kaha (kyunki teacher ne page nahi bataya).",
        explanationEn:
          "Official Answer (p.8): While Rei actually meant the Wicked Queen, his mother thought he meant pretty Snow White (Lines 3–6).",
      },
    ],
  }),

  createStory({
    id: "skm-u3-22",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 22",
    titleJp: "もんだい22：ルームメイトのリンさんからのメモ",
    titleEn: "Problem 22 (Memos): Lin's Emergency Trip Note to Wang",
    description:
      "Read Lin's urgent memo asking roommate Wang to handle three chores across this week, next Monday, and every day.",
    genres: ["School", "Daily Life"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "「今週」と「来週（月曜日）」と「毎日」の時間[じかん]を整理[せいり]します。質問は「今週、何をしなければなりませんか」です。",
      en: "Watch the timing of each task! Library book = Friday (the day after tomorrow = THIS week); composition = NEXT Monday (not this week); flowers = every day.",
      urRo: "Har kaam ka waqt check karein: Kitab parso (Jumma = is hafte) wapas karni hai, phool roz paani dene hain (is hafte bhi), lekin mazmoon AGLE Peer ko dena hai.",
    },
    pages: [
      {
        heading: "リンさんのメモ (p. 58)",
        sentences: [
          {
            jp: "オウさんが帰[かえ]ると、同[おな]じ部屋[へや]に住[す]んでいるリンさんからのメモが置[お]いてありました。",
            romaji: "Ou-san ga kaeru to, onaji heya ni sunde iru Rin-san kara no memo ga oite arimashita.",
            en: "When Wang came home, there was a memo from Lin, who lives in the same room.",
            ur: "جب وانگ گھر واپس آیا تو اسی کمرے میں رہنے والے لن کا ایک نوٹ رکھا ہوا تھا۔",
            sd: "جڏهن وانگ گهر موٽيو ته ساڳئي ڪمري ۾ رهندڙ لن جو هڪ نوٽ رکيل هو.",
          },
          {
            jp: "オウさんへ　国[くに]の友[とも]だちが遊[あそ]びに来[き]たので、急[きゅう]にきょうから旅行[りょこう]に行[い]くことになりました。来週[らいしゅう]の水曜日[すいようび]には帰[かえ]りますが、ちょっとオウさんにお願[ねが]いがあります。",
            romaji: "Ou-san e. Kuni no tomodachi ga asobi ni kita node, kyuu ni kyou kara ryokou ni iku koto ni narimashita. Raishuu no suiyoubi ni wa kaerimasu ga, chotto Ou-san ni onegai ga arimasu.",
            en: "To Wang: Because a friend from home came to visit, I suddenly ended up going on a trip starting today. I'll return next Wednesday, but I have a small favor to ask.",
            ur: "وانگ کے لیے: میرے وطن سے دوست گھومنے آیا ہے اس لیے اچانک آج سے سفر پر جانا پڑ رہا ہے۔ میں اگلے بدھ کو واپس آ جاؤں گا، لیکن آپ سے ایک گزارش ہے۔",
            sd: "وانگ ڏانهن: وطن کان دوست گهمڻ آيو آهي تنهنڪري اڄ کان اوچتو سفر تي وڃڻو پيو آهي. ايندڙ اربع تي موٽي ايندس، پر اوهان کان هڪ درخواست آهي.",
          },
          {
            jp: "あさって（金曜日[きんようび]）までに、図書館[としょかん]に本[ほん]を返[かえ]してもらえませんか。それから、来週月曜日[らいしゅうげつようび]に田中先生[たなかせんせい]に私[わたし]の書[か]いた作文[さくぶん]を出[だ]してください。2つとも私[わたし]の机[つくえ]の上[うえ]にあります。",
            romaji: "Asatte (kinyoubi) made ni, toshokan ni hon wo kaeshite moraemasen ka. Sorekara, raishuu getsuyoubi ni Tanaka-sensei ni watashi no kaita sakubun wo dashite kudasai. Futatsu tomo watashi no tsukue no ue ni arimasu.",
            en: "Could you return my book to the library by the day after tomorrow (Friday)? Also, please submit the composition I wrote to Prof. Tanaka next Monday. Both are on my desk.",
            ur: "کیا آپ پرسوں (جمعہ) تک لائبریری میں کتاب واپس کر دیں گے؟ اس کے علاوہ، اگلے پیر کو تاناکا سر کو میرا لکھا ہوا مضمون جمع کرا دیجیے گا۔ دونوں میری میز پر رکھے ہیں۔",
            sd: "ڇا توهان پرينهن (جمعو) تائين لائبريري ۾ ڪتاب واپس ڪندا؟ ان کان سواءِ، ايندڙ سومر تي تاناڪا استاد کي منهنجو لکيل مضمون ڏيئي ڇڏجو. ٻئي منهنجي ميز تي رکيل آهن.",
          },
          {
            jp: "それから、毎日花[まいにちはな]に水[みず]をやってください。すみません！　たくさんおみやげ買[か]ってきますね！　リン",
            romaji: "Sorekara, mainichi hana ni mizu wo yatte kudasai. Sumimasen! Takusan omiyage katte kimasu ne! Rin",
            en: "Also, please water the flowers every day. Sorry for the trouble! I'll buy you lots of souvenirs! — Lin",
            ur: "اور روزانہ پھولوں کو پانی دیجیے گا۔ معذرت! میں واپسی پر بہت سے تحائف خرید کر لاؤں گا! — لن",
            sd: "۽ روزانو گلن کي پاڻي ڏجو. معاف ڪجو! مان گهڻا تحفا وٺي ايندس! — لن",
          },
        ],
        vocabNotes: [
          { word: "急に", reading: "きゅうに", meaning: "Suddenly" },
          { word: "返す", reading: "かえす", meaning: "To give back, return" },
          { word: "〜てもらえませんか", reading: "〜てもらえませんか", meaning: "Would you mind ~ing for me?" },
          { word: "作文", reading: "さくぶん", meaning: "Composition / essay" },
        ],
      },
    ],
    question: "オウさんは今週、何をしなければなりませんか。",
    options: [
      "本を返して、リンさんの作文を出します。",
      "本を返して、花に水をやります。",
      "リンさんの作文を出して、花に水をやります。",
      "本を返して、リンさんの作文を出して、花に水をやります。",
    ],
    answerIndex: 1,
    mcqs: [
      {
        id: "skm-u3-22-q1",
        question: "オウさんは今週[こんしゅう]、何[なに]をしなければなりませんか。",
        questionEn: "What must Wang do THIS week?",
        options: [
          "本[ほん]を返[かえ]して、リンさんの作文[さくぶん]を出[だ]します。",
          "本[ほん]を返[かえ]して、花[はな]に水[みず]をやります。",
          "リンさんの作文[さくぶん]を出[だ]して、花[はな]に水[みず]をやります。",
          "本[ほん]を返[かえ]して、リンさんの作文[さくぶん]を出[だ]して、花[はな]に水[みず]をやります。",
        ],
        answerIndex: 1,
        explanationRomaji:
          "Sahi jawab: 2. Is hafte (今週) Jumma tak kitab wapas karni hai aur roz phoolon ko paani dena hai. Mazmoon agle hafte (来週月曜日) dena hai.",
        explanationEn:
          "Official Answer (p.8): This week = Return books by Friday + water flowers daily. Next week = Submit Lin's composition on Monday.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-23",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 23",
    titleJp: "もんだい23：九州[きゅうしゅう]のことば「すいとう」",
    titleEn: "Problem 23 (Short Essay): Kyushu Dialect 'Suitou'",
    description:
      "Read an essay reflecting on how regional words like Kyushu's 'suitou' convey deep feelings better than standard 'suki'.",
    genres: ["Traditional", "Daily Life"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "東京出身[とうきょうしゅっしん]の筆者[ひっしゃ]と九州出身[きゅうしゅうしゅっしん]の友[とも]だちを比較[ひかく]しています。「いいなあ」と思[おも]ったのは「たくさんのことばを持[も]っていると、気持[きも]ちにいちばん合[あ]うものを選[えら]べる」ことです。",
      en: "Focus on lines 3–5: 'For my friend, suitou expresses romantic feelings better than suki,' whereas the Tokyo writer envies having extra words to choose from.",
      urRo: "Lines 3–5 par dhyan dein: friend kehti hai ke 'suki' se zyada achhi tarah jazbat 'suitou' se bayan hote hain. Writer ne ye nahi kaha ke use mushkil ya na-pasand laga.",
    },
    pages: [
      {
        heading: "九州のことば「すいとう」 (p. 59)",
        sentences: [
          {
            jp: "友[とも]だちに「『すいとう』って、わかる？」と聞[き]かれました。「すいとう？　水[みず]を入[い]れる物[もの]？」と言[い]ったら、「違[ちが]う、『好[す]き』っていうこと。」と答[こた]えました。",
            romaji: "Tomodachi ni ''Suitou' tte, wakaru?' to kikaremashita. 'Suitou? Mizu wo ireru mono?' to ittara, 'Chigau, 'suki' tte iu koto.' to kotaemashita.",
            en: "A friend asked me, 'Do you know what suitou means?' When I said 'Suitou? A container for water (water bottle)?', she answered 'No, it means to like/love someone.'",
            ur: "ایک دوست نے پوچھا، 'کیا تم سوئیتو کا مطلب جانتے ہو؟' میں نے کہا 'پانی کی بوتل (水筒)؟' تو اس نے کہا 'نہیں، اس کا مطلب پیار/پسند کرنا ہوتا ہے۔'",
            sd: "هڪ دوست پڇيو، 'ڇا توهان سُئيتو معنيٰ سمجهو ٿا؟' مون چيو 'پاڻي جي بوتل؟' ته هن چيو 'نه، ان جي معنيٰ پيار/پسند ڪرڻ آهي.'",
          },
          {
            jp: "その人[ひと]は九州[きゅうしゅう]から来[き]た人[ひと]で、「すいとう」はそこのことばだそうです。彼女[かのじょ]は、好[す]きな人[ひと]に気持[きも]ちを伝[つた]えたいときは「好[す]き」より「すいとう」のほうがうまく言[い]えるそうです。",
            romaji: "Sono hito wa Kyuushuu kara kita hito de, 'suitou' wa soko no kotoba da sou desu. Kanojo wa, suki na hito ni kimochi wo tsutaetai toki wa 'suki' yori 'suitou' no hou ga umaku ieru sou desu.",
            en: "She comes from Kyushu, and 'suitou' is a word from that region. She says when she wants to express feelings to someone she likes, she can express it better with 'suitou' than 'suki.'",
            ur: "وہ کیوشو کی رہنے والی ہیں اور 'سوئیتو' وہیں کی بولی کا لفظ ہے۔ ان کے مطابق جب کسی پسندیدہ شخص کو اپنے جذبات بتانے ہوں تو 'سوکی' کے مقابلے 'سوئیتو' سے بات زیادہ اچھی طرح ادا ہوتی ہے۔",
            sd: "هوءَ ڪيوشو جي رهاڪو آهي ۽ 'سُئيتو' اتي جو لفظ آهي. سندس چوڻ موجب پيار جو اظهار ڪرڻ وقت 'سُڪي' کان وڌيڪ سُئيتو سٺي نموني احساس پهچائي ٿو.",
          },
          {
            jp: "私[わたし]は東京[とうきょう]の人[ひと]ですから、そのようなことばを持[も]っていません。たくさんのことばを持[も]っていると、気持[きも]ちにいちばん合[あ]うものを選[えら]ぶことができて、いいなあ、と思[おも]いました。",
            romaji: "Watashi wa Toukyou no hito desu kara, sono you na kotoba wo motte imasen. Takusan no kotoba wo motte iru to, kimochi ni ichiban au mono wo erabu koto ga dekite, ii naa, to omoimashita.",
            en: "Since I am from Tokyo, I don't have such words. I thought how nice it must be to have many words so you can choose the one that best fits your feelings.",
            ur: "میں ٹوکیو کا رہنے والا ہوں اس لیے میرے پاس ایسے الفاظ نہیں ہیں۔ میں نے سوچا کہ اگر بہت سے الفاظ ہوں تو انسان اپنے احساس کے عین مطابق لفظ چن سکتا ہے، یہ کتنی اچھی بات ہے!",
            sd: "مان ٽوڪيو جو آهيان تنهنڪري مون وٽ اهڙا لفظ ناهن. مون سوچيو ته گهڻا لفظ هجڻ سان ماڻهو پنهنجي احساس مطابق لفظ چونڊي سگهي ٿو، ڪيڏو نه سٺو آهي!",
          },
        ],
        vocabNotes: [
          { word: "九州", reading: "きゅうしゅう", meaning: "Kyushu region" },
          { word: "伝える", reading: "つたえる", meaning: "To relate, convey" },
          { word: "選ぶ", reading: "えらぶ", meaning: "To choose" },
        ],
      },
    ],
    question: "この文章を書いた人は九州のことばについてどう言っていますか。",
    options: [
      "他の所に住んでいる人には、意味がわからなくて難しいです。",
      "友だちは九州のことばを使ったほうが気持ちが伝えやすいようです。",
      "いろいろな場所にたくさんの知らないことばがあるのは不便です。",
      "自分も九州のことばを使えば、気持ちがじょうずに伝えられます。",
    ],
    answerIndex: 1,
    mcqs: [
      {
        id: "skm-u3-23-q1",
        question: "この文章[ぶんしょう]を書[か]いた人[ひと]は九州[きゅうしゅう]のことばについてどう言[い]っていますか。",
        questionEn: "What does the writer say about the Kyushu dialect word?",
        options: [
          "他[ほか]の所[ところ]に住[す]んでいる人[ひと]には、意味[いみ]がわからなくて難[むずか]しいです。",
          "友[とも]だちは九州[きゅうしゅう]のことばを使[つか]ったほうが気持[きも]ちが伝[つた]えやすいようです。",
          "いろいろな場所[ばしょ]にたくさんの知[し]らないことばがあるのは不便[ふべん]です。",
          "自分[じぶん]も九州[きゅうしゅう]のことばを使[つか]えば、気持[きも]ちがじょうずに伝[つた]えられます。",
        ],
        answerIndex: 1,
        explanationRomaji:
          "Sahi jawab: 2. Dost ko Kyushu ka lafz ('suitou') istemal kar ke jazbat batana zyada aasan lagta hai. Writer ne 'mushkil', 'na-munasib' ya 'khud bolunga' nahi kaha.",
        explanationEn:
          "Official Answer (p.9): 1 & 3) Never calls it difficult or inconvenient. 2) Correct (Lines 3–5). 4) Doesn't claim he himself can use it skillfully.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-24",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 24",
    titleJp: "もんだい24：田中先生[たなかせんせい]からのレポート確認[かくにん]メール",
    titleEn: "Problem 24 (Email): Prof. Tanaka Checking on Homework Report",
    description:
      "Read both the email AND the prompt premise ('Al already submitted it yesterday to the office') to pick Al's immediate next action.",
    genres: ["School", "Daily Life"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "「問い」に「アルさんはレポートをきのう事務室に出しました」と前提[ぜんてい]が書[か]いてあります！つまり「もしまだだったら」の行は無視[むし]し、「このメールを読んだら、すぐに返事をください」だけに従[したが]います。",
      en: "Read the question condition carefully: 'Al ALREADY turned in the report yesterday to the office.' Therefore 'if you haven't yet' does NOT apply—he only needs to reply to Prof. Tanaka right away!",
      urRo: "Sawal ki shart dekhein: Al report KAL hi office mein jama kara chuka hai! Isliye 'agar abhi baqi ho to le aana' laagu nahi hota; use bas foran Professor Tanaka ko jawab (email) dena hai.",
    },
    pages: [
      {
        heading: "田中先生からのメール (p. 60)",
        sentences: [
          {
            jp: "アルさんは、学校[がっこう]の田中先生[たなかせんせい]から以下[いか]のメールをもらいました。",
            romaji: "Aru-san wa, gakkou no Tanaka-sensei kara ika no meeru wo moraimashita.",
            en: "Al received the following email from Prof. Tanaka at his school.",
            ur: "ال کو اسکول کے پروفیسر تاناکا کی طرف سے درج ذیل ای میل موصول ہوئی۔",
            sd: "ال کي اسڪول جي تاناڪا استاد کان هيٺين اي ميل ملي.",
          },
          {
            jp: "アルさん　「日本語[にほんご]Ⅱ」クラスの田中[たなか]です。宿題[しゅくだい]のレポートはきのうまでに出[だ]すことになっていましたが、私[わたし]は、アルさんのレポートをまだもらっていません。",
            romaji: "Aru-san, 'Nihongo II' kurasu no Tanaka desu. Shukudai no repooto wa kinou made ni dasu koto ni natte imashita ga, watashi wa, Aru-san no repooto wo mada moratte imasen.",
            en: "Al, this is Tanaka from the 'Japanese II' class. The homework report was due by yesterday, yet I have not received your report yet.",
            ur: "ال: میں 'جاپانی II' کلاس کا استاد تاناکا ہوں۔ ہوم ورک کی رپورٹ کل تک جمع کرانی تھی، لیکن مجھے آپ کی رپورٹ ابھی تک نہیں ملی ہے۔",
            sd: "ال: مان 'جاپاني II' ڪلاس جو تاناڪا استاد آهيان. گهر جي ڪم جي رپورٽ ڪالهه تائين ڏيڻي هئي پر مون کي اوهان جي رپورٽ اڃا ناهي ملي.",
          },
          {
            jp: "私[わたし]がいないときに、事務室[じむしつ]に出[だ]しましたか。もしまだだったら、あしたまでに私[わたし]の研究室[けんきゅうしつ]に持[も]ってきてください。私[わたし]が研究室[けんきゅうしつ]にいない場合[ばあい]は、事務室[じむしつ]でもいいです。",
            romaji: "Watashi ga inai toki ni, jimushitsu ni dashimashita ka. Moshi mada dattara, ashita made ni watashi no kenkyuushitsu ni motte kite kudasai. Watashi ga kenkyuushitsu ni inai baai wa, jimushitsu demo ii desu.",
            en: "Did you hand it in to the administrative office while I was away? If you haven't yet, please bring it to my office by tomorrow. If I'm not there, the administrative office is fine.",
            ur: "کیا آپ نے میری غیر موجودگی میں آفس میں جمع کرائی تھی؟ اگر ابھی باقی ہے تو کل تک میرے دفتر میں لے آئیں۔ اگر میں نہ ملوں تو آفس میں بھی جمع کرا سکتے ہیں۔",
            sd: "ڇا اوهان منهنجي غير موجودگيءَ ۾ آفيس ۾ جمع ڪرائي هئي؟ جيڪڏهن باقي آهي ته سڀاڻي تائين منهنجي ڪمري ۾ کڻي اچو. جيڪڏهن مان نه هجان ته آفيس ۾ به ڏيئي سگهو ٿا.",
          },
          {
            jp: "このメールを読[よ]んだら、すぐに返事[へんじ]をください。　田中[たなか]",
            romaji: "Kono meeru wo yondara, sugu ni henji wo kudasai. Tanaka",
            en: "As soon as you read this email, please reply right away. — Tanaka",
            ur: "یہ ای میل پڑھتے ہی فوراً جواب دیجیے۔ — تاناکا",
            sd: "هي اي ميل پڙهندي ئي فوراً جواب ڏجو. — تاناڪا",
          },
        ],
        vocabNotes: [
          { word: "以下", reading: "いか", meaning: "The following ~, the ~ below" },
          { word: "事務室", reading: "じむしつ", meaning: "Administrative office" },
          { word: "レポート", reading: "れぽーと", meaning: "Report" },
          { word: "研究室", reading: "けんきゅうしつ", meaning: "Professor's office / Laboratory" },
        ],
      },
    ],
    question: "アルさんはレポートをきのう事務室に出しました。メールを読んだあと、すぐに何をしなければなりませんか。",
    options: [
      "先生の研究室にレポートを持って行きます。",
      "事務室にレポートを持って行きます。",
      "事務室にメールします。",
      "先生にメールします。",
    ],
    answerIndex: 3,
    mcqs: [
      {
        id: "skm-u3-24-q1",
        question: "アルさんはレポートをきのう事務室[じむしつ]に出[だ]しました。メールを読[よ]んだあと、すぐに何[なに]をしなければなりませんか。",
        questionEn: "Al submitted the report to the office yesterday. What must he do right after reading the email?",
        options: [
          "先生[せんせい]の研究室[けんきゅうしつ]にレポートを持[も]って行[い]きます。",
          "事務室[じむしつ]にレポートを持[も]って行[い]きます。",
          "事務室[じむしつ]にメールします。",
          "先生[せんせい]にメールします。",
        ],
        answerIndex: 3,
        explanationRomaji:
          "Sahi jawab: 4. Al report kal hi jama kara chuka hai, isliye dubara report le jane ki zaroorat nahi — sirf email ke aakhri jumle ke mutabiq fauran Professor Tanaka ko reply (email) karna hai.",
        explanationEn:
          "Official Answer (p.9): Because the report is already submitted, there is no need to bring it again; Line 9 instructs him to reply immediately to the teacher.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-25",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 25",
    titleJp: "もんだい25：「モナ・リザ」の不思議[ふしぎ]なほほえみ",
    titleEn: "Problem 25 (Explanatory Text): The Mystery of Mona Lisa",
    description:
      "Read about Leonardo da Vinci's Mona Lisa and distinguish speculation ('〜かもしれません' / '〜とも言われている') from confirmed facts.",
    genres: ["Traditional", "True Stories"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    strategyTip: {
      jp: "「〜かもしれません」「〜とも言[い]われています」は推測[すいそく]や諸説[しょせつ]であり、事実[じじつ]と断定[だんてい]されていません。本文[ほんぶん]の結論[けつろん]は「だれをかいたのか、わかりません」「本当のことはだれにもわかりません」です。",
      en: "Beware of '~かもしれない' (maybe) and 'とも言われている' (it is also said). Every theory about who Mona Lisa is remains unproven.",
      urRo: "'Shayad kisi ameer ki biwi ho' ya 'shayad apni tasveer ho' sirf andaze hain; sach kisi ko maloom nahi ke tasveer mein kaun hai.",
    },
    pages: [
      {
        heading: "「モナ・リザ」の謎 (p. 61)",
        sentences: [
          {
            jp: "この絵[え]は日本[にほん]では「モナ・リザ」と言[い]われています。不思議[ふしぎ]なほほえみは世界[せかい]で有名[ゆうめい]です。これはレオナルド・ダ・ヴィンチがかきました。",
            romaji: "Kono e wa Nihon de wa 'Mona Riza' to iwarete imasu. Fushigi na hohoemi wa sekai de yuumei desu. Kore wa Reonarudo Da Vinchi ga kakimashita.",
            en: "In Japan this painting is called the 'Mona Lisa.' Its mysterious smile is famous worldwide. It was painted by Leonardo da Vinci.",
            ur: "یہ تصویر جاپان میں 'مونا لیزا' کے نام سے جانی جاتی ہے۔ اس کی پراسرار مسکراہٹ دنیا بھر میں مشہور ہے۔ اسے لیونارڈو ڈا ونچی نے بنایا تھا۔",
            sd: "هيءَ تصوير جاپان ۾ 'مونا ليزا' جي نالي سان سڃاتي وڃي ٿي. ان جي پراسرار مسڪراهٽ سڄي دنيا ۾ مشهور آهي. هن کي ليونارڊو ڊا ونچي ٺاهيو هو.",
          },
          {
            jp: "でも、だれをかいたのか、わかりません。お金持[かねも]ちの奥[おく]さんかもしれません。レオナルドが好[す]きだった人[ひと]かもしれません。",
            romaji: "Demo, dare wo kaita no ka, wakarimasen. Okanemochi no okusan kamo shirenai shi. Reonarudo ga suki datta hito kamo shiremasen.",
            en: "However, it is not known who was painted. It might be the wife of a wealthy man. Or it might be someone Leonardo loved.",
            ur: "تاہم یہ معلوم نہیں کہ یہ کس کی تصویر ہے۔ شاید کسی امیر شخص کی بیوی ہوں، یا شاید کوئی ایسی شخصیت جنہیں لیونارڈو پسند کرتے تھے۔",
            sd: "پر اها خبر ناهي ته هيءَ ڪنهن جي تصوير آهي. شايد ڪنهن امير جي زال هجي، يا ڪو اهڙو شخص جنهن کي ليونارڊو پسند ڪندو هو.",
          },
          {
            jp: "レオナルドが自分[じぶん]をかいた、とも言[い]われています。絵[え]の顔[かお]とレオナルドの顔[かお]をコンピューターで重[かさ]ねると、目[め]や鼻[はな]や口[くち]が同[おな]じ場所[ばしょ]にあるのです。",
            romaji: "Reonarudo ga jibun wo kaita, to mo iwarete imasu. E no kao to Reonarudo no kao wo konpyuutaa de kasaneru to, me ya hana ya kuchi ga onaji basho ni aru no desu.",
            en: "It is also said Leonardo painted himself. When the painting's face and Leonardo's face are layered on a computer, the eyes, nose, and mouth align in the same places.",
            ur: "یہ بھی کہا جاتا ہے کہ لیونارڈو نے خود اپنی تصویر بنائی۔ کمپیوٹر پر پینٹنگ اور لیونارڈو کا چہرہ ملانے سے آنکھیں، ناک اور ہونٹ ایک ہی جگہ آتے ہیں۔",
            sd: "اهو به چيو وڃي ٿو ته ليونارڊو پاڻ پنهنجي تصوير ٺاهي. ڪمپيوٽر تي سندس چهرو مٿان رکڻ سان اکيون، نڪ ۽ چپ هڪ ئي جاءِ تي بيهن ٿا.",
          },
          {
            jp: "本当[ほんとう]のことはだれにもわかりません。レオナルドだけが知[し]っているのでしょう。",
            romaji: "Hontou no koto wa dare ni mo wakarimasen. Reonarudo dake ga shitte iru no deshou.",
            en: "Nobody knows the real truth. Probably only Leonardo knows.",
            ur: "حقیقت کسی کو معلوم نہیں۔ شاید صرف لیونارڈو ہی جانتے ہوں گے۔",
            sd: "حقيقت ڪنهن کي به خبر ناهي. شايد رڳو ليونارڊو ئي ڄاڻندو هجي.",
          },
        ],
        vocabNotes: [
          { word: "ほほえみ", reading: "ほほえみ", meaning: "Smile" },
          { word: "重ねる", reading: "かさねる", meaning: "To layer, superimpose" },
          { word: "不思議（な）", reading: "ふしぎ（な）", meaning: "Mysterious, strange" },
        ],
      },
    ],
    question: "「モナ・リザ」について、書かれていることはどれですか。",
    options: [
      "世界でいちばん有名な女の人でした。",
      "レオナルド・ダ・ヴィンチの奥さんでした。",
      "モナ・リザは、だれかわかりません。",
      "顔はレオナルド・ダ・ヴィンチの顔です。",
    ],
    answerIndex: 2,
    mcqs: [
      {
        id: "skm-u3-25-q1",
        question: "「モナ・リザ」について、書[か]かれていることはどれですか。",
        questionEn: "What is stated as fact about the 'Mona Lisa'?",
        options: [
          "世界[せかい]でいちばん有名[ゆうめい]な女[おんな]の人[ひと]でした。",
          "レオナルド・ダ・ヴィンチの奥[おく]さんでした。",
          "モナ・リザは、だれかわかりません。",
          "顔[かお]はレオナルド・ダ・ヴィンチの顔[かお]です。",
        ],
        answerIndex: 2,
        explanationRomaji:
          "Sahi jawab: 3. Passage mein likha hai 'だれをかいたのか、わかりません' aur '本当のことはだれにもわかりません' — yani asal mein kaun hai kisi ko nahi pata.",
        explanationEn:
          "Official Answer (p.9): Lines 4 & 9 explicitly state nobody knows whom the painting depicts; the other claims distort guesses or overstate the text.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-26",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 26",
    titleJp: "もんだい26：週休[しゅうきゅう]3日[みっか]はいらない？",
    titleEn: "Problem 26 (Explanatory Text): Why Many Reject a 3-Day Weekend",
    description:
      "Read why most respondents in Japan answered 'No' when asked if they wanted three days off per week.",
    genres: ["Work", "Social"],
    animeTheme: "trainCommute",
    image: ANIME_SCENES.trainCommute,
    strategyTip: {
      jp: "「『いいえ』と答えた人が多い理由」を探[さが]します。仕事[しごと]の多[おお]さが変[か]わらないから残業[ざんぎょう]や持[も]ち帰り仕事[しごと]が増[ふ]える、パートの人は給料[きゅうりょう]が下[さ]がる、という２つの理由が書[か]かれています。",
      en: "Look at lines 3–5: total workload stays the same (forcing overtime/homework), and part-timers lose wages if they have more days off.",
      urRo: "Chhuttiyan badhne par bhi kaam ki miqdar kam nahi hoti, isliye ghar par ya office mein der tak kaam karna padta hai — yahi 'Nahi' kehne ki asal wajah hai.",
    },
    pages: [
      {
        heading: "1週間に3日休みたいですか (p. 62)",
        sentences: [
          {
            jp: "日本[にほん]では、多[おお]くの会社[かいしゃ]が1週間[しゅうかん]に2日[ふつか]休[やす]む。「1週間[しゅうかん]に3日休[みっかやす]みたいですか」と聞[き]いたら、「はい」より「いいえ」と答[こた]えた人[ひと]のほうが多[おお]かったそうだ。",
            romaji: "Nihon de wa, ooku no kaisha ga isshuukan ni futsuka yasumu. 'Isshuukan ni mikka yasumitai desu ka' to kiitara, 'hai' yori 'iie' to kotaeta hito no hou ga ookatta sou da.",
            en: "In Japan, many companies take two days off per week. When asked 'Would you like 3 days off a week?', more people reportedly answered 'No' than 'Yes.'",
            ur: "جاپان میں اکثر کمپنیاں ہفتے میں دو دن چھٹی دیتی ہیں۔ جب پوچھا گیا کہ 'کیا آپ ہفتے میں تین دن چھٹی چاہتے ہیں؟' تو 'ہاں' کے مقابلے 'نہیں' کہنے والے لوگ زیادہ تھے۔",
            sd: "جاپان ۾ گهڻيون ڪمپنيون هفتي ۾ ٻه ڏينهن موڪل ڏين ٿيون. جڏهن پڇيو ويو ته 'ڇا هفتي ۾ ٽي ڏينهن موڪل چاهيو ٿا؟' ته 'ها' کان وڌيڪ 'نه' چوندڙ هئا.",
          },
          {
            jp: "休[やす]みが増[ふ]えても仕事[しごと]の多[おお]さは変[か]わらない。だから、会社[かいしゃ]に残[のこ]って仕事[しごと]をしたり、家[いえ]に仕事[しごと]を持[も]って帰[かえ]ったりしなければならなくなると考[かんが]えるのだろう。",
            romaji: "Yasumi ga fuete mo shigoto no oosa wa kawaranai. Dakara, kaisha ni nokotte shigoto wo shitari, ie ni shigoto wo motte kaettari shinakereba naranaku naru to kangaeru no darou.",
            en: "Even if holidays increase, the amount of work does not change. Thus, people likely think they will have to stay late at the office or bring work home.",
            ur: "چھٹیاں بڑھ بھی جائیں تو کام کی مقدار کم نہیں ہوتی۔ اس لیے لوگ سوچتے ہوں گے کہ انہیں آفس میں دیر تک رک کر یا گھر کام لے جا کر کرنا پڑے گا۔",
            sd: "موڪلون وڌڻ سان به ڪم جي مقدار نٿي گهٽجي، تنهنڪري ماڻهو سمجهندا هوندا ته آفيس ۾ دير تائين رهڻو يا گهر ڪم کڻي وڃڻو پوندو.",
          },
          {
            jp: "また、パートタイムで働[はたら]いている人[ひと]は、休[やす]みが多[おお]ければ、給料[きゅうりょう]が下[さ]がってしまう。日本[にほん]には、長[なが]い休[やす]みを楽[たの]しむ文化[ぶんか]が、まだないのかもしれない。",
            romaji: "Mata, paato taimu de hataraite iru hito wa, yasumi ga ookereba, kyuuryou ga sagatte shimau. Nihon ni wa, nagai yasumi wo tanoshimu bunka ga, mada nai no kamo shirenai.",
            en: "Furthermore, for part-time workers, more days off means lower pay. Japan may not yet have a culture of enjoying long holidays.",
            ur: "مزید برآں پارٹ ٹائم کام کرنے والوں کی چھٹیاں بڑھیں تو تنخواہ کم ہو جاتی ہے۔ شاید جاپان میں ابھی لمبی چھٹیوں سے لطف اٹھانے کی ثقافت نہیں ہے۔",
            sd: "ان کان سواءِ پارٽ ٽائيم ڪم ڪندڙن جون موڪلون وڌن ته پگهار گهٽجي ويندي آهي. شايد جاپان ۾ اڃا ڊگهين موڪلن جو رواج ناهي.",
          },
        ],
        vocabNotes: [
          { word: "多くの", reading: "おおくの", meaning: "Many" },
          { word: "パートタイム", reading: "ぱーとたいむ", meaning: "Part-time" },
          { word: "増える", reading: "ふえる", meaning: "To increase" },
          { word: "給料", reading: "きゅうりょう", meaning: "Salary, wage" },
        ],
      },
    ],
    question: "「いいえ」と答えた人が多い理由として合っているものはどれですか。",
    options: [
      "1週間に3日では休みが足りないから。",
      "家でも仕事をしなければならなくなると思うから。",
      "長い休みを取ることを楽しみにしているから。",
      "休みが少なくなって、みんな給料が下がるから。",
    ],
    answerIndex: 1,
    mcqs: [
      {
        id: "skm-u3-26-q1",
        question: "「いいえ」と答[こた]えた人[ひと]が多[おお]い理由[りゆう]として合[あ]っているものはどれですか。",
        questionEn: "Which correctly gives a reason why many people answered 'No'?",
        options: [
          "1週間[しゅうかん]に3日[みっか]では休[やす]みが足[た]りないから。",
          "家[いえ]でも仕事[しごと]をしなければならなくなると思[おも]うから。",
          "長[なが]い休[やす]みを取[と]ることを楽[たの]しみにしているから。",
          "休[やす]みが少[すく]なくなって、みんな給料[きゅうりょう]が下[さ]がるから。",
        ],
        answerIndex: 1,
        explanationRomaji:
          "Sahi jawab: 2. Chhuttiyan badhne par kaam kam na hone ki wajah se unhein lagta hai ke ghar par bhi kaam karna padega. (4 ghalat hai kyunki chhuttiyan ZYADA hone se part-time ki tankhwah ghat-ti hai, kam hone se nahi).",
        explanationEn:
          "Official Answer (p.10): Lines 3–4 explain workers think they will still have the same workload and have to take work home.",
      },
    ],
  }),

  createStory({
    id: "skm-u3-27",
    level: "N4",
    sourceBook: "SKM_N4",
    skmUnit: "UNIT3_SHORT",
    skmUnitLabel: "Unit 3 · 内容理解（短文）",
    skmSectionNumber: "もんだい 27",
    titleJp: "もんだい27：好[す]きなことを仕事[しごと]にしたい",
    titleEn: "Problem 27 (Short Essay): Making What You Love Your Job",
    description:
      "Read the writer's counter-argument against the common advice 'don't turn your hobby into your job.'",
    genres: ["Work", "Daily Life"],
    animeTheme: "trainCommute",
    image: ANIME_SCENES.trainCommute,
    strategyTip: {
      jp: "「でも、私は好きなことを仕事にしたい」の直後[ちょくご]にある理由文（「〜からだ」：4〜5行目）を読[よ]みます。冒頭[ぼうとう]の一般論[いっぱんろん]（1〜3行目）は筆者[ひっしゃ]の意見[いけん]と逆[ぎゃく]なので注意[ちゅうい]。",
      en: "Contrast the opening general rumor (lines 1–3) with the writer's OWN stance after 'でも' (lines 4–5): 'because I think I can work hard even if difficult problems arise.'",
      urRo: "Shuru ki aam baat ('achhi lagne wali cheez ko kaam na banao') aur 'でも' (lekin) ke baad likhne wale ki apni raaye ('mushkil aane par bhi mehnat kar sakta hoon') ko alag dekhein.",
    },
    pages: [
      {
        heading: "好きなことを仕事に (p. 63)",
        sentences: [
          {
            jp: "「好[す]きなことは仕事[しごと]にしないほうがいい」という話[はなし]を聞[き]いたことがある。好[す]きなことを仕事[しごと]にしてしまうと、「やりたいことをやりたいときにだけやる」ということができなくなる。それで、最後[さいご]はそれがきらいになってしまうというのだ。",
            romaji: "'Suki na koto wa shigoto ni shinai hou ga ii' to iu hanashi wo kiita koto ga aru. Suki na koto wo shigoto ni shite shimau to, 'yaritai koto wo yaritai toki ni dake yaru' to iu koto ga dekinaku naru. Sorede, saigo wa sore ga kirai ni natte shimau to iu no da.",
            en: "I've heard it said, 'You shouldn't make what you love your job.' If you turn what you love into work, you can no longer 'just do what you want when you want,' and eventually you come to hate it.",
            ur: "میں نے یہ بات سنی ہے کہ 'اپنی پسند کی چیز کو پیشہ نہیں بنانا چاہیے۔' اگر پسندیدہ کام کو نوکری بنا لیا جائے تو اپنی مرضی کے وقت کام کرنے کی آزادی ختم ہو جاتی ہے اور آخرکار اس سے نفرت ہو جاتی ہے۔",
            sd: "مون ٻڌو آهي ته 'پنهنجي پسند جي شيءِ کي پيشو نه بڻائڻ گهرجي.' جيڪڏهن پسند جو ڪم نوڪري بڻجي وڃي ته مرضيءَ سان ڪرڻ ممڪن ناهي رهندو ۽ نيٺ ان کان نفرت ٿي ويندي آهي.",
          },
          {
            jp: "でも、私[わたし]は好[す]きなことを仕事[しごと]にしたい。もし難[むずか]しい問題[もんだい]が起[お]きても頑張[がんば]れると思[おも]うからだ。頑張[がんば]り続[つづ]けていたら前[まえ]よりじょうずになるだろう。好[す]きなことがもっとじょうずになったら最高[さいこう]だ。",
            romaji: "Demo, watashi wa suki na koto wo shigoto ni shitai. Moshi muzukashii mondai ga okite mo ganbareru to omou kara da. Ganbaritsuzukete itara mae yori jouzu ni naru darou. Suki na koto ga motto jouzu ni nattara saikou da.",
            en: "However, I want to make what I love my job. That is because I think I can persevere even if tough problems arise. If I keep trying hard, I will surely become better than before. Getting even better at what you love would be the best.",
            ur: "لیکن میں اپنی پسند کے کام کو ہی اپنا پیشہ بنانا چاہتا ہوں۔ کیونکہ میرا خیال ہے کہ اگر کوئی مشکل مسئلہ آ بھی جائے تو میں ہمت نہیں ہاروں گا۔ مسلسل محنت سے میں پہلے سے بہتر ہو جاؤں گا، اور پسندیدہ کام میں ماہر ہو جانا سب سے بہترین بات ہوگی۔",
            sd: "پر مان پنهنجي پسند جي ڪم کي ئي نوڪري بڻائڻ چاهيان ٿو. ڇو ته منهنجو خيال آهي ته ڏکيا مسئلا اچڻ تي به مان محنت ڪري سگهندس. لڳاتار محنت سان وڌيڪ ماهر ٿي ويندس.",
          },
        ],
        vocabNotes: [
          { word: "最後", reading: "さいご", meaning: "Last, in the end" },
          { word: "頑張る", reading: "がんばる", meaning: "To do one's best" },
          { word: "最高（な）", reading: "さいこう（な）", meaning: "The best" },
        ],
      },
    ],
    question: "この文章を書いた人はどうして好きなことを仕事にしたいですか。",
    options: [
      "やりたいことをやりたいときにできるから。",
      "最後はそれがきらいになってしまうから。",
      "難しい問題は起きないと思うから。",
      "問題が起きても頑張ることができるから。",
    ],
    answerIndex: 3,
    mcqs: [
      {
        id: "skm-u3-27-q1",
        question: "この文章[ぶんしょう]を書[か]いた人はどうして好[す]きなことを仕事[しごと]にしたいですか。",
        questionEn: "Why does the author want to make what they love their job?",
        options: [
          "やりたいことをやりたいときにできるから。",
          "最後[さいご]はそれがきらいになってしまうから。",
          "難[むずか]しい問題[もんだい]は起[お]きないと思[おも]うから。",
          "問題[もんだい]が起[お]きても頑張[がんば]ることができるから。",
        ],
        answerIndex: 3,
        explanationRomaji:
          "Sahi jawab: 4. '〜からだ' wale jumle (4–5 line) ke mutabiq: agar mushkil masla aa bhi jaye to wo mehnat aur himmat se kam kar sakega.",
        explanationEn:
          "Official Answer (p.10): Lines 4–5 explicitly state '〜からだ' (because even if difficult problems arise, I believe I can keep going).",
      },
    ],
  }),
];
