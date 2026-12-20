import { t, agentMark } from '../content.js';
import { bookmark } from '../bookmark.js';
import { media as treeMedia, recording } from './sequence.js';
import { createPoints } from './points.js';
import { decisions, fixedSpeedOptions, tasks, verbs, openings } from './copy.js';

const assets = new URL('data/', import.meta.url);
const media = (run, file) => new URL(run.id + '/' + file, assets).href;
const pad = (v) => String(v).padStart(2, '0');
const clock = (s) => pad(Math.floor(s / 60)) + ':' + pad(Math.floor(s % 60));
const svg = (path) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${path}"/></svg>`;
const play = svg('M7 4v16l12-8z');
const pause = svg('M8 5v14m8-14v14');
const label = (button, text) => {
  button.title = text;
  button.setAttribute('aria-label', text);
};
const byTask = (run, id) => run.tasks.find((s) => s.id === id);

function markup() {
  return `
    <svg class="m12-wires" aria-hidden="true"></svg>
    <div class="m12-title">
      <small>M12 <i></i> MuJoCo</small>
      <h1><button class="missions" aria-haspopup="dialog">${t('Dinner for everyone', '为全家准备晚餐')}${svg('M5 9l7 7 7-7')}</button></h1>
      <div class="m12-stats"><div class="m12-progress"></div></div>
    </div>
    <div class="m12-rail" role="group" aria-label="${t('Jump to a task decision', '跳到任务决策')}"></div>
    <div class="m12-body">
      <div class="m12-detail">
        <div class="m12-thought">
          <div class="m12-caption">
            <div class="m12-speaker">${agentMark} MALO <span></span></div>
            <p></p>
          </div>
          <figure><img alt="${t('Head camera observation', '头部相机观测')}"><figcaption></figcaption></figure>
        </div>
        <div class="m12-label"><b>${t('Compare runs', '切换开局')}</b><span>${t('Same task in three recordings', '同一任务 · 三段实录')}</span></div>
        <div class="m12-forks" role="group" aria-label="${t('Switch to another recording', '切换到另一局的真实录像')}"></div>
      </div>
      <div class="m12-player">
        <div class="m12-frame">
          <video muted playsinline preload="metadata" aria-label="${t('Continuous MALO follow camera', 'MALO 连续跟拍')}"></video>
          <div class="m12-live"><strong></strong><span></span></div>
          <button class="m12-overlay"></button>
          <span class="m12-loading" role="status">${t('Loading recording…', '正在载入录像…')}</span>
        </div>
        <div class="m12-bar">
          <button class="m12-play"></button>
          <span class="m12-clock"></span>
          <input class="m12-seek" aria-label="${t('Playback position', '播放位置')}" type="range" min="0" value="0" step="1">
          <select aria-label="${t('Playback speed', '播放速度')}">
            <option value=".5">0.5×</option>${fixedSpeedOptions}
          </select>
          <button class="m12-expand" aria-label="${t('Full screen', '全屏')}">${svg('M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')}</button>
        </div>
      </div>
    </div>
    <div class="m12-tail">
      <button data-mark="restart">${svg('M4 11a8 8 0 1 1 2 7M4 4v7h7')}${t('From start', '从头播放')}</button>
      <div class="m12-jumps">
        <button data-mark="start">${t('Task start', '本项开头')}</button>
        <button data-mark="choice">${t('Decision', '看决策')}</button>
        <button data-mark="action">${t('Action', '看动作')}</button>
        <button data-mark="next">${t('Next task', '下一项')} ${svg('M5 12h14m-6-6 6 6-6 6')}</button>
      </div>
      <a href="#skill-graph">${t('Skill sequence', '技能序列')} ↓</a>
    </div>
    <div class="m12-notes">${t('Continuous MuJoCo replay · RGB-D rule-based controller · Separate from benchmark scoring', 'MuJoCo 连续回放 · RGB-D 规则控制器 · 演示积分不计入基准评分')}</div>`;
}

