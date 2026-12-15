'use strict';

const souGrammarTwo = {
  id:'sou-grammar-2',
  book:'sou',
  bookName:'Sō-matome',
  section:'第1章 · 準備をしましょう',
  title:'文法について②',
  subtitle:'Ngữ pháp ② · Nghe hiểu kính ngữ',
  previous:'sou-grammar-1',
  next:'sou-dialogue',
  guide:[
    ['伺う','Có thể là hỏi, nghe hoặc đến thăm. 「ちょっと伺いますが」 thường dùng để mở đầu một câu hỏi.'],
    ['いらっしゃる','Có thể là đi, đến hoặc có mặt. Khi nghe 「こちらにいらしてください」, hãy hiểu là lời mời đến đây.'],
    ['かける','「おかけください」 là lời mời ngồi. Nếu có 「電話」, 「かける」 có thể là gọi điện.'],
    ['Nhận ra ai làm gì','「お／ご〜になる」 thường nói về hành động của người được tôn trọng. Trong các câu như 「お預かりします」, người nói sẽ thực hiện hành động.']
  ],
  groups:[{name:'れんしゅう · p.17',label:'Bài luyện'}],
  exercises:[
    {
      id:'sou-grammar-2-paraphrase',group:0,label:'1番',title:'Chọn nghĩa đúng của câu kính ngữ',track:'07',disc:'1',page:2,guidePage:1,answerPage:1,
      startsWithExample:true,numberedOptions:true,instruction:'Nghe từng câu rồi chọn cách diễn đạt có cùng nghĩa.',
      items:[
        {
          options:['どこから来ましたか','どこに住んでいますか'],answer:1,clip:[12.6,17],
          heard:'どちらにお住まいですか。',
          note:'お住まいですか là cách hỏi lịch sự về nơi đang sống. 「どちらに」 hỏi ở đâu, còn 「どこから」 hỏi từ đâu đến.'
        },
        {
          options:['仕事は何をしているか','注文は何にするか'],answer:1,clip:[18.8,22.95],
          heard:'何になさいますか。',
          note:'Trong ngữ cảnh gọi món, 「何になさいますか」 là “Quý khách chọn món gì?”. なさる là dạng tôn kính của する.'
        },
        {
          options:['荷物を預かります','荷物を預かってください'],answer:0,clip:[24.9,29.45],
          heard:'お荷物、お預かりいたします。',
          note:'Người nói sẽ nhận giữ hành lý cho khách. 「お預かりいたします」 diễn đạt việc mình làm một cách khiêm nhường.'
        },
        {
          options:['電話をかけてください','座って待ってください'],answer:1,clip:[31.2,35.9],
          heard:'おかけになってお待ちください。',
          note:'「おかけになって」 ở đây là mời ngồi. 「お待ちください」 là lời đề nghị đợi.'
        },
        {
          options:['メニューを持ってきました','メニューを持ってきてください'],answer:0,clip:[37.7,42.05],
          heard:'メニューをお持ちしました。',
          note:'「お持ちしました」 cho biết người nói đã mang thực đơn tới. Lời nhờ mang đến sẽ dùng 「持ってきてください」.'
        }
      ]
    },
    {
      id:'sou-grammar-2-dialogues',group:0,label:'2番',title:'Hiểu kính ngữ trong tình huống',track:'08',disc:'1',page:2,guidePage:1,answerPage:1,
      numberedOptions:true,instruction:'Nghe đoạn hội thoại hoặc lời thông báo rồi chọn câu khớp với nội dung.',
      items:[
        {
          options:['男の人は女の人に聞きたいことがある。','男の人は女の人を訪問する。','男の人は女の人にいつ来るか聞いた。'],
          answer:0,clip:[1.3,7.1],excerpt:'ちょっと、伺いますが…。 — はい、なんでしょう。',
          note:'「ちょっと、伺いますが」 ở đây là “Cho tôi hỏi một chút”. Người phụ nữ đáp “Vâng, có chuyện gì vậy?”.'
        },
        {
          options:['男の人は明日の10時までここにいる。','男の人は明日10時までにここに来る。','女の人は明日10時までにここに来る。'],
          answer:1,clip:[8.8,16.55],excerpt:'では、明日10時までにこちらにいらしてください。',
          note:'Người phụ nữ mời người đàn ông đến đây chậm nhất lúc 10 giờ ngày mai. 「までに」 chỉ hạn phải đến, còn 「まで」 chỉ thời điểm kết thúc một hoạt động.'
        },
        {
          options:['男の人はだれかを探しているようです。','男の人は道に迷ったようです。','女の人は店員のようです。'],
          answer:2,clip:[18.35,24.95],excerpt:'何か、お探しですか。 — いえ、見てるだけです。',
          note:'Cô hỏi khách có đang tìm món gì không, còn anh đáp chỉ đang xem. Cách trao đổi này gợi ra tình huống nhân viên hỏi khách trong cửa hàng.'
        },
        {
          options:['男の人は番号札2番の人を呼びました。','男の人はクーポンを持っている人を呼びました。','男の人はレジの順番が次の人を呼びました。'],
          answer:2,clip:[26.7,31.95],excerpt:'2番目にお待ちのお客様、こちらにどうぞ。',
          note:'「2番目にお待ち」 là người đang chờ thứ hai trong hàng, tức khách tiếp theo được mời sang quầy. Vé số 2 sẽ được gọi bằng 「番号札2番」.'
        },
        {
          options:['お客さんは注文を決めたら、ボタンを押して店員を呼ぶ。','お客さんは、パネルのボタンを押して注文する。','お客さんは注文が決まったら、紙に書いて店員に渡す。'],
          answer:0,clip:[33.75,49.05],excerpt:'お決まりになりましたら、こちらのボタンを押して、お知らせください。',
          note:'Khi quyết định gọi món, khách bấm nút để báo cho nhân viên. 「お知らせください」 nghĩa là “xin báo cho chúng tôi biết”.'
        }
      ]
    }
  ]
};
