'use strict';

const shinPracticeChapters = {
  'shin-sounds':{
    id:'shin-sounds', title:'音声の特徴に慣れる', subtitle:'Làm quen với đặc điểm âm thanh',
    section:'実力養成編 I', groups:shinSoundGroups, exercises:shinSoundExercises
  },
  'shin-speech':{
    id:'shin-speech', title:'発話表現', subtitle:'Chọn cách nói phù hợp với tình huống',
    section:'実力養成編 II', groups:shinSpeechGroups, exercises:shinSpeechExercises
  },
  'shin-response':{
    id:'shin-response', title:'即時応答', subtitle:'Phản xạ nhanh',
    section:'実力養成編 III', groups:shinResponseGroups, exercises:shinResponseExercises
  },
  'shin-tasks':{
    id:'shin-tasks', title:'課題理解', subtitle:'Hiểu việc cần làm',
    section:'実力養成編 IV', groups:shinTaskGroups, exercises:shinTaskExercises
  },
  'shin-points':{
    id:'shin-points', title:'ポイント理解', subtitle:'Nắm thông tin trọng điểm',
    section:'実力養成編 V', groups:shinPointGroups, exercises:shinPointExercises
  },
  'shin-gist':{
    id:'shin-gist', title:'概要理解', subtitle:'Hiểu ý chính toàn đoạn',
    section:'実力養成編 VI', countUnit:'tình huống', groups:shinGistGroups, exercises:shinGistExercises
  },
  'sou-pronunciation':souPronunciation,
  'sou-grammar-1':souGrammarOne,
  'sou-grammar-2':souGrammarTwo,
  ...souCourseChapters
};
let stopShinSounds = null;

function shinExerciseTracks(exercise) {
  const track = (number,prefix = '') => ({number,label:prefix + shinTrackLabel([{number}],exercise.disc)});
  if (exercise.track) return [track(exercise.track)];
  const tracks = exercise.items.flatMap((item,index) => {
    if (!item.track) return [];
    if (!exercise.steps) return [track(item.track,'Câu ' + (exercise.situationSize ? Math.floor(index / exercise.situationSize) + 1 : index + 1) + ' · ')];
    const situation = Math.floor(index / exercise.situationSize) + 1;
    const label = index % exercise.situationSize === 0 ? 'Đoạn nghe' : 'Câu hỏi';
    return [track(item.track,'Tình huống ' + situation + ' · ' + label + ' · ')];
  });
  return exercise.leadTrack ? [track(exercise.leadTrack,'Hướng dẫn · '),...tracks] : tracks;
}

function shinTrackLabel(tracks, defaultDisc = '') {
  const first = tracks[0].number;
  const last = tracks.at(-1).number;
  const disc = /^[ab]/.test(first) ? defaultDisc === '1' ? (first[0] === 'a' ? '1' : '2') :
    first[0].toUpperCase() : defaultDisc;
  const number = track => track.replace(/^[ab]/,'');
  return (disc ? 'CD ' + disc + ' · ' : '') + 'Track ' + number(first) +
    (tracks.length > 1 ? '–' + number(last) : '');
}

