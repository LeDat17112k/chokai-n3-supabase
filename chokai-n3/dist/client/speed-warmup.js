'use strict';

const speedWarmupMedia = 'media/speed-warmup/';
let stopSpeedWarmup = null;

function cleanSpeedWarmup(value) {
  const progress = {};
  for (const [id,section] of Object.entries(speedWarmup)) {
    if (!section.track) continue;
    const position = value?.[id];
    if (Number.isFinite(position) && position >= 0 && position < 200) progress[id] = position;
  }
  return progress;
}

function speedWarmupCard() {
  return '<section class="panel sounds-entry"><div><h3>Khởi động Speed Master</h3>' +
    '<p class="small muted">Biến âm, ngữ điệu và cụm nói theo tình huống</p></div>' +
    '<a class="button primary" href="#speed-warmup">Mở phần khởi động</a></section>';
}

function speedWarmupPage(id) {
  const section = speedWarmup[id];
  const tabs = Object.entries(speedWarmup).map(([key,value]) => '<a class="button" href="#speed-warmup/' + key +
    '"' + (key === id ? ' aria-current="page"' : '') + '>' + safe(value.subtitle) + '</a>').join('');
  const groups = section.groups.map(({title,rows}) => '<section class="practice-section"><h2>' + safe(title) +
    '</h2><dl class="panel warmup-rows">' + rows.map(([label,text,start,end]) => '<div><dt>' + safe(label) +
    '</dt><dd><span class="jp" lang="ja">' + safe(text) + '</span>' + (section.track ?
      '<button type="button" class="button" data-start="' + start + '" data-end="' + end +
      '" aria-label="Nghe mẫu ' + safe(label) + ' · ' + time(start) + '">Nghe mẫu</button>' : '') +
    '</dd></div>').join('') + '</dl></section>').join('');
  const refs = '<div class="actions"><a class="text-link" href="' + speedWarmupMedia + 'questions.pdf#page=' + section.page +
    '" target="_blank" rel="noopener">Trang sách gốc ↗</a> <a class="text-link" href="' +
    speedWarmupMedia + 'translation.pdf" target="_blank" rel="noopener">Bản dịch trong phụ lục ↗</a></div>';
  const player = section.track ? '<section class="panel player warmup-player"><div class="player-title"><h2>Audio gốc</h2>' +
    '<span class="tag">CD 2 · Track ' + section.track + '</span></div><audio id="warmup-audio" controls preload="metadata" aria-label="Audio khởi động" src="' +
    speedWarmupMedia + section.track + '.mp3"></audio><div class="actions">' +
    '<button class="button" type="button" id="warmup-rewind">Lùi 5 giây</button>' +
    '<button class="button" type="button" id="warmup-play-all">Nghe từ đầu</button></div>' +
    '<p id="warmup-audio-status" role="status" class="small muted"></p>' + refs + '</section>' : refs;
  return '<header class="lesson-head"><a class="text-link" href="#library?book=speed">← Speed Master</a>' +
    '<p class="meta">ウォーミングアップ</p><h1>' + safe(section.subtitle) + '</h1><p lang="ja">' + safe(section.title) +
    '</p><p class="muted">' + safe(section.instruction) + '</p></header>' + '<nav class="actions warmup-navigation" aria-label="Các mục khởi động">' +
    tabs + '</nav><div class="' + (section.track ? 'sounds-layout' : '') + '">' + player +
    '<div class="sounds-body" id="warmup-rows">' + groups + '</div></div>';
}

function initializeSpeedWarmup(id) {
  const audio = main.querySelector('#warmup-audio');
  if (!audio) return;
  const rows = main.querySelector('#warmup-rows');
  const status = main.querySelector('#warmup-audio-status');
  let active = null;
  let lastSave = 0;
  let ready = false;
  let requestedStart = false;

  function rememberPosition() {
    if (!ready || !Number.isFinite(audio.currentTime)) return;
    state.speedWarmup[id] = Math.round(audio.currentTime * 10) / 10;
    save();
  }

  function playAt(seconds) {
    requestedStart = true;
    audio.currentTime = seconds;
    audio.play().catch(error => {
      if (error.name !== 'AbortError') status.textContent = 'Bấm nút Phát trên trình nghe để tiếp tục.';
    });
  }

  rows.onclick = event => {
    const sample = event.target.closest('button[data-start]');
    if (!sample) return;
    active?.classList.remove('primary');
    active = sample;
    sample.classList.add('primary');
    status.textContent = sample.getAttribute('aria-label') + '.';
    playAt(Number(sample.dataset.start));
  };
  main.querySelector('#warmup-play-all').onclick = () => {
    active?.classList.remove('primary');
    active = null;
    status.textContent = 'Đang nghe từ đầu track.';
    playAt(0);
  };
  main.querySelector('#warmup-rewind').onclick = () => {
    if (ready) audio.currentTime = Math.max(0,audio.currentTime - 5);
  };
  audio.onloadedmetadata = () => {
    const saved = state.speedWarmup[id] ?? 0;
    if (!requestedStart && saved && saved < audio.duration - .2) audio.currentTime = saved;
    ready = true;
  };
  audio.ontimeupdate = () => {
    if (active && audio.currentTime >= Number(active.dataset.end)) {
      active.classList.remove('primary');
      active = null;
      audio.pause();
      status.textContent = 'Đã nghe hết mẫu.';
    }
    if (Date.now() - lastSave < 1500) return;
    lastSave = Date.now();
    rememberPosition();
  };
  audio.onpause = rememberPosition;
  audio.onseeked = rememberPosition;
  audio.onerror = () => { status.textContent = 'Không tải được track. Hãy thử tải lại trang.'; };
  window.addEventListener('pagehide',rememberPosition);
  stopSpeedWarmup = () => {
    rememberPosition();
    window.removeEventListener('pagehide',rememberPosition);
    audio.onpause = null;
    audio.onseeked = null;
    audio.ontimeupdate = null;
    audio.pause();
    stopSpeedWarmup = null;
  };
}
