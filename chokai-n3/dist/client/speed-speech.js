const speedSpeechAnswers = [2,3,2,2,3,2,2,1,1,2,3,2,1,1,1,1,1,3];

const speedSpeech = [
  {
    title:'Ở cửa hàng quần áo', sceneAlt:'Một khách cầm váy đứng trước nhân viên trong cửa hàng quần áo.',
    question:'このスカートが気に入りましたが、買う前にはきたいです。店員に何と言いますか。',
    options:['あのう、これ、はいたらいいですか。','あのう、これ、はいてみてもいいですか。','あのう、これ、はいてみればいいでしょうか。'],
    reason:'「はいてみてもいいですか」 kết hợp “thử mặc” với cách xin phép 「〜てもいいですか」. Hai câu kia nghe như đang hỏi nên làm gì.',
    words:[['気に入りました','きにいりました','đã ưng, thích','気に入る'],['店員','てんいん','nhân viên cửa hàng'],['はいてみても','はいてみても','thử mặc (váy, quần)','はいてみる']]
  },
  {
    title:'Nói với giáo viên sau giờ học', sceneAlt:'Một học sinh nói chuyện với giáo viên bên bàn trong lớp học.',
    question:'宿題のレポートを忘れました。先生に何と言いますか。',
    options:['すみません、レポート、明日出しましょうか。','すみません、レポート、明日出すことにしました。','すみません、レポート、明日出してもいいですか。'],
    reason:'Cần xin phép nộp ngày mai. 「出してもいいですか」 là xin phép, còn 「出すことにしました」 là thông báo việc mình đã tự quyết.',
    words:[['宿題','しゅくだい','bài tập'],['明日','あした','ngày mai'],['出してもいい','だしてもいい','có được nộp không','出す']]
  },
  {
    title:'Hỏi bạn ngay tại trường', sceneAlt:'Hai học sinh đi ngang qua nhóm bạn gần các tủ ở trường.',
    question:'学校で、友だちに明日のことについて聞いています。何と聞きますか。',
    options:['明日も学校へ行く？','明日も学校に来る？','明日も学校に通う？'],
    reason:'Người hỏi đang ở trường, nên 「学校に来る？」 là hỏi bạn ngày mai có tới chỗ này nữa không. 「通う」 diễn tả đi học thường xuyên.',
    words:[['明日も','あしたも','ngày mai cũng'],['来る','くる','đến'],['通う','かよう','đi lại thường xuyên, theo học']]
  },
  {
    title:'Hỏi tài xế xe buýt', sceneAlt:'Một hành khách nhìn về phía tài xế xe buýt đang đỗ ở trạm.',
    question:'「ふじ美術館」に行きたいです。バスの運転手に何と言いますか。',
    options:['すみません、このバスはふじ美術館で止めますか。','すみません、このバスはふじ美術館に止まりますか。','すみません、このバスはふじ美術館を止まりますか。'],
    reason:'Hỏi xe có dừng ở trạm đó bằng 「場所に止まりますか」. 「止まる」 là xe tự dừng, còn 「止める」 là làm cho xe dừng.',
    words:[['美術館','びじゅつかん','bảo tàng mỹ thuật'],['運転手','うんてんしゅ','tài xế'],['止まりますか','とまりますか','có dừng không','止まる'],['止めますか','とめますか','có cho dừng không','止める']]
  },
  {
    title:'Trao đổi với cấp trên', sceneAlt:'Một nhân viên đặt tay lên ngực khi nói chuyện với người đang ngồi ở bàn làm việc.',
    question:'今、体の具合が悪いです。午後から帰りたいと思っています。上司に何と言いますか。',
    options:['すみません、体調が悪いので、午後帰らせたいんですが。','すみません、体調が悪いので、午後帰らせてもよろしいですか。','すみません、体調が悪いので、午後帰らせていただきたいんですが。'],
    reason:'「帰らせていただきたいんですが」 là cách xin phép cấp trên cho chính mình về sớm. Hai lựa chọn đầu dễ thành ý cho người khác về.',
    words:[['具合','ぐあい','tình trạng sức khỏe'],['上司','じょうし','cấp trên'],['体調','たいちょう','thể trạng'],['帰らせていただきたい','かえらせていただきたい','muốn xin phép được về']]
  },
  {
    title:'Nói với bạn cùng học', sceneAlt:'Ba người ngồi học, người ở giữa chỉ về một cuốn sách gần người bạn bên cạnh.',
    question:'友だちに３０分くらい辞書を貸してほしいと思っています。何と言いますか。',
    options:['ねえ、ちょっとの間、それ、貸せられない？','ねえ、ちょっとの間、それ、借りられない？','ねえ、ちょっとの間、それ、使わせられない？'],
    reason:'「それ、借りられない？」 hỏi mình có thể mượn được không. 「借りる」 là mượn, 「貸す」 là cho mượn.',
    words:[['辞書','じしょ','từ điển'],['ちょっとの間','ちょっとのあいだ','trong chốc lát'],['借りられない','かりられない','không thể mượn được à','借りる'],['貸して','かして','cho mượn','貸す']]
  },
  {
    title:'Mang tài liệu đến bàn trưởng phòng', sceneAlt:'Một nhân viên đứng cầm tài liệu trước bàn của trưởng phòng.',
    question:'課長に書類のチェックをお願いしたいです。何と言いますか。',
    options:['課長、すみませんが、これをごチェックしてください。','課長、すみませんが、これ、チェックしていただけますか。','すみません、これを課長にチェックさせたいんですが、よろしいですか。'],
    reason:'「チェックしていただけますか」 nhờ trưởng phòng xem tài liệu một cách lịch sự. 「チェックさせたい」 mang nghĩa muốn bảo hoặc bắt người kia kiểm tra.',
    words:[['課長','かちょう','trưởng bộ phận'],['書類','しょるい','giấy tờ, tài liệu'],['チェックしていただけますか','ちぇっくしていただけますか','anh/chị có thể xem giúp tôi được không?']]
  },
  {
    title:'Hỏi ở quầy thư viện', sceneAlt:'Một người mang sách đến hỏi nhân viên ở quầy thư viện.',
    question:'図書館で辞書を借りたいです。何と言いますか。',
    options:['すみません、この辞書は貸し出しできますか。','すみません、この辞書を貸し出してもいいですか。','すみません、この辞書を貸し出させていただけませんか。'],
    reason:'「この辞書は貸し出しできますか」 hỏi cuốn từ điển này có được cho mượn không. Hai câu còn lại dễ hiểu thành xin phép chính mình đem cho mượn.',
    words:[['図書館','としょかん','thư viện'],['辞書','じしょ','từ điển'],['貸し出し','かしだし','việc cho mượn']]
  },
  {
    title:'Xác nhận đường lên tàu', sceneAlt:'Một hành khách xách túi hỏi nhân viên ở quầy trong ga tàu.',
    question:'電車に乗る場所を確かめます。駅員に何と言いますか。',
    options:['すみません、大阪行きは５番ホームでいいでしょうか。','すみません、５番のホームは大阪行きでいいでしょうか。','すみません、大阪行きはホームの５番でいいでしょうか。'],
    reason:'Đặt chuyến tàu đi Osaka làm chủ đề, rồi xác nhận 「５番ホームでいいでしょうか」. Trong ngữ cảnh này, cách gọi tự nhiên của sân ga là 「５番ホーム」.',
    words:[['確かめます','たしかめます','xác nhận lại','確かめる'],['駅員','えきいん','nhân viên nhà ga'],['大阪行き','おおさかゆき','chuyến đi Osaka'],['５番ホーム','ごばんほーむ','sân ga số 5']]
  },
  {
    title:'Trao đổi về hạn nộp', sceneAlt:'Một nhân viên cúi nhẹ trước cấp trên đang ngồi trước máy tính.',
    question:'上司に、レポートの締め切りを１日延ばしてほしいと頼みます。何と言いますか。',
    options:['締め切りを１日延ばしてもよろしいでしょうか。','締め切りを１日延ばしていただけないでしょうか。','締め切りを１日延ばしたいと思うのですが、いかがでしょうか。'],
    reason:'「延ばしていただけないでしょうか」 nhờ người có thẩm quyền lùi hạn. Câu 1 thiên về xin phép tự dời hạn, còn câu 3 nêu mong muốn rồi hỏi ý kiến.',
    words:[['締め切り','しめきり','hạn chót'],['１日延ばして','いちにちのばして','gia hạn thêm một ngày','延ばす'],['頼みます','たのみます','nhờ, yêu cầu','頼む']]
  },
  {
    title:'Trấn an đồng nghiệp trong cuộc họp', sceneAlt:'Một nhóm đang họp quanh bàn, có đồng hồ treo tường phía sau.',
    question:'同僚が、会議が終わる時間を心配しています。何と言いますか。',
    options:['だいじょうぶ。２時では終わるよ。','だいじょうぶ。２時まで終わるよ。','だいじょうぶ。２時には終わるよ。'],
    reason:'「２時には終わる」 trấn an rằng cuộc họp sẽ xong vào khoảng 2 giờ, chậm nhất vào mốc đó. Nếu dùng 「まで」 để chỉ hạn hoàn thành thì cần 「までに」.',
    words:[['同僚','どうりょう','đồng nghiệp'],['会議','かいぎ','cuộc họp'],['心配','しんぱい','lo lắng'],['２時には','にじには','đến tầm 2 giờ thì']]
  },
  {
    title:'Đến quầy tiếp nhận', sceneAlt:'Một người đứng trước các quầy tiếp nhận ở bệnh viện.',
    question:'病院に来ました。初めてのところです。何と言いますか。',
    options:['すみません、初めてなんですが、どこにうかがいますか。','すみません、初めてなんですが、どこに行けばいいですか。','すみません、初めてなんですが、どこに行くのがよろしいでしょうか。'],
    reason:'「どこに行けばいいですか」 là cách tự nhiên, lịch sự để hỏi mình nên đến quầy nào khi đến lần đầu.',
    words:[['病院','びょういん','bệnh viện'],['初めて','はじめて','lần đầu'],['どこに行けばいい','どこにいけばいい','nên đi đến đâu']]
  },
  {
    title:'Hỏi giáo viên về một chữ', sceneAlt:'Một học sinh và giáo viên cùng nhìn vào quyển sách trên bàn.',
    question:'読めない漢字があったとき、先生に何と言いますか。',
    options:['すみません、この字は何と読むんでしょうか。','よろしかったら、この字の読み方を私にお教えになりませんか。','すみません、この字が読めないんですが、先生はお読みになれますか。'],
    reason:'「何と読むんでしょうか」 hỏi trực tiếp cách đọc chữ. Câu 3 lại hỏi giáo viên có đọc được chữ này hay không.',
    words:[['読めない','よめない','không đọc được','読める'],['漢字','かんじ','chữ Hán'],['何と読む','なんとよむ','đọc là gì'],['読み方','よみかた','cách đọc']]
  },
  {
    title:'Hỏi về cỡ áo khác', sceneAlt:'Một người cầm áo trên móc nói chuyện với nhân viên cửa hàng.',
    question:'別のサイズがないか、店員に尋ねます。何と言いますか。',
    options:['すみません、これのＭサイズはありませんか。','すみません、これのＭサイズがほしいです。','すみません、これのＭサイズは持ってませんか。'],
    reason:'「Ｍサイズはありませんか」 hỏi cửa hàng còn cỡ M không. Câu 2 nói mình muốn cỡ M, còn 「持ってませんか」 nghe như hỏi người đó có mang hoặc sở hữu món này không.',
    words:[['別のサイズ','べつのさいず','cỡ khác'],['尋ねます','たずねます','hỏi','尋ねる'],['ありませんか','ありませんか','có không?']]
  },
  {
    title:'Thấy giáo viên đang xách đồ', sceneAlt:'Một học sinh đi cạnh giáo viên đang mang nhiều túi và giấy tờ.',
    question:'先生に、荷物を持つことを申し出ます。何と言いますか。',
    options:['先生、それ、お持ちしましょう。','先生、それ、持ってあげましょうか。','先生、それ、どうぞお持ちください。'],
    reason:'「お持ちしましょう」 dùng cách nói khiêm nhường để đề nghị mình xách giúp. Câu 3 lại mời giáo viên tự cầm món đồ.',
    words:[['荷物','にもつ','hành lý, đồ đạc'],['申し出ます','もうしでます','chủ động đề nghị','申し出る'],['お持ちしましょう','おもちしましょう','để em cầm giúp ạ']]
  },
  {
    title:'Thấy bạn ngồi trên ghế dài', sceneAlt:'Một người cúi xuống trò chuyện với bạn đang ngồi trên ghế và ôm đầu.',
    question:'友だちが気分が悪そうです。何と言いますか。',
    options:['なんだか辛そうだね。だいじょうぶ？','顔色が白いね。病気じゃないの？','体が悪いみたいだね。元気出して。'],
    reason:'「辛そうだね。だいじょうぶ？」 bày tỏ quan tâm và hỏi xem bạn có ổn không. Hai câu kia vội kết luận về bệnh hoặc động viên lệch tình huống.',
    words:[['気分が悪そう','きぶんがわるそう','trông có vẻ khó chịu'],['辛そう','つらそう','trông có vẻ khó chịu, khổ sở'],['顔色','かおいろ','sắc mặt']]
  },
  {
    title:'Ngồi xem hòa nhạc', sceneAlt:'Khán giả ngồi theo hàng, một người phía trước đội mũ rộng vành.',
    question:'コンサート会場で、あなたの前に大きな帽子をかぶっている人が座っています。何と言いますか。',
    options:['すみません、帽子で前がよく見えないんですが……。','あのう、よろしかったら、帽子をお脱ぎになりませんか。','すみません、どうかここで帽子をかぶるのはやめてください。'],
    reason:'Bảng đáp án chọn câu 1: nêu nhẹ nhàng rằng chiếc mũ che tầm nhìn, để người kia hiểu và điều chỉnh. Câu 3 nghe như yêu cầu đừng đội mũ ở chỗ đó.',
    words:[['会場','かいじょう','địa điểm tổ chức'],['帽子','ぼうし','mũ'],['かぶっている','かぶっている','đang đội','かぶる'],['見えない','みえない','không nhìn thấy','見える']]
  },
  {
    title:'Có việc đột xuất trong gia đình', sceneAlt:'Một nhân viên nói chuyện với trưởng phòng, cạnh hình biểu thị người ông.',
    question:'課長にお願いしたいことがあります。どう言いますか。',
    options:['すみません、今日はもう帰らなければなりません。実は急に祖父が入院することになったんです。','申し訳ありませんが、急に祖父が入院することになりましたから、今日はもう帰らせていただきます。','あのう、実は今日、急に祖父が入院することになりまして、これから帰りたいと思うのですが……。'],
    reason:'Câu 3 giải thích việc đột xuất rồi nêu mong muốn về sớm, để cấp trên phản hồi. Hai câu đầu nghe như đã tự quyết định sẽ về.',
    words:[['課長','かちょう','trưởng bộ phận'],['祖父','そふ','ông của mình'],['急に','きゅうに','đột ngột'],['入院','にゅういん','nhập viện'],['帰りたいと思うのですが','かえりたいとおもうのですが','tôi muốn xin về, liệu có được không']]
  }
];
