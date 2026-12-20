import { episodes, home, modelCalls, t } from './content.js?v=steaming-1';
import { stories } from './stories.js?v=steaming-1';
import { routeFor } from './missions.js?v=steaming-1';
import { pad } from './rubric.js?v=steaming-1';
import { drawing } from './skill-art.js';

export const clipPath = (step, dir = 'film') => home + dir + '/' + step.film;
export function tile({ cell }, { cols, lines }) {
  const x = (100 * (cell % cols)) / (cols - 1),
    y = (100 * Math.floor(cell / cols)) / (lines - 1);
  return `background-size:${cols * 100}% ${lines * 100}%;background-position:${x}% ${y}%`;
}

const clamp = (a, v, b) => Math.max(a, Math.min(v, b));
const ns = 'http://www.w3.org/2000/svg';
const isStill = () =>
  document.body.classList.contains('paused') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const point = (x, y) => ({ x: Math.round(x), y: Math.round(y) });
function place(el, pt, w) {
  el.style.setProperty('--x', pt.x + 'px');
  el.style.setProperty('--y', pt.y + 'px');
  if (w) el.style.setProperty('--w', Math.round(w) + 'px');
}
function rect(pt, w, h, pad = 0) {
  return [pt.x - w / 2 - pad, pt.y - h / 2 - pad, pt.x + w / 2 + pad, pt.y + h / 2 + pad];
}
function intersects([l, t, r, b], boxes) {
  return boxes.some(([x, y, u, v]) => l < u && r > x && t < v && b > y);
}

// Branch geometry is computed on resize or a change of chapter, never on
// a video frame. Keep the topology stable so live edges can interpolate.
function line(wires, cls) {
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('class', cls);
  path.setAttribute('pathLength', '1');
  wires.append(path);
  return path;
}
function connect(path, a, b, amount = 0.48, skew = 0) {
  const dy = b.y - a.y;
  path.setAttribute(
    'd',
    `M${a.x} ${a.y}C${a.x + skew} ${Math.round(a.y + dy * amount)} ${b.x - skew} ${Math.round(b.y - dy * amount)} ${b.x} ${b.y}`,
  );
}
function pickTurns(from, to, action, pivot) {
  // Include exact narrated turns even if we sample only three images.
  if (to - from <= 3) return Array.from({ length: to - from }, (_, i) => i + from);
  const turns = new Set([action]);
  if (pivot >= from && pivot < to) {
    if (pivot > from) turns.add(pivot - 1);
    turns.add(pivot);
  }
  for (const i of [from, to - 1, Math.floor((from + to - 1) / 2)]) {
    if (turns.size === 3) break;
    turns.add(i);
  }
  return [...turns].sort((a, b) => a - b);
}

function fade(el, delay) {
  if (el && !el.hidden) el.animate([{ opacity: 0 }, {}], { duration: 300, delay, fill: 'backwards' });
}
function grow(el, delay) {
  if (isStill()) return;
  el.animate([{ opacity: 0, scale: '.54' }, { scale: '1' }], {
    duration: 440,
    delay,
    fill: 'backwards',
    easing: 'cubic-bezier(.2,.7,.26,1)',
  });
}

function sprout(path, delay) {
  if (path.classList.contains('empty')) return;
  path.animate(
    [
      { strokeDasharray: '1 1', strokeDashoffset: 1 },
      { strokeDasharray: '1 1', strokeDashoffset: 0 },
    ],
    { duration: 440, delay, fill: 'backwards', easing: 'cubic-bezier(.26,.58,.36,1)' },
  );
}

