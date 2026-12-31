'use strict';
// Stable exercise identifiers can differ from physical page numbers. Keep OCR
// bookmarks in their historical range and store block bookmarks separately.
const guideStart=3000;
const guideEntries=new Map();
function guideMeaning(block){
 return block.slice(1).map((s,i)=>i?i+'. '+s:s).join('\n');
}
function linkGuideText(book,pages){
 for(const [id,blocks] of Object.entries(globalThis.N3Guides||{})){
  if(!id.startsWith(book.id+'-'))continue;
  for(const [i,block] of blocks.entries()){
   const [page,top,bottom]=block[0],key=book.id+'-'+page;
   const match=[];
   pages[page-1]?.rows.forEach((row,n)=>{
    const middle=3.5*(row[1]+row[3]);
    if(middle>=top&&middle<bottom)match.push(n);
   });
   if(!match.length)continue;
   if(!guideEntries.has(key))guideEntries.set(key,[]);
   const entry={vi:guideMeaning(block),mode:3,first:match[0],last:match.at(-1)};
   for(const n of match)guideEntries.get(key)[n]=entry;
  }
 }
 return pages;
}
function guideImage(book,block,label){
 const [page,,,top,bottom,left,right,width]=block[0];
 const w=right-left,h=bottom-top;
 return '<div class="guide-scroll"><div class="guide-scan" style="aspect-ratio:'+w+'/'+h+'">'+
  '<img alt="'+safe(label)+' · trang '+page+'" src="reading/pages/'+book+'-'+page+'.webp" style="width:'+100*width/w+'%;height:'+140000/h+'%;left:'+(-100*left/w)+'%;top:'+(-100*top/h)+'%">'+
  '</div></div>';
}
function guideExcerpt(item){
 if(!item.id.startsWith('reading/')||item.row<guideStart)return '';
 const key=item.id.slice(8),g=readingAnswerKey[key],index=item.row-guideStart;
 const block=globalThis.N3Guides?.[key]?.[index];
 if(!g||!block)return '';
 return '<strong>'+safe(g.title)+' · trang '+block[0][0]+'</strong>'+guideImage(key.split('-')[0],block,'Đoạn đã lưu')+
  '<details class="vi-review"><summary>Xem nghĩa</summary><p class="line-vi">'+safe(guideMeaning(block))+'</p></details>'+
  '<a class="text-link" href="'+exerciseLink(g)+'&row='+item.row+'">Mở đúng đoạn</a>';
}
function createReadingGuide(book,textPanel,answerPanel){
 const root=document.getElementById('reading-guide');
 const mode=document.getElementById('guide-mode');
 let active,blocks;
 function switchView(on){
  root.hidden=!on;
  textPanel.hidden=on;
  mode.textContent=on?'Xem từng trang':'Đọc song ngữ';
  mode.setAttribute('aria-pressed',String(on));
 }
 mode.onclick=()=>switchView(root.hidden);
 function setVI(area,on){
  area.querySelectorAll('.guide-vi').forEach(el=>el.hidden=!on);
  const button=area.querySelector('.guide-translate');
  button.textContent=on?'Ẩn nghĩa':'Dịch';
  button.setAttribute('aria-expanded',String(on));
 }
 function syncVI(){
  const all=root.querySelector('.guide-parallel');
  const on=!root.querySelector('.guide-vi[hidden]');
  all.textContent=on?'Ẩn song ngữ':'Hiện song ngữ';
  all.setAttribute('aria-pressed',String(on));
 }
 function pin(i){
  const id='reading/'+active.id,row=guideStart+i,key=id.replace('/','-')+'-'+row;
  const old=state.excerpts.find(x=>x.key===key);
  const item=old||{id,key,row,line:guideMeaning(blocks[i]),done:false};
  function set(add){
   state.excerpts=state.excerpts.filter(x=>x.key!==key);
   if(add)state.excerpts.unshift(item);
   save();updatePins();
  }
  set(!old);
  notify(old?'Đã bỏ lưu đoạn.':'Đã lưu vào Ôn lại → Dòng đã lưu.',()=>set(!!old));
 }
 function updatePins(){
  for(const b of root.querySelectorAll('.guide-pin')){
   const i=+b.closest('[data-block]').dataset.block;
   const saved=state.excerpts.some(x=>x.id==='reading/'+active.id&&x.row===guideStart+i);
   b.setAttribute('aria-pressed',String(saved));
   b.textContent=saved?'★ Đã lưu':'☆ Lưu';
  }
 }
 function syncText(){
  const all=root.querySelector('.guide-text-all');
  const on=!root.querySelector('.guide-ocr[hidden]');
  all.setAttribute('aria-pressed',String(on));
  all.textContent=on?'Ẩn lớp chữ':'Tra từ cả bài';
  root.querySelector('.guide-kana').hidden=!root.querySelector('.guide-ocr:not([hidden])');
 }
 async function showText(area,i){
  const box=area.querySelector('.guide-ocr'),b=area.querySelector('.guide-words');
  box.hidden=!box.hidden;syncText();
  b.setAttribute('aria-expanded',String(!box.hidden));
  b.textContent=box.hidden?'Tra từ':'Ẩn chữ';
  if(box.hidden||box.dataset.ready)return;
  const [page,top,bottom]=blocks[i][0],id=book.id+'-'+page;
  box.textContent='Đang tải chữ…';
  try{
   const pages=await getReadingText(book);
   if(!area.isConnected)return;
   const rows=pages[page-1].rows;
   const lines=[];
   rows.forEach(([x,y,r,z,score,text],n)=>{
    const mid=(y+z)*3.5;
    if(mid<top||mid>=bottom)return;
    if(!/[\p{L}\p{N}]/u.test(text))return;
    lines.push('<div class="reading-line" data-reading-line="'+n+'"><span class="source-ja" lang="ja">'+readingTokenLine(text)+'</span></div>');
   });
   box.innerHTML='<p class="small muted">'+(lines.length?'Bấm từ để tra, bôi chọn để xem nghĩa theo đoạn. Chữ nhận dạng có thể sai hoặc thiếu.':'Chưa nhận dạng được chữ ở phần này. Hãy đối chiếu hình và bản dịch.')+'</p>'+lines.join('');
   for(const source of box.querySelectorAll('.source-ja')){
    source.dataset.vi=guideMeaning(blocks[i]);
    source.dataset.group=active.id+'-'+i;
    source.dataset.size=lines.length;
   }
   paintLines(box,'reading/'+id);
   box.dataset.ready='1';
   box.onclick=e=>{
    const token=e.target.closest('.reading-token');
    if(!token||!getSelection().isCollapsed)return;
    const row=+token.closest('[data-reading-line]').dataset.readingLine;
    const word=token.textContent,base=token.dataset.base||word;
    const entry=[word,...(contextEntry('reading/'+id,row,word,base)?.slice(1,3)??['','']),base];
    openWordContext(entry,{id:'reading/'+id,row,line:rows[row][5].slice(0,500),position:0},token.dataset.next);
   };
  }catch{box.textContent='Không tải được lớp chữ. Đóng rồi mở Tra từ để thử lại.'}
 }
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const area=b.closest('[data-block]');
  if(b.classList.contains('guide-parallel')){
   const on=b.getAttribute('aria-pressed')!=='true';
   root.querySelectorAll('[data-block]').forEach(a=>setVI(a,on));syncVI();
  }else if(b.classList.contains('guide-text-all')){
   const on=b.getAttribute('aria-pressed')!=='true';
   for(const a of root.querySelectorAll('[data-block]')){
    if(a.querySelector('.guide-ocr').hidden===on)showText(a,+a.dataset.block);
   }
  }else if(b.classList.contains('guide-kana')){
   N3Hub.setKana(!N3Hub.kanaEnabled());
  }else if(b.classList.contains('guide-zoom')){
   const on=root.classList.toggle('guide-large');
   b.textContent=on?'Thu nhỏ':'Phóng to';b.setAttribute('aria-pressed',String(on));
  }else if(b.classList.contains('guide-submit')){
   answerPanel.querySelector('#reading-grade')?.click();
   if(answerPanel.querySelector('#reading-reset'))answerPanel.scrollIntoView({block:'start'});
  }else if(b.classList.contains('guide-results')){
   answerPanel.scrollIntoView({block:'start'});
  }else if(area){
   const i=+area.dataset.block;
   if(b.classList.contains('guide-translate')){setVI(area,b.getAttribute('aria-expanded')!=='true');syncVI()}
   if(b.classList.contains('guide-pin'))pin(i);
   if(b.classList.contains('guide-words'))showText(area,i);
   if(b.dataset.inlineAnswer){
    answerPanel.querySelector('[data-reading-option="'+b.dataset.inlineAnswer+'"]')?.click();
    b.focus({preventScroll:true});
   }
  }
 };
 function render(g){
  const first=!active;
  active=g;blocks=globalThis.N3Guides?.[g.id];
  mode.hidden=!blocks;
  if(!blocks){switchView(false);return}
  let q=-1,part=0;
  root.classList.remove('guide-large');root.classList.toggle('kana-on',N3Hub.kanaEnabled());
  root.innerHTML='<div class="guide-head"><strong>'+safe(g.title)+'</strong><div class="actions">'+
    '<button class="button guide-parallel" aria-pressed="false">Hiện song ngữ</button><button class="button guide-text-all" aria-pressed="false">Tra từ cả bài</button><button class="button guide-kana" aria-pressed="false" title="Cách đọc tự động có thể sai" hidden>Furigana</button><button class="button guide-zoom" aria-pressed="false">Phóng to</button></div></div>'+
    blocks.map((block,i)=>{
     const [[page],text,...options]=block;
     const label=options.length?g.labels[++q]:'Đoạn '+(++part);
     return '<section class="guide-block" data-block="'+i+'"><div class="guide-label"><strong>'+safe(label)+'</strong><small>tr. '+page+'</small></div>'+
      guideImage(book.id,block,label)+'<div class="actions guide-bar">'+
      '<button class="button guide-translate" aria-expanded="false">Dịch</button><button class="button guide-words" aria-expanded="false">Tra từ</button>'+
      '<button class="button guide-pin"></button></div><div class="guide-ocr" hidden></div>'+
      '<div class="guide-vi guide-meaning" lang="vi" hidden>'+safe(text)+'</div>'+
      (options.length?'<div class="guide-options reading-choice">'+options.map((v,j)=>
       '<button class="button" aria-pressed="false" data-inline-answer="'+q+':'+(j+1)+'"><strong>'+(j+1)+'</strong><span class="guide-vi" lang="vi" hidden>'+safe(v)+'</span></button>').join('')+'</div>':'')+'</section>';
    }).join('')+'<div class="actions guide-end"><span role="status"></span><button class="button primary guide-submit">Nộp bài</button><button class="button guide-results">Xem kết quả</button></div>';
  for(const img of root.querySelectorAll('img'))img.onerror=()=>{
   const el=img.closest('.guide-scroll');el.innerHTML='<a class="text-link" target="_blank" rel="noopener">Ảnh chưa tải được · Mở trang PDF</a>';
   el.firstChild.href=readingPdf(book,blocks[+el.closest('[data-block]').dataset.block][0][0]);
  };
  updatePins();
  root.querySelector('.guide-kana').setAttribute('aria-pressed',String(N3Hub.kanaEnabled()));
  const row=new URLSearchParams(location.hash.split('?')[1]).get('row');
  const target=row&&root.querySelector('[data-block="'+(+row-guideStart)+'"]');
  switchView(!first||row===null||!!target);
  if(target)requestAnimationFrame(()=>focusExcerpt(target));
 }
 return (g,record)=>{
  if(!g)return;
  if(g!==active)render(g);
  if(!blocks)return;
  const n=g.answers.filter((answer,i)=>record.submitted?record.answers[i]===answer:record.answers[i]).length;
  root.querySelector('[role=status]').textContent=n+'/'+g.answers.length+(record.submitted?' đúng':' đã chọn');
  const submit=root.querySelector('.guide-submit');
  submit.hidden=record.submitted;submit.disabled=n!==g.answers.length;
  root.querySelector('.guide-results').hidden=!record.submitted;
 };
}
