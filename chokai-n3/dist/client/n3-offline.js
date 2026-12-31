'use strict';
const N3Offline=(()=>{
  const shellCache='chokai-shell-v15-1',mediaCache='chokai-media-v1';
  let controller=null,generation=0;
  const mb=n=>(n/1048576).toFixed(1)+' MB';
  function page(){
    return '<header class="page-head hub-head"><h1>Học offline</h1><p class="muted">Tải phần cần dùng trước khi mất mạng. Không tải toàn bộ theo mặc định.</p></header>'+
      '<div class="panel"><div class="side-title"><h2>Ứng dụng</h2><span id="offline-shell" class="tag">Đang kiểm tra…</span></div><p id="offline-storage" class="muted small"></p><p class="small">Sau khi chuẩn bị xong, mở trang bằng Safari → Chia sẻ → Thêm vào MH chính. Tiến độ lưu trên máy và đồng bộ lại khi có mạng.</p><div class="actions"><button class="button primary" type="button" id="offline-prepare">Chuẩn bị ứng dụng</button><button class="button" id="offline-cancel" type="button" disabled>Dừng tải</button><a class="button" href="#tools">Về tiện ích</a></div></div>'+
      '<section class="panel"><h2>Gói giáo trình</h2><p class="muted small">Chỉ tải tài liệu cùng website. Nguồn Drive, YouTube và SoundCloud vẫn cần mạng. iOS có thể dọn bộ nhớ khi dung lượng thấp.</p><div id="offline-packs">'+offlinePacks.map(p=>'<article class="offline-pack" data-pack="'+p.id+'"><div class="side-title"><h3>'+safe(p.name)+'</h3><span class="tag">'+mb(p.bytes)+'</span></div><progress max="'+p.files.length+'" value="0"></progress><p class="small muted" data-pack-status>Đang kiểm tra…</p><div class="actions"><button type="button" class="button primary" data-download="'+p.id+'">Tải gói</button><button type="button" class="button" data-delete="'+p.id+'">Gỡ bản offline</button></div></article>').join('')+'</div></section>'+
      '<p class="hub-note" id="offline-message" role="status">Khi offline, dữ liệu audio cá nhân đã nhập vẫn nằm trên thiết bị này.</p>';
  }
  async function ensure(){
    if(!('serviceWorker'in navigator)||!('caches'in window))throw Error('Trình duyệt chưa hỗ trợ chế độ này.');
    const current=await navigator.serviceWorker.getRegistration('./');
    if(current?.active&&!navigator.onLine)return current;
    const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
    if(registration.active)return registration;
    await navigator.serviceWorker.ready;return registration;
  }
  function register(){ensure().catch(()=>{})}
  function stop(){generation++;controller?.abort();controller=null}
  async function countCached(cache,files){
    let n=0;for(const f of files)if(await cache.match(f.path))n++;return n;
  }
  function mediaResponseOK(r,path){
    if(!r.ok||r.status!==200)return false;
    const type=(r.headers.get('content-type')||'').toLowerCase();
    return !type.includes('text/html')&&!type.includes('application/json')||path.endsWith('.json')&&!type.includes('text/html');
  }
  async function init(root){
    const token=++generation,find=s=>root.querySelector(s),shell=find('#offline-shell'),msg=find('#offline-message');
    const alive=()=>token===generation&&root.contains(shell);
    let cache;
    const report=text=>{if(alive())msg.textContent=text};
    async function refresh(p){
      const item=find('[data-pack="'+p.id+'"]');if(!item)return;
      const n=await countCached(cache,p.files);if(!alive())return;
      item.querySelector('progress').value=n;item.querySelector('[data-pack-status]').textContent=n+'/'+p.files.length+' file'+(n===p.files.length?' · Sẵn sàng offline':'');
      item.querySelector('[data-download]').textContent=n===p.files.length?'Đã tải':n?'Tải tiếp':'Tải gói';
      item.querySelector('[data-download]').disabled=n===p.files.length||!!controller;item.querySelector('[data-delete]').disabled=n===0||!!controller;
    }
    function setBusy(on){for(const b of root.querySelectorAll('[data-download],[data-delete]'))b.disabled=on;find('#offline-cancel').disabled=!on||!controller}
    find('#offline-cancel').onclick=()=>{controller?.abort();find('#offline-cancel').disabled=true;report('Đang dừng tải…')};
    async function download(p){
      if(controller||!navigator.onLine)return report('Cần kết nối mạng để tải gói.');
      const abort=new AbortController();controller=abort;setBusy(true);
      let done=0,failed=0;
      const item=find('[data-pack="'+p.id+'"]');
      try{
        const queue=[...p.files];
        async function worker(){
          while(queue.length&&!abort.signal.aborted){
            const f=queue.shift();
            try{
              if(!await cache.match(f.path)){
                const response=await fetch(f.path,{signal:abort.signal,cache:'no-store',credentials:'same-origin'});
                if(!mediaResponseOK(response,f.path))throw Error('Không tải được tài liệu.');
                await cache.put(f.path,response);
              }
              done++;
            }catch(e){if(!abort.signal.aborted)failed++}
            if(!alive())return;
            item.querySelector('progress').value=done;
            item.querySelector('[data-pack-status]').textContent=done+'/'+p.files.length+' · đang tải'+(failed?' · '+failed+' lỗi':'');
          }
        }
        await Promise.all(Array.from({length:3},worker));
        if(alive())report(abort.signal.aborted?'Đã dừng tải. File đã lưu vẫn giữ nguyên.':failed?'Tải chưa đủ '+failed+' file. Bấm Tải tiếp để thử lại.':'Gói '+p.name+' đã sẵn sàng offline.');
      }finally{
        if(controller===abort)controller=null;
        if(alive()){find('#offline-cancel').disabled=true;await Promise.all(offlinePacks.map(refresh));}
      }
    }
    find('#offline-prepare').onclick=async()=>{
      shell.textContent='Đang chuẩn bị…';try{await ensure();if(!alive())return;const c=await caches.open(shellCache);shell.textContent=(await c.match('./index.html'))?'Sẵn sàng':'Đang cập nhật';report('Ứng dụng sẽ dùng bản lưu khi không có mạng.')}
      catch(e){if(alive()){shell.textContent='Chưa sẵn sàng';report(e.message)}}
    };
    try{
      await ensure();cache=await caches.open(mediaCache);
      const c=await caches.open(shellCache);if(alive())shell.textContent=(await c.match('./index.html'))?'Sẵn sàng':'Đang cập nhật';
      if(navigator.storage?.estimate){const e=await navigator.storage.estimate();if(alive()&&Number.isFinite(e.quota))find('#offline-storage').textContent='Bộ nhớ đã dùng '+mb(e.usage||0)+' / '+mb(e.quota)+' (ước tính trình duyệt)';}
      if(!alive())return;
      await Promise.all(offlinePacks.map(refresh));
      find('#offline-packs').onclick=async e=>{
        const b=e.target.closest('button');if(!b||controller)return;
        const id=b.dataset.download||b.dataset.delete,p=offlinePacks.find(x=>x.id===id);if(!p)return;
        if(b.dataset.download)await download(p);
        else{setBusy(true);try{for(const f of p.files)await cache.delete(f.path);report('Đã gỡ bản offline '+p.name+'. Dữ liệu học không bị xóa.')}finally{if(alive())await Promise.all(offlinePacks.map(refresh))}}
      };
    }catch(e){if(alive()){shell.textContent='Không khả dụng';report(e.message);setBusy(true)}}
  }
  return {page,init,stop,register,ensure,mediaResponseOK};
})();
