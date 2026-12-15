const lessons = [
  {
    id: 'speed', book: 'Speed Master', name: 'Sau cuộc trò chuyện', category: 'Hiểu việc cần làm', track: 'CD 1 · Track 02', pages: 'Trang in 16 · Lời thoại trang 4 (phụ lục)',
    label: 'Luyện thực hành · 問題1・1番', answer: 2,
    options: ['駅に行く', '家に帰る', 'レストランで食事をする', 'デパートで買い物をする'],
    lines: [
      ['Đề', '男の人と女の人が話しています。女の人はこのあと何をしますか。'],
      ['Nam', 'あ、ここ、最近よく雑誌に出てるレストランじゃない？'],
      ['Nữ', 'ああ、そうかも。こんな感じだった。けっこう駅に近いんだね。'],
      ['Nam', 'ねえ、入ってみない？ ちょうどおなかも空いてきたし。今ならそんなに混んでないよ。'],
      ['Nữ', 'でも、高そうだよ。さっきいっぱい買っちゃったしなあ。今度にしようよ。'],
      ['Nam', 'えー、せっかくなのに……。じゃあ、ぼくのおごりってことで。'],
      ['Nữ', 'そう？ そういうことなら。'],
      ['Đề', '女の人はこのあと何をしますか。']
    ],
    reason: 'Ban đầu cô ấy đề nghị để lần sau vì nghĩ nhà hàng đắt. Khi người kia nói sẽ mời (おごり), cô đồng ý bằng 「そういうことなら」.',
    words: [
      ['雑誌','ざっし','tạp chí'],['最近','さいきん','gần đây'],['出てる','でてる','xuất hiện, được đăng (dạng nói của 出ている)','出る'],
      ['おなかも空いてきた','おなかもすいてきた','cũng bắt đầu thấy đói','お腹が空く'],['混んでない','こんでない','không đông (dạng nói của 混んでいない)','混む'],
      ['けっこう','けっこう','khá'],['ちょうど','ちょうど','vừa đúng lúc'],['さっき','さっき','lúc nãy'],['高そう','たかそう','có vẻ đắt','高い'],
      ['買っちゃった','かっちゃった','đã lỡ mua mất rồi (買ってしまった)','買う'],['今度にしよう','こんどにしよう','để lần sau nhé'],
      ['せっかく','せっかく','khó khăn lắm mới có dịp'],['おごり','おごり','việc mời, trả tiền thay'],['そういうことなら','そういうことなら','nếu vậy thì được']
    ]
  },
  {
    id: 'shin', book: 'Shin Kanzen Master', name: 'Chuẩn bị bài thuyết trình', category: 'Hiểu việc cần làm', track: 'CD A · Track 01', pages: 'Trang in 2–3',
    label: 'Giới thiệu dạng bài · 課題理解・例題1', answer: 1,
    options: ['写真を準備する', '原稿を直す', '発表の練習をする', '漢字の読み方を確認する'],
    lines: [
      ['Đề', '日本語のクラスで女の先生が発表の準備について話しています。男の学生はまず何をしなければなりませんか。'],
      ['Cô giáo', '先週お話ししたように、あさっての授業では発表をしてもらいますから、準備しておいてください。'],
      ['Học viên', '発表の時パソコンを使ってもいいですか。写真を見せたいんですけど。'],
      ['Cô giáo', 'いいですけど、リーさんはまだ原稿ができていないでしょう？ 写真だけでは発表になりませんよ。すぐにやって、見せてください。'],
      ['Học viên', 'はい。書き直すのはまとめのところだけでいいですか。'],
      ['Cô giáo', 'ええ、そこがちょっとわかりにくいので、もう少し直さないと。ほかの準備は原稿が完成してからでいいです。それから、あしたはグループで発表の練習をするので、漢字の読み方も確認してきてくださいね。'],
      ['Đề', '男の学生はまず何をしなければなりませんか。']
    ],
    reason: 'Câu hỏi có 「まず」. Cô giáo yêu cầu sửa bản thảo ngay và nói rõ các việc chuẩn bị khác có thể làm sau khi bản thảo hoàn thành.',
    words: [
      ['発表','はっぴょう','thuyết trình'],['準備','じゅんび','chuẩn bị'],['あさって','あさって','ngày kia'],['授業','じゅぎょう','buổi học'],
      ['しておいて','しておいて','hãy làm trước','しておく'],['見せたい','みせたい','muốn cho xem','見せる'],
      ['原稿','げんこう','bản thảo'],['書き直す','かきなおす','viết lại'],['まとめ','まとめ','phần tổng kết'],['わかりにくい','わかりにくい','khó hiểu'],
      ['完成','かんせい','hoàn thành'],['確認','かくにん','kiểm tra, xác nhận'],['読み方','よみかた','cách đọc'],['まず','まず','trước hết']
    ]
  },
  {
    id: 'sou', book: 'Sō-matome', name: 'Hỏi cách viết báo cáo', category: 'Chọn cách diễn đạt', track: 'CD 1 · Track 19', pages: 'Trang in 24',
    label: 'Chương 2 · 発話表現・Ví dụ', answer: 1, audioOnly: true, scene: 'media/sou-scene.png',
    options: ['あのう、レポートを書いていただいてもよろしいでしょうか。','あのう、レポートをどうやって書けばいいか教えていただけませんか。','あのう、レポートの出し方をおっしゃってください。'],
    lines: [
      ['Đề','レポートの書き方がよくわかりません。何と言いますか。'],
      ['1','あのう、レポートを書いていただいてもよろしいでしょうか。'],
      ['2','あのう、レポートをどうやって書けばいいか教えていただけませんか。'],
      ['3','あのう、レポートの出し方をおっしゃってください。']
    ],
    reason: 'Người học muốn thầy chỉ cách viết báo cáo. Phương án 1 nhờ thầy viết hộ, còn phương án 3 hỏi cách nộp báo cáo.',
    words: [
      ['レポート','れぽーと','bài báo cáo'],['書き方','かきかた','cách viết'],['どうやって','どうやって','bằng cách nào'],
      ['書けばいい','かけばいい','nên viết thế nào','書く'],['教えていただけませんか','おしえていただけませんか','thầy/cô có thể chỉ giúp em được không?','教える'],
      ['書いていただいて','かいていただいて','được người khác viết giúp','書く'],['よろしいでしょうか','よろしいでしょうか','có được không ạ?'],
      ['出し方','だしかた','cách nộp'],['おっしゃって','おっしゃって','xin hãy nói (kính ngữ)','おっしゃる']
    ]
  }
];

