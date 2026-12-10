import type { DokkaiPassage } from "../types/studio";
import { N3_EXTRA_STORIES } from "./dokkaiStoriesN3";
import { N4_EXTRA_STORIES } from "./dokkaiStoriesN4";
import { N5_EXTRA_STORIES } from "./dokkaiStoriesN5";
import { createStory, DOKKAI_GENRES } from "./dokkaiStoryBuilder";
import { ANIME_SCENES } from "./scenes";
import { SKM_N4_UNIT1_UNIT2_GRAMMAR } from "./skmN4Unit1And2";
import { SKM_N4_UNIT3_MED_INFO_MOCK } from "./skmN4Unit3MedInfoMock";
import { SKM_N4_UNIT3_SHORT } from "./skmN4Unit3Short";

export { DOKKAI_GENRES };

export const DOKKAI_PASSAGES: DokkaiPassage[] = [
  // ===================== JFT A2 (N4) SIGNATURE PASSAGES · SET 1 (6) =====================
  createStory({
    id: "n5-tea-journey",
    level: "N4",
    titleJp: "アパートの ゴミの 出[だ]し方[かた]",
    titleEn: "Notice · Apartment Garbage Rules",
    description:
      "Notice & Rules — Check which days burnable trash and plastic bottles go out, plus the morning deadline.",
    genres: ["Daily Life", "Social"],
    animeTheme: "konbiniNight",
    image: ANIME_SCENES.konbiniNight,
    pages: [
      {
        heading: "Notice & Rules (1/2)",
        sentences: [
          {
            jp: "【お知[し]らせ】アパートに 住[す]む みなさんに お願[ねが]いです。",
            romaji: "[Oshirase] Apaato ni sumu minasan ni onegai desu.",
            en: "[Notice] A request to all residents living in this apartment building.",
            ur: "[اطلاع] اس اپارٹمنٹ میں رہنے والے تمام مکینوں سے گزارش ہے۔",
            sd: "[اطلاع] هن اپارٽمينٽ ۾ رهندڙ سڀني رهواسين کي گذارش آهي.",
          },
          {
            jp: "燃[も]える ゴミは 毎週[まいしゅう] 月曜日[げつようび]と 木曜日[もくようび]に 出[だ]してください。",
            romaji: "Moeru gomi wa maishuu Getsuyoubi to Mokuyoubi ni dashite kudasai.",
            en: "Please put out burnable garbage every Monday and Thursday.",
            ur: "جلنے والا کچرا ہر پیر اور جمعرات کو باہر نکالیں۔",
            sd: "ٻرندڙ ڪچرو هر سومر ۽ خميس تي ٻاهر ڪڍو.",
          },
          {
            jp: "ゴミは 朝[あさ] 午前[ごぜん]八時[はちじ]までに 決[き]まった 場所[ばしょ]へ 置[お]いてください。",
            romaji: "Gomi wa asa gozen hachiji made ni kimatta basho e oite kudasai.",
            en: "Please place garbage at the designated spot by 8:00 a.m.",
            ur: "کچرا صبح آٹھ بجے تک مقررہ جگہ پر رکھ دیں۔",
            sd: "ڪچرو صبح اٺين وڳي تائين مقرر هنڌ تي رکو.",
          },
        ],
        vocabNotes: [
          { word: "お知らせ", reading: "おしらせ", meaning: "notice / announcement" },
          { word: "燃えるゴミ", reading: "もえるごみ", meaning: "burnable garbage" },
        ],
      },
      {
        heading: "Notice & Rules (2/2)",
        sentences: [
          {
            jp: "夜[よる]や 前[まえ]の 日[ひ]に 出[だ]してはいけません。",
            romaji: "Yoru ya mae no hi ni dashite wa ikemasen.",
            en: "You must not put garbage out at night or the day before.",
            ur: "رات کو یا ایک دن پہلے کچرا باہر رکھنا منع ہے۔",
            sd: "رات جو يا اڳئين ڏينهن ڪچرو ٻاهر رکڻ منع آهي.",
          },
          {
            jp: "ペットボトルは 水[みず]で よく 洗[あら]って、水曜日[すいようび]に 出[だ]しましょう。",
            romaji: "Petto botoru wa mizu de yoku aratte, Suiyoubi ni dashimashou.",
            en: "Please rinse plastic bottles well with water and put them out on Wednesday.",
            ur: "پلاسٹک کی بوتلیں پانی سے اچھی طرح دھو کر بدھ کو نکالیں۔",
            sd: "پلاسٽڪ جون بوتلون پاڻيءَ سان چڱيءَ طرح ڌوئي اربع تي ڪڍو.",
          },
        ],
        vocabNotes: [
          { word: "決まった場所", reading: "きまったばしょ", meaning: "designated area" },
          { word: "洗う", reading: "あらう", meaning: "to wash / rinse" },
        ],
      },
    ],
    question: "燃[も]える ゴミは 何曜日[なんようび]に 出[だ]しますか。",
    options: [
      "水曜日[すいようび]と 日曜日[にちようび]",
      "月曜日[げつようび]と 木曜日[もくようび]",
      "火曜日[かようび]と 金曜日[きんようび]",
      "毎日[まいにち]",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n5-morning-shrine",
    level: "N4",
    titleJp: "明日[あした]の ミーティングの 時間[じかん]",
    titleEn: "Message · Meeting Time Change",
    description:
      "Email & Memo — A short coworker message about a morning meeting moved to 10:30 in Meeting Room 2.",
    genres: ["Work", "Social"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    pages: [
      {
        heading: "Email & Message (1/2)",
        sentences: [
          {
            jp: "佐藤[さとう]さん、お疲[つか]れさまです。山本[やまもと]です。",
            romaji: "Satou-san, otsukaresama desu. Yamamoto desu.",
            en: "Hi Sato, good work today. This is Yamamoto.",
            ur: "ساتو صاحب، آداب۔ میں یاماموتو بول رہا ہوں۔",
            sd: "ساتو صاحب، سلام. آئون ياماموتو آهيان.",
          },
          {
            jp: "明日[あした]の ミーティングの 時間[じかん]が 少[すこ]し 変[か]わりました。",
            romaji: "Ashita no miitingu no jikan ga sukoshi kawarimashita.",
            en: "The time for tomorrow's meeting has changed slightly.",
            ur: "کل کی میٹنگ کے وقت میں تھوڑی تبدیلی ہوئی ہے۔",
            sd: "سڀاڻي جي ميٽنگ جو وقت ٿورو تبديل ٿيو آهي.",
          },
          {
            jp: "午前[ごぜん] 十時[じゅうじ]から ではなく、十時[じゅうじ]半[はん]から 始[はじ]まります。",
            romaji: "Gozen juuji kara dewa naku, juuji-han kara hajimarimasu.",
            en: "Instead of 10:00 a.m., it will start from 10:30 a.m.",
            ur: "صبح دس بجے کے بجائے اب ساڑھے دس بجے شروع ہوگی۔",
            sd: "صبح ڏهين بجي بدران هاڻي ساڍي ڏهين بجي شروع ٿيندي.",
          },
        ],
        vocabNotes: [
          { word: "時間", reading: "じかん", meaning: "time" },
          { word: "変わる", reading: "かわる", meaning: "to change" },
        ],
      },
      {
        heading: "Email & Message (2/2)",
        sentences: [
          {
            jp: "場所[ばしょ]は 三階[さんがい]の 第[だい]二[に]会議室[かいぎしつ]です。",
            romaji: "Basho wa sangai no Daini Kaigishitsu desu.",
            en: "The room is Meeting Room 2 on the 3rd floor.",
            ur: "میٹنگ تیسری منزل کے کانفرنس روم 2 میں ہوگی۔",
            sd: "ميٽنگ ٽئين ماڙ جي ڪانفرنس روم ٢ ۾ ٿيندي.",
          },
          {
            jp: "ノートと ペンを 持[も]って 来[き]てください。よろしく お願[ねが]いします。",
            romaji: "Nooto to pen wo motte kite kudasai. Yoroshiku onegaishimasu.",
            en: "Please bring a notebook and a pen. Thank you.",
            ur: "براہ کرم نوٹ بک اور قلم ساتھ لے آئیں۔ شکریہ۔",
            sd: "مهرباني ڪري نوٽ بڪ ۽ قلم ساڻ کڻي اچجو.",
          },
        ],
        vocabNotes: [
          { word: "会議室", reading: "かいぎしつ", meaning: "meeting room" },
          { word: "持って来る", reading: "もってくる", meaning: "to bring along" },
        ],
      },
    ],
    question: "明日[あした]の ミーティングは 何時[なんじ]から 始[はじ]まりますか。",
    options: [
      "午前[ごぜん] 九時[くじ]",
      "午前[ごぜん] 十時[じゅうじ]",
      "午前[ごぜん] 十時[じゅうじ]半[はん]",
      "午後[ごご] 一時[いちじ]",
    ],
    answerIndex: 2,
  }),

  createStory({
    id: "n5-station-cafe",
    level: "N4",
    titleJp: "やさしい 日本語[にほんご]教室[きょうしつ]の ご案内[あんない]",
    titleEn: "Flyer · Free Community Japanese Class",
    description:
      "Flyer & Schedule — Check class days, fee, venue, and who is eligible to join this local Japanese class.",
    genres: ["School", "Social"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    pages: [
      {
        heading: "Flyer & Schedule (1/2)",
        sentences: [
          {
            jp: "【お知らせ】外国人[がいこくじん]の ための やさしい 日本語[にほんご]教室[きょうしつ]を 開[ひら]きます。",
            romaji: "[Oshirase] Gaikokujin no tame no yasashii Nihongo kyoushitsu wo hirakimasu.",
            en: "[Flyer] We are holding an easy Japanese class for foreign residents.",
            ur: "[اشتہار] غیر ملکی شہریوں کے لیے آسان جاپانی زبان کی کلاس شروع کی جا رہی ہے۔",
            sd: "[اشتهار] غير ملڪي رهواسين لاءِ آسان جاپاني ٻوليءَ جو ڪلاس شروع ڪيو پيو وڃي.",
          },
          {
            jp: "日[ひ]にちは 毎週[まいしゅう] 水曜日[すいようび]と 土曜日[どようび]です。",
            romaji: "Hinichi wa maishuu Suiyoubi to Doyoubi desu.",
            en: "Classes are held every Wednesday and Saturday.",
            ur: "کلاسز ہر بدھ اور ہفتے کو منعقد ہوتی ہیں۔",
            sd: "ڪلاس هر اربع ۽ ڇنڇر تي منعقد ٿيندا آهن.",
          },
          {
            jp: "時間[じかん]は 午後[ごご] 六時[ろくじ]から 七時[しちじ]半[はん]までです。",
            romaji: "Jikan wa gogo rokuji kara shichiji-han made desu.",
            en: "The class runs from 6:00 p.m. to 7:30 p.m.",
            ur: "وقت شام 6:00 سے 7:30 بجے تک ہے۔",
            sd: "وقت شام جو ٦:٠٠ کان ٧:٣٠ تائين آهي.",
          },
        ],
        vocabNotes: [
          { word: "教室", reading: "きょうしつ", meaning: "classroom / class" },
          { word: "毎週", reading: "まいしゅう", meaning: "every week" },
        ],
      },
      {
        heading: "Flyer & Schedule (2/2)",
        sentences: [
          {
            jp: "場所[ばしょ]は みどり公民館[こうみんかん]の 二階[にかい]です。お金[かね]は 無料[むりょう]（ゼロ円[えん]）です。",
            romaji: "Basho wa Midori Kouminkan no nikai desu. Okane wa muryou (zero-en) desu.",
            en: "The venue is the 2nd floor of Midori Community Center. It is free (0 yen).",
            ur: "جگہ میدوری کمیونٹی سینٹر کی دوسری منزل ہے اور کلاس بالکل مفت ہے۔",
            sd: "هنڌ ميدوري ڪميونٽي سينٽر جي ٻي ماڙ آهي ۽ فيس بلڪل مفت آهي.",
          },
          {
            jp: "この 市[し]に 住[す]んでいる人[ひと]や 働[はたら]いている人[ひと]は だれでも 参加[さんか]できます。",
            romaji: "Kono shi ni sunde iru hito ya hataraite iru hito wa daredemo sanka dekimasu.",
            en: "Anyone living or working in this city may participate.",
            ur: "اس شہر میں رہنے یا کام کرنے والا کوئی بھی شخص شامل ہو سکتا ہے۔",
            sd: "هن شهر ۾ رهندڙ يا ڪم ڪندڙ هر ماڻهو شرڪت ڪري سگهي ٿو.",
          },
        ],
        vocabNotes: [
          { word: "無料", reading: "むりょう", meaning: "free of charge" },
          { word: "参加する", reading: "さんかする", meaning: "to participate" },
        ],
      },
    ],
    question: "日本語[にほんご]教室[きょうしつ]は 週[しゅう]に 何回[なんかい] ありますか。",
    options: [
      "週[しゅう]に 一回[いっかい]（土曜日[どようび]だけ）",
      "週[しゅう]に 二回[にかい]（水曜日[すいようび]と 土曜日[どようび]）",
      "毎日[まいにち]",
      "月[つき]に 一回[いっかい]",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n5-thousand-gates",
    level: "N4",
    titleJp: "駅[えき]の エレベーター 工事[こうじ]のお知[し]らせ",
    titleEn: "Notice · Station Elevator Repair",
    description:
      "Notice & Rules — Station poster announcing a 3-day West Exit elevator repair and alternate route.",
    genres: ["Transport", "Daily Life"],
    animeTheme: "trainCommute",
    image: ANIME_SCENES.trainCommute,
    pages: [
      {
        heading: "Notice & Rules (1/2)",
        sentences: [
          {
            jp: "【お知[し]らせ】さくら駅[えき]を ご利用[りよう]の お客[きゃく]さまへ。",
            romaji: "[Oshirase] Sakura-eki wo goriyou no okyakusama e.",
            en: "[Notice] To passengers using Sakura Station.",
            ur: "[اطلاع] ساکورا اسٹیشن استعمال کرنے والے مسافروں کے لیے اعلان۔",
            sd: "[اطلاع] ساڪورا اسٽيشن استعمال ڪندڙ مسافرن لاءِ پڌرنامو.",
          },
          {
            jp: "十月[じゅうがつ]十日[とおか]から 十二日[じゅうににち]まで、西口[にしぐち]の エレベーターの 工事[こうじ]を します。",
            romaji: "Juugatsu tooka kara juuninichi made, Nishiguchi no erebeetaa no kouji wo shimasu.",
            en: "From October 10 to October 12, the West Exit elevator will undergo repair work.",
            ur: "10 اکتوبر سے 12 اکتوبر تک مغربی دروازے کے ایلیویٹر کی مرمت کی جائے گی۔",
            sd: "١٠ آڪٽوبر کان ١٢ آڪٽوبر تائين اولهه واري گيٽ جي لفٽ جي مرمت هلندي.",
          },
          {
            jp: "この 三日間[みっかかん]、西口[にしぐち]の エレベーターは 使[つか]うことが できません。",
            romaji: "Kono mikkakan, Nishiguchi no erebeetaa wa tsukau koto ga dekimasen.",
            en: "During these three days, the West Exit elevator cannot be used.",
            ur: "ان تین دنوں کے دوران مغربی دروازے کی لفٹ استعمال نہیں کی جا سکے گی۔",
            sd: "انهن ٽن ڏينهن دوران اولهه واري گيٽ جي لفٽ استعمال نٿي ڪري سگهجي.",
          },
        ],
        vocabNotes: [
          { word: "工事", reading: "こうじ", meaning: "repair / construction work" },
          { word: "西口", reading: "にしぐち", meaning: "west exit" },
        ],
      },
      {
        heading: "Notice & Rules (2/2)",
        sentences: [
          {
            jp: "階段[かいだん]か、東口[ひがしぐち]の エレベーターを 使[つか]ってください。",
            romaji: "Kaidan ka, Higashiguchi no erebeetaa wo tsukatte kudasai.",
            en: "Please use the stairs or the East Exit elevator instead.",
            ur: "براہ کرم سیڑھیاں یا مشرقی دروازے کی لفٹ استعمال کریں۔",
            sd: "مهرباني ڪري ڏاڪڻ يا اوڀر واري گيٽ جي لفٽ استعمال ڪريو.",
          },
          {
            jp: "なお、電車[でんしゃ]は いつもどおり 動[うご]きます。",
            romaji: "Nao, densha wa itsumodoori ugokimasu.",
            en: "Please note that trains will run normally as usual.",
            ur: "نوٹ فرمائیں کہ ٹرینیں معمول کے مطابق چلتی رہیں گی۔",
            sd: "واضح رهي ته ٽرينون معمول موجب هلنديون رهنديون.",
          },
        ],
        vocabNotes: [
          { word: "東口", reading: "ひがしぐち", meaning: "east exit" },
          { word: "いつもどおり", reading: "いつもどおり", meaning: "as usual" },
        ],
      },
    ],
    question: "西口[にしぐち]の エレベーターは いつ 使[つか]えませんか。",
    options: [
      "十月[じゅうがつ]一日[ついたち]から 五日[いつか]まで",
      "十月[じゅうがつ]十日[とおか]から 十二日[じゅうににち]まで",
      "十一月[じゅういちがつ]の一ヶ月[いっかげつ]",
      "毎日[まいにち] 夜[よる]だけ",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n5-bento-lunch",
    level: "N4",
    titleJp: "仕事[しごと]帰[かえ]りの スーパー",
    titleEn: "Everyday Life · Evening Supermarket",
    description:
      "Everyday Experience — Buying discounted evening dinner items and using an eco-bag at checkout.",
    genres: ["Daily Life", "Food"],
    animeTheme: "ramenShop",
    image: ANIME_SCENES.ramenShop,
    pages: [
      {
        heading: "Everyday Life (1/2)",
        sentences: [
          {
            jp: "先月[せんげつ]、日本[にほん]での 生活[せいかつ]を 始[はじ]めました。",
            romaji: "Sengetsu, Nihon de no seikatsu wo hajimemashita.",
            en: "Last month, I started my life in Japan.",
            ur: "پچھلے مہینے میں نے جاپان میں اپنی زندگی کا آغاز کیا۔",
            sd: "گذريل مهيني مون جاپان ۾ پنهنجي زندگيءَ جي شروعات ڪئي.",
          },
          {
            jp: "昨日[きのう]は 仕事[しごと]の 帰[かえ]りに 夕方[ゆうがた] 七時[しちじ]ごろ スーパーへ 行[い]きました。",
            romaji: "Kinou wa shigoto no kaeri ni yuugata shichiji goro suupaa e ikimashita.",
            en: "Yesterday, on the way home from work, I went to the supermarket around 7:00 p.m.",
            ur: "کل کام سے واپسی پر شام تقریباً سات بجے سپر مارکیٹ گیا۔",
            sd: "ڪالهه ڪم تان موٽندي شام لڳ ڀڳ ستين بجي سپرمارڪيٽ ويس.",
          },
          {
            jp: "お弁[べん]当[とう]や パンの 棚[たな]に 「三十[さんじゅう]パーセント引[び]き」の シールが 貼[は]ってありました。",
            romaji: 'Obentou ya pan no tana ni "Sanjuu paasento biki" no shiiru ga hatte arimashita.',
            en: 'On the bento and bread shelf, there were "30% off" stickers attached.',
            ur: "بینٹو اور ڈبل روٹی کے شیلف پر 30 فیصد ڈسکاؤنٹ کے اسٹیکر لگے ہوئے تھے۔",
            sd: "بينٽو ۽ ڊبل روٽيءَ جي شيلف تي ٣٠ سيڪڙو رعايت جا اسٽيڪر لڳل هئا.",
          },
        ],
        vocabNotes: [
          { word: "生活", reading: "せいかつ", meaning: "daily life" },
          { word: "割引", reading: "わりびき", meaning: "discount" },
        ],
      },
      {
        heading: "Everyday Life (2/2)",
        sentences: [
          {
            jp: "私[わたし]は 安[やす]くなった サラダと パンを 買[か]いました。",
            romaji: "Watashi wa yasuku natta sarada to pan wo kaimashita.",
            en: "I bought the discounted salad and bread.",
            ur: "میں نے سستا ہونے والا سلاد اور ڈبل روٹی خرید لی۔",
            sd: "مون سستو ٿيل سلاد ۽ ڊبل روٽي خريد ڪئي.",
          },
          {
            jp: "レジの 袋[ふくろ]は 五円[ごえん] かかるので、自分[じぶん]の エコバッグを 使[つか]いました。",
            romaji: "Reji no fukuro wa goen kakaru node, jibun no ekobaggu wo tsukaimashita.",
            en: "Since a checkout bag costs 5 yen, I used my own eco-bag.",
            ur: "کاؤنٹر پر تھیلی کے پانچ ین لگتے ہیں، اس لیے میں نے اپنا کپڑے کا تھیلا استعمال کیا۔",
            sd: "ڪائونٽر تي ٿيلهيءَ جا پنج ين لڳندا آهن، تنهنڪري مون پنهنجو ايڪو بيگ استعمال ڪيو.",
          },
        ],
        vocabNotes: [
          { word: "レジ", reading: "れじ", meaning: "cash register" },
          { word: "袋", reading: "ふくろ", meaning: "bag" },
        ],
      },
    ],
    question: "私[わたし]は どうして 夕方[ゆうがた] 七時[しちじ]ごろ スーパーへ 行[い]きましたか。",
    options: [
      "友達[ともだち]と 会[あ]うため",
      "仕事[しごと]の 帰[かえ]りに 晩[ばん]ごはんを 買[か]うため",
      "アルバイトを 始[はじ]めるため",
      "雨[あめ]が 降[ふ]っていたから",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n5-sunday-cycling",
    level: "N4",
    titleJp: "図書館[としょかん]カードの 作[つく]り方[かた]",
    titleEn: "Form & Guide · Library Card Rules",
    description:
      "Form & Guide — Check what ID is needed for a library card, borrowing limits, and after-hours returns.",
    genres: ["School", "Hobbies"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    pages: [
      {
        heading: "Form & Guide (1/2)",
        sentences: [
          {
            jp: "本[ほん]を 借[か]りたい 人は、一階[いっかい]の カウンターで 図書館[としょかん]カードを 作[つく]ってください。",
            romaji: "Hon wo karitai hito wa, ikkai no kauntaa de toshokan kaado wo tsukutte kudasai.",
            en: "If you wish to borrow books, please make a library card at the 1st-floor counter.",
            ur: "جو لوگ کتابیں ادھار لینا چاہتے ہیں وہ پہلی منزل کے کاؤنٹر پر لائبریری کارڈ بنوائیں۔",
            sd: "جيڪي ماڻهو ڪتاب کڻڻ چاهين ٿا، سي پهرين ماڙ جي ڪائونٽر تان لائبريري ڪارڊ ٺهرائين.",
          },
          {
            jp: "カードを 作[つく]る とき、在留[ざいりゅう]カードや 保険証[ほけんしょう]など 住所[じゅうしょ]が 分[わ]かるものが 必要[ひつよう]です。",
            romaji: "Kaado wo tsukuru toki, zairyuu kaado ya hokenshou nado juusho ga wakaru mono ga hitsuyou desu.",
            en: "When making the card, you need an ID showing your address, such as a residence card or insurance card.",
            ur: "کارڈ بنواتے وقت رہائشی کارڈ یا انشورنس کارڈ جیسی دستاویز ضروری ہے جس پر پتہ درج ہو۔",
            sd: "ڪارڊ ٺهرائڻ وقت رهواسي ڪارڊ يا انشورنس ڪارڊ جهڙو پتي وارو ثبوت ضروري آهي.",
          },
          {
            jp: "申込書[もうしこみしょ]に 名前[なまえ]と 電話番号[でんわばんごう]を 書[か]いて 出[だ]します。",
            romaji: "Moushikomisho ni namae to denwa bangou wo kaite dashimasu.",
            en: "Write your name and phone number on the application form and submit it.",
            ur: "درخواست فارم پر اپنا نام اور فون نمبر لکھ کر جمع کروائیں۔",
            sd: "درخواست فارم تي پنهنجو نالو ۽ فون نمبر لکي جمع ڪرايو.",
          },
        ],
        vocabNotes: [
          { word: "住所", reading: "じゅうしょ", meaning: "home address" },
          { word: "申込書", reading: "もうしこみしょ", meaning: "application form" },
        ],
      },
      {
        heading: "Form & Guide (2/2)",
        sentences: [
          {
            jp: "本[ほん]は 一[ひと]人[り] 十冊[じゅっさつ]まで、二週間[にしゅうかん] 借[か]りることが できます。",
            romaji: "Hon wa hitori jussatsu made, nishuukan kariru koto ga dekimasu.",
            en: "One person can borrow up to 10 books for two weeks.",
            ur: "ایک شخص دو ہفتوں کے لیے زیادہ سے زیادہ 10 کتابیں ادھار لے سکتا ہے۔",
            sd: "هڪ ماڻهو ٻن هفتن لاءِ وڌ ۾ وڌ ١٠ ڪتاب کڻي سگهي ٿو.",
          },
          {
            jp: "図書館[としょかん]が 休[やす]みの 日[ひ]に 返[かえ]したい ときは、入口[いりぐち]の 横[よこ]の 返却[へんきゃく]ポストに 入[い]れてください。",
            romaji: "Toshokan ga yasumi no hi ni kaeshitai toki wa, iriguchi no yoko no henkyaku posuto ni irete kudasai.",
            en: "If you want to return books when the library is closed, put them in the return box next to the entrance.",
            ur: "اگر چھٹی کے دن کتاب واپس کرنی ہو تو دروازے کے ساتھ بنے ریٹرن باکس میں ڈال دیں۔",
            sd: "جيڪڏهن لائبريري بند هجي ته ڪتاب داخلي دروازي واري ريٽرن باڪس ۾ وجهي ڇڏيو.",
          },
        ],
        vocabNotes: [
          { word: "借りる", reading: "かりる", meaning: "to borrow" },
          { word: "返却ポスト", reading: "へんきゃくぽすと", meaning: "book return drop box" },
        ],
      },
    ],
    question: "図書館[としょかん]の カードを 作[つく]る とき、なにが 必要[ひつよう]ですか。",
    options: [
      "パスポートの コピーだけ",
      "住所[じゅうしょ]が 分[わ]かるもの（在留[ざいりゅう]カードや 保険証[ほけんしょう]など）",
      "学校[がっこう]の ノート",
      "五百円[ごひゃくえん]の お金[かね]",
    ],
    answerIndex: 1,
  }),

  // ===================== JFT A2 (N4) SIGNATURE PASSAGES · SET 2 (6) =====================
  createStory({
    id: "n4-to-mount-fuji",
    level: "N4",
    titleJp: "シフト交替[こうたい]の お願[ねが]い",
    titleEn: "Message · Shift Swap Request",
    description:
      "Email & Message — A coworker asks to trade a Friday evening shift due to an urgent City Hall errand.",
    genres: ["Work", "Social"],
    animeTheme: "konbiniNight",
    image: ANIME_SCENES.konbiniNight,
    pages: [
      {
        heading: "Email & Message (1/2)",
        sentences: [
          {
            jp: "リーさん、急[きゅう]な お願[ねが]いで すみません。高橋[たかはし]です。",
            romaji: "Rii-san, kyuu na onegai de sumimasen. Takahashi desu.",
            en: "Hi Lee, sorry for the sudden request. This is Takahashi.",
            ur: "لی صاحب، اچانک درخواست کے لیے معذرت۔ میں تاکاہاشی ہوں۔",
            sd: "لي صاحب، اوچتي گذارش لاءِ معذرت. مان تاڪاهاشي آهيان.",
          },
          {
            jp: "今週[こんしゅう]の 金曜日[きんようび]、急[きゅう]に 市役所[しやくしょ]へ 行[い]かなければならなくなりました。",
            romaji: "Konshuu no Kinyoubi, kyuu ni shiyakusho e ikanakereba naranaku narimashita.",
            en: "This Friday, I suddenly have to go to City Hall.",
            ur: "اس جمعے کو مجھے اچانک سٹی ہال جانا ضروری ہو گیا ہے۔",
            sd: "هن جمعي تي مون کي اوچتو سٽي هال وڃڻو پئجي ويو آهي.",
          },
          {
            jp: "もし よかったら、金曜日[きんようび]の 午後[ごご] 五時[ごじ]から 九時[くじ]までの シフトを 代[か]わっていただけませんか。",
            romaji: "Moshi yokattara, Kinyoubi no gogo goji kara kuji made no shifuto wo kawatte itadakemasen ka.",
            en: "If possible, could you take over my Friday shift from 5:00 p.m. to 9:00 p.m.?",
            ur: "اگر ممکن ہو تو کیا آپ جمعہ کو شام 5 سے رات 9 بجے تک میری شفٹ سنبھال سکتے ہیں؟",
            sd: "جيڪڏهن ممڪن هجي ته ڇا اوهان جمعي جو شام ٥ کان ٩ وڳي تائين منهنجي شفٽ بدلائي سگهو ٿا؟",
          },
        ],
        vocabNotes: [
          { word: "急な", reading: "きゅうな", meaning: "sudden / urgent" },
          { word: "市役所", reading: "しやくしょ", meaning: "city hall" },
        ],
      },
      {
        heading: "Email & Message (2/2)",
        sentences: [
          {
            jp: "その 代[か]わりに、来週[らいしゅう]の リーさんの 遅番[おそばん]を 私が 担当[たんとう]します。",
            romaji: "Sono kawari ni, raishuu no Rii-san no osoban wo watashi ga tantou shimasu.",
            en: "In exchange, I will cover your late shift next week.",
            ur: "اس کے بدلے اگلے ہفتے آپ کی دیر والی شفٹ میں کر لوں گا۔",
            sd: "ان جي بدلي ۾ ايندڙ هفتي اوهان جي دير واري شفٽ مان ڪندس.",
          },
          {
            jp: "店長[てんちょう]に 連絡[れんらく]したいので、明日[あした]の 昼[ひる]の 十二時[じゅうにじ]までに 返事[へんじ]を ください。",
            romaji: "Tenchou ni renraku shitai node, ashita no hiru no juuniji made ni henji wo kudasai.",
            en: "Since I need to notify the manager, please reply by 12:00 p.m. tomorrow.",
            ur: "مجھے منیجر کو اطلاع دینی ہے، اس لیے کل دوپہر 12 بجے تک جواب دے دیجیے۔",
            sd: "مون کي مئنيجر کي اطلاع ڏيڻي آهي، تنهنڪري سڀاڻي منجهند ١٢ وڳي تائين جواب ڏجو.",
          },
        ],
        vocabNotes: [
          { word: "代わり", reading: "かわり", meaning: "in exchange / substitute" },
          { word: "返事", reading: "へんじ", meaning: "reply" },
        ],
      },
    ],
    question: "高橋[たかはし]さんは どうして シフトを 代[か]わってほしいのですか。",
    options: [
      "旅行[りょこう]に 行[い]くから",
      "急[きゅう]に 市役所[しやくしょ]へ 行[い]かなければならないから",
      "電車[でんしゃ]が 止[と]まったから",
      "かぜを ひいたから",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n4-rainy-promise",
    level: "N4",
    titleJp: "工場[こうじょう]の 安全[あんぜん]・衛生[えいせい]ルール",
    titleEn: "Notice · Workplace Safety Rules",
    description:
      "Notice & Rules — Essential safety gear, locker rules, and health reporting rules posted in a workplace.",
    genres: ["Work", "Daily Life"],
    animeTheme: "ramenShop",
    image: ANIME_SCENES.ramenShop,
    pages: [
      {
        heading: "Notice & Rules (1/2)",
        sentences: [
          {
            jp: "【作業場[さぎょうば]の ルール】安全[あんぜん]に 働[はたら]くため、次[つぎ]の ことを 守[まも]ってください。",
            romaji: "[Sagyouba no ruuru] Anzen ni hataraku tame, tsugi no koto wo mamotte kudasai.",
            en: "[Work Floor Rules] To work safely, please follow the rules below.",
            ur: "[ورک شاپ کے اصول] محفوظ طریقے سے کام کرنے کے لیے درج ذیل اصولوں پر عمل کریں۔",
            sd: "[ڪم واري هنڌ جا اصول] محفوظ طريقي سان ڪم ڪرڻ لاءِ هيٺين اصولن تي عمل ڪريو.",
          },
          {
            jp: "作業場[さぎょうば]に 入[はい]る 前[まえ]に、かならず 帽子[ぼうし]と 安全[あんぜん]ぐつを 身[み]につけて、手[て]を 洗[あら]ってください。",
            romaji: "Sagyouba ni hairu mae ni, kanarazu boushi to anzengutsu wo mi ni tsukete, te wo aratte kudasai.",
            en: "Before entering the work area, always wear your cap and safety shoes, and wash your hands.",
            ur: "کام کی جگہ پر داخل ہونے سے پہلے ٹوپی اور حفاظتی جوتے ضرور پہنیں اور ہاتھ دھوئیں۔",
            sd: "ڪم واري جاءِ ۾ داخل ٿيڻ کان اڳ ٽوپي ۽ حفاظتي جوتا ضرور پائيندا ۽ هٿ ڌوئيندا.",
          },
          {
            jp: "携帯電話[けいたいでんわ]や 腕時計[うでどけい]は 更衣室[こういしつ]の ロッカーに 置[お]いてください。",
            romaji: "Keitai denwa ya udedokei wa kouishitsu no rokkaa ni oite kudasai.",
            en: "Please leave mobile phones and wristwatches in the changing room lockers.",
            ur: "موبائل فون اور گھڑی چینجنگ روم کے لاکر میں رکھ کر آئیں۔",
            sd: "موبائل فون ۽ کلائيءَ واري گهڙي چينجنگ روم جي لاڪر ۾ رکي اچو.",
          },
        ],
        vocabNotes: [
          { word: "安全ぐつ", reading: "あんぜんぐつ", meaning: "safety shoes" },
          { word: "更衣室", reading: "こういしつ", meaning: "changing / locker room" },
        ],
      },
      {
        heading: "Notice & Rules (2/2)",
        sentences: [
          {
            jp: "機械[きかい]の 前[まえ]の 通路[つうろ]に 段[だん]ボールや 荷物[にもつ]を 置[お]いてはいけません。",
            romaji: "Kikai no mae no tsuuro ni danbooru ya nimotsu wo oite wa ikemasen.",
            en: "Do not leave cardboard boxes or luggage in the aisle in front of machines.",
            ur: "مشینوں کے سامنے راستے میں گتے کے ڈبے یا سامان رکھنا منع ہے۔",
            sd: "مشينن اڳيان رستي ۾ گتي جا دٻا يا سامان رکڻ منع آهي.",
          },
          {
            jp: "熱[ねつ]が あったり 体調[たいちょう]が 悪[わる]かったりする ときは、すぐ 班長[はんちょう]に 報告[ほうこく]しましょう。",
            romaji: "Netsu ga attari taichou ga warukattari suru toki wa, sugu hanchou ni houkoku shimashou.",
            en: "If you have a fever or feel unwell, report immediately to your team leader.",
            ur: "اگر بخار ہو یا طبیعت خراب لگے تو فوراً اپنے سپروائزر کو اطلاع دیں۔",
            sd: "جيڪڏهن بخار هجي يا طبيعت خراب هجي ته فوراً پنهنجي سپروائزر کي ٻڌايو.",
          },
        ],
        vocabNotes: [
          { word: "通路", reading: "つうろ", meaning: "aisle / passageway" },
          { word: "報告する", reading: "ほうこくする", meaning: "to report" },
        ],
      },
    ],
    question: "工場[こうじょう]に 入[はい]る 前[まえ]に かならず しなければならない ことは 何[なん]ですか。",
    options: [
      "携帯電話[けいたいでんわ]で 電話[でんわ]する",
      "帽子[ぼうし]と 安全[あんぜん]ぐつを 身[み]につけ、手[て]を 洗[あら]う",
      "コーヒーを 飲[の]む",
      "荷物[にもつ]を 通路[つうろ]に 置[お]く",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n4-midnight-vending",
    level: "N4",
    titleJp: "週末[しゅうまつ] スーパー 大売[おおう]り出[だ]し チラシ",
    titleEn: "Flyer · Weekend Supermarket Sale",
    description:
      "Flyer & Schedule — Check weekend time-sale hours, purchase limits per person, and coupon conditions.",
    genres: ["Food", "Daily Life"],
    animeTheme: "konbiniNight",
    image: ANIME_SCENES.konbiniNight,
    pages: [
      {
        heading: "Flyer & Schedule (1/2)",
        sentences: [
          {
            jp: "【大特価[だいとっか]】あおばスーパーでは 今週[こんしゅう] 土曜日[どようび]と 日曜日[にちようび]に セールを 行[おこな]います。",
            romaji: "[Daitokka] Aoba Suupaa de wa konshuu Doyoubi to Nichiyoubi ni seeru wo okonaimasu.",
            en: "[Special Sale] Aoba Supermarket will hold a weekend sale this Saturday and Sunday.",
            ur: "[خصوصی سیل] آوبا سپر مارکیٹ میں اس ہفتے اور اتوار کو بڑی سیل لگائی جا رہی ہے۔",
            sd: "[خاص سيل] آئوبا سپرمارڪيٽ ۾ هن ڇنڇر ۽ آچر تي وڏي سيل لڳي رهي آهي.",
          },
          {
            jp: "土曜日[どようび]の 午前[ごぜん] 十時[じゅうじ]から 十二時[じゅうにじ]まで、たまご 1パックが 98円[えん]です。",
            romaji: "Doyoubi no gozen juuji kara juuniji made, tamago 1-pakku ga 98-en desu.",
            en: "On Saturday from 10:00 a.m. to 12:00 p.m., one pack of eggs is 98 yen.",
            ur: "ہفتے کی صبح 10 سے 12 بجے تک انڈوں کا ایک پیکٹ صرف 98 ین میں ملے گا۔",
            sd: "ڇنڇر جي صبح ١٠ کان ١٢ وڳي تائين آنن جو هڪ پيڪٽ ٩٨ ين ۾ ملندو.",
          },
          {
            jp: "ただし、お一人様[ひとりさま] 1パックまでと させて いただきます。",
            romaji: "Tadashi, ohitorisama 1-pakku made to sasete itadakimasu.",
            en: "However, this offer is limited to one pack per customer.",
            ur: "تاہم فی کس صرف ایک پیکٹ خریدنے کی اجازت ہے۔",
            sd: "پر هڪ گراهڪ صرف هڪ پيڪٽ خريد ڪري سگهي ٿو.",
          },
        ],
        vocabNotes: [
          { word: "大売り出し", reading: "おおうりだし", meaning: "big sale" },
          { word: "お一人様", reading: "おひとりさま", meaning: "per person / customer" },
        ],
      },
      {
        heading: "Flyer & Schedule (2/2)",
        sentences: [
          {
            jp: "日曜日[にちようび]は 新鮮[しんせん]な りんごや 野菜[やさい]が 2割[わり]引[び]きに なります。",
            romaji: "Nichiyoubi wa shinsen na ringo ya yasai ga niwaribiki ni narimasu.",
            en: "On Sunday, fresh apples and vegetables will be 20% off.",
            ur: "اتوار کو تازہ سیب اور سبزیاں 20 فیصد رعایت پر دستیاب ہوں گی۔",
            sd: "آچر تي تازا صوف ۽ ڀاڄيون ٢٠ سيڪڙو رعايت تي ملنديون.",
          },
          {
            jp: "さらに、二日間[ふつかかん]とも 2,000円[えん] 以上[いじょう] お買[か]い物[もの]の 方[かた]には レジで 100円[えん]クーポンを お渡[わた]しします。",
            romaji: "Sara ni, futsukakan tomo 2,000-en ijou okaimono no kata ni wa reji de 100-en kuupon wo owatashi shimasu.",
            en: "Furthermore, on both days, shoppers spending 2,000 yen or more receive a 100-yen coupon at checkout.",
            ur: "اس کے علاوہ دونوں دن 2,000 ین یا اس سے زیادہ کی خریداری پر 100 ین کا کوپن بھی ملے گا۔",
            sd: "ان کان علاوه ٻنهي ڏينهن ٢٬٠٠٠ ين يا وڌيڪ خريداري تي ١٠٠ ين جو ڪوپن به ملندو.",
          },
        ],
        vocabNotes: [
          { word: "〜割引", reading: "わりびき", meaning: "percent / tenth off" },
          { word: "〜以上", reading: "いじょう", meaning: "...or more" },
        ],
      },
    ],
    question: "たまご 1パックが 98円[えん]に なるのは いつですか。",
    options: [
      "土曜日[どようび]と 日曜日[にちようび]の 夕方[ゆうがた]",
      "土曜日[どようび]の 午前[ごぜん] 十時[じゅうじ]から 十二時[じゅうにじ]まで",
      "日曜日[にちようび]の 一日中[いちにちじゅう]",
      "金曜日[きんようび]の 夜[よる]",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n4-autumn-sketch",
    level: "N4",
    titleJp: "日本[にほん]で はじめて 病院[びょういん]へ 行[い]った 日[ひ]",
    titleEn: "Everyday Life · Visiting a Japanese Clinic",
    description:
      "Everyday Experience — Checking in with a health insurance card and picking up prescribed medicine nearby.",
    genres: ["True Stories", "Daily Life"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    pages: [
      {
        heading: "Everyday Life (1/2)",
        sentences: [
          {
            jp: "先週[せんしゅう]の 火曜日[かようび]、のどが 痛[いた]くて 熱[ねつ]も あったので、近所[きんじょ]の 病院[びょういん]へ 行[い]きました。",
            romaji: "Senshuu no Kayoubi, nodo ga itakute netsu mo atta node, kinjo no byouin e ikimashita.",
            en: "Last Tuesday, because my throat hurt and I had a fever, I went to a neighborhood clinic.",
            ur: "پچھلے منگل کو گلا خراب اور بخار ہونے کی وجہ سے میں محلے کے کلینک گیا۔",
            sd: "گذريل اڱاري تي ڳلي ۾ سور ۽ بخار سبب مان پاڙي جي ڪلينڪ ويس.",
          },
          {
            jp: "日本[にほん]の 病院[びょういん]は はじめてだったので 少[すこ]し 緊張[きんちょう]しましたが、受付[うけつけ]の 人[ひと]が 親切[しんせつ]でした。",
            romaji: "Nihon no byouin wa hajimete datta node sukoshi kinchou shimashita ga, uketsuke no hito ga shinsetsu deshita.",
            en: "Since it was my first visit to a Japanese clinic, I felt nervous, but the receptionist was kind.",
            ur: "جاپان میں کلینک کا میرا پہلا تجربہ تھا اس لیے تھوڑی گھبراہٹ تھی، مگر استقبالیہ کا عملہ بہت مہربان تھا۔",
            sd: "جاپان ۾ ڪلينڪ جو منهنجو پهريون ڀيرو هو تنهنڪري گهٻراهٽ هئي، پر رسيپشن وارو عملو مهربان هو.",
          },
          {
            jp: "最初[さいしょ]に 健康保険証[けんこうほけんしょう]と 在留[ざいりゅう]カードを 見[み]せて、問診票[もんしんひょう]に 症状[しょうじょう]を 書[か]きました。",
            romaji: "Saisho ni kenkou hokenshou to zairyuu kaado wo misete, monshinhyou ni shoujou wo kakimashita.",
            en: "First I showed my health insurance card and residence card, and wrote my symptoms on the intake form.",
            ur: "پہلے میں نے ہیلتھ انشورنس کارڈ اور رہائشی کارڈ دکھایا اور فارم پر علامات لکھیں۔",
            sd: "پهرين هيلٿ انشورنس ڪارڊ ۽ رهواسي ڪارڊ ڏيکاريو ۽ فارم تي علامتون لکيون.",
          },
        ],
        vocabNotes: [
          { word: "健康保険証", reading: "けんこうほけんしょう", meaning: "health insurance card" },
          { word: "症状", reading: "しょうじょう", meaning: "symptoms" },
        ],
      },
      {
        heading: "Everyday Life (2/2)",
        sentences: [
          {
            jp: "先生[せんせい]に 診察[しんさつ]してもらった あと、病院[びょういん]の 隣[となり]の 薬局[やっきょく]へ 行[い]きました。",
            romaji: "Sensei ni shinsatsu shite moratta ato, byouin no tonari no yakkyoku e ikimashita.",
            en: "After being examined by the doctor, I went to the pharmacy next to the clinic.",
            ur: "ڈاکٹر کے معائنے کے بعد میں کلینک کے ساتھ والی فارمیسی میں گیا۔",
            sd: "ڊاڪٽر جي چڪاس کان پوءِ مان ڪلينڪ سان لڳ فارميسيءَ ۾ ويس.",
          },
          {
            jp: "薬剤師[やくざいし]さんから「三日間[みっかかん]、毎食[まいしょく] 後[ご]に 飲[の]んでください」と 説明[せつめい]を 受[う]けて 安心[あんしん]しました。",
            romaji: 'Yakuzaishi-san kara "Mikkakan, maishoku go ni nonde kudasai" to setsumei wo ukete anshin shimashita.',
            en: 'I felt relieved when the pharmacist clearly explained, "Take this after every meal for three days."',
            ur: "فارماسسٹ نے واضح سمجھایا کہ تین دن تک ہر کھانے کے بعد دوا لینی ہے، جس سے مجھے اطمینان ہوا۔",
            sd: "فارماسسٽ سمجهايو ته ٽي ڏينهن هر مانيءَ کان پوءِ دوا پيئجو، جنهن سان مون کي اطمينان ٿيو.",
          },
        ],
        vocabNotes: [
          { word: "薬局", reading: "やっきょく", meaning: "pharmacy" },
          { word: "毎食後", reading: "まいしょくご", meaning: "after every meal" },
        ],
      },
    ],
    question: "私[わたし]が 病院[びょういん]へ 行[い]った とき、受付[うけつけ]で なにを 出[だ]しましたか。",
    options: [
      "電車の 定期券[ていきけん]",
      "健康保険証[けんこうほけんしょう]と 在留[ざいりゅう]カード",
      "お店の ポイントカード",
      "銀行[ぎんこう]の 通帳[つうちょう]",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n4-shinkansen-window",
    level: "N4",
    titleJp: "有給[ゆうきゅう]休暇[きゅうか]・お休[やす]みの お願[ねが]いメール",
    titleEn: "Email · Leave Request to Manager",
    description:
      "Email & Message — Requesting a day off to meet family at the airport while confirming task handover.",
    genres: ["Work", "Social"],
    animeTheme: "trainCommute",
    image: ANIME_SCENES.trainCommute,
    pages: [
      {
        heading: "Email & Message (1/2)",
        sentences: [
          {
            jp: "田中[たなか]店長[てんちょう]、お疲[つか]れさまです。アルバイトの アハマドです。",
            romaji: "Tanaka Tenchou, otsukaresama desu. Arubaito no Ahamado desu.",
            en: "Manager Tanaka, good work today. This is Ahmad from part-time staff.",
            ur: "مینیجر تاناکا، سلام۔ میں پارٹ ٹائم اسٹاف احمد بات کر رہا ہوں۔",
            sd: "مئنيجر تاناڪا، سلام. مان پارٽ ٽائيم اسٽاف احمد آهيان.",
          },
          {
            jp: "来週[らいしゅう]の 木曜日[もくようび]、10月[じゅうがつ]24日[にじゅうよっか]に お休[やす]みを いただいても よろしいでしょうか。",
            romaji: "Raishuu no Mokuyoubi, Juugatsu nijuuyokka ni oyasumi wo itadaite mo yoroshii deshou ka.",
            en: "May I take a day off next Thursday, October 24?",
            ur: "کیا میں اگلے جمعرات، 24 اکتوبر کو چھٹی لے سکتا ہوں؟",
            sd: "ڇا مان ايندڙ خميس، ٢٤ آڪٽوبر تي موڪل وٺي سگهان ٿو؟",
          },
          {
            jp: "国[くに]から 家族[かぞく]が 来[く]るため、空港[くうこう]へ 迎[むか]えに 行[い]く 予定[よてい]です。",
            romaji: "Kuni kara kazoku ga kuru tame, kuukou e mukae ni iku yotei desu.",
            en: "My family is coming from my home country, so I plan to meet them at the airport.",
            ur: "میرے وطن سے گھر والے آ رہے ہیں، اس لیے مجھے ایئرپورٹ لینے جانا ہے۔",
            sd: "منهنجا گهر وارا وطن کان اچي رهيا آهن، تنهنڪري ايئرپورٽ وٺڻ وڃڻو آهي.",
          },
        ],
        vocabNotes: [
          { word: "店長", reading: "てんちょう", meaning: "store manager" },
          { word: "空港", reading: "くうこう", meaning: "airport" },
        ],
      },
      {
        heading: "Email & Message (2/2)",
        sentences: [
          {
            jp: "その 日[ひ]の 品出[しなだ]し作業[さぎょう]については、同僚[どうりょう]の 田中[たなか]さんに 引[ひ]き継[つ]ぎを お願[ねが]いしてあります。",
            romaji: "Sono hi no shinadashi sagyou ni tsuite wa, douryou no Tanaka-san ni hikitsugi wo onegai shite arimasu.",
            en: "Regarding that day's shelf stocking work, I have already asked my coworker Tanaka to cover the handover.",
            ur: "اس دن کے اسٹاک لگانے کے کام کی ذمہ داری میں نے پہلے ہی ساتھی تاناکا کو سمجھا دی ہے۔",
            sd: "ان ڏينهن جو سامان رکڻ وارو ڪم مون اڳ ئي ساٿي تاناڪا کي حوالي ڪري ڇڏيو آهي.",
          },
          {
            jp: "もし 急[きゅう]な 連絡[れんらく]が あれば、私[わたし]の 携帯電話[けいたいでんわ]に お知[し]らせください。",
            romaji: "Moshi kyuu na renraku ga areba, watashi no keitai denwa ni oshirase kudasai.",
            en: "If there is any urgent message, please contact me on my mobile phone.",
            ur: "اگر کوئی ضروری بات ہو تو براہ کرم میرے موبائل فون پر رابطہ کریں۔",
            sd: "جيڪڏهن ڪا ضروري ڳالهه هجي ته مهرباني ڪري منهنجي موبائيل فون تي رابطو ڪجو.",
          },
        ],
        vocabNotes: [
          { word: "引き継ぎ", reading: "ひきつぎ", meaning: "handover of duties" },
          { word: "連絡", reading: "れんらく", meaning: "contact / notification" },
        ],
      },
    ],
    question: "アハマドさんは なぜ 木曜日[もくようび]に 休[やす]みを とりたいですか。",
    options: [
      "家族[かぞく]が 日本[にほん]へ 来[く]るため、空港[くうこう]へ 迎[むか]えに 行[い]くから",
      "引[ひ]っ越[こ]しの 荷造[にづく]りを するから",
      "試験[しけん]を 受[う]けるから",
      "熱[ねつ]が あるから",
    ],
    answerIndex: 0,
  }),

  createStory({
    id: "n4-lost-umbrella",
    level: "N4",
    titleJp: "引[ひ]っ越[こ]し後[ご]の 住所[じゅうしょ]登録[とうろく]の ご案内[あんない]",
    titleEn: "Form & Guide · Address Registration",
    description:
      "Form & Guide — Deadlines, required documents, and weekday hours for registering a new address at City Hall.",
    genres: ["Daily Life", "Social"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    pages: [
      {
        heading: "Form & Guide (1/2)",
        sentences: [
          {
            jp: "【市役所[しやくしょ]より】新[あたら]しい 家[いえ]へ 引[ひ]っ越[こ]した 方[かた]は、14日[じゅうよっか] 以内[いない]に 住所[じゅうしょ]変更[へんこう]の 届[とど]け出[で]を してください。",
            romaji: "[Shiyakusho yori] Atarashii ie e hikkoshita kata wa, juuyokka inai ni juusho henkou no todokede wo shite kudasai.",
            en: "[From City Hall] Residents who moved to a new home must submit an address change within 14 days.",
            ur: "[سٹی ہال کی جانب سے] نئے گھر منتقل ہونے والے افراد 14 دن کے اندر پتے کی تبدیلی درج کروائیں۔",
            sd: "[سٽي هال پاران] نئين گهر لڏپلاڻ ڪندڙ رهواسي ١٤ ڏينهن اندر پتي جي تبديلي درج ڪرائين.",
          },
          {
            jp: "窓口[まどぐち]へ 来[く]る ときは、かならず 在留[ざいりゅう]カードと 前[まえ]の 市の 転出[てんしゅつ]証明書[しょうめいしょ]を 持[も]って 来[き]てください。",
            romaji: "Madoguchi e kuru toki wa, kanarazu zairyuu kaado to mae no shi no tenshutsu shoumeisho wo motte kite kudasai.",
            en: "When visiting the counter, be sure to bring your residence card and the moving-out certificate from your previous city.",
            ur: "کاؤنٹر پر آتے وقت اپنا رہائشی کارڈ اور پچھلے شہر کا منتقلی سرٹیفکیٹ لانا لازمی ہے۔",
            sd: "ڪائونٽر تي اچڻ وقت پنهنجو رهواسي ڪارڊ ۽ اڳئين شهر جو منتقلي سرٽيفڪيٽ ضرور آڻيو.",
          },
        ],
        vocabNotes: [
          { word: "以内", reading: "いない", meaning: "within (time limit)" },
          { word: "転出証明書", reading: "てんしゅつしょうめいしょ", meaning: "moving-out certificate" },
        ],
      },
      {
        heading: "Form & Guide (2/2)",
        sentences: [
          {
            jp: "本人[ほんにん]では なく 家族[かぞく]が 手続[てつづ]きをする 場合[ばあい]は、委任状[いにんじょう]（お願いの手紙）も 必要[ひつよう]です。",
            romaji: "Honnin dewa naku kazoku ga tetsuzuki wo suru baai wa, ininjou mo hitsuyou desu.",
            en: "If a family member handles the procedure instead of you, a letter of proxy is also required.",
            ur: "اگر آپ کے بجائے خاندان کا کوئی فرد کارروائی کرے تو اجازت نامہ (پاور آف اٹارنی) بھی ضروری ہے۔",
            sd: "جيڪڏهن اوهان جي بدران گهر جو ڪو ڀاتي ڪارروائي ڪري ته اختيارنامو به ضروري آهي.",
          },
          {
            jp: "受付[うけつけ] 時間[じかん]は 月曜日[げつようび]から 金曜日[きんようび]の 午前[ごぜん] 8時[はちじ]半[はん]から 午後[ごご] 5時[ごじ]までで、祝日[しゅくじつ]は 休[やす]みです。",
            romaji: "Uketsuke jikan wa Getsuyoubi kara Kinyoubi no gozen 8-ji han kara gogo 5-ji made de, shukujitsu wa yasumi desu.",
            en: "Service hours are Monday to Friday from 8:30 a.m. to 5:00 p.m., closed on public holidays.",
            ur: "دفتر پیر سے جمعہ صبح 8:30 سے شام 5:00 بجے تک کھلا رہتا ہے، سرکاری تعطیلات کو بند رہتا ہے۔",
            sd: "آفيس سومر کان جمعي تائين صبح ٨:٣٠ کان شام ٥:٠٠ وڳي تائين کليل رهي ٿي، عام موڪلن تي بند رهندي.",
          },
        ],
        vocabNotes: [
          { word: "手続き", reading: "てつづき", meaning: "official procedure" },
          { word: "祝日", reading: "しゅくじつ", meaning: "national holiday" },
        ],
      },
    ],
    question: "引[ひ]っ越[こ]した あと、何日[なんにち] 以内[いない]に 市役所[しやくしょ]で 手続[てつづ]きを しますか。",
    options: [
      "3日[みっか] 以内[いない]",
      "7日[なのか] 以内[いない]",
      "14日[じゅうよっか] 以内[いない]",
      "30日[さんじゅうにち] 以内[いない]",
    ],
    answerIndex: 2,
  }),

  // ===================== JFT A2 (N4) SIGNATURE PASSAGES · SET 3 (6) =====================
  createStory({
    id: "n3-haruka-osaka",
    level: "N4",
    titleJp: "マンション 断水[だんすい]・点検[てんけん]のお知[し]らせ",
    titleEn: "Notice · Water Tank Maintenance",
    description:
      "Notice & Rules — Apartment notice detailing a 3-hour afternoon water shutoff and post-inspection tap precautions.",
    genres: ["Daily Life", "Social"],
    animeTheme: "konbiniNight",
    image: ANIME_SCENES.konbiniNight,
    pages: [
      {
        heading: "Notice & Rules (1/2)",
        sentences: [
          {
            jp: "【断水[だんすい]の お知[し]らせ】水[みず]の タンクの 掃除[そうじ]と 点検[てんけん]のため、次[つぎ]の 日時[にちじ]で 水道[すいどう]を 止[と]めます。",
            romaji: "[Dansui no oshirase] Mizu no tanku no souji to tenken no tame, tsugi no nichiji de suidou wo tomemasu.",
            en: "[Water Shutoff Notice] Due to water tank cleaning and inspection, the water supply will be stopped at the date and time below.",
            ur: "[پانی بندش کا اعلان] پانی کے ٹینک کی صفائی اور معائنے کے باعث درج ذیل وقت پر پانی کی فراہمی بند رہے گی۔",
            sd: "[پاڻي بندش جو اطلاع] پاڻي جي ٽانڪيءَ جي صفائي ۽ چڪاس سبب هيٺين وقت تي پاڻي بند رهندو.",
          },
          {
            jp: "日時[にちじ]は 11月[じゅういちがつ]15日[じゅうごにち]（水[すい]）の 午後[ごご] 1時[いちじ]から 4時[よじ]までの 予定[よてい]です。",
            romaji: "Nichiji wa Juuichigatsu juugonichi (Sui) no gogo 1-ji kara 4-ji made no yotei desu.",
            en: "The scheduled window is Wednesday, November 15, from 1:00 p.m. to 4:00 p.m.",
            ur: "مقررہ وقت بدھ 15 نومبر دوپہر 1:00 سے شام 4:00 بجے تک ہے۔",
            sd: "مقرر وقت اربع ١٥ نومبر منجهند ١:٠٠ کان شام ٤:٠٠ وڳي تائين آهي.",
          },
          {
            jp: "作業[さぎょう]中[ちゅう]は トイレや お風呂[ふろ]の水[みず]も 使[つか]えませんので、必要[ひつよう]な 水[みず]を 先[さき]に ためておいてください。",
            romaji: "Sagyou-chuu wa toire ya ofuro no mizu mo tsukaemasen node, hitsuyou na mizu wo saki ni tamete oite kudasai.",
            en: "During the work, toilet and bath water will not be usable either, so please store water in advance.",
            ur: "کام کے دوران ٹوائلٹ اور غسل خانے کا پانی بھی دستیاب نہیں ہوگا، لہٰذا پہلے سے پانی ذخیرہ کر لیں۔",
            sd: "ڪم دوران ٽوائليٽ ۽ غسل خاني جو پاڻي به نه ملندو، تنهنڪري اڳواٽ پاڻي ڀري رکو.",
          },
        ],
        vocabNotes: [
          { word: "断水", reading: "だんすい", meaning: "water supply interruption" },
          { word: "点検", reading: "てんけん", meaning: "inspection" },
        ],
      },
      {
        heading: "Notice & Rules (2/2)",
        sentences: [
          {
            jp: "断水[だんすい]が 終[お]わった すぐ あとは、蛇口[じゃぐち]から 茶色[ちゃいろ]い 水[みず]や 空気[くうき]が 出[で]る ことが あります。",
            romaji: "Dansui ga owatta sugu ato wa, jaguchi kara chairoi mizu ya kuuki ga deru koto ga arimasu.",
            en: "Right after the shutoff ends, brownish water or air may come out of the faucet.",
            ur: "پانی بحال ہونے کے فوراً بعد نل سے ہلکا مٹیالا پانی یا ہوا نکل سکتی ہے۔",
            sd: "پاڻي بحال ٿيڻ کان فوراً پوءِ نل مان هلڪو مٽياڙو پاڻي يا هوا نڪري سگهي ٿي.",
          },
          {
            jp: "その 場合[ばあい]は、少[すこ]し 水[みず]を 流[なが]し続[つづ]けて きれいになってから 使[つか]ってください。",
            romaji: "Sono baai wa, sukoshi mizu wo nagashi tsuzukete kirei ni natte kara tsukatte kudasai.",
            en: "In that case, please keep running the water until it becomes clean before using it.",
            ur: "ایسی صورت میں تھوڑی دیر پانی بہنے دیں اور صاف ہونے کے بعد استعمال کریں۔",
            sd: "اهڙي صورت ۾ ٿوري دير پاڻي وهڻ ڏيو ۽ صاف ٿيڻ بعد استعمال ڪريو.",
          },
        ],
        vocabNotes: [
          { word: "蛇口", reading: "じゃぐち", meaning: "faucet / tap" },
          { word: "透明", reading: "とうめい", meaning: "clear / transparent" },
        ],
      },
    ],
    question: "水道[すいどう]の 水[みず]が 止[と]まるのは いつですか。",
    options: [
      "11月[じゅういちがつ]15日[じゅうごにち]の 午前[ごぜん] 9時[くじ]から 午後[ごご] 3時[さんじ]まで",
      "11月[じゅういちがつ]15日[じゅうごにち]の 午後[ごご] 1時[いちじ]から 4時[よじ]まで",
      "11月[じゅういちがつ]16日[じゅうろくにち]の 夜[よる]",
      "一週間[いっしゅうかん] ずっと",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n3-correct-folding",
    level: "N4",
    titleJp: "安全[あんぜん]研修会[けんしゅうかい]の 会場[かいじょう]変更[へんこう]と 持[も]ち物[もの]",
    titleEn: "Email · Safety Training Venue Change",
    description:
      "Email & Memo — Internal HR email announcing a larger hall for safety training, required ID items, and absence deadline.",
    genres: ["Work", "Social"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    pages: [
      {
        heading: "Email & Message (1/2)",
        sentences: [
          {
            jp: "社員[しゃいん]の 皆[みな]さま　人事課[じんじか]の 森[もり]です。",
            romaji: "Shain no minasama, Jinji-ka no Mori desu.",
            en: "Dear all employees, this is Mori from the Human Resources Department.",
            ur: "تمام ملازمین کے لیے، میں شعبہ انسانی وسائل (HR) سے موری مخاطب ہوں۔",
            sd: "سمورن ملازمن لاءِ، مان ايڇ آر کاتي مان موري آهيان.",
          },
          {
            jp: "今週[こんしゅう] 金曜日[きんようび]の 午後[ごご]2時[にじ]から 予定[よてい]している 安全[あんぜん]研修会[けんしゅうかい]について お知[し]らせします。",
            romaji: "Konshuu Kinyoubi no gogo 2-ji kara yotei shite iru anzen kenshuukai ni tsuite oshirase shimasu.",
            en: "Here is an update regarding the safety training session scheduled this Friday at 2:00 p.m.",
            ur: "اس جمعے دوپہر 2 بجے ہونے والی حفاظتی تربیتی ورکشاپ کے متعلق ایک اہم اطلاع ہے۔",
            sd: "هن جمعي منجهند ٢ وڳي رٿيل حفاظتي تربيتي سيشن بابت اهم اطلاع آهي.",
          },
          {
            jp: "参加[さんか]する 人[ひと]が 増[ふ]えたため、場所[ばしょ]は 3階[さんがい] 小会議室[しょうかいぎしつ]から 5階[ごかい] 大ホールに 変[か]わりました。",
            romaji: "Sanka suru hito ga fueta tame, basho wa 3-kai Shoukaigishitsu kara 5-kai Daihooru ni kawarimashita.",
            en: "Because the number of participants increased, the venue changed from the 3rd-floor small room to the 5th-floor main hall.",
            ur: "شرکاء کی تعداد بڑھنے کی وجہ سے جگہ تیسری منزل کے چھوٹے کمرے سے پانچویں منزل کے بڑے ہال میں منتقل کر دی گئی ہے۔",
            sd: "شرڪت ڪندڙن جو انگ وڌڻ سبب هنڌ ٽئين ماڙ جي ننڍي ڪمري مان پنجين ماڙ جي وڏي هال ۾ منتقل ڪيو ويو آهي.",
          },
        ],
        vocabNotes: [
          { word: "研修会", reading: "けんしゅうかい", meaning: "training session" },
          { word: "会場", reading: "かいじょう", meaning: "venue / hall" },
        ],
      },
      {
        heading: "Email & Message (2/2)",
        sentences: [
          {
            jp: "当日[とうじつ]は 受付[うけつけ]で 社員証[しゃいんしょう]を 見[み]ますので、ペンと 一緒[いっしょ]に 持[も]って来[き]てください。紙[かみ]の 資料[しりょう]は 会場[かいじょう]で 渡[わた]します。",
            romaji: "Toujitsu wa uketsuke de shainshou wo mimasu node, pen to issho ni motte kite kudasai. Kami no shiryou wa kaijou de watashimasu.",
            en: "On the day, we will check employee IDs at reception, so please bring yours along with a pen. Paper handouts will be given at the hall.",
            ur: "اس دن استقبالیہ پر ایمپلائی آئی ڈی چیک کی جائے گی، اس لیے قلم اور آئی ڈی کارڈ ساتھ لائیں؛ نوٹس ہال میں ملیں گے۔",
            sd: "ان ڏينهن رسيپشن تي ملازم جو آءِ ڊي ڪارڊ چيڪ ٿيندو، تنهنڪري قلم به ساڻ آڻيو؛ نوٽس هال ۾ ملندا.",
          },
          {
            jp: "どうしても 休[やす]む 人[ひと]は、前[まえ]の 日[ひ]の 午後[ごご] 4時[よじ]までに 人事課[じんじか]へ 連絡[れんらく]してください。",
            romaji: "Doushitemo yasumu hito wa, mae no hi no gogo 4-ji made ni Jinji-ka e renraku shite kudasai.",
            en: "Anyone who absolutely must be absent should contact HR by 4:00 p.m. the day before.",
            ur: "اگر کسی مجبوری کے تحت غیر حاضر ہونا ہو تو ایک دن پہلے شام 4 بجے تک HR کو مطلع کریں۔",
            sd: "جيڪڏهن ڪنهن مجبوري سبب غير حاضر رهڻو پوي ته اڳئين ڏينهن شام ٤ وڳي تائين ايڇ آر کي اطلاع ڏيو.",
          },
        ],
        vocabNotes: [
          { word: "社員証", reading: "しゃいんしょう", meaning: "employee ID card" },
          { word: "筆記用具", reading: "ひっきようぐ", meaning: "writing utensils" },
        ],
      },
    ],
    question: "安全[あんぜん]研修会[けんしゅうかい]の 場所[ばしょ]は どのように 変[か]わりましたか。",
    options: [
      "3階[さんがい] 小会議室[しょうかいぎしつ]から 5階[ごかい] 大ホールへ 変更[へんこう]された",
      "会社[かいしゃ]から 駅[えき]の ホテルへ 移[うつ]った",
      "オンラインだけに なった",
      "中止[ちゅうし]に なった",
    ],
    answerIndex: 0,
  }),

  createStory({
    id: "n3-mist-signals",
    level: "N4",
    titleJp: "地域[ちいき] 防災[ぼうさい]訓練[くんれん]の ご案内[あんない]",
    titleEn: "Flyer · Community Disaster Drill",
    description:
      "Flyer & Schedule — Check drill activities, rainy-day relocation, clothing requirements, and registration rules.",
    genres: ["Social", "Daily Life"],
    animeTheme: "shrineFestival",
    image: ANIME_SCENES.shrineFestival,
    pages: [
      {
        heading: "Flyer & Schedule (1/2)",
        sentences: [
          {
            jp: "【地域[ちいき]イベント】大地震[だいじしん]や 火事[かじ]に 備[そな]えて、町内会[ちょうないかい]で 防災[ぼうさい]訓練[くんれん]を 行[おこな]います。",
            romaji: "[Chiiki ibento] Daijishin ya kaji ni sonaete, chounaikai de bousai kunren wo okonaimasu.",
            en: "[Community Event] To prepare for major earthquakes and fires, the neighborhood association will hold a disaster drill.",
            ur: "[علاقائی پروگرام] بڑے زلزلے اور آگ سے بچاؤ کی تیاری کے لیے محلہ کمیٹی حفاظتی مشق کروا رہی ہے۔",
            sd: "[علائقائي پروگرام] وڏي زلزلي ۽ باهه کان بچاءُ لاءِ پاڙي جي ڪميٽي حفاظتي مشق ڪرائي رهي آهي.",
          },
          {
            jp: "日時[にちじ]は 9月[くがつ]3日[みっか]（日[にち]）午前[ごぜん] 9時[くじ]半[はん]から 11時[じゅういちじ]半[はん]までで、場所[ばしょ]は 中央[ちゅうおう]公園[こうえん]です。",
            romaji: "Nichiji wa Kugatsu mikka (Nichi) gozen 9-ji han kara 11-ji han made de, basho wa Chuuou Kouen desu.",
            en: "It takes place on Sunday, September 3, from 9:30 a.m. to 11:30 a.m. at Central Park.",
            ur: "تاریخ اتوار 3 ستمبر صبح 9:30 سے 11:30 تک ہے، اور مقام سینٹرل پارک ہے۔",
            sd: "تاريخ آچر ٣ سيپٽمبر صبح ٩:٣٠ کان ١١:٣٠ وڳي تائين آهي، ۽ هنڌ سينٽرل پارڪ آهي.",
          },
          {
            jp: "当日[とうじつ]は 消火器[しょうかき]の 使[つか]い方[かた]の 体験[たいけん]や、非常食[ひじょうしょく]の 試食[ししょく]が できます。",
            romaji: "Toujitsu wa shoukaki no tsukaikata no taiken ya, hijoushoku no shishoku ga dekimasu.",
            en: "On that day, you can practice using fire extinguishers and sample emergency rations.",
            ur: "اس روز آگ بجھانے کا آلہ چلانے کی مشق اور ہنگامی خوراک چکھنے کا موقع ملے گا۔",
            sd: "ان ڏينهن باهه وسائڻ وارو اوزار هلائڻ جي مشق ۽ هنگامي خوراڪ چکڻ جو موقعو ملندو.",
          },
        ],
        vocabNotes: [
          { word: "防災訓練", reading: "ぼうさいくんれん", meaning: "disaster prevention drill" },
          { word: "消火器", reading: "しょうかき", meaning: "fire extinguisher" },
        ],
      },
      {
        heading: "Flyer & Schedule (2/2)",
        sentences: [
          {
            jp: "雨[あめ]が 降[ふ]った 場合[ばあい]は 中止[ちゅうし]に せず、公園[こうえん]の すぐ 隣[となり]の 市民[しみん]体育館[たいいくかん]の 中[なか]で 行[おこな]います。",
            romaji: "Ame ga futta baai wa chuushi ni sezu, kouen no sugu tonari no shimin taiikukan no naka de okonaimasu.",
            en: "If it rains, it will not be canceled, but held inside the Municipal Gym right next to the park.",
            ur: "بارش کی صورت میں پروگرام منسوخ نہیں ہوگا بلکہ پارک کے ساتھ والے جمنازیم کے اندر منعقد ہوگا۔",
            sd: "مينهن پوڻ جي صورت ۾ پروگرام رد نه ٿيندو پر پارڪ سان لڳ جمنازيم اندر ٿيندو.",
          },
          {
            jp: "事前[じぜん]の 申[もう]し込[こ]みは 不要[ふよう]ですので、動[うご]きやすい 服装[ふくそう]と 運動靴[うんどうぐつ]で 直接[ちょくせつ] お集[あつ]まりください。",
            romaji: "Jizen no moushikomi wa fuyou desu node, ugokiyasui fukusou to undougutsu de chokusetsu oatsumari kudasai.",
            en: "No advance sign-up is needed, so please come directly in comfortable clothes and athletic shoes.",
            ur: "پیشگی رجسٹریشن کی ضرورت نہیں ہے، بس آرام دہ کپڑوں اور اسپورٹس جوتوں میں براہِ راست پہنچ جائیں۔",
            sd: "اڳواٽ داخلا جي ضرورت ناهي، بس آرامده ڪپڙن ۽ راندين واري بوٽن ۾ سڌو اچي شامل ٿيو.",
          },
        ],
        vocabNotes: [
          { word: "中止", reading: "ちゅうし", meaning: "cancellation" },
          { word: "事前申込不要", reading: "じぜんもうしこみふよう", meaning: "no advance registration needed" },
        ],
      },
    ],
    question: "雨[あめ]が 降[ふ]った 場合[ばあい]、防災[ぼうさい]訓練[くんれん]は どう なりますか。",
    options: [
      "中止[ちゅうし]に なります",
      "公園[こうえん]から 市民[しみん]体育館[たいいくかん]の 中[なか]へ 場所[ばしょ]が 変[か]わります",
      "次[つぎ]の 週[しゅう]の 日曜日[にちようび]に 延[の]びます",
      "雨[あめ]の 中[なか]でも 公園[こうえん]で 行[おこな]います",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n3-waterfall-keeper",
    level: "N4",
    titleJp: "市民[しみん]体育館[たいいくかん] 夜間[やかん]水泳[すいえい]コース 案内[あんない]",
    titleEn: "Flyer · Municipal Gym Evening Course",
    description:
      "Flyer & Schedule — Eligibility rules, 8-session fee, capacity lottery, and application deadline for a city class.",
    genres: ["Sport", "Hobbies"],
    animeTheme: "schoolCourtyard",
    image: ANIME_SCENES.schoolCourtyard,
    pages: [
      {
        heading: "Flyer & Schedule (1/2)",
        sentences: [
          {
            jp: "仕事[しごと]の 後[あと]に 体[からだ]を 動[うご]かしませんか。初級[しょきゅう] 夜間[やかん]水泳[すいえい]教室[きょうしつ]の 参加[さんか]者[しゃ]を 募集[ぼしゅう]しています。",
            romaji: "Shigoto no ato ni karada wo ugokashimasen ka. Shokyuu yakan suiei kyoushitsu no sankasha wo boshuu shite imasu.",
            en: "Would you like to exercise after work? We are recruiting participants for our beginner evening swimming course.",
            ur: "کیا آپ کام کے بعد ورزش کرنا چاہیں گے؟ ابتدائی شام کی تیراکی کلاس کے لیے داخلے کھلے ہیں۔",
            sd: "ڇا اوهان ڪم کان پوءِ ورزش ڪرڻ چاهيو ٿا؟ شروعاتي شام جي ترڻ واري ڪلاس لاءِ داخلا جاري آهي.",
          },
          {
            jp: "期間[きかん]は 6月[ろくがつ]から 全[ぜん]8回[かい]、毎週[まいしゅう] 火曜日[かようび]の 午後[ごご] 7時[しちじ]半[はん]から 9時[くじ]までです。",
            romaji: "Kikan wa Rokugatsu kara zen 8-kai, maishuu Kayoubi no gogo 7-ji han kara 9-ji made desu.",
            en: "The course runs for 8 sessions starting in June, every Tuesday from 7:30 p.m. to 9:00 p.m.",
            ur: "یہ کورس جون سے کل 8 کلاسز پر مشتمل ہے، ہر منگل شام 7:30 سے 9:00 بجے تک۔",
            sd: "هي ڪورس جون کان ڪل ٨ ڪلاسن تي مشتمل آهي، هر اڱاري شام ٧:٣٠ کان ٩:٠٠ تائين.",
          },
          {
            jp: "対象[たいしょう]は 18歳[さい] 以上[いじょう]で、市内[しない]に 在住[ざいじゅう]または 在勤[ざいきん]の 方[かた]です。",
            romaji: "Taishou wa 18-sai ijou de, shinai ni zaijuu matawa zaikin no kata desu.",
            en: "Eligibility is limited to people aged 18 or older who live or work in the city.",
            ur: "اہلیت: عمر 18 سال یا اس سے زیادہ ہو اور اس شہر میں رہائش یا ملازمت رکھتے ہوں۔",
            sd: "اهليت: عمر ١٨ سال يا وڌيڪ هجي ۽ هن شهر ۾ رهندڙ يا ڪم ڪندڙ هجن.",
          },
        ],
        vocabNotes: [
          { word: "対象", reading: "たいしょう", meaning: "eligible target group" },
          { word: "在住・在勤", reading: "ざいじゅう・ざいきん", meaning: "living or working in the area" },
        ],
      },
      {
        heading: "Flyer & Schedule (2/2)",
        sentences: [
          {
            jp: "定員[ていいん]は 20名[めい]で、応募[おうぼ]者[しゃ]が 20名[めい]を 超[こ]えた 場合[ばあい]は 抽選[ちゅうせん]で 決[き]まります。",
            romaji: "Teiin wa 20-mei de, oubosha ga 20-mei wo koeta baai wa chuusen de kimarimasu.",
            en: "Capacity is 20 people; if applicants exceed 20, participants will be chosen by lottery.",
            ur: "گنجائش 20 افراد کی ہے؛ زیادہ درخواستوں کی صورت میں قرعہ اندازی کے ذریعے انتخاب ہوگا۔",
            sd: "گنجائش ٢٠ ماڻهن جي آهي؛ وڌيڪ درخواستن جي صورت ۾ قرعي ذريعي چونڊ ٿيندي.",
          },
          {
            jp: "料金[りょうきん]は 全[ぜん]8回[かい]で 4,000円[えん]です。5月[ごがつ]20日[はつか]までに 体育館[たいいくかん]の ホームページから お申[もう]し込[こ]みください。",
            romaji: "Ryoukin wa zen 8-kai de 4,000-en desu. Gogatsu hatsuka made ni taiikukan no hoomupeegi kara omoushikomi kudasai.",
            en: "The fee is 4,000 yen for all 8 sessions. Apply via the gym's website by May 20.",
            ur: "آٹھوں کلاسز کی کل فیس 4,000 ین ہے۔ براہ کرم 20 مئی تک جمنازیم کی ویب سائٹ پر اپلائی کریں۔",
            sd: "اٺن ئي ڪلاسن جي ڪل فيس ٤٬٠٠٠ ين آهي. مهرباني ڪري ٢٠ مئي تائين جمنازيم جي ويبسائيٽ تان اپلائي ڪريو.",
          },
        ],
        vocabNotes: [
          { word: "定員", reading: "ていいん", meaning: "maximum capacity" },
          { word: "抽選", reading: "ちゅうせん", meaning: "lottery / random draw" },
        ],
      },
    ],
    question: "夜間[やかん]コースに 申[もう]し込[こ]める 条件[じょうけん]は どれですか。",
    options: [
      "小学生[しょうがくせい] だけ",
      "18歳[さい] 以上[いじょう]で、市内[しない]在住[ざいじゅう]または 在勤[ざいきん]の 方[かた]",
      "水泳[すいえい]の 選手[せんしゅ] だけ",
      "65歳[さい] 以上[いじょう]の 方[かた] だけ",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n3-starlight-observatory",
    level: "N4",
    titleJp: "不在[ふざい]連絡票[れんらくひょう]と 再配達[さいはいたつ]の 頼[たの]み方[かた]",
    titleEn: "Everyday Life · Parcel Redelivery",
    description:
      "Everyday Experience — Handling a missed delivery slip in Japan and booking an evening redelivery via QR code.",
    genres: ["True Stories", "Daily Life"],
    animeTheme: "konbiniNight",
    image: ANIME_SCENES.konbiniNight,
    pages: [
      {
        heading: "Everyday Life (1/2)",
        sentences: [
          {
            jp: "夕方[ゆうがた]、林[はやし]さんが 仕事[しごと]から アパートに 帰[かえ]ると、ポストに 水色[みずいろ]の 不在[ふざい]連絡票[れんらくひょう]が 入[はい]っていました。",
            romaji: "Yuugata, Hayashi-san ga shigoto kara apaato ni kaeru to, posuto ni mizuiro no fuzai renrakuhyou ga haitte imashita.",
            en: "When Hayashi returned to their apartment from work in the evening, a light-blue missed delivery slip was in the mailbox.",
            ur: "شام کو کام سے اپارٹمنٹ واپس آنے پر حیاشی کو لیٹر باکس میں نیلے رنگ کی 'عدم موجودگی کی پرچی' ملی۔",
            sd: "شام جو ڪم تان اپارٽمينٽ موٽڻ تي هاياشيءَ کي ميل باڪس ۾ هلڪي نيري رنگ جي پارسل نه ملڻ واري پرچي پيل ملي.",
          },
          {
            jp: "昼間[ひるま] 留守[るす]にしていた 間[あいだ]に、インターネットで 頼[たの]んだ 荷物[にもつ]が 届[とど]いたようでした。",
            romaji: "Hiruma rusu ni shite ita aida ni, intaanetto de tanonda nimotsu ga todoita you deshita.",
            en: "It seemed the parcel I ordered online had arrived while I was out during the day.",
            ur: "لگتا تھا کہ دن میں میری غیر موجودگی کے دوران آن لائن منگوایا گیا پارسل آیا تھا۔",
            sd: "ائين پئي لڳو ته ڏينهن جو منهنجي غير حاضريءَ دوران آن لائن گهرايل پارسل آيو هو.",
          },
          {
            jp: "最初[さいしょ]は 電話[でんわ]を かけようと 思[おも]いましたが、用紙[ようし]の 右下[みぎした]に スマートフォン用[よう]の QRコードが ありました。",
            romaji: "Saisho wa denwa wo kakeyou to omoimashita ga, youshi no migishita ni sumaatofon-you no QR koodo ga arimashita.",
            en: "At first I thought about calling by phone, but there was a smartphone QR code at the bottom right of the slip.",
            ur: "پہلے میں نے فون کرنے کا سوچا، لیکن پرچی کے نیچے دائیں جانب اسمارٹ فون کے لیے کیو آر کوڈ موجود تھا۔",
            sd: "پهرين مون فون ڪرڻ جو سوچيو، پر پرچيءَ جي هيٺين ساڄي ڪنڊ ۾ اسمارٽ فون لاءِ ڪيو آر ڪوڊ هو.",
          },
        ],
        vocabNotes: [
          { word: "不在連絡票", reading: "ふざいれんらくひょう", meaning: "missed delivery notice slip" },
          { word: "留守", reading: "るす", meaning: "away from home" },
        ],
      },
      {
        heading: "Everyday Life (2/2)",
        sentences: [
          {
            jp: "画面[がめん]に 荷物[にもつ]番号[ばんごう]を 入力[にゅうりょく]し、翌日[よくじつ]の 夜[よる] 7時[しちじ]〜9時[くじ]の 時間帯[じかんたい]を 指定[してい]しました。",
            romaji: "Gamen ni nimotsu bangou wo nyuuryoku shi, yokujitsu no yoru 7-ji kara 9-ji no jikantai wo shitei shimashita.",
            en: "I entered the tracking number on screen and selected the next evening's 7:00 to 9:00 p.m. delivery slot.",
            ur: "اسکرین پر ٹریکنگ نمبر درج کر کے اگلے دن رات 7 سے 9 بجے کا وقت مقرر کر دیا۔",
            sd: "اسڪرين تي پارسل نمبر لکي اڳئين ڏينهن رات ٧ کان ٩ وڳي وارو وقت مقرر ڪيو.",
          },
          {
            jp: "次の 夜[よる]、時間[じかん]どおりに 配達員[はいたついん]さんが 来[き]てくれて、無[ぶ]事[じ]に 荷物[にもつ]を 受[う]け取[と]ることが できました。",
            romaji: "Tsugi no yoru, jikandoori ni haitatsuin-san ga kite kurete, buji ni nimotsu wo uketoru koto ga dekimashita.",
            en: "The next evening, the courier came right on time and I received my package safely.",
            ur: "اگلی شام ڈلیوری والے صاحب عین وقت پر آئے اور مجھے اپنا پارسل بخیریت مل گیا۔",
            sd: "اڳئين شام ڊليوري وارو ماڻهو بلڪل وقت تي آيو ۽ مون پنهنجو پارسل سولائيءَ سان ورتو.",
          },
        ],
        vocabNotes: [
          { word: "再配達", reading: "さいはいたつ", meaning: "redelivery" },
          { word: "指定する", reading: "していする", meaning: "to specify / designate" },
        ],
      },
    ],
    question: "林[はやし]さんが アパートに 帰[かえ]った とき、ポストに 何[なに]が 入[はい]っていましたか。",
    options: [
      "水道[すいどう]の 請求書[せいきゅうしょ]",
      "宅配便[たくはいびん]の 不在[ふざい]連絡票[れんらくひょう]",
      "友[とも]だちからの 年賀状[ねんがじょう]",
      "電気屋[でんきや]の チラシ",
    ],
    answerIndex: 1,
  }),

  createStory({
    id: "n3-first-presentation",
    level: "N4",
    titleJp: "駅前[えきまえ] 駐輪場[ちゅうりんじょう] 定期[ていき]利用[りよう] 申込[もうしこみ]要項[ようこう]",
    titleEn: "Form & Guide · Bicycle Parking Permit",
    description:
      "Form & Guide — Monthly renewal deadlines, sticker rules, student discount proof, and towing warning.",
    genres: ["Transport", "Work"],
    animeTheme: "trainCommute",
    image: ANIME_SCENES.trainCommute,
    pages: [
      {
        heading: "Form & Guide (1/2)",
        sentences: [
          {
            jp: "駅前[えきまえ]の 駐輪場[ちゅうりんじょう]を 毎月[まいつき] 利用[りよう]したい 方[かた]は、利用[りよう]開始[かいし]の 前月[ぜんげつ]25日[にじゅうごにち]までに 申請[しんせい]してください。",
            romaji: "Ekimae no chuurinjou wo maitsuki riyou shitai kata wa, riyou kaishi no zengetsu 25-nichi made ni shinsei shite kudasai.",
            en: "Those wishing to use the station bicycle lot monthly must apply by the 25th of the preceding month.",
            ur: "اسٹیشن کے سامنے سائیکل پارکنگ ماہانہ استعمال کرنے والے افراد پچھلے مہینے کی 25 تاریخ تک درخواست دیں۔",
            sd: "اسٽيشن اڳيان سائيڪل پارڪنگ مهينيوار استعمال ڪرڻ لاءِ اڳئين مهيني جي ٢٥ تاريخ تائين درخواست ڏيو.",
          },
          {
            jp: "一般[いっぱん]の 料金[りょうきん]は 月額[げつがく] 1,800円[えん]ですが、学生[がくせい]の 方[かた]は 学生証[がくせいしょう]を 見[み]せれば 1,200円[えん]に なります。",
            romaji: "Ippan no ryoukin wa getsugaku 1,800-en desu ga, gakusei no kata wa gakuseishou wo misereba 1,200-en ni narimasu.",
            en: "The standard monthly fee is 1,800 yen, while students pay 1,200 yen upon showing a student ID.",
            ur: "عام ماہانہ فیس 1,800 ین ہے، لیکن طلبہ اسٹوڈنٹ کارڈ دکھا کر 1,200 ین میں حاصل کر سکتے ہیں۔",
            sd: "عام مهينيوار فيس ١٬٨٠٠ ين آهي، پر شاگرد اسٽوڊنٽ ڪارڊ ڏيکاري ١٬٢٠٠ ين ۾ وٺي سگهن ٿا.",
          },
        ],
        vocabNotes: [
          { word: "駐輪場", reading: "ちゅうりんじょう", meaning: "bicycle parking lot" },
          { word: "月額", reading: "げつがく", meaning: "monthly fee" },
        ],
      },
      {
        heading: "Form & Guide (2/2)",
        sentences: [
          {
            jp: "手続[てつづ]き後[ご]に 渡[わた]される 登録[とうろく]シールは、自転車[じてんしゃ]の 見[み]えやすい 後ろの カバーなどに 貼[は]ってください。",
            romaji: "Tetsuzuki go ni watasareru touroku shiiru wa, jitensha no mieyasui ushiro no kabaa nado ni hatte kudasai.",
            en: "Attach the registration sticker issued after registration onto a clearly visible spot such as the rear fender.",
            ur: "رجسٹریشن کے بعد ملنے والا اسٹیکر سائیکل کے پچھلے حصے پر واضح جگہ چسپاں کریں۔",
            sd: "رجسٽريشن کان پوءِ ملندڙ اسٽيڪر سائيڪل جي پٺئين حصي تي صاف نظر ايندڙ جاءِ تي لڳايو.",
          },
          {
            jp: "シールが 貼[は]られていない 自転車[じてんしゃ]は、警告[けいこく]の あと 管理事務所[かんりじむしょ]で 保管[ほかん]（撤去[てっきょ]）される 場合[ばあい]が あります。",
            romaji: "Shiiru ga hararete inai jitensha wa, keikoku no ato kanri jimusho de hokan (tekkyo) sareru baai ga arimasu.",
            en: "Bicycles without a sticker may be removed and held by the management office after a warning.",
            ur: "اسٹیکر کے بغیر کھڑی سائیکلوں کو تنبیہ کے بعد انتظاميہ کے دفتر میں ضبط کیا جا سکتا ہے۔",
            sd: "بنا اسٽيڪر بيٺل سائيڪلن کي خبرداريءَ کان پوءِ انتظاميا جي آفيس ۾ ضبط ڪري سگهجي ٿو.",
          },
        ],
        vocabNotes: [
          { word: "申請する", reading: "しんせいする", meaning: "to apply" },
          { word: "撤去", reading: "てっきょ", meaning: "removal / towing" },
        ],
      },
    ],
    question: "駐輪場[ちゅうりんじょう]の 定期[ていき]シールは 毎月[まいつき] いつまでに 更新[こうしん]（次[つぎ]の 申請[しんせい]）しますか。",
    options: [
      "前月[ぜんげつ]の 10日[とおか]まで",
      "前月[ぜんげつ]の 25日[にじゅうごにち]まで",
      "毎月[まいつき] 1日[ついたち]の 朝[あさ]",
      "一年[いちねん]に 一回[いっかい]だけ",
    ],
    answerIndex: 1,
  }),

  // Expand to 300 total JFT Basic A2 (N4) Reading passages
  ...N5_EXTRA_STORIES.slice(0, 94),
  ...N4_EXTRA_STORIES.slice(0, 94),
  ...N3_EXTRA_STORIES.slice(0, 94),

  // Complete 『新完全マスター 読解 日本語能力試験 N4』 book content (58 modules)
  ...SKM_N4_UNIT1_UNIT2_GRAMMAR,
  ...SKM_N4_UNIT3_SHORT,
  ...SKM_N4_UNIT3_MED_INFO_MOCK,
];
