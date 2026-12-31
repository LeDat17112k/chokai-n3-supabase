'use strict';

const main = document.querySelector('#main');
const dictionary = document.querySelector('#dictionary');
const lessonById = new Map(lessons.map(lesson => [lesson.id, lesson]));
const sectionsByBook = {speed:speedSections, shin:[shinIntroSection]};
const lessonSections = Object.values(sectionsByBook).flat();
const storageKey = 'chokai-n3-v1';
const emptyState = () => ({version: 1, last: '', resume: '', sessions: {}, marks: [], excerpts: [], words: [], speed: 1, mocks: {}, shinSounds: {}, speedWarmup: {}, readings: {}, examQuestions: {}, reviewSchedule: {}, qualityFlags: {}, simulations: {}, dailyPlans: {}});
let state = emptyState();
let storageProblem = false;
try {
  const stored = localStorage.getItem(storageKey);
  if (stored) state = validateBackup(JSON.parse(stored));
} catch {
  storageProblem = true;
}
let lesson = null;
let player = null;
let clip = null;
let playingSentence = null;
let reviewTab = 'marks';
let toastTimer;
let savedAt = 0;
let progressSync = null;
let appReady = false;
let lastRenderedPath = null;
let lessonFocus = null;

function safe(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
}
function time(seconds) {
  const elapsed = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  return Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0');
}
function notify(message, undo) {
  const toast = document.querySelector('#toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  if (undo) {
    const button = document.createElement('button');
    button.textContent = 'Hoàn tác';
    button.onclick = () => { undo(); notify('Đã hoàn tác.'); };
    toast.append(button);
  }
  toast.hidden = false;
  toastTimer = setTimeout(() => toast.hidden = true, undo ? 8500 : 2700);
}
function save() {
  // Track graded result transitions; do not count manual completion as a correct answer.
  N3Next.track(N3Hub.allQuestions(),state.reviewSchedule);
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { storageProblem = true; }
  document.querySelector('#nav-count').hidden = !pendingCount();
  document.querySelector('#nav-count').textContent = pendingCount();
  progressSync?.capture();
}
function pendingCount() {
  return [...state.excerpts,...state.marks, ...state.words].filter(item => !item.done).length;
}
function record(id = lesson.id) {
  return state.sessions[id] ??= {position: 0, selected: null, submitted: false};
}
function cueFor(lessonId, cueId) {
  return lessonById.get(lessonId)?.cues.find(cue => cue.id === cueId);
}
function lessonAudio(item) {
  return item.audio ?? 'media/' + item.id + '.mp3';
}
function questionsOf(book) {
  return lessons.filter(item => item.book === book.name);
}
function sectionFor(item) {
  return lessonSections.find(section => section.id === item.section);
}
function card(item) {
  const saved = state.sessions[item.id];
  const label = saved?.submitted ? (saved.selected === item.answer ? 'Đã làm đúng' : 'Cần luyện lại') : saved?.selected != null || saved?.position > 0 ? 'Đang làm' : 'Chưa làm';
  const status = saved?.submitted ? (saved.selected === item.answer ? 'correct' : 'retry') : label === 'Đang làm' ? 'started' : 'new';
  const number = item.number ? '<span class="question-number" aria-label="Câu ' + item.number + '">' +
    String(item.number).padStart(2,'0') + '</span>' : '';
  return '<li><a class="question-row" href="#lesson/' + item.id + '">' + number +
    '<span class="question-copy"><strong>' + item.name + '</strong><small>' + item.track +
    '</small></span><span class="question-status ' + status + '">' + label + '</span></a></li>';
}
function bookCard(book) {
  const questions = questionsOf(book);
  const done = questions.filter(item => state.sessions[item.id]?.submitted).length;
  const summary = book.id === 'sou' ? souPracticeProgress() : done + '/' + questions.length + ' đã làm';
  return '<article class="book ' + book.id + '"><div class="book-top"><span class="book-icon" aria-hidden="true">' + book.icon +
    '</span><span class="tag">' + summary + '</span></div><h3>' + book.name +
    '</h3><p class="muted small">' + (book.studyLabel ?? 'Bài mẫu') +
    '</p><a class="button" href="#library?book=' + book.id + '">Xem câu hỏi</a></article>';
}
function stats() {
  const count = lessons.filter(item => state.sessions[item.id]?.submitted).length;
  return [['✓',count + '/' + lessons.length,'Câu đã làm'],['あ',state.words.length,'Từ đã lưu'],['◉',state.marks.length,'Đoạn nghe đã lưu']]
    .map(([icon,value,label]) => '<div class="stat"><span class="stat-icon" aria-hidden="true">' + icon + '</span><div><strong>' + value + '</strong><span>' + label + '</span></div></div>').join('');
}
function studyDestination(path) {
  const [page,id,extra] = String(path ?? '').split('/');
  if (extra !== undefined) return null;
  const hub=N3Hub.destination(page,id);
  if(hub)return hub;
  if (page === 'reading') {
    const item = readingLocation(id);
    return item ? {path,title:item.book.name + ' · Trang ' + item.page} : null;
  }
  if (page === 'lesson' && lessonById.has(id)) return {path,title:lessonById.get(id).name};
  if (page === 'mock' && Object.hasOwn(speedMockData,id)) {
    const exam = speedMockData[id];
    return {path,title:exam.title ?? 'Đề thi thử ' + exam.number};
  }
  if (page === 'speed-warmup' && Object.hasOwn(speedWarmup,id)) return {path,title:speedWarmup[id].subtitle};
  if (Object.hasOwn(shinPracticeChapters,page)) {
    const exercise = shinPracticeChapters[page].exercises.find(item => item.id === id);
    if (exercise) return {path,title:exercise.title};
  }
  return null;
}