// Ranges refer to the original track. A row can contain more than one sentence.
const sentenceRanges = {
  speed: [
    [[20.42,23.65],[24.31,27.24]],
    [[28.71,32.98]],
    [[33.54,35.20],[35.71,37.08],[37.69,39.76]],
    [[40.14,41.64],[42.28,44.03],[44.87,46.88]],
    [[47.47,49.14],[49.54,51.73],[52.25,53.52]],
    [[53.56,56.32],[56.99,59.56]],
    [[59.88,60.63],[60.72,62.18]],
    [[64.00,67.50]]
  ],
  shin: [
    [[24.40,31.56],[33.07,38.02]],
    [[39.42,46.87]],
    [[47.93,51.18],[51.82,53.57]],
    [[54.29,59.06],[59.80,62.51],[63.26,65.43]],
    [[65.93,66.29],[67.36,70.49]],
    [[70.86,75.69],[76.99,80.56],[81.80,90.26]],
    [[94.22,99.45]]
  ],
  sou: [
    [[6.28,8.91],[9.55,11.03]],
    [[13.52,17.34]],
    [[19.57,24.30]],
    [[26.70,30.15]]
  ]
};

for (const lesson of lessons) {
  lesson.cues = lesson.lines.flatMap(([speaker, line], row) => {
    const sentences = line.match(/[^。？！]+[。？！]?/gu).map(sentence => sentence.trim());
    const ranges = sentenceRanges[lesson.id][row];
    if (sentences.length !== ranges.length) throw new Error('Unmatched sentence ranges: ' + lesson.id + '/' + row);
    return sentences.map((text, part) => ({
      id: row + '-' + part, row, speaker, text, start: ranges[part][0], end: ranges[part][1]
    }));
  });
}

function sentenceAudio(lessonId, cueId, context = false) {
  return 'media/sentences/' + lessonId + '-' + cueId + (context ? '-context' : '') + '.mp3';
}