// Trace the selection once. Only the video runs between changes of shot.
function runLight(wires, path, delay) {
  const beam = path.cloneNode(false);
  beam.setAttribute('class', 'current-flow');
  wires.append(beam);
  const a = beam.animate(
    [
      { strokeDashoffset: 0.19, opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { strokeDashoffset: -1, opacity: 1 },
    ],
    { duration: 545, delay, fill: 'backwards', easing: 'ease-in-out' },
  );
  a.onfinish = a.oncancel = () => beam.remove();
}

function rememberFrame(screen, node) {
  const video = screen.querySelector('video.ready');
  if (!video || video.readyState < 2 || !node.offsetWidth) return;
  // Freeze just the outgoing shot while the shared player moves to the new branch.
  const frame = document.createElement('canvas');
  frame.setAttribute('aria-hidden', 'true');
  frame.className = 'last-frame';
  frame.width = Math.min(video.videoWidth, 640);
  frame.height = Math.round(frame.width / 1.6);
  const ctx = frame.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(video, 0, 0, frame.width, frame.height);
  frame.style.cssText = node.style.cssText;
  node.after(frame);
  return frame;
}
function settle(frame, marker) {
  if (!frame) return;
  if (!marker || marker.hidden) return frame.remove();
  const delta = (name) =>
    parseFloat(marker.style.getPropertyValue(name)) - parseFloat(frame.style.getPropertyValue(name));
  const scale =
    parseFloat(marker.style.getPropertyValue('--w')) / parseFloat(frame.style.getPropertyValue('--w'));
  const motion = frame.animate(
    [
      { opacity: 1, transform: 'translate3d(-50%,-50%,0)' },
      { opacity: 0.65, offset: 0.61 },
      {
        opacity: 0,
        transform: `translate3d(calc(-50% + ${delta('--x')}px),calc(-50% + ${delta('--y')}px),0) scale(${scale})`,
      },
    ],
    { duration: 660, easing: 'cubic-bezier(.24,.6,.29,1)' },
  );
  motion.onfinish = motion.oncancel = () => frame.remove();
}
function createFork(branch, wires, run, change, go) {
  if (!change) return null;
  const joint = document.createElement('span');
  joint.className = 'joint';
  const replay = document.createElement('button');
  replay.className = 'revisit';
  replay.type = 'button';
  replay.innerHTML =
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M7 7l6 6m0-6-6 6"/></svg>' +
    change.blocked;
  replay.setAttribute('aria-label', change.blocked + t('. Replay the decision', '，重看这次改计划'));
  replay.onclick = () => go(run, change.after);
  joint.append(replay);
  branch.append(joint);
  const plan = (title, verb, activate) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'bough';
    el.innerHTML = drawing(verb) + '<span>' + title + '</span>';
    el.onclick = activate;
    branch.append(el);
    return { el, wire: line(wires, 'fork-stem') };
  };
  const [before, after] =
    run === 'fridge' ? ['pick', 'expose'] : run === 'breakfast' ? ['open', 'place'] : ['look', 'cover'];
  const first = plan(change.search, before, () => go(run, 0));
  const revised = plan(change.recovery, after, () => go(run, change.after, 'revise'));
  return { joint, replay, first, revised, wire: line(wires, 'trunk') };
}

