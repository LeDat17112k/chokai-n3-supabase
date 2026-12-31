'use strict';

const speedMockParts = [
  {name: 'Hiểu nhiệm vụ', size: 6, choices: 4},
  {name: 'Nắm thông tin chính', size: 6, choices: 4},
  {name: 'Hiểu ý chính', size: 3, choices: 4},
  {name: 'Chọn lời nói phù hợp', size: 4, choices: 3},
  {name: 'Phản xạ nhanh', size: 9, choices: 3}
];
const speedMockQuestions = speedMockParts.flatMap(({choices,size}, part) =>
  Array.from({length:size}, (_,index) => ({part, number:index + 1, choices})));
const speedMockData = {
  'speed-1': {
    number: 1,
    key: [3,3,3,3,1,2, 2,2,2,2,4,4, 1,4,3, 1,2,2,3, 1,2,3,2,3,3,1,3,1],
    scriptPages: [1,3,5,7,7],
    prompts: [
      ['今週の金曜日','来週の月曜日','来週の火曜日','来週の水曜日'],
      ['明日の午前','明日の午後','あさっての午前','あさっての午後'],
      ['すもう','俳句','きもの','ファッション'],
      ['受付にもどる','名前が呼ばれるまで待つ','4番の窓口に行く','地下1階に行く'],
      ['おみやげを渡す','発表をする','図書館に行く','レポートを書く'],
      ['水曜日の朝','水曜日の夕方','木曜日の朝','木曜日の夕方'],
      ['図書館','212教室','パソコンルーム','イギリスかアメリカ'],
      ['来週の授業の時','来週の授業のつぎの日','さ来週の授業の時','さ来週の授業のつぎの日'],
      ['エアロビクス','ヨガ','ジャズダンス','水泳'],
      ['スカートを2枚','シャツを2枚','スカートとシャツを1枚ずつ','スカートとシャツを2枚ずつ'],
      ['値段','重さ','丈夫かどうか','デザイン'],
      ['店の中で大きな声を出すこと','自分の表情を気にすること','客に同じことを二度言わせること','客に何か聞かれたときに、すぐ「わからない」と答えること']
    ]
  },
  'speed-2': {
    number: 2,
    video: 'LHoHUm0qgiY',
    playlist: 'https://soundcloud.com/thanh-tung-380231840/sets/speed_master_n3-choukai-audiocd2',
    stream: 'https://api.soundcloud.com/playlists/1074457081',
    firstTrack: 31,
    lastTrack: 58,
    key: [1,4,4,1,4,2, 3,2,2,1,4,1, 1,1,2, 3,2,1,1, 2,1,3,1,1,1,3,1,3],
    scriptPages: [1,3,6,7,8],
    prompts: [
      ['食事をする','お茶を飲む','映画を見る','コンサート会場に行く'],
      ['電車に乗る','散歩する','メールを送る','ご飯を食べる'],
      ['残業する','同りょうといっしょに帰る','かさを買う','かさを取りにもどる'],
      ['店の前をそうじする','ゴミを捨てに行く','ざっしをかたづける','新しいパンフレットを置く'],
      ['日本の音楽','日本の料理','けまり','空手か柔道'],
      ['1階','2階','3階','4階'],
      ['火曜日の初級コース','火曜日の上級コース','土曜日の初級コース','土曜日の上級コース'],
      ['元の場所に戻す','コピーをする','3階に行って借りる','シールをとる'],
      ['味が好きじゃないから','においが好きじゃないから','見た目が気持ちわるいから','食感が好きじゃないから'],
      ['ワンピース','スカート','セーター','マフラー'],
      ['学校','デパート','京都','北海道'],
      ['だれも生きられなくなること','子どもの数がへっていること','お年寄りがふえていくこと','世界の人口がふえつづけていること']
    ]
  },
  'shin-1': shinMockExam
};
const speedMockMedia = 'media/speed-mocks/';
let stopSpeedMock = null;

