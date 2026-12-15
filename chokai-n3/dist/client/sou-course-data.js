'use strict';

const souCourseAudio = 'media/sou-course/';

const souSectionNames = [
  '第1章 · 準備をしましょう',
  '第2章 · 問題のパターンに慣れましょう',
  '第3章 · いろいろな場所で聞きましょう',
  '第4章 · いろいろな内容を聞きましょう',
  '第5章 · 総まとめ問題'
];

const souInstructions = {
  choices:'Nghe rồi chọn phương án phù hợp nhất.',
  image:'Xem hình, nghe câu hỏi và chọn phương án phù hợp nhất.',
  speech:'Xem hình rồi nghe câu hỏi. Chọn câu người có mũi tên sẽ nói.',
  response:'Nghe câu mở đầu và chọn lời đáp phù hợp nhất trong audio.',
  task:'Nghe câu hỏi trước, sau đó nghe tình huống để chọn việc cần làm.',
  point:'Nghe câu hỏi rồi xem các phương án. Khi nghe đoạn thoại, tập trung vào thông tin được hỏi.',
  gist:'Nghe toàn bộ đoạn trước. Câu hỏi và các lựa chọn được đọc sau đoạn nghe.'
};

const souFigures = {
  a20:'Người đang đọc sách ngồi cạnh một chiếc TV mở lớn. Mũi tên chỉ vào người đọc sách.',
  a21:'Một nhân viên tiếp khách bên cạnh ghế chờ. Mũi tên chỉ vào nhân viên.',
  a28:'Bốn hình ô tô, mỗi hình đi kèm các mẫu quảng cáo.',
  a37:'Hai người gặp nhau ngoài đường. Mũi tên chỉ vào người đang cúi chào.',
  a38:'Hai bạn ngồi học cùng bàn. Mũi tên chỉ vào bạn nữ.',
  a50:'Tờ quảng cáo siêu thị có bốn mục được đánh số.',
  a53:'Bốn bảng dự báo cho ngày 18, 19 và 20, kèm bản đồ và ký hiệu thời tiết.',
  a56:'Sơ đồ thư viện có bốn vị trí đánh số và hình quầy cho mượn.',
  a59:'Bốn loại tài liệu được đánh số, gồm bản thiết kế, bảng giá, sơ đồ và báo giá.',
  a65:'Đoàn tàu sáu toa. Bốn vị trí trên tàu được đánh số để chọn.',
  b02:'Ảnh nhóm có bốn người được đánh số.',
  b05:'Sơ đồ đường quanh nhà ga, có bốn vị trí được đánh số.',
  b08:'Lịch tháng có bốn phương án đánh dấu ngày.',
  b11:'Bảng có bốn dòng điểm, với ba cột Hán tự, ngữ pháp và nghe hiểu.',
  b14:'Bốn học sinh mặc trang phục và mang túi khác nhau.',
  b22:'Bốn cậu bé trên sân ga, mỗi người được đánh số.',
  b36:'Nhân viên thu ngân và khách. Mũi tên chỉ vào nhân viên.',
  b37:'Khách ngồi trong taxi. Mũi tên chỉ vào người khách.',
  b38:'Một nhóm đang dùng bữa. Mũi tên chỉ vào một người phụ nữ lớn tuổi.'
};

