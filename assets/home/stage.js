import { openMission } from './opening.js';
import { bookmark } from './bookmark.js';
import { agentMark, agentName, home, t, episodes } from './content.js';
import { stories } from './stories.js';
import { missions, routeFor, taskStrip } from './missions.js?v=meals-v1';
import { missionTree, clipPath } from './forest.js';
import { mountSkills } from './skill-map.js?v=research-3';
import { fork } from './route.js?v=meals-v1';
import { connectScenes } from './transition.js';
import { createSheets, pad } from './rubric.js?v=astra-4';

const cycle = missions.flatMap((m) => m.parts);
const arrow =
  '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const personae = {
  plan: t('Planning', '正在规划'),
  act: t('Acting', '正在执行'),
  revise: t('Replanning', '重新规划'),
  outcome: t('Evaluating', '核对结果'),
};
const control = (name, label, content) => `<button class="${name}" aria-label="${label}">${content}</button>`;
const paused = () => document.body.classList.contains('paused');
const numberTime = (n) => Math.floor(n / 60) + ':' + pad(Math.floor(n % 60));

function header() {
  const label = document.createElement('span');
  label.className = 'descriptor';
  label.textContent = t('Robot planning benchmark', '机器人规划评测基准');
  label.dataset.short = t('Planning benchmark', '规划评测基准');
  document.querySelector('.brand').append(label);
}
function showcase() {
  const el = document.createElement('div');
  el.className = 'showcase';
  el.innerHTML = `
   <div class="storyboard">
    <div class="tree-root">
     <h1><button type="button" class="missions" aria-haspopup="dialog" aria-expanded="false">
       <span></span><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7l6 6 6-6"/></svg>
     </button></h1>
    </div>
    <div class="reader">
     <div class="reasoning">
      <div class="agent-face" aria-hidden="true">${agentMark}</div>
      <div class="comment" role="group" aria-label="${t('Agent summary. Follow the timestamp for the recorded response.', '智能体决策摘要，点击时间查看原始回复。')}">
       <div class="speaker-line"><b>${agentName}</b><span></span><a class="model-turn original"></a></div>
       <p class="reason"></p>
      </div>
     </div>
     <button class="begin-task" type="button"></button>
     <div class="controls">
       ${control('back-run', t('Previous step', '上一步'), arrow)}
       <span class="step-count"></span>
       ${control('next-run', t('Next step', '下一步'), arrow)}
     </div>
    </div>
    <div class="canopy">
     <svg class="tree-wires" aria-hidden="true"></svg>
     <div class="mission-parts" role="group"></div>
     <div class="branches" role="group" aria-label="${t('Recorded actions in each task', '每项任务的录像动作')}"></div>
     <button type="button" class="off-path"></button>
     <span class="cinema"><img class="poster" width="400" height="250" alt=""><video muted playsinline preload="none" aria-hidden="true"></video></span>
     <button class="verdict" hidden></button>
    </div>
   </div>
   <div class="transport-tail">
    <div class="transport">
     ${control('restart', t('Replay this task', '重播当前任务'), '↻')}
     <details class="scrubber"><summary><span class="position"></span><i></i></summary>
      <div class="run-sheet"><p class="skill-count"></p>
        <div class="jump-steps" role="group" aria-label="${t('Jump to a scene', '跳到演示步骤')}"></div>
        <div class="tape" role="group" aria-label="${t('Watch a replay of any turn', '查看任一回合重演')}"></div></div>
     </details>
     <button class="score-button" aria-haspopup="dialog" aria-expanded="false"></button>
    </div>
    <small class="seed-note"></small>
    <a href="#skill-graph" class="down">${t('Skill graph', '技能关系图')} ↓</a>
   </div>`;
  return el;
}

