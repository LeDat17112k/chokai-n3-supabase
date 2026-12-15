'use strict';

const shinMockExam = {
  book: 'shin',
  bookName: 'Shin Kanzen Master',
  title: 'Đề thi thử Shin Kanzen Master',
  media: 'media/shin-mock/',
  firstTrack: 48,
  lastTrack: 80,
  questionTracks: [49,50,51,52,53,54, 56,57,58,59,60,61, 63,64,65, 67,68,69,70, 72,73,74,75,76,77,78,79,80],
  key: [4,2,4,1,2,4, 1,3,3,3,4,2, 3,4,2, 3,2,3,1, 1,2,3,2,1,3,2,1,2],
  bookletPages: [1,1,2,2,2,2, 3,3,3,4,4,4, 5,5,5, 6,6,7,7, 8,8,8,8,8,8,8,8,8],
  questionScriptPages: [1,1,2,2,2,3, 3,4,4,5,5,5, 6,6,7, 7,8,8,8, 8,8,9,9,9,9,9,10,10],
  figures: {
    1: 'Năm món ở cửa hàng. ア trứng, イ dưa chuột, ウ khoai tây, エ dầu, オ giăm bông.',
    2: 'Bốn kiểu tóc đánh số 1 đến 4. Hình 1 tóc dài mái chéo, hình 2 tóc ngắn mái bằng, hình 3 tóc ngang cằm mái chéo, hình 4 tóc ngang cằm mái bằng.',
    16: 'Hai bạn ngồi học cạnh nhau. Mũi tên chỉ vào bạn nữ đang đưa tay về phía quyển vở của bạn nam.',
    17: 'Một khách đứng trước quầy. Mũi tên chỉ vào người đứng sau quầy và đang chỉ tay.',
    18: 'Hai người trong cửa hàng quần áo. Mũi tên chỉ vào khách đang cầm một chiếc áo.',
    19: 'Hai người trên tàu. Mũi tên chỉ vào bạn nam đang đưa tay về phía ghế cạnh một người lớn tuổi.'
  },
  prompts: [
    ['ア　イ　ウ','ア　イ　オ','ウ　エ','ウ　オ'],
    null,
    ['秋山さんのきがえをてつだう','秋山さんをさんぽにつれていく','もうふを外に持っていく','2ごうしつのベッドを動かす'],
    ['11時にあんないじょに行く','15時にあんないじょに行く','11時に会場に行く','15時に会場に行く'],
    ['おきゃくさまにプログラムをわたす','おきゃくさまをせきにあんないする','会場をじゅんびする','アンケート用紙を集める'],
    ['はこにしょうひんを入れる','はこにあてなシールをはる','はこのしょうひんをかくにんする','はこにサンプルを入れる'],
    ['持ち歩きやすいこと','色がきれいなこと','長くとれること','水中で使えること'],
    ['さいふ','けいたい電話','電話代のはらいこみ用紙','電気代のはらいこみ用紙'],
    ['おかしの作り方を学ぶため','いろいろなおかしを食べるため','先生がかいたえを見るため','おかし工場にえをかざるため'],
    ['自分の会社を作る','日本の大学院に行く','海外の大学院に行く','父の仕事をてつだう'],
    ['大きいなべを使う','時間をかけてゆっくりにる','できるだけていねいにまぜる','ひょうめんのあわをとる'],
    ['仕事が楽だから','いろいろな国の話が聞けるから','英語のれんしゅうができるから','勉強を教えるのがすきだから']
  ]
};
