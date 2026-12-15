'use strict';

function shinTaskItems(rows) {
  return rows.map(([options,key,heard,note,extras]) => ({options,answer:key - 1,heard,note,...extras}));
}

const shinTaskGroups = [
  {name:'するべきことを考える',label:'Xác định việc cần làm'},
  {name:'最初にすることを考える',label:'Xác định việc phải làm trước'},
  {name:'確認問題',label:'Kiểm tra cuối mục'}
];

const shinTaskExercises = [
  {
    id:'tasks-example-1-1',group:0,label:'例題1-1',title:'Ví dụ nhận ra việc sẽ làm',track:'27',page:3,answerSourcePage:4,numberedOptions:true,
    instruction:'Nghe hội thoại và chọn việc người nữ sẽ làm.',
    items:shinTaskItems([
      [['運ぶ','運ばない'],2,'女：これ、あっちに運んでおこうか。\n男：あ、それはいいよ。','Trong ngữ cảnh này, 「それはいいよ」 là từ chối lời đề nghị. Cô ấy không cần chuyển đồ.'],
      [['返す','返さない'],1,'男：この本、あした返さないと。\n女：うん、わかった。','「返さないと」 là cách nói rút gọn của 「返さないといけない」, nghĩa là phải trả.']
    ])
  },
  {
    id:'tasks-1-1',group:0,label:'練習1-1',title:'Người nữ sẽ làm gì?',track:'28',page:4,answerPage:1,numberedOptions:true,
    instruction:'Nghe từng cuộc hội thoại và chọn người nữ sẽ làm hay không làm việc đó.',
    items:shinTaskItems([
      [['入れる','入れない'],2,'男：手袋、絶対必要だよ。\n女：うん、さっきかばんに入れておいた。','Găng tay đã được cho vào túi rồi.'],
      [['並べる','並べない'],1,'女：いす、並べておいたほうがいいかな。\n男：そうだね。','Cô ấy đề xuất xếp ghế và người nam đồng ý.'],
      [['片付ける','片付けない'],2,'女：これ、片付けましょうか。\n男：あ、そのままにしておいて。','「そのままにしておいて」 nghĩa là cứ để nguyên.'],
      [['連絡する','連絡しない'],1,'男：田中さんに連絡しておいてもらえる？\n女：うん、そうする。','「そうする」 xác nhận sẽ liên lạc với Tanaka.'],
      [['持っていく','持っていかない'],2,'男：風邪薬も持ってく？\n女：うーん、それはいいよ。','Người nữ từ chối lời đề nghị mang theo thuốc cảm.']
    ])
  },
  {
    id:'tasks-example-1-2',group:0,label:'例題1-2',title:'Ví dụ nghe sự đồng ý và phản đối',track:'30',page:5,answerSourcePage:6,numberedOptions:true,
    demo:{track:'29',title:'Nghe mẫu với 「んじゃない？」',note:'So sánh ngữ điệu khi nêu ý kiến, đồng ý hoặc nhắc người kia về một việc.'},
    instruction:'Nghe hội thoại và chọn việc người nam sẽ làm.',
    items:shinTaskItems([
      [['予約する','予約しない'],2,'男：予約しておきましょうか。\n女：しなくてもいいんじゃないかな。','「しなくてもいい」 cho biết việc đặt chỗ không cần thiết.'],
      [['電話する','電話しない'],1,'男：田中さんにも電話しとく？\n女：ああ、そうしたほうがいいんじゃない？','Cô ấy đồng ý rằng nên gọi thêm cho Tanaka.']
    ])
  },
  {
    id:'tasks-1-2',group:0,label:'練習1-2',title:'Người nam sẽ làm gì?',track:'31',page:6,answerPage:2,numberedOptions:true,
    instruction:'Nghe lời đề xuất và phản hồi rồi xác định người nam sẽ làm gì tiếp theo.',
    items:shinTaskItems([
      [['洗う','洗わない'],1,'男：これ、洗ったほうがいいかな。\n女：ああ、そうしたほうがいいんじゃない？','Người nữ đồng ý rằng nên rửa.'],
      [['あげる','あげない'],2,'男：田中さんに、ネクタイ、プレゼントしない？\n女：別の物の方がいいんじゃない？','Người nữ đề nghị chọn món quà khác thay cho cà vạt.'],
      [['運ぶ','運ばない'],2,'男：これ、どこかに運んだほうがいいよね。\n女：あー、それは大丈夫なんじゃない？','「それは大丈夫」 cho biết không cần chuyển món đồ.'],
      [['誘う','誘わない'],1,'男：あしたのパーティー、佐藤さんも誘ってみる？\n女：ああ、誘ってみたらいいんじゃないかな。','Người nữ đồng ý mời thêm Satō.'],
      [['つける','つけない'],2,'男：エアコン、つけようか。\n女：そんなに寒くないんじゃないの？','Người nữ nói trời không lạnh đến mức phải bật điều hòa.']
    ])
  },
  {
    id:'tasks-step-example',group:0,label:'ステップアップ問題 例題1',title:'Ví dụ chọn phương án đã thống nhất',track:'32',page:6,answerSourcePage:7,numberedOptions:true,
    instruction:'Nghe toàn bộ hội thoại rồi chọn phương án cuối cùng hai người thống nhất.',
    items:shinTaskItems([
      [['お金','図書カード','タオルとお茶','タオルとコーヒー'],4,
        '男：スポーツ大会の賞品の係、君だったよね。優勝チームの賞品、もう決めた？\n女：うーん、何がいいかよくわからなくて。ね、お金はどうかな。\n男：それはつまらないんじゃないの？ それなら、図書カードか何かの方がいいと思うけど。\n女：うーん、今、みんなあまり本、読まないでしょう？\n男：そうだなあ。去年はタオルとお茶だったよね。\n女：じゃ、去年と同じにしようかな。\n男：それなら、飲み物はお茶よりビールの方がいいな。コーヒーでもいいし。\n女：ビールは飲まない人もいるんじゃない？ でも、お茶よりはコーヒーがいいかもね。じゃ、そうしよう。',
        'Họ giữ khăn như năm trước, nhưng chốt cà phê thay cho trà.']
    ])
  },
  {
    id:'tasks-step-1',group:0,label:'ステップアップ問題1',title:'Chọn việc cần làm từ hội thoại dài',page:8,answerPage:2,numberedOptions:true,
    instruction:'Nghe từng câu rồi chọn một phương án. Dùng hình minh họa ở những câu có hình.',
    items:shinTaskItems([
      [['ア・ウ','ア・イ・エ','イ・ウ','イ・エ・オ'],3,
        '女：久しぶりの旅行、楽しみね。ね、カメラは？\n男：もうかばんに入ってるよ。だけど、電池がまだだから、後で忘れずに入れないと。\n女：あ、わたしの引き出しにあるから、入れておくね。あ、水着も入れなくちゃ。\n男：僕もさっき入れたところ。あとは、着替え、入れないとな。\n女：わたしのは入れたんだけど。それから帽子も忘れないほうがいいよ。わたしは一番最初に入れたんだ。あ、ビデオ、忘れてた。\n男：カメラがあるから、それはいいんじゃない？ それに水の中じゃ使えないよ。\n女：ああ、そうだね。',
        'Máy ảnh và mũ đã được xếp. Hai món cô ấy còn phải bỏ vào túi là pin và đồ bơi.',
        {track:'33',answerPage:2,image:'travel.webp',alt:'Năm món có ký hiệu từ ア đến オ: máy ảnh, pin, đồ bơi, mũ và máy quay.'}],
      [['1','2','3','4'],4,
        '学生：発表の時の席なんですけど、授業の時と同じように、横に3列並べておいていいでしょうか。\n先生：うーん、そうですねえ。後で話し合いがあるので、横じゃないほうがいいかもしれませんね。前の時は四角に並べたんですけど、角の人が見にくそうだったので、今回は丸にしておきますか。\n学生：そうすると、発表する人の方を見にくい人がいるんじゃないかと思いますが。\n先生：そうですね。じゃ、前の方だけ並べないでおきましょう。\n学生：わかりました。',
        'Cô giáo chọn xếp thành vòng tròn nhưng chừa phía trước để nhìn người thuyết trình.',
        {track:'34',answerPage:3,image:'desks.webp',alt:'Bốn sơ đồ xếp bàn. Mỗi sơ đồ đánh số 1 đến 4 và có ghi vị trí phía trước.'}],
      [['バーベキューの道具','キャンプ用のコップと皿','紙皿と紙コップ','食べ物と飲み物'],1,
        '男：そろそろバーベキューの準備、考えないといけませんね。\n女：そうですね。まず道具を借りないと。あしたバーベキュー場に電話して頼んでおきましょうか。\n男：あ、うちにおおぜいで使えるのがあるんです。古いのでよかったら……。\n女：じゃ、お願いしてもいいですか。それから、コップやお皿は……。\n男：ああ、それもキャンプ用のがありますよ。でも、何人来るんでしょうか。\n女：全部で20人ぐらいです。\n男：それじゃ、全然足りないなあ。\n女：洗うのも大変なので、紙皿と紙コップにしませんか。食べ物と飲み物を買うときに、ついでに用意しますね。',
        'Người nam chuẩn bị dụng cụ nướng. Người nữ sẽ lo cốc, đĩa giấy khi đi mua đồ ăn và thức uống.',
        {track:'35',answerPage:3}],
      [['ア・イ','ア・イ・ウ','ア・ウ・エ','ウ・エ・オ'],1,
        '男：えー、あしたの自動車工場の見学ですが、工場の人にインタビューをして、後でまとめます。自分たちで考えた質問の紙を忘れないようにしてください。もちろんペンもね。それから、お菓子や飲み物などを持っていこうと思っているかもしれませんが、工場の中では食べたり飲んだりできません。食べられるのはバスの中だけなので、持っていきたい人はかばんに入れて、バスの中に置いておいてください。お弁当とお茶は学校で用意します。',
        'Bắt buộc mang tờ câu hỏi và bút. Trường chuẩn bị cơm hộp và trà.',
        {track:'36',answerPage:3,image:'factory.webp',alt:'Năm món: tờ câu hỏi, bút, bánh kẹo, đồ uống và cơm hộp.'}],
      [['500円','700円','800円','900円'],2,
        '男：すみません。大人1人、お願いします。\n女：はい。700円です。えーと、学生さんですか。学生証をお持ちでしたら、500円になりますが。\n男：あー、今日は持ってきてないんです。\n女：そうですか。それから、タオルが必要でしたら、100円、お願いします。\n男：タオルはあります。\n女：あ、そうですか。それと、中に入ってからロッカーを使うときは、100円を入れてください。使った後で戻ってきますので、忘れずにお取りください。\n男：わかりました。',
        'Anh ấy không mang thẻ sinh viên và đã có khăn, nên trả 700 yên tại quầy. Tiền tủ trả riêng bên trong.',
        {track:'37',answerPage:4}]
    ])
  },
  {
    id:'tasks-example-2',group:1,label:'例題2',title:'Ví dụ nhận ra việc phải làm ngay',track:'38',page:10,answerSourcePage:11,numberedOptions:true,
    instruction:'Nghe hội thoại và chọn việc người nữ cần làm ngay sau đó.',
    items:shinTaskItems([
      [['マイクを準備する','商品を並べる','名札を並べる','資料を運んでおく'],3,
        '女：あの、マイクは発表者用と、司会者用の2本でよろしいでしょうか。\n男：あー、質問者用にもう1本、後ろに用意しておいたほうがいいね。\n女：わかりました。じゃ、後で借りてきます。\n男：えーと、もう商品は見ていただけるように置いてあるし……あ、名札はどうなってる？ 先に並べておかないと……。\n女：あ、ここにあるので、今やります。それから、資料はもうまとめて受付のところに置いておきました。\n男：そう。ありがとう。じゃ、僕はちょっと新聞社の人に電話してくるよ。',
        '「今やります」 nói về việc xếp bảng tên. Micro sẽ đi mượn sau.']
    ])
  },
  {
    id:'tasks-2',group:1,label:'練習2',title:'Việc gì phải làm trước?',page:12,answerPage:4,numberedOptions:true,
    instruction:'Nghe từng câu và chú ý các mốc 「まず」「すぐ」「その後」 để chọn việc cần làm trước.',
    items:shinTaskItems([
      [['いすを片付ける','お皿を運ぶ','テーブルをふく','ごみを外に出す'],2,
        '男：今日のパーティー、楽しかったですね。さて、後片付け、しましょうか。僕、いす、片付けますね。\n女：わたし、お皿を洗いますから、先に使ったお皿を運ぶの、手伝ってくれますか。その後でテーブルもふかないと。\n男：わかりました。ごみはどうしましょうか。\n女：缶やペットボトルを分けないといけないので、最後に2人で分けて、外に運びましょう。\n男：じゃ、さっそくやりましょう。',
        'Người nữ nhờ anh chuyển bát đĩa trước. Lau bàn và mang rác ra ngoài làm sau.',
        {track:'39',answerPage:4}],
      [['松下さんに連絡する','松下さんに書類を渡す','書類をコピーする','会議の資料を作る'],3,
        '男：じゃ、これから岡田電気に行ってきます。3時頃には戻ると思うけど、もしいない間に、今度の仕事のことで松下さんがいらっしゃったら、この書類、渡しておいてもらえるかな。松下さんには連絡してあるから。\n女：はい。これをお渡しするだけでいいんですね。\n男：あ、これ、コピー取っておくの忘れてた。悪いんだけど、すぐに1部取って、僕の机の上に置いておいてくれる？\n女：わかりました。\n男：来週の会議の資料は今週中に頼むよ。\n女：はい。',
        '「すぐに1部取って」 yêu cầu sao tài liệu ngay. Chỉ giao giấy khi Matsushita đến.',
        {track:'40',answerPage:5}],
      [['写真や絵を探す','カードの色を選ぶ','写真や絵をはる','あいさつの言葉を書く'],2,
        '女：今日は、誕生日や記念日などに送るカードを作りたいと思います。カードの色は赤、白、黒、緑、青と黄色の6色あります。このカードにはる写真や絵を持ってきてくださいとお願いしましたが、皆さん、お持ちですか。では、最初にその写真や絵に合う色のカードを1枚選んでください。それに写真や絵をはりましょう。それから、こちらのペンを使って、あいさつの言葉を書きます。最後にこちらのテープやシール、スタンプなどで飾りをつけます。どれでも好きなのを使ってください。',
        '「最初に」 đứng trước yêu cầu chọn màu thiệp phù hợp với hình.',
        {track:'41',answerPage:5}],
      [['コンビニで荷物を送る','猫にえさをやる','スーパーでしょうゆを買う','木村さんの住所を調べる'],2,
        '男：ちょっと、コンビニに行って、たばこ買ってくるよ。\n女：あ、その前にミケにご飯やってくれる？ さっきから、おなかすかせてニャーニャー鳴いてるから。こっち、ちょっと手が離せないんだ。\n男：うん、わかった。\n女：あ、いけない。しょうゆなくなっちゃった。\n男：コンビニで買ってこようか。\n女：うーん、いつも使ってるのは、コンビニにはないんだよね。じゃ、後で買い物に行くからいいわ。あ、そうそう、コンビニに行くならこの荷物、出してきてほしいんだけど。木村さんに本送る約束したの。\n男：え？ コンビニから？\n女：そう。宅配便でね。住所はこれ。\n男：うん。じゃ、行ってきます。',
        '「その前に」 là trước khi ra cửa hàng. Người chồng cần cho mèo ăn trước.',
        {track:'42',answerPage:5}],
      [['作文を直す','メモを作る','自己紹介をする','紙に感想を書く'],2,
        '先生：えーと、先週は自分の性格について説明する作文を書きましたね。今日はまずそれを直しましょう。その後、みんなの前で1人ずつ発表してもらいます。発表を聞く人は、今から配るこの紙に感想を書いてください。\n学生：先生、わたし、先週休んでしまったんですが。\n先生：じゃ、今から発表のメモを作ってください。自分の性格で紹介したいところ1つと、それがよくわかる例を書きましょう。アイディアだけでいいです。それを見ながら発表してください。\n学生：わかりました。',
        'Riêng học viên nghỉ buổi trước, giáo viên yêu cầu chuẩn bị ghi chú để thuyết trình.',
        {track:'43',answerPage:6}]
    ])
  },
  {
    id:'tasks-check',group:2,label:'確認問題',title:'Kiểm tra hiểu việc cần làm',page:13,answerPage:6,numberedOptions:true,leadTrack:'44',
    instruction:'Nghe câu hỏi trước, rồi nghe hội thoại hoặc lời hướng dẫn và chọn một trong bốn phương án.',
    items:shinTaskItems([
      [['ア・イ・ウ','ア・イ・エ','イ・ウ・オ','ウ・エ・オ'],2,
        '女：あの、地震が起きたときのために用意しておく物のことなんですけど。\n男：あー、今週注文しなくちゃいけないんだったね。えーと、これが今ある物のリストだね。食料と水はそろそろ古いんじゃないかな。\n女：じゃ、新しいのが要りますね。\n男：うん。毛布や懐中電灯はどのぐらいある？ 5点ずつか……。毛布はもっとあったほうがいいから、あと10枚頼んでよ。\n女：ラジオは3台しかないんですが。\n男：まあ、それだけあればいいと思うよ。\n女：わかりました。',
        'Đặt thực phẩm và nước mới, thêm 10 chiếc chăn. Đèn pin và radio không cần đặt thêm.',
        {track:'45',answerPage:6,image:'checklist.webp',alt:'Danh sách chuẩn bị có thực phẩm, nước, đèn pin, chăn và radio với các mã từ ア đến オ.'}],
      [['先生に連絡する','絵本を借りる','ビデオの準備をする','会場の準備をする'],1,
        '男：あしたの親子絵本教室、よろしくお願いしますね。先生に頼まれた本はもう準備してある？\n女：はい、先生から言われた本は図書コーナーから借りて、そろえてあります。そのほかの本も何かこちらで用意しておいたほうがいいでしょうか。\n男：いや、言われた本だけでいいんじゃないかな。先生も何冊か持ってきてくださるらしいし……。あ、そうだ、後でもう一度聞きたい人のためにビデオを撮っておいたらいいね。\n女：でも、それ、先生にお聞きしてからでないと……ビデオの準備はすぐできるんですけど。\n男：あ、そうだね。じゃ、先生がいらっしゃったら聞いてみて、OKだったらビデオを準備して。\n女：あの、当日では失礼じゃないでしょうか。\n男：それもそうだね。じゃ、悪いけど、先生に電話してみて。会場の準備は朝9時からで十分だね。',
        'Cuối cùng họ quyết định gọi điện xin phép giáo viên trước khi chuẩn bị quay phim.',
        {track:'46',answerPage:7}],
      [['エアコンを入れる','ノートにサインする','コーヒーをいれる','昼ご飯の予約をする'],2,
        '女：このたびはカルチャーセンターの講師をお引き受けくださいましてありがとうございます。半年間よろしくお願いいたします。こちらのお部屋が講師室でございます。8時半にかぎを開けて、エアコンを入れておきます。おいでになったら、まずこちらのノートにサインをお願いします。あちらにコーヒーと新聞のコーナーがありますので、ご自由にお使いください。あ、それから、お昼ご飯ですが、近くに食堂がありませんので、お弁当が必要な場合はあちらに書いてある電話番号に予約の電話をなさってください。12時にここに運んできてくれます。',
        'Khi đến phòng, giảng viên được yêu cầu ký vào sổ trước. Nhân viên đã lo bật điều hòa.',
        {track:'47',answerPage:7}]
    ])
  }
];
