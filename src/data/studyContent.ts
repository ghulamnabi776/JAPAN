import type {
  ChoukaiTrack,
  HeroSlide,
  PillarCardMeta,
  TangoSubAppMeta,
} from "../types/studio";
import { SECTION_MEDIA } from "./scenes";
export { DOKKAI_GENRES, DOKKAI_PASSAGES } from "./dokkaiStories";

function resolveAssetPath(relPath: string): string {
  const base = import.meta.env?.BASE_URL || "/";
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  return `${cleanBase}${relPath.replace(/^\/+/, "")}`;
}

export const BUNPO_SUBAPP = {
  id: "bunpou-studio" as const,
  url: resolveAssetPath("subapps/bunpou-studio.html"),
  badgeLabel: "Bunpo Studio",
};

export const BUNPO_SUBSECTIONS = [
  {
    id: "studio" as const,
    title: "GRAMMAR DIRECTORY",
    jp: "文法辞典 · N5 & N4",
    subtitle: "Complete N5–N4 rules, flashcards & audio",
    image: SECTION_MEDIA.bunpoGrammar,
  },
  {
    id: "mocktest" as const,
    title: "GRAMMAR MOCK TEST",
    jp: "模擬試験 · 4モード練習",
    subtitle: "Particles · Form Change · Order · Error Spot",
    image: SECTION_MEDIA.kyotoAutumnBridge,
  },
];

export const CHOUKAI_SUBAPP = {
  id: "choukai-workbench" as const,
  url: resolveAssetPath("assets/aistudio/Dokkai-v11_04ba3676.html"),
  badgeLabel: "Choukai Workbench",
};

export const JFT_EXAM_SUBAPP = {
  id: "jft-exam" as const,
  url: resolveAssetPath("assets/aistudio/jft-basic-offline-prep_3b6af2f4.html"),
  badgeLabel: "JFT-Basic Exam Portal",
};

export const TANGO_SUBAPPS: TangoSubAppMeta[] = [
  {
    id: "kanjikaku",
    title: "KANJIKAKU",
    jp: "漢字筆順 · かく漢字",
    subtitle: "N5–N3 stroke order, radicals & SRS",
    image: SECTION_MEDIA.kanjikakuCalligraphy,
    url: resolveAssetPath("subapps/kanjikaku.html"),
    badgeJp: "漢字筆順辞典",
    badgeLabel: "KanjiKaku N5–N3",
  },
  {
    id: "core2000",
    title: "CORE 2000",
    jp: "核心単語 · 2000語彙",
    subtitle: "2000 essential vocabulary lexicon",
    image: SECTION_MEDIA.core2000Flashcards,
    url: resolveAssetPath("subapps/core2000.html"),
    badgeJp: "核心単語",
    badgeLabel: "Core 2000 Lexicon",
  },
  {
    id: "anki",
    title: "ANKI",
    jp: "暗記カード · 間隔反復",
    subtitle: "Decks · Spaced repetition & card browser",
    image: SECTION_MEDIA.ankiFlashcards,
    url: "",
    badgeJp: "暗記スタジオ",
    badgeLabel: "AnkiDroid SRS Decks",
  },
];

