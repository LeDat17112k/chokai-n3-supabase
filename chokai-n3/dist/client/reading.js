const readingText = new Map();
const readingSegmenter = new Intl.Segmenter('ja',{granularity:'word'});
let stopReadingTimer = null;
let activeReadingTimer = null;

function readingPdf(book,page) {
  return 'reading/' + book.id + '.pdf#page=' + page;
}
function readingHref(book,page) {
  return '#reading/' + book.id + '-' + page;
}
function readingSection(book,page) {
  return book.sections.findLast(([start]) => start <= page)?.[1] ?? 'Trang đầu sách';
}
function readingOverview() {
  return '<header class="page-head"><h1>Luyện đọc N3</h1></header><div class="cards reading-books">' +
    readingBooks.map(book => {
      const done = Object.entries(state.readings).filter(([id,item]) => id.startsWith(book.id + '-') && item.completed).length;
      const last = state.resume.startsWith('reading/' + book.id + '-') ? readingLocation(state.resume.split('/')[1]) : null;
      const first = book.weeks ? 12 : book.id === "shin" ? 22 : 1;
    const unfinished = Array.from({length:book.answers - first},(_,index) => first + index)
      .find(page => !state.readings[book.id + '-' + page]?.completed);
    const page = last?.page ?? unfinished ?? first;
      const sections = book.weeks ? book.weeks.map((title,index) =>
        '<details><summary>Tuần ' + (index + 1) + ' · ' + safe(title) + '</summary><div class="reading-days">' +
        Array.from({length:7},(_,day) => '<a class="button" href="' + readingHref(book,souStart(index,day)) + '">Ngày ' + (day + 1) + '</a>').join('') +
        '</div></details>').join('') : book.sections.map(([start,title]) =>
          '<a href="' + readingHref(book,start) + '">' + safe(title) + '</a>').join('');
      return '<article class="book"><p class="meta">' + book.pages + ' trang PDF · ' + done + ' trang đã hoàn thành</p>' +
        '<h2>' + safe(book.name) + '</h2><p lang="ja" class="muted">' + safe(book.japanese) + '</p><div class="actions">' +
        '<a class="button primary" href="' + readingHref(book,page) + '">' + (last || done ? 'Học tiếp' : 'Mở sách') + '</a>' +
        '<a class="button" href="' + readingHref(book,book.answers) + '">Đáp án gốc</a></div>' +
        '<div class="reading-chapters">' + sections + '</div></article>';
    }).join('') + '</div>';
}
function readingPage(item) {
  const {book,page} = item;
  return '<a class="back" href="#reading">← Luyện đọc</a><header class="page-head reading-head"><div><p class="meta">' +
    safe(book.name) + ' · Trang PDF ' + page + '/' + book.pages + '</p><h1>' + safe(readingSection(book,page)) +
    '</h1></div><div class="actions reading-page-links">' +
    (page > 1 ? '<a class="button" href="' + readingHref(book,page - 1) + '">← Trang trước</a>' : '') +
    (page < book.pages ? '<a class="button" href="' + readingHref(book,page + 1) + '">Trang sau →</a>' : '') +
    '</div></header><div class="toolbar reading-tools"><label>Chuyển trang <select id="reading-jump">' +
    Array.from({length:book.pages},(_,number) => '<option value="' + (number + 1) + '"' +
      (number + 1 === page ? ' selected' : '') + '>' + (number + 1) + '</option>').join('') +
    '</select></label><a class="button" target="_blank" rel="noopener" href="' + readingPdf(book,page) +
    '">Mở PDF gốc</a><button class="button" id="reading-source" aria-pressed="false">Xem trang gốc</button>' +
    '<button class="button" id="guide-mode" hidden></button><button class="button" id="reading-complete"></button></div><div class="reading-layout">' +
    '<section class="panel reading-content" aria-label="Nội dung trang"><div id="reading-view"><div id="reading-guide" hidden></div><div id="reading-text"><div class="actions"><button class="button scan-switch" hidden></button><button class="button scan-zoom">Phóng to</button></div><p class="small muted scan-note" role="status">Đang tải lớp tra từ…</p><div class="scan-scroll"><div class="scan-sheet"><img class="scan-page" alt="Trang sách gốc"><div class="scan-hits"></div></div></div><div class="scan-details" hidden></div><div class="reading-lines" lang="ja" hidden></div></div></div><div id="reading-original" hidden></div></section>' +
    '<aside class="panel reading-work" aria-label="Làm bài"><div id="reading-answers"></div></aside></div>';
}
function getReadingText(book) {
  if (!readingText.has(book.id)) readingText.set(book.id,fetch('reading/' + book.id + '-text.json?v=3').then(response => {
    if (!response.ok) throw Error('reading-text');
    return response.json().then(data=>linkGuideText(book,data));
  }).catch(error => { readingText.delete(book.id); throw error; }));
  return readingText.get(book.id);
}
function readingTokenLine(line) {
  const show = (word,index,root='') => /[ぁ-ゖァ-ヺ一-鿿々]/u.test(word)
    ? '<button type="button" class="reading-token" data-base="'+safe(root)+'" data-next="'+safe(line.slice(index+word.length,index+word.length+6))+'">'+safe(word)+'</button>' : safe(word);
  if (typeof lexLines !== 'undefined' && Object.hasOwn(lexLines,line)) {
    let start=0;
    return lexLines[line].map(code=>{
      const size=code%1024;
      const result=show(line.slice(start,start+size),start,lexRoots[code>>10]);
      start+=size;
      return result;
    }).join('');
  }
  return Array.from(readingSegmenter.segment(line),({segment,index})=>show(segment,index)).join('');
}
function initReading(item) {
  const {book,page,id} = item;
  const textPanel = document.querySelector('#reading-text');
  const original = document.querySelector('#reading-original');
  const sourceButton = document.querySelector('#reading-source');
  const answerPanel = document.querySelector('#reading-answers');
  const completeButton = document.querySelector('#reading-complete');
  const groups = readingGroups(item);
  const readingView = document.querySelector('#reading-view');
  const guide = createReadingGuide(book,textPanel,answerPanel);
  const warm = book.id === 'sou' && warmReviews[page];
  const requested=new URLSearchParams(location.hash.split('?')[1]).get('exercise');
  let answerKey = groups.find(g=>g.id===requested)??groups[0]??null;
  let gradeId = answerKey?.id ?? id;
  let count = answerKey?.answers.length ?? 0;
  const empty = (key = gradeId) => ({answers:Array(key === gradeId ? count : 0).fill(null),submitted:false,completed:false});
  const current = (key = gradeId) => state.readings[key] ?? empty(key);
  const set = (patch,key = gradeId) => {
    state.readings[key] = {...current(key),...patch};
    save();
  };
  const focus=answerKey?N3Focus.mount(main):null;
  function selectAnswer(index,value){
    const record=current();
    if(record.submitted || index<0 || (answerKey&&index>=count))return;
    const previous=answerKey?Array.from({length:count},(_,i)=>record.answers[i]??null):[...record.answers];
    if(previous[index]===value)return;
    const answers=[...previous];answers[index]=value;
    set({answers,focus:answerKey?N3Focus.track(record.focus,previous,answers,count,focus?.enabled):record.focus});
    if(answerKey)focus?.choose(answers.every(n=>n!==null),()=>answerPanel.querySelector('#reading-grade')?.click());
  }
  function focusGraded(){
    if(!answerKey)return;
    const next=exerciseList.slice(exerciseList.indexOf(answerKey)+1).find(g=>g.id.startsWith(book.id+'-')&&!state.readings[g.id]?.submitted);
    const record=current();
    focus?.graded(next?()=>{location.hash=exerciseLink(next)}:null,N3Focus.summary(record.focus,record.answers,answerKey.answers));
  }
  document.querySelector('#reading-jump').onchange = event => location.hash = readingHref(book,Number(event.target.value));
  sourceButton.onclick = () => {
    if (!original.firstChild) original.innerHTML = '<iframe title="Trang PDF gốc" src="' + readingPdf(book,page) + '"></iframe>';
    const show = original.hidden;
    original.hidden = !show;
    readingView.hidden = show;
    document.querySelector('#guide-mode').disabled=show;
    sourceButton.setAttribute('aria-pressed',String(show));
    sourceButton.textContent = show ? 'Trở về bài đọc' : 'Xem trang gốc';
  };
  completeButton.onclick = () => {
    set({completed:!current(id).completed},id);
    updateComplete();
  };
  function updateComplete() {
    completeButton.textContent = current(id).completed ? 'Đã hoàn thành ✓' : 'Đánh dấu đã đọc';
    completeButton.setAttribute('aria-pressed',String(current(id).completed));
  }
  const img = textPanel.querySelector('.scan-page');
  const hits = textPanel.querySelector('.scan-hits');
  const details = textPanel.querySelector('.scan-details');
  const linesPanel = textPanel.querySelector('.reading-lines');
  const scan = textPanel.querySelector('.scan-scroll');
  const note = textPanel.querySelector('.scan-note');
  const zoom = textPanel.querySelector('.scan-zoom');
  img.onerror = () => {
    scan.hidden = true;
    note.textContent = 'Ảnh chưa tải được. Mở PDF gốc để xem trang này.';
  };
  img.src = 'reading/pages/' + id + '.webp';
  zoom.onclick = () => {
    const enlarged = scan.classList.toggle('enlarged');
    zoom.textContent = enlarged ? 'Thu nhỏ' : 'Phóng to';
  };
  function reflectChoice() {
    readingView.querySelectorAll('[data-inline-answer]').forEach(button => {
      const [i,value] = button.dataset.inlineAnswer.split(':').map(Number);
      const record = current();
      button.setAttribute('aria-pressed',String(record.answers[i] === value));
      button.disabled = Boolean(record.submitted);
      button.classList.toggle('reading-correct',Boolean(record.submitted && answerKey?.answers[i] === value));
      button.classList.toggle('reading-wrong',Boolean(record.submitted && record.answers[i] === value && answerKey?.answers[i] !== value));
    });
  }
  getReadingText(book).then(data => {
    if (!textPanel.isConnected) return;
    const {rows,proof:originalProof} = data[page - 1];
    const reviewed = reviewedPages[id];
    const target = new URLSearchParams(location.hash.split('?')[1]).get('row');
    // An old deep link must still open its actual OCR row, even after the
    // clean text has merged, reordered or removed lines from that scan.
    const legacy = reviewed && target !== null && /^\d+$/.test(target) && +target < rows.length;
    const clean = reviewed && !legacy;
    const firstRow = clean ? reviewedStart : 0;
    const proof = clean ? reviewed.map(pair => pair[0]) : originalProof;
    const lines = proof || rows.map(row => row[5]);
    if (legacy) {
      const link = document.createElement('a');
      link.className = 'button';
      link.href = readingHref(book,page);
      link.textContent = 'Đọc bản đã soát';
      note.before(link);
    }
    let question = -1;
    const lineHTML = i => {
      let text = lines[i];
      let prefix = '';
      let cls = '';
      if (proof && warm && /^[1-5]　/.test(text)) {
        prefix = '<button type="button" class="button inline-choice" aria-pressed="false" data-multi="' + text[0] +
          '" aria-label="Chọn nhận định ' + text[0] + '">' + text[0] + '</button>';
        text = text.slice(2);
        cls = ' inline-answer';
      }
      const heading = proof && answerKey && /^問(い|[0-9]+)　/.exec(text);
      if (heading) {
        question = clean && heading[1] !== 'い' ? Number(heading[1])-1 : question+1;
        cls = ' question-title';
      }
      if (proof && question >= 0 && question < count && /^[1-4]　/.test(text)) {
        const code = question + ':' + text[0];
        prefix = '<button type="button" class="button inline-choice" data-inline-answer="' + code +
          '" aria-label="Câu ' + (question+1) + ' chọn ' + text[0] + '">' + text[0] + '</button>';
        text = text.slice(2);
        cls = ' inline-answer';
      }
      if (!proof) {
        const [x,y,right,bottom] = rows[i];
        const w = right-x, h = bottom-y;
        const ref = '<div class="scan-excerpt" aria-hidden="true" style="width:' + w + '%;aspect-ratio:' + w + ' / ' + h +
          ';background-image:url(reading/pages/' + id + '.webp);background-size:' + 10000/w + '% ' + 10000/h +
          '%;background-position:' + 100*x/Math.max(.01,100-w) + '% ' + 100*y/Math.max(.01,100-h) + '%"></div>';
        prefix = ref;
      }
      return '<div class="reading-line' + cls + '" data-reading-line="' + (firstRow+i) + '">' + prefix + readingTokenLine(text) + '</div>';
    };
    const switcher = textPanel.querySelector('.scan-switch');
    function changeMode(asText) {
      scan.hidden = asText;
      hits.querySelector('.chosen')?.classList.remove('chosen');
      zoom.hidden = asText;
      linesPanel.hidden = !asText;
      details.hidden = true;
      switcher.hidden = !lines.length;
      switcher.textContent = asText ? 'Xem bản in' : proof ? 'Đọc bản chữ' : 'Xem chữ nhận dạng';
      note.textContent = asText ? (proof ? 'Đã đối chiếu phần bài đọc và câu hỏi. Bấm từ để tra hoặc lưu.' :
        'Chữ nhận dạng tự động có thể sai hoặc thiếu. Xem bản in để kiểm tra số câu, bảng và hình.') :
        proof ? 'Bấm Đọc bản chữ để tra từ trong bài.' : rows.length ?
        'Bấm vào dòng trên trang để tra từ. Chữ gợi ý được nhận dạng tự động.' : 'Trang này chưa có dòng chữ đủ rõ để tra.';
      if (asText && proof) {
        if (warm) note.textContent = 'Khởi động · Chọn tất cả nhận định đúng rồi bấm Kiểm tra.';
        else if (answerKey && id !== 'sou-25') note.textContent += ' Bấm số cạnh đáp án để chọn.';
        if (id === 'speed-24') note.textContent = 'Quy định nuôi thú cưng. Mở trang 25 để xem cả bài và ba câu hỏi.';
        if (id === 'speed-25') note.textContent = 'Thông báo ở trang 24 được đặt ngay trên ba câu hỏi. Bấm số cạnh đáp án để chọn.';
        if (id === 'sou-24') note.textContent = 'Thông tin khách sạn ở trang 25 được đặt ngay trên hai câu hỏi. Phiếu đặt phòng chỉ ghi các mục cần so sánh.';
        if (id === 'sou-25') note.textContent = 'Thông tin cho câu 1 và 2 ở trang 24.';
      }
      if (asText && legacy) note.textContent = 'Đang xem dòng nhận dạng đã lưu trước khi soát bài.';
      if (asText && !linesPanel.firstChild) linesPanel.innerHTML = lines.map((_,i) => lineHTML(i)).join('');
    }
    switcher.onclick = () => changeMode(linesPanel.hidden);
    changeMode(Boolean(proof)||/[?&]row=/.test(location.hash));
    if(lines.length)lineTools(textPanel,'reading/'+id);
    switcher.addEventListener('click',()=>paintLines(textPanel,'reading/'+id));
    reflectChoice();
    if (warm && proof) {
      const tools = document.createElement('div');
      tools.className = 'actions warm-actions';
      const check = actionButton('Kiểm tra',()=>answerPanel.querySelector('#warm-grade').click());
      const result = document.createElement('p');
      result.className = 'warm-result';result.setAttribute('role','status');result.lang='vi';
      tools.append(check,actionButton('Làm lại',clearWarm),result);
      linesPanel.append(tools);
      syncWarm();
    }
    if (!proof) hits.innerHTML = rows.map(([x,y,x2,y2],i) =>
      '<button type="button" class="scan-hit" data-scan="' + i + '" aria-label="Tra dòng ' + (i+1) +
      '" style="left:' + x + '%;top:' + y + '%;width:' + (x2-x) + '%;height:' + (y2-y) + '%"></button>').join('');
    textPanel.onclick = event => {
      const multi = event.target.closest('[data-multi]');
      if (multi) {
        answerPanel.querySelector('[data-warm="'+multi.dataset.multi+'"]').click();
        return;
      }
      const option = event.target.closest('[data-inline-answer]');
      if (option) {
        answerPanel.querySelector('[data-reading-option="' + option.dataset.inlineAnswer + '"]')?.click();
        option.focus({preventScroll:true});
        return;
      }
      const hit = event.target.closest('.scan-hit');
      if (hit) {
        hits.querySelector('.chosen')?.classList.remove('chosen');
        hit.classList.add('chosen');
        const index = Number(hit.dataset.scan);
        details.innerHTML = '<button type="button" aria-label="Đóng" class="scan-close button">×</button><small>Chọn từ để tra và lưu</small>' + lineHTML(index);
        paintLines(details,'reading/'+id);
        details.hidden = false;
        const target = hit.getBoundingClientRect();
        const overlay = details.getBoundingClientRect();
        if (overlay.top < target.bottom && overlay.bottom > target.top) hit.scrollIntoView({block:'center'});
        details.querySelector('button').onclick = () => { details.hidden = true; hit.classList.remove('chosen'); };
        return;
      }
      const token = event.target.closest('.reading-token');
      if (!token) return;
      const row = Number(token.closest('[data-reading-line]').dataset.readingLine);
      const word = token.textContent;
      const base=token.dataset.base || word;
      const entry = [word,...(contextEntry('reading/'+id,row,word,base)?.slice(1,3) ?? ['','']),base];
      openWordContext(entry,{id:'reading/' + id,row,line:lines[row-firstRow].slice(0,500),position:0},token.dataset.next);
    };
  }).catch(() => { note.textContent = 'Chưa tải được lớp tra từ. Bạn vẫn có thể đọc bản in.'; });
  const showTimer = book.id === 'speed' && !!answerKey;
  let timerId = gradeId;
  let suggestedMinutes = answerKey?.minutes ?? 3;
  function syncWarm(graded=false) {
    const picked = [];
    for (const b of answerPanel.querySelectorAll('[data-warm]')) {
      const n = b.dataset.warm, on = b.getAttribute('aria-pressed') === 'true';
      if (on) picked.push(n);
      const inline = linesPanel.querySelector('[data-multi="'+n+'"]');
      inline?.setAttribute('aria-pressed', String(on));
      for (const el of [b,inline]) {
        el?.classList.toggle('reading-correct',graded && warm[0].includes(n));
        el?.classList.toggle('reading-wrong',graded && on && !warm[0].includes(n));
      }
    }
    const message = graded ? (picked.join('') === warm[0] ? 'Đúng! ' : 'Đáp án đúng là ') +
      [...warm[0]].join(', ') + '. ' + warm[1] : '';
    for (const el of [answerPanel.querySelector('[role=status]'),linesPanel.querySelector('.warm-result')]) {
      if (el) el.textContent = message;
    }
  }
  function clearWarm() {
    for (const b of answerPanel.querySelectorAll('[data-warm]')) b.setAttribute('aria-pressed','false');
    syncWarm();
  }
  function showAnswers() {
    if (book.id === 'sou' && souWarmups.has(page)) {
      answerPanel.innerHTML = '<h2>Khởi động</h2><p>Phần れんしゅう có đáp án ở cuối trang sau. Bài chấm điểm bắt đầu ở trang ' + (page+1) + '.</p><a class="button primary" href="' + readingHref(book,page+1) + '">Làm bài →</a>';
      if (warm) {
        answerPanel.innerHTML += '<fieldset class="reading-choice"><legend>Chọn tất cả câu đúng</legend><div class="actions">' + [1,2,3,4,5].map(n => '<button class="button" data-warm="' + n + '" aria-pressed="false">' + n + '</button>').join('') + '</div><button class="button" id="warm-grade">Kiểm tra</button> <button class="button" id="warm-reset">Làm lại</button><p role="status"></p></fieldset>';
      }
      return;
    }
    const record = current();
    const answers = answerKey ? Array.from({length:count},(_,i) => record.answers[i] ?? null) : record.answers;
    const grade = record.submitted && answerKey;
    guide(answerKey,record);
    const questions = globalThis.N3Guides?.[gradeId]?.filter(block=>block.length>2);
    const score = grade ? answers.filter((answer,index) => answer === answerKey.answers[index]).length : null;
    answerPanel.innerHTML = '<h2>Làm bài</h2>' +
      (groups.length > 1 ? '<p>Trang này có hai bài. Chọn phần đang đọc.</p>' + groups.map((g,i) => '<button class="button" data-group="' + i + '" aria-pressed="' + (answerKey === g) + '">' + (i ? 'Dưới' : 'Trên') + ' · ' + safe(g.title) + '</button>').join('') : '') +
      (showTimer ? '<div class="reading-timer"><label>Thời lượng <select id="reading-minutes">' +
        [3,5,7,8,10,15,25].map(n => '<option value="' + n + '"' + (n === suggestedMinutes ? ' selected' : '') + '>' + n + ' phút</option>').join('') +
        '</select></label><strong id="reading-clock">3:00</strong><button class="button" id="reading-timer">Bắt đầu</button></div>' : '') +
      (answerKey ? '<p class="small muted">' + safe(answerKey.title) + (answerKey.end > answerKey.page ? ' · Trang PDF ' + answerKey.page + '–' + answerKey.end : '') +
        '</p>' + (answerKey.page !== page ? '<a class="small" href="' + exerciseLink(answerKey) + '">Về đầu bài</a>' : '') +
        (answerKey.end > page ? ' <a class="small" href="' + readingHref(book,answerKey.end)+'?exercise='+answerKey.id + '">Đến cuối bài</a>' : '') +
        '' :
        '<p class="small muted">Bạn có thể lưu lựa chọn rồi tự đối chiếu đáp án gốc.</p>') +
      (grade ? '<p role="status"><strong>' + score + '/' + count + ' đúng</strong></p>' : '') +
      answers.map((answer,index) => '<fieldset class="reading-choice"><legend>' +
        (answerKey?.labels?.[index] ?? 'Câu ' + (index + 1)) + '</legend><div class="actions">' +
        [1,2,3,4].slice(0,questions?.[index]?.length-2||4).map(number => '<button class="button' + (grade && number === answerKey.answers[index] ? ' reading-correct' :
          grade && answer === number ? ' reading-wrong' : '') + '" data-reading-option="' + index + ':' + number +
          '" aria-pressed="' + (answer === number) + '"' + (grade ? ' disabled' : '') + '>' + number + '</button>').join('') +
        '</div>' + (grade ? '<p class="small">Bạn chọn ' + (answer ?? '—') + ' · Đáp án ' + answerKey.answers[index] + '</p>' + bilingual.answer(answerKey,index) : '') + '</fieldset>').join('') +
      '<div class="actions">' + (answerKey ?
        record.submitted ? '<button class="button" id="reading-reset">Làm lại</button>' :
          '<button class="button primary" id="reading-grade"' + (answers.includes(null) ? ' disabled' : '') + '>Nộp bài</button>' :
        '<button class="button" id="reading-add"' + (answers.length >= 24 ? ' disabled' : '') + '>Thêm câu</button>' +
        (answers.length ? '<button class="button" id="reading-remove">Bỏ câu cuối</button>' : '')) +
      '<a class="button" target="_blank" rel="noopener" href="' + readingPdf(book,answerKey?.source ?? book.answers) + '">Đáp án gốc</a></div>';
    reflectChoice();
    explanation(gradeId,answerPanel,grade);
    exerciseTools(answerPanel,answerKey,record,choice=>{
      if(!choice){showAnswers();return}
      selectAnswer(choice[0],choice[1]);return current();
    });
    if (showTimer) wireTimer();
    if(grade)focus?.report(N3Focus.summary(record.focus,record.answers,answerKey.answers));
  }

  function wireTimer() {
    const clock = answerPanel.querySelector('#reading-clock');
    const action = answerPanel.querySelector('#reading-timer');
    const minutes = answerPanel.querySelector('#reading-minutes');
    if (activeReadingTimer?.id === timerId) minutes.value = activeReadingTimer.minutes;
    const update = () => {
      const timer = activeReadingTimer?.id === timerId ? activeReadingTimer : null;
      const remaining = timer?.end ? Math.max(0,Math.ceil((timer.end - Date.now()) / 1000)) : Number(minutes.value) * 60;
      clock.textContent = time(remaining);
      action.textContent = timer?.end && remaining ? 'Dừng' : 'Bắt đầu';
      if (timer?.end && !remaining && !timer.finished) {
        timer.finished = true;
        notify('Đã hết thời gian luyện đọc.');
      }
    };
    clearInterval(stopReadingTimer);
    stopReadingTimer = setInterval(update,500);
    update();
    minutes.onchange = () => { activeReadingTimer = {id:timerId,minutes:minutes.value,end:0}; update(); };
    action.onclick = () => {
      const running = activeReadingTimer?.id === timerId && activeReadingTimer.end > Date.now();
      activeReadingTimer = {id:timerId,minutes:minutes.value,end:running ? 0 : Date.now() + Number(minutes.value) * 60000};
      update();
    };
  }

  updateComplete();
  showAnswers();
  const focusQuery=new URLSearchParams(location.hash.split('?')[1]);
  if(focusQuery.has('focusq')&&/^\d+$/.test(focusQuery.get('focusq'))){
    const i=Number(focusQuery.get('focusq'));
    if(i<count)requestAnimationFrame(()=>{
      const inline=readingView.querySelector('[data-inline-answer="'+i+':1"]');
      const target=inline?.closest('.guide-block')||answerPanel.querySelector('[data-reading-option="'+i+':1"]')?.closest('fieldset');
      target?.scrollIntoView({block:'center'});
    });
  }
  answerPanel.onclick = event => {
    const button = event.target.closest('button');
    if (!button || button.id === 'reading-timer') return;
    const record = current();
    if (button.dataset.group !== undefined) {
      focus?.clear();
      answerKey = groups[Number(button.dataset.group)];
      gradeId = timerId = answerKey.id;
      count = answerKey.answers.length;
      suggestedMinutes = answerKey.minutes ?? 3;
      history.replaceState(null,'',readingHref(book,page)+'?exercise='+gradeId);
      if(!original.hidden)sourceButton.click();
      showAnswers();
      return;
    }
    if (button.dataset.warm) {
      button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed') !== 'true'));
      syncWarm();
      return;
    }
    if (button.id === 'warm-grade') { syncWarm(true); return; }
    if (button.id === 'warm-reset') { clearWarm(); return; }
    if (button.dataset.readingOption) {
      const [index,value] = button.dataset.readingOption.split(':').map(Number);
      selectAnswer(index,value);
    } else if (button.id === 'reading-add') set({answers:[...record.answers,null]});
    else if (button.id === 'reading-remove') set({answers:record.answers.slice(0,-1)});
    else if (button.id === 'reading-grade') {
      if(!answerKey||record.submitted||Array.from({length:count},(_,i)=>record.answers[i]??null).includes(null))return;
      focus?.clear();
      if (activeReadingTimer?.id === timerId) activeReadingTimer.end = 0;
      set({submitted:true,completed:true});
      if (id !== gradeId && !readingAnswerKey[id]) set({completed:true},id);
    }
    else if (button.id === 'retry-misses' && record.submitted) {
      focus?.clear();
      set({submitted:false,completed:false,focus:undefined,answers:record.answers.map((n,i)=>n===answerKey.answers[i]?n:null)});
    }
    else if (button.id === 'reading-reset') {focus?.clear();set({...empty(),focus:undefined});}
    else return;
    updateComplete();
    showAnswers();
    if(button.id==='reading-grade')focusGraded();
    const sameOption = button.dataset.readingOption;
    const next = sameOption
      ? answerPanel.querySelector('[data-reading-option="' + sameOption + '"]')
      : answerPanel.querySelector('#' + button.id) ?? answerPanel.querySelector('[data-reading-option]');
    next?.focus({preventScroll:true});
  };
}
