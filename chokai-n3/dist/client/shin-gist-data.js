'use strict';

const shinGistGroups = [
  {name:'話題をつかみ、全体として言いたいことを考える',label:'Nắm chủ đề và ý chính toàn đoạn'},
  {name:'前置きの表現を手がかりにして意図を考える',label:'Dựa vào lời mở đầu để hiểu ý định'},
  {name:'話のパターンを手がかりにして意見・主張を聞き取る',label:'Nhận ra quan điểm qua cách triển khai'},
  {name:'確認問題',label:'Kiểm tra cuối mục'}
];

const shinGistTopicSteps = ['Chủ đề','Nội dung về chủ đề','Câu hỏi cuối'];
const shinGistIntentSteps = ['Chọn chủ đề','Chọn lời nói thể hiện ý định','Câu hỏi cuối'];
const shinGistOpinionSteps = ['Nhận ra quan điểm','Câu hỏi cuối'];

function shinGistQuestion(options,key,fields = {}) {
  return {options,answer:key - 1,...fields};
}

function shinGistFinal(replayTrack,[track,answerPage,context,options,key,note,excerpt]) {
  return shinGistQuestion(options,key,{track,answerPage,context,note,excerpt,replayTrack,audioOnly:true});
}

function shinGistTopics(track,[topic,topicKey,detail,detailKey],final) {
  return [
    shinGistQuestion(topic,topicKey,{track,prompt:'Đoạn nghe nói về chủ đề gì?'}),
    shinGistQuestion(detail,detailKey,{prompt:'Người nói trình bày điều gì về chủ đề đó?'}),
    shinGistFinal(track,final)
  ];
}

function shinGistIntent(track,topicModel,noteModel,[topicChoices,noteChoices],final) {
  return [
    {track,selfReview:true,modelAnswer:topicModel,choices:topicChoices,prompt:'Chủ đề của đoạn nghe là gì?'},
    {replayTrack:track,selfReview:true,modelAnswer:noteModel,choices:noteChoices,prompt:'Nghe lại và chọn câu cho thấy rõ người nói muốn gì.'},
    shinGistFinal(null,final)
  ];
}

function shinGistOpinion(track,options,final) {
  return [
    shinGistQuestion(options,2,{track,optionLabels:['a','b'],prompt:'Quan điểm của người nói gần với phương án nào hơn?'}),
    shinGistFinal(track,final)
  ];
}

