'use strict';

// Focus is opt-in and only acts on answers chosen in the current view.
// The current countdown is never restored from storage or remote progress.
const N3Focus = (() => {
  const key = 'chokai-focus-enabled-v1';
  const settings = {
    get() { try { return localStorage.getItem(key) === '1'; } catch { return false; } },
    set(value) { try { localStorage.setItem(key,value ? '1' : '0'); } catch {} }
  };
  function clean(meta, size, valid) {
    if (!meta || !Array.isArray(meta.first) || !Array.isArray(meta.changes)) return undefined;
    const first = Array.from({length:size},(_,i) => valid(meta.first[i],i) ? meta.first[i] : null);
    const changes = first.map((value,i) => value !== null && Number.isSafeInteger(meta.changes[i]) ?
      Math.max(0,Math.min(999,meta.changes[i])) : 0);
    return first.some(value=>value !== null) ? {first,changes} : undefined;
  }
  function track(meta, before, after, size, enabled) {
    if (!meta && !enabled) return undefined;
    const first = Array.from({length:size},(_,i) => meta?.first[i] ?? null);
    const changes = Array.from({length:size},(_,i) => meta?.changes[i] ?? 0);
    for(let i=0;i<size;i++){
      if(before[i] === after[i]) continue;
      if(first[i] === null && Number.isInteger(before[i])) first[i]=before[i];
      if(first[i] === null && Number.isInteger(after[i])) first[i]=after[i];
      else if(first[i] !== null && Number.isInteger(before[i]) && Number.isInteger(after[i]))
        changes[i]=Math.min(999,changes[i]+1);
    }
    return first.some(value=>value !== null) ? {first,changes} : undefined;
  }
  function summary(meta, answers, correct) {
    if(!meta) return '';
    let measured=0, first=0, final=0, changed=0, improved=0, worse=0;
    for(let i=0;i<correct.length;i++){
      if(!Number.isInteger(meta.first[i])) continue;
      measured++;
      const a=meta.first[i]===correct[i], b=answers[i]===correct[i];
      first+=Number(a); final+=Number(b); changed+=meta.changes[i]||0;
      improved+=Number(!a&&b); worse+=Number(a&&!b);
    }
    return measured ? 'Lần đầu '+first+'/'+measured+' đúng · Cuối '+final+'/'+measured+
      ' đúng · Đổi '+changed+' lần'+(improved||worse?' (sai→đúng '+improved+', đúng→sai '+worse+')':'') : '';
  }

  // Each tick consumes visible, unblocked time. A suspended tab can't
  // suddenly submit or navigate when Safari resumes it.
  function clock() {
    let job=null, paused=false;
    return {
      schedule(ms,label,action) { job={remaining:ms,label,action,total:ms}; paused=false; },
      cancel() { job=null; paused=false; },
      pause() { if(job) paused=true; },
      resume() { paused=false; },
      get job(){ return job; },
      get paused(){ return paused; },
      tick(ms, blocked=false) {
        if(!job || paused || blocked) return;
        job.remaining=Math.max(0,job.remaining-Math.max(0,Math.min(500,ms)));
        if(job.remaining===0) this.run();
      },
      run() {
        if(!job) return;
        const action=job.action;
        this.cancel();
        action();
      }
    };
  }

  let disposeActive=null;
  function mount(root,{hint='Đủ đáp án: nộp sau 3 giây · Chữa bài: 10 giây',blocked=()=>false}={}) {
    disposeActive?.();
    const bar=document.createElement('section');
    bar.className='focus-flow';
    bar.setAttribute('aria-label','Chế độ tập trung');
    bar.innerHTML='<div class="focus-top"><div><strong>Focus Mode</strong><span class="focus-elapsed"></span></div>'+
      '<button type="button" class="button focus-switch" aria-pressed="false">Bật</button></div>'+
      '<div class="focus-body" hidden><div class="focus-status" role="status"></div>'+
      '<div class="focus-meter" aria-hidden="true"><span></span></div>'+
      '<div class="focus-actions"><button type="button" class="button focus-pause">Tạm dừng</button>'+
      '<button type="button" class="button focus-hold">Giữ lại</button>'+
      '<button type="button" class="button primary focus-now">Tiếp tục ngay</button></div>'+
      '<p class="focus-report small" hidden></p></div>';
    root.prepend(bar);
    const find=selector=>bar.querySelector(selector);
    const toggle=find('.focus-switch'), body=find('.focus-body'), status=find('.focus-status');
    const meter=find('.focus-meter'), fill=meter.firstElementChild, pause=find('.focus-pause');
    const hold=find('.focus-hold'), now=find('.focus-now'), report=find('.focus-report'), elapsed=find('.focus-elapsed');
    const c=clock();
    let enabled=settings.get(), disposed=false, idle=hint, total=0, last=performance.now();
    const isBlocked=()=>document.hidden || Boolean(document.querySelector('dialog[open]')) || blocked();
    function draw(){
      if(disposed) return;
      bar.classList.toggle('focus-on',enabled);
      root.classList.toggle('focus-active',enabled);
      toggle.setAttribute('aria-pressed',String(enabled));
      toggle.textContent=enabled?'Tắt':'Bật';
      toggle.setAttribute('aria-label',(enabled?'Tắt':'Bật')+' Focus Mode');
      body.hidden=!enabled;
      elapsed.hidden=!enabled;
      const sec=Math.floor(total/1000);
      elapsed.textContent=' · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
      const active=c.job, waiting=Boolean(active&&isBlocked());
      const message=active?active.label+' · '+Math.ceil(active.remaining/1000)+'s'+
        (c.paused?' (đã dừng)':waiting?' (đang chờ)':''):idle;
      if(status.textContent!==message) status.textContent=message;
      meter.hidden=!active;
      fill.style.width=active?(100*active.remaining/active.total)+'%':'0%';
      for(const button of [pause,hold,now]) button.hidden=!active;
      pause.textContent=c.paused?'Tiếp tục':'Tạm dừng';
      now.disabled=Boolean(document.hidden || document.querySelector('dialog[open]'));
      now.textContent=active?.label==='Nộp bài'?'Nộp ngay':active?.label==='Câu tiếp'?'Câu tiếp ngay':'Bài tiếp ngay';
    }
    function clear(message=hint,clearReport=true) {
      c.cancel();idle=message;
      if(clearReport){report.textContent='';report.hidden=true;}
      draw();
    }
    function schedule(ms,label,action){
      if(!enabled || disposed) return;
      c.schedule(ms,label,()=>{idle=hint;draw();action();});draw();
    }
    toggle.onclick=()=>{
      enabled=!enabled;settings.set(enabled);clear(hint,false);
      total=0;last=performance.now();draw();
    };
    pause.onclick=()=>{c.paused?c.resume():c.pause();last=performance.now();draw()};
    hold.onclick=()=>clear('Đã giữ ở đây. Bạn có thể tự nộp hoặc chuyển bài.',false);
    now.onclick=()=>{if(!document.hidden&&!document.querySelector('dialog[open]')){c.run();draw()}};
    const interval=setInterval(()=>{
      if(disposed || !bar.isConnected){dispose();return;}
      const t=performance.now(), delta=Math.max(0,Math.min(500,t-last));last=t;
      if(enabled&&!document.hidden&&!c.paused)total+=delta;
      if(enabled)c.tick(delta,isBlocked());
      draw();
    },200);
    const visibility=()=>{last=performance.now();draw()};
    document.addEventListener('visibilitychange',visibility);
    function dispose(){
      if(disposed)return;
      disposed=true;c.cancel();clearInterval(interval);
      document.removeEventListener('visibilitychange',visibility);
      root.classList.remove('focus-active');bar.remove();
      if(disposeActive===dispose)disposeActive=null;
    }
    disposeActive=dispose;
    draw();
    return {
      get enabled(){return enabled&&!disposed},
      clear,
      choose(ready,action,label='Nộp bài'){
        if(!ready){clear();return;}
        schedule(3000,label,action);
      },
      report(copy){
        report.textContent=copy||'';report.hidden=!copy;
      },
      graded(next,copy){
        if(next&&typeof N3Next!=='undefined')next=N3Next.focusAdvance(next);
        clear(next?'Chữa bài':'Đã hoàn thành bài này.');
        this.report(copy);
        if(next)schedule(10000,'Bài tiếp',next);
      },
      dispose
    };
  }
  return {mount,stop:()=>disposeActive?.(),clean,track,summary,clock};
})();
