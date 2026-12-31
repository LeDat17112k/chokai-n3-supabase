import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath,pathToFileURL} from 'node:url';
const dir=process.env.CHOKAI_CLIENT||fileURLToPath(new URL('../dist/client/',import.meta.url));
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const json=x=>JSON.parse(JSON.stringify(x));
function engine(){
 const c=vm.createContext({});for(const n of ['past-exam-data.js','n3-engine.js'])vm.runInContext(read(n),c);
 return {c,e:vm.runInContext('N3Engine',c),data:vm.runInContext('pastExamCatalog',c)};
}
test('catalog has stable 33 periods, 32 listening periods, 896 reference slots and 111 supplied markers',()=>{
 const {e,data}=engine();
 assert.equal(data.length,33);assert.ok(data.every(x=>Object.keys(x).every(k=>["id","label","answerOnly","markers"].includes(k))));assert.equal(new Set(data.map(x=>x.id)).size,33);
 const ready=data.filter(x=>!x.answerOnly);assert.equal(ready.length,32);assert.equal(ready.length*e.slots.length,896);
 assert.equal(data.flatMap(x=>x.markers||[]).filter(Number.isFinite).length,111);
 assert.deepEqual(json(e.parts.map(p=>p.count)),[6,6,3,4,9]);
 assert.equal(e.parseKey('2026-07:27').index,27);assert.equal(e.parseKey('2026-07:28'),null);assert.equal(e.parseKey('2020-07:0'),null);
});
test('import validates numbering, answer, options and timestamps, rejects duplicates without guessing',()=>{
 const {e}=engine();
 const good=e.normalizeImport({period:'2021-12',questions:[{part:1,number:1,answer:2,options:['a','b'],start:10,end:12,transcript:'日本語',translation:'Nghĩa'}]});
 assert.equal(good.questions[0].answer,2);assert.equal(good.questions[0].start,10);
 assert.equal(good.questions[0].translation,'Nghĩa');
 const noEnd=e.normalizeImport({period:'2021-12',questions:[{index:0,start:3}]});
 assert.equal(noEnd.questions[0].end,null);assert.equal(noEnd.warnings.length,1);
 for(const q of [{index:28},{index:0,answer:9},{index:0,options:['a']},{index:0,options:['a','b','c','d','e']},{index:0,start:5,end:4},{index:0,start:'5'},{index:0,end:20}]){
   assert.throws(()=>e.normalizeImport({period:'2021-12',questions:[q]}));
 }
 assert.throws(()=>e.normalizeImport({period:'2020-07',questions:[]}));
 assert.throws(()=>e.normalizeImport({period:'2021-12',questions:[{index:0},{part:1,number:1}]}));
});
test('progress marks are independent of graded score, and duplicate/invalid data is sanitized',()=>{
 const {e}=engine(),key=e.slotKey('2021-12',0),second=e.slotKey('2021-12',1);
 const x=e.cleanExamRecords({[key]:{status:'known',selected:2,key:2,submitted:true},[second]:{status:'review',selected:3,submitted:true},'bad':{status:'known'}});
 assert.equal(x[key].submitted,true);assert.equal(x[second].submitted,false);
 assert.deepEqual(json(e.periodCounts(x,'2021-12')),{known:1,review:1,graded:1,correct:1});
 assert.deepEqual(json(e.cleanReviewSchedule({'reading:shin-22:0':{repeats:999,due:-1}})),{'reading:shin-22:0':{due:0,updatedAt:0,repeats:99}});
 assert.deepEqual(json(e.cleanQualityFlags({'reading:shin-22':{type:'kana'},bad:{type:'pdf'}})),{'reading:shin-22':{type:'kana',active:true,updatedAt:0}});
});
test('review due intervals are 1,3,7,14,30 days and reset correctly',()=>{
 const {e}=engine(),now=1000000000000,day=86400000;
 const item={id:'reading:shin-22:0',correct:false};
 let rec;
 for(const d of [1,3,7,14,30,30]){
  rec=e.reviewAction(rec,true,now);assert.equal(rec.due,now+d*day);
  assert.equal(e.reviewDue(item,{[item.id]:rec},now),false);
  assert.equal(e.reviewDue(item,{[item.id]:rec},now+d*day),true);
 }
 assert.equal(e.reviewAction(rec,false,now).due,now);
 assert.equal(e.reviewDue({...item,correct:true},{},now),false);
 assert.equal(e.nextQuestion([0,2,5],2,1),5);
 assert.equal(e.nextQuestion([0,2,5],5,1,true),0);
 assert.equal(e.nextQuestion([],0),null);
});
test('analytics counts only real graded records, handles blank categories and first-vs-final',()=>{
 const {e}=engine();
 const rows=e.summarize([{type:'A',correct:true,firstCorrect:false,changes:1},{type:'A',correct:false},{type:'A',correct:null},{type:'B',correct:null}],x=>x.type);
 assert.deepEqual(json(rows[0]),{name:'A',total:3,graded:2,correct:1,wrong:1,first:1,firstCorrect:0,changes:1,accuracy:50});
 assert.equal(rows[1].accuracy,null);
});
test('simulation retains reading groups, uses unique refs, changes sections by deadline and never counts blanks as correct',()=>{
 const {e}=engine(),now=1700000000000;
 const groups=Array.from({length:15},(_,i)=>({id:'shin-'+(i+1),answers:[1,2]})),ls=Array.from({length:30},(_,i)=>({id:'lesson-'+i}));
 const s=e.makeSimulation('mini',groups,ls,now,()=>.42);
 assert.equal(s.sections[0].length,12);assert.equal(s.sections[1].length,10);assert.equal(new Set(s.sections.flat()).size,22);
 assert.equal(s.deadline,now+20*60000);
 const next=e.advanceSimulation(s,now+200);assert.equal(next.section,1);assert.equal(next.deadline,now+200+15*60000);
 const result=e.advanceSimulation(next,now+300);assert.equal(result.finished,true);assert.equal(result.deadline,0);
 const score=e.simulationScore({...s,answers:{[s.sections[0][0]]:1}},()=>1);assert.equal(score.correct,1);assert.equal(score.answered,1);assert.equal(score.total,22);
 const cleaned=e.cleanSimulations({'sim-1700000000000-test':s},()=>true);
 assert.equal(Object.keys(cleaned).length,1);
 assert.equal(Object.keys(e.cleanSimulations({'sim-1700000000000-test':{...s,sections:[[s.sections[0][0],s.sections[0][0]],s.sections[1]]}},()=>true)).length,0);
});
test('new progress namespaces roundtrip through existing Supabase merge and preserve older progress',async()=>{
 const model=await import(pathToFileURL(path.join(dir,'progress-model.mjs')));
 const old={version:1,readings:{'shin-22':{answers:[1],submitted:true}},words:[]};
 const newState={...old,examQuestions:{'2021-12:0':{selected:2,status:'review'}},reviewSchedule:{'reading:shin-22:0':{due:10}},qualityFlags:{'reading:shin-22':{active:true,type:'ocr'}},simulations:{'sim-1700000000000-x':{section:1}}};
 const before=model.flattenProgress(old),after=model.flattenProgress(newState);
 assert.equal(model.progressChanges(before,after).length,4);
 const result=model.expandProgress(model.applyProgress(before,{changes:model.progressChanges(before,after)}));
 assert.deepEqual(result.readings,old.readings);assert.deepEqual(result.examQuestions,newState.examQuestions);assert.deepEqual(result.reviewSchedule,newState.reviewSchedule);assert.deepEqual(result.qualityFlags,newState.qualityFlags);assert.deepEqual(result.simulations,newState.simulations);
 assert.equal(model.progressRecordKey('examQuestions:__proto__'),false);
});
test('all OCR pages and grading references have structural inventory; guides and legacy data distinguish status',()=>{
 const c=vm.createContext({});for(const n of ['reading-catalog.js','reading-answer-key.js','reading-reviewed.js','reading-guides.js','phase5-data.js','quality-audit.js'])vm.runInContext(read(n),c);
 const {audit,books,keys,vi}=vm.runInContext('({audit:qualityAudit,books:readingBooks,keys:readingAnswerKey,vi:N3Vietnamese})',c);
 assert.equal(audit.pages,458);assert.equal(audit.groups,183);assert.equal(audit.questions,403);
 let total=0;
 for(const b of books){const pages=JSON.parse(read('reading/'+b.id+'-text.json'));assert.equal(pages.length,b.pages);total+=pages.length;
   const item=audit.books.find(x=>x.id===b.id);assert.equal(item.ocr,pages.filter(x=>x.rows?.length).length);
   assert.equal(item.refs,item.questions);
 }
 assert.equal(total,458);
 for(const g of Object.values(keys)){assert.equal(vi.refs[g.id].length,g.answers.length);g.answers.forEach(n=>assert.ok(n>=1&&n<=4));}
});
function appContext(){
 const stub={hidden:false,textContent:'',classList:{add(){},remove(){},toggle(){}},append(){},setAttribute(){},addEventListener(){},querySelector(){return stub},querySelectorAll(){return []}};
 const localStorage={getItem:()=>null,setItem(){}};
 const document={querySelector:()=>({...stub}),body:stub,createElement:()=>({...stub}),addEventListener(){},querySelectorAll:()=>[]};
 const ctx=vm.createContext({document,window:{addEventListener(){}},URLSearchParams,URL,Blob,Intl,TextEncoder,TextDecoder,console,localStorage,location:{hash:''},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}});
 for(const m of read('index.html').matchAll(/<script src="([^"?]+)/g)){
   let source=read(m[1]);if(m[1]==='app.js')source=source.replace(/\nstart\(\);\s*$/,'\n');
   vm.runInContext(source,ctx,{filename:m[1]});
 }
 return ctx;
}
test('full existing app script order, new routes, safe links, legacy state and integration render',()=>{
 const c=appContext();
 const routes=vm.runInContext('N3Hub.routes',c);
 for(const route of routes){
   const html=vm.runInContext('N3Hub.renderPage('+JSON.stringify(route)+')',c);
   assert.ok(html.includes('<h1>')||html.includes('page-head'),route);
   assert.ok(!html.includes('[object Object]'),route);
 }
 const exam=vm.runInContext('N3Hub.renderPage("exams","2021-12")',c);
 assert.match(exam,/Nhập tài liệu riêng/);assert.match(exam,/past-audio/);
 const result=vm.runInContext('({all:N3Hub.allQuestions().length,home:home(),valid:validateBackup({version:1,sessions:{},words:[],marks:[]})})',c);
 assert.ok(result.all>600);assert.match(result.home,/Kho đề 2010–2026/);
 for(const key of ['examQuestions','reviewSchedule','qualityFlags','simulations'])assert.deepEqual(json(result.valid[key]),{});
 const states=vm.runInContext('state.readings["shin-22"]={answers:[2],submitted:true}; N3Hub.allQuestions().filter(x=>x.id==="reading:shin-22:0")',c);
 assert.equal(states.length,1);assert.equal(states[0].correct,false);assert.match(states[0].href,/focusq=0/);
});
function swContext(){
 const listeners={};
 const c=vm.createContext({self:{addEventListener:(k,fn)=>listeners[k]=fn,location:{origin:'https://example.test'}},URL,Request,Response,Headers,Blob,console});
 vm.runInContext(read('sw.js'),c);
 return {c,listeners};
}
test('service worker includes every versioned script and excludes all API routes',()=>{
 const {c,listeners}=swContext();
 const core=vm.runInContext('CORE',c);assert.ok(core.length>=55);
 for(const f of core)assert.ok(fs.existsSync(path.join(dir,f.split('?')[0])),f);
 for(const m of read('index.html').matchAll(/<script src="([^"]+)"/g))assert.ok(core.includes('./'+m[1]),m[1]);
 assert.equal(core.some(x=>x.includes('/api/')),false);
 for(const [url,method] of [['https://example.test/api/session','GET'],['https://example.test/api/progress','POST'],['https://youtube.com/a','GET']]){
  let intercepted=false;listeners.fetch({request:{url,method,mode:'cors'},respondWith(){intercepted=true}});assert.equal(intercepted,false);
 }
});
test('byte range supports Safari prefix, open-ended and suffix ranges + invalid bounds',async()=>{
 const {c}=swContext(),bounds=vm.runInContext('rangeBounds',c),slice=vm.runInContext('sliceRange',c);
 assert.deepEqual(json(bounds('bytes=0-1',10)),{a:0,b:1});assert.deepEqual(json(bounds('bytes=3-',10)),{a:3,b:9});assert.deepEqual(json(bounds('bytes=-2',10)),{a:8,b:9});
 assert.equal(bounds('bytes=10-',10),null);assert.equal(bounds('bytes=3-2',10),null);assert.equal(bounds('bytes=0-1,4-5',10),null);
 const response=await slice(new Response('abcdefghij',{headers:{'content-type':'audio/mpeg'}}),'bytes=2-4');
 assert.equal(response.status,206);assert.equal(response.headers.get('content-range'),'bytes 2-4/10');assert.equal(await response.text(),'cde');
 const bad=await slice(new Response('abc'),'bytes=6-');assert.equal(bad.status,416);assert.equal(bad.headers.get('content-range'),'bytes */3');
});
test('offline pack inventory has non-overlapping paths, totals, all three books, no external URLs',()=>{
 const c=vm.createContext({});vm.runInContext(read('offline-packs.js'),c);
 const packs=vm.runInContext('offlinePacks',c),seen=new Set;
 assert.equal(packs.length,7);
 for(const p of packs){assert.ok(p.files.length>0);assert.equal(p.bytes,p.files.reduce((n,x)=>n+x.size,0));for(const f of p.files){assert.equal(seen.has(f.path),false);seen.add(f.path);assert.ok(!/^https?:|^\/api\//.test(f.path));assert.ok(f.size>=0)}}
 assert.ok(seen.size>1000);
});
