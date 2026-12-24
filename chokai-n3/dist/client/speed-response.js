const speedResponseAnswers = [1,1,3,2,1,2,1,2,1,1,2,2,2,3];

const speedResponse = [
  {
    title:'Ở quầy thanh toán',
    question:'お支払いはカードになさいますか、それとも現金になさいますか。',
    options:['現金にします。','現金をお願いします。','現金になさいます。'],
    reason:'Người hỏi đưa ra hai cách thanh toán. Khách dùng 「現金にします」 để nói “tôi chọn trả tiền mặt”. 「なさいます」 là kính ngữ dùng cho hành động của người được kính trọng, như khách hàng trong câu mở đầu.',
    words:[['お支払い','おしはらい','việc thanh toán'],['それとも','それとも','hay là'],['現金','げんきん','tiền mặt'],['なさいます','なさいます','làm, kính ngữ của する','なさる']]
  },
  {
    title:'Chào đồng nghiệp cuối ngày',
    question:'じゃ、すみません、お先に失礼します。',
    options:['お疲れさまでした。','どうぞ失礼してください。','お世話になりました。'],
    reason:'Khi đồng nghiệp nói 「お先に失礼します」 để chào về trước, đáp 「お疲れさまでした」 là tự nhiên. 「お世話になりました」 dùng để cảm ơn vì đã được giúp đỡ, chẳng hạn khi chia tay sau một thời gian làm việc chung.',
    words:[['お先に失礼します','おさきにしつれいします','xin phép về trước'],['お疲れさまでした','おつかれさまでした','lời chào ghi nhận công sức của đồng nghiệp'],['お世話になりました','おせわになりました','cảm ơn vì đã giúp đỡ']]
  },
  {
    title:'Nhớ lại một mốc thời gian',
    question:'レポートの締め切りっていつだっけ？',
    options:['来週の木曜はどうだっけ？','来週の木曜がよかったっけ？','来週の木曜じゃなかったっけ？'],
    reason:'Người hỏi muốn nhớ lại hạn nộp đã có sẵn. 「来週の木曜じゃなかったっけ？」 đáp bằng một mốc cụ thể và diễn đạt sự chưa chắc chắn: “Chẳng phải thứ Năm tuần sau sao?”.',
    words:[['締め切り','しめきり','hạn chót'],['いつだっけ','いつだっけ','là khi nào nhỉ?'],['来週','らいしゅう','tuần sau'],['木曜','もくよう','thứ Năm']]
  },
  {
    title:'Bạn nói về sức khỏe',
    question:'昨日から熱があって……。体もだるいし。',
    options:['それは無理だよ。','無理しちゃだめだよ。','無理なこと言わないで。'],
    // Track 72, 7.95–9.42 s. The printed scan crops the first response.
    reason:'「それは無理だよ」 có nghĩa là “Chuyện đó thì không được đâu”, không phù hợp khi bạn đang kể mình bị ốm. 「無理しちゃだめだよ」 là lời nhắc bạn đừng cố quá khi đang sốt và mệt. 「無理なこと言わないで」 lại bảo người kia đừng nói hoặc đòi hỏi điều quá sức.',
    words:[['熱があって','ねつがあって','đang bị sốt','熱がある'],['だるい','だるい','uể oải, mệt rã rời'],['それは無理だよ','それはむりだよ','chuyện đó thì không được đâu','無理'],['無理しちゃだめ','むりしちゃだめ','đừng cố quá'],['無理なこと','むりなこと','điều quá sức hoặc khó thực hiện']]
  },
  {
    title:'Có người muốn nói chuyện',
    question:'あのう、今ちょっとよろしいでしょうか。',
    options:['はい、何でしょうか。','それは、よろしいですね。','こちらこそ、よろしくお願いします。'],
    reason:'「今ちょっとよろしいでしょうか」 là lời hỏi xem bạn có thể dành một chút thời gian không. 「はい、何でしょうか」 mời người kia nói tiếp.',
    words:[['今ちょっと','いまちょっと','ngay bây giờ một lát'],['よろしいでしょうか','よろしいでしょうか','có tiện không ạ?'],['何でしょうか','なんでしょうか','có việc gì vậy ạ?'],['こちらこそ','こちらこそ','chính tôi mới là người nên nói vậy']]
  },
  {
    title:'Đáp lại khi người khác hỏi thăm',
    question:'あっ、すみません！ 足、大丈夫ですか。',
    options:['いえ、どういたしまして。','ええ、大したことありません。','はい、こちらこそ申し訳ありません。'],
    reason:'Người kia vừa xin lỗi và hỏi chân bạn có sao không. 「大したことありません」 trấn an rằng không có gì nghiêm trọng. 「どういたしまして」 thường dùng khi đáp lời cảm ơn.',
    words:[['足','あし','chân'],['大丈夫','だいじょうぶ','ổn, không sao'],['大したことありません','たいしたことありません','không có gì nghiêm trọng'],['申し訳ありません','もうしわけありません','thành thật xin lỗi']]
  },
  {
    title:'Có người nhờ mang tài liệu',
    question:'悪いけど、このファイルも持ってって。',
    options:['わかった。どこへ？','いいよ。持ってあげる。','いいよ。じゃ、一緒に持とうか。'],
    reason:'「持ってって」 là cách nói gọn của 「持っていって」. Người nghe đồng ý rồi hỏi cần mang tập tài liệu đến đâu. Câu 3 chuyển thành đề nghị cả hai cùng mang.',
    words:[['悪いけど','わるいけど','ngại quá nhưng cho mình nhờ'],['ファイル','ふぁいる','tập hồ sơ, tài liệu'],['持ってって','もってって','mang đi giúp','持っていく'],['どこへ','どこへ','đến đâu']]
  },
  {
    title:'Đáp lại lời cảm ơn cuối buổi',
    question:'今日はどうもありがとうございました。',
    options:['いいえ、けっこうです。','いえいえ、こちらこそ。','どうぞ気になさらないでください。'],
    reason:'Bảng đáp án chọn câu 2. 「いえいえ、こちらこそ」 đáp lại lời cảm ơn bằng ý “tôi mới là người nên cảm ơn”. 「けっこうです」 ở ngữ cảnh này nghe như từ chối.',
    words:[['どうもありがとうございました','どうもありがとうございました','cảm ơn rất nhiều'],['こちらこそ','こちらこそ','tôi mới là người nên nói vậy'],['気になさらないで','きになさらないで','xin đừng bận tâm']]
  },
  {
    title:'Nghe lời chúc mừng',
    question:'会社、ふじ自動車に決まったの？ よかったね。',
    options:['うん、ありがとう。','うん、よかったね。','ええ、どういたしまして。'],
    reason:'Người kia chúc mừng bạn đã chốt được nơi làm việc. Đáp lại bằng 「うん、ありがとう」. 「よかったね」 thường là lời người nghe nói về tin vui của người khác.',
    words:[['自動車','じどうしゃ','ô tô'],['決まった','きまった','đã được quyết định, đã chốt','決まる'],['よかったね','よかったね','mừng cho bạn, tốt quá nhỉ']]
  },
  {
    title:'Được mời bước vào',
    question:'どうぞお入りください。',
    options:['すみません、おじゃまします。','すみません、いただきます。','ごめんください、失礼します。'],
    reason:'「おじゃまします」 là lời khách nói khi bước vào sau khi được mời. 「いただきます」 phù hợp khi nhận đồ ăn hoặc bắt đầu ăn, còn 「ごめんください」 thường dùng để gọi chủ nhà trước khi vào.',
    words:[['お入りください','おはいりください','xin mời vào'],['おじゃまします','おじゃまします','xin phép vào, xin làm phiền'],['いただきます','いただきます','xin nhận, lời nói trước khi ăn'],['ごめんください','ごめんください','xin phép, có ai ở nhà không?']]
  },
  {
    title:'Tình cờ gặp người quen',
    question:'あれっ、こんなところでどうしたの？',
    options:['ううん、大丈夫。','道に迷っちゃって……。','こうしたほうがいいんです。'],
    reason:'Người kia ngạc nhiên và hỏi vì sao bạn ở đây. 「道に迷っちゃって」 đưa ra lý do: bạn bị lạc đường.',
    words:[['こんなところ','こんなところ','ở một chỗ thế này'],['どうしたの','どうしたの','có chuyện gì vậy?'],['道に迷っちゃって','みちにまよっちゃって','mình bị lạc đường mất rồi','道に迷う']]
  },
  {
    title:'Hỏi giờ đóng cửa thư viện',
    question:'図書館は何時までだったっけ？',
    options:['７時までだったって。','確か７時までだったと思うけど。','ほんとに７時までだったの？'],
    reason:'Câu 2 trả lời đúng thông tin được hỏi và thể hiện rằng người nói đang nhớ lại. Câu 1 với 「だったって」 nghe như truyền lại điều vừa nghe từ người khác, còn câu 3 lại hỏi ngược.',
    words:[['図書館','としょかん','thư viện'],['何時まで','なんじまで','đến mấy giờ'],['確か','たしか','nếu tôi nhớ không nhầm'],['と思うけど','とおもうけど','tôi nghĩ là vậy, nhưng không chắc']]
  },
  {
    title:'Đáp lời khách ra về',
    question:'では、そろそろ失礼します。今日はごちそうさまでした。',
    options:['いえいえ、お疲れさまでした。','いえいえ、また遊びに来てください。','いえいえ、つまらないものでしたが。'],
    reason:'Người khách cảm ơn vì được mời ăn rồi chào về. Chủ nhà có thể đáp 「また遊びに来てください」 để mời khách ghé chơi lần nữa. 「つまらないもの」 là cách khiêm nhường khi trao quà.',
    words:[['そろそろ','そろそろ','đến lúc, sắp'],['失礼します','しつれいします','xin phép về trong ngữ cảnh này'],['ごちそうさまでした','ごちそうさまでした','cảm ơn vì bữa ăn'],['また遊びに来てください','またあそびにきてください','hãy lại ghé chơi nhé']]
  },
  {
    title:'Thống nhất thời điểm làm việc',
    question:'これ、今日までにやっといたほうがいい？',
    options:['そうね。明日にしましょうか。','そうね。早いほうがいいけど。','そうね。そのほうがいいね。'],
    reason:'「そのほうがいいね」 đồng ý trực tiếp với đề xuất làm xong trong hôm nay. 「早いほうがいいけど」 chỉ nói làm sớm thì tốt chứ không xác nhận mốc hôm nay rõ bằng.',
    words:[['今日までに','きょうまでに','chậm nhất là hôm nay'],['やっといた','やっといた','đã làm trước, dạng nói của やっておいた'],['そのほうがいい','そのほうがいい','làm như thế thì tốt hơn']]
  }
];
