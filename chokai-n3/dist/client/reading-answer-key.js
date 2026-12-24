const readingAnswerKey = Object.create(null);

function addReadingAnswer(book,page,title,answers,source,end = page,startNumber = 1,minutes) {
  readingAnswerKey[book + '-' + page] = {
    id:book + '-' + page, page,end,title,source,minutes,
    answers:[...answers].map(Number),
    labels:[...answers].map((_,index) => 'Câu ' + (startNumber + index))
  };
}

const souReadingKeys = [
  ['44','23','12','34','12','12','2343'],
  ['41','34','24','23','11','31','3443'],
  ['24','43','24','43','34','13','1242'],
  ['12','1','4','21','1','2122','3132'],
  ['44','12','34','13','13','43','43423'],
  ['32','14','41','22','14','41','13441']
];
// The scan omits the warm-up for week 2, day 1. Preserve existing storage IDs.
function souStart(w,d) {
  return 12 + 16*w + 2*d - (w && !(w===1 && d===0) ? 1 : 0);
}
const souWarmups = new Set();
souReadingKeys.forEach((week,w) => week.forEach((answers,d) => {
  const start = souStart(w,d);
  const legacy = 12 + 16*w + 2*d;
  const warm = d < 6 && !(w===1 && d===0);
  if (warm) souWarmups.add(start);
  addReadingAnswer('sou',legacy,'Tuần ' + (w + 1) + ' · Ngày ' + (d + 1),answers,109+w,d === 6 ? start+2 : start+Number(warm));
  readingAnswerKey['sou-'+legacy].page = start+Number(warm);
}));

const speedReadingGroups = [
  ['Đoạn ngắn',3,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],
    ['2','2','3','2','3','1','2','1','4','2','4','1','4','3','3','3','3','3']],
  ['Đoạn vừa',7,[19,20,21,22,23,24,26,27,28,29,31,32,33,34,36,37],
    ['443','214','142','221','341','231','334','322','242','314','213','423','244','234','243','222'],
    [19,20,21,22,23,25,26,28,29,30,31,32,34,35,37,38]],
  ['Đoạn dài',10,[39,41,43,45,47,49,51,53,55,57,59,61],
    ['2314','2324','4231','2434','2324','2442','1443','2433','2143','1324','3244','3114']],
  ['Tìm thông tin',7,[63,65,67,69,71,73,75,77,79,81,83,85,87,89,91],
    ['24','33','12','22','43','21','24','23','24','34','23','31','23','33','43']],
  ['Đề thi thử',7,[95,96,97,98,99,101,103,105],
    ['3','2','2','3','334','343','3413','13']]
];
speedReadingGroups.forEach(([label,minutes,pages,keys,ends],group) => pages.forEach((page,index) => {
  const question = group === 0 && index >= 8 ? index + 3 : index + 1;
  const end = ends?.[index] ?? ((pages[index + 1] ?? (group === 0 ? 19 : group === 2 ? 63 : group === 3 ? 93 : 107)) - 1);
  addReadingAnswer('speed',page,label + ' · Bài ' + question,keys[index],127,end,1,minutes);
}));

const shinPracticeAnswers = [
  ['1',182], ['3',182], ['3',183], ['1',183], ['1',183], ['4',184], ['4',184], ['3',185], ['3',185],
  ['1',186], ['3',186], ['3',186], ['2',187], ['3',187], ['1',187], ['3',188], ['4',188], ['1',188],
  ['22',188], ['324',189], ['3',189], ['34',189], ['4',190], ['4',190], ['3',190], ['43',191], ['3',191], ['4',191],
  ['4',192], ['4',192], ['2',192], ['2',192],
  ['242',193], ['333',193], ['223',194], ['241',195], ['422',195], ['133',196], ['342',197], ['214',197], ['313',198],
  ['1222',198], ['4143',199], ['2113',200], ['2221',201], ['1423',202], ['4214',203], ['3431',204],
  ['3432',204], ['3221',205], ['4431',206],
  ['22',207], ['44',207], ['32',208], ['22',208], ['12',209], ['32',209], ['44',209], ['34',210], ['42',210],
  ['14',211], ['23',211], ['44',212], ['24',212]
];
shinPracticeAnswers.forEach(([key,source],index) => {
  const number = index + 1;
  const page = number <= 13 ? 22 + index * 2 :
    number <= 20 ? 54 + (number - 14) * 2 :
    number <= 28 ? 74 + (number - 21) * 2 :
    number <= 32 ? 94 + (number - 29) : 98 + (number - 33) * 2;
  addReadingAnswer('shin',page,'Bài ' + number,key,source,page + ((number <= 20 && ![17,19,20].includes(number)) || (number >= 29 && number <= 32) ? 0 : 1));
});

