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
      const first = book.weeks ? 12 : book.sections[0][0];
    const unfinished = Array.from({length:book.answers - first},(_,index) => first + index)
      .find(page => !state.readings[book.id + '-' + page]?.completed);
    const page = last?.page ?? unfinished ?? first;
      const sections = book.weeks ? book.weeks.map((title,index) =>
        '<details><summary>Tuần ' + (index + 1) + ' · ' + safe(title) + '</summary><div class="reading-days">' +
        Array.from({length:7},(_,day) => '<a class="button" href="' + readingHref(book,12 + index * 16 + day * 2) + '">Ngày ' + (day + 1) + '</a>').join('') +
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
    '<button class="button" id="reading-complete"></button></div><div class="reading-layout">' +
    '<section class="panel reading-content" aria-label="Nội dung trang"><div id="reading-text"><p role="status">Đang tải chữ nhận dạng…</p></div><div id="reading-original" hidden></div></section>' +
    '<aside class="panel reading-work" aria-label="Làm bài"><div id="reading-answers"></div></aside></div>';
}
function getReadingText(book) {
  if (!readingText.has(book.id)) readingText.set(book.id,fetch('reading/' + book.id + '-text.json').then(response => {
    if (!response.ok) throw Error('reading-text');
    return response.json();
  }).catch(error => { readingText.delete(book.id); throw error; }));
  return readingText.get(book.id);
}
function readingTokenLine(line) {
  return Array.from(readingSegmenter.segment(line),({segment,isWordLike}) =>
    isWordLike && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(segment) ?
      '<button class="reading-token" type="button">' + safe(segment) + '</button>' : safe(segment)).join('');
}
function initReading(item) {
  const {book,page,id} = item;
  const textPanel = document.querySelector('#reading-text');
  const original = document.querySelector('#reading-original');
  const sourceButton = document.querySelector('#reading-source');
  const answerPanel = document.querySelector('#reading-answers');
  const completeButton = document.querySelector('#reading-complete');
  const answerKey = readingAnswerLocation(item);
  const gradeId = answerKey?.id ?? id;
  const count = answerKey?.answers.length ?? 0;
  const continued = Object.values(readingAnswerKey).find(group => group.id.startsWith(book.id + '-') &&
    group.id !== gradeId && group.page < page && group.end >= page);
  const empty = (key = gradeId) => ({answers:Array(key === gradeId ? count : 0).fill(null),submitted:false,completed:false});
  const current = (key = gradeId) => state.readings[key] ?? empty(key);
  const set = (patch,key = gradeId) => {
    state.readings[key] = {...current(key),...patch};
    save();
  };
  document.querySelector('#reading-jump').onchange = event => location.hash = readingHref(book,Number(event.target.value));
  sourceButton.onclick = () => {
    if (!original.firstChild) original.innerHTML = '<iframe title="Trang PDF gốc" src="' + readingPdf(book,page) + '"></iframe>';
    const show = original.hidden;
    original.hidden = !show;
    textPanel.hidden = show;
    sourceButton.setAttribute('aria-pressed',String(show));
    sourceButton.textContent = show ? 'Xem chữ nhận dạng' : 'Xem trang gốc';
  };
  completeButton.onclick = () => {
    set({completed:!current(id).completed},id);
    updateComplete();
  };
  function updateComplete() {
    completeButton.textContent = current(id).completed ? 'Đã hoàn thành ✓' : 'Đánh dấu đã đọc';
    completeButton.setAttribute('aria-pressed',String(current(id).completed));
  }
  const help = '<p class="muted small">Bấm một từ tiếng Nhật để tra và lưu vào Ôn lại. Dùng trang gốc để đối chiếu chữ nhận dạng, hình và bảng.</p>';
  getReadingText(book).then(text => {
    if (!textPanel.isConnected) return;
    const lines = (text[page - 1] ?? '').split('\n').filter(line => line.trim());
    textPanel.innerHTML = help + (lines.length
      ? '<div class="reading-lines" lang="ja">' + lines.map((line,index) =>
          '<p class="reading-line" data-reading-line="' + index + '">' + readingTokenLine(line) + '</p>').join('') + '</div>'
      : '<p class="muted">Trang này không có chữ nhận dạng. Bấm Xem trang gốc.</p>');
    textPanel.onclick = event => {
      const token = event.target.closest('.reading-token');
      if (!token) return;
      const row = Number(token.closest('[data-reading-line]').dataset.readingLine);
      const word = token.textContent;
      const entry = readingGlossary[word] ?? [word,'',''];
      openWordContext(entry,{id:'reading/' + id,row,line:lines[row].slice(0,500),position:0});
    };
  }).catch(() => {
    if (textPanel.isConnected) textPanel.innerHTML = '<p class="muted">Chưa tải được chữ nhận dạng. Hãy dùng trang PDF gốc.</p>';
  });

  const showTimer = book.id === 'speed' && page < 108;
  const timerId = gradeId;
  const suggestedMinutes = answerKey?.minutes ?? 3;
  function showAnswers() {
    const record = current();
    const answers = record.answers;
    const grade = record.submitted && answerKey;
    const score = grade ? answers.filter((answer,index) => answer === answerKey.answers[index]).length : null;
    answerPanel.innerHTML = '<h2>Làm bài</h2>' +
      (showTimer ? '<div class="reading-timer"><label>Thời lượng <select id="reading-minutes">' +
        [3,5,7,8,10,15,25].map(n => '<option value="' + n + '"' + (n === suggestedMinutes ? ' selected' : '') + '>' + n + ' phút</option>').join('') +
        '</select></label><strong id="reading-clock">3:00</strong><button class="button" id="reading-timer">Bắt đầu</button></div>' : '') +
      (answerKey ? '<p class="small muted">' + safe(answerKey.title) + (answerKey.end > answerKey.page ? ' · Trang PDF ' + answerKey.page + '–' + answerKey.end : '') +
        '</p>' + (answerKey.page !== page ? '<a class="small" href="' + readingHref(book,answerKey.page) + '">Về đầu bài</a>' : '') +
        (answerKey.end > page ? ' <a class="small" href="' + readingHref(book,answerKey.end) + '">Đến cuối bài</a>' : '') +
        (continued ? ' <a class="small" href="' + readingHref(book,continued.page) + '">' + safe(continued.title) + '</a>' : '') :
        '<p class="small muted">Bạn có thể lưu lựa chọn rồi tự đối chiếu đáp án gốc.</p>') +
      (grade ? '<p role="status"><strong>' + score + '/' + count + ' đúng</strong></p>' : '') +
      answers.map((answer,index) => '<fieldset class="reading-choice"><legend>' +
        (answerKey?.labels?.[index] ?? 'Câu ' + (index + 1)) + '</legend><div class="actions">' +
        [1,2,3,4].map(number => '<button class="button' + (grade && number === answerKey.answers[index] ? ' reading-correct' :
          grade && answer === number ? ' reading-wrong' : '') + '" data-reading-option="' + index + ':' + number +
          '" aria-pressed="' + (answer === number) + '"' + (grade ? ' disabled' : '') + '>' + number + '</button>').join('') +
        '</div>' + (grade ? '<p class="small">Bạn chọn ' + (answer ?? '—') + ' · Đáp án ' + answerKey.answers[index] + '</p>' : '') + '</fieldset>').join('') +
      '<div class="actions">' + (answerKey ?
        record.submitted ? '<button class="button" id="reading-reset">Làm lại</button>' :
          '<button class="button primary" id="reading-grade"' + (answers.includes(null) ? ' disabled' : '') + '>Nộp bài</button>' :
        '<button class="button" id="reading-add"' + (answers.length >= 24 ? ' disabled' : '') + '>Thêm câu</button>' +
        (answers.length ? '<button class="button" id="reading-remove">Bỏ câu cuối</button>' : '')) +
      '<a class="button" target="_blank" rel="noopener" href="' + readingPdf(book,answerKey?.source ?? book.answers) + '">Đáp án gốc</a></div>';
    if (showTimer) wireTimer();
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
  answerPanel.onclick = event => {
    const button = event.target.closest('button');
    if (!button || button.id === 'reading-timer') return;
    const record = current();
    if (button.dataset.readingOption) {
      const [index,value] = button.dataset.readingOption.split(':').map(Number);
      const answers = [...record.answers];
      answers[index] = value;
      set({answers});
    } else if (button.id === 'reading-add') set({answers:[...record.answers,null]});
    else if (button.id === 'reading-remove') set({answers:record.answers.slice(0,-1)});
    else if (button.id === 'reading-grade') {
      if (activeReadingTimer?.id === timerId) activeReadingTimer.end = 0;
      set({submitted:true,completed:true});
    }
    else if (button.id === 'reading-reset') set(empty());
    else return;
    updateComplete();
    showAnswers();
    const sameOption = button.dataset.readingOption;
    const next = sameOption
      ? answerPanel.querySelector('[data-reading-option="' + sameOption + '"]')
      : answerPanel.querySelector('#' + button.id) ?? answerPanel.querySelector('[data-reading-option]');
    next?.focus({preventScroll:true});
  };
}