// Audio, đáp án và trang sách theo từng phần in trong giáo trình.
const souCourseSpecs = [
  {
    id:'sou-dialogue', section:1, title:'会話表現', subtitle:'Cách diễn đạt trong hội thoại', pages:[19,20], answers:[79,79],
    guide:[
      ['〜じゃない？・〜わけだ','〜じゃない？ có thể bày tỏ nhận xét. 〜わけだ thường cho thấy người nghe đã hiểu ra lý do.'],
      ['〜ないかな・〜ことになっている','〜ないかな có thể diễn tả mong muốn. 〜ことになっている thường nói về một quy định hoặc sắp xếp có trước.'],
      ['Câu nói bỏ lửng','Chú ý từ đứng ngay trước khi câu dừng. Chẳng hạn, さっぱり thường báo trước một ý phủ định.']
    ],
    sets:[
      {title:'Hiểu ý của người trả lời',label:'1番',track:'a09',page:20,script:79,instruction:'Nghe câu trả lời của người phụ nữ rồi chọn ý mà cô muốn nói.'},
      {title:'Chọn phần nói tiếp theo',label:'2番',track:'a10',page:20,script:79,instruction:'Nghe câu nói bỏ lửng của người đàn ông và chọn phần tiếp nối hợp lý.'},
      {title:'Nhận ra cảm xúc',label:'3番',track:'a11',page:20,script:79,instruction:'Nghe hội thoại rồi chọn thái độ hoặc mong muốn của người phụ nữ.'}
    ]
  },
  {
    id:'sou-review-basics', section:1,title:'まとめ問題',subtitle:'Ôn chương 1 · Kiến thức nền tảng',pages:[21,23],answers:[80,81],review:true,
    sets:[
      {title:'Chọn từ đã nghe',label:'問題Ⅰ',track:'a12',page:21,script:80,points:5},
      {title:'Hiểu cách nói rút gọn',label:'問題Ⅱ · 1番',track:'a13',page:21,script:80,points:3},
      {title:'Xác định ai làm',label:'問題Ⅱ · 2番',track:'a14',page:22,script:80,points:3},
      {title:'Hiểu hàm ý trong câu',label:'問題Ⅱ · 3番',track:'a15',page:22,script:81,points:3},
      {title:'Nghe bị động và sai khiến',label:'問題Ⅱ · 4番',track:'a16',page:23,script:81,points:3},
      {title:'Hiểu kính ngữ',label:'問題Ⅱ · 5番',track:'a17',page:23,script:81,points:3}
    ]
  },
  {
    id:'sou-pattern-speech',section:2,title:'何と言いますか―発話表現―',subtitle:'Chọn cách nói phù hợp',pages:[25,26],answers:[82,82],
    examples:[['a18','Giới thiệu chương 2'],['a19','Ví dụ phát ngôn']], guide:[['Nghe yêu cầu','Xác định người có mũi tên, người họ đang nói chuyện và điều họ muốn làm.']],
    sets:[{title:'Nhìn hình và chọn cách nói',label:'れんしゅう',start:'a20',key:[2,1],page:26,script:82,type:'speech',choices:3}]
  },
  {
    id:'sou-pattern-response',section:2,title:'どんな返事をしますか―即時応答―',subtitle:'Phản xạ nhanh',pages:[27,28],answers:[83,83],
    examples:[['a22','Ví dụ phản xạ']], guide:[['Nghe cả giọng điệu','Một lời từ chối có thể bỏ lửng. Nghe câu mở đầu và phần kết của từng lựa chọn.']],
    sets:[{title:'Chọn lời đáp phù hợp',label:'れんしゅう',start:'a23',key:[3,1,3,1],page:28,script:83,type:'response',choices:3}]
  },
  {
    id:'sou-pattern-task',section:2,title:'何をしますか―課題理解―',subtitle:'Hiểu việc cần làm',pages:[29,30],answers:[84,84],
    examples:[['a27','Ví dụ hiểu nhiệm vụ']], guide:[['Thứ tự hành động','Phân biệt việc sẽ làm sau cùng với việc phải làm trước, nhất là khi nghe まず hoặc このあとすぐ.']],
    sets:[{title:'Chọn việc cần làm',label:'れんしゅう',start:'a28',key:[4,3],page:30,script:84,type:'task'}]
  },
  {
    id:'sou-pattern-point',section:2,title:'どうしてですか―ポイント理解―',subtitle:'Nắm thông tin trọng điểm',pages:[31,32],answers:[85,85],
    examples:[['a30','Câu hỏi của ví dụ'],['a31','Đoạn nghe của ví dụ']], guide:[['Đọc lựa chọn trước','Giữ trong đầu loại thông tin được hỏi. Lời thoại có thể dùng từ khác với phương án nhưng vẫn cùng nghĩa.']],
    sets:[{title:'Nghe đúng thông tin được hỏi',label:'れんしゅう',start:'a32',key:[1,2],page:32,script:85,type:'point'}]
  },
  {
    id:'sou-pattern-gist',section:2,title:'どんな内容ですか―概要理解―',subtitle:'Hiểu ý chính toàn đoạn',pages:[33,34],answers:[86,86],
    examples:[['a34','Ví dụ hiểu ý chính']], guide:[['Nghe toàn đoạn','Xác định bối cảnh và mục đích của người nói, rồi mới chọn câu trả lời khi nghe câu hỏi.']],
    sets:[{title:'Xác định chủ đề hoặc mục đích',label:'れんしゅう',start:'a35',key:[3,2],page:34,script:86,type:'gist'}]
  },
  {
    id:'sou-review-patterns',section:2,title:'まとめ問題',subtitle:'Ôn chương 2 · Năm dạng câu hỏi',pages:[35,37],answers:[87,90],review:true,
    sets:[
      {title:'Chọn cách nói phù hợp',label:'問題Ⅰ',start:'a37',key:[2,3],page:35,script:87,type:'speech',choices:3,points:4},
      {title:'Phản xạ nhanh',label:'問題Ⅱ',start:'a39',key:[1,3,3],page:35,script:87,type:'response',choices:3,points:4},
      {title:'Hiểu việc cần làm',label:'問題Ⅲ',start:'a42',key:[2,1,3],page:36,script:88,type:'task',points:10},
      {title:'Nắm thông tin trọng điểm',label:'問題Ⅳ',start:'a45',key:[4,4],page:37,script:89,type:'point',points:10},
      {title:'Hiểu ý chính',label:'問題Ⅴ',start:'a47',key:[2,1],page:37,script:90,type:'gist',points:15}
    ]
  },
  {
    id:'sou-place-town',section:3,title:'町で',subtitle:'Thông báo trong thành phố',pages:[39,40],answers:[91,91],
    examples:[['a49','Giới thiệu chương 3']], guide:[['Chú ý thông tin được thông báo','Nghe mặt hàng, địa điểm hoặc lý do được gọi tên.']],
    sets:[{title:'Siêu thị, tàu điện và thông báo trong cửa hàng',label:'れんしゅう',start:'a50',key:[4,1,1],page:40,script:91}]
  },
  {
    id:'sou-place-weather',section:3,title:'天気予報・交通情報',subtitle:'Dự báo thời tiết và giao thông',pages:[41,42],answers:[92,92],
    guide:[['Nghe ngày và giờ','Phân biệt dự báo của từng vùng, thời điểm dự kiến và thời điểm sau khi có thay đổi.']],
    sets:[{title:'Dự báo thời tiết, vận tải và động đất',label:'れんしゅう',start:'a53',key:[2,3,1],page:42,script:92}]
  },
  {
    id:'sou-place-school',section:3,title:'学校で',subtitle:'Tình huống ở trường',pages:[43,44],answers:[93,94],
    guide:[['Nghe địa điểm và hạn chót','Ở thư viện hoặc quầy hành chính, xác định vị trí và khoản phí hay tài liệu được nhắc đến.']],
    sets:[{title:'Thư viện, thủ tục nhập học và thông báo trong lớp',label:'れんしゅう',start:'a56',key:[1,4,2],page:44,script:[93,93,94]}]
  },
  {
    id:'sou-place-office',section:3,title:'職場で',subtitle:'Tình huống nơi làm việc',pages:[45,46],answers:[95,95],
    guide:[['Ghi nhớ ai nhắn cho ai','Tách tên công ty, tài liệu cần gửi và hành động cần thực hiện sau cuộc gọi.']],
    sets:[{title:'Tài liệu, cuộc gọi và tin nhắn công việc',label:'れんしゅう',start:'a59',key:[3,3,4],page:46,script:95}]
  },
  {
    id:'sou-place-services',section:3,title:'病院・いろいろな店で',subtitle:'Bệnh viện và cửa hàng',pages:[47,48],answers:[96,97],
    guide:[['Nghe lời từ chối lịch sự','Trong lúc gọi món, 「いいです」 sau một lời đề nghị có thể là lời từ chối.']],
    sets:[{title:'Gọi món, chỉ dẫn y tế và thuê đĩa',label:'れんしゅう',start:'a62',key:[4,3,1],page:48,script:[96,96,97]}]
  },
  {
    id:'sou-review-places',section:3,title:'まとめ問題',subtitle:'Ôn chương 3 · Nghe theo bối cảnh',pages:[49,51],answers:[98,100],review:true,
    sets:[
      {title:'Thông báo công cộng',label:'問題Ⅰ',start:'a65',key:[2,2,1],page:49,script:98,points:10},
      {title:'Chọn thông tin đúng',label:'問題Ⅱ',start:'a68',key:[4,1,3],page:50,script:99,type:'point',points:10},
      {title:'Hiểu nội dung toàn đoạn',label:'問題Ⅲ',start:'a71',key:[1,2],page:51,script:100,type:'gist',points:20}
    ]
  },
  {
    id:'sou-topic-description',section:4,title:'人や物のようす',subtitle:'Miêu tả người và đồ vật',pages:[53,54],answers:[101,101],
    examples:[['b01','Giới thiệu chương 4']],guide:[['Nghe nhiều đặc điểm cùng lúc','Ghép kiểu tóc, kính, hoa văn và màu sắc với đúng đối tượng.']],
    sets:[{title:'Ngoại hình, màu sắc và kích cỡ',label:'れんしゅう',start:'b02',key:[3,3,1],page:54,script:101}]
  },
  {
    id:'sou-topic-location',section:4,title:'場所・方向・位置',subtitle:'Địa điểm, hướng và vị trí',pages:[55,56],answers:[102,102],
    guide:[['Xác định điểm xuất phát','Theo dõi mỗi lần rẽ và mốc bên trái hoặc bên phải. Văn cảnh sẽ cho biết góc nhìn của người chỉ đường.']],
    sets:[{title:'Tìm đường và xác định vị trí',label:'れんしゅう',start:'b05',key:[4,3,4],page:56,script:102}]
  },
  {
    id:'sou-topic-numbers',section:4,title:'数・数字・計算',subtitle:'Số, ngày tháng và phép tính',pages:[57,58],answers:[103,103],
    guide:[['Giữ đúng mốc so sánh','Phân biệt con số hiện tại, con số trước khi thay đổi và con số phải tính từ câu nghe.']],
    sets:[{title:'Ngày hẹn, cân nặng và số người',label:'れんしゅう',start:'b08',key:[4,4,2],page:58,script:103}]
  },
  {
    id:'sou-topic-order',section:4,title:'順序・比較',subtitle:'Thứ tự và so sánh',pages:[59,60],answers:[104,104],
    guide:[['Nghe thứ tự','Ghi lại điểm số và việc phải làm trước. Các từ 先に, そのあと và まず giúp xếp thứ tự.']],
    sets:[{title:'Điểm số và thứ tự công việc',label:'れんしゅう',start:'b11',key:[1,2,3],page:60,script:104}]
  },
  {
    id:'sou-review-topics',section:4,title:'まとめ問題',subtitle:'Ôn chương 4 · Nghe theo nội dung',pages:[61,63],answers:[105,108],review:true,
    sets:[
      {title:'Hình, số tiền và việc cần làm',label:'問題Ⅰ',start:'b14',key:[2,1,3],page:61,script:105,points:10},
      {title:'Vị trí, lý do và hành động',label:'問題Ⅱ',start:'b17',key:[2,2,3],page:62,script:[106,106,107],type:'point',points:10},
      {title:'Hiểu ý chính toàn đoạn',label:'問題Ⅲ',start:'b20',key:[1,2],page:63,script:108,type:'gist',points:20}
    ]
  },
  {
    id:'sou-final-review',section:5,title:'総まとめ問題',subtitle:'Bài tổng hợp cuối sách',pages:[65,72],answers:[109,116],review:true,
    sets:[
      {title:'Hiểu việc cần làm',label:'問題Ⅰ',start:'b22',key:[4,1,2,3,2,3],page:[65,66,66,66,67,67],script:[109,109,109,110,110,110],type:'task',points:5},
      {title:'Nắm thông tin trọng điểm',label:'問題Ⅱ',start:'b28',key:[3,1,2,3,4],page:[68,68,68,69,69],script:[111,111,112,112,112],type:'point',points:5},
      {title:'Hiểu ý chính toàn đoạn',label:'問題Ⅲ',start:'b33',key:[1,1,4],page:70,script:[113,113,114],type:'gist',points:5},
      {title:'Chọn cách nói phù hợp',label:'問題Ⅳ',start:'b36',key:[3,2,2],page:71,script:115,type:'speech',choices:3,points:3},
      {title:'Phản xạ nhanh',label:'問題Ⅴ',start:'b39',key:[1,2,3,2,1,3,1],page:72,script:116,type:'response',choices:3,points:3}
    ]
  }
];

