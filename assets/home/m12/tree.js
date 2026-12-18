import { t, agentMark } from '../content.js';
import { bookmark } from '../bookmark.js';
import { drawing } from '../skill-art.js';
import { openings, tasks, verbs } from './copy.js';
import { growTree, imageCell } from './branches.js';
import {
  actionName,
  approaching,
  autoRate,
  clock,
  fromLink,
  goals,
  iconFor,
  media,
  pad,
  snapshot,
} from './sequence.js';

const svg = (path) =>
  '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  path +
  '"/></svg>';
const arrow = svg('M4 12h16m-6-6 6 6-6 6');
const chevron = svg('M5 9l7 7 7-7');
const clockIcon = svg('M3 11a9 9 0 1 1 2.4 7.3M3 5v6h6M12 7v5l3 2');
const forkIcon = svg('M5 21v-9q0-5 6-5h6m-3-3 3 3-3 3M5 12q0 4 5 4h7m-3-3 3 3-3 3');
const button = (cls, name, body) =>
  '<button type="button" class="' + cls + '" aria-label="' + name + '">' + body + '</button>';
const names = Object.keys(openings);
const opts = (values) =>
  values.map(([v, label]) => '<option value="' + v + '">' + label + '</option>').join('');
const route = (hash) => (names.includes(hash.split('/')[1]) ? hash.split('/')[1] : 'deep');
const title = t('Dinner for everyone', '为全家准备晚餐');
function markup() {
  return `
  <div class="storyboard">
    <div class="tree-root">
      <h1>${t('Can an agent change its plan mid-task?', '任务执行到一半，<span>智能体会换个办法吗？</span>')}</h1>
      <p>${t('STELLA tests whether vision-language agents can plan household tasks and adapt to what the robot sees.', 'STELLA 评测视觉语言智能体能否根据现场变化，调整计划并指挥机器人完成家务。')}</p>
      <button class="missions mt-missions" type="button" aria-haspopup="dialog"><span>${title}</span>${chevron}</button></div>
    <div class="reader">
      <div class="reasoning">
        <div class="agent-face" aria-hidden="true">${agentMark}</div>
        <div class="comment" role="group" aria-label="${t('Summary of recorded policy decisions', '实录中的控制器决策摘要')}"><div class="speaker-line"><b>Robot use agent (Your VLM)</b><span class="mt-state"></span></div>
        <p class="reason"></p></div>
      </div>
      <div class="controls">
        ${button('back-run', t('Previous task', '上一项任务'), arrow)}
        <label class="mt-pick mt-current"><span></span>${chevron}<select aria-label="${t('Jump to task', '跳转到任务')}"></select></label>
        ${button('next-run', t('Next task', '下一项任务'), arrow)}
      </div>
    </div>
    <div class="mt-crown" role="group" aria-label="${t('Recorded mission tree', '连续任务执行树')}">
      <svg class="mt-links" aria-hidden="true"></svg>
      <div class="mt-film">
        <div class="mt-shot">
          <span class="mt-poster"></span>
          <video muted playsinline preload="metadata" aria-label="${t('Continuous MuJoCo follow camera', 'MuJoCo 连续跟拍')}"></video>
          <button class="mt-toggle" type="button"></button>
          ${button('mt-full', t('Full screen', '全屏'), svg('M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5'))}
        </div>
        <span class="mt-action"></span>
        <span class="mt-motion"></span>
      </div>
    </div>
  </div>
  <div class="mt-footer">
    <div class="mt-meter">
      ${button('mt-reset', t('From the beginning', '从头重播'), clockIcon)}
      <span class="mt-clock"></span>
      <div class="mt-track">
        <div class="mt-track-bg"><i></i></div><div class="mt-ticks"></div>
        <input type="range" aria-label="${t('Recording position', '实录进度')}" min="0" step="1" value="0">
        <output hidden></output>
      </div>
      <label class="mt-pick mt-speed"><span></span>${chevron}<select aria-label="${t('Playback speed', '播放速度')}">${opts(
        [
          ['auto', t('Auto', '自动')],
          ['1', '1×'],
          ['2', '2×'],
          ['4', '4×'],
          ['8', '8×'],
        ],
      )}</select></label>
      ${button('mt-watch', t('Replay this decision', '重看本项决策'), forkIcon + '<b>' + t('See decision', '看决策') + '</b>')}
    </div>
    <div class="mt-meta">
      <div class="mt-legend">
        <label class="mt-pick mt-runs"><span></span>${chevron}<select aria-label="${t('Switch recorded run', '切换实录开局')}">${opts(Object.entries(openings))}</select></label>
        <span class="mt-count"></span>
      </div>
      <small>${t('MuJoCo · Rule-based controller · Unscored', 'MuJoCo · 规则控制器实录 · 不计分')}<a href="#pipeline">${t('See scored runs', '看计分实录')} ↓</a></small>
      <a href="#skill-graph">${t('Skill graph', '技能关系图')} ↓</a>
    </div>
  </div>`;
}

