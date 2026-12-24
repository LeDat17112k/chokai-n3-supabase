'use strict';
// The paper page number and storage ID can differ. Look up by physical page for text,
// by stable exercise ID and question for answer references. Never reindex progress.
const bilingual = (() => {
 const data=globalThis.N3Vietnamese || {pages:{},speech:{},refs:{},notes:{}};
 const rowIndex=new Map();
 for(const [page,groups] of Object.entries(data.pages)){
  const rows=[];
  for(const [ix,vi,mode] of groups){
   const entry={vi,mode,first:ix[0],last:ix[ix.length-1]};
   for(const i of ix)rows[i]=entry;
  }
  rowIndex.set(page,rows);
 }
 function lookup(id,row,ja){
  if(id.startsWith('reading/'))return guideEntries.get(id.slice(8))?.[row]??rowIndex.get(id.slice(8))?.[row];
  const line=data.dialog?.[id]?.[row];
  return line?{vi:line}:speech(ja);
 }
 function speech(ja){
  if(typeof ja!=='string')return;
  const item=data.speech[ja.trim()];
  if(Array.isArray(item))return {vi:item[0],mode:item[1]};
 }
 function label(e){
  const kind=e.mode===1?'Bản nháp máy · có thể sai nghĩa':e.mode===2?'Nghĩa từ điển':e.mode===3?'Nghĩa cả đoạn':'';
  const range=e.last>e.first?'Dòng '+(e.first+1)+'–'+(e.last+1):'';
  return [range,kind].filter(Boolean).join(' · ');
 }
 function credit(){
  return '<details class="vi-credit"><summary>Về bản dịch</summary><p>Bản dịch có sẵn trong bài. Các dòng ghi “Dịch máy” có thể sai nghĩa, tên riêng hoặc số liệu. Hãy đối chiếu với bản in và âm thanh gốc. Dòng chưa có bản dịch dùng chức năng dịch của trình duyệt nếu có.</p><small>NLLB-200 distilled 600M · Meta AI · <a href="https://huggingface.co/facebook/nllb-200-distilled-600M" target="_blank" rel="noopener">Thông tin mô hình</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a></small></details>';
 }
 function audio(item){
  if(!item)return '';
  const lines=Array.isArray(item)?item:[item.context,item.prompt,item.statement,item.heard,item.excerpt,item.modelAnswer,...(item.options||[]),item.answer];
  let output='';
  for(const ja of new Set(lines)){
   const e=speech(ja);
   if(!e)continue;
   output+='<div class="vi-pair"><div lang="ja">'+safe(ja)+'</div><div lang="vi">'+(label(e)?'<small>'+label(e)+'</small>':'')+safe(e.vi)+'</div></div>';
  }
  return output?'<details class="vi-review"><summary>Đối chiếu Nhật – Việt</summary>'+output+credit()+'</details>':'';
 }
 function answer(g,i){
  const book=g.id.split('-')[0],ref=data.refs[g.id]?.[i];
  if(!ref)return '';
  const [page,x,y,w,h]=ref,src='reading/pages/'+book+'-'+page+'.webp';
  const note=data.notes[g.id]?.[i];
  const caption=note?'Vì sao chọn '+g.answers[i]+'?':book==='shin'?'Lời giải gốc':book==='sou'?'Đáp án ngày học':'Bảng đáp án';
  return '<details class="vi-review vi-key"><summary>'+caption+' · tr. '+page+'</summary>'+
   (note?'<p>'+safe(note)+'</p>':'')+
   '<a class="vi-source" href="'+src+'" target="_blank" rel="noopener" style="aspect-ratio:'+w+' / '+(h*1.42)+'"><img loading="lazy" alt="'+caption+' trang '+page+'" src="'+src+'" style="width:'+10000/w+'%;height:'+10000/h+'%;left:'+(-100*x/w)+'%;top:'+(-100*y/h)+'%"></a>'+
   '<div class="actions"><a class="text-link small" target="_blank" rel="noopener" href="#reading/'+book+'-'+page+'?row='+ref[5]+'">Mở trang '+page+'</a><a class="text-link small" href="'+src+'" target="_blank" rel="noopener">Phóng to ↗</a></div></details>';
 }
 function option(lesson,i){
  const quick=/^speed-(speech|response)-(\d+)$/.exec(lesson.id);
  const text=quick&&(quick[1]==='speech'?speechVI:responseVI)[Number(quick[2])-1]?.split('|')[i+1];
  const e=text?{vi:text}:speech(lesson.options[i]);
  if(!e)return '';
  return '<span class="vi-option" lang="vi">'+(label(e)?'<small>'+label(e)+'</small>':'')+safe(e.vi)+'</span>';
 }
 return {option,lookup,speech,label,credit,audio,answer,hasPage:id=>rowIndex.has(id.slice(8))};
})();
