import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=process.env.CHOKAI_CLIENT||fileURLToPath(new URL('../dist/client/',import.meta.url));
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const js=read('focus.js');
function stubNode() {
  const styles={}, attributes=new Map(), classes=new Set();
  return {
    hidden:false,textContent:'',style:styles,isConnected:true,attributes,
    classList:{add:n=>classes.add(n),remove:n=>classes.delete(n),toggle:(n,yes)=>yes?classes.add(n):classes.delete(n),contains:n=>classes.has(n)},
    setAttribute:(k,v)=>attributes.set(k,v),getAttribute:k=>attributes.get(k),
    append(){},remove(){this.isConnected=false},prepend(){},firstElementChild:{style:{}}
  };
}
const json=o=>JSON.parse(JSON.stringify(o));
function harness(){
  const storage=new Map(), nodes=new Map(), bar=stubNode(), root=stubNode(), timers=new Map(), listeners=new Map();
  bar.querySelector=s=>{if(!nodes.has(s))nodes.set(s,stubNode());return nodes.get(s)};
  let now=0, id=0, modal=false, media=false;
  const doc={hidden:false,body:stubNode(),createElement:()=>bar,querySelector:s=>s==='dialog[open]'?(modal?{}:null):stubNode(),
    addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)};
  const context=vm.createContext({
    document:doc,window:{addEventListener(){}},location:{hash:''},performance:{now:()=>now},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    setInterval:fn=>{timers.set(++id,fn);return id},clearInterval:k=>timers.delete(k),
    setTimeout(){},clearTimeout(){},console,URLSearchParams,Intl,TextEncoder,TextDecoder,fetch:()=>Promise.reject(Error('test')),
  });
  vm.runInContext(js,context);
  const api=vm.runInContext('N3Focus',context);
  const tick=(ms,step=200)=>{for(let remaining=ms;remaining>0;remaining-=step){now+=Math.min(step,remaining);for(const fn of [...timers.values()])fn()}};
  const mount=()=>api.mount(root,{blocked:()=>media});
  return {api,doc,root,bar,storage,nodes,timers,tick,mount,context,showDialog:v=>modal=v,playing:v=>media=v};
}
test('focus default is disabled, needs fresh user selection, and can be enabled',()=>{
 const h=harness(), f=h.mount();let calls=0;
 f.choose(true,()=>calls++);h.tick(4000);assert.equal(calls,0);
 h.nodes.get('.focus-switch').onclick();assert.equal(f.enabled,true);
 h.tick(4000);assert.equal(calls,0);
 f.choose(true,()=>calls++);h.tick(2800);assert.equal(calls,0);h.tick(200);assert.equal(calls,1);
 h.tick(4000);assert.equal(calls,1);
});
test('incomplete selection, hold and turning off cancel auto-submit',()=>{
 const h=harness(),f=h.mount();let calls=0;h.nodes.get('.focus-switch').onclick();
 f.choose(true,()=>calls++);h.tick(1000);f.choose(false,()=>calls++);h.tick(4000);assert.equal(calls,0);
 f.choose(true,()=>calls++);h.nodes.get('.focus-hold').onclick();h.tick(4000);assert.equal(calls,0);
 f.choose(true,()=>calls++);h.nodes.get('.focus-switch').onclick();h.tick(4000);assert.equal(calls,0);
});
test('second choice restarts 3s; pause/resume and media/dialog/hidden protect countdown',()=>{
 const h=harness(),f=h.mount();let calls=0;h.nodes.get('.focus-switch').onclick();
 f.choose(true,()=>calls++);h.tick(2000);f.choose(true,()=>calls++);h.tick(1000);
 h.nodes.get('.focus-pause').onclick();h.tick(6000);assert.equal(calls,0);
 h.nodes.get('.focus-pause').onclick();h.playing(true);h.tick(5000);h.playing(false);
 h.showDialog(true);h.tick(5000);h.showDialog(false);
 h.doc.hidden=true;h.tick(5000);h.doc.hidden=false;assert.equal(calls,0);
 h.tick(1800);assert.equal(calls,0);h.tick(200);assert.equal(calls,1);
});
test('review waits 10 seconds, next-now works, no next at end, and navigation disposes',()=>{
 const h=harness(),f=h.mount();let calls=0;h.nodes.get('.focus-switch').onclick();
 f.graded(()=>calls++,'test');h.tick(9800);assert.equal(calls,0);h.tick(200);assert.equal(calls,1);
 f.graded(()=>calls++,'test');h.nodes.get('.focus-now').onclick();assert.equal(calls,2);
 f.graded(null,'test');h.tick(12000);assert.equal(calls,2);
 f.graded(()=>calls++,'test');h.api.stop();h.tick(12000);assert.equal(calls,2);assert.equal(h.timers.size,0);
});
test('background jump is capped and settings do not restore a job',()=>{
 const h=harness(),f=h.mount();let calls=0;h.nodes.get('.focus-switch').onclick();
 f.choose(true,()=>calls++);h.tick(10000,10000);assert.equal(calls,0);
 h.api.stop();h.bar.isConnected=true;
 const reopened=h.mount();assert.equal(reopened.enabled,true);h.tick(5000);assert.equal(calls,0);
});
test('choice metrics separate first and final results, ignore same selection and sanitize',()=>{
 const {api}=harness();
 let metrics=api.track(undefined,[null,null],[2,null],2,true);
 metrics=api.track(metrics,[2,null],[1,null],2,true);
 metrics=api.track(metrics,[1,null],[1,3],2,true);
 metrics=api.track(metrics,[1,3],[1,3],2,true);
 assert.deepEqual(json(metrics),{first:[2,3],changes:[1,0]});
 assert.match(api.summary(metrics,[1,3],[1,4]),/Lần đầu 0\/2 đúng · Cuối 1\/2 đúng · Đổi 1 lần/);
 assert.equal(api.track(undefined,[null],[1],1,false),undefined);
 assert.equal(api.clean({first:[null],changes:[99]},1,Number.isInteger),undefined);
 assert.deepEqual(json(api.clean({first:[0,1,99],changes:[-1,1001,'x']},3,n=>Number.isInteger(n)&&n>=0&&n<4)),{first:[0,1,null],changes:[0,999,0]});
});
test('all 403 graded reading questions across three books support focus tracking',()=>{
 const h=harness();vm.runInContext(read('reading-answer-key.js'),h.context);
 const groups=vm.runInContext('Object.values(readingAnswerKey)',h.context);
 const count={shin:0,sou:0,speed:0};
 for(const g of groups){
   const {answers,id}=g;count[id.split('-')[0]]+=answers.length;
   let saved, before=Array(answers.length).fill(null);
   answers.forEach((answer,i)=>{const next=[...before];next[i]=answer;saved=h.api.track(saved,before,next,answers.length,true);before=next;});
   assert.match(h.api.summary(saved,before,answers),new RegExp('Lần đầu '+answers.length+'/'+answers.length+' đúng'));
 }
 assert.equal(Object.values(count).reduce((a,n)=>a+n,0),403);
 assert.ok(Object.values(count).every(n=>n>0));
});
test('sync model preserves choice metrics with existing progress and accepts old records',async()=>{
 const {flattenProgress,expandProgress,progressChanges,applyProgress}=await import('file://'+path.resolve(dir,'progress-model.mjs'));
 const old={version:1,readings:{'shin-22':{answers:[null],submitted:false}},sessions:{}};
 const next={...old,readings:{'shin-22':{answers:[1],submitted:false,focus:{first:[1],changes:[0]}}}};
 const base=flattenProgress(old),updated=flattenProgress(next);
 const result=expandProgress(applyProgress(base,{changes:progressChanges(base,updated)}));
 assert.deepEqual(result.readings['shin-22'],next.readings['shin-22']);
 assert.deepEqual(expandProgress(base).readings['shin-22'],old.readings['shin-22']);
});
test('full script ordering resolves globals, reading groups, guided practice and mocks',()=>{
 const h=harness();
 // The app installs browser handlers but do not start real network or navigation.
 h.context.document.body.append=()=>{};
 const names=[...read('index.html').matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
 const fresh=vm.createContext({...h.context});
 // Avoid re-declaring N3Focus in the original context.
 for(const name of names){
   let source=read(name);
   if(name==='app.js')source=source.replace(/\nstart\(\);\s*$/,'\n');
   vm.runInContext(source,fresh,{filename:name});
 }
 const data=vm.runInContext('({books:readingBooks.length,questions:Object.values(readingAnswerKey).reduce((n,g)=>n+g.answers.length,0),lessons:lessons.length,guided:Object.values(shinPracticeChapters).flatMap(c=>c.exercises).filter(e=>e.items.every(i=>i.options&&!i.fields&&!i.selfReview)).length,mocks:Object.keys(speedMockData).length})',fresh);
 assert.equal(data.books,3);assert.equal(data.questions,403);assert.ok(data.lessons>0);assert.ok(data.guided>0);assert.ok(data.mocks>0);
});