function makeBranch(group, wires, run, data, go) {
  const { steps, change } = stories[run],
    events = data.traces[run];
  const branch = document.createElement('div');
  branch.className = 'shoot';
  branch.dataset.run = run;
  branch.setAttribute('role', 'group');
  branch.setAttribute('aria-label', episodes[run].task + ' · ' + stories[run].title);
  group.append(branch);
  const stem = line(wires, 'stem');
  const fork = createFork(branch, wires, run, change, go);
  const cards = steps.map((step, i) => {
    const node = document.createElement('div');
    node.className = 'moment';
    const label = episodes[run].task + ' · ' + pad(i + 1) + ' · ' + step.label;
    node.innerHTML = `<button class="lens node" type="button" data-step="${i}" data-verb="${events[step.turn].verb}" aria-label="${label}">
     <span class="chapter-image"><img width="224" height="140" alt="" src="${clipPath(step, 'thumbs')}.webp"></span>
     <span class="caption"><small>${pad(i + 1)}</small><span>${step.label}</span></span>
    </button>`;
    const lens = node.firstElementChild;
    lens.onclick = () => go(run, i);
    const wire = line(wires, 'limb');
    function peek(on) {
      for (const p of [stem, wire]) p.classList.toggle('peek', on);
    }
    node.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') peek(true);
    };
    node.onpointerleave = () => peek(false);
    branch.append(node);
    const leaves = pickTurns(
      i === 0 ? 0 : step.turn,
      steps[i + 1]?.turn ?? events.length,
      step.turn,
      i === change?.after ? change.turn : undefined,
    ).map((idx) => {
      const e = events[idx];
      const leaf = document.createElement('a');
      leaf.className = 'snap';
      leaf.href = '#demo-' + run;
      leaf.dataset.start = e.start;
      leaf.dataset.caption = pad(idx + 1) + ' /' + e.verb;
      leaf.style.cssText = tile(e, data);
      leaf.setAttribute(
        'aria-label',
        episodes[run].task + ' · ' + t('Watch turn ', '查看录像回合 ') + (idx + 1) + ' · /' + e.verb,
      );
      branch.append(leaf);
      return { leaf, idx, wire: line(wires, 'twig') };
    });
    return { node, wire, lens, leaves, step, photo: lens.firstElementChild };
  });
  return { stem, cards, branch, run, fork, change, last: 0, at: steps[0].turn, revised: false, brief: false };
}

