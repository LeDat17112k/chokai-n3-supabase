'use strict';

const souGrammarOne = {
  id:'sou-grammar-1',
  book:'sou',
  bookName:'Sō-matome',
  section:'第1章 · 準備をしましょう',
  title:'文法について①',
  subtitle:'Ngữ pháp ① · Ai thực hiện hành động?',
  previous:'sou-pronunciation',
  next:'sou-grammar-2',
  guide:[
    ['〜てあげる・〜てくれる・〜てもらう','Với AがBに〜てあげる／〜てくれる, A làm việc đó. Với AがBに〜てもらう, B là người làm.'],
    ['Thể bị động','Trong BがAにほめられる, A khen còn B được khen. Nghe từ đứng trước に để tìm người thực hiện.'],
    ['Thể sai khiến','Với AがBに〜させる, A khiến hoặc cho phép B làm. Với BがAに〜させられる, B bị A bắt làm. Khi xin phép bằng 〜させてください, chính người nói sẽ làm.']
  ],
  groups:[{name:'れんしゅう · p.15',label:'Bài luyện'}],
  exercises:[
    {
      id:'sou-grammar-1-who',group:0,label:'1番',title:'Nghe và xác định ai làm',track:'05',disc:'1',page:2,guidePage:1,answerPage:1,
      startsWithExample:true,numberedOptions:true,instruction:'Nghe hội thoại rồi chọn ai thực hiện hành động ghi trong câu hỏi.',
      items:[
        {
          prompt:'だれが持ってきましたか。',answer:1,clip:[16.1,21.9],
          excerpt:'あ、持ってきてくれたの？ — ええ。',
          note:'Người đàn ông hỏi người phụ nữ có mang đồ đến giúp mình không. Cô xác nhận bằng ええ.'
        },
        {
          prompt:'だれが写真を撮りますか。',answer:0,clip:[23.8,30.9],
          excerpt:'写真を撮らせていただけないでしょうか。',
          note:'撮らせていただけないでしょうか là lời xin phép chụp ảnh. Người đàn ông nói câu này nên chính anh sẽ chụp.'
        },
        {
          prompt:'だれが行きますか。',answer:2,clip:[32.7,39],
          excerpt:'森さんに行ってもらおうか。',
          note:'Trong 森さんに行ってもらう, người được nhờ đi là Mori, đứng trước に.'
        },
        {
          prompt:'だれが仕事を手伝いましたか。',answer:1,clip:[40.8,48.05],
          excerpt:'森さんに仕事を手伝わされたんだって？',
          note:'手伝わされた là “bị bắt giúp”. Mori là người yêu cầu, còn người phụ nữ mới là người đã giúp.'
        },
        {
          prompt:'だれが使いますか。',answer:0,clip:[49.85,55.7],
          excerpt:'それ、ぼくにも使わせて。',
          note:'Người đàn ông xin cho mình dùng với. ぼくにも và 使わせて cho biết chính anh sẽ dùng.'
        }
      ].map(item => ({...item,options:['男の人','女の人','森さん']}))
    },
    {
      id:'sou-grammar-1-meaning',group:0,label:'2番',title:'Chọn câu đúng với hội thoại',track:'06',disc:'1',page:2,guidePage:1,answerPage:1,
      numberedOptions:true,instruction:'Nghe mỗi hội thoại và chọn câu mô tả đúng người thực hiện hành động.',
      items:[
        {
          options:['男の人は女の人にペンを貸してくれます。','女の人は男の人にペンを借りてあげます。','男の人は女の人にペンを貸してもらいます。'],
          answer:2,clip:[1.45,6.9],excerpt:'このペン、借りてもいい？ — いいですよ。',
          note:'Người đàn ông xin mượn bút bằng 借りてもいい？. Vì vậy anh được người phụ nữ cho mượn, tức 貸してもらう.'
        },
        {
          options:['女の人は森さんにほめられました。','男の人は森さんにほめられました。','森さんは男の人に女の人をほめさせました。'],
          answer:0,clip:[8.7,15.35],excerpt:'森さんに、ほめられたんだって？ — ええ、そうなの。',
          note:'Người đàn ông hỏi cô có được Mori khen không. Cô xác nhận. Với 森さんにほめられた, Mori là người khen.'
        },
        {
          options:['男の人は森さんに書類を作らせました。','女の人は男の人に書類を作ってあげます。','男の人は女の人に書類を作らせられます。'],
          answer:1,clip:[17.3,31.1],excerpt:'じゃ、私がいたしましょうか。 — そうしていただけますか。助かります。',
          note:'Ban đầu anh định nhờ Mori, nhưng cô chủ động đề nghị làm và anh nhận lời. Người làm giấy tờ cho anh là người phụ nữ.'
        },
        {
          options:['女の人は明日男の人を病院に行かせてあげます。','女の人は明日男の人に病院に行かせてもらいます。','女の人は明日男の人に病院に行ってもらいます。'],
          answer:1,clip:[33,49.1],excerpt:'明日、午前中に病院へ行ってきてもよろしいですか。 — ええ、かまいませんよ。',
          note:'Người phụ nữ xin phép đi bệnh viện sáng mai, anh đồng ý. Cô là người đi, anh là người cho phép.'
        },
        {
          options:['男の人は森さんにお酒をたくさん飲まされた。','男の人は森さんにお酒をたくさん飲ませた。','男の人は森さんにお酒をたくさん飲まれた。'],
          answer:0,clip:[51,62.55],excerpt:'昨日、森さんが飲め飲めって言うもんだから。',
          note:'Mori liên tục giục uống nên người đàn ông uống nhiều. 飲まされた diễn tả anh bị thúc ép uống.'
        }
      ]
    }
  ]
};