export async function mountStage(stage, library) {
  header();
  const viewport = showcase();
  let continuous = false,
    replay,
    replayLoad,
    landing,
    landingLoad,
    request = 0;
  const query = (sel) => viewport.querySelector(sel);
  const graph = document.createElement('section');
  graph.className = 'graph-stage';
  graph.id = 'skill-graph';
  graph.setAttribute('aria-label', t('Skill graph', '技能关系图'));
  graph.innerHTML = '<div class="skills-view"></div>';
  stage.after(graph);
  const panel = graph.querySelector('.skills-view');
  const film = query('video'),
    original = query('.original'),
    verdict = query('.verdict'),
    turns = query('.scrubber');
  const size = matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData ? 'small' : 'film';
  film.muted = true;
  let key = cycle[0],
    index = 0,
    visible = false,
    changed = false,
    finished = false,
    dialog = false;
  let clock,
    started,
    elapsed = 0,
    playing = false,
    showFork,
    skills,
    transition,
    grade;
  let data, scorecards, seek, opening;
  function exitOpening() {
    opening?.close();
    opening = null;
  }
  const get = async (path) => {
    const res = await fetch(home + 'traces/' + path + '.json');
    if (!res.ok) throw new Error(path);
    return res.json();
  };
  try {
    [data, scorecards] = await Promise.all([get('runs'), get('scorecards')]);
  } catch {
    graph.hidden = true;
    stage.innerHTML =
      '<a href="#gallery" class="first-request">' + t('See recorded episodes', '查看任务录像') + ' ↓</a>';
    return;
  }
  stage.replaceChildren(viewport);
  const { bindSheets, show } = createSheets(scorecards, viewport, jumpTask, (open, type) => {
    dialog = open;
    const shown = stage.querySelector('.mt-tree:not([hidden]) .missions, .m12:not([hidden]) .missions');
    shown?.setAttribute('aria-expanded', String(open && type === 'runs'));
    sync();
  });
  const tree = missionTree(viewport, data, focus, (id, step = 0) => jumpTask(id, false, step));
  const hideTurns = () => {
    turns.open = false;
  };
  turns.addEventListener('toggle', sync);
  turns.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      hideTurns();
      turns.querySelector('summary').focus({ preventScroll: true });
    }
  });
  turns.addEventListener('click', (ev) => {
    if (ev.target.closest('a')) hideTurns();
  });
  document.addEventListener('pointerdown', (ev) => {
    if (turns.open && !turns.contains(ev.target)) hideTurns();
  });
  const chapters = query('.jump-steps');
  chapters.onclick = (ev) => {
    const button = ev.target.closest('button');
    if (!button) return;
    const keyboard = button.matches(':focus-visible');
    hideTurns();
    focus(Number(button.dataset.index), true);
    if (keyboard) turns.querySelector('summary').focus({ preventScroll: true });
  };
  const stopped = () =>
    !visible ||
    document.hidden ||
    paused() ||
    dialog ||
    turns.open ||
    document.body.classList.contains('replaying');
  const duration = () =>
    opening?.duration ?? (finished ? 5500 : 3500 + (index === stories[key].change?.after ? 1650 : 0));
  const current = () => stories[key].steps[index];
  function suspend() {
    if (!playing) return;
    elapsed += performance.now() - started;
    clearTimeout(clock);
    film.pause();
    playing = false;
  }
  function resume() {
    if (continuous || playing || stopped() || !viewport.dataset.episode) return;
    playing = true;
    started = performance.now();
    if (!finished) {
      const path = clipPath(opening ?? current(), size) + '.mp4?v=meals-v1';
      if (film.getAttribute('src') !== path) film.src = path;
      const start = seek != null;
      if (start) {
        film.currentTime = seek;
        seek = null;
      }
      film.playbackRate = opening ? (opening.mediaLength * 1000) / opening.duration : 3000 / 3500;
      if (start || !film.ended)
        film.play().catch(() => {
          /* The poster is also a complete chapter. */
        });
    }
    schedule();
  }
  function schedule() {
    clearTimeout(clock);
    clock = setTimeout(next, Math.max(80, duration() - elapsed));
  }
  function sync() {
    const canPlay = visible && !dialog && !document.hidden && !document.body.classList.contains('replaying');
    replay?.sync(continuous === 'detail' && canPlay, paused());
    landing?.sync(continuous === 'tree' && canPlay, paused());
    tree.sync(!continuous && !stopped());
    if (continuous || stopped()) suspend();
    else resume();
  }
  function narrate(turn, line, phase) {
    viewport.dataset.phase = phase;
    const events = data.traces[key],
      e = events[turn];
    query('.reason').textContent = line;
    const voice = query('.speaker-line span');
    const change = stories[key].change;
    if (phase === 'revise' && change) {
      if (voice.dataset.switch !== key) {
        voice.dataset.switch = key;
        voice.innerHTML = `<s>${change.from}</s> → <em>${change.to}</em>`;
      }
    } else {
      delete voice.dataset.switch;
      voice.textContent = personae[phase];
    }
    original.href = '#demo-' + key;
    original.dataset.start = e.start;
    original.setAttribute(
      'aria-label',
      episodes[key].task + ' · ' + t('Cycles replay at ', '重演 ') + numberTime(e.start),
    );
    original.textContent = 'Astra · ' + numberTime(e.start) + ' ↗';
    query('.position').textContent = t('Turn ', '回合 ') + pad(turn + 1) + ' / ' + pad(events.length);
    query('.step-count').textContent = pad(index + 1) + ' / ' + pad(stories[key].steps.length);
    for (const [i, item] of [...query('.tape').children].entries()) {
      item.classList.toggle('passed', i < turn);
      item.classList.toggle('now', i === turn);
    }
    for (const [i, button] of [...chapters.children].entries()) {
      button.setAttribute('aria-pressed', String(i === index));
    }
    showFork(index);
    tree.show(index, changed, finished, turn);
    transition?.refresh();
    query('.score-button').classList.toggle('answered', finished);
    for (const el of query('.score-button div').children) {
      el.classList.toggle('earned', finished && el.firstElementChild.textContent === episodes[key].score);
    }
  }
  function branch() {
    const change = stories[key].change;
    changed = true;
    narrate(change.turn, change.line, 'revise');
  }
  function result() {
    suspend();
    elapsed = 0;
    finished = true;
    changed = !!stories[key].change;
    film.classList.remove('ready');
    query('.poster').src = home + 'traces/' + key + '-end.webp?v=meals-v1';
    query('.poster').alt = t('Illustration of the recorded outcome', '录像结果的 Blender 示意');
    const r = episodes[key];
    verdict.innerHTML = '<b>' + r.score + '</b> ' + t('Score', '得分') + ' ↗';
    verdict.onclick = grade;
    narrate(data.traces[key].length - 1, stories[key].outcome, 'outcome');
    query('.next-run').setAttribute('aria-label', t('Next task', '下一项任务'));
    resume();
  }
  film.ontimeupdate = () => {
    const change = stories[key].change;
    if (
      playing &&
      !opening &&
      !finished &&
      !changed &&
      index === change?.after &&
      film.currentTime >= change.at
    )
      branch();
  };
  film.onplaying = () => {
    if (!playing || finished) {
      film.pause();
      return;
    }
    film.classList.add('ready');
    elapsed = (film.currentTime * 1000) / film.playbackRate;
    started = performance.now();
    schedule();
  };
  function focus(i, manual = false, phase = '') {
    suspend();
    if (opening) {
      exitOpening();
      // Clicking through a brief can precede its coalesced history write.
      const target = key;
      if (manual || /^#(mission|episode)-/.test(location.hash)) {
        bookmark('#episode-' + target, () => !opening && key === target);
      }
    }
    elapsed = 0;
    const introduce = i < 0;
    index = Math.max(i, 0);
    finished = false;
    const { change } = stories[key],
      step = current();
    changed = !!change && i > change.after;
    const pivot = change?.after === i && phase === 'revise';
    seek = pivot ? change.at : 0;
    elapsed = (seek * 3500) / 3;
    verdict.hidden = true;
    film.classList.remove('ready');
    query('.next-run').setAttribute('aria-label', t('Next step', '下一步'));
    if (introduce) {
      opening = openMission(viewport, key, () => focus(0, true));
      query('.poster').src = clipPath(opening) + '.webp?v=meals-v1';
      query('.poster').alt = opening.label;
      narrate(step.turn, routeFor(key).line, 'plan');
      resume();
      return;
    }
    query('.poster').src = pivot ? home + 'traces/' + key + '-revise.webp?v=meals-v1' : clipPath(step) + '.webp?v=meals-v1';
    query('.poster').alt = step.label;
    if (pivot) branch();
    else narrate(step.turn, step.line, i > 0 ? 'act' : 'plan');
    if (phase === 'outcome') result();
    else resume();
  }
  function jumpTask(id, overview = false, step = 0) {
    if (continuous) switchStage(false);
    const bounds = stage.getBoundingClientRect();
    if (bounds.top > 68 || bounds.bottom < 0) jumpTo(stage, true);
    select(id, overview ? -1 : step);
    const hash = overview ? '#mission-' + routeFor(id).id : '#episode-' + id;
    bookmark(hash, () => key === id && !!opening === overview);
  }
  function select(nextKey, start = 0) {
    suspend();
    exitOpening();
    key = nextKey;
    const story = stories[key],
      r = episodes[key],
      events = data.traces[key];
    viewport.dataset.episode = key;
    taskStrip(viewport, key, jumpTask);
    query('.skill-count').textContent =
      `${r.task} · ${r.calls}${t(' skill calls', ' 次技能调用')} · Seed ${r.seed}`;
    query('.seed-note').textContent = t(
      'Blender reenactments · Tasks scored separately',
      'Blender 重演 · 各项任务独立计分',
    );
    grade = bindSheets(key);
    showFork = fork(
      query('.off-path'),
      key,
      events,
      (id, link, from) => (id ? jumpTask(id) : visit(link, from)),
      grade,
    );
    tree.select(key);
    if (skills) changeSkill(story.graph);
    chapters.innerHTML = story.steps
      .map(
        ({ label }, i) =>
          `<button type="button" data-index="${i}"><small>${pad(i + 1)}</small>${label}</button>`,
      )
      .join('');
    query('.tape').innerHTML = events
      .map(
        ({ start, verb }, i) =>
          `<a href="#demo-${key}" data-start="${start}" aria-label="${r.task} · ${i + 1} /${verb}" data-caption="${pad(i + 1)} /${verb}"></a>`,
      )
      .join('');
    focus(start);
  }
  function move(direction) {
    if (opening) return focus(0, true);
    if (finished) {
      if (direction < 0) focus(index, true);
      else {
        const { parts, index: i } = routeFor(key);
        const nextKey = parts[i + 1] ?? cycle[(cycle.indexOf(key) + 1) % cycle.length];
        const newMission = i === parts.length - 1;
        if (location.hash.startsWith('#episode-') || pivotLink(location.hash)) jumpTask(nextKey, newMission);
        else select(nextKey, newMission ? -1 : 0);
      }
      return;
    }
    const pivot = stories[key].change?.after;
    if (index === pivot && (changed ? direction < 0 : direction > 0)) {
      return focus(index, true, changed ? '' : 'revise');
    }
    if (index + direction < 0) {
      const { parts, index: i } = routeFor(key);
      if (i > 0) jumpTask(parts[i - 1]);
      else focus(0, true);
    } else if (index + direction >= stories[key].steps.length) result();
    else focus(index + direction, true, direction < 0 && index - 1 === pivot ? 'revise' : '');
  }
  function next() {
    if (continuous || stopped()) return suspend();
    const readingLink =
      matchMedia('(hover: hover)').matches &&
      query(
        '.original:hover, .off-path:hover, .branches a:hover, .revisit:hover, .score-button:hover, .verdict:hover',
      );
    if (readingLink || query('a:focus-visible, button:focus-visible')) {
      clock = setTimeout(next, 280);
      return;
    }
    if (!finished && !changed && index === stories[key].change?.after) {
      branch();
      clock = setTimeout(next, 1850);
      return;
    }
    move(1);
  }
  query('.back-run').onclick = () => move(-1);
  query('.next-run').onclick = () => move(1);
  query('.restart').onclick = () => focus(0, true);
  function changeSkill(verb, branch) {
    skills?.(verb, undefined, branch);
    transition?.refresh();
  }
  function jumpTo(section, instant = false) {
    section.scrollIntoView({ behavior: paused() || instant ? 'instant' : 'auto', block: 'start' });
  }
  function visit(verb, from) {
    changeSkill(from ?? verb, from ? verb : undefined);
    bookmark(
      '#graph-' + (from ?? verb),
      () => graph.querySelector('.skills-view')?.dataset.verb === (from ?? verb),
    );
    jumpTo(graph);
    graph.querySelector('h2 a')?.focus({ preventScroll: true });
  }
  function pivotLink(hash) {
    const run = hash.slice(8);
    if (hash.startsWith('#replan-') && Object.hasOwn(stories, run) && stories[run].change) return run;
  }
  const entryLink = document.querySelector('.m12-entry');
  entryLink.addEventListener('click', () => {
    if (continuous === 'tree' && landing)
      entryLink.hash = landing.permalink().replace('#tree-m12', '#mission-m12');
    else if (continuous === 'detail' && replay)
      entryLink.hash = replay.permalink().replace('#mission-m12', '#tree-m12');
  });
  function switchStage(active) {
    continuous = active;
    viewport.hidden = !!active;
    stage.classList.toggle('is-m12', active === 'detail');
    stage.classList.toggle('is-tree', active === 'tree');
    if (replay) replay.element.hidden = active !== 'detail';
    if (landing) landing.element.hidden = active !== 'tree';
    entryLink.hash = active === 'tree' ? '#mission-m12' : '#tree-m12';
    const label = active === 'tree' ? t('Compare runs', '对照实录') : t('Mission tree', '连续任务树');
    entryLink.querySelector('span + span').textContent = label;
    entryLink.querySelector('b').textContent = active === 'tree' ? t('Runs', '对照') : t('Tree', '任务树');
    entryLink.setAttribute('aria-label', label);
    transition?.refresh();
    sync();
  }
  async function openContinuous(hash, kind, initial) {
    const token = ++request;
    hideTurns();
    switchStage(kind);
    if (!initial || /^#(?:tree|mission)-m12(?:\/|$)/.test(hash)) jumpTo(stage, true);
    const choose = () => query('.missions').click();
    try {
      const isTree = kind === 'tree';
      if (isTree) landingLoad ??= import('./m12/tree.js').then(({ createTree }) => createTree(choose, show));
      else replayLoad ??= import('./m12/view.js').then(({ createPlayer }) => createPlayer(choose, show));
      const player = await (isTree ? landingLoad : replayLoad);
      if (continuous !== kind || token !== request) return;
      if (isTree) landing = player;
      else replay = player;
      if (!player.element.isConnected) stage.append(player.element);
      player.element.hidden = false;
      await player.open(hash);
      if (continuous !== kind || token !== request) return;
      transition?.refresh();
      sync();
    } catch (err) {
      if (continuous !== kind || token !== request) return;
      if (kind === 'tree' && !landing) landingLoad = null;
      if (kind === 'detail' && !replay) replayLoad = null;
      switchStage(false);
      if (!viewport.dataset.episode) select(key);
      console.error(err);
      const notice = document.createElement('button');
      notice.className = 'm12-fail';
      notice.textContent = t('Mission could not load. Retry', '连续任务加载失败，点击重试');
      notice.onclick = () => {
        notice.remove();
        openContinuous(hash, kind, false);
      };
      viewport.append(notice);
    }
  }
  function openLink(initial = false) {
    const hash = location.hash;
    if (hash === '#scores') {
      // Keep the underlying player in place when a shared score sheet closes.
      history.replaceState(history.state, '', '#gallery');
      document.querySelector('.results-entry').click();
      if (initial) jumpTo(document.querySelector('#gallery'), true);
      return;
    }
    const kind =
      hash === '#overview' || /^#tree-m12(?:\/|$)/.test(hash)
        ? 'tree'
        : /^#mission-m12(?:\/|$)/.test(hash)
          ? 'detail'
          : null;
    if (kind) {
      if (hash === '#overview' && continuous === 'tree' && landingLoad) return;
      if (!initial || !continuous) openContinuous(hash, kind, initial);
      return;
    }
    const id = hash.slice(9);
    const mission = missions.find((m) => hash === '#mission-' + m.id);
    const pivot = pivotLink(hash);
    const leaving = continuous && (pivot || mission || hash.startsWith('#episode-'));
    if (leaving) switchStage(false);
    if (pivot) {
      if (!initial) {
        select(pivot, Math.max(0, stories[pivot].change.after - 1));
        jumpTo(stage);
      }
    } else if (mission) {
      if (!opening || key !== mission.parts[0]) select(mission.parts[0], -1);
      if (!initial) jumpTo(stage);
    } else if (hash.startsWith('#episode-') && Object.hasOwn(stories, id)) {
      if (leaving || id !== key || opening) select(id);
      if (!initial) jumpTo(stage);
    } else if (hash.startsWith('#graph-')) {
      changeSkill(hash.slice(7));
      jumpTo(graph, initial);
    }
  }
  // Follow the skill even when it already matches the URL after scrolling back up.
  viewport.addEventListener('click', (ev) => {
    const link = ev.target.closest('a[href^="#graph-"]');
    if (!link || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    visit(link.hash.slice(7));
  });
  const entry = location.hash.startsWith('#episode-') ? location.hash.slice(9) : '';
  const startMission = missions.find((m) => location.hash === '#mission-' + m.id);
  const replan = pivotLink(location.hash);
  const episodic = replan || startMission || Object.hasOwn(stories, entry);
  if (episodic) {
    switchStage(false);
    if (replan) select(replan, Math.max(0, stories[replan].change.after - 1));
    else if (startMission) select(startMission.parts[0], -1);
    else select(entry);
  } else {
    // Avoid mounting the independent Isaac recordings behind the continuous run.
    bindSheets(key);
    if (
      location.hash === '#overview' ||
      /^#(?:tree|mission)-m12(?:\/|$)/.test(location.hash)
    )
      openLink(true);
    else switchStage('tree');
  }
  addEventListener('hashchange', (e) => {
    if (!new URL(e.oldURL).hash.startsWith('#demo-')) openLink();
  });
  const language = document.querySelector('.language');
  language.addEventListener('click', () => {
    const boundary = innerHeight * 0.5,
      box = graph.getBoundingClientRect();
    const currentPlayer = continuous === 'tree' ? landing : replay;
    const bounds = stage.getBoundingClientRect();
    const onStage = bounds.top <= boundary && bounds.bottom >= boundary;
    if (onStage && continuous) language.hash = currentPlayer?.permalink() || '#overview';
    else if (onStage) language.hash = opening ? '#mission-' + routeFor(key).id : '#episode-' + key;
    else if (box.top <= boundary && box.bottom > boundary)
      language.hash = graph.querySelector('h2 a')?.hash || '#skill-graph';
  });
  const sectionsReady = mountSkills(panel, data, library)
    .then((show) => {
      skills = show;
      show(stories[key].graph);
      transition = connectScenes(stage, graph);
      openLink(true);
      if (episodic && (pivotLink(location.hash) || /^#(?:episode-|mission-(?!m12))/.test(location.hash)))
        jumpTo(stage, true);
      const target = document.getElementById(location.hash.slice(1));
      if (location.hash.startsWith('#run-')) document.querySelector('#gallery').scrollIntoView({ behavior: 'instant' });
      if (target?.matches('#skill-graph, #skills, main section'))
        target.scrollIntoView({ behavior: 'instant' });
    })
    .catch((err) => {
      console.error(err);
      panel.textContent = t('The skill graph is unavailable.', '未能加载技能关系图。');
    });
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  const stageObserver = new IntersectionObserver(
    ([e]) => {
      const threshold = e.boundingClientRect.height > innerHeight * 1.38 ? 0.32 : 0.65;
      visible = e.isIntersecting && e.intersectionRatio >= threshold;
      if (visible && continuous === 'tree' && !landingLoad) openContinuous('', 'tree', true);
      document.body.classList.toggle('past-showcase', !visible);
      sync();
    },
    { threshold: [0, 0.32, 0.65] },
  );
  // Defer the M12 video until it is visible or requested by a direct link.
  if (continuous === 'tree' && !landingLoad) sectionsReady.then(() => stageObserver.observe(stage));
  else stageObserver.observe(stage);
}