function layoutBranch(b, slot, H, compact, live) {
  const { start, width: W, order: j } = slot,
    x = (t) => start + W * t;
  const n = b.cards.length;
  const first = b.last === 0;
  const Y = compact ? 0.096 + (j % 2) * 0.038 : live ? 0.114 : [0.206, 0.243, 0.155, 0.269][j];
  const head = point(
    compact ? slot.mobileX : x(live ? (n > 5 ? 0.62 : 0.48) : [0.51, 0.47, 0.55, 0.48][j]),
    H * Y,
  );
  const dots = [];
  const fork = live && !b.brief && b.fork;
  const pivot = point(x(0.49), H * (compact ? 0.233 : 0.252));
  const origin = point(x(compact ? 0.247 : 0.27), H * (compact ? 0.345 : 0.375));
  const newPlan = point(x(compact ? 0.772 : 0.725), H * (compact ? 0.345 : 0.39));
  const mainW = compact ? Math.min(0.513 * W, H * 0.345, 220) : Math.min(W * 0.351, H * 0.431, 315);
  let prev = head;
  for (const [i, c] of b.cards.entries()) {
    const visible = i <= b.last;
    c.node.hidden = !visible;
    c.wire.classList.toggle('empty', !visible);
    if (!visible) {
      c.wire.classList.remove('hot', 'trail-edge', 'retired', 'peek');
      continue;
    }
    const current = live && i === b.last;
    const retired = live && b.revised && i < b.change.after;
    let u,
      v,
      w,
      parent = head;
    if (!live) {
      if (first) {
        u = 0.48 + 0.098 * Math.sin(j * 2.3);
        v = 0.502 + 0.063 * Math.cos(j * 2.75);
        w = Math.min(W * (compact ? 0.68 : 0.54), H * (compact ? 0.091 : 0.205), 112);
      } else if (compact) {
        u = 0.5 + 0.212 * Math.sin(j * 2.9 + i * 2.1 + 0.87);
        v = 0.264 + (0.61 * i) / b.last + 0.014 * Math.sin(j + i * 3.7);
        w = Math.min(0.47 * W, H * (n > 5 ? 0.053 : 0.081), 55);
        parent = prev;
      } else if (n > 5) {
        const col = i < 4 ? 0 : i < 7 ? 1 : 2;
        u = [0.17, 0.51, 0.84][col] + 0.088 * Math.sin(i * 4.03 + 0.5);
        v =
          [0.369, 0.477, 0.39][col] +
          (i - [0, 4, 7][col]) * [0.155, 0.172, 0.258][col] +
          0.021 * Math.sin(i * 3.21);
        w = Math.min(W * 0.258, H * 0.096, 61);
        if (i !== 0 && i !== 4 && i !== 7) parent = prev;
      } else {
        u = (i + 0.5 + 0.105 * Math.sin(i * 1.84 + j)) / (b.last + 1);
        v = Y + 0.193 + (0.224 * i) / b.last + 0.086 * Math.sin(2.34 * i + j + 0.85);
        w = Math.min((W / (b.last + 1)) * 0.79, H * 0.133, 133);
      }
    } else if (!fork) {
      if (current) {
        u = compact ? 0.5 : 0.5 + 0.036 * Math.sin(2.1 * i);
        v = b.brief ? 0.52 : 0.51 + 0.048 * Math.sin(2.62 * i + 0.13);
        w = Math.min(W * (b.brief ? 0.7 : compact ? 0.586 : 0.462), H * (compact ? 0.43 : 0.523), 410);
      } else {
        u = compact ? [0.091, 0.904, 0.096][i] : [0.135, 0.868, 0.15][i];
        v = [0.343, 0.427, 0.787][i];
        w = Math.min(W * (compact ? 0.153 : 0.16), H * 0.169, 111);
      }
    } else {
      const alt = b.revised && i >= b.change.after;
      const order = alt ? i - b.change.after : i;
      parent = alt ? newPlan : origin;
      if (current) {
        u = compact ? 0.487 + (alt ? 0.025 : 0) : alt ? 0.678 : first ? 0.342 : 0.475;
        v = compact ? 0.637 : 0.648;
        w = mainW;
      } else if (compact) {
        u = alt ? [0.907, 0.862, 0.916, 0.856][order] : [0.104, 0.137, 0.066, 0.138][order];
        v = 0.455 + 0.136 * order;
        w = Math.min(W * 0.119, H * 0.099, 67);
      } else {
        u = alt ? [0.934, 0.414, 0.924, 0.432][order] : [0.091, 0.217, 0.078, 0.205][order];
        v = [0.505, 0.62, 0.765, 0.859][order];
        w = Math.min(W * 0.114, H * 0.146, 105);
      }
    }
    const p = point(x(u), v * H);
    dots.push({
      p,
      w: Math.round(w),
      c,
      i,
      current,
      retired,
      selected: live,
      order: j,
      start,
      stop: start + W,
      prev: parent,
    });
    prev = p;
  }
  const evidence =
    live && b.revised
      ? {
          p: point(x(compact ? 0.14 : 0.346), H * (compact ? 0.524 : 0.49)),
          w: Math.round(Math.min(W * (compact ? 0.135 : 0.114), H * (compact ? 0.082 : 0.142), 86)),
        }
      : null;
  return { head, dots, pivot, origin, newPlan, fork, evidence };
}

