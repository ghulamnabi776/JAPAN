import type { DokkaiMcq } from "../types/studio";

export const HANDCRAFTED_JFT_MCQS: Record<string, DokkaiMcq[]> = {
  "n5-tea-journey": [
    {
      id: "n5-tea-journey-q1",
      question: "宇治[うじ]のお茶[ちゃ]の葉[は]は どうやって 摘[つ]みますか。",
      questionEn: "How are the tea leaves picked in Uji?",
      options: [
        "大[おお]きい 機械[きかい]で 早[はや]く 切[き]ります",
        "朝[あさ]早[はや]く 一[ひと]つ一[ひと]つ 手[て]で 摘[つ]みます",
        "夜[よる]に 雨[あめ]の 中[なか]で 集[あつ]めます",
        "店[みせ]の人[ひと]が 工場[こうじょう]で 買[か]います",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Asa hayaku hitotsu hitotsu te de tsumimasu. Passage ke mutabiq kisan subah sawere khet mein aa kar narm patte haath se ek ek kar ke chunte hain (\"Asa hayaku... te de yawarakai ha wo tsumimasu\").",
      explanationEn: "Farmers come early in the morning and pick the soft leaves by hand one by one.",
    },
    {
      id: "n5-tea-journey-q2",
      question: "お茶[ちゃ]の葉[は]を 摘[つ]んだ あと、工場[こうじょう]で なにを しますか。",
      questionEn: "After picking the tea leaves, what do they do at the workshop?",
      options: [
        "水[みず]で よく 洗[あら]います",
        "冷[つめ]たい 箱[はこ]に すぐ 入[い]れます",
        "お茶[ちゃ]の葉[は]を 蒸[む]します",
        "電車[でんしゃ]に 乗[の]せます",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Ocha no ha wo mushimasu. Passage mein likha hai ke uske baad karkhane mein chai ke patton ko bhaap di jati hai (\"Sorekara, koujou de ocha no ha wo mushimasu\").",
      explanationEn: "After picking, the tea leaves are steamed at the workshop.",
    },
    {
      id: "n5-tea-journey-q3",
      question: "この文章[ぶんしょう]の 内容[ないよう]と 合[あ]っている ものは どれですか。",
      questionEn: "Which statement matches the passage?",
      options: [
        "宇治[うじ]のお茶[ちゃ]は 冬[ふゆ]に しか 育[そだ]ちません",
        "できあがった お茶[ちゃ]は 小[ちい]さな 箱[はこ]に 入[はい]ります",
        "工場[こうじょう]の中[なか]は いやな にほいが します",
        "農家[のうか]の人[ひと]は 夕方[ゆうがた]だけ 畑[はたけ]へ 来[き]ます",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Dekiagatta ocha wa chiisana hako ni hairimasu. Passage mein bataya gaya hai ke tayyar chai chhotay dibbon mein rakhi jati hai aur phir shehar bheji jati hai.",
      explanationEn: "The finished tea is packed into small boxes.",
    },
  ],
  "n5-morning-shrine": [
    {
      id: "n5-morning-shrine-q1",
      question: "私[わたし]は 木[き]の下[した]で だれに 会[あ]いましたか。",
      questionEn: "Who did the narrator meet under the trees?",
      options: [
        "電車[でんしゃ]の 運転手[うんてんしゅ]",
        "近所[きんじょ]の おばあさん",
        "学校[がっこう]の 先生[せんせい]",
        "駅[えき]の 店員[てんいん]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Kinjo no obaasan. Passage mein likha hai ke darakhton ke neeche pados ki ek buzurgh khatoon (obaasan) se mulaqat hui jinhon ne subah ka salam kaha.",
      explanationEn: "The narrator met a neighborhood grandmother under the trees.",
    },
    {
      id: "n5-morning-shrine-q2",
      question: "神社[じんじゃ]へ 行[い]った 時間[じかん]は いつですか。",
      questionEn: "When did the narrator visit the shrine?",
      options: [
        "朝[あさ] 六時[ろくじ]半[はん]ごろ",
        "昼[ひる]の 十二時[じゅうにじ]",
        "夜[よる] 十時[じゅうじ]ごろ",
        "夕方[ゆうがた] 五時[ごじ]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Asa rokuji-han goro. Passage ke shuru mein bataya gaya hai ke har roz subah saadhe chhe baje (\"Maiasa rokuji-han goro\") mandir jaate hain.",
      explanationEn: "The narrator goes to the shrine around 6:30 a.m.",
    },
    {
      id: "n5-morning-shrine-q3",
      question: "神社[じんじゃ]の 前[まえ]で どんな ことが ありましたか。",
      questionEn: "What happened at the shrine?",
      options: [
        "雨[あめ]が 降[ふ]って すぐ 帰[かえ]りました",
        "鳥[とり]の 声[こえ]を 聞[き]いて 手[て]を 洗[あら]いました",
        "友[とも]だちと テニスを しました",
        "お弁当[べんとう]を 売[う]っていました",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Tori no koe wo kiite te wo araimashita. Passage ke mutabiq parindon ki aawaz sun kar aur thande paani se haath dho kar dua ki.",
      explanationEn: "Listening to birds, the narrator washed their hands before praying.",
    },
  ],
  "n5-station-cafe": [
    {
      id: "n5-station-cafe-q1",
      question: "私[わたし]は どのくらい この喫茶店[きっさてん]へ 行[い]きますか。",
      questionEn: "How often does the narrator visit this café?",
      options: [
        "一[いち]年[ねん]に 一[いっ]回[かい]",
        "週[しゅう]に 二[に]回[かい] 仕事[しごと]の 後[あと]",
        "毎月[まいつき] 一日[ついたち]だけ",
        "朝[あさ] 仕事[しごと]の 前[まえ]に 毎日[まいにち]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Shuu ni nikai shigoto no ato. Passage mein likha hai ke woh hafte mein do baar kaam ke baad is cafe aate hain.",
      explanationEn: "They visit twice a week after work.",
    },
    {
      id: "n5-station-cafe-q2",
      question: "いつも どこに 座[すわ]りますか。",
      questionEn: "Where does the narrator usually sit?",
      options: [
        "外[そと]の ベンチ",
        "窓[まど]の そばの 席[せき]",
        "ドアの 真[ま]ん中[なか]",
        "二階[にかい]の 角[かど]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Mado no soba no seki. Passage mein likha hai ke hamesha khidki ke paas wali seat par baith kar bahar dekhte hain.",
      explanationEn: "They always sit by the window.",
    },
    {
      id: "n5-station-cafe-q3",
      question: "喫茶店[きっさてん]で なにを しますか。",
      questionEn: "What do they do at the café?",
      options: [
        "コーヒーと ケーキを 頼[たの]んで 本[ほん]を 読[よ]みます",
        "ラーメンを 作[つく]って 帰[かえ]ります",
        "テレビを 見[み]て 大[おお]きく 笑[わら]います",
        "切符[きっぷ]を 買[か]います",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Koohii to keeki wo tanonde hon wo yomimasu. Passage ke mutabiq coffee aur cake order kar ke kitaab parhte hain.",
      explanationEn: "They order coffee and cake and read a book.",
    },
  ],
  "n5-thousand-gates": [
    {
      id: "n5-thousand-gates-q1",
      question: "健二[けんじ]さんは どうして 山[やま]の 階段[かいだん]を 楽[らく]に 登[のぼ]れましたか。",
      questionEn: "Why could Kenji climb the mountain stairs easily?",
      options: [
        "エスカレーターに 乗[の]ったからです",
        "赤[あか]い 鳥居[とりい]が きれいで 涼[すず]しい 風[かぜ]が 吹[ふ]いていたからです",
        "お父[とう]さんが 背中[せなか]に 乗[の]せたからです",
        "自転車[じてんしゃ]で 登[のぼ]ったからです",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Akai torii ga kirei de suzushii kaze ga fuite ita kara desu. Surkh torii gates khoobsurat thay aur thandi hawa chal rahi thi, isliye chadhayi aasan lagi.",
      explanationEn: "The bright red gates were beautiful and a cool breeze kept the climb pleasant.",
    },
    {
      id: "n5-thousand-gates-q2",
      question: "健二[けんじ]さんは だれと 伏見稲荷[ふしみいなり]へ 行[い]きましたか。",
      questionEn: "Who did Kenji go to Fushimi Inari with?",
      options: [
        "一人[ひとり]で",
        "家族[かぞく]と 一緒[いっしょ]に",
        "先生[せんせい]と",
        "近所[きんじょ]の 犬[いぬ]と",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Kazoku to issho ni. Passage mein bataya gaya hai ke Kenji itwar ko apne khandan ke saath Fushimi Inari gaye.",
      explanationEn: "He went with his family.",
    },
    {
      id: "n5-thousand-gates-q3",
      question: "山[やま]の 上[うえ]で なにを 見[み]ましたか。",
      questionEn: "What did they see from the top of the mountain?",
      options: [
        "広[ひろ]い 京都[きょうと]の 町[まち]",
        "青[あお]い 海[うみ]と 船[ふね]",
        "雪[ゆき]の 空港[くうこう]",
        "大[おお]きい 工場[こうじょう]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Hiroi Kyouto no machi. Upar pahunch kar Kyoto shehar ka wasee nazara (\"Kyouto no machi\") nazar aaya.",
      explanationEn: "From the lookout they saw the wide city of Kyoto.",
    },
  ],
  "n4-to-mount-fuji": [
    {
      id: "n4-to-mount-fuji-q1",
      question: "高橋[たかはし]さんに 新幹線[しんかんせん]の 切符[きっぷ]を 買[か]ってあげたのは だれですか。",
      questionEn: "Who bought Mr. Takahashi the Shinkansen ticket?",
      options: [
        "駅[えき]の 駅員[えきいん]",
        "娘[むすめ]の ゆいさん",
        "昔[むかし]の 同僚[どうりょう]",
        "ホテルの 店長[てんちょう]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Musume no Yui-san. Passage ke mutabiq unki beti Yui ne tohfe mein Shinkansen ka ticket khareed kar diya tha.",
      explanationEn: "His daughter Yui bought the ticket as a gift.",
    },
    {
      id: "n4-to-mount-fuji-q2",
      question: "高橋[たかはし]さんが 一番[いちばん] 見[み]たかった ものは なにですか。",
      questionEn: "What did Mr. Takahashi want to see most?",
      options: [
        "大阪城[おおさかじょう]",
        "本物[ほんもの]の 富士山[ふじさん]",
        "海[うみ]の 魚[さかな]",
        "東京[とうきょう]の デパート",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Honmono no Fujisan. Takahashi sahab barason se asli Mount Fuji apni aankhon se dekhna chahte thay.",
      explanationEn: "He had long dreamed of seeing the real Mount Fuji.",
    },
    {
      id: "n4-to-mount-fuji-q3",
      question: "電車[でんしゃ]の 窓[まど]から 富士山[ふじさん]が 見[み]えたとき、どう 思[おも]いましたか。",
      questionEn: "How did he feel when Mount Fuji appeared from the train window?",
      options: [
        "思[おも]っていたより 小[ちい]さくて 残念[ざんねん]でした",
        "心[こころ]がいっぱいになり、写真[しゃしん]を 撮[と]るのも 忘[わす]れました",
        "眠[ねむ]くて すぐ 寝[ね]てしまいました",
        "雲[くも]が 多[おお]くて 全然[ぜんぜん] 見[み]えませんでした",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Kokoro ga ippai ni nari, shashin wo toru no mo wasuremashita. Mount Fuji dekh kar unka dil bhar aaya aur woh tasveer lena bhi bhool gaye.",
      explanationEn: "He was so moved that he even forgot to take a photo.",
    },
  ],
  "n4-rainy-promise": [
    {
      id: "n4-rainy-promise-q1",
      question: "私[わたし]は どこで 美咲[みさき]さんを 待[ま]っていましたか。",
      questionEn: "Where did the narrator wait for Misaki?",
      options: [
        "駅[えき]の 東口[ひがしぐち]の 階段[かいだん]の下[した]",
        "図書館[としょかん]の 二階[にかい]",
        "スーパーの レジの 前[まえ]",
        "公園[こうえん]の 橋[はし]の上[うえ]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Eki no higashiguchi no kaidan no shita. Passage mein likha hai ke woh station ke east exit ki seedhiyon ke neeche intezaar kar rahe thay.",
      explanationEn: "They waited under the stairs at the station's east exit.",
    },
    {
      id: "n4-rainy-promise-q2",
      question: "どうして 二人[ふたり]の 約束[やくそく]の 時間[じかん]が 合[あ]いませんでしたか。",
      questionEn: "Why did they miss each other at first?",
      options: [
        "電車[でんしゃ]が 二[に]時間[じかん] 止[と]まったからです",
        "駅[えき]の 出口[でぐち]（東口[ひがしぐち]と 西口[にしぐち]）を 間違[まちが]えたからです",
        "傘[かさ]を 家[いえ]に 忘[わす]れて 戻[もど]ったからです",
        "携帯[けいたい]電話[でんわ]が 壊[こわ]れたからです",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Eki no deguchi (higashiguchi to nishiguchi) wo machigaeta kara desu. Ek ne east exit aur doosray ne west exit samajh liya tha.",
      explanationEn: "They confused the east exit and west exit of the station.",
    },
    {
      id: "n4-rainy-promise-q3",
      question: "あとで 二人[ふたり]は なにを しましたか。",
      questionEn: "What did the two do afterward?",
      options: [
        "すぐ 別[べつ]の 電車[でんしゃ]で 帰[かえ]りました",
        "一[ひと]つの 傘[かさ]に 入[はい]って ラーメン屋[や]へ 行[い]きました",
        "本屋[ほんや]で 辞書[じしょ]を 買[か]いました",
        "雨[あめ]が 止[や]むまで ずっと 走[はし]りました",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Hitotsu no kasa ni haitte raamen-ya e ikimashita. Donon ek hi chhatri ke neeche chal kar ramen shop gaye.",
      explanationEn: "They shared one umbrella and walked to a ramen shop.",
    },
  ],
  "n4-midnight-vending": [
    {
      id: "n4-midnight-vending-q1",
      question: "次[つぎ]の日[ひ]の 昼[ひる]、蓮[れん]さんが 同じ[おなじ] 角[かど]へ 行[い]ったとき どうなっていましたか。",
      questionEn: "What happened when Ren returned to that corner the next afternoon?",
      options: [
        "新[あたら]しい お茶[ちゃ]を 十本[じゅっぽん] 買[か]いました",
        "自販機[じはんき]は なく、静[しず]かな 石[いし]の 壁[かべ]しか ありませんでした",
        "最終[さいしゅう]バスが そこに 止[と]まっていました",
        "店[みせ]の 人[ひと]が 鍵[かぎ]を 閉[し]めていました",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Jihanki wa naku, shizuka na ishi no kabe shika arimasen deshita. Agli dopahar wahan vending machine ghayab thi aur sirf patthar ki deewar thi.",
      explanationEn: "The vending machine was gone, leaving only a quiet stone wall.",
    },
    {
      id: "n4-midnight-vending-q2",
      question: "蓮[れん]さんは 夜[よる]に どうやって 家[いえ]へ 帰[かえ]ることにしましたか。",
      questionEn: "Why did Ren decide to walk home that night?",
      options: [
        "最終[さいしゅう]バスに 乗[の]り遅[おく]れたから 歩[ある]いて 帰[かえ]りました",
        "自転車[じてんしゃ]を 友達[ともだち]に 貸[か]したから 歩[ある]きました",
        "タクシーの お金[かね]が なかったからです",
        "天気[てんき]が 悪[わる]かったからです",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Saishuu basu ni noriokureta kara aruite kaerimashita. Aakhri bus chhoot jane ki wajah se paidal chalne ka faisla kiya.",
      explanationEn: "Because he missed the last bus, he walked home.",
    },
    {
      id: "n4-midnight-vending-q3",
      question: "自販機[じはんき]で 買[か]った 「月[つき]のゆず茶[ちゃ]」を 飲[の]むと どうなりましたか。",
      questionEn: "What happened after taking a sip of the Moon Yuzu Tea?",
      options: [
        "甘[あま]くて さわやかな 香[かお]りで 疲[つか]れが 消[き]えました",
        "とても 辛[から]くて 飲[の]めませんでした",
        "冷[つめ]たすぎて お腹[なか]が 痛[いた]くなりました",
        "缶[かん]が 開[あ]きませんでした",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Amakute sawayaka na kaori de tsukare ga kiemashita. Ek ghoont peete hi meethi khushbu se thakan door ho gayi.",
      explanationEn: "Its sweet aroma made his tiredness disappear.",
    },
  ],
  "n4-autumn-sketch": [
    {
      id: "n4-autumn-sketch-q1",
      question: "咲良[さくら]さんは 深[ふか]い 赤[あか]を 作[つく]るために なにを 足[た]すように 言[い]いましたか。",
      questionEn: "What color did Sara suggest adding for deep maple red?",
      options: [
        "少[すこ]し 青[あお]を 足[た]します",
        "少[すこ]し 茶色[ちゃいろ]を 足[た]します",
        "たくさん 白[しろ]を 足[た]します",
        "黒[くろ]だけ 使[つか]います",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Sukoshi chairo wo tashimasu. Sara ne mashwara diya ke surkh rang mein thoda sa bhoora (chairo) rang milayein.",
      explanationEn: "She suggested adding a little brown.",
    },
    {
      id: "n4-autumn-sketch-q2",
      question: "美術部[びじゅつぶ]の みんなは どこで 絵[え]を 描[か]きましたか。",
      questionEn: "Where did the art club members paint?",
      options: [
        "お寺[てら]の 橋[はし]",
        "駅[えき]の ホーム",
        "学校[がっこう]の 体育館[たいいくかん]",
        "川[かわ]の 近くの 工場[こうじょう]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Otera no hashi. Art club ke sab dost mandir ke pul par khizan ke patton ki tasveer banane gaye thay.",
      explanationEn: "They went to a temple bridge surrounded by maple leaves.",
    },
    {
      id: "n4-autumn-sketch-q3",
      question: "来月[らいげつ]の 文化祭[ぶんかさい]で その絵[え]を どうする 予定[よてい]ですか。",
      questionEn: "What do they plan to do with the painting at next month's festival?",
      options: [
        "友達[ともだち]に プレゼントします",
        "学校[がっこう]の 廊下[ろうか]に 飾[かざ]ります",
        "店[みせ]で 売[う]ります",
        "家[いえ]の 机[つくえ]に しまいます",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Gakkou no rouka ni kazarimasu. Agle mahine ke cultural festival mein yeh painting school ke corridor mein lagayi jayegi.",
      explanationEn: "They plan to display it in the school hallway.",
    },
  ],
  "n3-haruka-osaka": [
    {
      id: "n3-haruka-osaka-q1",
      question: "夕方[ゆうがた] 帰[かえ]りの 電車[でんしゃ]に 乗[の]ったとき、ハルカさんは どんな 気持[きも]ちでしたか。",
      questionEn: "How did Haruka feel riding the evening train home?",
      options: [
        "大阪城[おおさかじょう]が 休[やす]みで がっかりしました",
        "初[はじ]めての 一人旅[ひとりたび]で 朝[あさ]より 自信[じしん]が つきました",
        "たこ焼[や]きを 買[か]わなければよかったと 思[おも]いました",
        "道[みち]に 迷[まよ]って 疲[つか]れただけでした",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Hajimete no hitoritabi de asa yori jishin ga tsukimashita. Wapsi ki train mein khidki mein uska chehra subah se zyada pur-aitmaad lag raha tha.",
      explanationEn: "She looked more confident after completing her first solo trip.",
    },
    {
      id: "n3-haruka-osaka-q2",
      question: "難波[なんば]の 喫茶店[きっさてん]で おばあさんは なにを 教[おし]えてくれましたか。",
      questionEn: "What did the elderly woman at the café recommend?",
      options: [
        "おすすめの お土産[みやげ]",
        "京都[きょうと]の バス停[てい]",
        "電車[でんしゃ]の 切符[きっぷ]の 買[か]い方[かた]",
        "大阪[おおさか]の ホテル",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Osusume no omiyage. Cafe mein barabar baithi buzurg khatoon ne unko behtareen tohfe (omiyage) bataye.",
      explanationEn: "She recommended local souvenirs.",
    },
    {
      id: "n3-haruka-osaka-q3",
      question: "この文章[ぶんしょう]の 内容[ないよう]と 合[あ]っている ものは どれですか。",
      questionEn: "Which statement matches the passage?",
      options: [
        "京都[きょうと]から 大阪[おおさか]まで 新快速[しんかいそく]で 三時間[さんじかん] かかりました",
        "大阪城[おおさかじょう]の 最上階[さいじょうかい]から 町[まち]と 公園[こうえん]が 見[み]えました",
        "難波[なんば]の 通[とお]りは 人[ひと]がいなくて 静[しず]かでした",
        "たこ焼[や]きは 冷[つめ]たくて 固[かた]かったです",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Oosaka-jou no saijoukai kara machi to kouen ga miemashita. Qilay ki oopri manzil se poora shehar aur park ek nazar mein dikhayi diya.",
      explanationEn: "From the top floor of Osaka Castle, she had a panoramic view of the city and park.",
    },
  ],
  "n3-correct-folding": [
    {
      id: "n3-correct-folding-q1",
      question: "先輩[せんぱい]の 佐藤[さとう]さんは 浴衣[ゆかた]の たたみ方[かた]について なんと アドバイスしましたか。",
      questionEn: "What advice did Sato give about folding yukata?",
      options: [
        "力[ちから]を 抜[ぬ]いて 布[ぬの]の 縫[ぬ]い目[め]に 沿[そ]って たたむこと",
        "できるだけ 急[いそ]いで 強[つよ]く 押[お]すこと",
        "アイロンを 毎回[まいかい] 二回[にかい] かけること",
        "袖[そで]を 折[お]らないで 置[お]くこと",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Chikara wo nuite nuno no nuime ni sotte tatamu koto. Sato ne bataya ke zyada zor na lagayein aur kapde ki silayi ke saath aaram se haath chalayein.",
      explanationEn: "Use less force and glide fingertips along the fabric seams.",
    },
    {
      id: "n3-correct-folding-q2",
      question: "アオイさんは 仕事[しごと]の 後[あと] なにを しましたか。",
      questionEn: "What did Aoi do after her shift?",
      options: [
        "十分[じゅっぷん] 残[のこ]って 何度[なんど]も 練習[れんしゅう]を 続[つづ]けました",
        "すぐ 家[いえ]に 帰[かえ]って 寝[ね]ました",
        "友達[ともだち]と 商店街[しょうてんがい]で 食事[しょくじ]しました",
        "旅館[りょかん]の 仕事[しごと]を 辞[や]めました",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Juppun nokotte nando mo renshuu wo tsuzukemashita. Shift ke baad woh roz 10 minute ruk kar baar baar mashq karti rahi.",
      explanationEn: "She stayed 10 minutes after shift to practice repeatedly.",
    },
    {
      id: "n3-correct-folding-q3",
      question: "一週間[いっしゅうかん]後[ご]、海外[かいがい]からの お客[きゃく]さんは 浴衣[ゆかた]を 見[み]て どう 反応[はんのう]しましたか。",
      questionEn: "How did the overseas guest react a week later?",
      options: [
        "しわが 多[おお]いと 注意[ちゅうい]しました",
        "「芸術[げいじゅつ]みたい」と 感心[かんしん]してくれました",
        "別[べつ]の 部屋[へや]に 変[か]えてほしいと 言[い]いました",
        "サイズを 聞[き]きました",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: 'Geijutsu mitai' to kanshin shite kuremashita. Ek hafte baad mehmaan ne teh shuda yukata dekh kar tareef ki ke yeh fun-para (art) lagta hai.",
      explanationEn: "The guest admired the folded yukata, saying it looked like art.",
    },
  ],
  "n3-mist-signals": [
    {
      id: "n3-mist-signals-q1",
      question: "霧[きり]の 朝[あさ]に 聞こえてきた アナウンスは だれの 声[こえ]でしたか。",
      questionEn: "Whose voice was heard in the misty radio announcement?",
      options: [
        "大阪[おおさか]の ラジオDJ",
        "昔[むかし] 駅員[えきいん]だった 蓮[れん]さんの 祖父[そふ]",
        "京都[きょうと]の 天気[てんき]予報士[よほうし]",
        "新幹線[しんかんせん]の 運転士[うんてんし]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Mukashi ekiin datta Ren-san no sofu. Record ki gayi 1964 ki aawaz sun kar Ren ke dada ne kaha ke yeh unki jawani ki aawaz hai.",
      explanationEn: "It was Ren's grandfather's voice from 1964 when he worked as a station attendant.",
    },
    {
      id: "n3-mist-signals-q2",
      question: "どうして 古[ふる]い 音声[おんせい]が 残[のこ]っていたと わかりましたか。",
      questionEn: "Why did the old audio echo remain there?",
      options: [
        "誰[だれ]かが 毎日[まいにち] テープを 流[なが]していたからです",
        "湿[しめ]った 霧[きり]の 層[そう]と 湖[みずうみ]の 地形[ちけい]による 反射[はんしゃ]現象[げんしょう]だったからです",
        "トンネルの 中[なか]に 古[ふる]い スピーカーが あったからです",
        "ヘッドホンが 壊[こわ]れていたからです",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Kiri no sou to mizuumi no chikei ni yoru hansha genshou datta kara desu. Data ke tajziye se pata chala ke nami wali dhund aur jheel ki banawat ne radio waves ko reflect kiya tha.",
      explanationEn: "Analysis showed humid fog layers and the lake terrain reflected the old broadcast.",
    },
    {
      id: "n3-mist-signals-q3",
      question: "この現象[げんしょう]は いつ 計器[けいき]に 現[あらわ]れましたか。",
      questionEn: "When did the strange waveform appear on the meters?",
      options: [
        "濃[こ]い 霧[きり]が 湖[みずうみ]を 覆[おお]う 朝[あさ]だけ",
        "真夏[まなつ]の 晴[は]れた 昼[ひる]だけ",
        "大雪[おおゆき]の 夜[よる]だけ",
        "毎週[まいしゅう] 水曜日[すいようび]の 夕方[ゆうがた]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Koi kiri ga mizuumi wo oou asa dake. Sirf un subahon mein jab gehri dhund jheel ko dhank leti thi, yeh waveform nazar aata tha.",
      explanationEn: "Only on mornings when thick fog covered the lake.",
    },
  ],
  "n3-waterfall-keeper": [
    {
      id: "n3-waterfall-keeper-q1",
      question: "村人[むらびと]たちは 毎年[まいとし] 十月[じゅうがつ]に なにを しますか。",
      questionEn: "What do the villagers do every October?",
      options: [
        "滝[たき]へ 続[つづ]く 赤[あか]い 橋[はし]を 点検[てんけん]・修理[しゅうり]します",
        "村[むら]の お祭[まつ]りで 花火[はなび]を 上げます",
        "山[やま]の 木[き]を 全部[ぜんぶ] 切[き]ります",
        "東京[とうきょう]へ 旅行[りょこう]に 行[い]きます",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Taki e tsuzuku akai hashi wo tenken / shuuri shimasu. Har saal October mein gaon wale aabshar ki taraf jane wale surkh pul ki jaanch aur marammat karte hain.",
      explanationEn: "They inspect and repair the red wooden bridge leading to the waterfall.",
    },
    {
      id: "n3-waterfall-keeper-q2",
      question: "慎也[しんや]さんは どのくらい ぶりに 村[むら]へ 手伝[てつだ]いに 戻[もど]りましたか。",
      questionEn: "After how long did Shinya return to the village to help?",
      options: [
        "三年[さんねん]ぶり",
        "一[いっ]か月[げつ]ぶり",
        "十年[じゅうねん]ぶり",
        "先週[せんしゅう]も 来[き]ました",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Sannen-buri. Tokyo ki university jane ke baad Shinya teen saal baad madad karne gaon wapas aaya.",
      explanationEn: "He returned for the first time in three years.",
    },
    {
      id: "n3-waterfall-keeper-q3",
      question: "慎也[しんや]さんは 滝[たき]を 守[まも]る 理由[りゆう]を どう 理解[りかい]しましたか。",
      questionEn: "What did Shinya understand about protecting the waterfall and bridge?",
      options: [
        "古[ふる]い 習慣[しゅうかん]は もう 必要[ひつよう]ないと思[おも]いました",
        "自然[しぜん]と 人[ひと]の 暮[く]らしを 未来[みらい]へ つなぐ 大切[たいせつ]な 仕事[しごと]だと 気[き]づきました",
        "観光客[かんこうきゃく]から お金[かね]を 取[と]るためだと 思[おも]いました",
        "橋[はし]を コンクリートに 変[か]えるべきだと 思[おも]いました",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Shizen to hito no kurashi wo mirai e tsunagu taisetsu na shigoto da to kizukimashita. Usay ehsaas hua ke yeh fitrat aur insani zindagi ko aane wale kal se jodne ka ahem kaam hai.",
      explanationEn: "He realized it connects nature and villagers' lives for future generations.",
    },
  ],
  "n5-bento-lunch": [
    {
      id: "n5-bento-lunch-q1",
      question: "ゆきさんは だれと 手作[てづく]りの お弁当[べんとう]を 食[た]べましたか。",
      questionEn: "Who did Yuki eat her homemade bento with?",
      options: [
        "友達[ともだち]の さくらさん",
        "お母[かあ]さん",
        "数学[すうがく]の 先生[せんせい]",
        "一人[ひとり]で 図書館[としょかん]で",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Tomodachi no Sakura-san. Passage ke mutabiq dopahar ke break mein Yuki ne apni dost Sakura ke saath bagh ki bench par baith kar bento khaya.",
      explanationEn: "She ate with her friend Sakura on a courtyard bench.",
    },
    {
      id: "n5-bento-lunch-q2",
      question: "お弁当[べんとう]の 中[なか]に なにが 入[はい]っていましたか。",
      questionEn: "What was inside the bento box?",
      options: [
        "卵焼[たまごや]き、おにぎり、小[ちい]さな トマト",
        "カレーライスと うどん",
        "アイスクリームと ケーキ",
        "サンドイッチと 牛乳[ぎゅうにゅう]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Tamagoyaki, onigiri, chiisana tomato. Passage mein likha hai ke bento mein ande ki dish (tamagoyaki), chawal ke ball (onigiri) aur chhotay tamatar thay.",
      explanationEn: "Rolled omelet, rice balls, and cherry tomatoes.",
    },
    {
      id: "n5-bento-lunch-q3",
      question: "ゆきさんは いつ お弁当[べんとう]を 作[つく]りましたか。",
      questionEn: "When did Yuki make the bento?",
      options: [
        "今朝[けさ] 六時[ろくじ]に 起[お]きて 作[つく]りました",
        "昨日[きのう]の 夜[よる] コンビニで 買[か]いました",
        "昼休[ひるやす]みに 学校[がっこう]で 作[つく]りました",
        "駅[えき]の そばで 買[か]いました",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Kesa rokuji ni okite tsukurimashita. Woh aaj subah 6 baje uth kar khud bento bana kar layi thi.",
      explanationEn: "She woke up at 6 a.m. that morning to prepare it.",
    },
  ],
  "n5-sunday-cycling": [
    {
      id: "n5-sunday-cycling-q1",
      question: "私[わたし]は 橋[はし]の 下[した]で なにを 飲[の]みましたか。",
      questionEn: "What did the narrator drink under the bridge?",
      options: [
        "冷[つめ]たい 緑茶[りょくちゃ]",
        "ホットコーヒー",
        "温かい 味噌汁[みそしる]",
        "オレンジジュース",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Tsumetai ryokucha. Pul ke neeche saaye mein aaram karte hue thandi sabz chai (cold green tea) pi.",
      explanationEn: "They drank cold green tea while resting in the shade.",
    },
    {
      id: "n5-sunday-cycling-q2",
      question: "自転車[じてんしゃ]で どこを 走[はし]りましたか。",
      questionEn: "Where did they ride their bicycle?",
      options: [
        "鴨川[かもがわ]の 横[よこ]の 道[みち]",
        "駅[えき]の 中[なか]",
        "にぎやかな デパートの前[まえ]",
        "学校[がっこう]の 教室[きょうしつ]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Kamogawa no yoko no michi. Itwar ki subah Kamo darya ke kinare wali sarak par cycle chalayi.",
      explanationEn: "Along the path beside the Kamo River.",
    },
    {
      id: "n5-sunday-cycling-q3",
      question: "走[はし]っているとき だれに 会[あ]いましたか。",
      questionEn: "Who did they see along the path?",
      options: [
        "犬[いぬ]と 散歩[さんぽ]する 人[ひと]や ジョギングする 人[ひと]",
        "バスを 待[ま]つ 会社員[かいしゃいん]",
        "教室[きょうしつ]で 勉強[べんきょう]する 生徒[せいと]",
        "荷物[にもつ]を 運[はこ]ぶ 運転手[うんてんしゅ]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Inu to sanpo suru hito ya jogingu suru hito. Raste mein kutte ke saath sair karne walay aur jogging karne walay log mile.",
      explanationEn: "People walking dogs and jogging.",
    },
  ],
  "n4-shinkansen-window": [
    {
      id: "n4-shinkansen-window-q1",
      question: "そらさんは どうして E席[せき]を 予約[よやく]しましたか。",
      questionEn: "Why did Sora reserve Seat E?",
      options: [
        "富士山[ふじさん]が きれいに 見[み]える 窓側[まどがわ]の 席[せき]だからです",
        "トイレに 一番[いちばん] 近[ちか]い 席[せき]だからです",
        "切符[きっぷ]が 一番[いちばん] 安[やす]かったからです",
        "荷物[にもつ]を たくさん 置[お]けるからです",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Fujisan ga kirei ni mieru madogawa no seki dakara desu. Tokyo se Kyoto jaate waqt Seat E khidki wali seat hoti hai jahan se Mount Fuji saaf dikhta hai.",
      explanationEn: "Because Seat E is the window seat with a clear view of Mount Fuji.",
    },
    {
      id: "n4-shinkansen-window-q2",
      question: "新幹線[しんかんせん]は どの 区間[くかん]を 走[はし]っていますか。",
      questionEn: "Which route did Sora take?",
      options: [
        "東京[とうきょう]から 京都[きょうと]まで",
        "大阪[おおさか]から 福岡[ふくわ]まで",
        "札幌[さっぽろ]から 仙台[せんだい]まで",
        "京都[きょうと]から 鎌倉[かまくら]まで",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Toukyou kara Kyouto made. Passage ke shuru mein likha hai ke Sora subah 8 baje Tokyo se Kyoto jane wali bullet train par sawar hue.",
      explanationEn: "From Tokyo to Kyoto.",
    },
    {
      id: "n4-shinkansen-window-q3",
      question: "そらさんは どんな 富士山[ふじさん]を 見[み]ることが できましたか。",
      questionEn: "What kind of Mount Fuji did Sora get to see?",
      options: [
        "雲[くも]が 一[ひと]つもない 空[そら]と 白[しろ]い 雪[ゆき]の 富士山[ふじさん]",
        "霧[きり]に 隠[かく]れて 見[み]えない 富士山[ふじさん]",
        "夜[よる]の 真[ま]っ暗[くら]な 山[やま]",
        "雨[あめ]の 中[なか]の 小[ちい]さな 山[やま]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Kumo ga hitotsu mo nai sora to shiroi yuki no Fujisan. Baghair badalon ke neelay aasman ke neeche barf se dhaka Mount Fuji nazar aaya.",
      explanationEn: "Snow-capped Mount Fuji under a completely cloudless sky.",
    },
  ],
  "n4-lost-umbrella": [
    {
      id: "n4-lost-umbrella-q1",
      question: "健[けん]さんは 青[あお]い 傘[かさ]を 返[かえ]すとき みゆさんに どう お礼[れい]を 言[い]いましたか。",
      questionEn: "How did Ken thank Miyu when returning her blue umbrella?",
      options: [
        "缶[かん]コーヒーを 二本[にほん] 買[か]って 渡[わた]しました",
        "大[おお]きい 花束[はなたば]を あげました",
        "新[あたら]しい 傘[かさ]を 三本[さんぼん] 買[か]いました",
        "なにも 言[い]わないで 置[お]いていきました",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Kan koohii wo nihon katte watashimashita. Chhatri wapas karte waqt Ken ne shukriya ke taur par do canned coffee khareed kar diye.",
      explanationEn: "He bought two cans of coffee as a thank-you.",
    },
    {
      id: "n4-lost-umbrella-q2",
      question: "どうして 健[けん]さんは 図書館[としょかん]の 前[まえ]で 困[こま]っていましたか。",
      questionEn: "Why was Ken in trouble outside the library?",
      options: [
        "急[きゅう]に 雨[あめ]が 降[ふ]ったのに 傘[かさ]を 持[も]っていなかったからです",
        "図書館[としょかん]の 鍵[かぎ]を なくしたからです",
        "バスに 乗[の]り遅[おく]れたからです",
        "財布[さいふ]を 落[お]としたからです",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Kyuu ni ame ga futta noni kasa wo motte inakatta kara desu. Library se nikalte waqt achanak tez barish shuru ho gayi aur uske paas chhatri nahi thi.",
      explanationEn: "Rain started suddenly and he had no umbrella.",
    },
    {
      id: "n4-lost-umbrella-q3",
      question: "次[つぎ]の 日[ひ]、二人[ふたり]は どう なりましたか。",
      questionEn: "What happened the next day?",
      options: [
        "一緒[いっしょ]に コーヒーを 飲[の]みながら テストの 話[はなし]をして 仲良[なかよ]くなりました",
        "雨[あめ]が 降[ふ]って 会[あ]えませんでした",
        "図書館[としょかん]が 休[やす]みでした",
        "別[べつ]の 町[まち]へ 引[ひ]っ越[こ]しました",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Issho ni koohii wo nominagara tesuto no hanashi wo shite nakayoku narimashita. Donon ne saath coffee pee kar imtehan par baat ki aur achhe dost ban gaye.",
      explanationEn: "They chatted over coffee and became friends.",
    },
  ],
  "n3-starlight-observatory": [
    {
      id: "n3-starlight-observatory-q1",
      question: "山[やま]の 観測所[かんそくじょ]から 天[てん]の川[がわ]が よく 見[み]えた 理由[りゆう]は なんですか。",
      questionEn: "Why was the Milky Way clearly visible from the mountain deck?",
      options: [
        "町[まち]の 明[あ]かりから 離[はな]れていて、空気[くうき]が とても 澄[す]んでいたからです",
        "山[やま]の 上[うえ]に 大[おお]きい ライトが あったからです",
        "望遠鏡[ぼうえんきょう]を 買[か]ったからです",
        "昼[ひる]の 二時[にじ]だったからです",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Machi no akari kara hanarete ite, kuuki ga totemo sunde ita kara desu. Shehar ki roshniyon se door aur saaf hawa ki wajah se kahkashan saaf nazar aayi.",
      explanationEn: "It was far from city lights and the mountain air was crystal clear.",
    },
    {
      id: "n3-starlight-observatory-q2",
      question: "観測所[かんそくじょ]へ 登[のぼ]る 途中[とちゅう]は どうでしたか。",
      questionEn: "What was the climb up to the observatory like?",
      options: [
        "道[みち]が 暗[くら]くて 寒[さむ]かったので 少し 不安[ふあん]でした",
        "店[みせ]が たくさん あって にぎやかでした",
        "暑[あつ]くて 汗[あせ]が 止[と]まりませんでした",
        "電車[でんしゃ]で すぐ 着[つ]きました",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Michi ga kurakute samukatta node sukoshi fuan deshita. Rasta andhera aur thanda tha isliye shuru mein thodi bechaini mehsoos hui.",
      explanationEn: "The path was dark and cold, making them slightly uneasy at first.",
    },
    {
      id: "n3-starlight-observatory-q3",
      question: "最後[さいご]に どんな 気持[きも]ちに なりましたか。",
      questionEn: "How did they feel at the end?",
      options: [
        "日常[にちじょう]の 小[ちい]さな 悩[なや]みが 小[ちい]さく 思[おも]えて 心[こころ]が 軽[かる]くなりました",
        "寒[さむ]すぎて すぐ 山[やま]を 下[お]りました",
        "星[ほし]が 一[ひと]つも 見[み]えず 残念[ざんねん]でした",
        "カメラを 忘[わす]れて 怒[おこ]りました",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Nichijou no chiisana nayami ga chiisaku omoete kokoro ga karuku narimashita. Itne saare sitare dekh kar rozmarra ki chhoti fikrein halki lagne lagin.",
      explanationEn: "Everyday worries felt small and their heart grew lighter.",
    },
  ],
  "n3-first-presentation": [
    {
      id: "n3-first-presentation-q1",
      question: "ビラルさんは 朝礼[ちょうれい]の スピーチで どんな テーマを 選[えら]びましたか。",
      questionEn: "What topic did Bilal choose for his morning speech?",
      options: [
        "母国[ぼこく]の お茶[ちゃ]文化[ぶんか]と 京都[きょうと]の 抹茶[まっちゃ]の 共通点[きょうつうてん]",
        "会社[かいしゃ]の 売上[うりあげ]データの グラフ",
        "東京[とうきょう]の 天気[てんき]予報[よほう]",
        "日本[にほん]の 電車の 乗り方[のりかた]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Bokoku no ocha bunka to Kyouto no matcha no kyoutsuuten. Bilal ne apne mulk ki chai ki riwayat aur Kyoto ki matcha mein milti julti baatein chuni.",
      explanationEn: "He compared his homeland's tea hospitality with Kyoto matcha.",
    },
    {
      id: "n3-first-presentation-q2",
      question: "スピーチの 前[まえ]に、ビラルさんは なにを 心配[しんぱい]していましたか。",
      questionEn: "What did Bilal worry about before the speech?",
      options: [
        "発音[はつおん]が 通[つう]じるか 心配[しんぱい]して 何度[なんど]も 練習[れんしゅう]しました",
        "時間[じかん]に 遅[おく]れるかと 思[おも]って 走[はし]りました",
        "パソコンが 動[うご]かなくなりました",
        "部屋[へや]に だれも 来[き]ませんでした",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Hatsuon ga tsuujiru ka shinpai shite nando mo renshuu shimashita. Usay fikr thi ke uska talaffuz sab ko samajh aayega ya nahi, isliye bar bar mashq ki.",
      explanationEn: "He worried about pronunciation and practiced aloud many times.",
    },
    {
      id: "n3-first-presentation-q3",
      question: "スピーチの あと、社員[しゃいん]たちは なんと 言[い]いましたか。",
      questionEn: "What did coworkers say after his speech?",
      options: [
        "「ぜひ 今度[こんど] お茶[ちゃ]を 飲[の]みましょう」と 誘[さそ]ってくれました",
        "「もっと 短[みじか]く 話[はな]してください」と 言[い]いました",
        "「英語[えいご]で 話[はな]したほうが いいです」と 言[い]いました",
        "なにも 言[い]いませんでした",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: 'Zehi kondo ocha wo nomimashou' to sasotte kuremashita. Dopahar ke waqfay mein kai sathiyon ne saath chai peene ki dawat di.",
      explanationEn: "Several coworkers invited him to have tea together sometime.",
    },
  ],
};