function home() {
  const last = lessonById.get(state.last);
  const following = last?.section && state.sessions[last.id]?.submitted &&
    lessons.slice(lessons.indexOf(last) + 1).find(item => item.book === last.book && !state.sessions[item.id]?.submitted);
  const next = following || last || lessons[0];
  const resume = studyDestination(state.resume);
  const resumeOther = resume && !resume.path.startsWith('lesson/');
  const progress = state.sessions[next.id];
  const buttonLabel = following ? 'Làm câu tiếp theo' : progress?.submitted ? 'Xem bài vừa học' : progress ? 'Học tiếp' : 'Bắt đầu nghe';
  const readingResume = resume?.path.startsWith('reading/');
  return '<section class="hero"><div><p class="meta">JLPT N3 · ' + (readingResume ? 'ĐỌC HIỂU' : 'NGHE HIỂU') +
    '</p><h1>' + (readingResume ? 'Tiếp tục luyện đọc' : 'Luyện nghe mỗi ngày') + '</h1><p>' +
    (resumeOther ? safe(resume.title) : next.book + ' · ' + next.name + (progress?.position ? ' · ' + time(progress.position) : '')) +
    '</p><a class="button primary" href="#' + (resumeOther ? safe(resume.path) : 'lesson/' + next.id) + '">' +
    (resumeOther ? 'Học tiếp' : buttonLabel) +
    '</a> <a class="button" href="#reading">Luyện đọc</a></div></section>'+N3Next.homeCard()+'<div class="stats">' + stats() + '</div><section><div class="section-head"><h2>Giáo trình</h2><a href="#library">Xem danh sách</a></div><div class="cards">' +
    bookInventory.map(bookCard).join('') + '</div></section>' + N3Hub.homeLinks() + speedMockCards();
}
function library() {
  return '<header class="page-head"><h1>Giáo trình</h1><p class="muted">Chọn cuốn và câu muốn làm.</p></header>' +
    '<div class="toolbar library-filters"><input class="search" id="find-lesson" type="search" aria-label="Tìm câu hoặc track" placeholder="Tìm số câu, chủ đề hoặc track"><select id="lesson-type" aria-label="Dạng câu hỏi"><option value="">Tất cả dạng bài</option>' +
    [...new Set(lessons.map(item => item.category))].map(category => '<option>' + category + '</option>').join('') +
    '</select><select id="lesson-book" aria-label="Giáo trình"><option value="">Tất cả giáo trình</option>' +
    bookInventory.map(book => '<option value="' + book.id + '">' + (book.id === 'shin' ? 'Shin Kanzen' : book.name) + '</option>').join('') +
    '</select><select id="lesson-status" aria-label="Tiến độ"><option value="">Mọi tiến độ</option><option value="mistake">Từng trả lời sai</option><option value="new">Chưa nộp</option></select></div>' +
    '<div id="library-warmup"></div><div id="library-mocks"></div><div id="library-sou-practice"></div><div id="book-scope" aria-live="polite"></div><div id="results"></div><div id="library-practice"></div>' +
    '<details class="panel inventory"><summary>Danh mục tài liệu gốc</summary><div class="inventory-grid">' +
    bookInventory.map(book => '<article><h3>' + book.name + '</h3><p class="meta">' + book.pdfPages + ' trang PDF · ' +
      book.tracks.reduce((sum,count) => sum + count,0) + ' track (' + book.tracks.join(' + ') +
      ' theo CD)</p><p>' + book.units + '.</p><p class="muted small">' + book.count + '</p></article>').join('') + '</div></details>';
}
function updateLibrary() {
  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d').toLowerCase();
  const query = normalize(document.querySelector('#find-lesson').value.trim());
  const type = document.querySelector('#lesson-type').value;
  const status = document.querySelector('#lesson-status').value;
  const bookFilter = document.querySelector('#lesson-book').value;
  const book = bookInventory.find(item => item.id === bookFilter);
  document.querySelector('#library-mocks').innerHTML = !query && !type && !status && (!book || book.id === 'speed') ? speedMockCards() : '';
  const showPractice = !query && !type && !status;
  document.querySelector('#library-warmup').innerHTML = showPractice && book?.id === 'speed' ? speedWarmupCard() : '';
  document.querySelector('#library-sou-practice').innerHTML = showPractice && book?.id === 'sou' ? shinSoundsEntry('sou') : '';
  document.querySelector('#library-practice').innerHTML = showPractice && book?.id === 'shin' ? shinSoundsEntry() + speedMockCards('shin') : '';
  const found = lessons.filter(item => {
    const session = state.sessions[item.id];
    return (!book || item.book === book.name) && (!type || item.category === type) &&
      (!query || normalize([item.book,item.name,item.category,item.track,item.pages,item.number ? 'câu ' + item.number : ''].join(' ')).includes(query)) &&
      (status !== 'mistake' || session?.attempts?.some(selected => selected !== item.answer)) &&
      (status !== 'new' || !session?.submitted);
  });
  document.querySelector('#book-scope').innerHTML = book ? '<p class="meta section-meta">' +
    (book.id === 'sou' ? 'Bài mẫu' : (book.studyLabel ?? 'Bài mẫu')) + ' · ' + found.length +
    (found.length === questionsOf(book).length ? '' : '/' + questionsOf(book).length) + ' câu' +
    '</p>' : '';
  document.querySelector('#results').innerHTML = found.length ?
    bookInventory.map(group => {
      const items = found.filter(item => item.book === group.name);
      if (!items.length) return '';
      const sections = sectionsByBook[group.id];
      const content = sections ? sections.map(section => {
        const sectionItems = items.filter(item => item.section === section.id);
        return sectionItems.length ? '<section class="practice-section"><header class="practice-heading"><h3>' + section.label + ' · ' +
          section.category + '</h3><span class="small muted">' + sectionItems.length + ' câu</span></header><ul class="question-list">' +
          sectionItems.map(card).join('') + '</ul></section>' : '';
      }).join('') : '<ul class="question-list">' + items.map(card).join('') + '</ul>';
      return '<section class="book-group">' + (book ? '' : '<h2>' + group.name + '</h2>') + content + '</section>';
    }).join('') : '<p class="empty">Không tìm thấy bài phù hợp.</p>';
}
function lessonNavigation() {
  const section = sectionFor(lesson);
  if (!section) return '';
  const index = lessons.indexOf(lesson);
  const link = item => item?.book === lesson.book
    ? '<a class="button" href="#lesson/' + item.id + '">' +
      (item.section === section.id ? 'Câu ' : sectionFor(item).label + ' · Câu ') + item.number + '</a>' : '';
  return '<div class="actions lesson-navigation">' + link(lessons[index - 1]) + '<span class="meta">Câu ' + lesson.number +
    ' / ' + section.count + '</span>' + link(lessons[index + 1]) + '</div>';
}
function lessonPage() {
  const section = sectionFor(lesson);
  const book = bookInventory.find(item => item.name === lesson.book);
  const part = book.id === 'speed' && section ? '&part=' + section.id : '';
  return '<header class="lesson-head"><a href="#library?book=' + book.id + part + '" class="text-link">' +
    lesson.book + (section ? ' · ' + section.label : '') + '</a><div class="meta">' +
    (book.id === 'speed' && section ? 'Luyện thực hành · Câu ' + lesson.number : lesson.label) + '</div><h1>' + lesson.name + '</h1><span class="tag">' +
    lesson.category + '</span></header><div class="layout"><div class="lesson-main"><section class="panel player"><div class="player-title"><h2>Audio</h2><span class="tag">' +
    lesson.track + '</span></div><audio id="audio" controls preload="metadata" src="' + lessonAudio(lesson) +
    '"></audio><div class="player-buttons"><button class="button" id="test-play" hidden>Phát bài nghe</button><button class="button" id="rewind">Lùi 5 giây</button><button class="button" id="mark">Đánh dấu</button><label class="small">Tốc độ <select id="speed"><option value=".75">0,75×</option><option value="1">1×</option><option value="1.15">1,15×</option><option value="1.25">1,25×</option></select></label><button class="button" id="stop-loop" hidden>Dừng lặp</button></div><p class="muted small key-help">Phím M để đánh dấu · Phím J để lùi 5 giây</p><p class="small" id="clip-state" aria-live="polite"></p></section><section class="panel" id="quiz"></section>' +
    lessonNavigation() + '</div><aside class="lesson-aside"><section class="panel" id="transcript"></section><section class="panel"><div class="side-title"><h3>Đoạn đã lưu</h3><a class="text-link small" href="#review">Ôn lại</a></div><div id="lesson-marks"></div></section></aside></div>';
}
function tokens(line, row) {
  const terms = [...lesson.words].sort((a,b) => b[0].length - a[0].length);
  let rendered = '', plain = '';
  for (let index = 0; index < line.length;) {
    const term = terms.find(([surface]) => line.startsWith(surface,index));
    if (!term) { plain += line[index++]; continue; }
    rendered += readingTokenLine(plain);
    plain = '';
    rendered += '<button class="term" data-row="' + row + '" data-word="' + lesson.words.indexOf(term) + '" lang="ja">' + safe(term[0]) + '</button>';
    index += term[0].length;
  }
  return rendered + readingTokenLine(plain);
}
function renderQuiz() {
  const session = record();
  const feedback = session.submitted;
  document.querySelector('#quiz').innerHTML = '<div class="section-head"><h2>Câu hỏi</h2><label class="small">Chế độ <select id="mode"><option value="practice">Luyện tập</option><option value="test">Thi thử</option></select></label></div><p class="muted">' +
    (lesson.audioOnly
      ? (lesson.scene ? 'Xem hình, nghe ' : lesson.openingQuestion || lesson.section === 'response' ? 'Nghe câu mở đầu và ' : 'Nghe đoạn nói, câu hỏi và ') + lesson.options.length + ' phương án trong audio.'
      : 'Nghe câu hỏi và chọn một đáp án.') + '</p>' +
    (lesson.scene ? '<img class="scene' + (lesson.sceneAlt ? ' speech-image' : '') + '" src="' + lesson.scene +
      '" alt="' + safe(lesson.sceneAlt ?? 'Một học sinh đang nói chuyện với giáo viên trước bảng') + '">' : '') +
    '<div class="option-list" role="group" aria-label="Các lựa chọn">' +
    lesson.options.map((option,index) => {
      const correct = feedback && index === lesson.answer;
      const wrong = feedback && session.selected === index && !correct;
      const selected = session.selected === index;
      return '<button class="option' + (correct ? ' correct' : wrong ? ' wrong' : selected ? ' selected' : '') +
        '" data-option="' + index + '" aria-pressed="' + selected + '"' + (feedback ? ' disabled' : '') + '><span>' +
        (index + 1) + '</span><span class="jp" lang="' + ((lesson.audioOnly && !feedback) || lesson.unknownChoices?.includes(index) ? 'vi' : 'ja') + '">' +
        (lesson.audioOnly && !feedback ? 'Phương án ' + (index + 1) : safe(option)) + (feedback ? bilingual.option(lesson,index) : '') + '</span>' +
        (correct ? '<em>Đáp án đúng</em>' : wrong ? '<em>Bạn chọn</em>' : '') + '</button>';
    }).join('') + '</div>' +
    (!feedback ? '<button class="button primary" id="submit"' + (session.selected == null ? ' disabled' : '') + '>Nộp và chữa bài</button>' :
      '<p class="reason"><strong>' + (session.selected === lesson.answer ? 'Chính xác.' : 'Bạn chọn chưa đúng.') +
      '</strong> ' + lesson.reason + '</p><div class="actions" style="margin-top:12px"><button class="button" id="retry">Làm lại</button><a class="text-link small" href="' +
      (lesson.source ?? 'media/' + lesson.id + '-source.pdf') + '" target="_blank" rel="noopener">Đối chiếu PDF</a></div>');
  const mode = document.querySelector('#mode');
  mode.value = session.mode ?? 'practice';
  mode.disabled = feedback || Boolean(session.testStarted);
  mode.onchange = () => {
    lessonFocus?.clear();
    session.mode = mode.value;
    stopClip();
    player.pause();
    player.currentTime = 0;
    save(); applyMode();
  };
  document.querySelectorAll('[data-option]').forEach(button => button.onclick = () => choose(Number(button.dataset.option)));
  const submit = document.querySelector('#submit');
  if (submit) submit.onclick = () => {
    if (session.submitted || session.selected == null) return;
    lessonFocus?.clear();
    session.submitted = true;
    (session.attempts ??= []).push(session.selected);
    player.pause(); save(); renderQuiz(); applyMode();
    const transcriptHeading = document.querySelector('#transcript h3');
    transcriptHeading?.focus({preventScroll:true});
    if (innerWidth < 1001 && transcriptHeading) {
      const playerPanel = player.closest('.player');
      const stickyTop = parseFloat(getComputedStyle(playerPanel).top) || 0;
      const offset = playerPanel.offsetHeight + stickyTop + 14;
      window.scrollTo({top:scrollY + transcriptHeading.getBoundingClientRect().top - offset,behavior:'smooth'});
    }
    const next=lessons.slice(lessons.indexOf(lesson)+1).find(item=>item.book===lesson.book&&!state.sessions[item.id]?.submitted);
    lessonFocus?.graded(next&&session.mode!=='test'?()=>{location.hash='lesson/'+next.id}:null,
      N3Focus.summary(session.focus,[session.selected],[lesson.answer]));
  };
  const retry = document.querySelector('#retry');
  if (retry) retry.onclick = () => {
    lessonFocus?.clear();
    delete session.focus;
    closeSentence();
    stopClip(); player.pause(); player.currentTime = 0;
    Object.assign(session,{selected:null,submitted:false,position:0,testStarted:false,testEnded:false});
    save(); renderQuiz(); applyMode(); document.querySelector('.option').focus();
  };
  renderTranscript();
}
function choose(index, focus = true) {
  if (record().submitted || index >= lesson.options.length || index < 0) return;
  const session=record(),before=session.selected;
  if(before!==index){
    session.focus=N3Focus.track(session.focus,[before],[index],1,lessonFocus?.enabled);
    session.selected=index;
  }
  save(); renderQuiz();
  if(before!==index && session.mode!=='test')lessonFocus?.choose(true,()=>document.querySelector('#submit')?.click());
  if (focus) document.querySelector('[data-option="' + index + '"]').focus();
}
function renderTranscript() {
  const target = document.querySelector('#transcript');
  const aligned = lesson.cues.length > 0;
  target.innerHTML = '<h3 tabindex="-1">Lời thoại</h3>' +
    (!record().submitted ? '<p class="muted small">Mở sau khi nộp bài.</p>' :
      (aligned ? '<p class="muted small">Nghe từng câu, lưu để ôn hoặc bấm từ tiếng Nhật để tra.</p>' +
      '<div class="sentence-player" hidden><div class="side-title"><strong id="sentence-status" role="status"></strong>' +
      '<button class="button" id="close-sentence">Đóng</button></div><audio id="sentence-audio" controls preload="none" aria-label="Audio câu đang chọn"></audio><div class="actions sentence-nav"><button type="button" class="button" id="sentence-prev">← Câu trước</button><button type="button" class="button" id="sentence-next">Câu sau →</button></div></div>' +
      '<div class="transcript">' +
      lesson.cues.map(cue => '<div class="line sentence" id="sentence-' + cue.id + '"><div class="speaker">' + cue.speaker +
        ' · ' + time(cue.start) + '</div><div class="jp" lang="ja" data-line="' + cue.row + '">' + tokens(cue.text,cue.row) + '</div>' +
        '<div class="actions sentence-actions"><button class="button" data-listen="' + cue.id + '" aria-label="Nghe câu">Nghe</button>' +
        '<button class="button" data-loop-sentence="' + cue.id + '" aria-label="Lặp câu">Lặp</button>' +
        '<button class="button" data-context="' + cue.id + '" aria-label="Nghe kèm câu lân cận">Kèm ngữ cảnh</button>' +
        '<button class="button" data-save-sentence="' + cue.id + '" aria-label="Lưu câu">Lưu</button></div></div>').join('') :
      '<p class="muted small">Bấm từ tiếng Nhật để tra. Khi cần nghe lại một đoạn của track, dùng nút Đánh dấu. Bài này đang chờ rà mốc từng câu.</p>' +
      '<div class="transcript">' + lesson.lines.map(([speaker,text,language = 'ja'],row) =>
        '<div class="line"><div class="speaker">' + speaker + '</div><div class="jp" lang="' + language + '" data-line="' +
        row + '">' + tokens(text,row) + '</div></div>').join('')) +
      '</div><button class="button" id="lookup-selection" style="margin-top:10px">Tra cụm đã chọn</button>');
  if (record().submitted && aligned) {
    target.querySelector('#close-sentence').onclick = () => closeSentence(true);
    const step=dir=>{const index=lesson.cues.findIndex(c=>c===playingSentence?.cue);const cue=lesson.cues[index+dir];if(index>=0&&cue)playSentence(cue)};
    target.querySelector('#sentence-prev').onclick=()=>step(-1);
    target.querySelector('#sentence-next').onclick=()=>step(1);
    target.querySelectorAll('[data-listen],[data-loop-sentence],[data-context]').forEach(button => {
      button.onclick = () => {
        const {listen,loopSentence,context} = button.dataset;
        playSentence(cueFor(lesson.id,listen ?? loopSentence ?? context),Boolean(loopSentence),Boolean(context));
      };
    });
    target.querySelectorAll('[data-save-sentence]').forEach(button => {
      button.onclick = () => saveSentence(cueFor(lesson.id,button.dataset.saveSentence));
    });
    refreshSavedSentences();
  }
  target.querySelectorAll('[data-word]').forEach(button => button.onclick = () => openWord(lesson.words[button.dataset.word], Number(button.dataset.row)));
  target.querySelectorAll('.reading-token').forEach(button=>button.onclick=()=>{
    if (!getSelection().isCollapsed) return;
    const row=Number(button.closest('[data-line]').dataset.line);
    openWordContext([button.textContent,'','',button.dataset.base||button.textContent],{id:lesson.id,row,line:lesson.lines[row][1],position:player.currentTime},button.dataset.next);
  });
  if(record().submitted)lineTools(target,lesson.id);
  const lookup = document.querySelector('#lookup-selection');
  if (lookup) {
    lookup.onmousedown = event => event.preventDefault();
    lookup.onclick = () => {
      const selection = getSelection();
      const node = selection.anchorNode;
      const row = (node?.nodeType === 1 ? node : node?.parentElement)?.closest('[data-line]');
      const phrase = selection.toString().trim().slice(0,70);
      if (!phrase || !row || !target.contains(row)) { notify('Hãy bôi đen một từ hoặc cụm trong lời thoại.'); return; }
      openWord(lesson.words.find(entry => entry[0] === phrase || entry[3] === phrase) ?? [phrase,'',''],Number(row.dataset.line));
    };
  }
}
function highlightSentence(cue) {
  document.querySelector('.sentence.active')?.classList.remove('active');
  const row = cue ? document.querySelector('#sentence-' + cue.id) : null;
  if (row) row.classList.add('active');
  return row;
}
function closeSentence(restoreFocus = false) {
  if (!playingSentence) return;
  const {audio,cue} = playingSentence;
  audio.pause();
  playingSentence = null;
  audio.closest('.sentence-player').hidden = true;
  highlightSentence(null);
  if (restoreFocus) document.querySelector('[data-listen="' + cue.id + '"]')?.focus();
}
function playSentence(cue, loop = false, context = false) {
  if (restricted() || !record().submitted) {
    notify('Hãy nộp bài trước để mở lời thoại.');
    return;
  }
  player.pause();
  stopClip();
  const audio = document.querySelector('#sentence-audio');
  const src = sentenceAudio(lesson.id,cue.id,context);
  playingSentence = {audio,cue};
  const panel = audio.closest('.sentence-player');
  panel.hidden = false;
  document.querySelector('#sentence-status').textContent = (context ? 'Câu và ngữ cảnh' : loop ? 'Đang lặp câu' : 'Nghe câu') + ' · ' + time(cue.start);
  highlightSentence(cue);
  const index=lesson.cues.indexOf(cue);
  document.querySelector('#sentence-prev').disabled=index<=0;
  document.querySelector('#sentence-next').disabled=index>=lesson.cues.length-1;
  if (audio.getAttribute('src') !== src) audio.src = src;
  else audio.currentTime = 0;
  let remaining=loop?rounds():1;
  audio.loop=remaining===Infinity;
  audio.onended=()=>{
    if(playingSentence?.cue!==cue)return;
    if(--remaining>0){audio.currentTime=0;audio.play().catch(()=>notify('Bấm Phát để nghe tiếp.'))}
    else document.querySelector('#sentence-status').textContent='Đã nghe xong';
  };
  audio.playbackRate = state.speed;
  audio.onplay = () => { player?.pause(); stopClip(); };
  audio.onerror = () => notify('Không tải được đoạn audio của câu này.');
  audio.play().catch(error => {
    if (error.name !== 'AbortError' && playingSentence?.audio === audio) notify('Bấm Phát trong trình nghe câu để tiếp tục.');
  });
}
function refreshSavedSentences() {
  document.querySelectorAll('[data-save-sentence]').forEach(button => {
    const saved = state.marks.some(item => item.id === lesson.id && item.cue === button.dataset.saveSentence);
    button.textContent = saved ? 'Đã lưu' : 'Lưu';
    button.setAttribute('aria-label', saved ? 'Đã lưu câu' : 'Lưu câu');
    button.disabled = saved;
  });
}
function saveSentence(cue) {
  if (state.marks.some(item => item.id === lesson.id && item.cue === cue.id)) return;
  const mark = {key:'cue-' + lesson.id + '-' + cue.id,id:lesson.id,cue:cue.id,at:cue.start,start:cue.start,end:cue.end,done:false};
  state.marks.unshift(mark);
  save(); refreshSavedSentences(); renderMarks();
  notify('Đã lưu câu vào mục Ôn lại.', () => {
    state.marks = state.marks.filter(item => item !== mark);
    save();
    if (lesson) { refreshSavedSentences(); renderMarks(); }
    else render();
  });
}
function openWord(entry, row) {
  openWordContext(entry,{id:lesson.id, row, line:lesson.lines[row][1], position:player.currentTime});
}
async function openWordContext(entry,context,following='') {
  const [surface,hint,gloss,base=surface] = entry;
  const {row} = context;
  const ticket=Symbol();
  openWordContext.ticket=ticket;
  dictionary.innerHTML='<div class="lookup-head"><span class="meta">Nhật – Việt</span><button class="button" id="close-word">Đóng</button></div>' +
    '<h2 class="jp" id="lookup-title" lang="ja">'+safe(surface)+'</h2><div id="lex-result" aria-live="polite"><p>'+safe(gloss||'Đang mở từ điển…')+'</p></div>';
  dictionary.querySelector('#close-word').onclick=()=>dictionary.close();
  if(!dictionary.open)dictionary.showModal();
  let hit,failed=false;
  try { hit=await nhatViet.lookup(base,base===surface?following:''); if(!hit && base!==surface)hit=await nhatViet.lookup(surface); } catch {failed=true;}
  if(ticket!==openWordContext.ticket || !dictionary.open)return;
  const root=gloss ? base : hit?.root || base;
  const reading=hint || hit?.reading || '';
  const meaning=gloss || hit?.meaning || '';
  const already=state.words.find(item=>item.root===root && item.contexts.some(note=>note.id===context.id && note.row===row));
  const extra=gloss && hit?.meaning && gloss!==hit.meaning;
  dictionary.querySelector('#lex-result').innerHTML =
    '<p class="muted jp">'+safe([root!==surface?'Dạng gốc '+root:'',reading].filter(Boolean).join(' · '))+'</p>'+
    (hit?.pos?'<p class="lex-type">'+safe(hit.pos)+'</p>':'')+
    '<p class="lex-definition">'+safe(meaning || (failed?'Chưa tải được từ điển trên máy này.':'Chưa tìm thấy mục từ phù hợp.'))+'</p>'+
    (extra?'<details class="lex-more"><summary>Nghĩa trong từ điển</summary><p class="lex-definition">'+safe(hit.meaning)+'</p></details>':'')+
    '<p class="jp line" lang="ja">'+safe(context.line)+'</p><div class="actions">'+
    '<button class="button primary" id="save-word"'+(already && (already.meaning||!meaning)?' disabled>Đã lưu câu này':already?'>Cập nhật nghĩa':'>Lưu từ')+'</button>'+
    (failed?'<button class="button" id="lex-retry">Thử lại</button>':'')+
    '<a class="text-link small" target="_blank" rel="noopener" href="https://mazii.net/vi-VN/search/word/javi/'+encodeURIComponent(root)+'">Tra thêm trên Mazii</a></div>'+
    '<div class="lex-footer muted"><span>'+(failed?'Từ điển chưa sẵn sàng':nhatViet.stored()?'Đã lưu từ điển trên máy':'Từ điển trong phiên này')+'</span><a target="_blank" rel="noopener" href="nhat-viet-credits.txt">Nguồn và giấy phép</a></div>';
  const pronounce=document.createElement('button');
  pronounce.className='button';pronounce.textContent='Nghe cách đọc';
  dictionary.querySelector('#save-word').after(pronounce);
  speakTerm(pronounce,reading||root);
  const retry=dictionary.querySelector('#lex-retry');
  if(retry)retry.onclick=()=>openWordContext(entry,context,following);
  dictionary.querySelector('#save-word').onclick=()=>{
    let item=state.words.find(item=>item.root===root);
    if(!item){item={root,surface,reading,meaning,contexts:[],done:false};state.words.unshift(item);}
    if(!item.meaning && meaning)Object.assign(item,{surface,reading,meaning});
    if(!already)item.contexts.push(context);
    item.done=false;
    save();dictionary.close();notify('Đã lưu từ và câu gốc.');
  };
}
function restricted() {
  return lesson && record().mode === 'test' && !record().submitted;
}
function applyMode() {
  if (!player) return;
  const test = restricted();
  const area=document.querySelector('.range-tools');
  if(area){area.hidden=!!test;if(test)area.clearRange()}
  const fragments=document.querySelector('.fragments');
  if(fragments)fragments.hidden=!!test;
  document.querySelector('#mark').hidden=!!test;
  player.hidden = test;
  player.controls = !test;
  for (const id of ['rewind','speed']) document.querySelector('#'+id).disabled = Boolean(test);
  const button = document.querySelector('#test-play');
  button.hidden = !test;
  button.disabled = Boolean(record().testStarted);
  button.textContent = record().testEnded ? 'Đã nghe xong' : record().testStarted ? 'Đang phát…' : 'Phát bài nghe';
  player.playbackRate = test ? 1 : state.speed;
}
function stopClip() {
  clearPlaybackTimers();
  clip = null;
  const button = document.querySelector('#stop-loop');
  if (button) button.hidden = true;
  const status = document.querySelector('#clip-state');
  if (status) status.textContent = '';
}
function startPlayback() {
  closeSentence();
  player.play().catch(() => notify('Trình duyệt chưa phát được. Hãy bấm Phát để nghe.'));
}
function playMark(mark, loop) {
  if (restricted()) {
    notify('Hãy nộp bài trước để nghe lại đoạn đã lưu.');
    return;
  }
  const cue = cueFor(mark.id,mark.cue);
  if (cue) { playSentence(cue,loop); return; }
  stopClip();
  clip = {remaining:loop?rounds():1,start:mark.start,end:Math.max(mark.start+0.2,Math.min(player.duration || mark.end,mark.end)),loop};
  player.currentTime = mark.start;
  document.querySelector('#stop-loop').hidden = false;
  clip.total=clip.remaining;showLoopStatus();clipWatcher=setInterval(checkClip,30);
  startPlayback();
}
function addMark() {
  if(restricted())return notify('Nộp bài trước khi lưu đoạn nghe.');
  if (playingSentence) {
    saveSentence(playingSentence.cue);
    return;
  }
  if(clip){saveRange(clip.start,clip.end);return}
  const position = player.currentTime;
  if (player.readyState < 1) { notify('Audio đang tải.'); return; }
  const start=Math.max(0,position-6),end=Math.min(player.duration||position+1,position+1);
  if(state.marks.some(m=>m.id===lesson.id&&!m.cue&&Math.abs(m.start-start)<.25&&Math.abs(m.end-end)<.25))return notify('Đã lưu đoạn này.');
  const mark = {key: crypto.randomUUID(), id:lesson.id, at:position,start,end,done:false};
  state.marks.unshift(mark); save(); renderMarks();
  notify('Đã lưu đoạn ở ' + time(position) + '.', () => {
    state.marks = state.marks.filter(item => item.key !== mark.key);
    save(); if (lesson) renderMarks(); else render();
  });
}
function renderMarks() {
  const target = document.querySelector('#lesson-marks');
  const marks = state.marks.filter(item => item.id === lesson.id);
  target.innerHTML = marks.length ? marks.map(mark => {
    const cue = cueFor(mark.id,mark.cue);
    if (cue && !record().submitted) return '<article class="saved"><strong>Câu đã lưu · ' + time(cue.start) + '</strong><a class="text-link small" href="#review">Nghe trong mục Ôn lại</a></article>';
    return '<article class="saved"><strong>' + (cue ? 'Câu đã lưu · ' : 'Đoạn ') + time(mark.start)+(cue?'':' – '+time(mark.end)) + '</strong>' +
      (cue ? '<p class="jp small" lang="ja">' + safe(cue.text) + '</p>' : '') +
      '<div class="actions"><button class="button" data-play="' + mark.key + '">Phát đoạn</button><button class="button" data-repeat="' +
      mark.key + '">Lặp đoạn</button></div></article>';
  }).join('') :
    '<p class="empty small">Bấm Đánh dấu khi nghe hụt để lưu đoạn vừa phát.</p>';
  target.querySelectorAll('[data-play],[data-repeat]').forEach(button => button.onclick = () =>
    playMark(marks.find(mark => mark.key === (button.dataset.play ?? button.dataset.repeat)), Boolean(button.dataset.repeat)));
}
function initializeLesson(params) {
  player = document.querySelector('#audio');
  setupRange();
  const activePlayer = player;
  const session = record();
  state.last = lesson.id;
  const fromMark = state.marks.find(item => item.key === params.get('mark') && item.id === lesson.id);
  const requested = params.has('time') ? Number(params.get('time')) : null;
  const position = fromMark?.start ?? (Number.isFinite(requested) ? Math.max(0,requested-3) : Math.max(0,session.position-3));
  if (session.mode === 'test' && !session.submitted && (fromMark || Number.isFinite(requested))) {
    session.mode = 'practice';
    session.testStarted = false;
    session.testEnded = false;
  }
  if (session.mode === 'test' && session.testStarted && !session.submitted) session.testEnded = true;
  const speed = document.querySelector('#speed');
  speed.value = String(state.speed).replace(/^0\./,'.');
  player.onloadedmetadata = () => {
    if (!restricted()) {
      activePlayer.currentTime = Math.min(position,activePlayer.duration);
      if (fromMark && !fromMark.cue) playMark(fromMark,params.has('loop'));
    }
  };
  player.onplay = () => {if(clip?.waiting)stopClip();closeSentence()};
  player.ontimeupdate = () => {
    if (activePlayer !== player) return;
    checkClip();
    if(!playingSentence&&session.submitted&&lesson.cues.length)highlightSentence(lesson.cues.find(c=>activePlayer.currentTime>=c.start&&activePlayer.currentTime<c.end));
    session.position = activePlayer.currentTime;
    if (Date.now() - savedAt > 700) { savedAt = Date.now(); save(); }
  };
  player.onpause = save;
  player.onended = () => {
    if (restricted()) { session.testEnded = true; applyMode(); }
    else checkClip();
    save();
  };
  player.onerror = () => {stopClip();notify('Không tải được audio của bài này.')};
  speed.onchange = () => {
    state.speed = Number(speed.value);
    if (playingSentence) playingSentence.audio.playbackRate = state.speed;
    applyMode(); save();
  };
  document.querySelector('#rewind').onclick = () => { stopClip(); player.currentTime = Math.max(0,player.currentTime-5); };
  document.querySelector('#mark').onclick = addMark;
  document.querySelector('#stop-loop').onclick = () => { stopClip(); player.pause(); };
  document.querySelector('#test-play').onclick = () => {
    session.testStarted = true;
    player.currentTime = 0;
    player.play().catch(() => { session.testStarted = false; save(); renderQuiz(); applyMode(); notify('Chưa phát được audio. Hãy thử lại.'); });
    save(); renderQuiz(); applyMode();
  };
  lessonFocus=N3Focus.mount(main,{hint:'Chọn đáp án: nộp sau 3 giây · Chữa bài: 10 giây (chế độ Luyện tập)',
    blocked:()=>!activePlayer.paused||Boolean(playingSentence?.audio&&!playingSentence.audio.paused)});
  renderQuiz(); renderMarks(); applyMode(); save();
  if(session.submitted)lessonFocus.report(N3Focus.summary(session.focus,[session.selected],[lesson.answer]));
  const cue = fromMark && cueFor(lesson.id,fromMark.cue);
  if (cue && session.submitted) {
    const row = highlightSentence(cue);
    row?.querySelector('[data-listen]').focus({preventScroll:true});
    requestAnimationFrame(() => row?.scrollIntoView({block:'center'}));
  }
}
function reviewPage() {
  const words = reviewTab === 'words';
  const excerpts=reviewTab==='excerpts';
  const items = state[reviewTab];
  return '<header class="page-head"><h1>Ôn lại</h1><p class="muted">' + pendingCount() +
    ' mục cần ôn</p><div class="actions"><a class="button primary" href="#errors">Ôn câu sai tự động</a><a class="button" href="#insights">Thống kê</a></div></header><div class="review-tabs"><button class="button" data-tab="marks" aria-pressed="' +
    (!words&&!excerpts) + '">Đoạn nghe hụt · ' + state.marks.length + '</button><button class="button" data-tab="words" aria-pressed="' +
    words + '">Từ đã lưu · ' + state.words.length + '</button><button class="button" data-tab="excerpts" aria-pressed="'+excerpts+'">Dòng đã lưu · '+state.excerpts.length+'</button></div><section class="panel" id="review-items">' +
    (items.length ? [...items].sort((a,b) => Number(a.done)-Number(b.done)).map((item,index) => {
      const key = encodeURIComponent(words ? item.root : item.key);
      let body;
      if(excerpts)body=excerptBody(item);
      else if (words) {
        body = '<strong class="jp" lang="ja">' + safe(item.root) + '</strong><p class="context jp" lang="ja">' +
          safe(item.contexts[0].line) + '</p><details><summary>Xem nghĩa và câu đã lưu</summary><p>' +
          safe([item.reading,item.meaning].filter(Boolean).join(' · ') || 'Chưa lưu nghĩa.') +
          '</p>' + item.contexts.map(note => '<div class="line"><p class="jp" lang="ja">' + safe(note.line) +
            '</p><a class="text-link small" href="#' + (note.id.startsWith('reading/') ? safe(note.id) : 'lesson/' + safe(note.id)) + '?row='+note.row+'">' +
            safe(lessonById.get(note.id)?.book ?? studyDestination(note.id)?.title ?? 'Luyện đọc') + ' · Mở bài</a></div>').join('') + '</details>';
      } else {
        const original = lessonById.get(item.id);
        const cue = cueFor(item.id,item.cue);
        body = '<strong>' + original.name + ' · ' + time(item.start) + ' – '+time(item.end) + '</strong><p class="muted small">' +
          original.book + ' · ' + original.track + '</p><audio controls preload="none" aria-label="Đoạn audio ' +
          (index+1) + '" data-preview="' + key + '" src="' + (cue ? sentenceAudio(item.id,cue.id) : lessonAudio(original)) +
          '"></audio>' + (cue ? '<details><summary>Xem câu đã lưu</summary><p class="context jp" lang="ja">' +
          safe(cue.text) + '</p></details>' : '') + '<a class="text-link small" href="#lesson/' + item.id + '?mark=' + key +
          (cue ? '">Mở câu trong bài' : '&loop">Mở trong bài và lặp đoạn') + '</a>';
      }
      return '<article class="saved">' + body + '<div class="actions"><button class="button" data-toggle="' + key + '">' +
        (item.done ? 'Cần ôn lại' : 'Đã nắm') + '</button><button class="button" data-remove="' + key + '">Bỏ lưu</button></div></article>';
    }).join('') : '<p class="empty">' + (excerpts?'Bấm ☆ bên cạnh dòng muốn ôn.':words ? 'Từ bạn lưu khi chữa bài sẽ xuất hiện ở đây.' : 'Đoạn bạn đánh dấu khi nghe sẽ xuất hiện ở đây.') +
    '</p>') + '</section><div class="actions"><button class="button" id="export">Xuất bản sao tiến độ</button><button class="button" id="import">Nhập bản sao</button></div>';
}
function initializeReview() {
  document.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => { reviewTab = button.dataset.tab; render(); });
  const bucket = reviewTab;
  const field = bucket === 'words' ? 'root' : 'key';
  const itemFor = encoded => state[bucket].find(item => item[field] === decodeURIComponent(encoded));
  document.querySelectorAll('[data-toggle]').forEach(button => button.onclick = () => {
    const item = itemFor(button.dataset.toggle);
    item.done = !item.done; save(); render();
  });
  document.querySelectorAll('[data-remove]').forEach(button => button.onclick = () => {
    const item = itemFor(button.dataset.remove);
    state[bucket] = state[bucket].filter(saved => saved !== item); save(); render();
    notify('Đã bỏ lưu.', () => { state[bucket].unshift(item); save(); render(); });
  });
  reviewControls(bucket,itemFor);
  const previews = [...document.querySelectorAll('[data-preview]')];
  for (const audio of previews) {
    const item = itemFor(audio.dataset.preview);
    const cue = cueFor(item.id,item.cue);
    audio.onplay = () => {
      previews.forEach(other => { if (other !== audio) other.pause(); });
      if (!cue && (audio.currentTime < item.start || audio.currentTime >= item.end - .15)) audio.currentTime = item.start;
    };
    if (!cue) audio.ontimeupdate = () => { if (audio.currentTime >= item.end - .13) audio.pause(); };
  }
  document.querySelector('#export').onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
    const link = document.createElement('a');
    link.href=url; link.download='chokai-tien-do.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  };
  document.querySelector('#import').onclick = () => document.querySelector('#restore').click();
}
function validateBackup(value) {
  if (value?.version !== 1 || !Array.isArray(value.marks) || !Array.isArray(value.words) || !value.sessions || typeof value.sessions !== 'object') throw Error('format');
  const clean = emptyState();
  clean.examQuestions=N3Engine.cleanExamRecords(value.examQuestions);
  clean.reviewSchedule=N3Engine.cleanReviewSchedule(value.reviewSchedule);
  clean.qualityFlags=N3Engine.cleanQualityFlags(value.qualityFlags);
  clean.simulations=N3Engine.cleanSimulations(value.simulations,N3Hub.simValidRef);
  clean.dailyPlans=N3Next.cleanPlans(value.dailyPlans);
  if(Array.isArray(value.excerpts))clean.excerpts=value.excerpts.filter(x=>x&&typeof x.id==='string'&&
    (lessonById.has(x.id)||(x.id.startsWith('reading/')&&readingLocation(x.id.slice(8))))&&
    Number.isSafeInteger(x.row)&&x.row>=0&&x.key===x.id.replace('/','-')+'-'+x.row&&typeof x.line==='string'&&x.line.length<=10000).map(x=>({...x,tag:validLabel(x.tag),done:Boolean(x.done)}));
  clean.mocks = cleanSpeedMockProgress(value.mocks);
  clean.shinSounds = cleanShinSounds(value.shinSounds);
  clean.speedWarmup = cleanSpeedWarmup(value.speedWarmup);
  for (const [id,item] of Object.entries(value.readings ?? {})) {
    if (!readingLocation(id) || !Array.isArray(item?.answers)) continue;
    const count = readingAnswerKey[id]?.answers.length;
    const length = count ?? Math.min(item.answers.length,24);
    const answers = Array.from({length},(_,index) => (id==='sou-70'?[1,2]:[1,2,3,4]).includes(item.answers[index]) ? item.answers[index] : null);
    clean.readings[id] = {answers,submitted:Boolean(count && item.submitted && answers.every(answer => answer !== null)),completed:Boolean(item.completed),
      focus:N3Focus.clean(item.focus,length,(n)=>Number.isInteger(n)&&n>=1&&n<=4)};
  }
  const seconds = number => typeof number === 'number' && Number.isFinite(number) && number >= 0 && number <= 1200;
  const text = value => typeof value === 'string' && value.length <= 500;
  const answer = (index,id) => Number.isInteger(index) && index >= 0 && index < lessonById.get(id).options.length;
  clean.last = lessonById.has(value.last) ? value.last : '';
  clean.resume = studyDestination(value.resume)?.path ?? '';
  clean.speed = [.75,1,1.15,1.25].includes(value.speed) ? value.speed : 1;
  for (const {id} of lessons) {
    const current = value.sessions[id];
    if (!current || typeof current !== 'object') continue;
    const selected = answer(current.selected,id) ? current.selected : null;
    clean.sessions[id] = {position:seconds(current.position) ? current.position : 0,selected,submitted:Boolean(current.submitted && selected !== null),
      attempts:Array.isArray(current.attempts) ? current.attempts.filter(index => answer(index,id)).slice(-100) : [],
      mode:current.mode === 'test' ? 'test' : 'practice',testStarted:Boolean(current.testStarted),testEnded:Boolean(current.testEnded),
      focus:N3Focus.clean(current.focus,1,n=>answer(n,id))};
  }
  clean.marks = value.marks.filter(item => item && lessonById.has(item.id) && /^[\w-]{1,64}$/.test(item.key) && seconds(item.at) && seconds(item.start) && seconds(item.end) && item.end >= item.start)
    .map(({key,id,at,start,end,done,cue,tag}) => {
      const sentence = cueFor(id,cue);
      return sentence
        ? {key:'cue-' + id + '-' + sentence.id,id,cue:sentence.id,at:sentence.start,start:sentence.start,end:sentence.end,tag:validLabel(tag),done:Boolean(done)}
        : {key,id,at,start,end,tag:validLabel(tag),done:Boolean(done)};
    });
  clean.marks = [...new Map(clean.marks.map(item => [item.key,item])).values()];
  clean.words = value.words.filter(item => item && item.root && [item.root,item.surface,item.reading,item.meaning].every(text) && Array.isArray(item.contexts)).map(item => ({
    root:item.root,tag:validLabel(item.tag),surface:item.surface,reading:item.reading,meaning:item.meaning,done:Boolean(item.done),
    contexts:item.contexts.flatMap(note => {
      if (!note || !Number.isInteger(note.row) || note.row < 0 || !seconds(note.position)) return [];
      const audioLine = lessonById.get(note.id)?.lines[note.row]?.[1];
      const readingLine = typeof note.id === 'string' && note.id.startsWith('reading/') &&
        readingLocation(note.id.slice(8)) && text(note.line) ? note.line : null;
      const line = audioLine ?? readingLine;
      return line ? [{id:note.id,row:note.row,position:note.position,line}] : [];
    })
  })).filter(item => item.contexts.length);
  return clean;
}
document.querySelector('#restore').onchange = async event => {
  const input = event.target;
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  try {
    if (file.size > 5_000_000) throw Error('size');
    const restored = validateBackup(JSON.parse(await file.text()));
    if (!confirm('Thay tiến độ hiện tại bằng bản sao này?')) return;
    stopSpeedMock?.();
  stopSpeedWarmup?.();
    stopShinSounds?.();
    state = restored; save(); render(); notify('Đã khôi phục tiến độ.');
  } catch { notify('Tệp này không phải bản sao tiến độ hợp lệ của Chōkai.'); }
};
function stopActiveStudy() {
  N3Hub.stop(); N3Focus.stop(); lessonFocus=null;
  document.querySelectorAll('#review-items audio').forEach(a=>a.pause());
  clearPlaybackTimers();
  stopSpeedMock?.();
  stopSpeedWarmup?.();
  stopShinSounds?.();
  clearInterval(stopReadingTimer);
  closeSentence();
  if (player) {
    player.pause();
    player.ontimeupdate = null;
    player.onloadedmetadata = null;
    player.onended = null;
    player.onerror = null;
  }
  player = null; clip = null;
  if (dictionary.open) dictionary.close();
}