export function missionTree(host, data, focus, jump) {
  const get = (selector) => host.querySelector(selector);
  const canopy = get('.canopy'),
    wires = get('.tree-wires'),
    group = get('.branches'),
    parts = get('.mission-parts');
  const screen = get('.cinema'),
    alternate = get('.off-path'),
    verdict = get('.verdict');
  const action = document.createElement('a');
  action.className = 'verb call-label';
  let trees = [],
    key = '',
    previousKey = '',
    end = false,
    branchLine;
  const go = (run, i, phase) => (run === key ? focus(i, true, phase) : jump(run, i));
  function select(id) {
    key = id;
    const sequence = routeFor(key).parts;
    if (sequence.join('.') !== trees.map((b) => b.run).join('.')) {
      host.classList.add('setting-up');
      canopy.append(screen);
      group.replaceChildren();
      wires.replaceChildren();
      trees = sequence.map((name) => makeBranch(group, wires, name, data, go));
      branchLine = line(wires, 'alternative-link');
      previousKey = '';
    }
    for (const b of trees) {
      const selected = b.run === key;
      b.branch.classList.toggle('chosen', selected);
      b.stem.classList.toggle('hot', selected);
    }
  }
  function render() {
    const W = canopy.clientWidth,
      H = canopy.clientHeight;
    if (!W || !H || !key) return;
    const compact = W < 808 || W / H < 1.33;
    const n = trees.length,
      j = trees.findIndex((b) => b.run === key);
    const dense = trees[j].cards.length > 5;
    const share = n === 2 ? 0.67 : compact ? 0.615 : dense ? 0.564 : 0.51;
    const other = (1 - share) / (n - 1);
    host.classList.toggle('narrow', compact);
    const blocked = [],
      nodes = [];
    let start = 0,
      selected;
    for (const [i, b] of trees.entries()) {
      const live = key === b.run,
        width = W * (live ? share : other);
      const slot = { start, width, order: i, mobileX: Math.round(((i + 0.5) * W) / n) };
      const { head, dots, pivot, origin, newPlan, fork, evidence } = layoutBranch(b, slot, H, compact, live);
      const cap = parts.children[i];

      // Keep the mission labels readable at the two outer edges.
      const dw = cap.offsetWidth;
      head.x = clamp(dw / 2 + 2, head.x, W - dw / 2 - 2);
      place(cap, head);
      blocked.push(rect(head, dw, cap.offsetHeight, 6));
      connect(b.stem, point(W / 2, -4), head, 0.6);
      if (b.fork) {
        const { joint, replay, first, revised, wire } = b.fork;
        joint.hidden = !fork;
        first.el.hidden = !fork;
        revised.el.hidden = !fork || !b.revised;
        replay.hidden = revised.el.hidden;
        for (const path of [wire, first.wire, revised.wire]) {
          const hidden = !fork || (path === revised.wire && !b.revised);
          path.classList.toggle('empty', hidden);
          if (hidden) path.classList.remove('hot');
        }
        if (fork) {
          const anchor = (el, pt, fringe = 5) => {
            place(el, pt);
            blocked.push(rect(pt, el.offsetWidth, el.offsetHeight, fringe));
          };
          anchor(joint, pivot);
          if (b.revised) blocked.push(rect(pivot, replay.offsetWidth, replay.offsetHeight, 5));
          wire.classList.add('hot');
          connect(wire, head, pivot, 0.58);
          first.el.classList.toggle('past', b.revised);
          for (const [arm, root, chosen] of [
            [first, origin, !b.revised],
            [revised, newPlan, b.revised],
          ]) {
            arm.el.classList.toggle('hot', chosen);
            arm.el.setAttribute('aria-pressed', chosen);
            arm.wire.classList.toggle('hot', chosen);
            connect(arm.wire, pivot, root, 0.61, Math.round((root.x - pivot.x) * 0.047));
            if (!arm.el.hidden) anchor(arm.el, root);
          }
        }
      }
      for (const d of dots) {
        const { p, w, c, current, retired } = d;
        c.wire.classList.toggle('hot', current);
        c.wire.classList.toggle('trail-edge', live && !current && !retired);
        c.wire.classList.toggle('retired', retired);
        c.node.classList.toggle('retired', retired);
        c.node.classList.toggle('walked', live && !current && !retired);
        place(c.node, p, w);
        connect(c.wire, d.prev, p, live ? 0.63 : 0.49, Math.round((p.x - d.prev.x) * 0.057));
        const r = rect(p, w, w * 0.625, 4);
        if (current) {
          r[3] += compact ? 26 : Math.max(30, w * 0.18);
          r[1] -= compact ? 12 : 17;
          const label = c.lens.querySelector('.caption');
          blocked.push(
            rect(
              point(p.x, p.y + w * 0.3125 + label.offsetHeight * 0.82),
              label.offsetWidth,
              label.offsetHeight,
              4,
            ),
          );
          if (!action.hidden)
            blocked.push(rect(point(p.x, p.y - w * 0.3125), action.offsetWidth, action.offsetHeight, 5));
          selected = d;
        } else if (live && !compact) r[3] += 10;
        if (evidence && d.i === b.change.after) {
          const prior = c.leaves.filter((item) => item.idx < b.change.turn);
          // The last recorded inspection remains on the original branch.
          const marker = prior.pop();
          marker.leaf.hidden = false;
          marker.leaf.classList.remove('near');
          marker.wire.classList.remove('near', 'empty');
          place(marker.leaf, evidence.p, evidence.w);
          connect(marker.wire, origin, evidence.p, 0.51);
          blocked.push(rect(evidence.p, evidence.w, evidence.w * 0.625, 5));
          nodes.push({ ...d, ...evidence, current: false, leaves: prior });
          d.leaves = c.leaves.filter((item) => item.idx >= b.change.turn);
        }
        nodes.push(d);
        blocked.push(r);
      }
      start += width;
    }
    const { p: here, w: size } = selected;
    // Fit a single contextual alternative into unused space. Other
    // recordings, graph edges and scoring examples are labelled separately.
    const tip = end ? verdict : alternate;
    tip.hidden = false;
    if (host.classList.contains('briefing')) {
      branchLine.classList.add('empty');
      placeLeaves(nodes, blocked, W, H, compact);
      return;
    }
    const altW = tip.offsetWidth,
      altH = tip.offsetHeight;
    const A = slotCenter(j, W, other, share);
    const locations = [];
    for (const sign of [here.x > A ? -1 : 1, here.x > A ? 1 : -1]) {
      for (const ty of [0.32, 0.29, 0.26, 0.37, 0.19, 0.13, -0.24, 0.08]) {
        for (const dx of [0.55, 0.8, 1.11, 1.6, 2.05, 0.145, 0]) {
          const x = here.x + sign * dx * (altW + size) * 0.6,
            y = here.y + ty * H;
          if (x < altW / 2 + 4 || x > W - altW / 2 - 4 || y < altH / 2 + 26 || y > H - altH / 2 - 5) continue;
          const at = point(x, y),
            r = rect(at, altW, altH, 8);
          if (intersects(r, blocked)) continue;
          const cost =
            Math.abs(ty - 0.302) * H +
            Math.abs(dx - 0.18) * 72 +
            Math.max(0, Math.abs(A - x) - share * W * 0.45);
          locations.push({ at, r, cost });
        }
      }
    }
    // On tall screens a longer episode can leave only a small clearing.
    if (!locations.length && altW > 0) {
      for (let y = altH / 2 + 30; y < H - altH / 2 - 2; y += 7) {
        for (let x = altW / 2 + 2; x <= W - altW / 2 - 2; x += 7) {
          const at = point(x, y),
            r = rect(at, altW, altH, 3);
          if (!intersects(r, blocked))
            locations.push({ at, r, cost: Math.hypot(here.x - x, here.y - y + altH) });
        }
      }
    }
    const best = locations.sort((a, b) => a.cost - b.cost)[0];
    tip.hidden = !best;
    branchLine.classList.toggle('empty', !best);
    branchLine.classList.toggle('score-link', end);
    if (!best && end) {
      place(verdict, point(here.x, here.y - size * 0.3125));
      verdict.hidden = false;
    }
    if (best) {
      place(tip, best.at);
      blocked.push(best.r);
      connect(branchLine, here, best.at, 0.62);
    }
    placeLeaves(nodes, blocked, W, H, compact);
  }
  function show(i, replanned, finished, at) {
    const b = trees.find((tree) => tree.run === key);
    const now = b.cards[i],
      brief = host.classList.contains('briefing');
    const initial = !previousKey,
      fresh = previousKey !== key;
    const entered = fresh || brief !== b.brief;
    const step = entered || b.last !== i;
    const turning = replanned && !b.revised && i === b.change?.after;
    const event = data.traces[key][at];
    const still = isStill();
    const snapshot = turning && !still && !step ? rememberFrame(screen, now.node) : null;
    for (const a of canopy.getAnimations({ subtree: true })) {
      if (!('transitionProperty' in a) || a.playState === 'paused') a.cancel();
    }
    b.last = i;
    b.at = at;
    b.revised = replanned;
    b.brief = brief;
    end = finished;
    const arrivals = [];
    for (const other of trees) {
      const live = other === b;
      if (brief && !live) {
        other.last = 0;
        other.at = other.cards[0].step.turn;
        other.revised = false;
      }
      for (const [idx, c] of other.cards.entries()) {
        const current = live && idx === i;
        c.node.classList.toggle('current', current);
        c.lens.tabIndex = live && idx <= i ? 0 : -1;
        c.lens.setAttribute('aria-pressed', current);
        if (idx === other.change?.after) {
          const label = other.revised ? other.change.decision : c.step.label;
          c.lens.querySelector('.caption span').textContent = label;
          c.lens.setAttribute('aria-label', episodes[other.run].task + ' · ' + pad(idx + 1) + ' · ' + label);
        }
        for (const item of c.leaves) {
          const lit = current && item.idx === at && !finished && !brief;
          const available = idx <= other.last && item.idx <= other.at && !(live && brief);
          if (available && !item.available) arrivals.push(item);
          item.available = available;
          if (!available) {
            item.leaf.hidden = true;
            item.wire.classList.add('empty');
          }
          const witness = live && replanned && item.idx === b.change.turn - 1;
          item.leaf.classList.toggle('witness', witness);
          item.leaf.classList.toggle('retired', live && replanned && item.idx < b.change.turn);
          item.leaf.toggleAttribute('data-active', lit);
          item.wire.classList.toggle('lit', lit);
          item.leaf.tabIndex = current && available ? 0 : -1;
        }
      }
    }
    if (screen.parentNode !== now.photo) now.photo.append(screen);
    if (action.parentNode !== now.node) now.node.append(action);
    const model = modelCalls.has(event.verb);
    action.href = model ? '#demo-' + key : '#graph-' + event.verb;
    action.dataset.start = event.start;
    action.dataset.verb = event.verb;
    const name = model ? event.verb + '()' : '/' + event.verb;
    action.innerHTML = (model ? '' : drawing(event.verb)) + '<b>' + name + '</b>';
    action.setAttribute(
      'aria-label',
      name + ' · ' + (model ? t('Recorded call', '模型调用') : t('Skill sequence', '技能序列')),
    );
    action.classList.toggle('long', name.length > 12);
    action.hidden = end || brief;
    render();
    if (initial) requestAnimationFrame(() => host.classList.remove('setting-up'));
    previousKey = key;
    if (still) return;
    if (initial) {
      for (const [order, tree] of trees.entries()) {
        const delay = order * 96;
        sprout(tree.stem, delay);
        fade(parts.children[order], delay + 194);
        for (const [k, c] of tree.cards.entries()) {
          if (c.node.hidden || c === now) continue;
          const age = delay + 303 + 48 * k;
          sprout(c.wire, age);
          grow(c.lens, age + 179);
        }
      }
    }
    let delay = initial ? 255 : 0;
    if (entered) {
      runLight(wires, b.stem, 0);
      if (b.fork && !brief) {
        sprout(b.fork.wire, delay);
        fade(b.fork.joint, delay + 80);
        sprout(b.fork.first.wire, delay + 105);
        fade(b.fork.first.el, delay + 255);
        delay += 280;
      }
    }
    if (turning) {
      const { replay, revised } = b.fork;
      const witness = now.leaves.find((item) => item.idx === b.change.turn - 1);
      settle(snapshot, witness?.leaf);
      grow(replay, 0);
      for (const item of now.leaves) {
        if (item.idx < b.change.turn && item.available) {
          fade(item.leaf, 300);
          fade(item.wire, 150);
        }
      }
      sprout(revised.wire, 290);
      runLight(wires, revised.wire, 290);
      fade(revised.el, 575);
      delay = 655;
    }
    if (step || turning) {
      sprout(now.wire, delay);
      runLight(wires, now.wire, delay + 65);
      grow(now.lens, delay + 149);
      fade(now.lens.querySelector('.caption'), delay + 265);
      fade(action, delay + 250);
      fade(alternate, delay + 475);
      if (!brief) fade(branchLine, delay + 377);
    }
    for (const [order, { leaf, wire }] of arrivals.entries()) {
      if (leaf.hidden) continue;
      const t = delay + 350 + Math.min(order, 10) * 48;
      sprout(wire, t);
      fade(leaf, t + 176);
    }
    if (finished) {
      fade(verdict, 195);
      if (!branchLine.classList.contains('empty')) runLight(wires, branchLine, 0);
    }
  }
  const observer = new ResizeObserver(render);
  observer.observe(canopy);
  document.fonts.ready.then(render);
  let frozen = [];
  function sync(running) {
    if (running) {
      for (const a of frozen) if (a.playState === 'paused') a.play();
      frozen = [];
    } else if (!frozen.length) {
      frozen = canopy.getAnimations({ subtree: true }).filter((a) => a.playState === 'running');
      for (const a of frozen) a.pause();
    }
  }
  return { select, show, sync };
}

