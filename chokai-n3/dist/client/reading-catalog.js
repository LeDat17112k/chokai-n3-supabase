const readingBooks = [
  {id:'shin', name:'Shin Kanzen Master', japanese:'新完全マスター 読解 N3', pages:216, answers:181,
    sections:[
      [19,'Chuẩn bị đọc'], [22,'Văn viết và ngữ pháp'], [30,'Đọc nhanh và nắm ý'], [51,'Các loại văn bản'],
      [54,'Email, thư và ghi chú'], [60,'Hướng dẫn, bài nêu ý kiến và giải thích'], [66,'Tùy bút'],
      [71,'Tìm thông tin'], [74,'Quảng cáo và thông báo'], [84,'Hướng dẫn dùng thuốc, biểu đồ và email công việc'],
      [92,'Luyện theo dạng thi'], [94,'Đoạn ngắn'], [98,'Đoạn vừa'], [116,'Đoạn dài'],
      [136,'Tìm thông tin trong đề'], [164,'Đề thi thử'], [181,'Đáp án và giải thích']
    ]},
  {id:'speed', name:'Speed Master', japanese:'N3 読解 スピードマスター', pages:128, answers:127, minutes:3,
    sections:[[1,'Đoạn ngắn'], [19,'Đoạn vừa'], [39,'Đoạn dài'], [63,'Tìm thông tin'],
      [94,'Đề thi thử'], [109,'Giải thích và từ ngữ'], [127,'Bảng đáp án']]},
  {id:'sou', name:'Nihongo Sō-Matome', japanese:'日本語総まとめ N3 読解', pages:114, answers:109,
    weeks:['Thông báo và hướng dẫn','Văn bản thường gặp','Thư và tin nhắn','Báo chí','Nhật ký và tiểu thuyết','Bài nêu ý kiến và bài giải thích'],
    sections:[[11,'Tuần 1 · Thông báo và hướng dẫn'], [27,'Tuần 2 · Văn bản thường gặp'],
      [43,'Tuần 3 · Thư và tin nhắn'], [59,'Tuần 4 · Báo chí'], [75,'Tuần 5 · Nhật ký và tiểu thuyết'],
      [91,'Tuần 6 · Bài nêu ý kiến và bài giải thích'], [109,'Đáp án và giải thích']]}
];

const readingBookById = new Map(readingBooks.map(book => [book.id,book]));

function readingLocation(id) {
  const match = /^(shin|speed|sou)-([1-9]\d{0,2})$/.exec(id ?? '');
  if (!match) return null;
  const book = readingBookById.get(match[1]);
  const page = Number(match[2]);
  return page <= book.pages ? {book,page,id} : null;
}