[
  [164,164,1,'2',213], [165,165,2,'3',213], [166,166,3,'2',213], [167,167,4,'2',214],
  [168,169,5,'412',214], [170,171,8,'422',215], [172,173,11,'4232',215], [174,175,15,'33',216]
].forEach(([page,end,number,key,source],index) =>
  addReadingAnswer('shin',page,'Đề thi thử · Bài ' + (index + 1),key,source,end,number));

function readingGroups(item) {
  return Object.values(readingAnswerKey).filter(group => group.id.startsWith(item.book.id + '-') &&
    group.page <= item.page && group.end >= item.page);
}
function readingAnswerLocation(item) {
  return readingGroups(item)[0] ?? null;
}
const readingGlossary = {
  制限:['制限','せいげん','sự hạn chế'],
  参加:['参加','さんか','tham gia'],
  雰囲気:['雰囲気','ふんいき','bầu không khí'],
  訪問:['訪問','ほうもん','đến thăm'],
  湿気:['湿気','しっけ','hơi ẩm, độ ẩm'],
  乾燥:['乾燥','かんそう','khô ráo, làm khô'],
  開館:['開館','かいかん','mở cửa (thư viện, bảo tàng)'],
  休館:['休館','きゅうかん','đóng cửa (thư viện, bảo tàng)'],
  案内:['案内','あんない','hướng dẫn, thông báo'],
  臨時:['臨時','りんじ','tạm thời, đột xuất'],
  締切:['締切','しめきり','hạn chót'],
  募集:['募集','ぼしゅう','tuyển người, tuyển sinh'],
  申込:['申込','もうしこみ','đăng ký'],
  翌日:['翌日','よくじつ','ngày hôm sau'],
  説明:['説明','せつめい','giải thích'],
  筆者:['筆者','ひっしゃ','tác giả bài viết'],
  話題:['話題','わだい','chủ đề đang nói đến'],
  段落:['段落','だんらく','đoạn văn'],
  内容:['内容','ないよう','nội dung'],
  判断:['判断','はんだん','phán đoán, nhận định'],
  予定:['予定','よてい','dự định, lịch dự kiến'],
  変更:['変更','へんこう','thay đổi'],
  延期:['延期','えんき','hoãn lại'],
  期間:['期間','きかん','khoảng thời gian'],
  料金:['料金','りょうきん','phí, giá dịch vụ'],
  都合:['都合','つごう','hoàn cảnh, sự thuận tiện'],
  指定:['指定','してい','chỉ định'],
  受付:['受付','うけつけ','tiếp nhận, quầy tiếp nhận'],
  営業:['営業','えいぎょう','kinh doanh, hoạt động'],
  対象:['対象','たいしょう','đối tượng áp dụng'],
  対応:['対応','たいおう','xử lý, ứng phó'],
  確認:['確認','かくにん','xác nhận, kiểm tra lại'],
  手続き:['手続き','てつづき','thủ tục'],
  条件:['条件','じょうけん','điều kiện'],
  定員:['定員','ていいん','số người tối đa'],
  無料:['無料','むりょう','miễn phí'],
  有料:['有料','ゆうりょう','có tính phí'],
  記入:['記入','きにゅう','điền thông tin'],
  持参:['持参','じさん','mang theo'],
  勤務:['勤務','きんむ','làm việc, ca làm'],
  面接:['面接','めんせつ','phỏng vấn'],
  見学:['見学','けんがく','tham quan để tìm hiểu'],
  支払い:['支払い','しはらい','thanh toán'],
  保証:['保証','ほしょう','bảo hành, bảo đảm'],
  割引:['割引','わりびき','giảm giá'],
  故障:['故障','こしょう','hỏng hóc']
};
