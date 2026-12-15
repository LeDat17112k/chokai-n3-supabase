'use strict';

const shinIntroSection = {id:'shin-intro', label:'問題紹介', category:'Giới thiệu dạng bài', count:6};
const shinIntroExamples = [
  {
    id:'shin-intro-02', number:2, type:'ポイント理解', example:'例題2', page:4, track:'02', category:'Nắm thông tin chính',
    name:'Hẹn đi uống cùng bạn', answer:1,
    options:['アルバイトがあるから','子供の世話をするから','友達の結婚式に行くから','週末は休みではないから'],
    lines:[
      ['Đề','女の人と男の人が話しています。男の人はどうして飲み会に行けませんか。'],
      ['Nữ','渡辺君、あしたの飲み会、行く？'],
      ['Nam','あー、行こうと思っていたんだけど……。'],
      ['Nữ','あ、アルバイトの日か。'],
      ['Nam','それは前から休みもらってたからいいんだけど。あしたはさ、姉の子供を預かってほしいって頼まれちゃってね。友達の結婚式に行くからって。'],
      ['Nữ','あ、お兄さんはいないの？'],
      ['Nam','うん、いつもなら週末は休みなんだけど……。子供が1人じゃかわいそうだしね。'],
      ['Nữ','ふうん。大変そうだけど、頑張ってね。'],
      ['Đề','男の人はどうして飲み会に行けませんか。']
    ],
    reason:'Anh ấy đã xin nghỉ làm thêm. Chị gái đi đám cưới và nhờ anh trông con, nên anh không đi uống cùng bạn được.',
    words:[
      ['飲み会','のみかい','buổi tụ tập uống cùng nhau'],['アルバイト','あるばいと','việc làm thêm'],
      ['休みもらってた','やすみもらってた','đã xin nghỉ từ trước','休みをもらう'],
      ['預かって','あずかって','trông, giữ hộ','預かる'],['頼まれちゃって','たのまれちゃって','được nhờ, lỡ nhận lời nhờ','頼まれる'],
      ['結婚式','けっこんしき','lễ cưới'],['週末','しゅうまつ','cuối tuần'],['かわいそう','かわいそう','tội nghiệp']
    ]
  },
  {
    id:'shin-intro-03', number:3, type:'概要理解', example:'例題3', page:6, track:'03', category:'Hiểu ý chính toàn đoạn',
    name:'Một đoạn nói trên truyền hình', answer:1, audioOnly:true,
    options:['人が緊張する理由','落ち着くための方法','両親への感謝の伝え方','力の入れ方と緊張の関係'],
    lines:[
      ['Đề','テレビで女の人が話しています。'],
      ['Nữ','試験の時などに、緊張してしまって困ったことはありませんか。そんな時に役立つ、いくつかのやり方をご紹介しましょう。'],
      ['Nữ','ある人は、緊張しているときに「お父さん、ありがとう。お母さん、ありがとう」とほかの人への感謝を心の中で言うと、落ち着けるそうです。'],
      ['Nữ','また、体に一度ぐっと力を入れて、その後力を抜くと、落ち着けるという人もいます。一度試してみてはいかがですか。'],
      ['Đề','女の人は何について話していますか。']
    ],
    reason:'Câu 「いくつかのやり方をご紹介しましょう」 báo trước trọng tâm. Thầm cảm ơn và thả lỏng cơ thể là hai ví dụ về cách lấy lại bình tĩnh.',
    words:[
      ['緊張','きんちょう','căng thẳng, hồi hộp'],['役立つ','やくだつ','có ích'],
      ['ご紹介しましょう','ごしょうかいしましょう','xin giới thiệu','紹介する'],
      ['感謝','かんしゃ','lòng biết ơn'],['落ち着ける','おちつける','có thể bình tĩnh lại','落ち着く'],
      ['力を抜く','ちからをぬく','thả lỏng, thôi gồng'],['試してみて','ためしてみて','thử làm xem','試す']
    ]
  },
  {
    id:'shin-intro-04', number:4, type:'発話表現', example:'例題4', page:8, track:'04', category:'Chọn cách nói phù hợp với tình huống',
    name:'Điền giấy tờ ở trường', answer:1, audioOnly:true, scene:'media/shin-intro/scene.webp',
    sceneAlt:'Tại quầy trường đại học, mũi tên chỉ vào người đang cầm giấy tờ hỏi nhân viên.',
    options:[
      'あの、この書類の書き方、教えてもよろしいでしょうか。',
      'あの、この書類の書き方、教えていただきたいんですけど。',
      'あの、この書類の書き方、教えていただきましょうか。'
    ],
    lines:[['Đề','大学で事務の人に書類の書き方を聞きます。何と言いますか。']],
    reason:'Người được chỉ bằng mũi tên muốn nhờ nhân viên chỉ cách điền. 「教えていただきたいんですけど」 diễn đạt lời nhờ lịch sự. 「教えてもよろしいでしょうか」 lại hỏi mình có thể hướng dẫn được không.',
    words:[
      ['事務の人','じむのひと','nhân viên hành chính'],['書類','しょるい','giấy tờ, hồ sơ'],['書き方','かきかた','cách viết, cách điền'],
      ['教えていただきたい','おしえていただきたい','tôi muốn nhờ anh/chị chỉ giúp','教える'],
      ['よろしいでしょうか','よろしいでしょうか','có được không ạ']
    ]
  },
  {
    id:'shin-intro-05-1', number:5, type:'即時応答', example:'例題5・(1)', page:10, track:'05', clip:1,
    category:'Phản xạ nhanh', name:'Xin phép ngồi', answer:2, audioOnly:true,
    options:['いえ、おかげさまで。','はい、失礼します。','ええ、おかけください。'],
    lines:[['Câu mở đầu','座ってもかまいませんか。']],
    reason:'「座ってもかまいませんか」 là xin phép ngồi. 「ええ、おかけください」 đồng ý và mời người kia ngồi.',
    words:[
      ['座ってもかまいませんか','すわってもかまいませんか','tôi ngồi được không ạ','座る'],
      ['おかげさまで','おかげさまで','nhờ ơn anh/chị, may nhờ vậy'],
      ['失礼します','しつれいします','xin phép, xin thất lễ'],['おかけください','おかけください','xin mời ngồi']
    ]
  },
  {
    id:'shin-intro-05-2', number:6, type:'即時応答', example:'例題5・(2)', page:10, track:'05', clip:2,
    category:'Phản xạ nhanh', name:'Hỏi lý do đến muộn', answer:1, audioOnly:true,
    options:['今日は自転車だよ。','電車が止まってて。','ポストに入れたよ。'],
    lines:[['Câu mở đầu','今日、なんで遅れたの？']],
    reason:'「なんで」 hỏi lý do đến muộn. 「電車が止まってて」 nêu nguyên nhân là tàu đã dừng chạy.',
    words:[
      ['なんで','なんで','tại sao'],['遅れた','おくれた','đến muộn, bị trễ','遅れる'],
      ['自転車','じてんしゃ','xe đạp'],['止まってて','とまってて','bị dừng, cách nói của 止まっていて','止まる'],
      ['ポスト','ぽすと','hòm thư']
    ]
  }
];
