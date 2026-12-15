'use strict';

const shinPointGroups = [
  {name:'選択肢と同じ言葉に注意して聞く',label:'Đối chiếu thông tin với phương án'},
  {name:'答える文で言いたいことを考える',label:'Hiểu ý khẳng định và phủ định'},
  {name:'追加情報に注意する',label:'Chú ý thông tin bổ sung'},
  {name:'確認問題',label:'Kiểm tra cuối mục'}
];

const shinPointMarking = 'Nghe tình huống và câu hỏi, rồi đọc bốn phương án. Khi nghe đoạn chính, đánh ○ cho phương án trả lời được câu hỏi và × cho các phương án còn lại.';

function shinPointJudgments(rows) {
  return rows.flatMap(([track,answerPage,context,statements,key,note,excerpt]) => statements.map((statement,index) => ({
    statement,
    options:['○ Phù hợp','× Không phù hợp'],
    answer:index + 1 === key ? 0 : 1,
    ...(index === 0 ? {track,context,review:{note,excerpt,answerPage}} : {})
  })));
}

function shinPointChoices(rows) {
  return rows.map(([track,answerPage,options,key,context,note,excerpt]) => ({
    track,answerPage,options,answer:key - 1,context,note,excerpt
  }));
}

const shinPointExercises = [
  {
    id:'points-example-1',group:0,label:'例題1',title:'Ví dụ nghe đúng mốc thời gian',page:2,answerSourcePage:3,
    situationSize:4,judgmentLabel:'phương án',instruction:shinPointMarking,
    items:shinPointJudgments([
      ['a48',null,'この女の人はいつ本を返すと言っていますか。',
        ['今週の金曜日','今週の木曜日','来週の月曜日','再来週の月曜日'],2,
        'Cô ấy không đến được vào thứ Sáu như đã hẹn. Cô đề nghị đến chiều thứ Năm, tức ngày hôm trước.',
        '今週の金曜日に返す約束でしたが、ちょっと行けなくなってしまったんです。それで、前の日の木曜日の夕方、アルバイトの帰りにお宅にうかがってもいいでしょうか。']
    ])
  },
  {
    id:'points-1',group:0,label:'練習1',title:'Nghe tìm lý do và đặc điểm',page:4,answerPage:1,
    situationSize:4,judgmentLabel:'phương án',instruction:shinPointMarking,
    items:shinPointJudgments([
      ['a49',1,'女の人はどうして金曜日に来られませんか。',
        ['アルバイトに行くから','アルバイトの面接があるから','先生と会うから','授業があるから'],2,
        'Thứ Sáu cô ấy đi phỏng vấn việc làm thêm. Hẹn gặp giáo viên là thứ Năm.',
        '男：あ、アルバイトしてるんだ。\n女：ううん、これから始めるの。その面接なんだ。'],
      ['a50',1,'今年の大根はどうですか。',
        ['太くておいしい','細すぎて甘くない','葉が大きい','味がはっきりしない'],1,
        'Trời lạnh làm củ cải năm nay to và ngọt. Mô tả củ nhỏ, vị nhạt nói về thời tiết ấm.',
        '大根は寒さによって、このように大きくしっかりと育ち、甘みのある大根になるんですね。'],
      ['a51',1,'男の人は今日、どうして遅れると言っていますか。',
        ['体の具合が悪いから','電車が止まっているから','事故があったから','仕事が終わらないから'],2,
        'Một người trên tàu thấy không khỏe nên tàu phải dừng. Người để lại lời nhắn nói rõ đây không phải tai nạn.',
        '気分が悪くなった人がいたらしくて、電車が止まっているんです。事故じゃないので、そのうち動くと思うんですけど……。'],
      ['a52',2,'男の留学生はスピーチで何が最も難しかったと言っていますか。',
        ['長いスピーチを覚えること','スピーチのテーマを決めること','日本語でスピーチを書くこと','人の顔を見ながら話すこと'],4,
        'Cậu ấy dành thời gian học thuộc, nhưng nói rõ khó nhất là vừa nhìn khán giả vừa nói.',
        '発表の時、聞いている人たちの顔を見ながら話すのが一番難しかったです。'],
      ['a53',2,'男の人は出張で最も困ったことは何だと言っていますか。',
        ['仕事で問題があったこと','言葉がわからなかったこと','料理が口に合わなかったこと','シャワーのお湯が出なかったこと'],3,
        'Người nam nhắc đến bất đồng ngôn ngữ và vòi sen, nhưng việc khó chịu nhất là ngày nào cũng phải ăn món cay.',
        'でも、それより僕は食事が合わなくてね。毎日あの辛い料理を食べなくちゃいけないのが一番困ったな。']
    ])
  },
  {
    id:'points-example-2-1',group:1,label:'例題2-1',title:'Ví dụ nhận ra lời từ chối gián tiếp',track:'b01',page:5,answerSourcePage:6,numberedOptions:true,
    instruction:'Nghe từng cuộc hội thoại ngắn và chọn ý người nữ muốn nói.',
    items:soundChoiceItems([
      [['行きたい','行きたくない'],null,'男：カラオケ、行かない？\n女：わたし、あんまり上手じゃないから……。'],
      [['食べる','食べない'],null,'男：これ、食べないの？\n女：おなかいっぱいじゃなければ、食べたいんだけど。']
    ],[1,1]).map((item,index)=>({...item,note:[
      'Cô ấy nêu lý do là hát không giỏi để từ chối lời rủ đi karaoke.',
      'Cô ấy nói nếu chưa no thì sẽ muốn ăn. Thực tế cô đã no.'
    ][index]}))
  },
  {
    id:'points-2-1',group:1,label:'練習2-1',title:'Nghe ý định trong câu trả lời',track:'b02',page:7,answerPage:3,numberedOptions:true,
    instruction:'Chọn ý người nữ thực sự muốn truyền đạt, dựa vào phần giải thích hoặc điều kiện trong câu trả lời.',
    items:soundChoiceItems([
      [['テニスをするのは好きだ','テニスをするのは好きではない'],null,'男：テニス、好きなの？\n女：見るだけだけどね。'],
      [['面白い','面白くない'],null,'男：あ、この映画、面白いよね。\n女：出てる人もいいしね。'],
      [['買う','買わない'],null,'男：これ、高いよ。ほんとに買うの？\n女：給料もらったばかりだし、ずっとほしかったから。'],
      [['行く','行かない'],null,'男：夏休み、旅行、行くの？\n女：お金があったら、行きたいんだけどね。'],
      [['している','していない'],null,'男：毎朝、ジョギングしてるの？\n女：ちょっと大変だけどね。'],
      [['片付けてほしい','片付けなくてもいい'],null,'男：これ、片付けましょうか。\n女：あ、また後で使いますから。'],
      [['コーヒーを飲みたい','コーヒーを飲みたくない'],null,'男：コーヒーでもいれましょうか。\n女：おいしいお菓子もありますしね。'],
      [['おいしいから行く','おいしいから行くのではない'],null,'男：あのレストラン、よく行ってるみたいだけど、おいしいの？\n女：そういうわけじゃないんだけど、料理が出てくるのが早くて。'],
      [['買う','買わない'],null,'男：このソファー、いいよね。\n女：うちがもっと広ければ、買いたいけど。'],
      [['行った','行かなかった'],null,'男：昨日の飲み会、行ったの？\n女：先輩に誘われなかったら、行かなかったんだけど。']
    ],[1,0,0,1,0,1,0,1,1,0]).map((item,index)=>({...item,note:[
      'Cô ấy thích xem tennis, còn câu hỏi ở đây là có thích chơi hay không.',
      '「もいいし」 bổ sung một điểm tốt, cho thấy cô đồng tình rằng phim hay.',
      'Vừa nhận lương và đã muốn món này từ lâu là lý do cô định mua.',
      'Đi du lịch là mong muốn nếu có tiền. Câu trả lời hiện tại hàm ý chưa đi.',
      'Cô nhận xét việc chạy mỗi sáng hơi vất vả, hàm ý mình vẫn đang chạy.',
      'Cô sẽ dùng lại sau, nên chưa cần dọn đi.',
      'Cô nhắc đến bánh ngon để đón nhận lời mời uống cà phê.',
      '「そういうわけじゃない」 phủ nhận lý do món ngon. Cô đến vì lên món nhanh.',
      'Cô chỉ muốn mua nếu nhà rộng hơn, nên hiện tại sẽ không mua.',
      'Giả định 「誘われなかったら」 trái với thực tế: cô đã được mời và đã đi.'
    ][index]}))
  },
  {
    id:'points-example-2-2',group:1,label:'例題2-2',title:'Ví dụ theo dõi món quà được chốt',page:7,answerSourcePage:8,
    situationSize:4,judgmentLabel:'phương án',instruction:shinPointMarking,
    items:shinPointJudgments([
      ['b03',null,'女の人は何をあげることにしましたか。',
        ['ネクタイ','お酒','ジョギング用の靴','ジョギング用の服'],4,
        'Bố hiếm khi đeo cà vạt, năm ngoái đã tặng rượu, còn giày khó chọn cỡ. Cô chốt quần áo chạy bộ.',
        '男：じゃ、走るときにはく靴とか着る物なんていいんじゃない？\n女：いいね。靴はサイズが難しいから……、うん、決めた。ありがとう！']
    ])
  },
  {
    id:'points-2-2',group:1,label:'練習2-2',title:'Theo dõi điều được xác nhận và loại bỏ',page:9,answerPage:3,
    situationSize:4,judgmentLabel:'phương án',instruction:shinPointMarking,
    items:shinPointJudgments([
      ['b04',3,'女の人は今、何を習っていますか。',
        ['ピアノ','ダンス','水泳','ダイビング'],3,
        'Piano là sở thích cũ, khiêu vũ và lặn là điều cô muốn thử. Hiện cô đang đi học bơi.',
        '今はね、水泳教室に通ってるんだ。実はダイビングをしたいんだけど、全然うまく泳げないから、先に習い始めたの。'],
      ['b05',4,'女の人がハワイに行った目的は何ですか。',
        ['海で遊ぶため','観光するため','結婚式に出るため','買い物をするため'],3,
        'Đám cưới bạn là lý do cô đi Hawaii. Mua sắm diễn ra lúc về, còn cô không có đủ thời gian tham quan.',
        'だから、ハワイはそんなに興味なかったんだけど、今回は友達の結婚式があったからね。'],
      ['b06',4,'女の人はビデオカメラをどうしますか。',
        ['田中君に借りる','加藤さんから受け取る','鈴木さんに借りる','田中君の弟のを使う'],4,
        'Máy của Tanaka đang cho Katō mượn, Suzuki cũng có kế hoạch dùng máy. Họ chốt dùng máy cũ của em trai Tanaka.',
        '男：あ、そうだ。弟のがあるよ。弟に、前に持ってた古いの、やったんだ。普段使ってないみたいだから、来週持ってくるよ。\n女：ほんと？ 助かる！ じゃ、お願いね。'],
      ['b07',5,'男の人はどうして特急ではなく、各駅停車の電車に乗りたいのですか。',
        ['切符が安いから','すいているから','ゲームをしたいから','女の人と一緒にいたいから'],4,
        'Anh ấy muốn có thêm thời gian ngồi cùng người nữ trên chuyến tàu chậm.',
        '君と2時間半も一緒に座っていられるなんてめったにないことだからね。'],
      ['b08',5,'男の人はどうしてダイエットをすることにしましたか。',
        ['医者に言われたから','妻に言われたから','体が重いと動きにくいから','新しい服を買いたくないから'],4,
        'Anh ấy không muốn phải mua quần áo mới mỗi khi tăng cân, vì muốn dành tiền cho việc khác.',
        '太ると服が着られなくなるんでね。太るたびに新しい服買うより、別のことにお金を使いたいなと思って。']
    ])
  },
  {
    id:'points-example-3',group:2,label:'例題3',title:'Ví dụ nghe lý do được nói ở cuối',page:10,answerSourcePage:11,
    situationSize:4,judgmentLabel:'phương án',instruction:shinPointMarking,
    items:shinPointJudgments([
      ['b09',null,'女の人が中国語を勉強している目的は何ですか。',
        ['仕事で使うため','中国に行くため','友達と話すため','歌の意味を知るため'],4,
        'Các lý do công việc, du lịch và bạn bè đều được nêu, nhưng mục đích thực sự là hiểu nội dung bài hát tiếng Trung.',
        '実は最近、中国のお土産でCDをもらったんですけど、それがすごくいいんです。音楽だけじゃなくて、意味を知りたいなって思って……。']
    ])
  },
  {
    id:'points-3',group:2,label:'練習3',title:'Nghe đến cuối để chọn thông tin trọng điểm',page:12,answerPage:5,
    situationSize:4,judgmentLabel:'phương án',instruction:shinPointMarking,
    items:shinPointJudgments([
      ['b10',5,'妻が考えている赤ちゃんの名前は何ですか。',
        ['さくら','ローズ','ゆり','リリー'],3,
        'Cô ấy chọn hoa bách hợp nở vào tháng Năm và thích tên tiếng Nhật hơn tên tiếng Anh.',
        '女：それより5月は庭のゆりの花がきれいなのよ。ひらがなで二文字、いいと思わない？\n男：英語ではリリーだね。リリーはどう？\n女：それもかわいいわね。だけど、やっぱり日本語の方がいいんじゃない？'],
      ['b11',6,'女の人は何が一番よかったと言っていますか。',
        ['料理がおいしかったこと','相手の人が素敵だったこと','有名な歌手の歌が聞けたこと','友達が幸せそうだったこと'],4,
        'Dù rất thích nghe ca sĩ hát, cô thấy vui nhất khi nhìn bạn mình hạnh phúc.',
        'でも、やっぱり友達の幸せそうな姿を見られたのが、最高だったな。'],
      ['b12',6,'男の人はどうしてその店に行きたいのですか。',
        ['少し歩きたいから','ランチが割引になるから','コーヒーがおいしいから','雑誌が安く買えるから'],2,
        'Lý do đi ăn tại đó hôm nay là có phiếu giảm một nửa giá. Anh ấy cũng muốn mua tạp chí, nhưng không nói tạp chí giảm giá.',
        '実は割引券があってさ。50%オフ、半額だよ。'],
      ['b13',7,'妻はどうして楽しくなさそうなのですか。',
        ['たくさん歩いて疲れたから','犬が歩こうとしなかったから','犬がほかの犬とけんかしたから','おばあさんと言われたから'],4,
        'Người vợ có hơi mệt, nhưng bực vì đứa trẻ gọi mình là bà.',
        'その子がロンに、「いい子にするんだよ。おばあさんを困らせたらだめだよ」って。おばあさんってだれのことよ！'],
      ['b14',7,'子供はどうして弁当を持っていきたくないのですか。',
        ['母親が作ったものを食べたくないから','友達が皆コンビニで買うから','弁当箱が大きすぎるから','コンビニ弁当の方がおいしいから'],3,
        'Bạn bè và món ở cửa hàng chỉ là lý do phụ. Cậu bé không muốn mang hộp cơm quá to cả đi lẫn về.',
        'それより行きも帰りも大きい荷物持って歩かなくて済むから……。']
    ])
  },
  {
    id:'points-check',group:3,label:'確認問題',title:'Kiểm tra nắm thông tin trọng điểm',page:13,answerPage:8,leadTrack:'b15',numberedOptions:true,
    instruction:'Nghe câu hỏi trước, đọc các phương án, rồi nghe đoạn chính và chọn đáp án phù hợp nhất.',
    items:shinPointChoices([
      ['b16',8,['引っ越し会社','水泳教室','英語教室','ホテル'],2,'女の人はどこでアルバイトをしますか。',
        'Cô ấy chọn công việc phù hợp với sở trường là bơi. Những việc còn lại cần sức lực hoặc tiếng Anh.',
        'あ、わたし、水泳は得意なんだ。子供と一緒って楽しそう。\nあー、それもそうだね。やっぱり、自分の得意なことにしよう。'],
      ['b17',8,['市をきれいにするため','体を動かすため','外国人の友達を作るため','市のことを知るため'],4,
        'Cô muốn tìm hiểu thành phố để có thể giới thiệu cho du học sinh ở cùng nhà. Làm sạch công viên cũng là mong muốn nhưng chưa phải mục đích chính.',
        'お寺とか公園とか、面白そうな所をボランティアしながら見つけていきたいと思っています。'],
      ['b18',8,['交通が便利な所だから','会社から泊まるお金がもらえないから','次の日に会社で仕事があるから','次の日に家の用事があるから'],4,
        'Anh ấy về trong ngày vì sáng hôm sau đã có kế hoạch đi ra ngoài cùng gia đình.',
        '朝から家族で出かけることになっててね。忙しいけど仕方がないよ。']
    ])
  }
];