function cleanSpeedMockProgress(value) {
  const result = {};
  for (const [id,exam] of Object.entries(speedMockData)) {
    const saved = value?.[id];
    if (!saved || !Array.isArray(saved.answers)) continue;
    result[id] = {
      answers: speedMockQuestions.map(({choices}, index) => {
        const answer = saved.answers[index];
        return Number.isInteger(answer) && answer >= 1 && answer <= choices ? answer : null;
      }),
      question: Number.isInteger(saved.question) && speedMockQuestions[saved.question] ? saved.question : 0,
      track: Number.isInteger(saved.track) && saved.track >= (exam.firstTrack ?? 3) &&
        saved.track <= (exam.lastTrack ?? 30) ? saved.track : (exam.firstTrack ?? 3),
      position: Number.isFinite(saved.position) && saved.position >= 0 && saved.position < 300 ? saved.position : 0,
      submitted: saved.submitted === true
    };
  }
  return result;
}

function speedMockCards(book = 'speed') {
  const entries = Object.entries(speedMockData).filter(([,exam]) => (exam.book ?? 'speed') === book);
  const bookName = entries[0]?.[1].bookName ?? 'Speed Master';
  return '<section class="mock-shelf"><h2>Thi thử ' + bookName + '</h2><div class="mock-cards">' +
    entries.map(([id,exam]) => {
      const saved = state.mocks[id];
      const answered = saved?.answers.filter(Boolean).length ?? 0;
      const status = saved?.submitted ? exam.key.filter((answer,index) => saved.answers[index] === answer).length + '/28 đúng'
        : answered ? answered + '/28 đã chọn' : exam.playlist ? 'Audio theo từng track' : 'Audio trong web';
      const action = saved?.submitted ? 'Xem kết quả' : saved ? 'Làm tiếp' : 'Mở đề';
      const title = exam.title ? '模擬試験 · Đề cuối sách' : 'Đề thi thử ' + exam.number;
      const actionLabel = exam.title ? action + ' · ' + exam.title :
        (action === 'Mở đề' ? 'Mở' : action) + ' đề thi thử ' + exam.number;
      return '<article class="panel mock-card"><div><h3>' + title +
        '</h3><p class="small muted">28 câu · 5 phần · ' + status + '</p></div><a class="button" aria-label="' +
        actionLabel + '" href="#mock/' + id + '">' + action + '</a></article>';
    }).join('') + '</div></section>';
}

function speedMockPage(exam) {
  const title = exam.title ?? 'Đề thi thử ' + exam.number;
  const trackControl = '<label class="small" for="mock-track">Đoạn audio</label><select id="mock-track"></select>';
  const playerBody = exam.playlist
    ? trackControl + '<button type="button" class="button primary" id="mock-stream">Phát từ đoạn đã chọn</button>' +
      '<p class="small muted" id="mock-audio-status" role="status">Track 31–58 phát trực tuyến từ SoundCloud.</p>' +
      '<div id="mock-embed"></div><div class="actions"><a class="text-link small" href="' + exam.playlist +
      '" target="_blank" rel="noopener">Mở danh sách SoundCloud ↗</a><a class="text-link small" href="https://www.youtube.com/watch?v=' +
      exam.video + '" target="_blank" rel="noopener">Nghe cả đề trên YouTube ↗</a></div>'
    : trackControl +
      '<audio controls preload="metadata" id="mock-audio" aria-label="Audio ' + title + '"></audio>' +
      '<p class="small muted" id="mock-audio-status" aria-live="polite">Phát lần lượt theo thứ tự CD.</p>';
  return '<header class="lesson-head mock-head"><a href="#library?book=' + (exam.book ?? 'speed') +
    '" class="text-link small">← ' + (exam.bookName ?? 'Speed Master') + '</a>' +
    '<h1>' + title + '</h1><p class="muted small">28 câu · 5 phần' +
    (exam.book ? '' : ' · 40 phút theo sách') + '</p></header>' +
    '<div id="mock-result" tabindex="-1" hidden></div><div class="mock-layout"><div class="mock-body">' +
    '<section class="panel mock-question" id="mock-question"></section></div><aside class="mock-aside">' +
    '<section class="panel mock-player"><h2>Audio đề' + (exam.number ? ' ' + exam.number : '') + '</h2>' + playerBody + '</section>' +
    '<section class="panel mock-sheet"><h2>Phiếu trả lời</h2><p id="mock-progress" class="small muted" role="status"></p>' +
    '<div id="mock-grid"></div><div class="actions mock-submit"><button class="button primary" id="mock-submit">Nộp bài</button>' +
    '<button class="button" id="mock-reset" hidden>Làm lại</button></div>' +
    '<p id="mock-save-error" role="status" class="small" hidden>Không lưu được tiến độ trên trình duyệt này.</p></section></aside></div>' +
    '<dialog id="mock-confirm" aria-labelledby="mock-confirm-title"><form method="dialog"><h2 id="mock-confirm-title"></h2>' +
    '<p id="mock-confirm-copy"></p><div class="actions"><button class="button" value="cancel" autofocus>Quay lại</button>' +
    '<button class="button primary" value="confirm" id="mock-confirm-action"></button></div></form></dialog>';
}

