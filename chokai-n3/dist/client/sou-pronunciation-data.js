'use strict';

const souPronunciation = {
  id:'sou-pronunciation',
  book:'sou',
  bookName:'Sō-matome',
  section:'第1章 · 準備をしましょう',
  title:'発音について',
  subtitle:'Phát âm',
  next:'sou-grammar-1',
  guide:[
    ['Âm ngắt','Chữ っ hoặc ッ chiếm một nhịp. Thử phân biệt まち (thị trấn) và マッチ (que diêm).'],
    ['Âm dài','Nghe số nhịp rồi chọn chữ phù hợp. So sánh しゅみ (sở thích) với きのう (hôm qua) và セーター (áo len).'],
    ['Nói rút gọn','Khi nghe いっちゃう, hãy nhận ra dạng đầy đủ いってしまう. Bạn sẽ luyện cả cách nói nghe được và dạng đầy đủ.']
  ],
  groups:[{name:'れんしゅう · p.13', label:'Bài luyện'}],
  exercises:[
    {
      id:'small-tsu', group:0, label:'1番', title:'Nhận ra âm ngắt っ・ッ', track:'02', disc:'1', page:2, guidePage:1, answerPage:1,
      startsWithExample:true, instruction:'Nghe rồi bấm chọn cách viết đúng. Để ý từ có âm ngắt っ hoặc ッ hay không.',
      items:[
        {prompt:'レ＿ス＿ン', answer:'レッスン', choices:["レスン","レッスン","レスッン"], note:'Buổi học. Âm ngắt đứng trước ス.', clip:[18.95,25.15]},
        {prompt:'ま＿す＿ぐ', answer:'まっすぐ', choices:["まっすぐ","ますぐ","ますっぐ"], note:'Thẳng. Âm ngắt đứng trước す.', clip:[27.1,33.3]},
        {prompt:'ポ＿ケ＿ト', answer:'ポケット', choices:["ポッケト","ポケト","ポケット"], note:'Túi áo hoặc túi quần. Âm ngắt đứng trước ト.', clip:[35.2,41.4]},
        {prompt:'ゆ＿く＿り', answer:'ゆっくり', choices:["ゆくり","ゆっくり","ゆくっり"], note:'Chậm rãi. Âm ngắt đứng trước く.', clip:[43.25,49.6]},
        {prompt:'ス＿ト＿プ', answer:'ストップ', choices:["スットプ","ストップ","ストプ"], note:'Dừng lại. Âm ngắt đứng trước プ.', clip:[51.5,57.75]},
        {prompt:'せ＿け＿ん', answer:'せっけん', choices:["せっけん","せけん","せけっん"], note:'Xà phòng (石鹸). Âm ngắt đứng trước け.', clip:[59.6,65.9]},
        {prompt:'ち＿か＿て＿つ', answer:'ちかてつ', choices:["ちっかてつ","ちかってつ","ちかてつ"], note:'Tàu điện ngầm (地下鉄). Từ này không có âm ngắt.', clip:[67.8,74.2]},
        {prompt:'い＿て＿ら＿しゃ＿い', answer:'いってらっしゃい', choices:["いってらっしゃい","いてらっしゃい","いってらしゃい"], note:'Lời chào khi tiễn ai ra khỏi nhà. Có hai âm ngắt, trước て và しゃ.', clip:[76.05,82.85]}
      ]
    },
    {
      id:'long-vowels', group:0, label:'2番', title:'Nghe và chọn âm dài', track:'03', disc:'1', page:2, guidePage:1, answerPage:1,
      startsWithExample:true, instruction:'Nghe rồi bấm chọn cách viết đúng bằng kana. Để ý nguyên âm kéo dài và dấu ー.',
      items:[
        {prompt:'ゆ＿び＿ん＿きょ＿く＿', answer:'ゆうびんきょく', choices:["ゆびんきょく","ゆうびんきょく","ゆうびんきょうく"], note:'Bưu điện (郵便局). Viết ゆう với う.', clip:[20.75,27.6]},
        {prompt:'バ＿ス＿デ＿パ＿ティ＿', answer:'バースデーパーティー', choices:["バースデパーティ","バスデーパーティー","バースデーパーティー"], note:'Tiệc sinh nhật. Bốn dấu ー kéo dài バ, デ, パ và ティ.', clip:[29.55,36.8]},
        {prompt:'ちゅ＿しゃ＿じょ＿', answer:'ちゅうしゃじょう', choices:["ちゅうしゃじょう","ちゅしゃじょう","ちゅうしゃじょ"], note:'Bãi đỗ xe (駐車場). Viết う sau ちゅ và じょ.', clip:[38.7,45.45]},
        {prompt:'お＿じ＿さ＿ん', answer:'おじさん', choices:["おじいさん","おじさん","おおじさん"], note:'Chú hoặc bác. Kéo dài じ trong おじいさん sẽ thành “ông”.', clip:[47.4,53.65]},
        {prompt:'りゅ＿が＿く＿せ＿', answer:'りゅうがくせい', choices:["りゅがくせい","りゅうがくせ","りゅうがくせい"], note:'Du học sinh (留学生). Viết りゅう và せい.', clip:[55.5,62.25]},
        {prompt:'きょ＿と＿りょ＿こ＿', answer:'きょうとりょこう', choices:["きょうとりょこう","きょとりょこう","きょうとりょうこ"], note:'Chuyến đi Kyoto (京都旅行). Viết きょう và こう.', clip:[64.1,71.1]},
        {prompt:'じゅ＿が＿つ＿と＿か＿', answer:'じゅうがつとおか', choices:["じゅうがつとうか","じゅうがつとおか","じゅがつとおか"], note:'Ngày 10 tháng 10 (十月十日). Nghe kỹ cách viết とおか.', clip:[73,80.15]},
        {prompt:'き＿れ＿な＿お＿ね＿さ＿ん', answer:'きれいなおねえさん', choices:["きれなおねえさん","きれいなおねさん","きれいなおねえさん"], note:'Cô chị xinh đẹp. Viết きれい với い, おねえさん với え.', clip:[82.1,89.75]}
      ]
    },
    {
      id:'contractions', group:0, label:'3番', title:'Nhận ra cách nói rút gọn', track:'04', disc:'1', page:2, guidePage:1, answerPage:1,
      startsWithExample:true, instruction:'Bấm chọn dạng nghe được và dạng đầy đủ. Với câu có hai chỗ trống, mỗi phương án ghi cả hai phần theo đúng thứ tự.',
      fieldLabels:['Dạng nghe được','Dạng đầy đủ'],
      items:[
        {prompt:'牛乳全部＿＿＿＿＿＿。また、買って＿＿＿＿。', fields:[['のんじゃった／こなきゃ'],['のんでしまった／こなければならない']],
          fieldChoices:[["のんでた／こなきゃ","のんじゃった／こなきゃ","のんじゃった／きちゃう"],["のんでしまった／こなければならない","のんでいた／こなければならない","のんでしまった／こなくてもいい"]],
          heard:'牛乳全部のんじゃった。また、買ってこなきゃ。', note:'Uống hết sữa rồi. Phải đi mua thêm. 〜じゃった tương ứng với 〜でしまった, 〜なきゃ tương ứng với 〜なければならない.', clip:[11.55,18.1]},
        {prompt:'＿＿＿　＿＿＿＿だめだよ。危ないよ。', fields:[['そっち／いっちゃ'],['そちらへ／いっては','そちら／いっては']],
          fieldChoices:[["こっち／いっちゃ","そっち／いってる","そっち／いっちゃ"],["そちらへ／いっては","こちらへ／いっては","そちらへ／いっている"]],
          heard:'そっちいっちゃだめだよ。危ないよ。', note:'Đừng đi về phía đó. Nguy hiểm đấy. そっち là そちら, còn いっちゃ ở đây là いっては.', clip:[22,27.45]},
        {prompt:'テレビ見る前に宿題＿＿＿＿＿＿。', fields:[['やっちゃおう'],['やってしまおう']],
          fieldChoices:[["やってた","やっちゃおう","やっちゃった"],["やってしまった","やっている","やってしまおう"]],
          heard:'テレビ見る前に宿題やっちゃおう。', note:'Làm xong bài tập rồi hãy xem TV. 〜ちゃおう rút gọn từ 〜てしまおう.', clip:[31.25,36.5]},
        {prompt:'あ、あの人、＿＿＿見て＿＿＿＿＿。', fields:[['こっち／わらってる'],['こちらを／わらっている','こちら／わらっている']],
          fieldChoices:[["あっち／わらってる","こっち／わらってた","こっち／わらってる"],["こちらを／わらっていた","こちらを／わらっている","あちらを／わらっている"]],
          heard:'あ、あの人、こっち見てわらってる。', note:'Kìa, người đó đang nhìn về phía này và cười. こっち là こちら, còn 〜てる là 〜ている.', clip:[40.4,46.3]}
      ]
    }
  ]
};