export function createTree(chooseMission) {
  const element = document.createElement('div');
  element.className = 'showcase mt-tree';
  element.innerHTML = markup();
  element.inert = true;
  const q = (s) => element.querySelector(s);
  const video = q('video'),
    scrub = q('input'),
    speed = q('.mt-speed select'),
    menu = q('.mt-current select'),
    runs = q('.mt-runs select');
  const toggle = q('.mt-toggle'),
    shot = q('.mt-shot'),
    story = growTree(q('.mt-crown'), seek);
  const track = q('.mt-track'),
    clockLabel = q('.mt-clock'),
    rateLabel = q('.mt-speed span');
  speed.value = '8';
  video.muted = true;
  let run,
    scene,
    frame = 0,
    requested = null,
    enabled = false,
    paused = true,
    failed = false,
    loading = false,
    loadToken = 0,
    blocked = false;
  const cache = new Map();
  const href = () => '/' + run.id + '/T' + pad(scene.task.id) + '/f' + frame;
  function permalink() {
    return run ? '#tree-m12' + href() : '#tree-m12';
  }
  function mark() {
    const selected = run;
    bookmark(permalink(), () => !element.hidden && run === selected);
  }
  function updatePlay() {
    const play = video.paused || video.ended || paused;
    element.dataset.playing = String(!play);
    const title = failed
      ? t('Retry', '点此重试')
      : video.ended
        ? t('Replay mission', '重播整局')
        : play
          ? t('Play', '播放')
          : t('Pause', '暂停');
    toggle.setAttribute('aria-label', title);
    toggle.classList.toggle('playing', !play && !failed);
    toggle.innerHTML = failed
      ? '<span>' + title + '</span>'
      : video.ended
        ? clockIcon
        : play
          ? '<span class="play"></span>'
          : '<span class="pause"></span>';
  }
  function sync(on, hold) {
    enabled = on;
    paused = hold;
    const running = enabled && !paused && !failed && !loading && !blocked;
    story.sync(running);
    if (!running || requested !== null) {
      video.pause();
      return;
    }
    if (video.paused && !video.ended) {
      video.play().catch((error) => {
        if (error.name === 'AbortError' || video.error) return;
        blocked = true;
        story.sync(false);
        updatePlay();
      });
    }
  }
  function setRate() {
    if (!run || !scene) return;
    const rate =
      speed.value === 'auto' ? autoRate(scene.task, frame, run.fps, scene.event) : Number(speed.value);
    if (video.playbackRate !== rate) video.playbackRate = rate;
    const label = (speed.value === 'auto' ? t('Auto ', '自动 ') : '') + rate + '×';
    if (rateLabel.textContent !== label) rateLabel.textContent = label;
  }
  function narrate() {
    const { task, event, index, decided, changed, complete, first, plan, line, survey } = scene;
    element.dataset.task = survey ? 'survey' : 'T' + pad(task.id);
    element.dataset.phase = complete ? 'outcome' : changed ? 'revise' : decided ? 'act' : 'plan';
    const status = q('.mt-state');
    status.innerHTML = complete
      ? t('Complete', '已完成')
      : changed
        ? '<s>' + first + '</s> → <em>' + plan + '</em>'
        : decided
          ? t('Acting', '正在执行')
          : t('Planning', '正在规划');
    q('.reason').textContent = line;
    q('.mt-current span').textContent = survey
      ? t('Start', '开场')
      : pad(index + 1) + ' / ' + run.tasks.length;
    menu.value = survey ? 'survey' : task.id;
    q('.back-run').disabled = survey;
    q('.next-run').disabled = index === run.tasks.length - 1;
    element.dataset.reordered = scene.order ? 'true' : 'false';
    q('.mt-count').textContent = t(
      event.done + ' done · ' + event.changes + (event.changes === 1 ? ' fallback' : ' fallbacks'),
      '已完成 ' + event.done + ' 项 · 改用备选 ' + event.changes + ' 次',
    );
    const cue = decided
      ? t('Replay decision', '重看决策')
      : index === 0 && task.alt
        ? t('See a replan', '看重新规划')
        : t('Jump to decision', '跳到决策');
    q('.mt-watch b').textContent = cue;
    q('.mt-watch').setAttribute('aria-label', cue);
  }
  function paint(f, snap = false) {
    const oldFrame = frame;
    frame = Math.max(0, Math.min(run.frames - 1, f));
    const changed =
      !scene || frame < scene.event.frame || (run.events[scene.eventIndex + 1]?.frame ?? Infinity) <= frame;
    if (changed || snap) {
      const before = scene;
      scene = snapshot(run, frame);
      const { event, task, changed: replanned, complete } = scene;
      element.dataset.event = scene.eventIndex;
      const newPhase =
        before?.task !== task ||
        before.survey !== scene.survey ||
        before.decided !== scene.decided ||
        before.complete !== complete;
      if (snap || newPhase || before.line !== scene.line) narrate();
      q('.mt-action').innerHTML = drawing(iconFor(event.verb)) + '<b>' + verbs[event.verb] + '</b>';
      q('.mt-motion').textContent = complete ? t('12 of 12 complete', '12 项全部完成') : actionName(event);
      story.render(run, scene, snap);
      if (
        !snap &&
        replanned &&
        before?.task === task &&
        !before.changed &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        q('.mt-state').animate([{ opacity: 0, transform: 'translateY(4px)' }, {}], { duration: 360 });
      }
    }
    if (frame !== oldFrame || snap || changed) {
      const time = clock(frame / run.fps) + ' / ' + clock(run.frames / run.fps);
      if (clockLabel.textContent !== time) {
        clockLabel.textContent = time;
        scrub.setAttribute('aria-valuetext', time + ' · ' + tasks[scene.task.id][0]);
      }
      scrub.value = frame;
      track.style.setProperty('--progress', (frame / (run.frames - 1)) * 100 + '%');
      setRate();
    }
  }
  function confirm() {
    if (
      requested === null ||
      video.seeking ||
      video.readyState < 2 ||
      Math.abs(video.currentTime - requested / run.fps) > 0.04
    )
      return;
    requested = null;
    element.classList.remove('seeking');
    sync(enabled, paused);
    updatePlay();
  }
  function requestFrame() {
    if (requested === null || video.readyState < 1) return;
    video.currentTime = requested / run.fps + 0.001;
    confirm();
  }
  function seek(frame, share = true) {
    if (!run || loading) return;
    requested = Math.min(run.frames - 1, Math.max(0, frame));
    video.pause();
    paint(requested, true);
    imageCell(q('.mt-poster'), run, scene.event.shot);
    element.classList.add('seeking');
    if (failed) load(run, requested);
    else requestFrame();
    if (share) mark();
  }
  function load(data, dest) {
    failed = blocked = false;
    video.pause();
    run = data;
    scene = null;
    element.inert = false;
    requested = dest;
    runs.value = run.id;
    element.dataset.run = run.id;
    element.classList.add('seeking');
    q('.mt-runs span').textContent = openings[run.id];
    menu.innerHTML =
      opts([['survey', t('Start · 00:00', '开场 · 00:00')]]) +
      opts(
        run.tasks.map((s, i) => [
          s.id,
          pad(i + 1) + '  ' + goals[s.id][0] + '  ·  ' + clock(s.start / run.fps),
        ]),
      );
    scrub.max = run.frames - 1;
    q('.mt-ticks').innerHTML = run.tasks
      .slice(1)
      .map((s) => '<i style="left:' + (s.start / run.frames) * 100 + '%"></i>')
      .join('');
    paint(dest, true);
    imageCell(q('.mt-poster'), run, scene.event.shot);
    // Loading a new source resets playbackRate to the element default.
    video.defaultPlaybackRate = video.playbackRate;
    video.src = media(run.id, '.mp4');
    updatePlay();
  }
  async function open(hash, matchId) {
    const id = route(hash);
    const token = ++loadToken;
    video.pause();
    loading = true;
    try {
      if (!cache.has(id)) {
        const r = await fetch(media(id, '.json'));
        if (!r.ok) throw Error('M12 timeline ' + id + ' unavailable');
        const data = await r.json();
        if (data.id !== id || data.tasks?.length !== 12 || data.events?.[0]?.frame !== 0)
          throw Error('Invalid M12 recording');
        cache.set(id, data);
      }
      if (token !== loadToken) return;
      loading = false;
      const data = cache.get(id);
      const dest = fromLink(data, hash);
      if (data === run && !failed) seek(dest, false);
      else load(data, dest);
      if (matchId) mark();
    } catch (error) {
      if (token !== loadToken) return;
      loading = false;
      if (!run) throw error;
      runs.value = run.id;
      sync(enabled, paused);
      q('.reason').textContent = t(
        'That recording is unavailable. Staying with this run.',
        '该局录像暂时不可用，继续播放当前开局。',
      );
    }
  }
  function play() {
    if (paused) document.querySelector('#motion').click();
    blocked = false;
    sync(enabled, false);
  }
  function togglePlayback() {
    if (failed) {
      seek(frame);
      play();
      return;
    }
    if (video.ended || frame === run.frames - 1) {
      seek(0);
      play();
    } else if (video.paused) play();
    else document.querySelector('#motion').click();
  }
  q('.mt-missions').onclick = chooseMission;
  q('.back-run').onclick = () => seek(scene.index === 0 ? 0 : run.tasks[scene.index - 1].start);
  q('.next-run').onclick = () => seek(run.tasks[scene.survey ? 0 : scene.index + 1].start);
  menu.onchange = () =>
    seek(menu.value === 'survey' ? 0 : run.tasks.find((t) => t.id === Number(menu.value)).start);
  runs.onchange = () =>
    open('#tree-m12/' + runs.value + (scene.survey ? '' : '/T' + pad(scene.task.id)), true);
  speed.onchange = setRate;
  q('.mt-reset').onclick = () => {
    seek(0);
    play();
  };
  q('.mt-watch').onclick = () => {
    seek(approaching(run, scene.task));
    play();
  };
  toggle.onclick = togglePlayback;
  q('.mt-full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (shot.requestFullscreen) shot.requestFullscreen().catch(() => video.webkitEnterFullscreen?.());
    else video.webkitEnterFullscreen?.();
  };
  scrub.oninput = () => seek(Number(scrub.value), false);
  scrub.onchange = mark;
  const bubble = q('.mt-track output');
  scrub.onpointermove = (e) => {
    if (!run || e.pointerType !== 'mouse') return;
    const box = scrub.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - box.x) / box.width));
    const cursor = Math.round((run.frames - 1) * ratio);
    const task = run.tasks.findLast((s) => s.start <= cursor) ?? run.tasks[0];
    bubble.hidden = false;
    bubble.textContent =
      clock(cursor / run.fps) + ' · ' + (cursor < task.start ? t('Start', '开场') : tasks[task.id][0]);
    const half = bubble.offsetWidth / 2;
    bubble.style.left = Math.max(half, Math.min(box.width - half, ratio * box.width)) + 'px';
  };
  scrub.onpointerleave = () => (bubble.hidden = true);
  video.onloadedmetadata = requestFrame;
  video.onloadeddata = video.oncanplay = video.onseeked = confirm;
  video.onplay = video.onpause = updatePlay;
  video.onended = () => {
    if (requested === null) paint(run.frames - 1);
    updatePlay();
  };
  video.onerror = () => {
    failed = true;
    requested = null;
    element.classList.add('seeking');
    q('.mt-motion').textContent = t('Recording unavailable', '录像暂时不可用');
    updatePlay();
  };
  // Prefer the presented frame. Some decoders only report one frame per second
  // at high playback rates. Sample the same media clock between sparse callbacks.
  let lastPresented = 0,
    timer = 0;
  function advance(f) {
    if (requested === null && enabled && !paused && !loading && !video.seeking && !video.paused && f > frame)
      paint(f);
  }
  function presented(now, meta) {
    if (run && Math.abs(meta.mediaTime - video.currentTime) < Math.max(0.1, video.playbackRate * 0.08)) {
      lastPresented = now;
      advance(Math.round(meta.mediaTime * run.fps));
    }
    video.requestVideoFrameCallback(presented);
  }
  function sample(now) {
    timer = 0;
    if (!run || !enabled || paused || video.paused || video.ended) return;
    if (now - lastPresented > 52) advance(Math.floor(video.currentTime * run.fps));
    timer = requestAnimationFrame(sample);
  }
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(presented);
  video.onplaying = () => {
    if (!timer) timer = requestAnimationFrame(sample);
  };
  return { element, sync, open, permalink };
}
