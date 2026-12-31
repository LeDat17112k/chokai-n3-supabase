import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath,pathToFileURL} from 'node:url';
const dir=process.env.CHOKAI_CLIENT||fileURLToPath(new URL('../dist/client/',import.meta.url));
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const plain=x=>JSON.parse(JSON.stringify(x));
function ctx(){const c=vm.createContext({Blob,URL,URLSearchParams,console});for(const f of ['past-exam-data.js','n3-engine.js','n3-local.js','n3-next.js'])vm.runInContext(read(f),c);return {c,e:vm.runInContext('N3Engine',c),n:vm.runInContext('N3Next',c),local:vm.runInContext('N3Local',c)}}
const q=(id,type,href,correct)=>({id,type,href,correct,title:id,book:'N3'});
const source=[
 q('lesson:a','Nghe','#lesson/a',false),q('lesson:b','Nghe','#lesson/b',null),
 q('reading:shin-22:0','Đọc','#reading/shin-10?exercise=shin-22&focusq=0',false),
 q('reading:shin-22:1','Đọc','#reading/shin-10?exercise=shin-22&focusq=1',false),
 q('reading:sou-2:0','Đọc','#reading/sou-8?exercise=sou-2&focusq=0',null),
 q('mock:speed-1:0','Nghe','#mock/speed-1?focusq=0',null),
 q('past:2019-12:0','Nghe','#exams/2019-12?q=0',null)
];
test('daily plan prioritizes due review, mixes skills, deduplicates grouped tasks and does not assign placeholders or full mock',()=>{
 const {n}=ctx(),p=n.makePlan(source,{},20,1700000000000);assert.equal(p.tasks.length,4);
 const ids=p.tasks.map(x=>x.id);assert.ok(ids.includes('lesson:a'));assert.ok(ids.includes('reading:shin-22:0'));assert.ok(!ids.includes('reading:shin-22:1'));assert.ok(ids.includes('lesson:b'));assert.ok(ids.includes('reading:sou-2:0'));assert.ok(!ids.some(x=>x.startsWith('mock:')||x.startsWith('past:')));
 assert.equal(p.tasks[0].reason,'review');assert.equal(p.tasks[1].reason,'review');assert.equal(n.makePlan(source,{},10).tasks.length,3);
 assert.equal(n.routeKey('#reading/shin-10?exercise=shin-22&focusq=2'),'#reading/shin-10?exercise=shin-22');
 assert.equal(n.matchTask(p,'#reading/shin-10?exercise=shin-22',new Map(source.map(x=>[x.id,x]))).id,'reading:shin-22:0');
 assert.ok(!n.matchTask(p,'#reading/shin-10?exercise=another',new Map(source.map(x=>[x.id,x]))));
});
test('daily plan statuses distinguish studied and skipped, links derived from known source, invalid backups sanitized',()=>{
 const {n}=ctx(),p=n.makePlan(source,{},10,1700000000000),one=p.tasks[0].id,two=p.tasks[1].id;
 const done=n.complete(n.complete(p,one,'studied'),two,'skipped');assert.deepEqual(plain(n.progress(done)),{total:3,studied:1,skipped:1});assert.equal(n.remaining(done).length,1);
 const clean=n.cleanPlans({'2026-12-31':{...done,tasks:[...done.tasks,{id:'javascript:alert(1)'},{id:one}],results:{...done.results,garbage:{status:'studied'}}},bad:done});
 assert.equal(Object.keys(clean).length,1);assert.equal(clean['2026-12-31'].tasks.length,3);assert.equal(Object.keys(clean['2026-12-31'].results).length,2);assert.equal(n.complete(done,'missing','studied'),done);
});
test('tracked mistake stays due after retry is reset and returns after successful retake according to schedule',()=>{
 const {n,e}=ctx(),time=1700000000000,day=86400000,item=source[0],schedule={};
 n.track([item],schedule,time);assert.equal(schedule[item.id].lastResult,false);assert.ok(e.reviewDue({...item,correct:null},schedule,time));
 n.track([{...item,correct:true}],schedule,time+1000);assert.equal(schedule[item.id].repeats,1);assert.ok(!e.reviewDue({...item,correct:true},schedule,time+1000));assert.ok(e.reviewDue({...item,correct:true},schedule,time+1000+day));
 const previous=JSON.stringify(schedule);n.track([{...item,correct:true}],schedule,time+5*day);assert.equal(JSON.stringify(schedule),previous);
 n.track([item],schedule,time+5*day);assert.equal(schedule[item.id].repeats,0);assert.ok(e.reviewDue(item,schedule,time+5*day));
 const clean=e.cleanReviewSchedule(schedule);assert.equal(clean[item.id].lastResult,false);
});
test('manual future schedule is not double-advanced and self-rated past content not treated as a grade',()=>{
 const {n,e}=ctx(),time=1700000000000,item=source[0],s={};n.track([item],s,time);s[item.id]=e.reviewAction(s[item.id],true,time);
 const due=s[item.id].due;n.track([{...item,correct:true}],s,time+500);assert.equal(s[item.id].due,due);assert.equal(s[item.id].repeats,1);
 n.track([{id:'past:2019-12:0',selfRated:true,correct:false}],s,time);assert.ok(!s['past:2019-12:0']);
});
test('multiple files require explicit period, reject duplicate audio and mismatched JSON names',async()=>{
 const {n}=ctx();assert.equal(n.audioPeriod('N3-2019-12.mp3'),'2019-12');assert.equal(n.audioPeriod('2020-07.mp3'),null);assert.equal(n.audioPeriod('2019-12-2021-07.mp3'),null);assert.equal(n.audioPeriod('19-12.mp3'),null);
 const file=(name,raw)=>({name,size:100,text:async()=>JSON.stringify(raw)});
 const rows=await n.inspectFiles([file('N3-2019-12.mp3'),file('2019_12.m4a'),file('19-12.mp3'),file('2021-07.json',{period:'2019-12',questions:[]}),file('document.json',{period:'2019-07',questions:[{index:0,answer:2}]}),file('archive.zip')]);
 assert.ok(rows.slice(0,4).every(x=>x.error));assert.equal(rows[4].period,'2019-07');assert.equal(rows[4].count,1);assert.ok(rows[5].error);
});
test('partial JSON updates preserve imported translations, answer and timing; conflicting options are rejected',()=>{
 const {e,local}=ctx(),base=e.normalizeImport({period:'2019-12',questions:[{index:0,options:['a','b','c','d'],answer:4,start:6,end:12,transcript:'日本語',translation:'Nghĩa'}]}).questions;
 const added=e.normalizeImport({period:'2019-12',questions:[{index:0,translation:'Mới'}]}).questions;
 const merged=local.mergeQuestions(base,added);assert.equal(merged[0].answer,4);assert.equal(merged[0].start,6);assert.equal(merged[0].transcript,'日本語');assert.equal(merged[0].translation,'Mới');
 const collision=e.normalizeImport({period:'2019-12',questions:[{index:0,options:['a','b']}]}).questions;assert.throws(()=>local.mergeQuestions(base,collision));
 const timing=e.normalizeImport({period:'2019-12',questions:[{index:0,start:20}]}).questions;assert.equal(local.mergeQuestions(base,timing)[0].end,null);
});
test('daily plans sync with existing schema without dropping legacy study data',async()=>{
 const {n}=ctx(),p=n.makePlan(source,{},10),model=await import(pathToFileURL(path.join(dir,'progress-model.mjs')));
 const key='2026-12-31',start={dailyPlans:{[key]:p},readings:{'shin-22':{submitted:true,answers:[1]}},sessions:{a:{position:2}}};
 const records=model.flattenProgress(start);assert.ok(model.progressRecordKey('dailyPlans:'+key));assert.deepEqual(plain(model.expandProgress(records).dailyPlans[key]),plain(p));
 const completed=n.complete(p,p.tasks[0].id,'studied'),updated=model.applyProgress(records,{changes:[[('dailyPlans:'+key),p,completed]]});
 assert.equal(model.expandProgress(updated).dailyPlans[key].results[p.tasks[0].id].status,'studied');assert.equal(updated['sessions:a'].position,2);
});
test('new UI is wired and cache versions agree',()=>{
 const html=read('index.html'),app=read('app.js'),hub=read('n3-hub.js'),sw=read('sw.js'),offline=read('n3-offline.js');
 assert.match(html,/n3-next\.js\?v=1/);assert.match(app,/N3Next\.homeCard/);assert.match(app,/N3Next\.attach/);assert.match(hub,/N3Next\.initImport/);assert.match(read('focus.js'),/N3Next\.focusAdvance/);
 assert.match(offline,/offline-cancel/);assert.match(sw,/chokai-shell-v15-1/);assert.match(offline,/chokai-shell-v15-1/);
});
test('completing a due review extends only existing correct graded records, never marks wrong as correct',()=>{
 const {e,n}=ctx(),now=1700000000000,day=86400000;
 const questions=[{...source[2],correct:true},{...source[3],correct:false}],schedule={};
 schedule[questions[0].id]={due:now,repeats:1,lastResult:true,updatedAt:now};
 n.reviewStudied(questions,{id:questions[0].id,reason:'review'},schedule,now);
 assert.equal(schedule[questions[0].id].due,now+3*day);
 assert.equal(schedule[questions[1].id],undefined);
});
