'use strict';
// Entries follow the order of the Speed Master exercises, including shared pages.
const readingGuides = [
'Trí nhớ làm việc vừa giữ thông tin vừa xử lý việc mới. Khi vượt giới hạn xử lý, ta dễ quên việc đang làm. Phân biệt với việc nhớ chuyện nhiều năm trước.',
'Vo hai gō gạo rồi để ráo 30 phút. Thêm 400 ml nước, đậy nắp, chờ 20 phút, nấu 15 phút rồi ủ 20 phút. Muốn cơm mềm thì tăng nước, giữ nguyên thời gian.',
'Khảo sát so sánh nghề trẻ muốn làm với nghề cha mẹ mong con theo. Trẻ nam thích thể thao, trẻ nữ thích làm bánh. Chú ý chủ thể của 就きたい và 就かせたい.',
'Các biện pháp chống nóng lên toàn cầu dần trở thành thói quen. Tác giả phân biệt việc hằng ngày dễ thực hiện với việc lắp hệ thống điện mặt trời tốn kém.',
'Điện thoại cũ chứa kim loại có thể tái chế nên được ví như mỏ trong thành phố. Nhiều người giữ máy để chụp ảnh hoặc lưu danh bạ, khiến việc thu hồi khó khăn.',
'Quy định chung cư áp dụng cả với người đã nuôi thú cưng. Đối chiếu riêng quy định về chó mèo, thú nhỏ và nghĩa vụ tham gia câu lạc bộ.',
'Thông báo mô tả hiện tượng bụi và hơi ẩm tích tụ ở khe giữa phích và ổ cắm. Phân biệt プラグ với コンセント và để ý câu hỏi phủ định.',
'Ngày 15 và 16/5, 40 gia đình mở cửa vườn từ 9 đến 17 giờ. Không cần đặt trước. Bản đồ miễn phí, trời mưa vẫn tổ chức và người dẫn chó chỉ được xem từ ngoài.',
'Công nghệ mới phát hiện nguy cơ va chạm phía sau khi lùi hoặc chuyển làn. Phân biệt với các công nghệ đã có cho phía trước và hai bên.',
'Bài viết so sánh mật ong với đường, giải thích lý do mật ong được dùng sau vận động và nêu một ngoại lệ ở cuối bài.',
'Cầu vồng hấp dẫn nhờ kích thước, màu sắc và cả việc nhanh chóng biến mất. Bài chuyển từ cảm nhận cá nhân sang cách người xưa hình dung cầu vồng.',
'Người viết kể sự thay đổi trong mười năm nhắn tin. Ban đầu viết trang trọng như thư, về sau cách diễn đạt gần với lời nói hơn.',
'Trường muốn gia hạn thêm năm năm và giữ nguyên tiền thuê. Điều cần thương lượng là hạn thanh toán được đề nghị chuyển từ ngày 20 sang ngày 5 tháng trước.',
'Khách sạn đóng cửa sửa chữa đúng ngày khách đã đặt. Khách không đổi được lịch, muốn nơi khác gần ga A với tổng chi phí 7.000 yên và cần hồi âm trong ngày.',
'Thư cảm ơn quà trái cây của gia đình người anh. Các anh em họ muốn đi cắm trại và dự tính sang năm Takeshi đã thi đại học xong.',
'Người viết xin lỗi vì vắng mặt đột xuất. Bạn bị sốt nên cô đi đón bố mẹ bạn ở sân bay thay, rồi gửi một phần quà họ mang sang.',
'Bản tin phân biệt tổn thương ở bề mặt giác mạc với mỏi mắt. Chú ý sự khác nhau về số lần chớp mắt khi xem tivi và khi tập trung vào máy tính.',
'Nuôi khép kín là nuôi từ trứng đến trưởng thành rồi dùng trứng thế hệ sau để lặp lại chu trình. Phân biệt phát hiện nơi sinh sản với thành công nuôi nhân tạo.',
'Khảo sát so sánh tỷ lệ gia đình nhận trợ giúp tài chính từ hai bên cha mẹ. Phân biệt chỉ bên vợ, chỉ bên chồng và cả hai bên khi so hai mốc năm.',
'Hiệu ứng hào quang xảy ra khi một đặc điểm nổi bật ảnh hưởng đến đánh giá những mặt khác. Ví dụ về quảng cáo và trường danh tiếng cùng minh họa cơ chế này.',
'Bản tin giới thiệu khám định kỳ và loạt bài về thói quen sinh hoạt. Trong kỳ đầu, 酒にのまれる diễn tả việc mất tự chủ vì rượu.',
'Lễ hội năng lượng diễn ra trong Tuần lễ Vàng. Đọc riêng lợi ích của năng lượng mặt trời, chính sách của chính phủ và điều kiện tham gia từng hoạt động.',
'Kho dữ liệu tập hợp thông tin sự cố tiêu dùng từ nhiều cơ quan. Có thể tìm theo sản phẩm, thiệt hại hay thời điểm. Chú ý sự khác nhau giữa tra cứu chung và tin nổi bật.',
'Lễ hội khu dân cư do chính cư dân tổ chức. Mọi người đổi tiền lấy phiếu trước khi mua đồ ăn hoặc chơi trò chơi. Tìm quy tắc dùng phiếu và hoạt động cuối buổi.',
'中食 là mua món đã nấu rồi mang về nhà ăn. Người viết so sánh công sức, thời gian và nguyên liệu với tự nấu nhiều món số lượng nhỏ.',
'Tác giả thích vẽ truyện từ nhỏ, gửi tác phẩm dự thi khi học cấp hai và được trao giải vào năm đầu cấp ba. Phân biệt sở thích ban đầu với thời điểm trở thành họa sĩ chuyên nghiệp.',
'Tác giả suy nghĩ về từ ガイジン và việc gộp nhiều quốc tịch thành một nhóm. Khi đọc, phân biệt nghĩa từ vựng với thái độ của người dùng từ.',
'Lá thư cảm ơn gia đình đã đón tiếp trong tuần cấy lúa. Trải nghiệm giúp người viết chọn đề tài luận văn và tự tin hơn khi giao tiếp tiếng Nhật.',
'Chọn thư viện cho bà 80 tuổi đi xe lăn vào Chủ nhật. Lần lượt lọc theo dịch vụ xem video, sách chữ to và chỗ ăn trưa.',
'Mariko bận nên thường chuyển tiền muộn. So sánh phương thức thanh toán, thời hạn và điều kiện sử dụng dịch vụ mua hàng từ xa.',
'Vé đã mở bán từ hai ngày trước. Lúc gọi là 20 giờ thứ Bảy. Đối chiếu giờ làm việc từng số điện thoại và quy trình đặt vé.',
'Chuyến đi một đêm gồm hai người lớn, một học sinh cấp hai, một học sinh tiểu học và một bé bốn tuổi. Tính theo nhóm tuổi và so với ngân sách 50.000 yên.',
'Nhân vật cần khám răng lúc 21 giờ ngày lễ. Phải khớp cả chuyên khoa, giờ tiếp nhận và thời gian di chuyển.',
'Ba sinh viên muốn làm ở câu lạc bộ sau giờ học. Cộng thời gian đi từ trường đại học vào giờ tan học rồi so với giờ bắt đầu ca.',
'Wang muốn tập vào sáng thứ Bảy, chi tối đa 2.000 yên mỗi tháng và cần mượn dụng cụ. Kiểm tra cả độ tuổi và nơi cư trú.',
'Hara muốn học hội thoại trung cấp. Loại các buổi trùng lịch học hoặc lịch làm thêm, tính cả thời gian đi bộ và kiểm tra cách đăng ký.',
'Hai người xuất phát từ hai thành phố khác nhau. Tính tổng tiền của cả hai cho từng tuyến đến bảo tàng, sau đó đối chiếu giờ tàu.',
'Maria và ba người bạn đi Matsumoto một đêm từ thứ Tư. Đối chiếu giá theo ngày, số người và việc giá đã bao gồm vé tham quan hay chưa.',
'Hai người mua hai suất cơm cùng giá 350 yên. Đọc điều kiện giảm giá theo số lượng, sau đó kiểm tra các ưu đãi khác của cửa hàng.',
'Tìm ngày được nhân ba điểm ở siêu thị Sakura và mức tích điểm cơ bản. Chú ý điều kiện về số tiền của mỗi giao dịch.',
'Đợt giảm giá giày có nhiều khoảng ngày. Chọn theo ngày mua, loại giày, số đôi và ngưỡng tổng hóa đơn trước khi áp dụng tỷ lệ giảm.',
'Tờ rơi có ưu đãi theo giờ. Kiểm tra giới hạn số lượng mỗi người và khung giờ từng mặt hàng trước khi cộng số tiền tiết kiệm.',
'Bài mô tả phép đo thời gian đứng một chân. Đọc đúng thứ tự thao tác rồi so số giây với khoảng tương ứng trong bảng.',
'Hướng dẫn pha trà đen phân biệt lượng lá trà nhỏ và lớn cho cùng một thìa. Đề yêu cầu tìm phát biểu sai.',
'Lớp bơi giới hạn số người và phát phiếu trước giờ học 15 phút. Đối chiếu thứ trong tuần, giờ học và điều kiện nhận phiếu.',
'Bài so sánh quy trình làm nguội và đặc điểm của kính thường với kính cường lực. Tách nguyên nhân trong sản xuất khỏi kết quả khi sử dụng.',
'Thông báo tuyển cộng tác viên cho bản tin du học sinh. Nhóm A phỏng vấn và viết bài, nhóm B thu thập tư liệu và khảo sát.',
'Hướng dẫn máy đếm bước chân. Phân biệt các vị trí có thể mang máy, điều kiện để đo đúng và tác dụng của nút bấm.',
'Thiết bị định vị dành cho xe đạp chỉ đường nhỏ và cung cấp thông tin riêng cho người đi xe. Chú ý sự chuyển ý từ tiện ích sang nhận xét của tác giả.',
'Thư mời họp lớp sau 20 năm tốt nghiệp. Theo dõi người gửi, cách hồi âm và trường hợp cụ thể được nhắc trong thư.',
'Su sắp tốt nghiệp trường chuyên môn và muốn làm trong lĩnh vực y tế. Đối chiếu những thứ cần chuẩn bị và điều kiện tham gia buổi giới thiệu doanh nghiệp.'
];
const exerciseList=Object.values(readingAnswerKey);
const speedReadingPractice=exerciseList.filter(g=>g.id.startsWith('speed-')&&g.page>18);
const snippets=Object.entries(questionRects).flatMap(([page,boxes])=>boxes.map(([top,end])=>({page:+page,top,end})));
const questionImages=new Map();
let offset=0;
for(const group of speedReadingPractice){
 const portions=snippets.slice(offset,offset+group.answers.length);
 offset+=group.answers.length;
 if(portions.every(q=>q.page>=group.page&&q.page<=group.end))questionImages.set(group.id,portions);
}
function exerciseLink(g){
 return '#reading/'+g.id.split('-')[0]+'-'+g.page+'?exercise='+g.id;
}
function resultFor(g){
 const v=state.readings[g.id];
 if(!v?.submitted)return v?.answers.some(Boolean)?'doing':'new';
 return g.answers.every((n,i)=>n===v.answers[i])?'pass':'miss';
}
function exerciseIndex(){
 const books=document.querySelectorAll('.reading-books .book');
 books.forEach((box,i)=>{
  const book=readingBooks[i],items=exerciseList.filter(g=>g.id.startsWith(book.id+'-'));
  const done=items.filter(g=>['pass','miss'].includes(resultFor(g)));
  const wrong=items.filter(g=>resultFor(g)==='miss');
  const score=done.reduce((n,g)=>n+g.answers.filter((x,i)=>state.readings[g.id].answers[i]===x).length,0);
  const total=done.reduce((n,g)=>n+g.answers.length,0);
  const next=items.find(g=>resultFor(g)==='doing')||items.find(g=>resultFor(g)==='new');
  const panel=document.createElement('div');panel.className='course-index';
  panel.innerHTML='<p>'+done.length+'/'+items.length+' bài đã nộp'+(total?' · '+score+'/'+total+' câu đúng':'')+'</p><progress max="'+items.length+'" value="'+done.length+'"></progress><div class="actions">'+
   (next?'<a class="button" href="'+exerciseLink(next)+'">Tiếp tục làm bài</a>':'')+
   '<button class="button">Danh sách bài</button><button class="button" '+(!wrong.length?'disabled':'')+'>Ôn bài sai · '+wrong.length+'</button></div><div class="course-links" hidden></div>';
  const list=panel.lastChild;
  panel.querySelectorAll('button').forEach((b,index)=>b.onclick=()=>{
   const hide=!list.hidden&&list.dataset.type===String(index);
   list.hidden=hide;list.dataset.type=index;
   panel.querySelectorAll('button').forEach(k=>k.setAttribute('aria-pressed',String(k===b&&!hide)));
   list.innerHTML=(index?wrong:items).map(g=>'<a href="'+exerciseLink(g)+'"><span>'+safe(g.title)+' · tr. '+g.page+'</span><small>'+({new:'Chưa làm',doing:'Đang làm',pass:'Đúng hết',miss:'Cần ôn'})[resultFor(g)]+'</small></a>').join('');
  });
  box.querySelector('.reading-chapters').before(panel);
 });
}
function exerciseTools(panel,g,record,select){
 if(!g)return;
 const i=speedReadingPractice.indexOf(g);
 const next=exerciseList[exerciseList.indexOf(g)+1];
 const retry=record.submitted&&g.answers.some((x,j)=>x!==record.answers[j]);
 const controls=document.createElement('div');controls.className='actions exercise-nav';
 if(retry)controls.innerHTML='<button class="button primary" id="retry-misses">Chỉ làm lại câu sai</button>';
 if(next&&next.id.split('-')[0]===g.id.split('-')[0])controls.innerHTML+='<a class="button" href="'+exerciseLink(next)+'">Bài kế →</a>';
 panel.append(controls);
 if(i<0)return;
 const guide=document.createElement('details');guide.className='guide';
 guide.innerHTML='<summary>Gợi ý tiếng Việt</summary><p>'+safe(readingGuides[i])+'</p>';
 panel.querySelector('fieldset').before(guide);
 const clips=questionImages.get(g.id);
 if(!clips)return;
 const strip=document.createElement('div');strip.className='actions';
 strip.innerHTML='<button class="button open-questions">Xem câu hỏi và chọn</button>';
 guide.before(strip);
 strip.firstChild.onclick=()=>{
  const dialog=document.createElement('dialog');dialog.className='question-sheet';
  dialog.innerHTML='<div class="side-title"><strong>'+safe(g.title)+'</strong><button class="button">Về bài đọc</button></div><div class="q-content"></div>';
  panel.append(dialog);
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{if(dialog.isConnected){dialog.remove();select(null)}};
  const content=dialog.lastChild;
  let index=Math.max(0,g.answers.findIndex((n,k)=>record.submitted?record.answers[k]!==n:!record.answers[k]));
  function draw(){
   const {page,top,end}=clips[index];
   const chosen=record.answers[index],graded=record.submitted;
   content.innerHTML='<div class="actions">'+clips.map((q,j)=>'<button class="button" data-q="'+j+'" aria-pressed="'+(index===j)+'">Câu '+(j+1)+(record.answers[j]?' ✓':'')+'</button>').join('')+'</div>'+
    '<p class="muted small">Trích trang '+page+' · '+(index+1)+'/'+clips.length+'</p><div class="q-scroll"><div class="q-image" style="aspect-ratio:900/'+(end-top)+'"><img alt="Câu hỏi và bốn lựa chọn, trang '+page+'" src="reading/pages/speed-'+page+'.webp" style="top:'+(-100*top/(end-top))+'%;height:'+128000/(end-top)+'%"></div></div>'+
    '<div class="actions q-options">'+[1,2,3,4].map(n=>'<button class="button" data-value="'+n+'" aria-pressed="'+(chosen===n)+'" '+(graded?'disabled':'')+'>'+n+'</button>').join('')+'</div>'+
    (graded?'<p>Bạn chọn '+chosen+' · Đáp án '+g.answers[index]+'</p>':'')+
    '<button class="button primary" data-go>'+ (index<clips.length-1?'Câu tiếp →':'Về bảng trả lời')+'</button>';
   content.querySelector('img').onerror=()=>{content.querySelector('.q-scroll').textContent='Chưa tải được ảnh câu hỏi. Quay lại bài đọc để mở bản gốc.'};
   content.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{index=+b.dataset.q;draw()});
   content.querySelectorAll('[data-value]').forEach(b=>b.onclick=()=>{
    record=select([index,+b.dataset.value]);draw();
   });
   content.querySelector('[data-go]').onclick=()=>{if(index<clips.length-1){index++;draw()}else dialog.close()};
  }
  draw();dialog.showModal();
 };
}
const responseVI=[
'Bạn muốn trả bằng thẻ hay tiền mặt?|Tôi trả tiền mặt.|Cho tôi xin tiền mặt.|Quý khách chọn tiền mặt.',
'Xin phép mọi người, tôi về trước.|Hôm nay anh/chị vất vả rồi.|Xin cứ tự nhiên cáo từ.|Cảm ơn anh/chị đã giúp đỡ tôi.',
'Hạn nộp báo cáo là khi nào ấy nhỉ?|Thứ Năm tuần sau thì sao nhỉ?|Thứ Năm tuần sau thì tốt hơn ấy nhỉ?|Chẳng phải thứ Năm tuần sau sao?',
'Từ hôm qua mình bị sốt… người cũng uể oải nữa.||Đừng cố quá nhé.|Đừng nói những điều vô lý.',
'Xin lỗi, bây giờ có tiện nói chuyện một chút không ạ?|Vâng, có chuyện gì vậy?|Thế thì tốt quá nhỉ.|Chính tôi mới mong được anh chị giúp đỡ.',
'Ôi, xin lỗi! Chân bạn có sao không?|Không có gì đâu.|Vâng, không có gì nghiêm trọng.|Vâng, chính tôi mới phải xin lỗi.',
'Phiền cậu mang cả tập hồ sơ này đi nhé.|Ừ, đi đâu vậy?|Được, mình sẽ cầm giúp.|Được, thế cùng cầm nhé?',
'Hôm nay thật sự cảm ơn anh/chị.|Thôi, tôi không cần đâu.|Đâu có, chính tôi mới phải cảm ơn.|Xin đừng bận tâm.',
'Cậu đã chốt chỗ làm ở công ty ô tô Fuji rồi à? Tốt quá!|Ừ, cảm ơn nhé.|Ừ, tốt quá nhỉ.|Vâng, không có gì.',
'Mời vào.|Xin phép làm phiền ạ.|Xin lỗi, tôi xin nhận ạ.|Có ai ở nhà không? Xin phép ạ.',
'Ơ, sao cậu lại ở đây vậy?|Không, mình ổn.|Mình bị lạc đường…|Nên làm thế này thì hơn.',
'Thư viện mở đến mấy giờ ấy nhỉ?|Nghe nói là đến 7 giờ.|Nếu nhớ không nhầm thì đến 7 giờ.|Thật sự là đến 7 giờ à?',
'Đến lúc tôi xin phép về rồi. Cảm ơn vì bữa ăn hôm nay.|Đâu có, anh/chị vất vả rồi.|Có gì đâu, lần sau lại đến chơi nhé.|Có gì đâu, chỉ là chút quà mọn thôi.',
'Cái này nên làm xong trong hôm nay à?|Ừ nhỉ, để mai nhé?|Ừ, sớm thì tốt hơn, nhưng…|Ừ, làm vậy thì hơn đấy.'
];
const speechVI=[
'Bạn thích chiếc váy này và muốn thử trước khi mua. Bạn nói gì với nhân viên?|Tôi nên mặc cái này à?|Tôi mặc thử cái này được không?|Có phải tôi nên thử mặc cái này không?',
'Bạn quên bài báo cáo được giao. Bạn nói gì với giáo viên?|Em nộp báo cáo ngày mai nhé?|Em đã quyết định ngày mai nộp báo cáo.|Ngày mai em nộp báo cáo được không ạ?',
'Bạn đang ở trường và hỏi bạn mình về ngày mai. Bạn hỏi thế nào?|Mai cậu cũng đi học à?|Mai cậu cũng đến trường à?|Mai cậu cũng đi học thường xuyên à?',
'Bạn muốn đến bảo tàng mỹ thuật Fuji. Bạn hỏi tài xế thế nào?|Bác có dừng xe này ở bảo tàng Fuji không?|Xe buýt này có dừng ở bảo tàng Fuji không ạ?|Xe buýt này có dừng ở bảo tàng Fuji không? (Trợ từ を không hợp ở đây.)',
'Bạn thấy không khỏe và muốn về từ buổi chiều. Bạn nói với cấp trên thế nào?|Vì không khỏe nên tôi muốn cho ai đó về chiều nay.|Vì không khỏe nên tôi cho ai đó về chiều nay được chứ?|Tôi thấy không khỏe nên xin phép chiều nay được về sớm ạ.',
'Bạn muốn mượn từ điển của bạn khoảng 30 phút. Bạn nói gì?|Cậu cho mượn cái đó một lát được không? (Dạng chia không chuẩn.)|Tớ mượn cái đó một lát được không?|Không thể bắt ai đó dùng cái này một lúc sao?',
'Bạn muốn nhờ trưởng phòng kiểm tra tài liệu. Bạn nói thế nào?|Trưởng phòng, xin kiểm tra cái này. (Cách dùng ご không phù hợp.)|Phiền trưởng phòng kiểm tra giúp tôi cái này được không ạ?|Tôi muốn cho trưởng phòng kiểm tra cái này, được chứ?',
'Bạn muốn mượn từ điển ở thư viện. Bạn nói gì?|Từ điển này có cho mượn không ạ?|Tôi cho mượn cuốn từ điển này được không?|Xin cho phép tôi cho mượn cuốn từ điển này được không?',
'Bạn xác nhận nơi lên tàu với nhân viên ga.|Tàu đi Osaka ở sân ga số 5 đúng không ạ?|Sân ga số 5 là đi Osaka đúng không ạ?|Tàu đi Osaka ở số 5 của sân ga đúng không ạ?',
'Bạn nhờ cấp trên gia hạn nộp báo cáo thêm một ngày.|Tôi kéo dài thời hạn thêm một ngày được không?|Anh/chị có thể gia hạn giúp tôi thêm một ngày được không ạ?|Tôi muốn kéo dài thời hạn thêm một ngày, anh/chị thấy sao?',
'Đồng nghiệp lo về giờ kết thúc cuộc họp. Bạn nói gì?|Yên tâm, lúc 2 giờ sẽ xong. (では không tự nhiên.)|Yên tâm, sẽ kết thúc cho đến 2 giờ. (Thiếu に.)|Yên tâm, đến 2 giờ là xong thôi.',
'Lần đầu đến bệnh viện này, bạn nói gì?|Xin lỗi, lần đầu đến, tôi đến thăm đâu ạ?|Xin lỗi, tôi đến lần đầu, nên đi đâu ạ?|Xin lỗi, tôi đến lần đầu, đi đâu thì tốt ạ?',
'Bạn gặp chữ Hán không đọc được. Bạn hỏi thầy cô thế nào?|Xin lỗi, chữ này đọc thế nào ạ?|Nếu tiện, thầy có muốn chỉ cho em cách đọc chữ này không?|Em không đọc được chữ này, thầy có đọc được không ạ?',
'Bạn muốn hỏi nhân viên xem có cỡ khác không.|Xin lỗi, mẫu này có cỡ M không ạ?|Tôi muốn mẫu này cỡ M.|Anh/chị không có sẵn mẫu này cỡ M à?',
'Bạn đề nghị mang đồ giúp thầy cô.|Thầy để em mang cho ạ.|Em mang giúp thầy nhé? (Cách nói dễ gây cảm giác ban ơn.)|Xin mời thầy cầm lấy ạ.',
'Bạn của bạn trông có vẻ không khỏe. Bạn nói gì?|Trông cậu có vẻ mệt, có sao không?|Mặt cậu trắng bệch, bị bệnh à?|Hình như cậu yếu lắm nhỉ. Vui lên đi.',
'Ở buổi hòa nhạc, người ngồi trước đội mũ to. Bạn nói gì?|Xin lỗi, chiếc mũ làm tôi không nhìn rõ phía trước…|Nếu tiện, anh/chị có muốn bỏ mũ ra không?|Xin làm ơn đừng đội mũ ở đây nữa.',
'Bạn có việc muốn xin phép trưởng phòng.|Xin lỗi, hôm nay tôi phải về ngay. Ông tôi đột ngột phải nhập viện.|Xin lỗi, vì ông tôi đột ngột nhập viện nên hôm nay tôi xin về luôn.|Dạ, hôm nay ông tôi đột ngột phải nhập viện nên tôi muốn xin phép về bây giờ…'
];
function actionButton(label,fn){
 const b=document.createElement('button');b.type='button';b.className='button';b.textContent=label;b.onclick=fn;return b;
}
function helpLine(el,id,row){
 if(el.querySelector('.help-line')||el.lang==='vi')return;
 const tokens=[...el.querySelectorAll('.reading-token,.term')];
 if(!tokens.length)return;
 const raw=el.cloneNode(true);
 raw.querySelectorAll('button:not(.reading-token,.term),.scan-excerpt').forEach(n=>n.remove());
 const text=raw.textContent.trim();
 const box=document.createElement('span');box.className='gloss-panel';box.setAttribute('aria-label','Tra cả dòng');box.hidden=true;
 const button=actionButton('Tra dòng',async()=>{
  box.hidden=!box.hidden;button.textContent=box.hidden?'Tra dòng':'Thu gọn';
  if(box.hidden||box.childElementCount)return;
  box.textContent='Đang tra từ trên máy…';
  const translate=actionButton('Dịch trên máy',async()=>{
   translate.disabled=true;translate.textContent='Đang chuẩn bị bản dịch…';
   try{
    const api=window.Translator;
    const options={sourceLanguage:'ja',targetLanguage:'vi'};
    if(!api||await api.availability(options)==='unavailable')throw Error();
    const translator=await api.create(options);
    try{output.textContent='Dịch máy · '+await translator.translate(text)}finally{translator.destroy?.()}
    translate.remove();
   }catch{
    output.textContent='Chưa dùng được dịch Nhật–Việt trên trình duyệt này. Bạn vẫn có thể tra từng từ bên dưới.';
    translate.disabled=false;translate.textContent='Thử lại';
   }
  });
  const output=document.createElement('span');output.className='machine-output';
  const found=new Set(),links=[];
  try{
   for(const t of tokens){
    if(!el.isConnected)return;
    const word=t.textContent,entry=t.matches('.term')?lesson?.words[t.dataset.word]:null;
    const base=entry?.[3]||t.dataset.base||word;
    if(found.has(base)||/^(の|は|で|に|を|が|と|だ|て|です|ます|た|ん|も|か|し|な|ね|よ|から)$/.test(base))continue;
    found.add(base);
    const custom=entry||readingGlossary[base];
    const hit=custom?.[2]?{reading:custom[1],meaning:custom[2]}:await nhatViet.lookup(base,t.dataset.next);
    if(!hit?.meaning)continue;
    const open=actionButton('',()=>t.click());
    open.innerHTML='<b lang="ja">'+safe(word)+'</b> '+safe(hit.reading&&hit.reading!==word?hit.reading:'')+' · '+safe(hit.meaning.split(/[;；\n]/)[0].slice(0,95));
    links.push(open);
   }
   box.replaceChildren();
   if(window.Translator)box.append(translate,output);
   box.append(...(links.length?links:['Chưa có nghĩa phù hợp. Bấm từng từ để xem thêm.']));
  }catch{box.textContent='Chưa mở được từ điển. Đóng rồi bấm lại để thử.'}
 });
 button.classList.add('help-line');el.append(button,box);
}
function practiceTranscript(root,id){
 const match=/^speed-(speech|response)-(\d+)$/.exec(id);
 if(!match)return;
 const vi=(match[1]==='speech'?speechVI:responseVI)[+match[2]-1].split('|');
 root.querySelectorAll('[data-line]').forEach((el,i)=>{
  const bar=document.createElement('div');bar.className='actions phrase-controls';
  const range=quickRanges[id][i];
  const segment={id,start:range[0]/100,end:range[1]/100};
  const p=document.createElement('p');p.lang='vi';p.hidden=true;p.textContent=vi[i];
  bar.append(actionButton('Nghe',()=>playMark(segment,false)),actionButton('Lặp',()=>playMark(segment,true)));
  if(vi[i]){
   const b=actionButton('Dịch',()=>{p.hidden=!p.hidden;b.textContent=p.hidden?'Dịch':'Ẩn dịch'});bar.append(b);
  }
  bar.append(actionButton('Lưu âm thanh',()=>saveRange(segment.start,segment.end)));
  el.after(bar,p);
 });
}
function saveRange(start,end){
 if(!lesson||restricted())return;
 if(state.marks.some(m=>m.id===lesson.id&&Math.abs(m.start-start)<.04&&Math.abs(m.end-end)<.04))return notify('Đoạn này đã lưu.');
 const key=crypto.randomUUID();
 state.marks.unshift({id:lesson.id,key,start,end,at:start,done:false});
 save();renderMarks();
 notify('Đã lưu '+time(start)+' – '+time(end)+' vào Ôn lại.',()=>{
  state.marks=state.marks.filter(m=>m.key!==key);save();if(lesson)renderMarks();else render();
 });
}
let shadowTimer,clipWatcher;
function clearPlaybackTimers(){
 clearTimeout(shadowTimer);clearInterval(clipWatcher);
 shadowTimer=clipWatcher=null;
}
function checkClip(){
 if(!player||!clip||restricted()||player.seeking||clip.waiting||player.currentTime<clip.end-.035)return;
 const current=clip;
 if(current.loop && --current.remaining>0){
  const gap=document.querySelector('#shadow-gap')?.value||'0';
  const pause=gap==='auto'?(current.end-current.start)/player.playbackRate:Number(gap);
  if(pause){
   player.pause();current.waiting=true;
   document.querySelector('#clip-state').textContent='Đến lượt bạn nhắc lại · '+pause.toFixed(1)+' giây';
   shadowTimer=setTimeout(()=>{
    if(current!==clip||!player||restricted())return;
    current.waiting=false;player.currentTime=current.start;
    showLoopStatus();startPlayback();
   },pause*1000);
  }else{
   player.currentTime=current.start;showLoopStatus();if(player.paused)startPlayback();
  }
 }else{player.pause();stopClip()}
}
function showLoopStatus(){
 if(!clip)return;
 document.querySelector('#clip-state').textContent=time(clip.start)+' – '+time(clip.end)+(clip.loop?' · Lượt '+(clip.total===Infinity?'∞':(clip.total-clip.remaining+1)+'/'+clip.total):'');
}
function installFragments(){
 const ranges=listeningPauses[lesson.id];
 if(!ranges?.length)return;
 const box=document.createElement('details');box.className='fragments';
 box.innerHTML='<summary>Luyện nhắc lại · '+ranges.length+' đoạn</summary><p class="small muted">Tách tự động theo khoảng lặng. Dùng A–B nếu cần chỉnh mốc.</p><div class="actions"><label>Khoảng nghỉ <select id="shadow-gap"><option value="0">Không nghỉ</option><option value="2">2 giây</option><option value="4">4 giây</option><option value="auto">Bằng đoạn nghe</option></select></label></div><div class="segment-grid"></div><div class="actions fragment-actions"></div>';
 const grid=box.querySelector('.segment-grid');
 let index=0;
 function range(){
  const [a,b]=ranges[index];return {start:a/100,end:b/100,id:lesson.id};
 }
 function select(i,play){
  index=Math.max(0,Math.min(i,ranges.length-1));
  [...grid.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
  prev.disabled=index===0;next.disabled=index===ranges.length-1;
  if(play)playMark(range(),false);
 }
 const prev=actionButton('← Trước',()=>select(index-1,true)),next=actionButton('Sau →',()=>select(index+1,true));
 ranges.forEach(([a,b],i)=>{
  const node=actionButton(time(a/100),()=>select(i,true));node.title='Đoạn '+(i+1)+' · '+time(a/100)+' – '+time(b/100);grid.append(node);
 });
 box.lastChild.append(prev,actionButton('Lặp đoạn',()=>playMark(range(),true)),next,actionButton('☆ Lưu đoạn',()=>saveRange(range().start,range().end)));
 box.ontoggle=()=>{
  if(box.open){const i=ranges.findIndex(([,b])=>b/100>player.currentTime);select(i<0?ranges.length-1:i,false)}
 };
 select(0,false);document.querySelector('#clip-state').after(box);
}
const reviewLabels=['Chưa gắn nhãn','Từ khó','Ngữ pháp','Chưa hiểu','Nghe hụt','Quan trọng'];
function validLabel(value){return Number.isInteger(value)&&reviewLabels[value]?value:0}
const reviewFilters={};
function reviewControls(bucket,itemFor){
 const cards=[...document.querySelectorAll('#review-items article')];
 if(!cards.length)return;
 const filters=reviewFilters[bucket]??={status:'all',tag:'all'};
 const bar=document.createElement('div');bar.className='actions filter-review';
 const options=reviewLabels.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('');
 bar.innerHTML='<select aria-label="Trạng thái ôn"><option value="all">Mọi trạng thái</option><option value="todo">Cần ôn</option><option value="done">Đã nắm</option></select><select aria-label="Lọc nhãn"><option value="all">Mọi nhãn</option>'+options+'</select><span class="small muted"></span>';
 const [status,tag]=bar.querySelectorAll('select');
 const count=bar.lastChild;
 status.value=filters.status;tag.value=filters.tag;
 const current=card=>itemFor(card.querySelector('[data-toggle]').dataset.toggle);
 function filter(){
  filters.status=status.value;filters.tag=tag.value;
  for(const card of cards){
   const item=current(card);
   card.hidden=(status.value!=='all'&&item.done!==(status.value==='done'))||(tag.value!=='all'&&validLabel(item.tag)!==Number(tag.value));
   if(card.hidden)card.querySelector('audio')?.pause();
  }
  count.textContent=cards.filter(c=>!c.hidden).length+' / '+cards.length+' mục';
 }
 status.onchange=tag.onchange=filter;
 for(const card of cards){
  const item=current(card);
  const choose=document.createElement('select');choose.innerHTML=options;choose.value=validLabel(item.tag);
  choose.setAttribute('aria-label','Gắn nhãn');choose.className='item-label';
  choose.onchange=()=>{item.tag=+choose.value;save();filter()};
  card.lastElementChild.prepend(choose);
  if(bucket==='marks'&&!item.cue)editAudioRange(card,item);
 }
 if(bucket==='words')bar.append(actionButton('Ôn bằng thẻ',()=>wordCards(cards.filter(c=>!c.hidden).map(current))));
 document.querySelector('#review-items').before(bar);filter();
}
function wordCards(items){
 if(!items.length)return notify('Không có từ nào trong bộ lọc này.');
 const d=document.createElement('dialog');d.className='word-drill';main.append(d);
 let i=0,known=0;
 function draw(){
  d.innerHTML='<div class="side-title"><strong>Ôn từ · '+Math.min(i+1,items.length)+'/'+items.length+'</strong><button class="button">Đóng</button></div>';
  d.querySelector('button').onclick=()=>d.close();
  const word=items[i];
  if(!word){d.insertAdjacentHTML('beforeend','<p>Đã nhớ '+known+' từ · Cần ôn '+(items.length-known)+' từ</p>');return}
  const h=document.createElement('h2');h.lang='ja';h.textContent=word.root;
  const meaning=document.createElement('div');meaning.hidden=true;
  meaning.innerHTML='<p>'+safe([word.reading,word.meaning].filter(Boolean).join(' · ')||'Chưa có nghĩa')+'</p><p lang="ja">'+safe(word.contexts[0].line)+'</p>';
  const show=actionButton('Lật thẻ',()=>{show.hidden=true;meaning.hidden=false});
  const answer=done=>{word.done=done;if(done)known++;save();i++;draw()};
  meaning.append(actionButton('Ôn lại',()=>answer(false)),actionButton('Đã nhớ',()=>answer(true)));
  d.append(h,show,meaning);
 }
 d.onclose=()=>{if(d.isConnected){d.remove();render()}};draw();d.showModal();
}
function editAudioRange(card,item){
 const a=card.querySelector('audio');
 const editor=document.createElement('details');editor.className='trim-audio';
 editor.innerHTML='<summary>Chỉnh đoạn nghe</summary><div class="actions"></div><div class="actions"></div>';
 const format=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
 for(const [i,side] of ['start','end'].entries()){
  const group=editor.querySelectorAll('.actions')[i],label=document.createElement('span');
  const update=()=>{card.querySelector('strong').textContent=lessonById.get(item.id).name+' · '+format(item.start)+' – '+format(item.end);label.textContent=(i?'B · ':'A · ')+format(item[side])};
  function move(delta){
   const duration=a.duration;
   if(!Number.isFinite(duration)){a.preload='metadata';a.load();notify('Đang tải thời lượng, bấm lại sau khi tải.');return}
   a.pause();
   const previous=item[side];
   item[side]=i?Math.min(duration,Math.max(item.start+.4,item.end+delta)):Math.max(0,Math.min(item.end-.4,item.start+delta));
   a.currentTime=item.start;update();save();
   notify('Đã chỉnh mốc '+(i?'B':'A')+'.',()=>{item[side]=previous;update();save()});
  }
  group.append(label,actionButton('−0,5 s',()=>move(-.5)),actionButton('+0,5 s',()=>move(.5)));update();
 }
 editor.ontoggle=()=>{if(editor.open&&a.readyState===0)a.preload='metadata'};
 card.lastElementChild.before(editor);
}
