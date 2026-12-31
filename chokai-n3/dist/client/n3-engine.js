'use strict';
/* Pure validation and study calculations. No APIs, credentials or paid services. */
const N3Engine = (() => {
  const parts=[
    {id:'task',name:'Việc cần làm',count:6,choices:4},
    {id:'point',name:'Chi tiết chính',count:6,choices:4},
    {id:'gist',name:'Ý chính',count:3,choices:4},
    {id:'speech',name:'Chọn cách nói',count:4,choices:3},
    {id:'response',name:'Phản xạ',count:9,choices:3}
  ];
  const slots=parts.flatMap((p,pi)=>Array.from({length:p.count},(_,i)=>({part:pi+1,number:i+1,type:p.id,name:p.name,choices:p.choices})));
  slots.forEach((q,i)=>q.index=i);
  const knownPeriod=id=>typeof id==='string'&&pastExamCatalog.some(p=>p.id===id);
  const slotKey=(period,index)=>period+':'+index;
  const validIndex=n=>Number.isInteger(n)&&n>=0&&n<slots.length;
  const parseKey=k=>{
    const m=/^(\d{4}-(?:07|12)):(\d{1,2})$/.exec(k||'');
    return m&&knownPeriod(m[1])&&validIndex(+m[2])?{period:m[1],index:+m[2]}:null;
  };
  const stamp=value=>Number.isFinite(value)&&value>=0&&value<4102444800000?Math.floor(value):0;
  const plain=(value,max=10000)=>typeof value==='string'?value.trim().slice(0,max):'';
  const choice=(n,c)=>Number.isInteger(n)&&n>=1&&n<=c?n:null;
  function cleanExamRecords(raw){
    const out={};
    for(const [k,r] of Object.entries(raw??{})){
      const parsed=parseKey(k);
      if(!parsed||!r||typeof r!=='object')continue;
      const selected=choice(r.selected,4),key=choice(r.key,4);
      out[k]={status:['review','known'].includes(r.status)?r.status:'new',selected,key,
        submitted:Boolean(r.submitted&&selected!==null&&key!==null),updatedAt:stamp(r.updatedAt)};
    }
    return out;
  }
  function cleanReviewSchedule(raw){
    const out={};
    for(const [id,r] of Object.entries(raw??{})){
      if(!/^(lesson|reading|guided|mock|past):[\w:-]{1,120}$/.test(id)||!r||typeof r!=='object')continue;
      out[id]={due:stamp(r.due),updatedAt:stamp(r.updatedAt),repeats:Math.min(99,Math.max(0,Number.isInteger(r.repeats)?r.repeats:0))};
      if(typeof r.lastResult==='boolean')out[id].lastResult=r.lastResult;
    }
    return out;
  }
  function cleanQualityFlags(raw){
    const out={};
    for(const [id,r] of Object.entries(raw??{})){
      if(!/^(reading:\w+-\d+|lesson:[\w-]+|past:\d{4}-(?:07|12):\d{1,2})$/.test(id)||!r||typeof r!=='object')continue;
      const type=['ocr','kana','translation','audio','answer'].includes(r.type)?r.type:'ocr';
      out[id]={type,active:r.active!==false,updatedAt:stamp(r.updatedAt)};
    }
    return out;
  }
  // Import schema is intentionally explicit: numbering starts at 1 within each
  // part, answers are 1-based, timestamps are seconds and never inferred.
  function normalizeImport(input,periodOverride){
    if(!input||typeof input!=='object')throw Error('Tệp JSON phải chứa đối tượng dữ liệu.');
    const period=periodOverride||input.period;
    if(!knownPeriod(period))throw Error('Kỳ thi không có trong danh mục.');
    if(!Array.isArray(input.questions)||input.questions.length>28)throw Error('questions phải là danh sách tối đa 28 câu.');
    const questions={},warnings=[];
    for(const [i,num] of input.questions.entries()){
      if(!num||typeof num!=='object')throw Error('Câu '+(i+1)+' không hợp lệ.');
      const index=Number.isInteger(num.index)?num.index:slots.findIndex(q=>q.part===num.part&&q.number===num.number);
      if(!validIndex(index))throw Error('Sai số câu ở mục '+(i+1)+'.');
      if(Object.hasOwn(questions,index))throw Error('Trùng câu '+(index+1)+'.');
      let options=Array.isArray(num.options)?num.options.map(x=>plain(x,1200)):[];
      if(options.length&&!([2,3,4].includes(options.length)&&options.every(Boolean)))throw Error('Lựa chọn phải có 2–4 mục không rỗng.');
      const n=options.length||slots[index].choices;
      const answer=num.answer==null?null:choice(num.answer,n);
      if(num.answer!=null&&answer===null)throw Error('Đáp án ngoài khoảng ở mục '+(i+1)+'.');
      const start=typeof num.start==='number'&&Number.isFinite(num.start)&&num.start>=0&&num.start<=14400?num.start:null;
      const end=typeof num.end==='number'&&Number.isFinite(num.end)&&start!==null&&num.end>start+.2&&num.end<=14400?num.end:null;
      if((num.start!=null&&start===null)||(num.end!=null&&end===null))throw Error('Mốc giây không hợp lệ ở mục '+(i+1)+'.');
      if(start!==null&&end===null)warnings.push('Câu '+(index+1)+': chưa có mốc kết thúc, không lặp A–B tự động.');
      questions[index]={prompt:plain(num.prompt,3000),options,answer,transcript:plain(num.transcript,15000),
        translation:plain(num.translation,15000),furigana:plain(num.furigana,15000),explanation:plain(num.explanation,4000),start,end};
    }
    return {period,questions,warnings};
  }
  function periodCounts(records,period){
    let known=0,review=0,graded=0,correct=0;
    for(let i=0;i<28;i++){
      const item=records[slotKey(period,i)];
      if(item?.status==='known')known++;
      if(item?.status==='review')review++;
      if(item?.submitted){graded++;correct+=+(item.selected===item.key)}
    }
    return {known,review,graded,correct};
  }
  function updateExam(previous,patch,now=Date.now()){
    return {...{status:'new',selected:null,key:null,submitted:false},...previous,...patch,updatedAt:now};
  }
  function nextQuestion(visible,current,dir=1,wrap=false){
    if(!visible.length)return null;
    const i=visible.indexOf(current);
    if(i===-1)return visible[0];
    const target=i+dir;
    return wrap?visible[(target+visible.length)%visible.length]:visible[Math.max(0,Math.min(visible.length-1,target))];
  }
  function reviewTracked(item,schedule){return item.correct===false||Object.hasOwn(schedule,item.id)}
  function reviewDue(item,schedule,now=Date.now()){
    const r=schedule[item.id];
    return reviewTracked(item,schedule)&&(!r||!r.due||r.due<=now);
  }
  function reviewAction(previous,known,now=Date.now()){
    const repeats=known?Math.min(99,(previous?.repeats??0)+1):0;
    const days=known?[1,3,7,14,30][Math.min(4,repeats-1)]:0;
    return {repeats,due:now+days*86400000,updatedAt:now,...(typeof previous?.lastResult==='boolean'?{lastResult:previous.lastResult}:{})};
  }
  function summarize(items,group){
    const map=new Map();
    for(const item of items){
      const name=group(item);if(!map.has(name))map.set(name,{name,total:0,graded:0,correct:0,wrong:0,first:0,firstCorrect:0,changes:0});
      const row=map.get(name);row.total++;
      if(typeof item.correct==='boolean'){row.graded++;row.correct+=+item.correct;row.wrong+=+!item.correct;}
      if(typeof item.firstCorrect==='boolean'){row.first++;row.firstCorrect+=+item.firstCorrect;row.changes+=item.changes||0;}
    }
    return [...map.values()].map(r=>({...r,accuracy:r.graded?Math.round(r.correct/r.graded*100):null}));
  }
  function shuffle(values,random=Math.random){
    const list=[...values];for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list;
  }
  function chooseReadingGroups(groups,target,random=Math.random){
    const selected=[];let count=0;
    for(const g of shuffle(groups,random)){
      if(count>=target)break;
      selected.push(g.id);count+=g.answers.length;
    }
    return selected;
  }
  const simulationModes={mini:{label:'Mini nghe + đọc',minutes:[20,15],readingTarget:12,listenTarget:10},timed:{label:'Mô phỏng nghe + đọc',minutes:[70,40],readingTarget:25,listenTarget:28}};
  function makeSimulation(mode,groups,listens,now=Date.now(),random=Math.random){
    const m=simulationModes[mode];if(!m)throw Error('Chế độ không hợp lệ');
    const reading=chooseReadingGroups(groups,m.readingTarget,random);
    const ids=shuffle(listens,random).slice(0,m.listenTarget).map(x=>x.id);
    if(!reading.length||!ids.length)throw Error('Chưa có đủ dữ liệu luyện.');
    const sec=[reading.flatMap(id=>groups.find(g=>g.id===id).answers.map((_,i)=>'r:'+id+':'+i)),ids.map(id=>'l:'+id)];
    return {mode,sections:sec,answers:{},played:{},section:0,index:0,startedAt:now,deadline:now+m.minutes[0]*60000,finished:false,updatedAt:now};
  }
  const refPattern=/^(?:r:[a-z]+-\d+:\d+|l:[\w-]+)$/;
  function cleanSimulations(raw,validRef){
    const out={};
    const entries=Object.entries(raw??{}).filter(([id,v])=>/^sim-\d{10,14}-[\w-]{1,20}$/.test(id)&&v&&typeof v==='object').sort((a,b)=>(b[1].updatedAt||0)-(a[1].updatedAt||0)).slice(0,30);
    for(const [id,s] of entries){
      if(!simulationModes[s.mode]||!Array.isArray(s.sections)||s.sections.length!==2)continue;
      if(!s.sections.every((x,i)=>Array.isArray(x)&&x.length>0&&x.length<=80&&new Set(x).size===x.length&&x.every(k=>typeof k==='string'&&k.startsWith(i===0?'r:':'l:')&&refPattern.test(k)&&validRef(k))))continue;
      const refs=s.sections.flat(),section=s.section===1?1:0,answers={},played={};
      for(const k of refs){const n=choice(s.answers?.[k],4);if(n!==null)answers[k]=n;if(s.played?.[k]===true)played[k]=true}
      out[id]={mode:s.mode,sections:s.sections,answers,played,section,index:Math.max(0,Math.min(s.sections[section].length-1,Number.isInteger(s.index)?s.index:0)),
        startedAt:stamp(s.startedAt),deadline:stamp(s.deadline),finished:s.finished===true,updatedAt:stamp(s.updatedAt)};
    }
    return out;
  }
  function advanceSimulation(s,now=Date.now()){
    if(s.finished)return s;
    if(s.section===0)return {...s,section:1,index:0,deadline:now+simulationModes[s.mode].minutes[1]*60000,updatedAt:now};
    return {...s,finished:true,deadline:0,updatedAt:now};
  }
  function simulationScore(s,keyOf){
    const per=s.sections.map(section=>({total:section.length,answered:section.filter(k=>s.answers[k]!=null).length,correct:section.filter(k=>s.answers[k]===keyOf(k)).length}));
    return {per,total:per.reduce((n,x)=>n+x.total,0),answered:per.reduce((n,x)=>n+x.answered,0),correct:per.reduce((n,x)=>n+x.correct,0)};
  }
  return {parts,slots,slotKey,knownPeriod,parseKey,validIndex,stamp,choice,normalizeImport,cleanExamRecords,cleanReviewSchedule,cleanQualityFlags,periodCounts,updateExam,nextQuestion,reviewTracked,reviewDue,reviewAction,summarize,shuffle,simulationModes,makeSimulation,cleanSimulations,advanceSimulation,simulationScore};
})();