function normalizedSoundAnswer(text) {
  return (text ?? '').normalize('NFKC').replace(/[\s。、,.!?]/gu,'')
    .replace(/[ァ-ヶ]/gu, char => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

function cleanShinSounds(value) {
  const clean = {};
  for (const exercise of Object.values(shinPracticeChapters).flatMap(chapter => chapter.exercises)) {
    const stored = value?.[exercise.id];
    if (!Array.isArray(stored?.answers)) continue;
    const tracks = shinExerciseTracks(exercise);
    clean[exercise.id] = {
      answers:exercise.items.map(({options,selfReview,fields},index) => {
        const response = stored.answers[index];
        if (fields) return cleanSoundFields(fields,response);
        if (options) return Number.isInteger(response) && response >= 0 && response < options.length ? response : null;
        return typeof response === 'string' ? response.slice(0,selfReview ? 500 : 100) : '';
      }),
      submitted:stored.submitted === true,
      track:tracks.some(track => track.number === stored.track) ? stored.track : tracks[0].number,
      position:Number.isFinite(stored.position) && stored.position >= 0 && stored.position <= 300 ? stored.position : 0,
      focus:N3Focus.clean(stored.focus,exercise.items.length,(n,i)=>Number.isInteger(n)&&n>=0&&n<(exercise.items[i].options?.length??0))
    };
  }
  return clean;
}

function cleanSoundFields(fields,response) {
  const values = Array.isArray(response) ? response : [];
  return fields.map((_,index) => typeof values[index] === 'string' ? values[index].slice(0,100) : '');
}

function normalizedSoundField(text) {
  return normalizedSoundAnswer(text).replace(/[/／・]/gu,'');
}

function hasSoundAnswer(item, response) {
  if (item.fields) return response?.some(value => Boolean(normalizedSoundField(value))) ?? false;
  return item.options ? Number.isInteger(response) : Boolean(normalizedSoundAnswer(response ?? ''));
}

function correctSoundAnswer(item, response) {
  if (item.selfReview) return false;
  if (item.options) return item.answer === response;
  if (item.fields) return item.fields.every((accepted,index) =>
    accepted.some(answer => normalizedSoundField(answer) === normalizedSoundField(response?.[index])));
  const typed = normalizedSoundAnswer(response ?? '');
  return Boolean(typed) && [item.answer,item.reading].some(answer => normalizedSoundAnswer(answer) === typed);
}

function shinPracticeCount(chapter) {
  return chapter.exercises.reduce((total,exercise) => total + exercise.items.length / (exercise.situationSize ?? 1),0);
}

function souPracticeProgress() {
  const exercises = Object.values(shinPracticeChapters).filter(chapter => chapter.book === 'sou').flatMap(chapter => chapter.exercises);
  const submitted = exercises.filter(exercise => state.shinSounds[exercise.id]?.submitted).length;
  return submitted + '/' + exercises.length + ' bài đã nộp';
}

function shinSoundsEntry(book = 'shin') {
  const chapters = Object.values(shinPracticeChapters).filter(chapter => (chapter.book ?? 'shin') === book);
  if (book === 'sou') return souSectionNames.map(section =>
    '<section class="practice-section sou-section"><h2 lang="ja">' + section + '</h2>' +
    chapters.filter(chapter => chapter.section === section).map(practiceChapterCard).join('') + '</section>'
  ).join('');
  return chapters.map(practiceChapterCard).join('');
}

function practiceChapterCard(chapter) {
  const done = chapter.exercises.filter(exercise => state.shinSounds[exercise.id]?.submitted).length;
  const label = chapter.review ? chapter.subtitle : chapter.title;
  return '<section class="panel sounds-entry"><div><h3 lang="ja">' + chapter.title + '</h3>' +
    '<p class="small muted">' + chapter.subtitle + ' · ' + shinPracticeCount(chapter) + ' ' + (chapter.countUnit ?? 'câu') + ' · ' +
    done + '/' + chapter.exercises.length + ' bài đã nộp</p></div>' +
    '<a class="button primary" aria-label="Mở ' + label + '" href="#' + chapter.id + '">Mở phần luyện nghe</a></section>';
}

function practiceChapterLink(id, prefix) {
  const chapter = shinPracticeChapters[id];
  return chapter ? '<a class="button" href="#' + chapter.id + '">' + prefix + ' · ' + safe(chapter.title) + '</a>' : '';
}

function practiceReviewScore(chapter) {
  if (!chapter.review) return '';
  const total = chapter.exercises.reduce((sum,exercise) => sum + exercise.points * exercise.items.length,0);
  const submitted = chapter.exercises.filter(exercise => state.shinSounds[exercise.id]?.submitted);
  const points = submitted.reduce((sum,exercise) => {
    const saved = state.shinSounds[exercise.id];
    return sum + exercise.points * exercise.items.filter((item,index) => correctSoundAnswer(item,saved.answers[index])).length;
  },0);
  return '<section class="panel sounds-review"><h2>' +
    (submitted.length === chapter.exercises.length ? 'Điểm tổng kết' : 'Điểm các phần đã nộp') +
    '</h2><p><strong>' + points + '/' + total + ' điểm</strong> · ' +
    submitted.length + '/' + chapter.exercises.length + ' phần đã nộp</p></section>';
}

function shinSoundsOverview(chapter) {
  const examples = chapter.examples?.length ? '<details class="panel sou-examples"><summary>Nghe hướng dẫn và ví dụ</summary>' +
    chapter.examples.map(([track,label]) => '<label class="small">' + safe(label) + ' · ' +
      shinTrackLabel([{number:track}],'1') + '<audio controls preload="none" aria-label="' + safe(label) +
      '" src="' + chapter.audioMedia + track + '.mp3"></audio></label>').join('') + '</details>' : '';
  const guide = chapter.guide ? '<section class="panel sounds-guide"><h2>Trước khi nghe</h2><dl>' +
    chapter.guide.map(([label,copy]) => '<dt>' + safe(label) + '</dt><dd>' + safe(copy) + '</dd>').join('') +
    '</dl><a class="text-link small" href="media/' + chapter.id +
    '/questions.pdf#page=1" target="_blank" rel="noopener">Xem trang lý thuyết gốc ↗</a></section>' : '';
  return '<header class="lesson-head"><a class="text-link" href="#library?book=' + (chapter.book ?? 'shin') +
    '">← ' + (chapter.bookName ?? 'Shin Kanzen Master') + '</a>' +
    '<p class="meta">' + chapter.section + '</p><h1 lang="ja">' + chapter.title + '</h1><p class="muted">' +
    chapter.subtitle + ' · ' + shinPracticeCount(chapter) + ' ' + (chapter.countUnit ?? 'câu') + '</p></header>' +
    guide + examples + practiceReviewScore(chapter) + chapter.groups.map(({name,label},group) =>
      '<section class="practice-section"><header class="practice-heading"><h2>' + label +
      '</h2><span class="small muted" lang="ja">' + name + '</span></header><ul class="question-list">' +
      chapter.exercises.filter(exercise => exercise.group === group).map(exercise => {
        const saved = state.shinSounds[exercise.id];
        const status = saved?.submitted ? exercise.items.filter((item,i) => correctSoundAnswer(item,saved.answers[i])).length +
          '/' + exercise.items.filter(item => !item.selfReview).length + ' đúng' :
          saved?.answers.some((answer,i) => hasSoundAnswer(exercise.items[i],answer)) || saved?.position > 0 ? 'Đang làm' : 'Chưa làm';
        const count = exercise.situationSize ? exercise.items.length / exercise.situationSize + ' tình huống' : exercise.items.length + ' câu';
        return '<li><a class="question-row" href="#' + chapter.id + '/' + exercise.id + '"><span class="question-copy"><strong>' +
          exercise.title + '</strong><small><span lang="ja">' + exercise.label +
          '</span> · ' + shinTrackLabel(shinExerciseTracks(exercise),exercise.disc) + ' · ' + count + '</small></span>' +
          '<span class="question-status">' + status + '</span></a></li>';
      }).join('') + '</ul></section>'
    ).join('') + (chapter.previous || chapter.next ? '<nav class="actions sounds-navigation" aria-label="Các mục luyện nghe">' +
      practiceChapterLink(chapter.previous,'Mục trước') + practiceChapterLink(chapter.next,'Mục tiếp theo') + '</nav>' : '');
}

function shinSoundPage(exercise,chapter) {
  const route = '#' + chapter.id;
  const media = 'media/' + chapter.id + '/';
  const tracks = shinExerciseTracks(exercise);
  const index = chapter.exercises.indexOf(exercise);
  const previous = chapter.exercises[index - 1];
  const next = chapter.exercises[index + 1];
  const soundChapter = chapter.id === 'shin-sounds';
  const guidePage = exercise.guidePage ?? (soundChapter && exercise.group === 1 ? 4 : 0);
  const guide = guidePage ? '<a class="text-link small" target="_blank" rel="noopener" href="' +
    media + 'questions.pdf#page=' + guidePage + '">' + (chapter.guide ? 'Trang lý thuyết' : soundChapter ? 'Bảng biến âm gốc' : 'Bảng mẫu câu') + ' ↗</a>' : '';
  const demoSpec = exercise.demo ?? (soundChapter && exercise.group === 2 ? {
    track:'11', title:'Nghe mẫu ngữ điệu', note:'So sánh cách nói thông thường với giọng kéo dài như 「うーん、そうだねえ」.'
  } : null);
  const demo = demoSpec ? '<details class="sounds-demo"><summary>' + safe(demoSpec.title) + ' · Track ' + demoSpec.track +
    '</summary><audio id="sounds-demo" controls preload="none" aria-label="Ví dụ ngữ điệu" src="' +
    media + demoSpec.track + '.mp3"></audio><p class="small muted">' + safe(demoSpec.note) + '</p></details>' : '';
  return '<header class="lesson-head"><a class="text-link" href="' + route + '">← ' + chapter.title + '</a>' +
    '<p class="meta"><span lang="ja">' + exercise.label + '</span> · ' + chapter.groups[exercise.group].label +
    '</p><h1>' + exercise.title + '</h1><p class="muted">' + exercise.instruction + '</p></header>' +
    '<div class="sounds-layout"><section class="panel player sounds-player"><div class="player-title"><h2>Audio</h2><span class="tag">' +
    shinTrackLabel(tracks,exercise.disc ?? 'A') + '</span></div>' +
    (tracks.length > 1 ? '<label class="small" for="sounds-track">Đoạn đang nghe</label><select id="sounds-track">' +
      tracks.map(({number,label}) => '<option value="' + number + '">' + label + '</option>').join('') + '</select>' : '') +
    '<audio id="sounds-audio" controls preload="metadata" aria-label="Audio bài luyện"></audio><div class="actions">' +
    '<button type="button" class="button" id="sounds-rewind">Lùi 5 giây</button>' +
    (exercise.items.some(item => item.clip) ?
      '<button type="button" class="button" id="sounds-play-all">Nghe từ đầu</button>' : '') + guide +
    '<a class="text-link small" target="_blank" rel="noopener" href="' + media +
    'questions.pdf#page=' + exercise.page + '">Trang sách ↗</a></div>' +
    (exercise.items.some(item => item.clip) ? '<p class="small muted" id="sounds-playing" role="status"></p>' : '') +
    (exercise.startsWithExample ? '<p class="small muted">Track mở đầu bằng ví dụ, rồi mới đến câu 1.</p>' : '') + demo +
    '<p class="small muted" id="sounds-progress" role="status"></p></section>' +
    '<div class="sounds-body"><section id="sounds-result" class="panel sounds-result" tabindex="-1" hidden></section>' +
    '<form id="sounds-form"><div id="sounds-items"></div><div class="actions">' +
    '<button class="button primary" type="submit" id="sounds-submit">Nộp và chữa bài</button>' +
    '<button class="button" type="button" id="sounds-reset" hidden>Làm lại</button></div></form>' +
    '<div class="actions sounds-navigation">' +
    (previous ? '<a class="button" href="' + route + '/' + previous.id + '">← ' + previous.label + '</a>' : '') +
    (next ? '<a class="button" href="' + route + '/' + next.id + '">' + next.label + ' →</a>' :
      '<a class="button" href="' + route + '">Về danh sách bài</a>' + practiceChapterLink(chapter.next,'Mục tiếp theo')) + '</div></div></div>' +
    '<dialog id="sounds-confirm" aria-labelledby="sounds-confirm-title"><form method="dialog">' +
    '<h2 id="sounds-confirm-title"></h2><p id="sounds-confirm-copy"></p><div class="actions">' +
    '<button class="button" value="cancel" autofocus>Quay lại</button><button class="button primary" value="confirm" id="sounds-confirm-action"></button>' +
    '</div></form></dialog>';
}

function initializeShinSound(exercise,chapter) {
  const tracks = shinExerciseTracks(exercise);
  const fresh = () => ({
    answers:exercise.items.map(item => item.fields ? item.fields.map(() => '') : item.options ? null : ''),
    submitted:false,track:tracks[0].number,position:0
  });
  let attempt = state.shinSounds[exercise.id] ?? fresh();
  const find = selector => main.querySelector(selector);
  const audio = find('#sounds-audio');
  const trackSelect = find('#sounds-track');
  const demo = find('#sounds-demo');
  const playAll = find('#sounds-play-all');
  const playing = find('#sounds-playing');
  let clipEnd = null;
  const dialog = find('#sounds-confirm');
  const form = find('#sounds-form');
  const list = find('#sounds-items');
  const result = find('#sounds-result');
  const submit = find('#sounds-submit');
  const reset = find('#sounds-reset');
  const media = 'media/' + chapter.id + '/';
  const audioMedia = chapter.audioMedia ?? media;
  const numberedOptions = chapter.id === 'shin-speech' || exercise.numberedOptions;
  const groupSize = exercise.situationSize ?? 1;
  const steps = exercise.steps;
  const hasReviewSteps = exercise.items.some(item => item.selfReview);
  const judgment = groupSize > 1 && !steps ? exercise.judgmentLabel ?? 'lời nói' : '';
  const judgmentTitle = judgment ? judgment[0].toUpperCase() + judgment.slice(1) : '';
  const vietnameseOptions = Boolean(judgment) || (chapter.id === 'shin-sounds' && exercise.group === 2);
  let dialogAction = null;
  let lastSaved = 0;
  let audioReady = false;

  function persist() {
    state.shinSounds[exercise.id] = attempt;
    save();
  }

  function syncPosition() {
    if (!audioReady || !Number.isFinite(audio.currentTime)) return;
    const position = Math.round(audio.currentTime * 10) / 10;
    if (attempt.position === position) return;
    attempt.position = position;
    persist();
  }

  function setTrack(number, position = 0, play = false) {
    clipEnd = null;
    if (playing) playing.textContent = '';
    audioReady = false;
    if (trackSelect) trackSelect.value = number;
    attempt.track = number;
    attempt.position = position;
    audio.src = audioMedia + number + '.mp3';
    if (play) audio.play().catch(error => {
      if (error.name !== 'AbortError') notify('Bấm Phát để tiếp tục nghe.');
    });
  }

  function answeredCount(items) {
    return items.filter(({item,index}) => hasSoundAnswer(item,attempt.answers[index])).length;
  }

  const indexedItems = exercise.items.map((item,index) => ({item,index}));
  const gradedItems = indexedItems.filter(({item}) => !item.selfReview);
  // Focus auto-submit is safe for fully answered single-choice sets only.
  const autoSet=exercise.items.every(item=>item.options&&!item.fields&&!item.selfReview);
  const focus=autoSet?N3Focus.mount(main,{blocked:()=>!audio.paused||Boolean(demo&&!demo.paused)}):null;

  function updateProgress() {
    const count = answeredCount(hasReviewSteps ? gradedItems : indexedItems);
    const total = hasReviewSteps ? gradedItems.length : indexedItems.length;
    find('#sounds-progress').textContent = count + '/' + total +
      (judgment ? ' ' + judgment + ' đã đánh giá' : steps && !hasReviewSteps ? ' bước đã trả lời' : ' câu đã trả lời');
    submit.disabled = answeredCount(indexedItems) === 0;
  }

  function reviewMarkup(item) {
    if (!attempt.submitted || !item) return '';
    return (item.note ? '<p class="small sounds-note">' + safe(item.note) + '</p>' : '') +
      (item.heard ? '<p class="jp sounds-heard" lang="ja">' + safe(item.heard) + '</p>' : '') +
      (item.excerpt ? '<div class="sounds-heard"><p class="small muted">Câu then chốt trong audio</p><p class="jp" lang="ja">' +
      safe(item.excerpt) + '</p></div>' : '') +
      (item.answerPage ? '<a class="text-link small" href="' + media + 'answers.pdf#page=' + item.answerPage +
      '" target="_blank" rel="noopener">Lời thoại gốc của câu ↗</a>' : '');
  }

  function listenButton(track,label,accessibleLabel = label) {
    return track ? '<button type="button" class="button sounds-listen" data-track="' + track +
      '" aria-label="' + accessibleLabel + '">' + label + '</button>' : '';
  }

  function listenMarkup(item,number) {
    if (item.clip) return '<button type="button" class="button sounds-listen" data-clip="' + (number - 1) +
      '" aria-label="Nghe câu ' + number + '">Nghe câu này</button>';
    return listenButton(item.track,'Nghe câu này','Nghe câu ' + number);
  }

  function pickOptions(index, choices, accepted, selected, field) {
    const normalize = field === undefined ? normalizedSoundAnswer : normalizedSoundField;
    const actual = normalize(selected);
    const keys = accepted.map(normalize).filter(Boolean);
    const isCorrect = option => keys.includes(normalize(option));
    const matching = choices.find(option => normalize(option) === actual) ??
      (actual && keys.includes(actual) ? choices.find(isCorrect) : undefined);
    const suffix = field === undefined ? '' : '-' + field;
    const fieldAttribute = field === undefined ? '' : ' data-field="' + field + '"';
    const options = choices.map(option => {
      const checked = option === matching;
      const tone = attempt.submitted ? isCorrect(option) ? ' correct' : checked ? ' wrong' : '' : '';
      return '<label class="sounds-option' + tone + '"><input type="radio" name="pick-' + index + suffix +
        '" data-index="' + index + '" data-pick' + fieldAttribute + ' value="' + safe(option) + '"' +
        (checked ? ' checked' : '') + (attempt.submitted ? ' disabled' : '') +
        '><span lang="ja">' + safe(option) + '</span></label>';
    }).join('');
    const previous = actual && matching === undefined ?
      '<p class="small muted">Câu trả lời đã lưu · <span lang="ja">' + safe(selected) + '</span></p>' : '';
    return '<div class="sounds-options">' + options + '</div>' + previous;
  }

  function answersMarkup() {
    const rows = exercise.items.map((item,index) => {
      const number = index + 1;
      const selected = attempt.answers[index];
      const answered = hasSoundAnswer(item,selected);
      const correct = correctSoundAnswer(item,selected);
      const answerText = item.fields ? item.fields.map(accepted => accepted[0]).join(' → ') :
        item.options ? item.options[item.answer] : item.answer;
      const feedback = !attempt.submitted ? '' : item.selfReview ?
        '<p class="small sounds-note">Gợi ý đối chiếu</p><p class="jp sounds-heard" lang="ja">' + safe(item.modelAnswer) + '</p>' :
        '<p class="sounds-feedback ' + (correct ? 'correct' : 'retry') + '">' +
        (correct ? 'Đúng' : answered ? 'Chưa đúng' : 'Bỏ trống') + ' · Đáp án ' +
        '<span lang="' + (vietnameseOptions ? 'vi' : 'ja') + '">' +
        safe(answerText) + '</span></p>' +
        (!judgment && item.context ? '<p class="jp sounds-prompt" lang="ja">' + safe(item.context) + '</p>' : '') +
        reviewMarkup(item);

      const controls = item.options ? '<div class="sounds-options">' + item.options.map((option,choice) => {
        const letter = item.optionLabels?.[choice] ?? (numberedOptions ? choice + 1 : 'abc'[choice]);
        const label = vietnameseOptions ? safe(option) : String(letter) === option || ((item.audioOnly || exercise.audioOnly) && !attempt.submitted) ?
          'Phương án ' + letter : letter + ' · <span lang="ja">' + safe(option) + '</span>';
        return '<label class="sounds-option' + (attempt.submitted && choice === item.answer ? ' correct' : '') +
          (attempt.submitted && choice === selected && !correct ? ' wrong' : '') + '">' +
          '<input type="radio" name="sound-' + index + '" data-index="' + index + '" value="' + choice + '"' +
          (selected === choice ? ' checked' : '') + (attempt.submitted ? ' disabled' : '') + '><span>' + label + '</span></label>';
      }).join('') + '</div>' : item.fields ?
        '<div class="sounds-fields">' + exercise.fieldLabels.map((label,field) =>
          '<div role="group" aria-label="' + safe(label) + '"><p class="small">' + safe(label) + '</p>' +
          pickOptions(index,item.fieldChoices[field],item.fields[field],selected[field],field) + '</div>'
        ).join('') + '</div>' :
        pickOptions(index,item.choices,item.selfReview ? [item.modelAnswer] : [item.answer,item.reading],selected);
      const figure = item.image ? '<img class="sounds-scene" src="' + media + item.image + '" alt="' + safe(item.alt) + '">' : '';
      const image = item.image && chapter.audioMedia ? '<a class="sou-figure" href="' + media + item.image +
        '" target="_blank" rel="noopener" aria-label="Mở hình câu ' + number + '">' + figure + '</a>' : figure;
      const pageLink = item.sourcePage && item.sourcePage !== exercise.page ? '<a class="text-link small" href="' +
        media + 'questions.pdf#page=' + item.sourcePage + '" target="_blank" rel="noopener">Trang sách của câu ↗</a>' : '';
      const step = index % groupSize;
      const listen = steps ? '<div class="actions">' + listenButton(item.replayTrack,'Nghe lại đoạn') +
        listenButton(item.track,step === 0 ? 'Nghe đoạn này' : 'Nghe câu hỏi') + '</div>' :
        groupSize === 1 ? listenMarkup(item,number) : '';
      const legend = steps ? (step + 1) + '. ' + steps[step] : judgment ? judgmentTitle + ' ' + (step + 1) : 'Câu ' + number;
      const statement = item.statement ? '<p class="jp sounds-prompt" lang="ja">' + safe(item.statement) + '</p>' : '';
      return '<fieldset class="' + (groupSize > 1 ? 'sounds-statement' : 'panel sounds-item') + '"><legend>' + legend + '</legend>' +
        image + listen + pageLink + statement + (item.prompt ? (steps ? '<p class="sounds-prompt">' : '<p class="jp sounds-prompt" lang="ja">') +
        safe(item.prompt) + '</p>' : '') +
        controls + feedback + (attempt.submitted ? bilingual.audio(item) : '') + '</fieldset>';
    });
    if (groupSize === 1) return rows.join('');
    return exercise.items.map((item,index) => {
      if (index % groupSize) return '';
      const number = index / groupSize + 1;
      const context = attempt.submitted && judgment && item.context ? '<p class="jp sounds-prompt" lang="ja">' + safe(item.context) + '</p>' : '';
      const listen = !steps && tracks.length > 1 ? listenMarkup(item,number) : '';
      return '<fieldset class="panel sounds-item"><legend>Tình huống ' + number + '</legend>' +
        listen + context + rows.slice(index,index + groupSize).join('') + reviewMarkup(item.review) + (attempt.submitted ? bilingual.audio(item.review) : '') + '</fieldset>';
    }).join('');
  }

  function renderAnswers() {
    list.innerHTML = answersMarkup();
    updateProgress();
    result.hidden = !attempt.submitted;
    submit.hidden = attempt.submitted;
    reset.hidden = !attempt.submitted;
    if (!attempt.submitted) return;
    focus?.report(N3Focus.summary(attempt.focus,attempt.answers,exercise.items.map(item=>item.answer)));
    const count = exercise.items.filter(item => !item.selfReview).length;
    const correct = exercise.items.filter((item,index) => correctSoundAnswer(item,attempt.answers[index])).length;
    const answered = exercise.items.filter((item,index) => !item.selfReview && hasSoundAnswer(item,attempt.answers[index])).length;
    const notes = exercise.items.length - count;
    const reference = exercise.answerPage ? 'answers.pdf#page=' + exercise.answerPage : 'questions.pdf#page=' + (exercise.answerSourcePage ?? 7);
    const points = exercise.points ? ' · ' + correct * exercise.points + '/' + count * exercise.points + ' điểm' : '';
    result.innerHTML = '<h2>' + correct + '/' + count + (judgment ? ' ' + judgment + ' đánh giá đúng' : ' câu đúng') + '</h2><p>' + (answered - correct) +
      ' sai · ' + (count - answered) + ' bỏ trống' + points + (notes ? ' · ' + notes + ' bước tự đối chiếu' : '') +
      '</p><a class="text-link small" href="' + media +
      reference + '" target="_blank" rel="noopener">Đáp án và lời thoại gốc ↗</a>';
  }

  function ask(title, copy, actionLabel, action) {
    dialog.returnValue = '';
    dialogAction = action;
    find('#sounds-confirm-title').textContent = title;
    find('#sounds-confirm-copy').textContent = copy;
    find('#sounds-confirm-action').textContent = actionLabel;
    dialog.showModal();
  }

  form.oninput = event => {
    const input = event.target;
    if (attempt.submitted || !input.matches('input[type="radio"][data-index]')) return;
    const index = Number(input.dataset.index);
    const previous=[...attempt.answers];
    if (input.dataset.field !== undefined) attempt.answers[index][Number(input.dataset.field)] = input.value;
    else attempt.answers[index] = input.hasAttribute('data-pick') ? input.value : Number(input.value);
    if(autoSet)attempt.focus=N3Focus.track(attempt.focus,previous,attempt.answers,exercise.items.length,focus?.enabled);
    persist();
    updateProgress();
    if(autoSet&&previous[index]!==attempt.answers[index])
      focus?.choose(answeredCount(indexedItems)===indexedItems.length,gradeAttempt);
  };
  list.onclick = event => {
    const button = event.target.closest('button[data-track],button[data-clip]');
    if (!button) return;
    if (button.dataset.clip === undefined) setTrack(button.dataset.track,0,true);
    else {
      const index = Number(button.dataset.clip);
      const [start,end] = exercise.items[index].clip;
      clipEnd = end;
      playing.textContent = 'Đang nghe riêng câu ' + (index + 1) + '.';
      audio.currentTime = start;
      audio.play().catch(error => {
        if (error.name !== 'AbortError') notify('Bấm Phát để tiếp tục nghe.');
      });
    }
    persist();
  };
  function gradeAttempt(){
    if(attempt.submitted||!answeredCount(indexedItems))return;
    focus?.clear();
    audio.pause();
    demo?.pause();
    attempt.submitted=true;
    persist();
    renderAnswers();
    result.focus();
    result.scrollIntoView({block:'nearest'});
    const next=chapter.exercises.slice(chapter.exercises.indexOf(exercise)+1).find(x=>!state.shinSounds[x.id]?.submitted);
    focus?.graded(next?()=>{location.hash=chapter.id+'/'+next.id}:null,
      N3Focus.summary(attempt.focus,attempt.answers,exercise.items.map(item=>item.answer)));
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (attempt.submitted || !answeredCount(indexedItems)) return;
    focus?.clear();
    const counted = hasReviewSteps ? gradedItems : indexedItems;
    const blank = counted.length - answeredCount(counted);
    ask('Nộp bài luyện nghe', blank ? 'Bạn còn ' + blank + (judgment ? ' ' + judgment + ' chưa đánh giá.' : steps && !hasReviewSteps ? ' bước bỏ trống.' : ' câu bỏ trống.') :
      'Xem kết quả và đối chiếu lời thoại.', 'Chấm bài', gradeAttempt);
  };
  reset.onclick = () => ask('Làm lại bài này', 'Đáp án và kết quả của lượt này sẽ được đặt lại.', 'Làm lại', () => {
    focus?.clear();
    audio.pause();
    demo?.pause();
    attempt = fresh();
    setTrack(attempt.track);
    persist();
    renderAnswers();
    list.querySelector('input')?.focus();
  });
  dialog.onclose = () => {
    const action = dialogAction;
    dialogAction = null;
    if (dialog.returnValue === 'confirm') action?.();
  };

  find('#sounds-rewind').onclick = () => {
    if (audio.readyState) audio.currentTime = Math.max(0,audio.currentTime - 5);
  };
  if (playAll) playAll.onclick = () => {
    setTrack(tracks[0].number,0,true);
    persist();
  };
  audio.onloadedmetadata = () => {
    if (attempt.position > 0 && attempt.position < audio.duration - .2) audio.currentTime = attempt.position;
    audioReady = true;
  };
  audio.ontimeupdate = () => {
    if (clipEnd !== null && audio.currentTime >= clipEnd) {
      clipEnd = null;
      audio.pause();
      playing.textContent = 'Đã nghe hết câu.';
    }
    if (Date.now() - lastSaved < 1500) return;
    lastSaved = Date.now();
    syncPosition();
  };
  audio.onpause = syncPosition;
  audio.onseeked = syncPosition;
  audio.onplay = () => demo?.pause();
  audio.onended = () => {
    if (steps) return;
    const next = tracks[tracks.findIndex(track => track.number === attempt.track) + 1];
    if (!next) return;
    setTrack(next.number,0,true);
    persist();
  };
  audio.onerror = () => notify('Không tải được audio. Hãy thử tải lại trang.');
  if (trackSelect) trackSelect.onchange = () => {
    setTrack(trackSelect.value,0,!audio.paused);
    persist();
  };
  if (demo) demo.onplay = () => audio.pause();
  setTrack(attempt.track,attempt.position);
  window.addEventListener('pagehide',syncPosition);
  renderAnswers();
  const focusQ=new URLSearchParams(location.hash.split('?')[1]).get('focusq');
  if(focusQ!==null&&/^\d+$/.test(focusQ))requestAnimationFrame(()=>list.querySelector('input[data-index="'+focusQ+'"]')?.closest('fieldset')?.scrollIntoView({block:'center'}));
  stopShinSounds = () => {
    syncPosition();
    window.removeEventListener('pagehide',syncPosition);
    audio.onpause = null;
    audio.ontimeupdate = null;
    audio.onseeked = null;
    audio.onended = null;
    audio.pause();
    demo?.pause();
    stopShinSounds = null;
  };
}
