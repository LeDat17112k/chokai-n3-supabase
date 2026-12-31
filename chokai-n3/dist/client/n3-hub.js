'use strict';
const N3Hub=(()=>{
  const routes=['exams','errors','insights','simulate','quality','offline','daily','import','tools'];
  let cleanup=()=>{};
  function stop(){cleanup();cleanup=()=>{}}
  const btn=(text,attrs='')=>'<button type="button" class="'+(attrs.match(/class="([^"]+)"/)?.[1]||'button')+'" '+attrs.replace(/class="[^"]+"/,'')+'>'+safe(text)+'</button>';
  const link=(text,href,cls='button')=>'<a class="'+cls+'" href="'+safe(href)+'">'+safe(text)+'</a>';
  const external=(text,href)=>'<a class="button" target="_blank" rel="noopener noreferrer" href="'+safe(href)+'">'+safe(text)+' ↗</a>';
  const head=(title,subtitle='')=>'<header class="page-head hub-head"><h1>'+safe(title)+'</h1>'+(subtitle?'<p class="muted">'+safe(subtitle)+'</p>':'')+'</header>';
  const sourceLinks=period=>'<p class="small muted">'+(period.answerOnly?'Kỳ này chưa có audio trong danh mục.':'Nguồn riêng được giữ trong kho HTML gốc của bạn; không công bố liên kết tài liệu lên GitHub.')+'</p>';
  function allQuestions(){
    const result=[];
    const add=item=>result.push(item);
    for(const l of lessons){
      const s=state.sessions[l.id],submitted=s?.submitted;
      add({id:'lesson:'+l.id,book:l.book,type:'Nghe · '+l.category,title:l.name,href:'#lesson/'+l.id,
        correct:submitted?s.selected===l.answer:null,firstCorrect:submitted&&Number.isInteger(s.focus?.first?.[0])?s.focus.first[0]===l.answer:null,changes:s?.focus?.changes?.[0]});
    }
    for(const g of Object.values(readingAnswerKey)){
      const book=readingBookById.get(g.id.split('-')[0]),r=state.readings[g.id];
      for(let i=0;i<g.answers.length;i++)add({id:'reading:'+g.id+':'+i,book:book.name,
        type:'Đọc · '+readingSection(book,g.page),title:g.title+' · '+g.labels[i],href:exerciseLink(g)+'&focusq='+i,
        correct:r?.submitted?r.answers[i]===g.answers[i]:null,
        firstCorrect:r?.submitted&&Number.isInteger(r.focus?.first?.[i])?r.focus.first[i]===g.answers[i]:null,changes:r?.focus?.changes?.[i]});
    }
    for(const chapter of Object.values(shinPracticeChapters)){
      for(const exercise of chapter.exercises){
        const s=state.shinSounds[exercise.id];
        exercise.items.forEach((item,i)=>{
          if(item.selfReview)return;
          add({id:'guided:'+exercise.id+':'+i,book:chapter.bookName||'Shin Kanzen Master',type:'Nghe · '+(chapter.section||chapter.subtitle||'Luyện tập'),
            title:exercise.title+' · Câu '+(i+1),href:'#'+chapter.id+'/'+exercise.id+'?focusq='+i,
            correct:s?.submitted?correctSoundAnswer(item,s.answers[i]):null,
            firstCorrect:s?.submitted&&Number.isInteger(s.focus?.first?.[i])?s.focus.first[i]===item.answer:null,changes:s?.focus?.changes?.[i]});
        });
      }
    }
    for(const [id,exam] of Object.entries(speedMockData)){
      const s=state.mocks[id];
      speedMockQuestions.forEach((q,i)=>add({id:'mock:'+id+':'+i,book:id.startsWith('shin')?'Shin Kanzen Master':'Speed Master',
        type:'Nghe · '+speedMockParts[q.part].name,title:(exam.title||'Đề '+exam.number)+' · Câu '+(i+1),href:'#mock/'+id+'?focusq='+i,
        correct:s?.submitted?s.answers[i]===exam.key[i]:null}));
    }
    for(const [key,s] of Object.entries(state.examQuestions)){
      const parsed=N3Engine.parseKey(key);if(!parsed)continue;
      const q=N3Engine.slots[parsed.index];
      add({id:'past:'+key,book:'Đề JLPT '+parsed.period,type:'Nghe · '+q.name,title:'問題'+q.part+' · Câu '+q.number,
        href:'#exams/'+parsed.period+'?q='+parsed.index,correct:s.submitted?s.selected===s.key:s.status==='review'?false:null,selfRated:!s.submitted&&s.status==='review'});
    }
    return result;
  }
  function destination(page,id){
    if(page==='exams'&&N3Engine.knownPeriod(id))return {path:page+'/'+id,title:'Kho nghe JLPT · '+pastExamCatalog.find(p=>p.id===id).label};
    if(page==='simulate'&&/^sim-\d{10,14}-[\w-]+$/.test(id||''))return {path:page+'/'+id,title:'Mô phỏng JLPT N3'};
    return null;
  }
  function toolsPage(){
    return head('Tiện ích học tập','Chọn một cách học, không cần nhập liệu hằng ngày.')+
      '<div class="hub-grid">'+[
        ['Học hôm nay','Tự chọn bài và chuyển sang mục tiếp theo','#daily'],
        ['Kho đề nghe','2010–2026 · nguồn đề và tài liệu riêng','#exams'],
        ['Nhập kho đề','Nhiều tệp cùng lúc, lưu trên máy','#import'],
        ['Ôn câu sai','Danh sách tự tạo, hẹn ôn lại','#errors'],
        ['Phân tích tiến độ','Điểm mạnh và dạng bài cần tập trung','#insights'],
        ['Mô phỏng JLPT','Đề nghe + đọc, có đồng hồ','#simulate'],
        ['Kiểm tra tài liệu','OCR · furigana · bản dịch','#quality'],
        ['Học offline','Tải từng gói giáo trình trên thiết bị','#offline'],
        ['Từ và đoạn đã lưu','Ôn lại các ghi chú cá nhân','#review']
      ].map(([t,d,h])=>'<a class="panel hub-tile" href="'+h+'"><h2>'+t+'</h2><p>'+d+'</p><span aria-hidden="true">→</span></a>').join('')+'</div>';
  }
  function homeLinks(){
    const due=allQuestions().filter(q=>N3Engine.reviewDue(q,state.reviewSchedule)).length;
    return '<section class="hub-home"><div class="section-head"><h2>Học thông minh</h2>'+link('Tất cả tiện ích','#tools','text-link')+'</div><div class="hub-grid compact">'+[
      ['Kho đề 2010–2026','896 ô theo dõi','#exams'],['Ôn câu sai',due+' câu đến lượt','#errors'],
      ['Mô phỏng','Nghe + đọc','#simulate'],['Thống kê','Dạng bài còn yếu','#insights']
    ].map(([t,d,h])=>'<a class="panel hub-tile" href="'+h+'"><strong>'+t+'</strong><p class="small muted">'+d+'</p><span aria-hidden="true">→</span></a>').join('')+'</div></section>';
  }

  function examIndex(){
    const totals=Object.values(state.examQuestions).reduce((r,s)=>({known:r.known+(s.status==='known'),review:r.review+(s.status==='review')}),{known:0,review:0});
    return head('Kho đề nghe JLPT N3','Danh mục 2010–2026 · 32 kỳ được ghi nhận có nguồn nghe, 1 kỳ chờ dữ liệu nghe.')+
      '<div class="actions">'+link('Nhập nhiều tệp / kiểm tra tài liệu trên máy','#import','button primary')+'</div>'+
      '<div class="hub-metrics"><div><strong>896</strong><small>Ô theo dõi</small></div><div><strong>'+totals.known+'</strong><small>Đã nhớ</small></div><div><strong>'+totals.review+'</strong><small>Cần ôn</small></div></div>'+
      '<p class="hub-note">Khung 28 ô/kỳ lấy từ kho danh mục đã lưu; chưa xác minh số câu và nội dung từng kỳ. Mốc tham khảo từ kho gốc không phải đoạn đã cắt; liên kết riêng không được công bố. Tài liệu nhập vào lưu riêng trên máy.</p>'+
      '<div class="toolbar hub-filter"><label>Năm <select id="exam-year"><option value="">Tất cả</option>'+[...new Set(pastExamCatalog.map(p=>p.id.slice(0,4)))].map(y=>'<option>'+y+'</option>').join('')+'</select></label><label>Tiến độ <select id="exam-status"><option value="">Tất cả</option><option value="new">Chưa học</option><option value="review">Cần ôn</option><option value="known">Đã nhớ</option></select></label></div><div class="exam-periods" id="exam-list"></div>';
  }
  function initExamIndex(){
    const years=main.querySelector('#exam-year'),status=main.querySelector('#exam-status'),list=main.querySelector('#exam-list');
    const draw=()=>{
      let rows=pastExamCatalog.filter(p=>!years.value||p.id.startsWith(years.value));
      rows=rows.filter(p=>{const n=N3Engine.periodCounts(state.examQuestions,p.id);return !status.value||(status.value==='review'?n.review:status.value==='known'?n.known:!p.answerOnly&&n.known+n.review<28)});
      list.innerHTML=rows.map(p=>{
        const n=N3Engine.periodCounts(state.examQuestions,p.id);
        return '<a class="panel exam-period" href="#exams/'+p.id+'"><div><h2>'+p.label+'</h2><p class="small muted">'+(p.answerOnly?'Chưa có audio xác minh':n.known+'/28 đã nhớ · '+n.review+' cần ôn')+'</p></div><div class="exam-period-right">'+(p.markers?'Mốc nguồn':p.answerOnly?'Đáp án':'Nguồn nghe')+' <span>→</span></div></a>';
      }).join('')||'<p class="muted">Không có kỳ nào phù hợp.</p>';
    };
    years.onchange=status.onchange=draw;draw();
  }
  function examPage(p){
    return '<a class="text-link" href="#exams">← Tất cả kỳ thi</a>'+head('JLPT N3 · '+p.label)+
      '<div class="exam-layout"><div id="past-player" class="panel exam-player"><div class="section-head"><h2>Nghe</h2><span id="past-audio-badge" class="tag">Chưa nhập audio</span></div>'+
      '<audio id="past-audio" controls preload="metadata" hidden></audio><div id="past-audio-controls" hidden>'+
      '<div class="actions"><button type="button" class="button" id="past-rewind">Lùi 3s</button><button type="button" class="button" id="past-play">Nghe câu</button><label>Tốc độ <select id="past-speed"><option>.75</option><option selected>1</option><option>1.15</option><option>1.25</option></select></label><label>Lặp <select id="past-repeat"><option value="1">1 lần</option><option value="2">2 lần</option><option value="3">3 lần</option><option value="0">Liên tục</option></select></label></div>'+
      '<div class="actions"><button type="button" class="button" id="past-a">Đặt A</button><button type="button" class="button" id="past-b" disabled>Đặt B</button><button type="button" class="button" id="past-range-save" disabled>Lưu mốc</button><button type="button" class="button" id="past-stop">Dừng</button></div></div><p class="muted small" id="past-audio-info">Nhập file audio cá nhân để nghe tại đây.</p><div class="actions" id="past-sources"></div></div>'+
      '<section class="panel exam-question" id="past-question"></section>'+
      '<section class="panel exam-index"><div class="section-head"><h2>Chọn câu</h2><small id="past-count"></small></div>'+
      '<div class="toolbar hub-filter"><select id="past-part" aria-label="Phần"><option value="">5 phần</option>'+N3Engine.parts.map((p,i)=>'<option value="'+(i+1)+'">問題'+(i+1)+' · '+p.name+'</option>').join('')+'</select><select id="past-filter" aria-label="Trạng thái"><option value="">Tất cả</option><option value="new">Chưa học</option><option value="review">Cần ôn</option><option value="known">Đã nhớ</option></select></div><div id="past-grid"></div></section></div>'+
      '<details class="panel exam-import"><summary>Nhập tài liệu riêng (không tải lên máy chủ)</summary><p class="muted small">Tệp JSON chứa lời thoại, bản dịch, lựa chọn, đáp án và mốc giây nếu có. Tải mẫu rồi đối chiếu với tài liệu của bạn. Audio lưu trên thiết bị này.</p>'+
      '<div class="import-grid"><label class="button file-button">Nhập JSON<input id="past-json" type="file" accept=".json,application/json"></label><label class="button file-button">Nhập audio<input id="past-mp3" type="file" accept="audio/*,.mp3,.m4a,.wav"></label>'+
      '<button type="button" class="button" id="past-template">Mẫu JSON</button><button type="button" class="button" id="past-remove-audio">Gỡ audio khỏi máy</button></div><p id="past-import-status" role="status" class="small muted"></p></details>';
  }
  async function initExamPage(p,query){
    const root=main.querySelector('.exam-layout'),find=s=>main.querySelector(s),audio=find('#past-audio'),audioInfo=find('#past-audio-info');
    let index=N3Engine.validIndex(Number(query.get('q')))?Number(query.get('q')):0,docs={},url=null,localFile=null,visible=[],rangeA=null,rangeB=null,loop=null,playingWatch=0,disposed=false;
    const status=find('#past-import-status'),grid=find('#past-grid'),question=find('#past-question'),part=find('#past-part'),filter=find('#past-filter');
    const qkey=()=>N3Engine.slotKey(p.id,index),record=()=>state.examQuestions[qkey()]||{},currentDoc=()=>docs[index]||{};
    function update(patch){state.examQuestions[qkey()]=N3Engine.updateExam(record(),patch);save()}
    function stopAudio(){loop=null;clearInterval(playingWatch);playingWatch=0;audio.pause()}
    cleanup=()=>{disposed=true;stopAudio();audio.removeAttribute('src');audio.load();if(url)URL.revokeObjectURL(url)};
    function setAudio(file){
      stopAudio();if(url)URL.revokeObjectURL(url);url=null;localFile=file||null;
      audio.hidden=!file;find('#past-audio-controls').hidden=!file;
      find('#past-audio-badge').textContent=file?'Audio trên máy':'Chưa nhập audio';
      if(file){url=URL.createObjectURL(file.blob);audio.src=url;audioInfo.textContent=file.name+' · '+Math.round(file.size/1048576*10)/10+' MB'}
      else {audio.removeAttribute('src');audioInfo.textContent='Nhập file audio cá nhân để nghe tại đây.'}
    }
    function resetRange(){
      const doc=currentDoc();rangeA=doc.start??null;rangeB=doc.end??null;
      find('#past-a').textContent=rangeA===null?'Đặt A':'A '+time(rangeA);
      find('#past-b').textContent=rangeB===null?'Đặt B':'B '+time(rangeB);
      find('#past-b').disabled=rangeA===null;find('#past-range-save').disabled=rangeA===null||rangeB===null;
    }
    function next(dir=1,wrap=false){
      const target=N3Engine.nextQuestion(visible,index,dir,wrap);if(target!==null&&target!==index)pick(target);
    }
    function pick(n){
      if(!N3Engine.validIndex(n))return;
      stopAudio();index=n;resetRange();
      const path='#exams/'+p.id+'?q='+index;history.replaceState(null,'',path);
      draw();
    }
    function draw(){
      if(disposed)return;
      const canShow=!p.answerOnly||Object.keys(docs).length>0||Boolean(localFile);
      visible=canShow?N3Engine.slots.filter(q=>(!part.value||q.part===+part.value)&&(!filter.value||(state.examQuestions[N3Engine.slotKey(p.id,q.index)]?.status||'new')===filter.value)).map(q=>q.index):[];
      if(visible.length&&!visible.includes(index)){index=visible[0];resetRange();history.replaceState(null,'','#exams/'+p.id+'?q='+index)}
      const c=N3Engine.periodCounts(state.examQuestions,p.id);
      find('#past-count').textContent=c.known+'/28 nhớ · '+c.review+' ôn';
      grid.innerHTML=N3Engine.parts.map((part,i)=>{
        const slots=N3Engine.slots.filter(q=>q.part===i+1&&visible.includes(q.index));
        if(!slots.length)return '';
        return '<section class="exam-part"><h3>問題'+(i+1)+' · '+part.name+'</h3><div class="exam-grid">'+slots.map(q=>{
          const s=state.examQuestions[N3Engine.slotKey(p.id,q.index)]||{};
          return '<button type="button" class="exam-cell '+(s.status||'new')+'" data-q="'+q.index+'" aria-pressed="'+(index===q.index)+'" aria-label="Câu '+q.number+(s.status==='known'?' · Đã nhớ':s.status==='review'?' · Cần ôn':'')+'">'+q.number+(s.status==='known'?' ✓':s.status==='review'?' ↻':'')+'</button>'
        }).join('')+'</div></section>'
      }).join('')||'<p class="muted">Không có câu phù hợp.</p>';
      find('#past-sources').innerHTML=sourceLinks(p,index);
      if(!visible.length){question.innerHTML='<h2>'+(!canShow?'Chưa có bản nghe xác minh':'Không có câu phù hợp')+'</h2><p class="muted">Nhập tài liệu của bạn hoặc đổi bộ lọc.</p>';return}
      const slot=N3Engine.slots[index],doc=currentDoc(),s=record(),n=doc.options?.length||slot.choices;
      const verified=Number.isInteger(doc.answer),graded=s.submitted&&s.key!==null;
      const marker=p.markers?.[index];let label=doc.start!=null?'Audio nhập · '+time(doc.start):Number.isFinite(marker)?'Mốc tham khảo từ kho gốc · '+time(marker):'Chưa có mốc từng câu';
      question.innerHTML='<div class="section-head"><div><p class="meta">問題'+slot.part+' · '+slot.name+'</p><h2>Câu '+slot.number+' <small class="muted">('+ (index+1)+'/28)</small></h2></div><span class="tag">'+safe(s.status==='known'?'Đã nhớ':s.status==='review'?'Cần ôn':'Chưa học')+'</span></div><p class="small muted">'+safe(label)+'</p>'+
        (doc.prompt?'<p class="jp" lang="ja">'+safe(doc.prompt)+'</p>':'<p class="muted">Nhập tài liệu hoặc tự đánh dấu sau khi ôn từ kho gốc. Nội dung câu chưa được nhập.</p>')+
        '<div class="option-list past-options">'+Array.from({length:n},(_,i)=>'<button type="button" class="option '+(graded&&s.key===i+1?'correct':graded&&s.selected===i+1?'wrong':s.selected===i+1?'selected':'')+'" data-choice="'+(i+1)+'" aria-pressed="'+(s.selected===i+1)+'" '+(graded?'disabled':'')+'><span>'+(i+1)+'</span><span>'+safe(doc.options?.[i]||'Phương án '+(i+1))+'</span></button>').join('')+'</div>'+
        (graded?'<div class="reason"><strong>'+(s.key===s.selected?'Đúng':'Chưa đúng')+' · Đáp án '+s.key+'</strong>'+(doc.explanation?'<p>'+safe(doc.explanation)+'</p>':'')+(verified&&doc.answer!==s.key?'<p>Đáp án nhập hiện tại khác lượt chấm cũ. Làm lại để đối chiếu.</p>':'')+'</div>'+btn('Làm lại','data-retry'):
        '<div class="actions">'+btn(verified?'Nộp và chữa bài':'Lưu lựa chọn','data-grade '+(s.selected==null?'disabled':'')+' class="button primary"')+'</div>'+(verified?'':'<p class="small muted">Chưa có đáp án nhập; không tính điểm.</p>'))+
        ((doc.transcript||doc.translation||doc.furigana)?'<details class="past-transcript"><summary>Lời thoại · bản dịch</summary>'+(doc.furigana?'<p class="jp" lang="ja">'+safe(doc.furigana)+'</p>':doc.transcript?'<p class="jp" lang="ja">'+safe(doc.transcript)+'</p>':'')+(doc.translation?'<p lang="vi">'+safe(doc.translation)+'</p>':'')+'</details>':'')+
        '<div class="exam-thumb"><div class="actions">'+btn('← Trước','data-nav="-1" '+(visible.indexOf(index)===0?'disabled':''))+btn('Sau →','data-nav="1" '+(visible.indexOf(index)===visible.length-1?'disabled':''))+'</div><div class="actions">'+btn('Cần ôn','data-status="review" class="button"')+btn('Đã nhớ ✓','data-status="known" class="button primary"')+'</div></div><div class="actions"><button type="button" class="button small" data-quality="audio">Báo lỗi mốc nghe</button><button type="button" class="button small" data-quality="translation">Báo lỗi lời thoại</button><button type="button" class="button small" data-quality="answer">Báo lỗi đáp án</button></div>';
    }
    question.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.choice!==undefined&&!record().submitted){update({selected:+b.dataset.choice});draw()}
      else if(b.hasAttribute('data-grade')&&record().selected!=null){const doc=currentDoc(),key=doc.answer;if(Number.isInteger(key))update({submitted:true,key,status:record().selected===key?'known':'review'});else update({status:'review'});draw()}
      else if(b.hasAttribute('data-retry')){update({selected:null,key:null,submitted:false});draw()}
      else if(b.dataset.nav)next(+b.dataset.nav);
      else if(b.dataset.status){
        const nextIndex=N3Engine.nextQuestion(visible,index,1,true);
        update({status:b.dataset.status});
        if(nextIndex!==null&&nextIndex!==index)pick(nextIndex);else draw();
      }else if(b.dataset.quality){state.qualityFlags['past:'+p.id+':'+index]={type:b.dataset.quality,active:true,updatedAt:Date.now()};save();notify('Đã thêm vào danh sách kiểm tra.')}
    };
    grid.onclick=e=>{const b=e.target.closest('[data-q]');if(b)pick(+b.dataset.q)};
    part.onchange=filter.onchange=()=>{stopAudio();draw()};
    let touchStart=null;
    question.addEventListener('touchstart',e=>{if(!e.target.closest('button,a,details,input,select'))touchStart=[e.changedTouches[0].clientX,e.changedTouches[0].clientY]},{passive:true});
    question.addEventListener('touchend',e=>{if(!touchStart)return;const dx=e.changedTouches[0].clientX-touchStart[0],dy=e.changedTouches[0].clientY-touchStart[1];touchStart=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8)next(dx<0?1:-1)},{passive:true});
    const report=text=>{audioInfo.textContent=text};
    function playRange(){
      if(!localFile)return;
      if(!audio.readyState)return report('Chờ tải thông tin audio rồi bấm lại.');
      stopAudio();
      if(rangeA!==null&&(!Number.isFinite(audio.duration)||rangeA<audio.duration)){
        audio.currentTime=rangeA;
        if(rangeB!==null&&rangeB>rangeA){let repeats=Number(find('#past-repeat').value);loop={a:rangeA,b:Math.min(rangeB,audio.duration||rangeB),remaining:repeats||Infinity,total:repeats||Infinity};}
      }else if(audio.ended)audio.currentTime=0;
      audio.play().then(()=>{if(loop&&!disposed)playingWatch=setInterval(checkRange,100)}).catch(()=>{loop=null;report('Không phát được. Hãy bấm nút phát của trình nghe hoặc kiểm tra tệp.')});
      report(loop?'Đang nghe A–B · '+time(loop.a)+' – '+time(loop.b):rangeA===null?'Chưa có mốc, phát từ vị trí hiện tại.':'Phát từ mốc '+time(rangeA));
    }
    function checkRange(){
      if(!loop||audio.seeking||audio.paused||audio.currentTime<loop.b-.04)return;
      if(--loop.remaining>0){audio.currentTime=loop.a;report('Lặp A–B · '+(loop.total===Infinity?'liên tục':(loop.total-loop.remaining+1)+'/'+loop.total))}
      else {stopAudio();report('Đã nghe hết lượt lặp.')}
    }
    audio.ontimeupdate=checkRange;audio.onended=()=>{if(loop&&--loop.remaining>0){audio.currentTime=loop.a;audio.play().catch(()=>stopAudio())}else stopAudio()};
    audio.onerror=()=>report('File audio không phát được trên trình duyệt này.');
    find('#past-play').onclick=playRange;
    find('#past-rewind').onclick=()=>{if(audio.readyState)audio.currentTime=Math.max(0,audio.currentTime-3)};
    find('#past-speed').onchange=e=>{audio.playbackRate=Number(e.target.value)};
    find('#past-stop').onclick=()=>{stopAudio();report('Đã dừng audio.')};
    find('#past-a').onclick=()=>{if(!audio.readyState)return;rangeA=audio.currentTime;rangeB=null;find('#past-a').textContent='A '+time(rangeA);find('#past-b').textContent='Đặt B';find('#past-b').disabled=false;find('#past-range-save').disabled=true;loop=null;};
    find('#past-b').onclick=()=>{if(rangeA===null||audio.currentTime<=rangeA+.2)return report('B phải sau A ít nhất 0,2 giây.');rangeB=audio.currentTime;find('#past-b').textContent='B '+time(rangeB);find('#past-range-save').disabled=false;playRange()};
    find('#past-range-save').onclick=async()=>{
      if(rangeA===null||rangeB===null)return;
      try{const data={questions:{...docs,[index]:{...currentDoc(),start:rangeA,end:rangeB}},updatedAt:Date.now()};await N3Local.put('questions',p.id,data);docs=data.questions;if(!disposed){report('Đã lưu mốc A–B trên máy.');draw()}}
      catch{report('Không lưu được mốc trên máy.')}
    };
    find('#past-json').onchange=async e=>{
      const file=e.target.files[0];e.target.value='';if(!file)return;
      status.textContent='Đang kiểm tra JSON…';
      try{if(file.size>2_000_000)throw Error('Tệp JSON tối đa 2 MB');const raw=JSON.parse(await file.text());if(raw.period&&raw.period!==p.id)throw Error('JSON không thuộc kỳ '+p.label);const result=await N3Local.importQuestions(raw,p.id);const saved=await N3Local.get('questions',p.id);if(disposed)return;docs=saved.questions;status.textContent='Đã nhập '+Object.keys(result.questions).length+' câu · Tổng '+result.total+'/28. '+result.warnings.join(' ');resetRange();draw()}
      catch(error){if(!disposed)status.textContent='Chưa nhập: '+(error.message||'Tệp không hợp lệ')}
    };
    find('#past-mp3').onchange=async e=>{
      const file=e.target.files[0];e.target.value='';if(!file)return;status.textContent='Đang lưu audio trên máy…';
      try{await N3Local.importAudio(file,p.id);const stored=await N3Local.get('audio',p.id);if(disposed)return;setAudio(stored);status.textContent='Đã lưu audio. Không gửi file lên máy chủ.';draw()}
      catch(error){if(!disposed)status.textContent='Không lưu được: '+(error.message||'Bộ nhớ đầy')}
    };
    find('#past-remove-audio').onclick=async()=>{try{await N3Local.remove('audio',p.id);if(!disposed){setAudio(null);status.textContent='Đã gỡ audio khỏi thiết bị.';draw()}}catch{status.textContent='Không gỡ được audio.'}};
    find('#past-template').onclick=()=>{
      const payload={period:p.id,questions:[{part:1,number:1,prompt:'',options:[],answer:null,transcript:'',translation:'',furigana:'',explanation:'',start:null,end:null}]};
      const object=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=object;a.download='JLPT-N3-'+p.id+'-template.json';a.click();setTimeout(()=>URL.revokeObjectURL(object),1000);
    };
    draw();
    try{const [stored,file]=await Promise.all([N3Local.get('questions',p.id),N3Local.get('audio',p.id)]);if(disposed)return;docs=stored?.questions||{};setAudio(file);resetRange();draw()}
    catch{if(!disposed)status.textContent='Trình duyệt không hỗ trợ lưu tài liệu riêng. Bạn vẫn có thể mở kho HTML gốc trên máy.'}
  }
  function errorsPage(){
    const items=allQuestions().filter(x=>N3Engine.reviewTracked(x,state.reviewSchedule)),due=items.filter(x=>N3Engine.reviewDue(x,state.reviewSchedule)).length;
    return head('Ôn câu sai',due+' câu đến lượt ôn · lịch ôn được lưu cùng tiến độ')+
      '<div class="toolbar hub-filter"><select id="error-filter" aria-label="Lịch ôn"><option value="due">Đến lượt hôm nay</option><option value="all">Tất cả mục từng sai</option><option value="later">Hẹn ngày sau</option></select>'+
      '<select id="error-book" aria-label="Giáo trình"><option value="">Tất cả sách</option>'+[...new Set(items.map(x=>x.book))].map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></div><div id="error-list"></div>';
  }
  function initErrors(){
    const filter=main.querySelector('#error-filter'),book=main.querySelector('#error-book'),list=main.querySelector('#error-list');
    let limit=30;
    function draw(){
      const items=allQuestions().filter(x=>N3Engine.reviewTracked(x,state.reviewSchedule)&&(!book.value||x.book===book.value)&&
        (filter.value==='all'||(filter.value==='due'?N3Engine.reviewDue(x,state.reviewSchedule):!N3Engine.reviewDue(x,state.reviewSchedule))));
      const rows=items.slice(0,limit);
      list.innerHTML=rows.map(x=>{
        const due=state.reviewSchedule[x.id]?.due,scheduled=due>Date.now();
        return '<article class="panel error-card"><div><p class="meta">'+safe(x.book)+' · '+safe(x.type)+'</p><h3>'+safe(x.title)+'</h3><small class="muted">'+(x.selfRated?'Tự đánh dấu cần ôn':scheduled?'Hẹn '+new Date(due).toLocaleDateString('vi-VN'):x.correct===true?'Từng sai · đã làm đúng · ôn lại':x.correct==null?'Từng sai · đang làm lại':'Đã trả lời sai hoặc bỏ trống')+'</small></div>'+
          '<div class="actions">'+link('Mở câu',x.href,'button primary')+btn(scheduled?'Ôn hôm nay':'Đã nắm · hẹn ôn', 'data-schedule="'+safe(x.id)+'" data-known="'+(!scheduled)+'"')+'</div></article>';
      }).join('')||'<div class="panel"><h3>'+ (filter.value==='due'?'Chưa có câu đến lượt ôn':'Không có câu phù hợp')+'</h3><p class="muted">Khi nộp bài, câu sai sẽ xuất hiện tự động. Bạn có thể mở đúng bài để làm lại.</p></div>';
      if(items.length>rows.length)list.insertAdjacentHTML('beforeend',btn('Xem thêm '+Math.min(30,items.length-rows.length)+' câu','id="error-more"'));
    }
    list.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.id==='error-more'){limit+=30;draw();return}
      if(b.dataset.schedule){const id=b.dataset.schedule;state.reviewSchedule[id]=N3Engine.reviewAction(state.reviewSchedule[id],b.dataset.known==='true');save();draw()}
    };
    filter.onchange=book.onchange=()=>{limit=30;draw()};draw();
  }
  function insightsPage(){
    const all=allQuestions(),graded=all.filter(q=>typeof q.correct==='boolean'&&!q.selfRated),n=graded.length,good=graded.filter(q=>q.correct).length,first=graded.filter(q=>typeof q.firstCorrect==='boolean');
    const group=fn=>N3Engine.summarize(all.filter(x=>!x.selfRated),fn).sort((a,b)=>a.accuracy===null?1:b.accuracy===null?-1:a.accuracy-b.accuracy);
    const row=r=>'<div class="insight-row"><div class="side-title"><strong>'+safe(r.name)+'</strong><span class="small">'+(r.graded?r.correct+'/'+r.graded+' · '+r.accuracy+'%':'Chưa làm')+'</span></div><div class="insight-track"><span style="width:'+(r.accuracy??0)+'%"></span></div><small class="muted">'+r.graded+'/'+r.total+' câu đã chấm'+(r.wrong?' · '+r.wrong+' sai':'')+'</small></div>';
    const weak=group(x=>x.type).filter(x=>x.graded>=3).slice(0,3);
    return head('Phân tích tiến độ','Chỉ tính lượt có đáp án và đã chấm; không quy đổi thành điểm JLPT 180.')+
      '<div class="hub-metrics"><div><strong>'+n+'</strong><small>Đã chấm</small></div><div><strong>'+(n?Math.round(good/n*100)+'%':'—')+'</strong><small>Tỷ lệ đúng</small></div><div><strong>'+ (n-good)+'</strong><small>Câu sai</small></div></div>'+
      '<div class="hub-grid"><section class="panel"><h2>Dạng ưu tiên</h2>'+(weak.length?weak.map(row).join(''):'<p class="muted">Mỗi dạng cần ít nhất 3 câu đã chấm để gợi ý.</p>')+link('Ôn câu sai','#errors','button primary')+'</section>'+
      '<section class="panel"><h2>Quyết đoán</h2><p class="muted small">Các câu có dữ liệu Focus Mode</p>'+(first.length?'<div class="hub-metrics small-metrics"><div><strong>'+Math.round(first.filter(x=>x.firstCorrect).length/first.length*100)+'%</strong><small>Lần đầu đúng</small></div><div><strong>'+Math.round(first.filter(x=>x.correct).length/first.length*100)+'%</strong><small>Cuối cùng đúng</small></div><div><strong>'+first.reduce((a,x)=>a+(x.changes||0),0)+'</strong><small>Lần đổi</small></div></div>':'<p class="muted">Bật Focus Mode và hoàn thành bài để đo.</p>')+'</section></div>'+
      '<section class="panel"><h2>Theo giáo trình</h2>'+group(x=>x.book).map(row).join('')+'</section><section class="panel"><h2>Theo dạng câu hỏi</h2>'+group(x=>x.type).map(row).join('')+'</section>';
  }
  function qualityPage(){
    const flags=Object.entries(state.qualityFlags).filter(([,r])=>r.active);
    return head('Kiểm tra tài liệu','Theo dõi chất lượng dữ liệu, không tự điền chữ hoặc bản dịch chưa xác minh.')+
      '<div class="hub-metrics"><div><strong>'+qualityAudit.pages+'</strong><small>Trang OCR kiểm kê</small></div><div><strong>'+qualityAudit.groups+'</strong><small>Bài đọc có đáp án</small></div><div><strong>'+qualityAudit.questions+'</strong><small>Câu đã có khóa chấm</small></div></div>'+
      '<section class="panel"><h2>Rà soát theo sách</h2>'+qualityAudit.books.map(r=>'<div class="quality-book"><div class="side-title"><h3>'+safe(r.name)+'</h3><span class="tag">'+r.guided+'/'+r.groups+' bài có hướng dẫn</span></div><p class="small">Đã đối chiếu lớp chữ: '+r.reviewed+' trang · OCR có dòng: '+r.ocr+'/'+r.pages+' trang · '+r.blank+' trang không có dòng OCR.</p><p class="muted small">Ghi chú giải đáp: '+r.notes+'/'+r.questions+' câu · '+r.refs+'/'+r.questions+' trích đáp án.'+(r.legacyNotes?' · '+r.legacyNotes+' giải thích riêng của đoạn ngắn':'')+'</p>'+
      (r.blankPages.length?'<details><summary>Trang cần kiểm tra lớp chữ</summary><div class="actions">'+r.blankPages.map(n=>link('Tr. '+n,'#reading/'+r.id+'-'+n)).join('')+'</div></details>':'')+'</div>').join('')+
      '<p class="hub-note">Kiểm kê tự động trên dữ liệu hiện có, không thay thế việc đối chiếu bằng mắt với PDF gốc. Furigana từ từ điển có thể sai cách đọc theo ngữ cảnh.</p>'+
      '<div class="actions">'+btn('Furigana toàn trang','id="global-kana" aria-pressed="'+N3Hub.kanaEnabled()+'"')+'</div></section>'+
      '<section class="panel"><h2>Đã đánh dấu cần kiểm tra</h2><div id="quality-flags">'+(flags.length?flags.map(([id,f])=>{
        const [type,key,i]=id.split(':');const href=type==='reading'?'#reading/'+key:type==='lesson'?'#lesson/'+key:'#exams/'+key+'?q='+i;
        const names={ocr:'OCR',kana:'Furigana',translation:'Bản dịch',audio:'Audio',answer:'Đáp án'};
        return '<div class="error-card"><div><strong>'+safe(id)+'</strong><p class="muted small">'+names[f.type]+'</p></div><div class="actions">'+link('Mở tài liệu',href)+btn('Đã kiểm tra','data-resolve="'+safe(id)+'"')+'</div></div>';
      }).join(''):'<p class="muted">Chưa đánh dấu lỗi. Nút báo lỗi ở cuối bài đọc, nghe và kho đề.</p>')+'</div></section>';
  }
  function kanaEnabled(){try{return localStorage.getItem('show-kana')==='1'}catch{return false}}
  function setKana(on){
    try{localStorage.setItem('show-kana',on?'1':'0')}catch{}
    document.body.classList.toggle('kana-on',on);
    for(const b of document.querySelectorAll('.kana-toggle,.guide-kana,#global-kana'))b.setAttribute('aria-pressed',String(on));
    for(const root of document.querySelectorAll('#reading-guide,.reading-lines,#transcript'))root.classList.toggle('kana-on',on);
  }
  function initQuality(){
    const toggle=main.querySelector('#global-kana');
    toggle.onclick=()=>setKana(!kanaEnabled());
    main.querySelector('#quality-flags').onclick=e=>{
      const b=e.target.closest('[data-resolve]');if(!b||!state.qualityFlags[b.dataset.resolve])return;
      state.qualityFlags[b.dataset.resolve]={...state.qualityFlags[b.dataset.resolve],active:false,updatedAt:Date.now()};save();render();
    };
  }
  function addQualityFlag(id){
    if(!id)return;
    const panel=document.createElement('details');panel.className='panel quality-flag';
    const active=state.qualityFlags[id]?.active;
    panel.innerHTML='<summary>'+(active?'Đang đánh dấu cần kiểm tra':'Đánh dấu tài liệu cần kiểm tra')+'</summary><div class="actions">'+
      ['ocr','kana','translation','audio','answer'].map((x,i)=>btn(['OCR','Furigana','Bản dịch','Audio','Đáp án'][i],'data-flag="'+x+'"')).join('')+(active?btn('Bỏ đánh dấu','data-unflag'):'')+'</div>';
    panel.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.flag)state.qualityFlags[id]={type:b.dataset.flag,active:true,updatedAt:Date.now()};
      else if(b.hasAttribute('data-unflag')&&state.qualityFlags[id])state.qualityFlags[id]={...state.qualityFlags[id],active:false,updatedAt:Date.now()};
      else return;
      save();panel.querySelector('summary').textContent=state.qualityFlags[id].active?'Đang đánh dấu cần kiểm tra':'Đã bỏ đánh dấu';notify('Đã cập nhật danh sách kiểm tra.');
    };
    main.append(panel);
  }

  function simValidRef(ref){
    const [kind,id,i]=ref.split(':');
    if(kind==='r')return Boolean(readingAnswerKey[id]?.answers[+i]);
    return kind==='l'&&lessonById.has(id);
  }
  function simKey(ref){const [kind,id,i]=ref.split(':');return kind==='r'?readingAnswerKey[id].answers[+i]:lessonById.get(id).answer+1}
  function simIndex(){
    const records=Object.entries(state.simulations).sort((a,b)=>b[1].updatedAt-a[1].updatedAt).slice(0,10);
    return head('Mô phỏng JLPT N3','Luyện nghe và đọc từ tài liệu hiện có, không tiết lộ đáp án trước khi kết thúc.')+
      '<p class="hub-note">JLPT N3 chính thức gồm từ vựng 30 phút, ngữ pháp + đọc 70 phút, nghe 40 phút. Chōkai hiện tập trung nghe và đọc; mô phỏng này không gồm phần từ vựng/ngữ pháp độc lập và không phải đề JLPT chính thức.</p>'+
      '<div class="hub-grid">'+Object.entries(N3Engine.simulationModes).map(([id,m])=>'<article class="panel"><h2>'+m.label+'</h2><p class="muted">Đọc '+m.minutes[0]+' phút · Nghe '+m.minutes[1]+' phút</p><p class="small">'+m.readingTarget+'+ câu đọc · tối đa '+m.listenTarget+' câu nghe</p>'+btn('Bắt đầu','data-sim="'+id+'"')+'</article>').join('')+'</div>'+
      '<section class="panel"><h2>Lịch sử</h2>'+(records.length?records.map(([id,s])=>{
        const score=s.finished?N3Engine.simulationScore(s,simKey):null;
        return '<a class="exam-period" href="#simulate/'+id+'"><div><strong>'+N3Engine.simulationModes[s.mode].label+'</strong><p class="small muted">'+new Date(s.startedAt).toLocaleString('vi-VN')+'</p></div><span>'+(score?score.correct+'/'+score.total+' đúng':'Tiếp tục →')+'</span></a>';
      }).join(''):'<p class="muted">Chưa có lượt mô phỏng.</p>')+'</section>';
  }
  function initSimIndex(){
    main.querySelectorAll('[data-sim]').forEach(b=>b.onclick=()=>{
      const now=Date.now(),mode=b.dataset.sim;
      try{
        const all=Object.values(readingAnswerKey),eligible=lessons.filter(l=>l.options?.length>=2&&Number.isInteger(l.answer)&&!/^https?:/.test(lessonAudio(l)));
        const st=N3Engine.makeSimulation(mode,all,eligible,now);
        const id='sim-'+now+'-'+Math.random().toString(36).slice(2,9);
        state.simulations[id]=st;
        // Keep history bounded, to avoid exceeding the existing sync envelope.
        const entries=Object.entries(state.simulations).sort((a,b)=>b[1].updatedAt-a[1].updatedAt);
        for(const [old] of entries.slice(30))delete state.simulations[old];
        save();location.hash='simulate/'+id;
      }catch(e){notify(e.message)}
    });
  }
  function simPage(id){
    const s=state.simulations[id];
    if(!s)return head('Không tìm thấy lượt thi')+link('Về mô phỏng','#simulate');
    return '<a class="text-link" href="#simulate">← Mô phỏng</a>'+head(N3Engine.simulationModes[s.mode].label)+
      '<div id="sim-host"></div>';
  }
  function initSimPage(id){
    let s=state.simulations[id];if(!s)return;
    const root=main.querySelector('#sim-host');let audio=null,interval=0,disposed=false,loading=false;
    const persist=()=>{s.updatedAt=Date.now();state.simulations[id]=s;save()};
    function stopAudio(){if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null}loading=false}
    cleanup=()=>{disposed=true;clearInterval(interval);stopAudio()};
    function go(n){if(s.finished)return;s.index=Math.max(0,Math.min(s.sections[s.section].length-1,n));stopAudio();persist();draw()}
    function advance(){if(s.finished||disposed)return;stopAudio();s=N3Engine.advanceSimulation(s);persist();draw()}
    function timeLeft(){
      if(s.finished)return 0;
      return Math.max(0,Math.ceil((s.deadline-Date.now())/1000));
    }
    function tick(){
      if(disposed||s.finished)return;
      const remaining=timeLeft();
      const t=root.querySelector('#sim-clock');if(t)t.textContent=time(remaining);
      if(remaining<=0)advance();
    }
    function draw(){
      if(disposed)return;
      if(s.finished){
        const score=N3Engine.simulationScore(s,simKey);
        root.innerHTML='<div class="panel"><p class="meta">Đã hoàn thành</p><h2>'+score.correct+'/'+score.total+' câu đúng</h2><p>'+score.answered+'/'+score.total+' đã chọn · '+(score.total-score.answered)+' bỏ trống</p><div class="hub-metrics small-metrics">'+score.per.map((x,i)=>'<div><strong>'+x.correct+'/'+x.total+'</strong><small>'+(i?'Nghe':'Đọc')+'</small></div>').join('')+'</div>'+link('Thi lượt mới','#simulate','button primary')+'</div>'+
          '<section class="panel"><h2>Đối chiếu câu sai</h2>'+s.sections.flat().filter(k=>s.answers[k]!==simKey(k)).map(k=>{
            const [kind,id,i]=k.split(':');const title=kind==='r'?readingAnswerKey[id].title+' · Câu '+(+i+1):lessonById.get(id).name;
            const href=kind==='r'?exerciseLink(readingAnswerKey[id])+'&focusq='+i:'#lesson/'+id;
            return '<div class="error-card"><div><strong>'+safe(title)+'</strong><p class="small">Chọn '+(s.answers[k]??'—')+' · Đúng '+simKey(k)+'</p></div>'+link('Mở bài gốc',href)+'</div>';
          }).join('')+'</section>';
        return;
      }
      const section=s.sections[s.section],ref=section[s.index],[kind,key,i]=ref.split(':'),answered=section.filter(k=>s.answers[k]!=null).length;
      let copy='',choices=4;
      if(kind==='r'){
        const g=readingAnswerKey[key],book=key.split('-')[0];
        copy='<p class="meta">'+safe(g.title)+' · '+safe(g.labels[+i])+'</p><div class="sim-reading">'+Array.from({length:g.end-g.page+1},(_,n)=>'<img loading="lazy" src="reading/pages/'+book+'-'+(g.page+n)+'.webp" alt="Trang '+(g.page+n)+'">').join('')+'</div>';
        if(key==='sou-70')choices=2;
      }else{
        const l=lessonById.get(key);choices=l.options.length;
        copy='<p class="meta">Nghe · '+safe(l.category)+'</p><p class="muted small">Bấm phát một lần. Không hiện lời thoại trước khi kết thúc.</p>'+
          (l.scene?'<img class="sim-scene" src="'+safe(l.scene)+'" alt="Hình chọn đáp án">':'')+
          '<audio id="sim-audio" preload="metadata" src="'+safe(lessonAudio(l))+'"></audio><div class="actions">'+btn(s.played[ref]?'Đã phát':'▶ Phát audio','id="sim-play" '+(s.played[ref]?'disabled':''))+' <span class="small muted" id="sim-audio-status"></span></div>';
      }
      root.innerHTML='<div class="panel sim-header"><div><strong>'+(s.section?'Phần 2 · Nghe':'Phần 1 · Đọc')+'</strong><p class="small muted">'+answered+'/'+section.length+' đã chọn</p></div><strong id="sim-clock">'+time(timeLeft())+'</strong></div>'+
        '<div class="sim-grid">'+section.map((k,j)=>'<button type="button" data-sim-go="'+j+'" class="exam-cell '+(s.answers[k]!=null?'known':'')+'" aria-pressed="'+(j===s.index)+'">'+(j+1)+'</button>').join('')+'</div>'+
        '<section class="panel sim-question"><div class="side-title"><h2>Câu '+(s.index+1)+'</h2><small>'+section.length+' câu</small></div>'+copy+
        '<div class="option-list">'+Array.from({length:choices},(_,j)=>{const label=kind==='l'&&!lessonById.get(key).audioOnly?lessonById.get(key).options[j]:'';return '<button type="button" class="option '+(s.answers[ref]===j+1?'selected':'')+'" data-sim-answer="'+(j+1)+'" aria-pressed="'+(s.answers[ref]===j+1)+'"><span>'+(j+1)+'</span><span>'+safe(label||'Phương án '+(j+1))+'</span></button>'}).join('')+'</div>'+
        '<div class="actions sim-next"><button type="button" class="button" data-sim-go="'+(s.index-1)+'" '+(s.index===0?'disabled':'')+'>← Trước</button><button type="button" class="button primary" data-sim-go="'+(s.index+1)+'" '+(s.index===section.length-1?'disabled':'')+'>Sau →</button></div></section>'+
        '<section class="panel"><details id="sim-confirm"><summary>'+(s.section?'Nộp bài':'Nộp phần đọc và sang nghe')+'</summary><p>Bạn còn '+(section.length-answered)+' câu bỏ trống. Sau khi nộp không quay lại phần này.</p>'+btn('Xác nhận','id="sim-submit"')+'</details></section>';
      audio=root.querySelector('#sim-audio');
      if(audio){
        const play=root.querySelector('#sim-play'),status=root.querySelector('#sim-audio-status');
        play.onclick=()=>{if(loading||s.played[ref])return;loading=true;const active=audio;active.play().then(()=>{if(disposed||active!==audio)return;s.played[ref]=true;persist();play.disabled=true;play.textContent='Đang phát';loading=false}).catch(()=>{if(active===audio){loading=false;status.textContent='Audio chưa tải được. Hãy thử lại.'}})};
        audio.onended=()=>{play.textContent='Đã phát';status.textContent='Đã nghe xong'};
      }
      tick();
    }
    root.onclick=e=>{
      const b=e.target.closest('button');if(!b||s.finished)return;
      if(b.dataset.simGo!==undefined){go(+b.dataset.simGo);return}
      if(b.dataset.simAnswer){
        const ref=s.sections[s.section][s.index];s.answers[ref]=+b.dataset.simAnswer;persist();
        // Do not replace the playing audio element when selecting an answer.
        root.querySelectorAll('[data-sim-answer]').forEach(x=>{const on=x===b;x.setAttribute('aria-pressed',String(on));x.classList.toggle('selected',on)});
        root.querySelector('[data-sim-go="'+s.index+'"]')?.classList.add('known');
        const answered=s.sections[s.section].filter(k=>s.answers[k]!=null).length;
        root.querySelector('.sim-header p').textContent=answered+'/'+s.sections[s.section].length+' đã chọn';
        root.querySelector('#sim-confirm p').textContent='Bạn còn '+(s.sections[s.section].length-answered)+' câu bỏ trống. Sau khi nộp không quay lại phần này.';
      } else if(b.id==='sim-submit')advance();
    };
    draw();interval=setInterval(tick,1000);
  }
  function renderPage(page,id){
    if(page==='exams'){
      const p=pastExamCatalog.find(x=>x.id===id);
      return p?examPage(p):examIndex();
    }
    if(page==='errors')return errorsPage();
    if(page==='insights')return insightsPage();
    if(page==='quality')return qualityPage();
    if(page==='simulate')return id?simPage(id):simIndex();
    if(page==='offline')return N3Offline.page();
    if(page==='daily')return N3Next.page();
    if(page==='import')return N3Next.importPage();
    return toolsPage();
  }
  function initPage(page,id,query){
    if(page==='exams'){
      const p=pastExamCatalog.find(x=>x.id===id);
      if(p)initExamPage(p,query);else initExamIndex();
    }else if(page==='errors')initErrors();
    else if(page==='quality')initQuality();
    else if(page==='simulate')id?initSimPage(id):initSimIndex();
    else if(page==='offline'){N3Offline.init(main);cleanup=N3Offline.stop}
    else if(page==='daily')N3Next.init(main);
    else if(page==='import')cleanup=N3Next.initImport(main);
  }
  return {routes,stop,renderPage,initPage,homeLinks,destination,kanaEnabled,setKana,addQualityFlag,simValidRef,allQuestions};
})();
