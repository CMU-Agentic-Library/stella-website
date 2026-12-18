import { t } from '../content.js';
import { drawing } from '../skill-art.js';
import { decisions, tasks } from './copy.js';
import { actionName, clock, goals, iconFor, media, pad, siteName } from './sequence.js';
import { createWorkflow } from './workflow.js';

const ns = 'http://www.w3.org/2000/svg';
const p = (x, y) => ({ x: Math.round(x), y: Math.round(y) });
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const curve = (a, b, slant = 0) => {
  const dy = (b.y - a.y) * 0.58;
  return (
    'M' +
    a.x +
    ' ' +
    a.y +
    'C' +
    (a.x + slant) +
    ' ' +
    Math.round(a.y + dy) +
    ' ' +
    (b.x - slant) +
    ' ' +
    Math.round(b.y - dy) +
    ' ' +
    b.x +
    ' ' +
    b.y
  );
};

export function imageCell(el, run, shot, eye = false) {
  const cell = run.id + '-' + (eye ? 'eye' : 'shot') + shot;
  if (el.dataset.cell === cell) return;
  el.dataset.cell = cell;
  const cols = eye ? 8 : 16,
    rows = Math.ceil((eye ? run.eyes : run.shots) / cols);
  const src = media(run.id, eye ? '-eyes.webp' : '-frames.webp');
  el.style.backgroundImage = 'url("' + src + '")';
  el.style.backgroundSize = cols * 100 + '% ' + rows * 100 + '%';
  el.style.backgroundPosition =
    ((shot % cols) * 100) / (cols - 1) + '% ' + (Math.floor(shot / cols) * 100) / (rows - 1) + '%';
}

