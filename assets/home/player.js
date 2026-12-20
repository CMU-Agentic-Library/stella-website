import { base, home, t, episodes } from './content.js';

const $ = (selector) => document.querySelector(selector);
const stamp = (seconds) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

export function setupFilms() {
  document.body.insertAdjacentHTML(
    'beforeend',
    `
    <dialog aria-labelledby="episode-name">
      <header><h2 id="episode-name"></h2><button class="close" aria-label="${t('Close', '关闭')}">×</button></header>
      <video controls playsinline muted preload="none"></video>
      <div class="transcript" hidden>
        <div class="turn-keys">
          <button aria-label="${t('Previous turn', '上一回合')}">←</button>
          <span></span>
          <button aria-label="${t('Next turn', '下一回合')}">→</button>
        </div>
        <div class="utterance" lang="en"><b></b><span></span></div>
      </div>
      <div class="details">
        <div class="facts"></div><nav class="cues" aria-label="${t('Key actions', '关键动作')}"></nav>
        <p></p><div class="sources"></div>
        <details><summary>${t('Model responses & skill calls', '模型输出与技能调用')}</summary><ol></ol></details>
      </div>
    </dialog>`,
  );
  const dialog = $('dialog[aria-labelledby=episode-name]');
  const player = dialog.querySelector('video');
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = prefersStill.matches;
  const visible = new Set();
  const gallery = document.querySelector('.gallery');
  let preferred;
  function playPreviews() {
    // Let one gallery entry play. Preserve both films in the T15 comparison.
    const lead = visible.has(preferred) ? preferred : [...visible].find((v) => gallery.contains(v));
    for (const video of visible) {
      if (gallery.contains(video) && video !== lead) video.pause();
      else update(video);
    }
  }
  for (const type of ['pointerover', 'focusin']) {
    gallery.addEventListener(type, (event) => {
      const video = event.target.closest('.film')?.querySelector('video');
      if (video && video !== preferred) {
        preferred = video;
        playPreviews();
      }
    });
  }
  function update(video) {
    if (!visible.has(video) || paused || document.hidden || dialog.open) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = home + video.dataset.preview + '.mp4?v=follow-cycles';
    video.muted = true;
    video.play().catch(() => {
      /* A poster is always available when autoplay is denied. */
    });
  }
  function sync() {
    playPreviews();
    document.body.classList.toggle('paused', paused);
    document.body.classList.toggle('replaying', dialog.open);
    $('#motion').innerHTML = paused ? '<span class="play"></span>' : '<span class="pause"></span>';
    $('#motion').setAttribute(
      'aria-label',
      paused ? t('Play previews', '播放预览') : t('Pause previews', '暂停预览'),
    );
  }
  const observer = new IntersectionObserver(
    (items) => {
      for (const item of items) {
        if (!item.target.isConnected) continue;
        if (item.isIntersecting && item.intersectionRatio >= 0.05) visible.add(item.target);
        else {
          visible.delete(item.target);
          item.target.pause();
        }
      }
      playPreviews();
    },
    { threshold: 0.05 },
  );
  // A video poster still downloads with preload="none". Defer the gallery
  // until it is close enough to see, keeping the first shot off that queue.
  const posters = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !target.isConnected) continue;
        target.poster = home + target.dataset.preview + '.webp?v=follow-cycles';
        posters.unobserve(target);
      }
    },
    { rootMargin: '360px 0px' },
  );
  function refresh(node) {
    node.querySelectorAll('video[data-preview]').forEach((video) => {
      if (!video.poster) posters.observe(video);
      observer.observe(video);
    });
  }
  function release(node) {
    preferred = null;
    node.querySelectorAll('video[data-preview]').forEach((video) => {
      observer.unobserve(video);
      posters.unobserve(video);
      visible.delete(video);
      video.pause();
    });
  }
  $('#motion').onclick = () => {
    paused = !paused;
    sync();
  };
  prefersStill.onchange = () => {
    paused = prefersStill.matches;
    sync();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) player.pause();
    sync();
  });
  refresh(document);
  sync();

  let previous,
    active,
    transcript = [],
    turnIndex = -1;
  const strip = $('.transcript');
  const [prevTurn, nextTurn] = strip.querySelectorAll('button');
  // The cards on the homepage summarize actions. This strip quotes the public
  // recording transcript, changing only when the corresponding turn changes.
  function updateTranscript() {
    if (!transcript.length || !active) return;
    const time = player.currentTime;
    const index = Math.max(
      0,
      transcript.findLastIndex((r) => time + 0.001 >= r.start),
    );
    if (index === turnIndex) return;
    const rows = $('.details ol').children;
    rows[turnIndex]?.removeAttribute('aria-current');
    rows[index]?.setAttribute('aria-current', 'true');
    turnIndex = index;
    const row = transcript[index];
    strip.hidden = false;
    $('.turn-keys span').textContent = t('Turn ', '回合 ') + (index + 1) + ' / ' + transcript.length;
    $('.utterance b').textContent = '/' + row.call.split('(')[0];
    $('.utterance span').textContent = row.text;
    prevTurn.disabled = !index;
    nextTurn.disabled = index === transcript.length - 1;
  }
  prevTurn.onclick = () => {
    if (turnIndex > 0) jump(transcript[turnIndex - 1].start);
  };
  nextTurn.onclick = () => {
    if (turnIndex + 1 < transcript.length) jump(transcript[turnIndex + 1].start);
  };
  player.addEventListener('timeupdate', updateTranscript);
  player.addEventListener('seeked', updateTranscript);
  function jump(when) {
    player.currentTime = when;
    updateTranscript();
    player.play().catch(() => {});
    dialog.scrollTop = 0;
  }
  function cue(when, label) {
    const button = document.createElement('button');
    button.textContent = stamp(when) + (label ? '  ' + label : '');
    button.onclick = () => jump(when);
    return button;
  }
  function link(href, label) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label + ' ↗';
    return a;
  }
  async function show(key, autoplay = false, start = 0) {
    const row = episodes[key];
    if (!row || active === key) return;
    active = key;
    strip.hidden = true;
    turnIndex = -1;
    transcript = [];
    player.poster = home + key + '.webp?v=follow-cycles';
    player.src = base + 'demos/' + key + '.mp4?v=follow-cycles';
    player.setAttribute('aria-label', row.title);
    $('#episode-name').textContent = row.task + ' · ' + row.title;
    $('.facts').textContent = [
      'GPT-6.3 Astra · ReAct',
      'Seed ' + row.seed,
      t('Score ', '得分 ') + row.score + ' / 1.0',
      row.calls + t(' skill calls', ' 次技能调用'),
      row.turns + t(' model calls', ' 次模型调用'),
    ].join('   ·   ');
    $('.cues').replaceChildren(
      cue(0, t('Start', '从头播放')),
      ...row.cues.map(([sec, label]) => cue(sec, label)),
    );
    $('.sources').replaceChildren(
      link('catalog.html' + row.anchor, t('Task layout', '任务布局')),
      link(player.src, t('Open MP4', '打开 MP4')),
    );
    $('.details p').textContent =
      row.note +
      ' ' +
      t('Cycles reconstructs every camera view. The transcript and score are from the original run.', '所有视角均由 Cycles 重演，模型回复和得分来自原实验。');
    const list = $('.details ol');
    const details = $('.details details');
    list.replaceChildren();
    details.open = false;
    details.hidden = true;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    sync();
    if (autoplay) jump(start);
    try {
      const response = await fetch(base + 'demos/' + key + '.json');
      if (!response.ok) return;
      const turns = await response.json();
      if (active !== key) return;
      for (const turn of turns) {
        const li = document.createElement('li');
        const words = document.createElement('div');
        words.lang = 'en';
        words.textContent = turn.text;
        const call = document.createElement('code');
        call.textContent = turn.call;
        words.append(call);
        li.append(cue(turn.start), words);
        list.append(li);
      }
      details.hidden = false;
      transcript = turns;
      updateTranscript();
    } catch {
      /* The recording and layout link remain usable without the transcript. */
    }
  }
  document.addEventListener('click', (event) => {
    const a = event.target.closest('a[href^="#demo-"]');
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const key = a.hash.slice(6);
    if (!Object.hasOwn(episodes, key)) return;
    event.preventDefault();
    previous = location.href;
    history.pushState({ episode: key }, '', a.hash);
    show(key, true, Number(a.dataset.start) || 0);
  });
  const route = () => {
    const key = location.hash.slice(6);
    if (location.hash.startsWith('#demo-') && Object.hasOwn(episodes, key)) show(key);
    else if (dialog.open) dialog.close();
  };
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  });
  dialog.addEventListener('close', () => {
    // A queued close event can arrive after another deep link has reopened the dialog.
    if (dialog.open) return;
    player.pause();
    player.removeAttribute('src');
    player.load();
    if (location.hash === '#demo-' + active) {
      if (previous && history.state?.episode === active) history.back();
      else history.replaceState(null, '', '#gallery');
    }
    active = previous = null;
    sync();
  });
  addEventListener('hashchange', route);
  route();
  return { release, refresh };
}
