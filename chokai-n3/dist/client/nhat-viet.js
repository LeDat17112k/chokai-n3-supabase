'use strict';
const nhatViet = (() => {
  const path = 'nhat-viet-v1.bin';
  const cacheKey = 'chokai-lexicon-v1';
  const encoder = new TextEncoder();
  const recent = new Map();
  let loading, forms, blocks, stored = false;
  const get = (map,key) => Object.hasOwn(map,key) ? map[key] : null;
  function unpack(bytes) {
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  }
  async function parse(buffer) {
    const view = new DataView(buffer);
    let offset = 129*4;
    const list = Array.from({length:129},(_,i)=>{
      const size = view.getUint32(i*4,true);
      const bytes = new Uint8Array(buffer,offset,size);
      offset += size;
      return bytes;
    });
    if (offset !== buffer.byteLength) throw Error('dictionary');
    forms = await unpack(list.shift());
    blocks = list;
  }
  async function init() {
    let cache;
    try {
      cache = await caches.open(cacheKey);
      const saved = await cache.match(path);
      if (saved) { await parse(await saved.arrayBuffer()); stored=true; return; }
    } catch {}
    const response = await fetch(path);
    if (!response.ok) throw Error('dictionary');
    const bytes = await response.arrayBuffer();
    await parse(bytes);
    try { if (cache) { await cache.put(path,new Response(bytes)); stored=true; } } catch {}
  }
  function load() {
    if (!loading) loading=init().catch(error=>{loading=null; throw error;});
    return loading;
  }
  async function find(word) {
    let key=0;
    for (const c of encoder.encode(word)) key=(key*31+c)%128;
    if (!recent.has(key)) {
      if (recent.size>=8) recent.delete(recent.keys().next().value);
      recent.set(key,unpack(blocks[key]));
    }
    const value=get(await recent.get(key),word);
    return value && {root:word,reading:value[0],pos:value[1],meaning:value[2]};
  }
  async function lookup(surface,following='') {
    await load();
    const word=surface.normalize('NFKC').trim();
    const root=get(forms,word);
    const inflected=!/^(だれ|いっしょ|みんな|は|に|が|で|の|と|を|こと|ため|とき|もの|よう|から|まで|です|ます|ある|なる|いる|する|ごみ|あと)$/.test(word) && /^(ま[すせし]|たい|て|で|た|だ|ない|なかっ|れば|よう|る|られ|させ|ず|くて)/u.test(following);
    const candidates=inflected && root ? [root,word] : [word,root];
    const stem=word.replace(/(ませんでした|ましょう|ました|ません|ます|なかった|ない|ている|でいる|ていた|でいた|た|だ|て|で)$/u,'');
    if(stem && stem!==word)candidates.push(get(forms,stem),stem+'る');
    for (const candidate of new Set(candidates.filter(Boolean))) {
      const match=await find(candidate);
      if(match)return match;
    }
    return null;
  }
  load().catch(()=>{});
  return {lookup,stored:()=>stored};
})();