function render() {
  stopActiveStudy();
  const [path,query] = (location.hash.slice(1) || 'home').split('?');
  if (path !== lastRenderedPath) {
    const destination = studyDestination(path === 'speed-warmup' ? 'speed-warmup/sounds' : path);
    if (destination) state.resume = destination.path;
    lastRenderedPath = path;
  }
  const [page,id] = path.split('/');
  N3Hub.setKana(N3Hub.kanaEnabled());
  if(N3Hub.routes.includes(page)){
    lesson=null;
    const active=page==='exams'?'exams':'tools';
    document.querySelectorAll('#nav a').forEach(link=>{if(link.dataset.page===active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
    main.innerHTML=N3Hub.renderPage(page,id);
    N3Hub.initPage(page,id,new URLSearchParams(query));
    if(page==='exams'&&id)N3Next.attach(main);
    if(storageProblem)notify('Không truy cập được dữ liệu lưu của trình duyệt.');
    save();return;
  }
  lesson = page === 'lesson' ? lessonById.get(id) ?? null : null;
  const mock = page === 'mock' && Object.hasOwn(speedMockData,id) ? speedMockData[id] : null;
  const shinSounds = Object.hasOwn(shinPracticeChapters,page) ? shinPracticeChapters[page] : null;
  const soundExercise = shinSounds?.exercises.find(exercise => exercise.id === id);
  const warmup = page === 'speed-warmup' ? (Object.hasOwn(speedWarmup,id) ? id : 'sounds') : null;
  const reading = page === 'reading' ? readingLocation(id) : null;
  const current = lesson || mock || shinSounds || warmup ? 'library' : ['home','library','reading','review'].includes(page) ? page : 'home';
  document.querySelectorAll('#nav a').forEach(link => {
    if (link.dataset.page === current) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  main.innerHTML = lesson ? lessonPage() : mock ? speedMockPage(mock) : warmup ? speedWarmupPage(warmup) :
    shinSounds ? (soundExercise ? shinSoundPage(soundExercise,shinSounds) : shinSoundsOverview(shinSounds)) :
    current === 'reading' ? (reading ? readingPage(reading) : readingOverview()) :
    current === 'library' ? library() : current === 'review' ? reviewPage() : home();
  if (reading) {initReading(reading);N3Hub.addQualityFlag("reading:"+reading.id);}
  else if(current==='reading')exerciseIndex();
  else if (lesson) {initializeLesson(new URLSearchParams(query));N3Hub.addQualityFlag("lesson:"+lesson.id);}
  else if (mock) initializeSpeedMock(id,mock);
  else if (warmup) initializeSpeedWarmup(warmup);
  else if (shinSounds) {
    if (soundExercise) initializeShinSound(soundExercise,shinSounds);
    else if (shinSounds.examples) {
      const samples = [...main.querySelectorAll('.sou-examples audio')];
      for (const sample of samples) sample.onplay = () => {
        for (const other of samples) if (other !== sample) other.pause();
      };
      stopShinSounds = () => {
        for (const sample of samples) sample.pause();
        stopShinSounds = null;
      };
    }
  }
  else if (current === 'library') {
    const filters = new URLSearchParams(query);
    const selectedBook = filters.get('book');
    const section = speedSections.find(item => item.id === filters.get('part'));
    if (bookInventory.some(item => item.id === selectedBook)) document.querySelector('#lesson-book').value = selectedBook;
    if (section) document.querySelector('#lesson-type').value = section.category;
    updateLibrary();
    for (const selector of ['#find-lesson','#lesson-book','#lesson-type','#lesson-status']) document.querySelector(selector).addEventListener('input',updateLibrary);
  } else if (current === 'review') initializeReview();
  if (reading||lesson||mock||soundExercise)N3Next.attach(main);
  if (storageProblem) notify('Không truy cập được dữ liệu lưu của trình duyệt.');
  save();
}
window.addEventListener('hashchange', () => {
  window.scrollTo(0,0);
  if (!appReady) return;
  stopActiveStudy();
  const applied = progressSync?.applyRemote(true);
  main.focus({preventScroll:true});
  if (!applied) render();
});
window.addEventListener('pagehide',save);
window.addEventListener('keydown',event => {
  if (!lesson || dictionary.open || event.ctrlKey || event.altKey || event.metaKey || /INPUT|SELECT|TEXTAREA|BUTTON|A/.test(event.target.tagName)) return;
  if (event.key.toLowerCase() === 'm') { event.preventDefault(); addMark(); }
  else if (event.key.toLowerCase() === 'j' && !restricted()) { event.preventDefault(); document.querySelector('#rewind').click(); }
  else if (/^[1-4]$/.test(event.key)) choose(Number(event.key)-1,false);
});
async function start() {
  const status = document.querySelector('#sync-status');
  try {
    const {startSupabaseSession} = await import('./supabase-session.mjs?v=1');
    const onAuthRequired = await startSupabaseSession(() => progressSync?.sync());
    const {createProgressSync} = await import('./progress-sync.mjs?v=6');
    progressSync = createProgressSync({
      getState:() => state,
      onAuthRequired,
      showStatus:message => { status.textContent = message; },
      canApply:() => !appReady || !studyDestination((location.hash.slice(1) || 'home').split('?')[0]),
      applyState:next => {
        state = validateBackup(next);
        if (appReady) render();
        else save();
      }
    });
    await Promise.race([progressSync.sync(),new Promise(resolve => setTimeout(resolve,1400))]);
  } catch {
    status.textContent = 'Lưu trên trình duyệt này';
  }
  appReady = true;
  render();
  N3Offline.register();
}
start();
