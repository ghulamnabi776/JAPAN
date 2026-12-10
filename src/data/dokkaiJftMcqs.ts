import type { DokkaiMcq } from "../types/studio";

export const HANDCRAFTED_JFT_MCQS: Record<string, DokkaiMcq[]> = {
  "n5-tea-journey": [
    {
      id: "n5-tea-journey-q1",
      question: "燃[も]える ゴミは 何曜日[なんようび]に 出[だ]しますか。",
      questionEn: "On which days do you put out burnable garbage?",
      options: [
        "水曜日[すいようび]と 日曜日[にちようび]",
        "月曜日[げつようび]と 木曜日[もくようび]",
        "火曜日[かようび]と 金曜日[きんようび]",
        "毎日[まいにち]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Getsuyoubi to Mokuyoubi (Monday aur Thursday). Notice mein likha hai ke jalne wala kachra Peer aur Jumerat ko nikalna hai.",
      explanationEn: "Burnable garbage is collected on Mondays and Thursdays.",
    },
    {
      id: "n5-tea-journey-q2",
      question: "ゴミは 朝[あさ] 何時[なんじ]までに 出[だ]さなければなりませんか。",
      questionEn: "By what time in the morning must the garbage be taken out?",
      options: [
        "午前[ごぜん] 七時[しちじ]まで",
        "午前[ごぜん] 八時[はちじ]まで",
        "午前[ごぜん] 十時[じゅうじ]まで",
        "午後[ごご] 三時[さんじ]まで",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Gozen hachiji made (subah 8 baje tak). Notice ke mutabiq subah 8:00 AM se pehle nikalna zaroori hai.",
      explanationEn: "Garbage must be put out before 8:00 a.m.",
    },
    {
      id: "n5-tea-journey-q3",
      question: "ペットボトルは どう しますか。",
      questionEn: "What must you do with plastic bottles?",
      options: [
        "燃[も]える ゴミの 袋[ふくろ]に 入[い]れます",
        "黒[くろ]い 袋[ふくろ]に 入[い]れて 夜[よる] 出[だ]します",
        "水[みず]で 洗[あら]って、水曜日[すいようび]に 出[だ]します",
        "部屋の 中[なか]に ずっと 置[お]きます",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Mizu de aratte, Suiyoubi ni dashimasu. Plastic bottles ko pani se dho kar Budh ke din alag se nikalna hai.",
      explanationEn: "Rinse plastic bottles with water and put them out on Wednesday.",
    },
  ],
  "n5-morning-shrine": [
    {
      id: "n5-morning-shrine-q1",
      question: "明日[あした]の ミーティングは 何時[なんじ]から 始[はじ]まりますか。",
      questionEn: "What time does tomorrow's meeting start?",
      options: [
        "午前[ごぜん] 九時[くじ]",
        "午前[ごぜん] 十時[じゅうじ]",
        "午前[ごぜん] 十時[じゅうじ]半[はん]",
        "午後[ごご] 一時[いちじ]",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Gozen juuji-han (10:30 AM). Message mein bataya gaya hai ke meeting 10 baje se badal kar 10:30 kar di gayi hai.",
      explanationEn: "The meeting was moved from 10:00 to 10:30 a.m.",
    },
    {
      id: "n5-morning-shrine-q2",
      question: "ミーティングは どの 部屋[へや]で しますか。",
      questionEn: "Which room is the meeting held in?",
      options: [
        "一階[いっかい]の ロビー",
        "二階[にかい]の 会議室[かいぎしつ]",
        "三階[さんがい]の 第[だい]二[に]会議室[かいぎしつ]",
        "食堂[しょくどう]",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Sangai no Daini Kaigishitsu. Message mein likha hai ke teesri manzil ke Conference Room 2 mein jana hai.",
      explanationEn: "It will be held in Meeting Room 2 on the 3rd floor.",
    },
    {
      id: "n5-morning-shrine-q3",
      question: "山本[やまもと]さんは なにを 持[も]って 来[く]るように 言[い]いましたか。",
      questionEn: "What did Yamamoto ask the reader to bring?",
      options: [
        "パスポートと 傘[かさ]",
        "ノートと ペン",
        "お弁当[べんとう]と 水[みず]",
        "パソコンの ケーブル",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Nooto to pen. Message ke aakhir mein likha hai ke notebook aur pen saath le kar aayein.",
      explanationEn: "Please bring a notebook and a pen.",
    },
  ],
  "n5-station-cafe": [
    {
      id: "n5-station-cafe-q1",
      question: "日本語[にほんご]教室[きょうしつ]は 週[しゅう]に 何回[なんかい] ありますか。",
      questionEn: "How many times a week is the Japanese class held?",
      options: [
        "週[しゅう]に 一回[いっかい]（土曜日[どようび]だけ）",
        "週[しゅう]に 二回[にかい]（水曜日[すいようび]と 土曜日[どようび]）",
        "毎日[まいにち]",
        "月[つき]に 一回[いっかい]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Shuu ni nikai (Suiyoubi to Doyoubi). Flyer mein Budh aur Hafte ka din likha hai.",
      explanationEn: "Classes run twice a week on Wednesdays and Saturdays.",
    },
    {
      id: "n5-station-cafe-q2",
      question: "この 教室[きょうしつ]の お金[かね]（参加費[さんかひ]）は いくらですか。",
      questionEn: "How much is the participation fee for this class?",
      options: [
        "五百円[ごひゃくえん]",
        "千円[せんえん]",
        "無料[むりょう]（ゼロ円[えん]）",
        "二千円[にせんえん]",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Muryou (Free / 0 yen). Sirf textbook ki keemat alag ho sakti hai ya class bilkul muft hai.",
      explanationEn: "The class itself is free of charge.",
    },
    {
      id: "n5-station-cafe-q3",
      question: "だれが この 教室[きょうしつ]に 入[はい]ることが できますか。",
      questionEn: "Who is eligible to join this class?",
      options: [
        "中学生[ちゅうがくせい]だけ",
        "この 市[し]に 住[す]んでいる人[ひと]や 働[はたら]いている人[ひと]",
        "東京[とうきょう]から 旅行[りょこう]で 来[き]た人[ひと]",
        "先生[せんせい]の 家族[かぞく]だけ",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Kono shi ni sunde iru hito ya hataraite iru hito (jo is shehar mein rehte ya kaam karte hain).",
      explanationEn: "People living or working in this city can join.",
    },
  ],
  "n5-thousand-gates": [
    {
      id: "n5-thousand-gates-q1",
      question: "西口[にしぐち]の エレベーターは いつ 使[つか]えませんか。",
      questionEn: "When can the West Exit elevator NOT be used?",
      options: [
        "十月[じゅうがつ]一日[ついたち]から 五日[いつか]まで",
        "十月[じゅうがつ]十日[とおか]から 十二日[じゅうににち]まで",
        "十一月[じゅういちがつ]の一ヶ月[いっかげつ]",
        "毎日[まいにち] 夜[よる]だけ",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Juugatsu tooka kara juuninichi made (10 October se 12 October tak repair kaam chalega).",
      explanationEn: "It will be closed for repairs from October 10 to October 12.",
    },
    {
      id: "n5-thousand-gates-q2",
      question: "エレベーターが 使[つか]えない とき、どう しますか。",
      questionEn: "What should passengers do while the elevator is out of service?",
      options: [
        "電車[でんしゃ]に 乗[の]らないで 帰[かえ]ります",
        "階段[かいだん]か 東口[ひがしぐち]の エレベーターを 使[つか]います",
        "バスで 次の 駅[えき]へ 行[い]きます",
        "駅員[えきいん]の 部屋[へや]で 待[ま]ちます",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Kaidan ka Higashiguchi no erebeetaa wo tsukaimasu (seedhiyan ya East Exit ka elevator istemal karein).",
      explanationEn: "Use the stairs or the East Exit elevator instead.",
    },
    {
      id: "n5-thousand-gates-q3",
      question: "電車[でんしゃ]は この 三日間[みっかかん] どう なりますか。",
      questionEn: "What happens to the trains during these three days?",
      options: [
        "全部[ぜんぶ] 止[と]まります",
        "いつもどおり 動[うご]きます",
        "夜[よる]だけ 動[うご]きません",
        "切符[きっぷ]が 高[たか]くなります",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Itsumodoori ugokimasu (trains rozana ke mutabiq chalti rahengi).",
      explanationEn: "Trains will run normally as usual.",
    },
  ],
  "n5-bento-lunch": [
    {
      id: "n5-bento-lunch-q1",
      question: "私[わたし]は どうして 夕方[ゆうがた] 七時[しちじ]ごろ スーパーへ 行[い]きましたか。",
      questionEn: "Why did the narrator go to the supermarket around 7:00 p.m.?",
      options: [
        "友達[ともだち]と 会[あ]うため",
        "仕事[しごと]の 帰[かえ]りに 晩[ばん]ごはんを 買[か]うため",
        "アルバイトを 始[はじ]めるため",
        "雨[あめ]が 降[ふ]っていたから",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Shigoto no kaeri ni bangohan wo kau tame (kaam se wapas aate waqt raat ka khana khareedne ke liye).",
      explanationEn: "They stopped on the way home from work to buy dinner.",
    },
    {
      id: "n5-bento-lunch-q2",
      question: "パンと サラダの 箱[はこ]に どんな シールが 貼[は]ってありましたか。",
      questionEn: "What kind of sticker was on the bread and salad box?",
      options: [
        "「無料[むりょう]」の シール",
        "「三十[さんじゅう]パーセント引[び]き」の シール",
        "「新商品[しんしょうひん]」の シール",
        "「辛[から]い」の シール",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Sanjuu paasento biki (30% discount) ka sticker laga tha, isliye khana sasta mil gaya.",
      explanationEn: "They had 30% discount stickers on them.",
    },
    {
      id: "n5-bento-lunch-q3",
      question: "スーパーの 袋[ふくろ]（レジ袋[ぶくろ]）は どう しましたか。",
      questionEn: "What happened with the shopping bag at checkout?",
      options: [
        "自分[じぶん]の バッグ（エコバッグ）を 使[つか]いました",
        "袋[ふくろ]を 五[いつ]つ 買[か]いました",
        "店員[てんいん]さんが タダで くれました",
        "手[て]に 持[も]って 走[はし]りました",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Jibun no baggu (eco-bag) wo tsukaimashita. Plastic bag ke 5 yen bachane ke liye apna thaila istemal kiya.",
      explanationEn: "They used their own eco-bag to avoid paying 5 yen for a plastic bag.",
    },
  ],
  "n5-sunday-cycling": [
    {
      id: "n5-sunday-cycling-q1",
      question: "図書館[としょかん]の カードを 作[つく]る とき、なにが 必要[ひつよう]ですか。",
      questionEn: "What is required to make a library card?",
      options: [
        "パスポートの コピーだけ",
        "住所[じゅうしょ]が 分[わ]かるもの（在留[ざいりゅう]カードや 保険証[ほけんしょう]など）",
        "学校[がっこう]の ノート",
        "五百円[ごひゃくえん]の お金[かね]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Juusho ga wakaru mono (Zairyuu Card ya Hokenshou waghaira jis par pata likha ho).",
      explanationEn: "You need an ID showing your address, such as a residence card or insurance card.",
    },
    {
      id: "n5-sunday-cycling-q2",
      question: "一[ひと]人[り]で 本[ほん]を 何冊[なんさつ]まで 借[か]りられますか。",
      questionEn: "Up to how many books can one person borrow at a time?",
      options: [
        "二冊[にさつ]まで",
        "五冊[ごさつ]まで",
        "十冊[じゅっさつ]まで",
        "二十冊[にじゅっさつ]まで",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Jussatsu made (10 books tak) do hafte ke liye udhar le sakte hain.",
      explanationEn: "You can borrow up to 10 books for two weeks.",
    },
    {
      id: "n5-sunday-cycling-q3",
      question: "図書館[としょかん]が 休[やす]みの 日[ひ]に 本[ほん]を 返[かえ]したい ときは どう しますか。",
      questionEn: "What should you do if you want to return books on a day the library is closed?",
      options: [
        "次[つぎ]の 月[つき]まで 待[ま]ちます",
        "入口[いりぐち]の 横[よこ]の 返却[へんきゃく]ポストに 入[い]れます",
        "郵便局[ゆうびんきょく]から 送[おく]ります",
        "友[とも]だちに あげます",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Iriguchi no yoko no henkyaku posuto ni iremasu (darwaze ke sath bane book-return box mein daal dein).",
      explanationEn: "Put them into the return box beside the entrance.",
    },
  ],

  "n4-to-mount-fuji": [
    {
      id: "n4-to-mount-fuji-q1",
      question: "高橋[たかはし]さんは どうして シフトを 代[か]わってほしいのですか。",
      questionEn: "Why does Takahashi want someone to swap shifts?",
      options: [
        "旅行[りょこう]に 行[い]くから",
        "急[きゅう]に 市役所[しやくしょ]へ 行[い]かなければならないから",
        "電車[でんしゃ]が 止[と]まったから",
        "かぜを ひいたから",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Kyuu ni shiyakusho e ikanakereba naranai kara (achanak city hall jana zaroori ho gaya hai).",
      explanationEn: "Because they suddenly need to go to City Hall.",
    },
    {
      id: "n4-to-mount-fuji-q2",
      question: "高橋[たかはし]さんが 代[か]わってほしいのは いつですか。",
      questionEn: "Which shift does Takahashi want covered?",
      options: [
        "金曜日[きんようび]の 午後[ごご] 五時[ごじ]から 九時[くじ]まで",
        "土曜日[どようび]の 午前[ごぜん] 十時[じゅうじ]から 午後[ごご] 二時[にじ]まで",
        "日曜日[にちようび]の 朝[あさ] 九時[くじ]から",
        "来週[らいしゅう]の 火曜日[かようび]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Kinyoubi no gogo goji kara kuji made (Jummah shaam 5 se raat 9 baje tak).",
      explanationEn: "Friday from 5:00 p.m. to 9:00 p.m.",
    },
    {
      id: "n4-to-mount-fuji-q3",
      question: "代[か]わることが できる 場合[ばあい]、リーさんは いつまでに 返事[へんじ]を しますか。",
      questionEn: "By when should Lee reply if able to swap?",
      options: [
        "今夜[こんや]の 九時[くじ]まで",
        "明日[あした]の 昼[ひる]の 十二時[じゅうにじ]まで",
        "金曜日[きんようび]の 夕方[ゆうがた]",
        "来週[らいしゅう]の 月曜日[げつようび]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Ashita no hiru no juuniji made (kal dopehar 12 baje tak jawab dein taake manager ko bataya ja sake).",
      explanationEn: "By 12:00 p.m. tomorrow so the manager can be informed.",
    },
  ],
  "n4-rainy-promise": [
    {
      id: "n4-rainy-promise-q1",
      question: "工場[こうじょう]に 入[はい]る 前[まえ]に かならず しなければならない ことは 何[なん]ですか。",
      questionEn: "What must always be done before entering the factory floor?",
      options: [
        "携帯電話[けいたいでんわ]で 電話[でんわ]する",
        "帽子[ぼうし]と 安全[あんぜん]ぐつを 身[み]につけ、手[て]を 洗[あら]う",
        "コーヒーを 飲[の]む",
        "荷物[にもつ]を 通路[つうろ]に 置[お]く",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Boushi to anzengutsu wo mi ni tsuke, te wo arau (cap, safety shoes pehenna aur haath dhona zaroori hai).",
      explanationEn: "Put on the cap and safety shoes and wash your hands.",
    },
    {
      id: "n4-rainy-promise-q2",
      question: "携帯電話[けいたいでんわ]は どこに 置[お]きますか。",
      questionEn: "Where must mobile phones be kept?",
      options: [
        "作業台[さぎょうだい]の 上[うえ]",
        "ポケットの 中[なか]",
        "更衣室[こういしつ]の ロッカー",
        "車[くるま]の 中[なか]",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Kouishitsu no rokkaa (changing room ke locker mein phone rakhna hai).",
      explanationEn: "Phones must be left in the changing room locker.",
    },
    {
      id: "n4-rainy-promise-q3",
      question: "体調[たいちょう]が 悪[わる]い ときは どう しますか。",
      questionEn: "What should you do if you feel unwell?",
      options: [
        "誰[だれ]にも 言[い]わないで 続[つづ]けます",
        "すぐ 班長[はんちょう]や 上司[じょうし]に 報告[ほうこく]します",
        "黙[だま]って 家[いえ]へ 帰[かえ]ります",
        "休憩室[きゅうけいしつ]で 寝[ね]ます",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Sugu hanchou ya joushi ni houkoku shimasu (fauran team leader ya supervisor ko batayein).",
      explanationEn: "Report immediately to your team leader or supervisor.",
    },
  ],
  "n4-midnight-vending": [
    {
      id: "n4-midnight-vending-q1",
      question: "たまご 1パックが 98円[えん]に なるのは いつですか。",
      questionEn: "When is one pack of eggs sold for 98 yen?",
      options: [
        "土曜日[どようび]と 日曜日[にちようび]の 夕方[ゆうがた]",
        "土曜日[どようび]の 午前[ごぜん] 十時[じゅうじ]から 十二時[じゅうにじ]まで",
        "日曜日[にちようび]の 一日中[いちにちじゅう]",
        "金曜日[きんようび]の 夜[よる]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Doyoubi no gozen juuji kara juuniji made (Hafte ki subah 10 se 12 baje tak time-sale mein).",
      explanationEn: "On Saturday between 10:00 a.m. and 12:00 p.m.",
    },
    {
      id: "n4-midnight-vending-q2",
      question: "安[やす]い たまごは 一人[ひとり] 何個[なんこ]（何パック）まで 買[か]えますか。",
      questionEn: "How many packs of discounted eggs can one person buy?",
      options: [
        "一[ひと]つだけ（お一人様[ひとりさま] 1パックまで）",
        "三[みっ]つまで",
        "五[いつ]つまで",
        "何個[なんこ]でも",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Ohitorisama 1 pakku made (ek shakhs sirf 1 pack khareed sakta hai).",
      explanationEn: "Limited to one pack per customer.",
    },
    {
      id: "n4-midnight-vending-q3",
      question: "2,000円[えん] 以上[いじょう] 買[か]う と、どんな ことが ありますか。",
      questionEn: "What happens if you spend 2,000 yen or more?",
      options: [
        "レジで 100円[えん]の 割引[わりびき]クーポンが もらえます",
        "たまごが もう 一[ひと]つ タダに なります",
        "配達[はいたつ]が 無料[むりょう]に なります",
        "お茶[ちゃ]が 飲[の]めます",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Reji de 100-en no waribiki kuupon ga moraemasu (2,000 yen se zyada kharidari par 100 yen coupon milta hai).",
      explanationEn: "You receive a 100-yen discount coupon at the register.",
    },
  ],
  "n4-autumn-sketch": [
    {
      id: "n4-autumn-sketch-q1",
      question: "私[わたし]が 病院[びょういん]へ 行[い]った とき、受付[うけつけ]で なにを 出[だ]しましたか。",
      questionEn: "What did the narrator show at clinic reception?",
      options: [
        "電車の 定期券[ていきけん]",
        "健康保険証[けんこうほけんしょう]と 在留[ざいりゅう]カード",
        "お店の ポイントカード",
        "銀行[ぎんこう]の 通帳[つうちょう]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Kenkou hokenshou to zairyuu kaado (Health Insurance Card aur Residence Card dikhaya).",
      explanationEn: "They presented their health insurance card and residence card.",
    },
    {
      id: "n4-autumn-sketch-q2",
      question: "先生[せんせい]に 診[み]てもらった あと、薬[くすり]は どこで もらいましたか。",
      questionEn: "Where did they get the medicine after seeing the doctor?",
      options: [
        "駅[えき]の コンビニ",
        "病院[びょういん]の 隣[となり]の 薬局[やっきょく]",
        "スーパーマーケット",
        "市役所[しやくしょ]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Byouin no tonari no yakkyoku (hospital ke bilkul sath wali pharmacy se dawai li).",
      explanationEn: "From the pharmacy next door to the clinic.",
    },
    {
      id: "n4-autumn-sketch-q3",
      question: "薬[くすり]は いつ 飲[の]まなければなりませんか。",
      questionEn: "When must the medicine be taken?",
      options: [
        "朝[あさ] ごはんの 前[まえ]に 1回[かい]",
        "毎食[まいしょく] 後[ご]（ごはんを 食[た]べた あと）",
        "寝[ね]る 前[まえ]だけ",
        "おなかが すいた とき",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Maishoku go (har khane ke baad) teen roz tak peena tha.",
      explanationEn: "After every meal for three days.",
    },
  ],
  "n4-shinkansen-window": [
    {
      id: "n4-shinkansen-window-q1",
      question: "アハマドさんは なぜ 木曜日[もくようび]に 休[やす]みを とりたいですか。",
      questionEn: "Why does Ahmad want to take Thursday off?",
      options: [
        "家族[かぞく]が 日本[にほん]へ 来[く]るため、空港[くうこう]へ 迎[むか]えに 行[い]くから",
        "引[ひ]っ越[こ]しの 荷造[にづく]りを するから",
        "試験[しけん]を 受[う]けるから",
        "熱[ねつ]が あるから",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Kazoku ga Nihon e kuru tame, kuukou e mukae ni iku kara (khandan ke log aa rahe hain, airport lene jana hai).",
      explanationEn: "His family is arriving in Japan and he is picking them up at the airport.",
    },
    {
      id: "n4-shinkansen-window-q2",
      question: "木曜日[もくようび]の 仕事[しごと]は どう しますか。",
      questionEn: "What arrangement has Ahmad made for Thursday's work?",
      options: [
        "誰[だれ]にも 頼[たの]んでいません",
        "同僚[どうりょう]の 田中[たなか]さんに 引[ひ]き継[つ]ぎを お願[ねが]いしてあります",
        "金曜日[きんようび]の 夜[よる]に 一人[ひとり]で します",
        "来週[らいしゅう]へ 延[の]ばしました",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Douryou no Tanaka-san ni hikitsugi wo onegai shite arimasu (colleague Tanaka ko pehle hi kaam samjha diya hai).",
      explanationEn: "He already handed over his tasks to his colleague Tanaka.",
    },
    {
      id: "n4-shinkansen-window-q3",
      question: "急[きゅう]な 連絡[れんらく]が ある 場合[ばあい]、田中[たなか]長[ちょう]（店長[てんちょう]）は どう すればいいですか。",
      questionEn: "What can the manager do if there is an urgent question on Thursday?",
      options: [
        "郵便[ゆうびん]で 手紙[てがみ]を 送[おく]る",
        "アハマドさんの 携帯電話[けいたいでんわ]に 連絡[れんらく]する",
        "月曜日[げつようび]まで 待[ま]つ",
        "警察[けいさつ]に 相談[そうだん]する",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Ahamado-san no keitai denwa ni renraku suru (zaroorat parne par mobile phone par call ya message kar sakte hain).",
      explanationEn: "Contact Ahmad on his mobile phone.",
    },
  ],
  "n4-lost-umbrella": [
    {
      id: "n4-lost-umbrella-q1",
      question: "引[ひ]っ越[こ]した あと、何日[なんにち] 以内[いない]に 市役所[しやくしょ]で 手続[てつづ]きを しますか。",
      questionEn: "Within how many days of moving must you register at City Hall?",
      options: [
        "3日[みっか] 以内[いない]",
        "7日[なのか] 以内[いない]",
        "14日[じゅうよっか] 以内[いない]",
        "30日[さんじゅうにち] 以内[いない]",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Juuyokka inai (new address par shift hone ke 14 din ke andar registration karwana zaroori hai).",
      explanationEn: "Within 14 days after moving in.",
    },
    {
      id: "n4-lost-umbrella-q2",
      question: "市役所[しやくしょ]へ 持[も]って 行[い]かなければならない 書類[しょるい]は どれですか。",
      questionEn: "Which documents must you bring to City Hall?",
      options: [
        "運転免許証[うんてんめんきょしょう]と 写真[しゃしん] 3枚[まい]",
        "在留[ざいりゅう]カードと 転出[てんしゅつ]証明書[しょうめいしょ]",
        "銀行[ぎんこう]の カードと レシート",
        "学校の テキスト",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Zairyuu kaado to tenshutsu shoumeisho (Residence Card aur pichhle shehar ka Moving-Out Certificate laana lazmi hai).",
      explanationEn: "Your residence card and moving-out certificate.",
    },
    {
      id: "n4-lost-umbrella-q3",
      question: "市役所[しやくしょ]の 窓口[まどぐち]は いつ 開[あ]いていますか。",
      questionEn: "When is the City Hall service counter open?",
      options: [
        "毎日[まいにち] 24時間[じかん]",
        "月曜日[げつようび]から 金曜日[きんようび]の 午前[ごぜん]8時[はちじ]半[はん]から 午後[ごご]5時[ごじ]まで",
        "土曜日[どようび]と 日曜日[にちようび]だけ",
        "午後[ごご] 1時[いちじ]から 夜[よる] 8時[はちじ]まで",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Getsuyoubi kara Kinyoubi no gozen 8:30 kara gogo 5:00 made (weekdays subah 8:30 se shaam 5 tak, holidays band).",
      explanationEn: "Monday to Friday from 8:30 a.m. to 5:00 p.m.",
    },
  ],

  "n3-haruka-osaka": [
    {
      id: "n3-haruka-osaka-q1",
      question: "水道[すいどう]の 水[みず]が 止[と]まるのは いつですか。",
      questionEn: "When will the apartment water supply be shut off?",
      options: [
        "11月[じゅういちがつ]15日[じゅうごにち]の 午前[ごぜん] 9時[くじ]から 午後[ごご] 3時[さんじ]まで",
        "11月[じゅういちがつ]15日[じゅうごにち]の 午後[ごご] 1時[いちじ]から 4時[よじ]まで",
        "11月[じゅういちがつ]16日[じゅうろくにち]の 夜[よる]",
        "一週間[いっしゅうかん] ずっと",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Juuichigatsu juugonichi no gogo ichiji kara yoji made (15 November dopehar 1 se 4 baje tak tank safai ki wajah se paani band rahega).",
      explanationEn: "November 15 from 1:00 p.m. to 4:00 p.m.",
    },
    {
      id: "n3-haruka-osaka-q2",
      question: "作業[さぎょう]の あと、蛇口[じゃぐち]から 茶色[ちゃいろ]っぽい 水[みず]が 出[で]たら どう しますか。",
      questionEn: "What should residents do if brownish water comes out after the work finishes?",
      options: [
        "そのまま コップに 入[い]れて 飲[の]む",
        "すぐ 警察[けいさつ]に 届[とど]ける",
        "しばらく 水[みず]を 流[なが]し続[つづ]けて、透明[とうめい]になってから 使[つか]う",
        "二日間[ふつかかん] 水道[すいどう]を 一切[いっさい] 開[あ]けない",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Shibaraku mizu wo nagashi tsuzukete, toumei ni natte kara tsukau (thori der paani chalne dein aur saaf hone ke baad istemal karein).",
      explanationEn: "Run the water until it turns clear before using it.",
    },
    {
      id: "n3-haruka-osaka-q3",
      question: "断水[だんすい]の 前[まえ]に 住民[じゅうみん]が 準備[じゅんび]する ことは 何[なん]ですか。",
      questionEn: "What should residents prepare beforehand?",
      options: [
        "生活[せいかつ]に 必要[ひつよう]な 水[みず]を 先[さき]に ためておく",
        "部屋[へや]の 電気[でんき]を 全部[ぜんぶ] 消[け]す",
        "玄関[げんかん]の 鍵[かぎ]を 管理人[かんりにん]に 渡[わた]す",
        "引[ひ]っ越[こ]しを する",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Hitsuyou na mizu wo maemotte tamete oku (peene aur zaroorat ka paani pehle se bhar kar rakhna hai).",
      explanationEn: "Store drinking and daily-use water in advance.",
    },
  ],
  "n3-correct-folding": [
    {
      id: "n3-correct-folding-q1",
      question: "安全[あんぜん]研修会[けんしゅうかい]の 場所[ばしょ]は どのように 変[か]わりましたか。",
      questionEn: "How did the training session venue change?",
      options: [
        "3階[さんがい] 小会議室[しょうかいぎしつ]から 5階[ごかい] 大ホールへ 変更[へんこう]された",
        "会社[かいしゃ]から 駅[えき]の ホテルへ 移[うつ]った",
        "オンラインだけに なった",
        "中止[ちゅうし]に なった",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: 3-kai Shoukaigishitsu kara 5-kai Daihooru e henkou sareta (attendance zyada hone par room 3F se 5F hall mein shift kiya gaya).",
      explanationEn: "It moved from the 3rd-floor small room to the 5th-floor main hall.",
    },
    {
      id: "n3-correct-folding-q2",
      question: "参加[さんか]する 人[ひと]が 自分[じぶん]で 持[も]って 来[く]る ものは どれですか。",
      questionEn: "Which item must participants bring themselves?",
      options: [
        "お弁[べん]当[とう]と カメラ",
        "社員証[しゃいんしょう]と ペン",
        "スリッパと タオル",
        "パソコンの 充電器[じゅうでんき]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Shainshou to pen (Employee ID aur likhne ke liye pen laana hai; handouts hall mein milenge).",
      explanationEn: "Bring your employee ID card and a pen.",
    },
    {
      id: "n3-correct-folding-q3",
      question: "どうしても 休[やす]む 場合[ばあい]は いつまでに 連絡[れんらく]しますか。",
      questionEn: "By when must you report if you have to be absent?",
      options: [
        "研修[けんしゅう]が 終[お]わった 後[あと]",
        "前[まえ]の 日[ひ]の 午後[ごご] 4時[よじ]まで",
        "来週[らいしゅう]の 朝[あさ]",
        "連絡[れんらく]しなくても よい",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Zenjitsu no gogo 4-ji made (ek din pehle shaam 4 baje tak Human Resources / Jinji-ka ko batana hai).",
      explanationEn: "Notify HR by 4:00 p.m. the day before.",
    },
  ],
  "n3-mist-signals": [
    {
      id: "n3-mist-signals-q1",
      question: "雨[あめ]が 降[ふ]った 場合[ばあい]、防災[ぼうさい]訓練[くんれん]は どう なりますか。",
      questionEn: "What happens to the disaster drill if it rains?",
      options: [
        "中止[ちゅうし]に なります",
        "公園[こうえん]から 市民[しみん]体育館[たいいくかん]の 中[なか]へ 場所[ばしょ]が 変[か]わります",
        "次[つぎ]の 週[しゅう]の 日曜日[にちようび]に 延[の]びます",
        "雨[あめ]の 中[なか]でも 公園[こうえん]で 行[おこな]います",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Uten no baai wa shimin taiikukan no naka de okonawaremasu (barish hone par park ki jagah indoor gym mein hogi).",
      explanationEn: "If it rains, the drill moves indoors to the municipal gymnasium.",
    },
    {
      id: "n3-mist-signals-q2",
      question: "事前[じぜん]に 申[もう]し込[こ]みをする 必要[ひつよう]が ありますか。",
      questionEn: "Is advance registration required for this drill?",
      options: [
        "いいえ、事前[じぜん]申込[もうしこ]は 不要[ふよう]で、当日[とうじつ] 直接[ちょくせつ] 集[あつ]まります",
        "はい、一週間[いっしゅうかん]前[まえ]までに ハガキを 送[おく]ります",
        "はい、電話[でんわ]で お金[かね]を 払[はら]います",
        "市長[しちょう]の 許可証[きょかしょう]が 要[い]ります",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Jizen moushikomi wa fuyou desu (pehle se registration zaroori nahi, seedha subah 9:30 par pahunchna hai).",
      explanationEn: "No advance sign-up is needed; just arrive directly on the day.",
    },
    {
      id: "n3-mist-signals-q3",
      question: "参加[さんか]する 人[ひと]が 用意[ようい]する ものは 何[なん]ですか。",
      questionEn: "What should participants wear or bring?",
      options: [
        "動[うご]きやすい 服装[ふくそう]と 運動靴[うんどうぐつ]",
        "スーツと ネクタイ",
        "高[たか]い カメラ",
        "重い 荷物[にもつ]",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Ugokiyasui fukusou to undougutsu (aaramdeh kapre aur sports shoes pehen kar aana hai).",
      explanationEn: "Comfortable clothes and athletic shoes.",
    },
  ],
  "n3-waterfall-keeper": [
    {
      id: "n3-waterfall-keeper-q1",
      question: "夜間[やかん]コースに 申[もう]し込[こ]める 条件[じょうけん]は どれですか。",
      questionEn: "What is the eligibility condition for the evening course?",
      options: [
        "小学生[しょうがくせい] だけ",
        "18歳[さい] 以上[いじょう]で、市内[しない]在住[ざいじゅう]または 在勤[ざいきん]の 方[かた]",
        "水泳[すいえい]の 選手[せんしゅ] だけ",
        "65歳[さい] 以上[いじょう]の 方[かた] だけ",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: 18-sai ijou de shinai zaijuu matawa zaikin no kata (18+ hon aur shehar ke rihaishi ya worker hon).",
      explanationEn: "Must be 18 or older and either live or work in the city.",
    },
    {
      id: "n3-waterfall-keeper-q2",
      question: "参加[さんか]する 人[ひと]が 20名[めい]の 定員[ていいん]を 超[こ]えた 場合[ばあい]、どう 決[き]まりますか。",
      questionEn: "How are participants chosen if applications exceed the 20-person limit?",
      options: [
        "お金[かね]を 多[おお]く 払[はら]った 順[じゅん]",
        "抽選[ちゅうせん]で 決[き]まります",
        "背[せ]が 高[たか]い 順[じゅん]",
        "全員[ぜんいん] 一緒[いっしょ]に 参加[さんか]できます",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Chuusen de kimarimasu (agar 20 se zyada darkhwastein aayein to lottery/draw ke zariye faisla hoga).",
      explanationEn: "Participants will be selected by lottery.",
    },
    {
      id: "n3-waterfall-keeper-q3",
      question: "全[ぜん]8回[かい]の 料金[りょうきん]（参加費[さんかひ]）は いくらですか。",
      questionEn: "What is the total fee for all 8 sessions?",
      options: [
        "無料[むりょう]",
        "4,000円[えん]",
        "8,000円[えん]",
        "12,000円[えん]",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: 4,000-en (8 classes ka kul kharch 4,000 yen hai jo pehli class mein dena hai).",
      explanationEn: "4,000 yen total, payable at the first session.",
    },
  ],
  "n3-starlight-observatory": [
    {
      id: "n3-starlight-observatory-q1",
      question: "林[はやし]さんが アパートに 帰[かえ]った とき、ポストに 何[なに]が 入[はい]っていましたか。",
      questionEn: "What did Hayashi find in the mailbox upon returning home?",
      options: [
        "水道[すいどう]の 請求書[せいきゅうしょ]",
        "宅配便[たくはいびん]の 不在[ふざい]連絡票[れんらくひょう]",
        "友[とも]だちからの 年賀状[ねんがじょう]",
        "電気屋[でんきや]の チラシ",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Takuhaibin no fuzai renrakuhyou (courier ki taraf se 'aap ghar par nahi the' wali slip mili).",
      explanationEn: "A missed parcel delivery notice slip.",
    },
    {
      id: "n3-starlight-observatory-q2",
      question: "林[はやし]さんは どうやって 再配達[さいはいたつ]を 頼[たの]みましたか。",
      questionEn: "How did Hayashi request redelivery?",
      options: [
        "駅[えき]の 窓口[まどぐち]へ 直接[ちょくせつ] 行[い]った",
        "QRコードから スマホの 画面[がめん]で 明日[あした]の 夜[よる]を 指定[してい]した",
        "会社[かいしゃ]の 上司[じょうし]に 頼[たの]んだ",
        "郵便局[ゆうびんきょく]へ ハガキを 出[だ]した",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: QR koodo kara sumaho de ashita no yoru wo shitei shita (QR code scan kar ke smartphone se kal raat ka waqt chuna).",
      explanationEn: "They scanned the QR code and selected tomorrow evening on their smartphone.",
    },
    {
      id: "n3-starlight-observatory-q3",
      question: "荷物[にもつ]を 確実[かくじつ]に 受[う]け取[と]るために、林[はやし]さんは 何時[なんじ]の 枠[わく]を 選[えら]びましたか。",
      questionEn: "Which delivery time slot did Hayashi choose to be sure to be home?",
      options: [
        "午前中[ごぜんちゅう]（8時[はちじ]〜12時[じゅうにじ]）",
        "午後[ごご] 2時[にじ]〜4時[よじ]",
        "夜[よる] 7時[しちじ]〜9時[くじ]",
        "深夜[しんや] 1時[いちじ]",
      ],
      answerIndex: 2,
      explanationRomaji:
        "Sahi jawab: Yoru 7-ji kara 9-ji (19:00-21:00 ka time chuna kyunki tab tak kaam se ghar aa chuke hote hain).",
      explanationEn: "7:00 p.m. to 9:00 p.m., when they would be home from work.",
    },
  ],
  "n3-first-presentation": [
    {
      id: "n3-first-presentation-q1",
      question: "駐輪場[ちゅうりんじょう]の 定期[ていき]シールは 毎月[まいつき] いつまでに 更新[こうしん]（次[つぎ]の 申請[しんせい]）しますか。",
      questionEn: "By when must the monthly bicycle parking permit be renewed?",
      options: [
        "前月[ぜんげつ]の 10日[とおか]まで",
        "前月[ぜんげつ]の 25日[にじゅうごにち]まで",
        "毎月[まいつき] 1日[ついたち]の 朝[あさ]",
        "一年[いちねん]に 一回[いっかい]だけ",
      ],
      answerIndex: 1,
      explanationRomaji:
        "Sahi jawab: Zengetsu no nijuugonichi made (pichhle mahine ki 25 tarikh tak renewal zaroori hai).",
      explanationEn: "By the 25th of the previous month.",
    },
    {
      id: "n3-first-presentation-q2",
      question: "シールを 自転車[じてんしゃ]に 貼[は]っていない 場合[ばあい]、どう なりますか。",
      questionEn: "What happens if a bicycle does not have the parking sticker attached?",
      options: [
        "管理事務所[かんりじむしょ]で 保管[ほかん]（撤去[てっきょ]）される ことが ある",
        "無料[むりょう]で 新[あたら]しい 自転車[じてんしゃ]が もらえる",
        "翌月[よくげつ]の 料金[りょうきん]が 半額[はんがく]に なる",
        "駅[えき]の 中[なか]へ 入[い]れてよい",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Tekkyo ya hokan sareru koto ga aru (bina sticker wali cycles ko notice ke baad utha kar storage mein rakha ja sakta hai).",
      explanationEn: "Unpermitted bicycles may be removed and held by the management office.",
    },
    {
      id: "n3-first-presentation-q3",
      question: "学生[がくせい]割引[わりびき]で 申[もう]し込[こ]む 場合[ばあい]、なにが 必要[ひつよう]ですか。",
      questionEn: "What is needed to apply for the student discount rate?",
      options: [
        "学生証[がくせいしょう]を 見[み]せる こと",
        "車[くるま]の 免許証[めんきょしょう]",
        "銀行[ぎんこう]の パスワード",
        "友[とも]だちの サイン",
      ],
      answerIndex: 0,
      explanationRomaji:
        "Sahi jawab: Gakuseishou no teiji (Student ID card dikhana zaroori hai).",
      explanationEn: "You must present your student ID card.",
    },
  ],
};