// Draw from measured button positions so the links survive a reorder or a font change.
function connect(root, q) {
  const svg = q('.m12-wires');
  const { x, y } = root.getBoundingClientRect();
  const point = (node, dx, dy) => {
    const r = node.getBoundingClientRect();
    return [Math.round(r.x - x + r.width * dx), Math.round(r.y - y + r.height * dy)];
  };
  const path = (from, to, hot, side = false) => {
    const [a, b] = from,
      [c, d] = to;
    const controls = side
      ? `${(a + c) / 2} ${b},${(a + c) / 2} ${d}`
      : `${a} ${(b + d) / 2},${c} ${(b + d) / 2}`;
    return `<path d="M${a} ${b} C${controls},${c} ${d}" class="${hot ? 'on' : side ? 'alt' : ''}"/>`;
  };
  const title = point(q('h1 button'), 0.5, 1);
  const rail = q('.m12-rail'),
    selected = q('.m12-rail [aria-pressed=true]');
  if (!selected || !root.offsetWidth) return;
  let lines = '',
    highlight = '';
  const railBox = rail.getBoundingClientRect();
  for (const btn of rail.children) {
    const tip = point(btn, 0.5, 0);
    if (tip[0] < railBox.left - x || tip[0] > railBox.right - x) continue;
    if (btn === selected) highlight = path(title, tip, true);
    else lines += path(title, tip, false);
  }
  const detail = q('.m12-thought');
  const player = q('.m12-frame');
  if (detail.getBoundingClientRect().left < player.getBoundingClientRect().left - 10) {
    highlight += path(point(selected, 0.5, 1), point(detail, 0.5, 0), true);
    const origin = point(detail, 0.045, 1);
    for (const btn of q('.m12-forks').children) {
      const hot = btn.getAttribute('aria-pressed') === 'true';
      const tip = point(btn, 0, 0.5);
      const wire = `<path class="${hot ? 'on' : 'alt'}" d="M${origin.join(' ')} V${tip[1] - 19} Q${origin[0]} ${tip[1]} ${tip[0]} ${tip[1]}"/>`;
      if (hot) highlight += wire + path(point(btn, 1, 0.5), point(player, 0, 0.5), true, true);
      else lines += wire;
    }
  }
  svg.innerHTML = lines + highlight + `<circle cx="${title[0]}" cy="${title[1]}" r="4"/>`;
}