function initializeSpeedMock(id, exam) {
  const firstTrack = exam.firstTrack ?? 3;
  const lastTrack = exam.lastTrack ?? 30;
  const media = exam.media ?? speedMockMedia;
  const fileSuffix = exam.number ? '-' + exam.number : '';
  const bookletUrl = media + 'questions' + fileSuffix + '.pdf';
  const scriptUrl = media + 'script' + fileSuffix + '.pdf';
  const questionTracks = exam.questionTracks ?? speedMockQuestions.map((_,index) => index + firstTrack);
  const fresh = () => ({answers:speedMockQuestions.map(() => null),question:0,track:firstTrack,position:0,submitted:false});
  let attempt = state.mocks[id] ?? fresh();
  const find = selector => main.querySelector(selector);
  const questionPanel = find('#mock-question');
  const grid = find('#mock-grid');
  const progress = find('#mock-progress');
  const result = find('#mock-result');
  const submit = find('#mock-submit');
  const reset = find('#mock-reset');
  const confirm = find('#mock-confirm');
  const audio = find('#mock-audio');
  const trackSelect = find('#mock-track');
  const audioStatus = find('#mock-audio-status');
  let lastAudioSave = 0;
  let audioReady = false;
  let confirmAction = null;
  const focus=N3Focus.mount(main,{hint:'Chọn đáp án: qua câu sau 3 giây · Luôn tự nộp đề',
    blocked:()=>Boolean(audio&&!audio.paused)||Boolean(find('#mock-embed iframe'))});

  function persist() {
    state.mocks[id] = attempt;
    save();
    find('#mock-save-error').hidden = !storageProblem;
  }

  function renderGrid() {
    const buttons = speedMockQuestions.map(({number}, index) => {
      const selected = attempt.answers[index];
      const status = attempt.submitted ? selected === exam.key[index] ? 'correct' : selected ? 'wrong' : 'blank' : selected ? 'answered' : 'blank';
      const label = attempt.submitted ? {correct:'Đúng',wrong:'Sai',blank:'Bỏ trống'}[status] : selected ? 'Đã chọn ' + selected : 'Chưa chọn';
      return '<button type="button" class="mock-cell ' + status + '" data-question="' + index + '" aria-label="Câu ' + number +
        ', ' + label + '"' + (attempt.question === index ? ' aria-current="true"' : '') + '>' + number +
        (attempt.submitted ? '<span aria-hidden="true">' + {correct:'✓',wrong:'×',blank:'·'}[status] + '</span>' : '') + '</button>';
    });
    let offset = 0;
    grid.innerHTML = speedMockParts.map(({size},part) => {
      const row = buttons.slice(offset,offset + size).join('');
      offset += size;
      return '<div class="mock-group" role="group" aria-label="問題' + (part + 1) + '"><span class="meta">問題' + (part + 1) + '</span>' + row + '</div>';
    }).join('');
    const answered = attempt.answers.filter(Boolean).length;
    progress.textContent = answered + '/28 đã chọn · ' + (28 - answered) + ' bỏ trống';
  }

  function renderQuestion(focusSelector) {
    const index = attempt.question;
    const {part,number,choices} = speedMockQuestions[index];
    const selected = attempt.answers[index];
    const key = exam.key[index];
    const prompt = exam.prompts[index];
    const track = questionTracks[index];
    const bookletPage = exam.bookletPages?.[index] ??
      [0,3,6,7,9][part] + (part === 0 || part === 1 || part === 3 ? Math.floor((number - 1) / 2) : 0) + 1;
    const scriptPage = exam.questionScriptPages?.[index] ?? exam.scriptPages?.[part];
    const figureAlt = exam.figures ? exam.figures[index + 1] : part === 3 ? 'Hình minh họa 問題4, câu ' + number : '';
    const figureUrl = media + 'picture-' + (exam.figures ? index + 1 : exam.number + '-' + number) + '.webp';
    const status = selected === key ? 'Đúng' : selected ? 'Sai' : 'Bỏ trống';
    questionPanel.innerHTML = '<div class="mock-question-top"><p class="meta">問題' + (part + 1) + ' · ' +
      speedMockParts[part].name + '</p><a class="text-link small" href="' + bookletUrl +
      '#page=' + bookletPage + '" target="_blank" rel="noopener">Trang đề gốc ↗</a></div>' +
      '<h2 tabindex="-1" id="mock-question-title">Câu ' + number + ' <span class="small muted">· ' + (index + 1) + '/28</span></h2>' +
      (!prompt ? '<p class="muted small">' + (part === 0 ? 'Nghe và chọn hình tương ứng.' :
        figureAlt ? 'Xem hình và nghe các lựa chọn.' : 'Các lựa chọn nằm trong audio.') + '</p>' : '') +
      (figureAlt ? '<a class="mock-figure" href="' + figureUrl +
      '" target="_blank" rel="noopener" aria-label="Mở ảnh câu ' + number + ' ở kích thước gốc"><img alt="' +
      figureAlt + '" src="' + figureUrl + '"></a>' : '') +
      '<div class="option-list" aria-labelledby="mock-question-title" role="group">' +
      Array.from({length:choices}, (_,i) => {
        const value = i + 1;
        const annotation = attempt.submitted && value === key ? 'Đáp án đúng' : attempt.submitted && value === selected ? 'Đã chọn' : '';
        const tone = attempt.submitted && value === key ? ' correct' : attempt.submitted && value === selected ? ' wrong' :
          value === selected ? ' selected' : '';
        return '<button type="button" class="option' + tone + '" aria-pressed="' + (value === selected) + '" data-answer="' + value +
          '"' + (attempt.submitted ? ' disabled' : '') + '><span>' + value + '</span>' +
          (prompt ? '<span class="jp" lang="ja">' + prompt[i] + '</span>' : '<span>Lựa chọn ' + value + '</span>') +
          (annotation ? '<em>' + annotation + '</em>' : '') + '</button>';
      }).join('') + '</div>' +
      (attempt.submitted ? '<p class="small mock-verdict">' + status + ' · Bạn chọn ' + (selected ?? '—') +
        ' · Đáp án ' + key + '</p>' + bilingual.audio(prompt) : '') +
      '<div class="actions mock-question-actions">' +
      '<button type="button" class="button" data-listen-track="' + track + '">Nghe câu này</button>' +
      (attempt.submitted ? '<a class="text-link small" href="' + scriptUrl +
        '#page=' + scriptPage + '" target="_blank" rel="noopener">' +
        (exam.questionScriptPages ? 'Lời thoại câu này' : 'Lời thoại phần ' + (part + 1)) + ' ↗</a>' : '') + '</div>' +
      '<div class="actions mock-pagination"><button class="button" data-go="' + (index - 1) + '"' +
      (index === 0 ? ' disabled' : '') + '>← Câu trước</button><button class="button" data-go="' + (index + 1) + '"' +
      (index === 27 ? ' disabled' : '') + '>Câu tiếp →</button></div>';
    if (focusSelector) questionPanel.querySelector(focusSelector)?.focus({preventScroll:true});
  }

  function showQuestion(index) {
    if (!speedMockQuestions[index]) return;
    focus.clear();
    attempt.question = index;
    persist();
    renderGrid();
    renderQuestion('#mock-question-title');
    questionPanel.scrollIntoView({block:'nearest'});
  }

  function renderResult() {
    submit.hidden = attempt.submitted;
    reset.hidden = !attempt.submitted;
    result.hidden = !attempt.submitted;
    if (!attempt.submitted) return;
    const correct = exam.key.filter((answer,index) => answer === attempt.answers[index]).length;
    const blank = attempt.answers.filter(answer => answer === null).length;
    let offset = 0;
    const parts = speedMockParts.map(({size,name}, index) => {
      const start = offset;
      offset += size;
      const score = exam.key.slice(start,offset).filter((answer,i) => answer === attempt.answers[start + i]).length;
      return '<li><button type="button" class="button" data-go="' + start + '" aria-label="Xem ' + name + '">' +
        '問題' + (index + 1) + ' · ' + score + '/' + size + '</button></li>';
    });
    result.innerHTML = '<section class="panel mock-score"><div><h2>' + correct + '/28 câu đúng</h2><p class="small">' +
      (28 - correct - blank) + ' sai · ' + blank + ' bỏ trống</p></div><ul>' + parts.join('') +
      '</ul><a class="text-link small" href="' + scriptUrl +
      '" target="_blank" rel="noopener">Mở toàn bộ lời thoại gốc ↗</a></section>';
  }

  function updatePosition() {
    if (!audioReady || !Number.isFinite(audio.currentTime)) return;
    attempt.position = Math.round(audio.currentTime * 10) / 10;
    persist();
  }

  function setTrack(track, position, play) {
    audioReady = false;
    attempt.track = track;
    attempt.position = position;
    trackSelect.value = String(track);
    if (exam.playlist) {
      if (play) openTrackStream(track);
      return;
    }
    audioStatus.textContent = track === lastTrack ? 'Track cuối của đề.' : 'Phát lần lượt theo thứ tự CD.';
    audio.src = media + String(track).padStart(2,'0') + '.mp3';
    audio.onloadedmetadata = () => {
      if (position && position < audio.duration) audio.currentTime = position;
      audioReady = true;
    };
    if (play) audio.play().catch(error => {
      if (error.name !== 'AbortError') audioStatus.textContent = 'Bấm Phát để tiếp tục.';
    });
  }

  function openTrackStream(track) {
    const params = new URLSearchParams({
      url:exam.stream,
      start_track:String(track - 1),
      auto_play:'true',
      visual:'false',
      show_artwork:'false',
      show_reposts:'false'
    });
    const frame = document.createElement('iframe');
    frame.src = 'https://w.soundcloud.com/player/?' + params;
    frame.title = 'SoundCloud · Speed Master CD 2, track ' + track;
    frame.allow = 'autoplay; encrypted-media';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    find('#mock-embed').replaceChildren(frame);
    audioStatus.textContent = 'Track ' + track + ' · Bấm Phát trong trình nghe nếu audio chưa tự chạy.';
  }

  const tracks = Array.from({length:lastTrack - firstTrack + 1}, (_,offset) => firstTrack + offset);
  trackSelect.innerHTML = tracks.map(track => {
    const index = questionTracks.indexOf(track);
    const question = speedMockQuestions[index];
    const label = question ? '問題' + (question.part + 1) + ' · Câu ' + question.number :
      'Hướng dẫn 問題' + (speedMockQuestions[questionTracks.indexOf(track + 1)].part + 1);
    return '<option value="' + track + '">' + label + '</option>';
  }).join('');
  trackSelect.onchange = () => {
    setTrack(Number(trackSelect.value),0,audio ? !audio.paused : Boolean(find('#mock-embed iframe')));
    persist();
  };
  if (audio) {
    audio.ontimeupdate = () => {
      if (Date.now() - lastAudioSave < 1500) return;
      lastAudioSave = Date.now();
      updatePosition();
    };
    audio.onseeked = updatePosition;
    audio.onpause = updatePosition;
    audio.onended = () => {
      if (attempt.track < lastTrack) {
        setTrack(attempt.track + 1,0,true);
        persist();
      } else {
        audioStatus.textContent = 'Đã nghe hết đề.';
      }
    };
    audio.onplay = () => persist();
    audio.onerror = () => { audioStatus.textContent = 'Không tải được audio. Chọn lại track để thử lại.'; };
    setTrack(attempt.track,attempt.position,false);
    window.addEventListener('pagehide',updatePosition);
  } else {
    setTrack(attempt.track,0,false);
    find('#mock-stream').onclick = () => {
      setTrack(Number(trackSelect.value),0,true);
      persist();
    };
  }

  questionPanel.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {answer,go,listenTrack} = button.dataset;
    if (answer && !attempt.submitted) {
      const current = Number(answer);
      attempt.answers[attempt.question] = attempt.answers[attempt.question] === current ? null : current;
      persist();
      renderGrid();
      renderQuestion('[data-answer="' + current + '"]');
      const index=attempt.question;
      focus.choose(attempt.answers[index]!==null&&index<speedMockQuestions.length-1,()=>showQuestion(index+1),'Câu tiếp');
    } else if (go !== undefined) {
      showQuestion(Number(go));
    } else if (listenTrack) {
      setTrack(Number(listenTrack),0,true);
      persist();
    }
  };
  grid.onclick = event => {
    const button = event.target.closest('[data-question]');
    if (button) showQuestion(Number(button.dataset.question));
  };
  result.onclick = event => {
    const button = event.target.closest('[data-go]');
    if (button) showQuestion(Number(button.dataset.go));
  };

  function ask(title, copy, label, action) {
    confirmAction = action;
    confirm.returnValue = '';
    find('#mock-confirm-title').textContent = title;
    find('#mock-confirm-copy').textContent = copy;
    find('#mock-confirm-action').textContent = label;
    confirm.showModal();
  }
  confirm.onclose = () => {
    if (confirm.returnValue === 'confirm') confirmAction?.();
    confirmAction = null;
  };
  submit.onclick = () => {
    focus.clear();
    const blank = attempt.answers.filter(answer => answer === null).length;
    ask('Nộp bài thi thử', blank ? 'Bạn còn ' + blank + ' câu bỏ trống. Nộp để xem điểm và đáp án.' :
      'Bạn đã chọn đủ 28 câu. Nộp để xem điểm và đáp án.', 'Chấm bài', () => {
      attempt.submitted = true;
      audio?.pause();
      find('#mock-embed iframe')?.remove();
      if (exam.playlist) audioStatus.textContent = 'Chọn track hoặc bấm Nghe câu này để chữa bài.';
      persist();
      renderGrid();
      renderQuestion();
      renderResult();
      result.focus();
      result.scrollIntoView({block:'nearest'});
    });
  };
  reset.onclick = () => ask(exam.title ? 'Làm lại đề thi thử' : 'Làm lại đề ' + exam.number, 'Lượt mới sẽ thay thế đáp án và kết quả của lượt hiện tại.', 'Bắt đầu lượt mới', () => {
    focus.clear();
    attempt = fresh();
    setTrack(firstTrack,0,false);
    find('#mock-embed iframe')?.remove();
    if (exam.playlist) audioStatus.textContent = 'Track 31–58 phát trực tuyến từ SoundCloud.';
    persist();
    renderGrid();
    renderResult();
    renderQuestion('#mock-question-title');
  });
  renderGrid();
  renderResult();
  const focusQ=new URLSearchParams(location.hash.split('?')[1]).get('focusq');
  if(focusQ!==null&&/^\d+$/.test(focusQ)&&speedMockQuestions[+focusQ]){attempt.question=+focusQ;persist();renderGrid()}
  renderQuestion();
  stopSpeedMock = () => {
    if (audio) {
      updatePosition();
      window.removeEventListener('pagehide',updatePosition);
      audio.onpause = null;
      audio.ontimeupdate = null;
      audio.onseeked = null;
      audio.onended = null;
      audio.pause();
    }
    find('#mock-embed iframe')?.remove();
    stopSpeedMock = null;
  };
}
