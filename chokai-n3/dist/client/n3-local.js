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
  async function importQuestions(raw,period){
    const parsed=N3Engine.normalizeImport(raw,period),previous=await get('questions',parsed.period);
    const questions={...(previous?.questions||{}),...parsed.questions};
    await put('questions',parsed.period,{questions,updatedAt:Date.now()});
    return {...parsed,total:Object.keys(questions).length};
  }
  async function importAudio(file,period){
    if(!N3Engine.knownPeriod(period)||!file||file.size<=0||file.size>150*1024*1024)throw Error('Audio phải nhỏ hơn 150 MB.');
    if(!/^audio\//.test(file.type)&&!(/\.(mp3|m4a|aac|wav|ogg|opus|flac|webm)$/i.test(file.name)))throw Error('Chọn tệp audio MP3/M4A/WAV phù hợp.');
    const mime=file.type||(/\.mp3$/i.test(file.name)?'audio/mpeg':/\.m4a$/i.test(file.name)?'audio/mp4':'application/octet-stream');
    await put('audio',period,{blob:new Blob([file],{type:mime}),name:file.name,size:file.size,updatedAt:Date.now()});
  }
  return {get,put,remove,importQuestions,importAudio};
})();