const speedSections = [
  {id:'tasks', label:'問題1', category:'Hiểu việc cần làm', count:16, directory:'speed-practice', offset:1, firstPage:16, items:speedPractice, answers:speedPracticeAnswers},
  {id:'points', label:'問題2', category:'Nắm thông tin chính', count:17, directory:'speed-points', offset:17, firstPage:24, items:speedPoints, answers:speedPointAnswers},
  {id:'gist', label:'問題3', category:'Hiểu ý chính toàn đoạn', count:16, directory:'speed-gist', offset:34, firstPage:33, items:speedGist, answers:speedGistAnswers,
    audioOnly:true, sourcePages:[2,2,3,3,3,4,4,5,6,6,7,7,8,8,9,10], sharedQuestionPage:true},
  {id:'speech', label:'問題4', category:'Chọn cách nói phù hợp với tình huống', count:18, directory:'speed-speech', offset:50, firstPage:34, items:speedSpeech, answers:speedSpeechAnswers, audioOnly:true},
  {id:'response', label:'問題5', category:'Phản xạ nhanh', count:14, directory:'speed-response', offset:68, firstPage:43, items:speedResponse, answers:speedResponseAnswers,
    audioOnly:true, sourcePages:[2,2,2,2,2,2,2,3,3,3,3,3,3,3], sharedQuestionPage:true}
];

Object.assign(lessons[0], {number:1, section:'tasks'});
const speedLessons = speedSections.flatMap(section => section.items.map((item,index) => {
  const number = item.number ?? index + 1;
  const track = String(number + section.offset).padStart(2, '0');
  const pdfPage = section.sourcePages?.[index] ?? Math.ceil(number / 2);
  const lines = section.audioOnly
    ? [...(item.situation ? [['Bối cảnh',item.situation]] : []), ...(item.script ?? []),
      [section.id === 'response' ? 'Câu mở đầu' : 'Câu hỏi',item.question],
      ...item.options.map((choice,position) => [String(position + 1),choice,item.unknownChoices?.includes(position) ? 'vi' : 'ja'])]
    : [['Đề',item.situation + item.question], ...item.script, ['Đề',item.question]];
  const localNumber = String(number).padStart(2, '0');
  return {
    id: section.id === 'tasks' ? 'speed-' + localNumber : 'speed-' + section.id + '-' + localNumber,
    number, section:section.id, book:'Speed Master', category:section.category,
    name:item.title, track:'CD 1 · Track ' + track,
    audio:'media/' + section.directory + '/' + track + '.mp3',
    source:'media/' + section.directory + '/source.pdf#page=' + pdfPage,
    pages:'Trang in ' + (section.sharedQuestionPage ? section.firstPage : pdfPage + section.firstPage - 1),
    scene:item.sceneAlt ? 'media/' + section.directory + '/scene-' + localNumber + '.webp' : undefined,
    sceneAlt:item.sceneAlt,
    label:'Luyện thực hành · ' + section.label + '・' + number + '番',
    options:item.options, audioOnly:Boolean(section.audioOnly), unknownChoices:item.unknownChoices, answer:section.answers[number - 1] - 1,
    reason:item.reason, words:item.words, cues:[],
    lines
  };
}));
lessons.splice(1, 0, ...speedLessons);

const shinSample = lessons.find(item => item.id === 'shin');
Object.assign(shinSample, {number:1, section:shinIntroSection.id, label:'課題理解・例題1'});
lessons.splice(lessons.indexOf(shinSample) + 1, 0, ...shinIntroExamples.map(example => {
  const {track,clip,type,page,options,audioOnly,lines,number} = example;
  const audioName = track + (clip ? '-' + clip : '');
  return {
    ...example, section:shinIntroSection.id, book:shinSample.book,
    label:type + '・' + example.example, pages:'Trang in ' + page + '–' + (page + 1),
    track:'CD A · Track ' + track + (clip ? ' · (' + clip + ')' : ''),
    audio:'media/shin-intro/' + audioName + '.mp3',
    source:'media/shin-intro/source.pdf#page=' + (page - 1),
    cues:[], openingQuestion:number >= 5,
    lines:audioOnly ? [...lines, ...options.map((option,index) => [String(index + 1),option])] : lines
  };
}));