export async function createPlayer(chooseMission, show) {
  const response = await fetch(new URL('index.json', assets));
  if (!response.ok) throw Error('M12 recording index unavailable');
  const { fps, runs } = await response.json();
  // The optional local exports have the same frame clock as the web recordings.
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  await Promise.all(
    runs.map(async (run) => {
      // The comparison index lacks call boundaries. Keep playback available if
      // the additional trace is offline, and never estimate costs from verbs.
      const trace = await recording(run.id).catch(() => null);
      if (trace?.frames === run.frames && trace.seed === run.seed && trace.fps === fps) run.trace = trace;
      run.video = treeMedia(run.id, '.mp4');
      if (!local) return;
      const source = media(run, 'follow.mp4');
      const probe = await fetch(source, { method: 'HEAD' }).catch(() => null);
      if (probe?.ok && probe.headers.get('content-type')?.startsWith('video/')) run.video = source;
    }),
  );
  const element = document.createElement('div');
  element.className = 'm12';
  element.innerHTML = markup();
  const q = (sel) => element.querySelector(sel);
  const points = createPoints(q('.m12-stats'), show);
  const rail = q('.m12-rail'),
    forks = q('.m12-forks'),
    video = q('video'),
    seek = q('.m12-seek');
  const playButton = q('.m12-play'),
    overlay = q('.m12-overlay'),
    loading = q('.m12-loading');
  const speed = q('select');
  video.muted = true;
  let run,
    task,
    event,
    frame = 0,
    requested,
    mode = 'choice';
  let enabled = false,
    globalPause = false,
    manualPause = false,
    failed = false,
    pendingWire;
  function wire() {
    cancelAnimationFrame(pendingWire);
    pendingWire = requestAnimationFrame(() => connect(element, q));
  }
  new ResizeObserver(wire).observe(element);
  rail.onscroll = wire;
  q('.missions').onclick = chooseMission;
  const choices = runs.map((r) => {
    const b = document.createElement('button');
    b.dataset.run = r.id;
    b.innerHTML = `<img alt=""><span><small>${openings[r.id]} · Seed ${r.seed}</small><b></b></span><em></em><i>${play}</i>`;
    forks.append(b);
    b.onclick = () => go(r, task, mode);
    return b;
  });

  function buildRail() {
    const buttons = run.tasks.map((s, i) => {
      const b = document.createElement('button');
      b.dataset.task = s.id;
      label(b, `${i + 1} · T${pad(s.id)} ${tasks[s.id][0]} · ${clock(s.choice / fps)}`);
      b.innerHTML = `<span><img src="${media(run, s.id + '.jpg')}" alt=""><small>${pad(i + 1)}</small></span><b>${tasks[s.id][0]}</b>`;
      b.onclick = () => go(run, s, 'choice');
      return b;
    });
    rail.replaceChildren(...buttons);
    seek.max = run.frames - 1;
  }
  function taskChanged() {
    const selected = rail.children[run.tasks.indexOf(task)];
    for (const btn of rail.children) btn.setAttribute('aria-pressed', btn === selected);
    if (rail.scrollWidth > rail.clientWidth)
      rail.scrollLeft = selected.offsetLeft - (rail.clientWidth - selected.offsetWidth) / 2;
    choices.forEach((button, i) => {
      const other = runs[i],
        step = byTask(other, task.id);
      const caption = decisions[step.why][0];
      button.setAttribute('aria-pressed', other === run);
      button.querySelector('img').src = media(other, task.id + '.jpg');
      button.querySelector('b').textContent = caption;
      button.querySelector('em').textContent = step.alt ? t('Fallback', '备用') : t('First choice', '首选');
      button.dataset.alt = String(step.alt);
      label(button, `${openings[other.id]} · T${pad(task.id)} · ${caption}`);
    });
    q('.m12-live strong').textContent = 'T' + pad(task.id) + '  ' + tasks[task.id][0];
    q('[data-mark=next]').disabled = run.tasks.at(-1) === task;
    wire();
  }
  function paint(f) {
    frame = Math.min(run.frames - 1, Math.max(0, f));
    const current = run.tasks.findLast((s) => s.start <= frame);
    const mark = run.events.findLast((e) => e.frame <= frame);
    if (current !== task) {
      if (task) mode = 'choice';
      task = current;
      taskChanged();
    }
    if (event !== mark) {
      event = mark;
      points(run.trace, frame);
      const decided = frame >= task.choice;
      const done = mark.done === 12;
      const state = done
        ? t('Complete', '已完成')
        : !decided
          ? t('Observing', '正在观察')
          : task.alt
            ? t('Replanned', '已调整计划')
            : t('Plan confirmed', '采用首选');
      q('.m12-speaker span').textContent = state;
      q('.m12-caption p').textContent = done
        ? t('All 12 tasks passed their final checks in this run.', '本局 12 项任务均通过终局检查。')
        : decided
          ? decisions[task.why][1]
          : tasks[task.id][1];
      const eye = decided ? task.eye : mark.eye;
      const img = q('figure img');
      img.parentElement.hidden = !eye;
      if (eye) {
        const src = media(run, eye + '.webp');
        if (img.src !== src) img.src = src;
      }
      q('figcaption').textContent = decided
        ? t('Decision', '决策') + ' ' + clock(task.choice / fps)
        : t('Head camera', '头部相机');
      q('.m12-progress').textContent =
        `${pad(mark.done)} / 12 ${t('done', '已完成')}  ·  ${mark.changes} ${t(mark.changes === 1 ? 'fallback' : 'fallbacks', '次改用备选')}`;
      q('.m12-live span').textContent = verbs[mark.verb];
      for (const [i, b] of [...rail.children].entries()) b.classList.toggle('done', i < mark.done);
    }
    seek.value = frame;
    seek.style.setProperty('--played', (frame / (run.frames - 1)) * 100 + '%');
    const time = clock(frame / fps) + ' / ' + clock(run.frames / fps);
    if (q('.m12-clock').textContent !== time) {
      q('.m12-clock').textContent = time;
      seek.setAttribute('aria-valuetext', time);
    }
  }

  function showPlay() {
    const playing = !video.paused && !video.ended;
    const icon = playing ? pause : play;
    const name = failed ? t('Retry', '重试') : playing ? t('Pause', '暂停') : t('Play', '播放');
    label(overlay, name);
    label(playButton, name);
    playButton.innerHTML = icon;
    overlay.innerHTML = failed ? name : icon;
    overlay.classList.toggle('playing', playing);
  }
  function resume() {
    if (!enabled || globalPause || manualPause || requested != null || failed) {
      video.pause();
      return;
    }
    if (video.paused && !video.ended)
      video.play().catch((err) => {
        if (err.name !== 'AbortError') {
          manualPause = true;
          showPlay();
        }
      });
  }
  function sync(on, paused) {
    enabled = on;
    globalPause = paused;
    resume();
  }
  function toggle() {
    if (failed) return load(run, frame, true);
    if (video.ended || frame === run.frames - 1) return go(run, run.tasks[0], 'start', true);
    manualPause = !video.paused;
    if (!manualPause && globalPause) document.querySelector('#motion').click();
    resume();
  }
  function update() {
    if (requested == null && !video.seeking) paint(Math.floor(video.currentTime * fps + 0.0001));
  }
  function ready() {
    if (
      requested == null ||
      video.seeking ||
      video.readyState < 2 ||
      Math.abs(requested / fps - video.currentTime) > 0.04
    )
      return;
    const dest = requested;
    requested = null;
    loading.hidden = true;
    element.classList.remove('pending');
    paint(dest);
    resume();
    showPlay();
  }
  function load(next, dest, force = false) {
    const swap = next !== run || force;
    requested = dest;
    if (swap) {
      const focus = rail.contains(document.activeElement);
      failed = false;
      video.pause();
      run = next;
      task = event = null;
      buildRail();
      element.dataset.run = run.id;
      element.classList.add('pending');
      loading.hidden = false;
      loading.textContent = t('Loading recording…', '正在载入录像…');
      video.src = run.video;
      video.playbackRate = Number(speed.value);
      paint(dest);
      if (focus) rail.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    } else {
      paint(dest);
      if (video.readyState >= 1) seekToFrame();
    }
  }
  function seekToFrame() {
    if (requested == null) return;
    video.currentTime = requested / fps + 0.001;
    ready();
  }
  function go(next, from, point, playNow = false) {
    const match = byTask(next, from.id);
    const dest = match[point];
    if (playNow) {
      manualPause = false;
      if (globalPause) document.querySelector('#motion').click();
    }
    load(next, dest, failed);
    mode = point;
    const hash = '#mission-m12/' + next.id + '/T' + pad(match.id) + (point === 'choice' ? '' : '/' + point);
    bookmark(hash, () => !element.hidden && run === next && task === match);
  }
  function open(hash) {
    const [, key, code, point] = hash.split('/');
    const r = runs.find((r) => r.id === key) ?? runs[0];
    const s = byTask(r, Number(code?.slice(1)));
    const raw = /^f\d+$/.test(point) ? Number(point.slice(1)) : NaN;
    const isMatch = raw < r.frames && s && r.tasks.findLast((item) => item.start <= raw) === s;
    const f = !s ? 0 : isMatch ? raw : point === 'start' ? s.start : point === 'action' ? s.action : s.choice;
    load(r, f, failed);
    mode = point === 'action' || point === 'start' ? point : 'choice';
    element.hidden = false;
    wire();
  }
  function permalink() {
    return '#mission-m12/' + run.id + '/T' + pad(task.id) + '/f' + frame;
  }
  video.onloadedmetadata = seekToFrame;
  video.onseeked = video.onloadeddata = video.oncanplay = ready;
  video.onplay = video.onpause = showPlay;
  video.onended = () => {
    update();
    showPlay();
  };
  video.ontimeupdate = update;
  if (video.requestVideoFrameCallback) {
    const tick = (_, meta) => {
      if (requested == null && !video.seeking && !video.paused) paint(Math.round(meta.mediaTime * fps));
      video.requestVideoFrameCallback(tick);
    };
    video.requestVideoFrameCallback(tick);
  }
  video.onerror = () => {
    failed = true;
    loading.hidden = false;
    loading.textContent = t('Recording unavailable', '录像暂时不可用');
    element.classList.remove('pending');
    showPlay();
  };
  playButton.onclick = overlay.onclick = toggle;
  speed.onchange = () => (video.playbackRate = Number(speed.value));
  seek.oninput = () => {
    mode = 'choice';
    load(run, Number(seek.value));
  };
  seek.onchange = () => bookmark(permalink(), () => !element.hidden);
  q('.m12-expand').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (q('.m12-player').requestFullscreen) q('.m12-player').requestFullscreen();
    else video.webkitEnterFullscreen?.();
  };
  for (const b of element.querySelectorAll('[data-mark]'))
    b.onclick = () => {
      const point = b.dataset.mark;
      if (point === 'restart') return go(run, run.tasks[0], 'start', true);
      if (point === 'next') return go(run, run.tasks[run.tasks.indexOf(task) + 1], 'choice');
      go(run, task, point, point === 'action');
    };
  showPlay();
  return { element, open, sync, permalink };
}
