'use strict';
/* Daily study workflow and private multi-file import. No network calls. */
const N3Next=(()=>{
  const validId=id=>typeof id==='string'&&/^(lesson|reading|guided|mock|past):[\w:-]{1,120}$/.test(id);
  const presets={10:3,20:5,30:8};
  const dayKey=(at=Date.now())=>{
    const d=new Date(at);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  };
  const routeKey=href=>String(href||'').replace(/([?&])focusq=\d+(&|$)/,(_,sep,end)=>end?sep:'').replace(/[?&]$/,'');
  function taskKey(item){return /^(reading|guided):/.test(item.id)?routeKey(item.href):item.id}
  function cleanPlans(raw){
    const out={};
    for(const [day,p] of Object.entries(raw??{})){
      if(!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||!p||!Object.hasOwn(presets,p.minutes)||!Array.isArray(p.tasks))continue;
      const seen=new Set(),tasks=[];
      for(const t of p.tasks.slice(0,8))if(t&&validId(t.id)&&!seen.has(t.id)){seen.add(t.id);tasks.push({id:t.id,reason:t.reason==='review'?'review':'new'})}
      if(!tasks.length)continue;
      const results={};for(const t of tasks){const r=p.results?.[t.id];if(r&&['studied','skipped'].includes(r.status))results[t.id]={status:r.status,at:N3Engine.stamp(r.at)}}
      out[day]={minutes:Number(p.minutes),tasks,results,createdAt:N3Engine.stamp(p.createdAt),updatedAt:N3Engine.stamp(p.updatedAt)};
    }
    return out;
  }
  function makePlan(items,schedule,minutes=20,now=Date.now()){
    const max=presets[minutes]||presets[20],seen=new Set(),candidates=[];
    // Due reviews first; then untouched lessons. No unimported past-exam placeholders or full mock as a new task.
    const due=items.filter(q=>validId(q.id)&&N3Engine.reviewDue(q,schedule,now));
    const fresh=items.filter(q=>validId(q.id)&&q.correct==null&&!/^(past|mock):/.test(q.id)&&!N3Engine.reviewTracked(q,schedule));
    for(const [list,reason] of [[due,'review'],[fresh,'new']])for(const q of list){
      const key=taskKey(q);if(seen.has(key))continue;seen.add(key);candidates.push({id:q.id,reason,skill:q.type.startsWith('Đọc')?'read':'listen'});
    }
    // Allocate some new material when reviews exist, then alternate skills where possible.
    const reviews=candidates.filter(t=>t.reason==='review'),news=candidates.filter(t=>t.reason==='new');
    const picked=[],take=(pool,n)=>{let last=picked.at(-1)?.skill;while(n--&&pool.length){let i=pool.findIndex(t=>t.skill!==last);if(i<0)i=0;const [q]=pool.splice(i,1);picked.push(q);last=q.skill}};
    const reviewBudget=news.length?Math.min(reviews.length,Math.ceil(max*.6)):reviews.length;
    take(reviews,Math.min(max,reviewBudget));take(news,max-picked.length);take(reviews,max-picked.length);
    return {minutes:Number(minutes) in presets?Number(minutes):20,tasks:picked.map(({id,reason})=>({id,reason})),results:{},createdAt:now,updatedAt:now};
  }
  const progress=p=>({total:p?.tasks.length||0,studied:p?.tasks.filter(t=>p.results[t.id]?.status==='studied').length||0,skipped:p?.tasks.filter(t=>p.results[t.id]?.status==='skipped').length||0});
  const remaining=p=>p?.tasks.filter(t=>!p.results[t.id])||[];
  function complete(p,id,status,now=Date.now()){
    if(!p?.tasks.some(t=>t.id===id)||!['studied','skipped'].includes(status))return p;
    return {...p,results:{...p.results,[id]:{status,at:now}},updatedAt:now};
  }
  // Only record result transitions. A formerly wrong question survives even if its current attempt is reset.
  function track(items,schedule,now=Date.now()){
    for(const q of items){
      if(!validId(q.id)||q.selfRated||typeof q.correct!=='boolean')continue;
      const prev=schedule[q.id];
      if(!prev){if(q.correct===false)schedule[q.id]={due:now,repeats:0,lastResult:false,updatedAt:now};continue}
      if(prev.lastResult===q.correct)continue;
      // Existing legacy manual schedules retain their due date when first upgraded.
      let next=prev;
      if(prev.lastResult===true&&!q.correct)next={...prev,due:now,repeats:0};
      if(prev.lastResult===false&&q.correct&&(!prev.due||prev.due<=now))next=N3Engine.reviewAction(prev,true,now);
      schedule[q.id]={...next,lastResult:q.correct,updatedAt:now};
    }
    return schedule;
  }
  function getToday(){return state.dailyPlans[dayKey()]}
  const questionMap=()=>new Map(N3Hub.allQuestions().map(q=>[q.id,q]));
  const resolved=(p,map=questionMap())=>remaining(p).map(t=>({t,q:map.get(t.id)})).filter(x=>x.q);
  function homeCard(){
    const p=getToday(),n=progress(p),todo=resolved(p),next=todo[0]?.q;
    return '<section class="panel daily-home"><div><p class="meta">Kế hoạch hôm nay</p><h2>'+(p?(todo.length?n.studied+' / '+n.total+' mục đã học':'Đã xử lý các mục hôm nay'):'Học ngay · không cần chọn bài')+'</h2><p class="muted small">'+(next?safe(next.title):p?'Bạn có thể xem lại kế hoạch.':'Tự chọn câu cần ôn và bài mới từ giáo trình hiện có.')+'</p></div><div class="actions"><a class="button primary" href="#daily">'+(p?'Tiếp tục':'Bắt đầu học')+'</a></div></section>';
  }
  function page(){
    const p=getToday(),map=questionMap(),n=progress(p),todo=resolved(p,map);
    const body=!p?'<section class="panel"><h2>Bạn muốn học bao lâu?</h2><p class="muted small">Thời lượng là mức gợi ý, không giới hạn giờ. Mỗi mục có thể gồm nhiều câu của cùng một bài.</p><div class="daily-presets">'+Object.keys(presets).map(m=>'<button class="button '+(m==='20'?'primary':'')+'" type="button" data-daily-start="'+m+'"><strong>'+m+' phút</strong><small>Tối đa '+presets[m]+' mục</small></button>').join('')+'</div><p class="small muted" id="daily-empty"></p></section>':
      '<section class="panel daily-summary"><div class="side-title"><h2>'+p.minutes+' phút · '+n.studied+'/'+n.total+' mục đã học</h2><span class="tag">'+n.skipped+' bỏ qua</span></div><progress value="'+(n.studied+n.skipped)+'" max="'+Math.max(1,n.total)+'"></progress>'+(todo.length?'<a class="button primary" href="'+safe(todo[0].q.href)+'">'+(n.studied+n.skipped?'Tiếp tục học':'Học mục đầu tiên')+'</a>':'<p>Đã xử lý các mục khả dụng hôm nay. '+(n.skipped?'Bạn có thể mở lại mục đã bỏ qua.':'Tốt lắm!')+'</p>')+'</section><section class="panel"><h2>Danh sách hôm nay</h2>'+p.tasks.map((t,i)=>{const q=map.get(t.id),r=p.results[t.id];return '<article class="daily-task"><span class="daily-number">'+(r?.status==='studied'?'✓':i+1)+'</span><div><strong>'+safe(q?.title||'Bài không còn khả dụng')+'</strong><p class="muted small">'+safe(q?.book||'')+' · '+(t.reason==='review'?'Ôn lại':'Bài mới')+(r?' · '+(r.status==='studied'?'Đã học':'Bỏ qua'):'')+'</p></div>'+(q?'<a class="button" href="'+safe(q.href)+'">Mở</a>':'')+'</article>'}).join('')+'</section>';
    return '<header class="page-head hub-head"><h1>Học hôm nay</h1><p class="muted">Một kế hoạch mỗi ngày, đồng bộ trên các thiết bị. Không tự chấm đúng khi bạn chỉ đánh dấu đã học.</p></header>'+body+'<p class="hub-note">Ưu tiên câu từng sai đến hạn, xen kẽ bài nghe và đọc. Hoàn thành một mục thì bấm Đã học & tiếp trên bài.</p>';
  }
  function init(root){root.querySelectorAll('[data-daily-start]').forEach(b=>b.onclick=()=>{
    if(getToday())return;const p=makePlan(N3Hub.allQuestions(),state.reviewSchedule,+b.dataset.dailyStart);if(!p.tasks.length){root.querySelector('#daily-empty').textContent='Không có bài mới hoặc câu đến lượt ôn.';return}state.dailyPlans[dayKey()]=p;save();render();
  })}
  function matchTask(p,current,map){
    return remaining(p).find(t=>{const q=map.get(t.id);return q&&(/^(reading|guided):/.test(t.id)?routeKey(q.href)===routeKey(current):q.href===current)});
  }
  function reviewStudied(items,task,schedule,now=Date.now()){
    if(task?.reason!=='review')return;
    const q=items.find(x=>x.id===task.id);if(!q)return;
    // The studied button is not a grade: extend only existing due reviews with a graded-correct result.
    for(const item of items)if(taskKey(item)===taskKey(q)&&item.correct===true&&!item.selfRated&&N3Engine.reviewDue(item,schedule,now)){
      schedule[item.id]=N3Engine.reviewAction(schedule[item.id],true,now);
    }
  }
  function finishTask(id,status){
    const day=dayKey(),active=state.dailyPlans[day],task=active?.tasks.find(t=>t.id===id);if(!task||active.results[id])return false;
    if(status==='studied')reviewStudied(N3Hub.allQuestions(),task,state.reviewSchedule);
    state.dailyPlans[day]=complete(active,id,status);save();const next=resolved(state.dailyPlans[day])[0]?.q;location.hash=next?next.href.slice(1):'daily';return true;
  }
  function focusAdvance(fallback){
    const task=matchTask(getToday(),location.hash,questionMap());
    return task?()=>{if(!finishTask(task.id,'studied'))fallback()}:fallback;
  }
  function attach(root){
    const p=getToday();if(!p)return;
    const task=matchTask(p,location.hash,questionMap());if(!task)return;
    const n=progress(p),bar=document.createElement('section');bar.className='daily-bar';
    bar.innerHTML='<div><a href="#daily">Học hôm nay</a><small>'+n.studied+' / '+n.total+' mục đã học</small></div><div class="actions"><button type="button" class="button" data-skip>Bỏ qua</button><button type="button" class="button primary" data-finish>Đã học & tiếp</button></div>';
    bar.querySelector('[data-finish]').onclick=()=>finishTask(task.id,'studied');bar.querySelector('[data-skip]').onclick=()=>finishTask(task.id,'skipped');root.prepend(bar);
  }
  // Explicit YYYY + 07/12 only, no ambiguous year guessed from a filename. JSON's own period is authoritative.
  function audioPeriod(name){
    const hits=[...String(name||'').matchAll(/(?:^|[^0-9])(20\d\d)[\s._-]+(07|12)(?=$|[^0-9])/g)].map(m=>m[1]+'-'+m[2]);
    const ids=[...new Set(hits)];return ids.length===1&&N3Engine.knownPeriod(ids[0])?ids[0]:null;
  }
  async function inspectFiles(files){
    const rows=[];
    for(const f of files){const row={file:f,name:f.name,kind:null,period:null,error:''};rows.push(row);
      try{
        if(/\.json$/i.test(f.name)){if(f.size<=0||f.size>2_000_000)throw Error('JSON tối đa 2 MB');const raw=JSON.parse(await f.text());const normalized=N3Engine.normalizeImport(raw);const named=audioPeriod(f.name);if(named&&named!==normalized.period)throw Error('Tên tệp và kỳ trong JSON không khớp');row.kind='questions';row.period=normalized.period;row.raw=raw;row.count=Object.keys(normalized.questions).length;}
        else if(/\.(mp3|m4a|aac|wav|ogg|opus|flac|webm)$/i.test(f.name)){row.kind='audio';row.period=audioPeriod(f.name);if(!row.period)throw Error('Tên audio cần kỳ YYYY-MM (07 hoặc 12)');if(f.size<=0||f.size>150*1024*1024)throw Error('Audio tối đa 150 MB');}
        else throw Error('Chỉ nhận JSON hoặc audio đã giải nén');
      }catch(e){row.error=e.message}
    }
    const counts=new Map();for(const r of rows)if(!r.error){const k=r.kind+':'+r.period;counts.set(k,(counts.get(k)||0)+1)}
    for(const r of rows)if(!r.error&&counts.get(r.kind+':'+r.period)>1)r.error='Trùng tệp cùng loại và kỳ; chỉ chọn một';
    return rows;
  }
  function importPage(){return '<header class="page-head hub-head"><h1>Nhập kho đề</h1><p class="muted">Chọn nhiều tệp đã giải nén. Chỉ lưu trên thiết bị, không gửi lên GitHub hay Supabase.</p></header><section class="panel"><h2>Chọn tài liệu</h2><p class="small">JSON gồm period, questions theo mẫu trong từng kỳ. Audio đặt tên có kỳ rõ ràng, ví dụ N3-2019-12.mp3. Không tự ghép khi tên mơ hồ.</p><label class="button primary file-button">Chọn nhiều tệp<input id="bulk-files" type="file" multiple accept=".json,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac,.webm,audio/*"></label><label class="bulk-replace"><input type="checkbox" id="bulk-replace"> Cho phép thay audio đã lưu cùng kỳ (mặc định giữ bản cũ)</label><div id="bulk-preview"></div><div class="actions"><button id="bulk-confirm" type="button" class="button primary" disabled>Nhập tệp hợp lệ</button><a class="button" href="#exams">Kho đề</a></div><p id="bulk-status" class="muted small" role="status"></p></section><section class="panel"><h2>Tài liệu trên máy</h2><div id="bulk-inventory"><p class="muted">Đang kiểm tra…</p></div></section>'}
  function initImport(root){
    let active=true,version=0,busy=false,rows=[];const find=s=>root.querySelector(s),input=find('#bulk-files'),confirm=find('#bulk-confirm'),status=find('#bulk-status'),preview=find('#bulk-preview');
    const refresh=async()=>{try{const data=await N3Local.inventory();if(!active)return;find('#bulk-inventory').innerHTML=data.length?data.map(r=>'<div class="daily-task"><div><strong>'+safe(r.period)+'</strong><p class="muted small">'+r.questions+' câu có dữ liệu · '+r.answers+' đáp án · '+(r.audio?'Có audio':'Chưa có audio')+'</p></div><a class="button" href="#exams/'+r.period+'">Mở</a></div>').join(''):'<p class="muted">Chưa nhập kỳ nào trên thiết bị này.</p>';}catch(e){if(active)find('#bulk-inventory').textContent=e.message}};
    function draw(){preview.innerHTML=rows.map(r=>'<div class="daily-task"><div><strong>'+safe(r.name)+'</strong><p class="small muted">'+safe(r.error||r.result||((r.period||'')+' · '+(r.kind==='audio'?'Audio':r.count+' câu')))+'</p></div><span class="tag">'+(r.error?'Bỏ qua':r.result?'Xong':'Sẵn sàng')+'</span></div>').join('');confirm.disabled=busy||!rows.some(r=>!r.error&&!r.result)}
    input.onchange=async()=>{const n=++version;confirm.disabled=true;status.textContent='Đang kiểm tra tệp…';const files=[...input.files];if(files.length>100){status.textContent='Chọn tối đa 100 tệp mỗi lượt.';rows=[];draw();return}const checked=await inspectFiles(files);if(!active||n!==version)return;rows=checked;draw();status.textContent=rows.filter(r=>!r.error).length+'/'+rows.length+' tệp hợp lệ. Kiểm tra danh sách rồi bấm nhập.'};
    confirm.onclick=async()=>{if(busy)return;busy=true;input.disabled=true;draw();let ok=0;const replace=find('#bulk-replace').checked;
      for(const r of rows){if(!active)break;if(r.error||r.result)continue;try{
        if(r.kind==='audio'){const old=await N3Local.get('audio',r.period);if(old&&!replace){r.result='Giữ audio đã có';draw();continue}await N3Local.importAudio(r.file,r.period)}else await N3Local.importQuestions(r.raw,r.period);
        r.result='Đã lưu trên máy';ok++;
      }catch(e){r.error=e.message}if(active)draw()}
      busy=false;if(active){input.disabled=false;draw();status.textContent='Đã lưu '+ok+' tệp. Tài liệu không được đồng bộ sang máy khác.';await refresh()}
    };refresh();return()=>{active=false;version++};
  }
  return {dayKey,routeKey,taskKey,makePlan,cleanPlans,progress,remaining,complete,track,homeCard,page,init,attach,matchTask,focusAdvance,reviewStudied,audioPeriod,inspectFiles,importPage,initImport};
})();