function buildSouCourseChapter(spec,index) {
  const from = (value,i) => Array.isArray(value) ? value[i] : value;
  const pageWithin = (value,i,range) => from(value,i) - range[0] + 1;
  const exercises = spec.sets.map((set,setIndex) => {
    const relativeQuestionPage = i => pageWithin(set.page,i,spec.pages);
    const relativeScriptPage = i => pageWithin(set.script,i,spec.answers);
    const metadata = {
      id:spec.id + '-' + (setIndex + 1),
      group:0,
      label:set.label,
      title:set.title,
      instruction:set.instruction ?? souInstructions[set.type ?? 'choices'],
      disc:'1',
      numberedOptions:true,
      page:relativeQuestionPage(0),
      guidePage:spec.guide ? 1 : undefined,
      answerPage:relativeScriptPage(0),
      points:set.points
    };
    if (set.track) {
      return {...metadata, track:set.track,items:souConversationChoices[set.track].map(([options,answer,heard,note,prompt],i) => ({
        options,answer:answer - 1,heard,note,prompt,clip:souSharedClips[set.track][i],answerPage:relativeScriptPage(i)
      }))};
    }
    const firstTrack = Number(set.start.slice(1));
    const items = set.key.map((answer,i) => {
      const track = set.start[0] + String(firstTrack + i).padStart(2,'0');
      const alt = souFigures[track];
      const printed = souPrintedOptions[track];
      const spoken = souSpokenOptions[track];
      const choices = set.choices ?? 4;
      return {
        track, answer:answer - 1,
        options:printed ?? spoken?.options ?? Array.from({length:choices},(_,option) => String(option + 1)),
        audioOnly:!printed && Boolean(spoken || !alt),
        image:alt ? track + '.webp' : undefined,
        prompt:track === 'b08' ? '図では4日と8日に「1」と印刷されています。日付で選んでください。' : undefined,
        alt,
        excerpt:spoken?.excerpt,
        note:spoken?.note ?? souListeningNotes[track],
        answerPage:relativeScriptPage(i),
        sourcePage:relativeQuestionPage(i)
      };
    });
    return {...metadata,items};
  });
  return {
    ...spec,
    book:'sou',bookName:'Sō-matome',
    section:souSectionNames[spec.section - 1],
    audioMedia:souCourseAudio,
    groups:[{name:spec.review ? 'まとめ問題' : 'れんしゅう',label:spec.review ? 'Các phần của bài ôn' : 'Bài luyện'}],
    previous:souCourseSpecs[index - 1]?.id ?? 'sou-grammar-2',
    next:souCourseSpecs[index + 1]?.id,
    exercises
  };
}

const souCourseChapters = Object.fromEntries(souCourseSpecs.map((spec,index) => [spec.id,buildSouCourseChapter(spec,index)]));