function slotCenter(i, w, other, share) {
  return (i * other + share / 2) * w;
}

function placeLeaves(nodes, blocked, W, H, compact) {
  for (const { p, w, c, i, current, selected, order, start, stop, leaves = c.leaves } of nodes) {
    const angle = Math.sin((order + 1) * 9 + i * 5);
    const others = blocked.filter((r) => !intersects(rect(p, 1, 1), [r]));
    for (const [k, { leaf, wire, available }] of leaves.entries()) {
      if (!available) continue;
      const lw = Math.round(
        clamp(compact ? 9 : 13, w * (selected ? 0.354 : 0.483), compact ? 19 : 39) * (1 - 0.075 * k),
      );
      const direction = (i + order + k) % 2 ? 1 : -1;
      let at;
      const base = w * 0.5 + lw * 0.55 + Math.min((stop - start) * 0.16, W * 0.032, 53);
      for (const sign of [direction, -direction]) {
        for (const r of current ? [1.14, 0.86, 1.36] : [0.64, 1.05, 0.29, 1.29]) {
          for (const dy of current
            ? [0.14, 0.205, 0.072, 0.28, -0.14, -0.075]
            : [0.148, 0.086, 0.192, 0.26, 0.06, 0.326, -0.097, -0.046]) {
            const pt = point(p.x + sign * base * r, p.y + H * (dy + 0.019 * angle + 0.009 * k));
            const box = rect(pt, lw, lw * 0.618, compact ? 3 : 5);
            if (box[0] < start || box[1] < 8 || box[2] > stop || box[3] > H - 2 || intersects(box, blocked))
              continue;
            if (
              [0.4, 0.71].some((t) =>
                intersects(rect(point(p.x + (pt.x - p.x) * t, p.y + (pt.y - p.y) * t), 3, 2), others),
              )
            )
              continue;
            blocked.push(box);
            at = pt;
            break;
          }
          if (at) break;
        }
        if (at) break;
      }
      leaf.hidden = !at;
      wire.classList.toggle('empty', !at);
      if (!at) continue;
      place(leaf, at, lw);
      // The preview can be wider than its frame along the two outer edges.
      leaf.style.setProperty('--inset', Math.round(clamp(78, at.x, W - 78) - at.x) + 'px');
      connect(wire, p, at, 0.62, Math.round((at.x - p.x) * 0.18));
      wire.classList.toggle('near', current);
      leaf.classList.toggle('near', current);
    }
  }
}