export const CHOUKAI_TRACKS: ChoukaiTrack[] = [
  {
    id: "c-1",
    level: "N5",
    category: "Transport",
    title: "Track 01 · Train Station Directions",
    jpLabel: "駅での質問",
    transcriptJp:
      "すみません、京都[きょうと]行[い]きの電車[でんしゃ]は何番線[なんばんせん]ですか。三番線[さんばんせん]ですよ。十分後[じゅっぷんご]に出発[しゅっぱつ]します。",
    romaji:
      "Sumimasen, Kyouto-yuki no densha wa nanbansen desu ka. Sanbansen desu yo. Juppun-go ni shuppatsu shimasu.",
    en: "Excuse me, which platform is the train bound for Kyoto? — It's platform 3. It departs in ten minutes.",
    ur: "معاف کیجیے، کیوٹو جانے والی ٹرین کس پلیٹ فارم پر ہے؟ — پلیٹ فارم نمبر ۳ پر۔ یہ دس منٹ بعد روانہ ہوگی۔",
    sd: "معاف ڪجو، ڪيوٽو ويندڙ ٽرين ڪهڙي پليٽ فارم تي آهي؟ — پليٽ فارم ۳ تي. اها ڏھ منٽن ۾ رواني ٿيندي.",
    question: "When does the train for Kyoto depart?",
    options: [
      "From platform 1 immediately",
      "From platform 3 in 10 minutes",
      "From platform 5 in 30 minutes",
    ],
    answerIndex: 1,
  },
  {
    id: "c-2",
    level: "N5",
    category: "Food & Dining",
    title: "Track 02 · Ordering Ramen",
    jpLabel: "レストランで注文",
    transcriptJp:
      "いらっしゃいませ。ご注文[ちゅうもん]はお決[き]まりですか。はい、味噌[みそ]ラーメンを一[ひと]つと、冷[つめ]たいお水[みず]をお願[ねが]いします。",
    romaji:
      "Irasshaimase. Gochuumon wa okimari desu ka. Hai, miso raamen o hitotsu to, tsumetai omizu o onegaishimasu.",
    en: "Welcome! Have you decided on your order? — Yes, one miso ramen and a cold water please.",
    ur: "خوش آمدید! کیا آپ نے آرڈر طے کر لیا؟ — جی ہاں، ایک میسو رامن اور ٹھنڈا پانی دیجیے۔",
    sd: "ڀلي ڪري آيا! ڇا اوهان آرڊر طئي ڪري ورتو آهي؟ — ها، هڪ ميسو رامين ۽ ٿڌو پاڻي ڏيو.",
    question: "What did the customer order?",
    options: [
      "Two coffees and a cake",
      "One miso ramen and cold water",
      "Sushi and hot green tea",
    ],
    answerIndex: 1,
  },
  {
    id: "c-3",
    level: "N5",
    category: "Shopping",
    title: "Track 03 · Convenience Store Checkout",
    jpLabel: "コンビニのレジ",
    transcriptJp:
      "お弁当[べんとう]は温[あたた]めますか。はい、お願[ねが]いします。あと、レジ袋[ぶくろ]は大丈夫[だいじょうぶ]です。",
    romaji:
      "Obentou wa atatamemasu ka. Hai, onegaishimasu. Ato, rejibukuro wa daijoubu desu.",
    en: "Would you like your bento warmed up? — Yes, please. Also, I don't need a plastic shopping bag.",
    ur: "کیا آپ کا بینٹو گرم کر دوں؟ — جی ہاں، براہ کرم۔ اور شاپنگ بیگ کی ضرورت نہیں ہے۔",
    sd: "ڇا اوهان جو بينٽو گرم ڪريان؟ — ها، مهرباني ڪري. باقي شاپنگ بيگ جي ضرورت ناهي.",
    question: "What did the customer say about the shopping bag?",
    options: [
      "They want two large bags",
      "They do not need a shopping bag",
      "They forgot their wallet inside a bag",
    ],
    answerIndex: 1,
  },
  {
    id: "c-4",
    level: "N5",
    category: "Daily Life",
    title: "Track 04 · Clinic Reception",
    jpLabel: "病院の受付",
    transcriptJp:
      "今日[きょう]はどうなさいましたか。きのうの夜[よる]から熱[ねつ]があって、のども痛[いた]いです。では、こちらに名前[なまえ]を書[か]いて待[ま]ってください。",
    romaji:
      "Kyou wa dou nasaimashita ka. Kinou no yoru kara netsu ga atte, nodo mo itai desu. Dewa, kochira ni namae o kaite matte kudasai.",
    en: "What seems to be the trouble today? — I've had a fever since last night, and my throat hurts too. — Please write your name here and wait.",
    ur: "آج کیا تکلیف ہے؟ — کل رات سے بخار ہے اور گلا بھی دکھ رہا ہے۔ — تو یہاں اپنا نام لکھ کر انتظار کیجیے۔",
    sd: "اڄ ڇا تڪليف آهي؟ — ڪالهه رات کان بخار آهي ۽ ڳلو به سور ڪري ٿو. — پوءِ هتي پنهنجو نالو لکي انتظار ڪريو.",
    question: "What symptoms does the patient have?",
    options: [
      "A toothache since this morning",
      "A fever and sore throat since last night",
      "An injured leg from running",
    ],
    answerIndex: 1,
  },
  {
    id: "c-5",
    level: "N4",
    category: "Daily Life",
    title: "Track 05 · Weekend Plans",
    jpLabel: "週末の予定",
    transcriptJp:
      "今週末[こんしゅうまつ]、もし天気[てんき]が良[よ]かったら、公園[こうえん]へ桜[さくら]を見[み]に行[い]きませんか。いいですね、午前中[ごぜんちゅう]に出[で]かけましょう。",
    romaji:
      "Konshuumatsu, moshi tenki ga yokattara, kouen e sakura o mi ni ikimasen ka. Ii desu ne, gozenchuu ni dekakemashou.",
    en: "This weekend, if the weather is nice, would you like to go to the park to see the cherry blossoms? — Sounds great, let's head out in the morning.",
    ur: "اس ویک اینڈ پر اگر موسم اچھا ہوا تو کیا پارک میں چیری بلاسم دیکھنے چلیں؟ — بہت خوب، صبح نکلتے ہیں۔",
    sd: "هن هفتي جي آخر ۾ جيڪڏهن موسم سٺي رهي ته ڇا پارڪ ۾ چيري جا گل ڏسڻ هلون؟ — تمام سٺو، صبح جو نڪرنداسين.",
    question: "What time of day do they plan to go out?",
    options: ["In the morning", "Late at night", "After dinner"],
    answerIndex: 0,
  },
  {
    id: "c-6",
    level: "N4",
    category: "Work",
    title: "Track 06 · Calling in About Late Shift",
    jpLabel: "アルバイトの連絡",
    transcriptJp:
      "もしもし、店長[てんちょう]。電車[でんしゃ]が雨[あめ]で遅[おく]れていて、十分[じゅっぷん]ほど遅[おく]れそうです。わかりました、気[き]をつけて来[き]てください。",
    romaji:
      "Moshi moshi, tenchou. Densha ga ame de okurete ite, juppun hodo okuresou desu. Wakarimashita, ki o tsukete kite kudasai.",
    en: "Hello, manager. The train is delayed due to rain, so I'll probably be about ten minutes late. — Understood, please be careful coming in.",
    ur: "ہیلو مینیجر صاحب۔ بارش کی وجہ سے ٹرین لیٹ ہے، اس لیے مجھے تقریباً دس منٹ کی دیر ہو سکتی ہے۔ — ٹھیک ہے، احتیاط سے آئیں۔",
    sd: "هيلو مئنيجر صاحب. برسات سبب ٽرين دير سان آهي، تنهنڪري مان لڳ ڀڳ ڏھ منٽ دير سان پهچندس. — ٺيڪ آهي، سنڀالي اچجو.",
    question: "Why will the speaker be late for work?",
    options: [
      "They overslept at home",
      "The train is delayed because of rain",
      "They took the wrong bus",
    ],
    answerIndex: 1,
  },
  {
    id: "c-7",
    level: "N4",
    category: "Daily Life",
    title: "Track 07 · Dormitory Trash Sorting",
    jpLabel: "ゴミの出し方",
    transcriptJp:
      "ペットボトルは火曜日[かようび]の朝[あさ]に出[だ]してください。キャップとラベルを外[はず]して、中[なか]を水[みず]で洗[あら]ってから捨[す]てます。",
    romaji:
      "Petto botoru wa kayoubi no asa ni dashite kudasai. Kyappu to raberu o hazushite, naka o mizu de aratte kara sutemasu.",
    en: "Please put out plastic bottles on Tuesday morning. Remove the cap and label, and rinse the inside with water before throwing them away.",
    ur: "پلاسٹک کی بوتلیں منگل کی صبح باہر رکھیں۔ ڈھکن اور لیبل اتار کر اندر سے پانی سے دھونے کے بعد پھینکیں۔",
    sd: "پلاسٽڪ جون بوتلون اڱاري جي صبح ٻاهر رکو. ڍڪڻ ۽ ليبل لاهي اندر پاڻي سان ڌوئي پوءِ اڇلايو.",
    question: "What should you do before throwing away a plastic bottle?",
    options: [
      "Put it out on Friday evening",
      "Remove the cap and label and rinse it with water",
      "Leave the cap on and put it in paper trash",
    ],
    answerIndex: 1,
  },
  {
    id: "c-8",
    level: "N4",
    category: "Services",
    title: "Track 08 · Post Office Parcel Delivery",
    jpLabel: "郵便局で荷物を送る",
    transcriptJp:
      "この荷物[にもつ]を大阪[おおさか]まで送[おく]りたいのですが。速達[そくたつ]になさいますか。いいえ、普通[ふつう]でいいです。あさって届[とど]きますか。",
    romaji:
      "Kono nimotsu o Oosaka made okuritai no desu ga. Sokutatsu ni nasaimasu ka. Iie, futsuu de ii desu. Asatte todokimasu ka.",
    en: "I'd like to send this parcel to Osaka. — Would you like express delivery? — No, regular mail is fine. Will it arrive the day after tomorrow?",
    ur: "میں یہ پارسل اوساکا بھیجنا چاہتا ہوں۔ — کیا آپ ارجنٹ ڈلیوری کریں گے؟ — نہیں، عام ڈاک ٹھیک ہے۔ کیا یہ پرسوں پہنچ جائے گا؟",
    sd: "مان هي پارسل اوساڪا موڪلڻ چاهيان ٿو. — ڇا اوهان تيز سروس چاهيو ٿا؟ — نه، عام ڊاڪ ٺيڪ آهي. ڇا اهو پرينهن پهچي ويندو؟",
    question: "How does the customer want to send the parcel?",
    options: [
      "By express air mail",
      "By regular delivery",
      "They decided not to send it",
    ],
    answerIndex: 1,
  },
  {
    id: "c-9",
    level: "N4",
    category: "Work",
    title: "Track 09 · Factory Safety Announcement",
    jpLabel: "工場での注意",
    transcriptJp:
      "作業[さぎょう]を始[はじ]める前[まえ]に、必[かなら]ずヘルメットと手袋[てぶくろ]をつけてください。機械[きかい]が動[うご]いている間[あいだ]は手[て]を入[い]れないでください。",
    romaji:
      "Sagyou o hajimeru mae ni, kanarazu herumetto to tebukuro o tsukete kudasai. Kikai ga ugoite iru aida wa te o irenaide kudasai.",
    en: "Before starting work, always put on your helmet and gloves. Do not put your hands inside while the machine is running.",
    ur: "کام شروع کرنے سے پہلے لازماً ہیلمٹ اور دستانے پہن لیں۔ جب مشین چل رہی ہو تو ہاتھ اندر نہ ڈالیں۔",
    sd: "ڪم شروع ڪرڻ کان اڳ لازمي هيلمٽ ۽ دستانا پائيندا ڪريو. مشين هلندي مهل هٿ اندر نه وجهو.",
    question: "What must workers wear before starting work?",
    options: [
      "Only safety glasses",
      "A helmet and gloves",
      "A raincoat and boots",
    ],
    answerIndex: 1,
  },
  {
    id: "c-10",
    level: "N3",
    category: "Transport",
    title: "Track 10 · Platform Transfer Announcement",
    jpLabel: "乗り換えのアナウンス",
    transcriptJp:
      "まもなく新宿[しんじゅく]です。山手線[やまのてせん]をご利用[りよう]のお客様[きゃくさま]は、向[む]かい側[がわ]の五番線[ごばんせん]にお乗[の]り換[か]えください。お忘[わす]れ物[もの]のないようご注意[ちゅうい]ください。",
    romaji:
      "Mamonaku Shinjuku desu. Yamanote-sen o goriyou no okyakusama wa, mukaigawa no gobansen ni onorikae kudasai. Owasuremono no nai you gochuui kudasai.",
    en: "We will soon arrive at Shinjuku. Passengers transferring to the Yamanote Line, please change to Platform 5 on the opposite side. Please be careful not to leave any belongings behind.",
    ur: "جلد ہی شنجوکو اسٹیشن آنے والا ہے۔ یامانوتے لائن استعمال کرنے والے مسافر سامنے پلیٹ فارم نمبر ۵ پر ٹرین تبدیل کریں۔ براہ کرم اپنا سامان ساتھ لینا نہ بھولیں۔",
    sd: "جلد ئي شنجوڪو اسٽيشن اچڻ واري آهي. يامانوتي لائين استعمال ڪندڙ مسافر سامهون پليٽ فارم ۵ تي ٽرين مٽائين. مهرباني ڪري پنهنجو سامان نه وساريندا.",
    question: "Which platform should Yamanote Line passengers move to?",
    options: [
      "Platform 2 downstairs",
      "Platform 5 on the opposite side",
      "Platform 8 at the south exit",
    ],
    answerIndex: 1,
  },
  {
    id: "c-11",
    level: "N3",
    category: "Work",
    title: "Track 11 · Requesting Paid Leave",
    jpLabel: "有給休暇の相談",
    transcriptJp:
      "課長[かちょう]、来週[らいしゅう]の木曜日[もくようび]に家族[かぞく]の用事[ようじ]があるため、お休[やす]みをいただいてもよろしいでしょうか。はい、大丈夫[だいじょうぶ]ですよ。早[はや]めに申請書[しんせいしょ]を出[だ]しておいてね。",
    romaji:
      "Kachou, raishuu no mokuyoubi ni kazoku no youji ga aru tame, oyasumi o itadaite mo yoroshii deshou ka. Hai, daijoubu desu yo. Hayame ni shinseisho o dashite oite ne.",
    en: "Section Chief, since I have a family matter next Thursday, may I take the day off? — Yes, that's fine. Please submit the application form early.",
    ur: "مینیجر صاحب، اگلے جمعرات کو گھریلو کام کی وجہ سے کیا میں چھٹی لے سکتا ہوں؟ — جی ہاں، کوئی مسئلہ نہیں۔ درخواست فارم جلدی جمع کروا دیجیے گا۔",
    sd: "مئنيجر صاحب، ايندڙ خميس تي گهرو ڪم سبب ڇا مان موڪل وٺي سگهان ٿو؟ — ها، بلڪل ٺيڪ آهي. مهرباني ڪري درخواست فارم جلد جمع ڪرائي ڇڏجو.",
    question: "What did the manager ask the employee to do?",
    options: [
      "Work extra hours on Wednesday",
      "Submit the leave application form early",
      "Call back next month",
    ],
    answerIndex: 1,
  },
  {
    id: "c-12",
    level: "N3",
    category: "Culture",
    title: "Track 12 · Weather Forecast & Umbrella",
    jpLabel: "天気予報のニュース",
    transcriptJp:
      "午前中[ごぜんちゅう]はよく晴[は]れていますが、夕方[ゆうがた]から急[きゅう]に風[かぜ]が強[つよ]くなり、夜[よる]には雨[あめ]が降[ふ]る見込[みこ]みです。お出[で]かけの際[さい]は折[お]りたたみ傘[がさ]があると安心[あんしん]です。",
    romaji:
      "Gozenchuu wa yoku harete imasu ga, yuugata kara kyuu ni kaze ga tsuyoku nari, yoru ni wa ame ga furu mikomi desu. Odekake no sai wa oritatamigasa ga aru to anshin desu.",
    en: "It is clear and sunny during the morning, but winds will suddenly strengthen from evening and rain is expected at night. Bringing a folding umbrella when going out will give you peace of mind.",
    ur: "صبح کے وقت موسم بالکل صاف ہے، لیکن شام سے اچانک تیز ہوائیں چلیں گی اور رات میں بارش کا امکان ہے۔ باہر جاتے وقت فولڈنگ چھتری ساتھ رکھنا محفوظ رہے گا۔",
    sd: "صبح جو موسم بلڪل صاف آهي، پر شام کان اوچتو تيز هوائون هلنديون ۽ رات جو برسات پوڻ جو امڪان آهي. ٻاهر نڪرڻ وقت فولڊنگ ڇٽي ساڻ رکڻ بهتر رهندو.",
    question: "When is it expected to rain?",
    options: [
      "Early in the morning",
      "At noon",
      "At night after strong evening winds",
    ],
    answerIndex: 2,
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  { num: "01", label: "Torii Mist Sanctuary", image: SECTION_MEDIA.toriiMistLake },
  {
    num: "02",
    label: "Kyoto Lantern Courtyard",
    image: SECTION_MEDIA.kyotoCourtyard,
  },
  {
    num: "03",
    label: "Kyoto Shrine Waterfall",
    image: SECTION_MEDIA.kyotoWaterfall,
  },
  { num: "04", label: "Cedar Torii Path", image: SECTION_MEDIA.kyotoCanopy },
  {
    num: "05",
    label: "Arashiyama Bamboo Dawn",
    image: SECTION_MEDIA.arashiyamaBambooDawn,
  },
  {
    num: "06",
    label: "Autumn Maple Temple Bridge",
    image: SECTION_MEDIA.kyotoAutumnBridge,
  },
  {
    num: "07",
    label: "Kyoto Lantern Dusk",
    image: SECTION_MEDIA.kyotoLanternAlley,
  },
];

export const PILLAR_CARDS: PillarCardMeta[] = [
  {
    id: "bunpo",
    title: "BUNPO",
    jp: "文法 · ぶんぽう",
    subtitle: "N5 & N4 Grammar · Mock Test Practice",
    image: SECTION_MEDIA.bunpoGrammar,
  },
  {
    id: "tango",
    title: "TANGO",
    jp: "単語 · たんご",
    subtitle: "Essential words, kanji & audio",
    image: SECTION_MEDIA.tangoVocabulary,
  },
  {
    id: "dokkai",
    title: "DOKKAI",
    jp: "読解 · どっかい",
    subtitle: "300 N5–N3 graded stories · Personal dictionary",
    image: SECTION_MEDIA.dokkaiReading,
  },
  {
    id: "books",
    title: "BOOKS",
    jp: "書籍 · 読解本",
    subtitle: "Shin Kanzen Master N4 · 58 Chapters",
    image: SECTION_MEDIA.kyotoCanopy,
  },
  {
    id: "choukai",
    title: "CHOUKAI",
    jp: "聴解 · ちょうかい",
    subtitle: "Video & subtitle listening workbench",
    image: SECTION_MEDIA.choukaiListening,
  },
  {
    id: "jft",
    title: "JFT EXAM",
    jp: "JFT-Basic · 基礎試験",
    subtitle: "50-Q CBT Mock · Vocab · Listening · Reading",
    image: SECTION_MEDIA.jftExam,
  },
];

export const INTRO_SAKURA_MOTES = [
  { left: "10%", size: 7, dur: "16s", delay: "-2s" },
  { left: "24%", size: 6, dur: "20s", delay: "-8s" },
  { left: "41%", size: 8, dur: "18s", delay: "-4s" },
  { left: "58%", size: 6, dur: "21s", delay: "-11s" },
  { left: "74%", size: 8, dur: "17s", delay: "-6s" },
  { left: "89%", size: 7, dur: "19s", delay: "-13s" },
];

export const INTRO_PILLAR_ORBITS = [
  {
    id: "bunpo",
    num: "01",
    jp: "文法",
    en: "Bunpo",
    posDesk: "translate3d(-228px, -114px, 0)",
    posMob: "translate3d(-96px, -124px, 0)",
    delay: "80ms",
  },
  {
    id: "tango",
    num: "02",
    jp: "単語",
    en: "Tango",
    posDesk: "translate3d(228px, -114px, 0)",
    posMob: "translate3d(96px, -124px, 0)",
    delay: "140ms",
  },
  {
    id: "dokkai",
    num: "03",
    jp: "読解",
    en: "Dokkai",
    posDesk: "translate3d(-238px, 108px, 0)",
    posMob: "translate3d(-96px, 98px, 0)",
    delay: "200ms",
  },
  {
    id: "choukai",
    num: "04",
    jp: "聴解",
    en: "Choukai",
    posDesk: "translate3d(238px, 108px, 0)",
    posMob: "translate3d(96px, 98px, 0)",
    delay: "260ms",
  },
] as const;
