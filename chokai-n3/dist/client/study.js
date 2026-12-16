// Each excerpt has a stable key so repeated clicks on two devices converge.
const explanations = [
['制限はありません','Không giới hạn địa vị, nghề nghiệp, tuổi hay giới tính. Ai cũng có thể cùng thưởng trà, nhưng có quy định về chủ đề trò chuyện.'],
['近くでないほうがいい','Đề hỏi điều KHÔNG được khuyên làm. Mua ngay gần nhà chủ có thể khiến họ nghĩ bạn chuẩn bị qua loa.'],
['湿気','Phơi kimono để loại hơi ẩm, ngừa sâu và nấm mốc. Phòng thoáng là phương tiện, đối tượng cần làm khô là áo.'],
['1500年代','Gia huy đã xuất hiện trên cờ cuối thế kỷ XVI, trước khi thời Edo bắt đầu năm 1603.'],
['１万5000円以上','Đơn từ 15.000 yên được miễn cả phí vận chuyển và phí xử lý. 以上 bao gồm đúng mức này.'],
['10％','Chuyển nhà hoặc nhập viện phải nộp giấy tờ trước khai giảng. Trừ 10% phí nên nhận lại 90%.'],
['送料は当社','Nếu hàng hỏng hoặc giao nhầm, công ty chịu phí trả trong vòng 10 ngày. Nếu khách đổi ý thì khách trả phí.'],
['自動車・オートバイ','Đề hỏi điều không bắt buộc. Trường cấm đi ô tô và xe máy, vẫn có thể đến bằng xe buýt hoặc tàu.'],
['チラシも','Đề hỏi cách làm trái hướng dẫn. Tờ rơi có thể buộc cùng báo, không bắt buộc tách riêng.'],
['肩幅','Hướng dẫn yêu cầu hai chân rộng bằng vai. Phương án đứng khép hai chân trái với bước đầu.'],
['送料はお客様','Có thể gửi pin cho công ty tái chế nếu khách chịu tiền vận chuyển. Địa phương cũng có kênh thu hồi.'],
['昨年同様','Cụm “như năm ngoái” và lời mời mua tiếp năm nay gợi ý khách đã mua trước đây. Hàng gửi ngày hôm sau.'],
['ご冥福を心より','Lời cầu nguyện cho người đã khuất cho thấy mục đích chính là chia buồn. Kỷ niệm về bánh chỉ là chi tiết.'],
['修理しながら','Ginzaya quyết định tạm sửa xe cũ để tiếp tục dùng, nên lần này từ chối mua xe mới.'],
['見つかりませんでした','Không tìm thấy sách nên người viết hứa gửi cuốn giống hệt. Điều chính cần xin lỗi là làm mất sách mượn.'],
['夕飯を一緒に','Người viết muốn biết dì có rảnh ăn tối cùng ở Kyoto. Hỏi địa điểm chỉ để chuẩn bị cho cuộc hẹn.'],
['親の許可','Người dưới 20 tuổi phải được cha mẹ cho phép. Đủ 18 tuổi vẫn chưa đủ nếu còn là học sinh cấp ba.'],
['免許がない方','Người đủ 18 tuổi nhưng chưa có bằng có thể liên hệ trao đổi. Ca làm cần ít nhất hai giờ và mỗi tuần nghỉ một ngày.']
];
function explanation(id,panel,graded){
 const tip=explanations[Number(id.replace(/^speed-/,''))-1];
 if(!graded||!tip)return;
 const box=document.createElement('div');
 box.className='reason';
 box.innerHTML='<strong>Vì sao?</strong><p>'+safe(tip[1])+'</p><button class="button">Xem căn cứ trong bài</button>';
 box.querySelector('button').onclick=()=>{
 const lines=document.querySelector('.reading-lines');
 if(!lines)return;
 if(lines.hidden)document.querySelector('.scan-switch')?.click();
 const row=[...lines.children].find(el=>el.textContent.replace(/（※.）/g,'').includes(tip[0]));
 if(row)focusExcerpt(row);else notify('Mở bản chữ để xem căn cứ.');
 };
 panel.querySelector('fieldset').after(box);
}
function focusExcerpt(el){
 el.scrollIntoView({block:'center'});
 el.animate([{background:'#ffdc86'},{background:'#ffdc86'},{background:'transparent'}],3000);
}
function excerptBody(item){
 const path=item.id.startsWith('reading/')?item.id:'lesson/'+item.id;
 return '<strong>'+safe(studyDestination(path)?.title||path)+' · Dòng '+(item.row+1)+'</strong><p lang="ja" class="jp">'+safe(item.line)+'</p><a class="text-link" href="#'+safe(path)+'?row='+item.row+'">Mở đúng dòng</a>';
}
function paintLines(root,id){
 for(const token of root.querySelectorAll('.term,.reading-token')){
  const kana=token.matches('.term')?lesson?.words[token.dataset.word]?.[1]:kanaHints[token.textContent];
  if(kana && kana!==token.textContent)token.dataset.kana=kana;
 }
 for(const el of root.querySelectorAll('[data-reading-line],[data-line]')){
  const row=Number(el.dataset.readingLine??el.dataset.line);
  if(el.closest('.sentence'))continue;
  const key=id.replace('/','-')+'-'+row;
  if(el.querySelector('.pin-line'))continue;
  const pin=document.createElement('button');
  pin.type='button';pin.className='pin-line';pin.dataset.pin=key;
  const update=()=>{
   const active=state.excerpts.some(x=>x.key===key);
   for(const b of document.querySelectorAll('[data-pin="'+key+'"]')){
    b.textContent=active?'★':'☆';
    b.setAttribute('aria-pressed',String(active));
    b.title=active?'Bỏ lưu dòng':'Lưu dòng để ôn';
    b.setAttribute('aria-label',b.title+' '+(row+1));
    b.parentElement.classList.toggle('pinned',active);
   }
  };
  const line=el.textContent.trim();
  pin.onclick=()=>{
   const old=state.excerpts.find(x=>x.key===key);
   const item=old||{id,key,row,line,done:false};
   function set(add){
    state.excerpts=state.excerpts.filter(x=>x.key!==key);
    if(add)state.excerpts.unshift(item);
    save();update();
   }
   set(!old);notify(old?'Đã bỏ lưu dòng.':'Đã lưu vào Ôn lại → Dòng đã lưu.',()=>set(!!old));
  };
  el.append(pin);update();
 }
}
function lineTools(root,id){
 const bar=document.createElement('div');
 bar.className='actions line-tools';
 bar.innerHTML='<button class="button kana-toggle" title="Cách đọc tự động có thể sai">Furigana</button><span class="small muted">'+(cueTranslations[id]?'Lưu câu bằng nút Lưu':'☆ Lưu dòng')+'</span>';
 const toggle=bar.firstChild;
 const refresh=()=>{
  const on=localStorage.getItem('show-kana')==='1';
  root.classList.toggle('kana-on',on);toggle.setAttribute('aria-pressed',String(on));
 };
 toggle.onclick=()=>{localStorage.setItem('show-kana',root.classList.contains('kana-on')?'0':'1');refresh()};
 refresh();
 root.prepend(bar);
 paintLines(root,id);
 const target=new URLSearchParams(location.hash.split('?')[1]).get('row');
 if(target!==null && /^\d+$/.test(target)){
  const el=root.querySelector('[data-reading-line="'+target+'"],[data-line="'+target+'"]');
  if(el)requestAnimationFrame(()=>focusExcerpt(el));
 }
 if(id.startsWith('reading/')){
  const passage=passageNotes[Number(id.replace(/^reading\/speed-/,''))-1];
  if(passage){
   const b=document.createElement('button'),p=document.createElement('p');
   b.className='button';b.textContent='Dịch ý đoạn văn';
   p.lang='vi';p.className='reason';p.hidden=true;p.textContent=passage;
   b.onclick=()=>{p.hidden=!p.hidden;b.textContent=p.hidden?'Dịch ý đoạn văn':'Ẩn bản dịch'};
   bar.append(b);bar.after(p);
  }
  return;
 }
 const hide=document.createElement('button');hide.className='button';hide.textContent='Che lời thoại';
 hide.onclick=()=>{hide.textContent=root.classList.toggle('cover-lines')?'Hiện lời thoại':'Che lời thoại'};
 bar.append(hide);translateCues(root,id);
}
const cueTranslations={
 speed:['Một người đàn ông và một phụ nữ đang nói chuyện.','Sau đây người phụ nữ sẽ làm gì?','Ơ, đây chẳng phải nhà hàng dạo gần đây hay lên tạp chí sao?','Ừ, có lẽ vậy.','Trông giống thế này đấy.','Gần ga phết nhỉ.','Này, mình vào thử nhé?','Đúng lúc cũng bắt đầu đói rồi.','Giờ này chưa đông lắm đâu.','Nhưng có vẻ đắt đấy.','Vừa nãy mình lỡ mua bao nhiêu thứ rồi.','Để lần sau nhé.','Ơ, hiếm khi có dịp mà…','Thế thì để mình mời.','Thật à?','Nếu vậy thì được.','Sau đây người phụ nữ sẽ làm gì?'],
 shin:['Trong lớp tiếng Nhật, cô giáo đang nói về việc chuẩn bị thuyết trình.','Nam sinh phải làm gì trước tiên?','Như cô đã nói tuần trước, giờ học ngày kia các em sẽ thuyết trình nên hãy chuẩn bị trước nhé.','Em dùng máy tính khi thuyết trình được không ạ?','Em muốn cho mọi người xem ảnh.','Được, nhưng em Lee vẫn chưa xong bản thảo phải không?','Chỉ có ảnh thì chưa thành bài thuyết trình đâu.','Làm ngay rồi đưa cô xem nhé.','Vâng ạ.','Em chỉ cần viết lại phần tổng kết thôi phải không ạ?','Ừ, chỗ đó hơi khó hiểu nên cần sửa thêm một chút.','Các việc khác đợi xong bản thảo rồi chuẩn bị cũng được.','Ngày mai sẽ tập thuyết trình theo nhóm, nên các em nhớ kiểm tra trước cách đọc chữ Hán nhé.','Nam sinh phải làm gì trước tiên?'],
 sou:['Bạn chưa rõ cách viết báo cáo.','Bạn sẽ nói thế nào?','Xin lỗi, tôi có thể nhờ anh/chị viết báo cáo giúp được không?','Xin lỗi, anh/chị có thể chỉ cho tôi nên viết báo cáo như thế nào không?','Xin lỗi, xin hãy nói cho tôi cách nộp báo cáo.']
};
function translateCues(root,id){
 const translations=cueTranslations[id];
 if(!translations)return;
 root.querySelectorAll('.sentence').forEach((el,i)=>{
  const b=document.createElement('button'),p=document.createElement('p');
  b.className='button';b.textContent='Dịch';p.hidden=true;p.lang='vi';p.textContent=translations[i];
  b.onclick=()=>{p.hidden=!p.hidden;b.textContent=p.hidden?'Dịch':'Ẩn dịch'};
  el.querySelector('.sentence-actions').append(b);el.append(p);
 });
}
function setupRange(){
 const area=document.createElement('div');
 area.className='actions range-tools';area.innerHTML='<button class="button" id="range-a">Đặt A</button><button class="button" id="range-b" disabled>Đặt B</button><select aria-label="Số lượt nghe" id="rounds"><option value="3">3 lần</option><option value="5">5 lần</option><option value="0">Liên tục</option><option value="1">1 lần</option></select><button class="button" id="range-save" disabled>Lưu A–B</button><button class="button" id="range-reset" hidden>Đặt lại</button>';
 document.querySelector('#clip-state').before(area);
 const [a,b,store,reset]=area.querySelectorAll('button');
 let start,end;
 area.clearRange=()=>{start=end=null;a.textContent='Đặt A';b.textContent='Đặt B';b.disabled=store.disabled=true;reset.hidden=true};
 reset.onclick=()=>{stopClip();area.clearRange()};
 a.onclick=()=>{
  if(!player.readyState||restricted())return notify('Chờ audio sẵn sàng ở chế độ luyện tập.');
  stopClip();area.clearRange();start=player.currentTime;
  a.textContent='A · '+time(start);b.disabled=reset.hidden=false;
 };
 b.onclick=()=>{
  if(restricted()||start==null)return;
  if(player.currentTime-start<0.5)return notify('Chọn B sau A ít nhất nửa giây.');
  end=player.currentTime;b.textContent='B · '+time(end);store.disabled=false;
  playMark({id:lesson.id,start,end},true);
 };
 store.onclick=()=>{
  if(restricted()||end==null)return;
  if(state.marks.some(m=>m.id===lesson.id&&m.start===start&&m.end===end))return notify('Đã lưu đoạn này.');
  const mark={key:crypto.randomUUID(),id:lesson.id,at:start,start,end,done:false};
  state.marks.unshift(mark);save();renderMarks();
  notify('Đã lưu đoạn A–B.',()=>{state.marks=state.marks.filter(m=>m.key!==mark.key);save();if(lesson)renderMarks();else render()});
 };
}
function rounds(){return Number(document.querySelector('#rounds')?.value??0)||Infinity}
function speakTerm(button,word){
 if(!window.speechSynthesis){button.hidden=true;return}
 button.onclick=()=>{
  const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ja')&&v.localService);
  if(!voice)return notify('Máy chưa có giọng đọc tiếng Nhật ngoại tuyến.');
  const u=new SpeechSynthesisUtterance(word);u.lang='ja-JP';u.voice=voice;u.rate=.85;
  speechSynthesis.cancel();speechSynthesis.speak(u);
 };
}
const passageNotes=[
'Người tham gia trà đạo được tận hưởng những phút giây thong thả. Khách cùng uống trà có thể thuộc mọi tầng lớp, nghề nghiệp, độ tuổi và giới tính. Mọi người tránh nói về chính trị, kinh tế hay vấn đề xã hội, thay vào đó trò chuyện về trà đạo, hoa hoặc nghệ thuật. Ngay cả người bận rộn cũng có thể tĩnh tâm trong bầu không khí yên tĩnh.',
'Đến thăm nhà người khác, nên chọn món ăn hoặc đồ uống dùng hết được. Hãy cân nhắc số người, trẻ nhỏ, người cao tuổi và những món họ kiêng. Nếu mua bánh, nên dư hai ba chiếc. Tránh mua gần nhà người được thăm vì dễ khiến họ nghĩ bạn mua vội hoặc chọn đại.',
'Người Nhật có tục hong kimono để loại ẩm, ngừa sâu và mốc sau mùa mưa, thường từ cuối tháng 7 đến đầu tháng 8. Sau hai ba ngày nắng khô, người ta hong áo trong phòng thoáng từ khoảng 10 giờ đến 15 giờ và kiểm tra vết bẩn. Cách này cũng có ích với quần áo hiện đại.',
'Gia huy là dấu hiệu riêng của mỗi gia đình. Cuối những năm 1500, người ta vẽ gia huy trên cờ để nhận biết nhau trong chiến trận. Sang thời Edo, các gia đình võ sĩ dùng nó trên trang phục. Dần dần các tầng lớp khác cũng mặc kimono có gia huy trong những dịp như lễ cưới và tang lễ.',
'Xin đặt hàng qua bưu thiếp hoặc điện thoại và thanh toán khi nhận hàng. Số tiền gồm giá sản phẩm, cước vận chuyển tùy vùng và phí xử lý 525 yên. Nếu tổng giá trị hàng từ 15.000 yên trở lên, cả hai khoản phí đều được miễn.',
'Sau khi hoàn tất đăng ký, khoản tiền đã đóng, kể cả tiền giáo trình, sẽ không được hoàn lại. Nếu hủy vì chuyển nhà, nhập viện hoặc lý do tương tự và nộp giấy chứng minh trước khi khóa học bắt đầu thì được hoàn tiền sau khi trừ 10% phí. Không hoàn tiền sau khai giảng.',
'Hãy trả hàng hỏng hoặc giao nhầm trong vòng 10 ngày kể từ khi nhận. Công ty chịu cước vận chuyển. Nếu khách muốn trả hàng vì lý do cá nhân, thời hạn vẫn là 10 ngày. Khách được hoàn tiền hàng nhưng phải chịu cước. Quá hạn sẽ không được trả.',
'Để bảo vệ môi trường, người ra khỏi lớp cuối cùng hãy tắt đèn và điều hòa. Ở nhà vệ sinh và khu nghỉ, bật đèn khi dùng và tắt sau khi dùng. Đặt điều hòa 22°C vào mùa đông, 28°C vào mùa hè. Không đi học bằng ô tô hay xe máy.',
'Buộc báo và tạp chí bằng dây giấy, có thể để chung tờ rơi. Hộp giấy đựng sữa phải rửa, phơi khô, ép phẳng rồi buộc bằng dây giấy. Cho quần áo cũ sạch vào túi nhìn thấy bên trong, không cần tháo cúc hoặc khóa kéo. Rèm và ga giường bỏ vào rác đốt được.',
'Đứng thẳng trên tờ giấy trắng, hai chân rộng bằng vai. Đánh dấu điểm nhô xa nhất ở mũi chân và gót rồi đo khoảng cách giữa hai dấu. Để đo vòng bàn chân, quấn dây qua phần xương nhô ở gốc ngón cái và ngón út rồi đo chiều dài đoạn dây.',
'Pin của thiết bị này có thể tái chế. Hãy xử lý pin cũ theo hướng dẫn thu gom của địa phương. Nếu chưa biết cách, có thể gửi cho bộ phận thu hồi pin của công ty để tái chế. Khách hàng chịu phí gửi.',
'Mùa hoa anh đào sắp hết cũng là lúc bắt đầu đánh bắt tôm sakura, mỗi năm chỉ có hai mùa xuân và thu. Chúng tôi chọn ngày đẹp trời ra biển và dự kiến sẽ giao nhiều tôm ngon như năm ngoái. Chỉ trong đợt này mới đặt được tôm tươi, gửi đông lạnh vào ngày sau khi đặt. Nhận điện thoại từ 9 đến 17 giờ.',
'Hôm qua, nghe anh/chị Tanaka báo tin mẹ bạn đột ngột qua đời, mình vô cùng sửng sốt. Nghĩ đến nỗi đau của gia đình, mình không biết nói gì. Mình nhớ hồi cấp ba cả nhóm hay đến nhà bạn và được mẹ bạn làm bánh. Mong bạn vững lòng, giữ sức khỏe. Thành tâm cầu mong bác yên nghỉ.',
'Cảm ơn quý công ty đã gửi tài liệu giới thiệu và bảng giá xe mới. Sau khi cân nhắc cùng trưởng phòng Ishii, chúng tôi quyết định trước mắt sẽ sửa và tiếp tục dùng xe hiện tại thay vì mua xe mới. Mong quý công ty thông cảm và tiếp tục hợp tác.',
'Đọc thư cô em mới nhận ra mình chưa trả sách. Em thành thật xin lỗi. Em đã cất sách trên giá để giữ sạch nhưng giờ tìm không thấy. Em đã kiểm tra và sách vẫn còn được xuất bản nên nhất định em sẽ gửi cô một cuốn giống hệt. Mong cô đợi thêm ít lâu.',
'Ngày kia cháu đi công tác Kyoto. Lâu rồi chưa gặp, dì có rảnh ăn tối với cháu không? Cuộc họp dự kiến kết thúc lúc 6 giờ. Cháu đọc thấy giờ người ta thích thưởng thức món Nhật trong phòng trải chiếu nhìn ra vườn đẹp. Dì có biết chỗ nào không? Khoảng 7 giờ cháu đến được nơi dì chọn. Mong dì sớm trả lời.',
'Ứng viên phải là nữ chưa kết hôn, từ 18 tuổi và có thể tham gia các sự kiện du lịch. Người dưới 20 tuổi cần cha mẹ cho phép. Học sinh cấp ba và người đang giữ danh hiệu khác không được dự thi. Gửi đơn kèm ảnh toàn thân chụp trong ba tháng gần đây. Hạn nộp ngày 10/4, thi ngày 10/5 tại hội trường ABC.',
'Tuyển người giao báo sáng, lương 1.200 yên mỗi giờ. Nghỉ một ngày mỗi tuần, có thể thỏa thuận ngày nghỉ. Làm ít nhất hai giờ trong khoảng 2 giờ 30 đến 5 giờ 30 sáng. Yêu cầu từ 18 tuổi, có bằng xe máy. Người chưa có bằng có thể trao đổi thêm. Hãy gọi điện trước nếu quan tâm.'
];
