'use strict';
// Imported material stays in this origin's IndexedDB; only progress is synced.
const N3Local = (() => {
  let promise;
  function db(){
    if(!globalThis.indexedDB)return Promise.reject(Error('IndexedDB không khả dụng'));
    if(!promise)promise=new Promise((resolve,reject)=>{
      const req=indexedDB.open('chokai-personal-material-v1',1);
      req.onupgradeneeded=()=>{for(const name of ['questions','audio'])if(!req.result.objectStoreNames.contains(name))req.result.createObjectStore(name)};
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('Không mở được bộ nhớ'));
      req.onblocked=()=>reject(Error('Hãy đóng tab Chōkai cũ rồi thử lại'));
    }).catch(e=>{promise=null;throw e});
    return promise;
  }
  async function op(store,mode,call){
    const d=await db();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction(store,mode);let result;
      const r=call(tx.objectStore(store));r.onsuccess=()=>{result=r.result};r.onerror=()=>reject(r.error);
      tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Không lưu được'));
    });
  }
  const get=(store,key)=>op(store,'readonly',s=>s.get(key));
  const put=(store,key,value)=>op(store,'readwrite',s=>s.put(value,key));
  const remove=(store,key)=>op(store,'readwrite',s=>s.delete(key));
  function mergeQuestions(previous,added){
    const result={...(previous||{})};
    for(const [index,q] of Object.entries(added)){
      const old=result[index]||{},next={...old,...q};
      for(const key of ['prompt','transcript','translation','furigana','explanation'])if(!q[key]&&old[key])next[key]=old[key];
      if(!q.options.length&&old.options?.length)next.options=old.options;
      if(q.answer===null&&old.answer!=null)next.answer=old.answer;
      if(q.start===null&&old.start!=null){next.start=old.start;next.end=old.end}
      if(next.answer!=null&&next.answer>(next.options.length||N3Engine.slots[+index].choices))throw Error('Đáp án đã lưu không khớp lựa chọn mới ở câu '+(+index+1));
      result[index]=next;
    }
    return result;
  }
  async function importQuestions(raw,period){
    const parsed=N3Engine.normalizeImport(raw,period),d=await db();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction('questions','readwrite'),store=tx.objectStore('questions'),r=store.get(parsed.period);let total=0,error;
      r.onsuccess=()=>{try{const questions=mergeQuestions(r.result?.questions,parsed.questions);total=Object.keys(questions).length;store.put({questions,updatedAt:Date.now()},parsed.period)}catch(e){error=e;tx.abort()}};
      tx.oncomplete=()=>resolve({...parsed,total});tx.onabort=()=>reject(error||tx.error||Error('Không lưu được'));tx.onerror=()=>reject(error||tx.error);
    });
  }
  async function inventory(){
    const rows=[];
    for(const p of pastExamCatalog){
      const [doc,audio]=await Promise.all([get('questions',p.id),get('audio',p.id)]);
      if(!doc&&!audio)continue;
      const questions=Object.values(doc?.questions||{});
      rows.push({period:p.id,questions:questions.length,answers:questions.filter(q=>q.answer!=null).length,audio:Boolean(audio),bytes:audio?.size||0});
    }
    return rows;
  }
  async function importAudio(file,period){
    if(!N3Engine.knownPeriod(period)||!file||file.size<=0||file.size>150*1024*1024)throw Error('Audio phải nhỏ hơn 150 MB.');
    if(!/^audio\//.test(file.type)&&!(/\.(mp3|m4a|aac|wav|ogg|opus|flac|webm)$/i.test(file.name)))throw Error('Chọn tệp audio MP3/M4A/WAV phù hợp.');
    const mime=file.type||(/\.mp3$/i.test(file.name)?'audio/mpeg':/\.m4a$/i.test(file.name)?'audio/mp4':'application/octet-stream');
    await put('audio',period,{blob:new Blob([file],{type:mime}),name:file.name,size:file.size,updatedAt:Date.now()});
  }
  return {get,put,remove,importQuestions,importAudio,inventory,mergeQuestions};
})();