export function growTree(root, seek) {
  const wires = root.querySelector('svg');
  const film = root.querySelector('.mt-film');
  const workflow = createWorkflow(root, seek, () => layout(current));
  const nodes = new Map(),
    edges = new Map();
  let current,
    run,
    bounds,
    paused = true;
  const set = new Set();
  function emerge(el, delay, path = false) {
    if (paused || still()) return;
    const frames = path
      ? [
          { strokeDasharray: '1 1', strokeDashoffset: '1' },
          { strokeDasharray: '1 1', strokeDashoffset: '0' },
        ]
      : [{ opacity: 0, scale: '.65' }, {}];
    el.animate(frames, {
      duration: path ? 490 : 360,
      delay,
      easing: 'cubic-bezier(.2,.64,.27,1)',
      fill: 'backwards',
    });
  }
  function edge(key, parent, at, kind, delay, slant = 0, route) {
    set.add(key);
    let path = edges.get(key);
    const fresh = !path;
    if (fresh) {
      path = document.createElementNS(ns, 'path');
      path.setAttribute('pathLength', '1');
      path.dataset.key = key;
      edges.set(key, path);
      wires.append(path);
    }
    path.setAttribute('class', kind);
    path.setAttribute('d', route ?? curve(parent, at, slant));
    if (fresh && delay !== null) {
      emerge(path, delay, true);
      if (kind === 'active' && !paused && !still()) {
        const highlight = path.cloneNode(false);
        highlight.removeAttribute('data-key');
        highlight.setAttribute('class', 'mt-flash');
        wires.append(highlight);
        const glow = highlight.animate(
          [
            { strokeDashoffset: '.16', opacity: 0 },
            { opacity: 1, offset: 0.24 },
            { strokeDashoffset: '-1', opacity: 0 },
          ],
          { duration: 590, delay: delay + 70, fill: 'backwards', easing: 'ease-in-out' },
        );
        glow.oncancel = glow.onfinish = () => highlight.remove();
      }
    }
  }
  function put(key, pos, kind, html, delay, click, label, width) {
    set.add(key);
    let el = nodes.get(key);
    const fresh = !el;
    if (fresh) {
      el = document.createElement(click ? 'button' : 'div');
      if (click) el.type = 'button';
      el.dataset.key = key;
      root.append(el);
      nodes.set(key, el);
    }
    el.className = 'mt-node ' + kind;
    if (el._content !== html) {
      el.innerHTML = html;
      el._content = html;
    }
    if (click) el.onclick = click;
    if (label) el.setAttribute('aria-label', label);
    place(el, pos, width);
    if (fresh && delay !== null) emerge(el, delay);
    return el;
  }
  function place(el, at, width) {
    el.style.setProperty('--x', at.x + 'px');
    el.style.setProperty('--y', at.y + 'px');
    el.style.width = width ? Math.round(width) + 'px' : '';
  }
  function tile(key, at, width, shot, role, html, frame, label, delay, eye = false) {
    const el = put(
      key,
      at,
      role,
      '<span class="mt-image"></span>' + html,
      delay,
      () => seek(frame),
      label + ' · ' + clock(frame / run.fps),
      width,
    );
    imageCell(el.firstElementChild, run, shot, eye);
    el.dataset.frame = frame;
    return el;
  }
  function prune() {
    for (const store of [nodes, edges])
      for (const [key, el] of store)
        if (!set.has(key)) {
          el.remove();
          store.delete(key);
        }
  }
  function layout(state, animate = false, change = false) {
    if (!bounds || bounds.w < 1 || bounds.h < 1) return;
    const { w: W, h: H } = bounds;
    const { ready, task, changed, decided, event, eventIndex, complete, order, survey } = state;
    set.clear();
    const compact = W < 790 || W / H < 1.52;
    const inline = !compact && W >= 925 && H >= 298;
    const showing = workflow.render(run, state, inline);
    root.classList.toggle('small-tree', compact);
    const rootPoint = p(W * 0.5, -3);
    const when = (ms) => (animate ? ms : null);
    // The controller surveys the home before choosing the first task.
    if (survey) {
      const start = p(W * 0.5, H * 0.103);
      const mid = p(W * 0.5, H * 0.545);
      const label = t('One home · 12 tasks', '同一住宅 · 12 项任务');
      edge('survey', rootPoint, start, 'active', when(0));
      put(
        'survey',
        start,
        'mt-now',
        '<small>M12</small><strong>' + label + '</strong>',
        when(95),
        () => seek(0),
        label,
      );
      edge('opening', start, mid, 'active', when(155));
      place(film, mid, Math.min(W * 0.87, H * 1.08, 660));
      prune();
      return;
    }
    const done = run.tasks.slice(0, event.done);
    const index = done.length;
    // Only the tasks marked ready by this run's scheduler share the crown.
    const left = compact
      ? 0
      : index === 0
        ? 0.045
        : index < 4
          ? 0.18
          : index < 7
            ? 0.263
            : showing
              ? 0.293
              : 0.35;
    const right = inline
      ? bounds.panel / W + 0.02
      : compact
        ? 0
        : !ready.length
          ? 0.045
          : ready.length <= 2
            ? 0.19
            : ready.length <= 3
              ? 0.24
              : 0.3;
    const center = ((1 + left - right) * W) / 2;
    const space = Math.min(W * (1 - left - right), H * (compact ? 3 : 1.82), compact ? 689 : 994);
    const point = (x, y) => p(center + x * space, H * y);
    const head = point(0, compact ? 0.098 : 0.092);
    const prefix = 'task-' + task.id;
    const delay = change ? 290 : 0;
    const fps = run.fps;
    const previous = done.length;
    const title = 'T' + pad(task.id);
    const pivot = point(0, compact ? 0.191 : 0.213);
    const first = point(changed ? -0.274 : compact ? 0.115 : 0.066, compact ? 0.286 : 0.336);
    const active = changed ? point(compact ? 0.202 : 0.175, compact ? 0.286 : 0.336) : first;
    const main = showing
      ? point(0.125, 0.52)
      : point(changed ? 0.17 : compact ? 0.17 : 0.127, compact ? 0.503 : 0.622);
    const mainW = Math.min(
      space * (showing ? 0.658 : compact ? 0.598 : 0.557),
      showing ? H * 1.07 : compact ? Math.min(H * 0.56, H * 0.792 - 111) : H * 0.688,
      showing ? 660 : 515,
    );
    const obs = showing
      ? point(-0.362, 0.47)
      : point(compact ? -0.299 : changed ? -0.278 : -0.309, compact ? 0.501 : 0.556);
    const eyeW = Math.min(space * 0.245, H * (showing ? 0.365 : compact ? 0.238 : 0.254), 189);
    const source = run.events.find((s) => s.frame === task.choice);
    const eye = decided ? source : event;
    const seenHere = eye.eye && (decided || run.events.find((e) => e.eye === eye.eye).frame >= task.start);
    const pre = run.events.slice(
      Math.max(
        0,
        run.events.findIndex((e) => e.frame >= task.start),
      ),
      eventIndex + 1,
    );
    const observed = pre.filter((e) => e.frame < task.choice);
    const history = (decided ? observed : pre.slice(0, -1)).slice(-6);
    const next = decided ? pre.filter((e) => e.frame >= task.choice).slice(-4) : [];
    const planKey = prefix + '-first';
    const planTime = clock(task.start / fps);
    const currentTitle = state.title;
    // Keep the side branches outside the active video on a phone.
    const rail = (at, side) => {
      if (!compact) return;
      const x = side === 'left' ? 3 : W - 3;
      return (
        'M' +
        rootPoint.x +
        ' -3 C' +
        rootPoint.x +
        ' ' +
        H * 0.078 +
        ' ' +
        x +
        ' 0 ' +
        x +
        ' ' +
        H * 0.18 +
        ' V' +
        H * 0.745 +
        ' Q' +
        x +
        ' ' +
        at.y +
        ' ' +
        at.x +
        ' ' +
        at.y
      );
    };
    const remaining = order ? [order.advance, order.defer] : ready;
    const places = previous + remaining.length;
    const leftSpan = previous ? Math.min(0.94, Math.max(0.18, previous / Math.max(places, 7))) : 0;
    const mini = (i) => p((W * (i + 0.5)) / places, H * (0.926 + 0.012 * Math.sin(i * 2)));

    // Previous tasks stay connected to the same root. Their small leaves are
    // actual action frames and camera evidence from those completed tasks.
    if (previous) {
      const pos = compact ? p((W * leftSpan) / 2, H * 0.827) : p(W * left * 0.47, H * 0.17);
      edge('done', rootPoint, pos, 'history', when(0), 0, rail(pos, 'left'));
      put('done', pos, 'mt-group', t('Done', '已完成') + ' <b>' + previous + '</b>', when(120));
      const cols = previous < 4 ? 1 : previous < 7 ? 2 : 3;
      const rows = Math.ceil(previous / cols);
      done.forEach((step, i) => {
        const key = 'done-' + step.id;
        const col = i % cols,
          row = Math.floor(i / cols);
        const stepWidth = (W * left) / cols;
        const w = compact
          ? Math.min((W * 0.83) / Math.max(8, places), 48)
          : Math.min(124, stepWidth * 0.67, H * (rows < 4 ? 0.172 : 0.142));
        const x = stepWidth * (col + 0.49 + 0.073 * Math.sin(i * 2.71 + row + 1));
        const y =
          H *
          (0.36 + Math.min(0.253, 0.536 / Math.max(1, rows - 1)) * row + 0.033 * Math.sin(3.67 * i + 0.26));
        const at = compact ? mini(i) : p(x, y);
        const stem = x - (w * 0.6 + 8);
        const route =
          compact || row === 0
            ? undefined
            : 'M' +
              pos.x +
              ' ' +
              pos.y +
              ' C' +
              pos.x +
              ' ' +
              H * 0.272 +
              ' ' +
              stem +
              ' ' +
              H * 0.225 +
              ' ' +
              stem +
              ' ' +
              H * 0.38 +
              ' S' +
              (stem - 18) +
              ' ' +
              (at.y - H * 0.083) +
              ' ' +
              x +
              ' ' +
              y;
        edge(key, pos, at, 'history', when(40 + i * 18), 0, route);
        const caption = compact ? '' : '<span class="mt-thumb-label">' + tasks[step.id][0] + '</span>';
        const completed = tile(
          key,
          at,
          w,
          step.shot,
          'mt-done',
          caption + '<i>✓</i>',
          step.choice,
          'T' + pad(step.id) + ' ' + tasks[step.id][0],
          when(185 + i * 18),
        );
        const replan = showing && step.alt;
        if (replan) {
          completed.classList.add('wf-replanned');
          completed.title = goals[step.id][1] + ' → ' + decisions[step.why][0];
          completed.setAttribute(
            'aria-label',
            completed.getAttribute('aria-label') + ' · ' + completed.title,
          );
        } else {
          completed.removeAttribute('title');
        }
        if (!compact && !showing && rows <= 3 && row < 2) {
          const leaves = run.events.filter((e) => e.frame >= step.choice && e.frame < step.end);
          for (const [j, child] of [leaves[0], leaves.at(-1)].entries()) {
            const tip = p(at.x + (j ? 1 : -1) * w * 0.56, at.y + w * 0.58 + H * 0.036);
            const id = key + '-' + j;
            edge(id, at, tip, 'fine', when(180));
            tile(
              id,
              tip,
              Math.min(25, w * 0.25),
              child.shot,
              'mt-small mt-drop',
              '',
              child.frame,
              actionName(child),
              when(310),
            );
          }
        }
      });
    }
    if (inline) {
      edge('workflow', rootPoint, p(W * (1 - right / 2), H * 0.13), 'history', when(0));
    }
    if (ready.length && !showing) {
      const pos = compact
        ? p(Math.min(W - 36, (W * (1 + leftSpan)) / 2), H * 0.827)
        : p(W * (1 - right * 0.5), H * (inline ? 0.245 : 0.19));
      const updated = order
        ? t('Order changed', '顺序调整')
        : t('Also ready', '可执行') + ' <b>' + ready.length + '</b>';
      if (!inline) edge('ready', rootPoint, pos, order ? 'history' : 'quiet', when(0), 0, rail(pos, 'right'));
      put('ready', pos, 'mt-group ' + (order ? 'reordered' : 'idle'), updated, when(130));
      const choices = order
        ? compact
          ? remaining
          : [...remaining, ...ready.filter((id) => id !== order.advance)]
        : ready;
      const cols = choices.length > 2 ? 2 : 1;
      choices.forEach((id, i) => {
        const step = run.tasks.find((item) => item.id === id);
        const col = i % cols,
          row = Math.floor(i / cols);
        const x = W * (1 - right + (right / cols) * (col + 0.5 + 0.094 * Math.sin(i * 1.9 + 0.1)));
        const y = H * (0.386 + row * 0.234 + col * 0.064 + 0.017 * Math.sin(i + 1));
        const at = compact ? mini(previous + i) : p(x, y);
        const isNext = order?.advance === id,
          later = order?.defer === id;
        const key = (isNext ? 'next-' : later ? 'later-' : 'ready-') + id;
        edge(key, pos, at, isNext ? 'active' : later ? 'retired' : 'quiet', when(i * 45));
        const status = isNext ? t('Next', '提前') : later ? t('Later', '推迟') : '';
        const html =
          (status ? '<b>' + status + '</b>' : drawing(goals[id][2])) +
          '<span><small>T' +
          pad(id) +
          '</small>' +
          tasks[id][0] +
          '</span>';
        put(
          key,
          at,
          'mt-option' + (isNext ? ' promoted' : later ? ' deferred' : ''),
          html,
          when(230 + i * 45),
          () => seek(step.start),
          t('Jump to ', '跳到') + goals[id][0],
          compact ? Math.min((W * 0.89) / places, order ? 108 : 72) : null,
        );
      });
    }
    edge(prefix, rootPoint, head, 'active', when(0));
    put(
      prefix,
      head,
      'mt-now',
      '<small>' + title + '</small><strong>' + currentTitle + '</strong>',
      when(85),
      () => seek(task.start),
      t('Replay this task', '从头看本项') + ' · ' + planTime,
    );
    if (showing) {
      edge(prefix + '-video', head, main, 'active', when(95));
    } else {
      edge(prefix + '-trunk', head, pivot, 'active', when(85));
      put(prefix + '-knot', pivot, 'mt-knot', '', when(195));
      edge(planKey, pivot, first, changed ? 'retired' : 'active', when(160));
      const preferred = state.first;
      put(
        planKey,
        first,
        'mt-plan ' + (changed ? 'retired' : 'active'),
        drawing(state.icon) + '<span>' + preferred + '</span>',
        when(260),
        () => seek(task.start),
        t('Initial plan', '首选方案') + ' · ' + preferred,
      );
      if (changed) {
        put(
          prefix + '-obstacle',
          pivot,
          'mt-obstacle',
          '<span>×</span>' + state.obstacle,
          when(0),
          () => seek(Math.max(task.start, task.choice - 4 * run.fps)),
          t('Replay decision', '重看决策') + ' · ' + state.obstacle,
        );
        edge(prefix + '-alt', pivot, active, 'active', when(delay));
        put(
          prefix + '-alt',
          active,
          'mt-plan active',
          drawing(state.icon) + '<span>' + state.plan + '</span>',
          when(delay + 200),
          () => seek(task.choice),
          state.plan + ' · ' + clock(task.choice / run.fps),
        );
      }
      const branch = prefix + (changed ? '-chosen' : '-original');
      edge(branch, active, main, 'active', when(delay + 260));
    }
    place(film, main, mainW);
    if (seenHere) {
      const leaf = run.events.find((e) => e.eye === eye.eye);
      const camera = prefix + '-eye';
      edge(
        camera,
        changed && !showing ? first : head,
        obs,
        showing ? 'history' : changed ? 'retired' : 'quiet',
        when(130),
        changed ? -6 : 18,
      );
      const caption =
        '<span class="mt-sight"><svg aria-hidden="true" viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 4h3l2-2h6l2 2h3v10H2z"/><circle cx="10" cy="9" r="3"/></svg>' +
        siteName(eye.site) +
        '</span>';
      const node = tile(
        camera,
        obs,
        eyeW,
        eye.eye - 1,
        'mt-evidence' + (changed && !showing ? ' retired' : ''),
        caption,
        leaf.frame,
        t('Head camera', '头部相机') + ' · ' + siteName(eye.site),
        when(255),
        true,
      );
      node.dataset.eye = eye.eye;
    }
    // Real observations arrive one by one. Retain the trace on the abandoned
    // side at a fork and start a separate live trail for the selected plan.
    const side = -1;
    const spread = Math.min(space * (showing ? 0.08 : 0.087), H * 0.153);
    const width = Math.min(space * 0.072, H * 0.096, 60);
    for (const [i, item] of history.entries()) {
      const j = i % 3,
        row = Math.floor(i / 3);
      const at = p(
        obs.x + side * ((j - 1 + 0.08 * Math.sin(i)) * spread),
        H * ((compact ? 0.674 : 0.765) + row * (compact ? 0.073 : 0.126) + 0.01 * Math.sin(i * 3.78)),
      );
      const key = prefix + '-log-' + item.frame;
      edge(key, seenHere ? obs : head, at, changed ? 'retired fine' : 'fine', when(0));
      tile(
        key,
        at,
        width,
        item.shot,
        'mt-small' + (changed ? ' faint' : ''),
        '',
        item.frame,
        actionName(item),
        when(145),
      );
    }
    for (const [i, item] of next.entries()) {
      const key = prefix + '-selected-' + item.frame;
      const at = p(
        main.x + (i - (next.length - 1) / 2) * Math.min(space * 0.11, 72),
        H * ((compact ? 0.742 : 0.941) + 0.009 * Math.sin(i * 2.83)),
      );
      edge(
        key,
        p(main.x + (i < next.length * 0.5 ? -1 : 1) * mainW * 0.33, main.y + mainW * 0.264),
        at,
        'history',
        when(delay),
      );
      tile(
        key,
        at,
        width * 0.87,
        item.shot,
        'mt-small traced',
        '',
        item.frame,
        actionName(item),
        when(delay + 180),
      );
    }
    prune();
  }
  const observer = new ResizeObserver(([e]) => {
    const { width, height } = e.contentRect;
    const panel = Math.max(252, width * 0.22);
    bounds = { w: width, h: height, panel };
    root.style.setProperty('--workflow-width', panel + 'px');
    if (current && root.offsetWidth) layout(current);
  });
  observer.observe(root);
  function render(nextRun, state, snap) {
    const same = run === nextRun;
    const fork = same && current?.task === state.task && state.changed && !current.changed;
    if (snap || !same) {
      for (const a of root.getAnimations({ subtree: true })) a.cancel();
      root.classList.add('jump');
      requestAnimationFrame(() => root.classList.remove('jump'));
    }
    if (!same) {
      for (const list of [nodes, edges]) {
        for (const node of list.values()) node.remove();
        list.clear();
      }
    }
    run = nextRun;
    current = state;
    layout(state, !snap, fork);
  }
  function sync(on) {
    if (on === !paused) return;
    paused = !on;
    for (const a of root.getAnimations({ subtree: true })) {
      if (paused && a.playState === 'running') a.pause();
      else if (!paused && a.playState === 'paused') a.play();
    }
  }
  return { render, sync };
}