const shinGistExercises = [
  {
    id:'gist-example-1',group:0,label:'例題1',title:'Ví dụ tách chủ đề khỏi ý chính',page:2,answerSourcePage:3,
    situationSize:3,steps:shinGistTopicSteps,numberedOptions:true,
    instruction:'Nghe đoạn để trả lời hai bước đầu. Sau đó nghe lại đoạn rồi phát track câu hỏi cuối.',
    items:shinGistTopics('b19',[
      ['いい石けん','手作り石けん','石けんに入っている物'],2,
      ['作る人が増えている','安心して使える','色と香りがよい'],1
    ],['b20',null,'女の人は何について説明していますか。',
      ['手作り石けんの材料','石けんを手作りする理由','自分で石けんを作るときの注意'],2,
      'Đoạn mở đầu giới thiệu xà phòng tự làm. Trọng tâm của cả đoạn là lý do nhiều người thích tự làm xà phòng.',
      '理由を聞いてみると、色も香りも形も自分の好きなようにでき、特に、中に入れる材料を自分で選べるのがいいそうです。'])
  },
  {
    id:'gist-1',group:0,label:'練習1',title:'Tìm chủ đề rồi xác định ý chính',page:4,answerPage:1,
    situationSize:3,steps:shinGistTopicSteps,numberedOptions:true,
    instruction:'Mỗi đoạn có ba bước. Nghe đoạn chính để trả lời hai bước đầu, nghe lại đoạn và phát track câu hỏi cuối để làm bước 3.',
    items:[
      ...shinGistTopics('b21',[
        ['寒い季節の祭り','珍しい祭り','自然に関係する祭り'],2,
        ['多い','短い','冬にする'],2
      ],['b22',1,'男の人は何について話していますか。',
        ['日本のいろいろなお祭り','日本の冬のお祭り','日本で最も短いお祭り'],3,
        'Các lễ hội nói chung là phần dẫn. Lễ hội đặc biệt được giới thiệu chỉ kéo dài một phút.',
        '今日ご紹介するこのお祭りは、たった1分で終わってしまいます。']),
      ...shinGistTopics('b23',[
        ['りんごを毎日食べるダイエット','運動するダイエット','規則正しい生活をするダイエット'],1,
        ['体によくない','簡単にやせられる','一緒にやれば楽しい'],1
      ],['b24',2,'男の人が伝えたいことは何ですか。',
        ['りんごは皮をむいて食べたほうがいい','りんごだけ食べるのはよくない','みんなで運動するのは楽しい'],2,
        'Anh ấy phản đối cách giảm cân chỉ ăn táo. Tập thể dục là phương án thay thế được đưa ra cuối đoạn.',
        'りんごばかりじゃ、かえって体に悪いよ。']),
      ...shinGistTopics('b25',[
        ['牧場','牛','牛乳'],1,
        ['3種類の牛の牛乳を比べられる','茶色の牛が人気がある','アイスクリームやチーズが食べられる'],1
      ],['b26',2,'女の人は何についてレポートしていますか。',
        ['牛の種類','牛乳の味が比べられる牧場','牛乳から作られる食品'],2,
        'Người dẫn giới thiệu một trang trại có thể so sánh hương vị sữa của ba loại bò. Kem và phô mai là ví dụ về cách trải nghiệm.',
        '牛の種類によって牛乳の味が違うんですよ。ここでは、アイスクリームやチーズの味も食べ比べることができるんです。']),
      ...shinGistTopics('b27',[
        ['流行しているファッション','シャツとネクタイの組み合わせ','ジーンズとTシャツの組み合わせ'],2,
        ['落ち着いた組み合わせの方がいい','新しくて好きな組み合わせだ','歌手みたいなファッションがいい'],1
      ],['b28',3,'お姉さんが伝えたいことは何ですか。',
        ['ジーンズとTシャツを着たほうがいい','自分のファッション感覚は古い','組み合わせを替えたほうがいい'],3,
        'Người chị muốn em đổi cách phối áo sơ mi và cà vạt sang kiểu nhã hơn.',
        '普通の人はもう少し落ち着いた組み合わせの方がいいような気がするけど……。'])
    ]
  },
  {
    id:'gist-example-2',group:1,label:'例題2',title:'Ví dụ nghe lời mở đầu và ý định',page:6,answerSourcePage:7,
    situationSize:3,steps:shinGistIntentSteps,numberedOptions:true,
    instruction:'Chọn chủ đề và câu thể hiện ý định, rồi nghe câu hỏi cuối. Hai bước đầu dùng để tự đối chiếu.',
    items:shinGistIntent('b29','（山口さんに借りた）ノート','返しといてくれないかな',
        [["おばあさんのお見舞い","（山口さんに借りた）ノート","山口さんへの電話"],["返しといてくれないかな","昨日山口さんに借りたんだけど","お見舞いに行くんだけど"]],
      ['b30',null,'女の人は友達のうちに何をしに来ましたか。',
        ['お見舞いに来た','ノートを借りに来た','ノートを預けに来た'],3,
        'Cô đến gửi quyển vở để bạn trả giúp. Việc đi thăm bà là lý do cô không thể tự trả.',
        'えーと、このノート、昨日山口さんに借りたんだけど、返しといてくれないかな。'])
  },
  {
    id:'gist-2',group:1,label:'練習2',title:'Chọn dấu hiệu cho biết người nói muốn gì',page:8,answerPage:3,
    situationSize:3,steps:shinGistIntentSteps,numberedOptions:true,
    instruction:'Chọn chủ đề, nghe lại để chọn câu thể hiện ý định, rồi nghe câu hỏi cuối. Hai bước đầu dùng để tự đối chiếu.',
    items:[
      ...shinGistIntent('b31','ホームステイ','この学校の学生でなくても申し込めますか',
        [["日本語の授業","ホームステイ","妹の学校"],["パンフレットはどこにありますか","妹と一緒に行きたいんです","この学校の学生でなくても申し込めますか"]],
        ['b32',4,'女の人は何をしに来ましたか。',
          ['ホームステイにどうやって申し込むか聞きに来た','ホームステイにだれが参加できるか聞きに来た','ホームステイのパンフレットをもらいに来た'],2,
          'Cô hỏi ai đủ điều kiện đăng ký vì muốn tham gia cùng em gái không học tại trường.',
          'ということは、この学校の学生でなくても申し込めますか。']),
      ...shinGistIntent('b33','試験','受けられなくなってしまって',
        [["試験","会社の紹介","面接の練習"],["来月の試験のことなんですけど","受けられなくなってしまって","会社の面接があるんです"]],
        ['b34',4,'男の留学生は先生のところへ何をしに来ましたか。',
          ['試験の日を相談しに来た','面接の練習を頼みに来た','会社を紹介してもらいに来た'],1,
          'Lịch phỏng vấn trùng ngày thi, nên cậu ấy đến trao đổi với giáo viên về ngày thi.',
          '来月の試験のことなんですけど、ちょっと受けられなくなってしまって……。']),
      ...shinGistIntent('b35','今の仕事','今とは違う形で働けないかと思っている／夜遅くまで働くのがちょっと……',
        [["会社の新しい仕事","退職の手続き","今の仕事"],["今とは違う形で働けないかと思っている／夜遅くまで働くのがちょっと……","毎日でもいいんですけど","今の仕事は好きなんです"]],
        ['b36',5,'女の人は部長に何を話しに来ましたか。',
          ['仕事の内容がつまらないこと','今の会社を辞めたいこと','働く時間が長すぎること'],3,
          'Cô vẫn thích công việc và có thể đi làm mỗi ngày. Điều cô muốn trao đổi là việc thường phải làm đến khuya.',
          '毎日でもいいんですけど、夜遅くまで働くのがちょっと……。'])
    ]
  },
  {
    id:'gist-example-3',group:2,label:'例題3',title:'Ví dụ nhận ra quan điểm sau 「しかし」',page:9,answerSourcePage:10,
    situationSize:2,steps:shinGistOpinionSteps,numberedOptions:true,
    instruction:'Nghe đoạn và chọn quan điểm gần nhất. Nghe lại đoạn rồi phát câu hỏi cuối.',
    items:shinGistOpinion('b37',['社員にたくさん物を売ってもらいたい','お客様に喜んでもらいたい'],
      ['b38',null,'社長が言いたいことは何ですか。',
        ['たくさん物を買ってもらえるように頑張ってほしい','ご飯を食べていけるように頑張ってほしい','人に喜んでもらえるように頑張ってほしい'],3,
        'Giám đốc thừa nhận bán hàng quan trọng. Sau 「しかし」, ông nói điều mong muốn là làm khách vui và nhận được lời cảm ơn.',
        'お客様にありがとうと言ってもらうこと、喜んでもらうことが働く力になるのだと思います。'])
  },
  {
    id:'gist-3',group:2,label:'練習3',title:'Tìm quan điểm sau phần dẫn nhập',page:11,answerPage:5,
    situationSize:2,steps:shinGistOpinionSteps,numberedOptions:true,
    instruction:'Chọn phương án a/b gần với quan điểm của người nói. Nghe lại và mở track câu hỏi cuối để làm bước 2.',
    items:[
      ...shinGistOpinion('b39',['おいしくて簡単な料理を教えたい','料理に使う材料について教えたい'],
        ['b40',5,'先生は何を教えたいと言っていますか。',
          ['おいしい料理の作り方','家族のための料理の作り方','料理の材料についての知識'],3,
          'Giáo viên nói lớp này tập trung vào nguồn gốc và dinh dưỡng của nguyên liệu.',
          '自分たちの体に入る物がどこから来て、どんな栄養があるのかをきちんと知って、安心して家族のために料理を作れるようになる。']),
      ...shinGistOpinion('b41',['いろいろな所を見てみたい','1か所でゆっくり過ごしたい'],
        ['b42',6,'女の人はどんな旅行がいいと言っていますか。',
          ['いろいろな所を見て回る','1か所でいろいろなことをする','1か所でゆっくり過ごす'],3,
          'Cô ấy thích thư thả ngắm cảnh ở một nơi hơn là chạy nhiều điểm hoặc cố làm thật nhiều hoạt động.',
          'せっかく景色がきれいな場所に行くんだから、景色を楽しみながらのんびりと過ごすっていうのも、いいんじゃないかな。']),
      ...shinGistOpinion('b43',['「みんな」という言葉は簡単に使えていい','「みんな」という言葉は正しく使われていない'],
        ['b44',6,'男の人が言いたいことは何ですか。',
          ['「みんな」という言葉は便利だ','「みんな」という言葉は使ってはいけない','言葉は意味に注意して使ったほうがいい'],3,
          'Từ 「みんな」 chỉ là ví dụ về cách dùng từ thiếu chính xác. Ông khuyên chú ý nghĩa của từ khi nói.',
          '言葉はもう少し正しく使うようにしたほうがいいのではないでしょうか。'])
    ]
  },
  {
    id:'gist-check',group:3,label:'確認問題',title:'Kiểm tra hiểu ý chính toàn đoạn',page:12,answerPage:7,leadTrack:'b45',numberedOptions:true,
    instruction:'Nghe cả đoạn trước, sau đó nghe câu hỏi và bốn phương án. Chọn đáp án diễn đạt đúng ý chính.',
    items:[
      shinGistQuestion(['連休中は行くのをやめたほうがいい','早く行って早く帰ってきたほうがいい','去年と同じ時間に出るのがいい','バスで行かないほうがいい'],2,{
        track:'b46',answerPage:7,context:'男の人が伝えたいことは何ですか。',audioOnly:true,
        note:'Anh ấy muốn đi sớm để tránh đông và về sớm để tránh tắc đường, vì hôm sau nữa còn đi làm.',
        excerpt:'少しでもすいているうちに着いたほうが時間の無駄がないと思うんだけど。'
      }),
      shinGistQuestion(['化粧品の選び方を覚えたほうがいい','高い化粧品を使ったほうがいい','顔をしっかり洗ったほうがいい','新しい化粧品を使ったほうがいい'],3,{
        track:'b47',answerPage:7,context:'女の人は何と言っていますか。',audioOnly:true,
        note:'Người nói đưa mỹ phẩm ra để dẫn vào thông điệp chính: cần học cách rửa mặt sạch trước.',
        excerpt:'新しい化粧品を買ってみる前に、まずは正しい顔の洗い方を覚えてください。'
      })
    ]
  }
];
