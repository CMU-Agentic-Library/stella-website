import { bookmark } from './bookmark.js';
import { home, t, episodes } from './content.js';
import { tile } from './forest.js';
import { drawing } from './skill-art.js';
import { libraryMarkup, mountLibrary, prettyVerb } from './library.js?v=meals-v1';

const kinds = {
  sequence: t('Sequence', '后续动作'),
  fallback: t('Fallback', '失败恢复'),
  alternative: t('Alternative', '替代方案'),
};
const title = (edge) => {
  const s = edge.when[0].toUpperCase() + edge.when.slice(1);
  return t(s + (/[.!?]$/.test(s) ? '' : '.'), edge.zh);
};
const featured = (edges) =>
  edges.find((e) => e.from === e.to) ?? edges.find((e) => e.kind === 'fallback') ?? edges[0];
const still = (verb, image = `skills/${verb}`) =>
  `<span class="action-still"><img alt="" width="288" height="180" loading="lazy" src="${home}${image}.webp"><b>/${prettyVerb(verb)}</b></span>`;
function screen(shapes, revision, count) {
  return `<div class="skill-focus">
   <div class="harness-intro">
     <div class="research-label">05　/　${t('Executable Skill Harness', '可执行技能框架')}</div>
     <h2>${t('Who chooses the next skill?', '下一步调用什么技能，由谁决定？')}</h2>
     <p>${t('The VLM chooses the skill, its arguments and the order of execution. Each of the 43 skills has a contract describing its inputs, preconditions and effects. The harness executes one call in Isaac Sim and returns feedback for the next decision.',
       '视觉语言模型自主选择技能、参数和执行顺序。43 项技能都有明确的契约，说明输入、执行前提和效果。技能框架每次在 Isaac Sim 中执行一次调用，返回反馈供模型决定下一步。')}</p>
   </div>
   <div class="graph-mast">
    <div><strong>${t('Skill Graph', '技能关系图')}</strong><span>${shapes.length} ${t('skills', '项技能')} · ${count} ${t('relations', '条关系')}</span></div>
    <a class="to-library" href="#skill-library">${t('Skill library', '技能库')} ↓</a>
   </div>
   <p class="graph-boundary">${t('Explore possible sequences, recovery steps and alternatives below. This graph is a guide for readers. In the ReAct runs, the agent uses the instruction, skill descriptions and visual feedback to plan. A separate evaluator scores the outcome.',
     '下图供读者探索技能间的衔接、失败恢复和替代关系。在 ReAct 实验中，模型依据指令、技能说明与视觉反馈规划。技能图不指定动作顺序，结果由独立评估器打分。')}</p>
   <div class="traversal">
     <div class="trail" aria-label="${t('Explored skills', '已探索路径')}" role="group"></div>
     <button class="reset-path" hidden>↺ ${t('Start over', '回到起点')}</button>
   </div>
   <div class="graph-body">
    <div class="inspect">
      <h2><a></a></h2><h3></h3>
      <div class="pair-art"></div>
      <p class="edge-text"></p>
      <div class="examples"></div>
      <a class="graph-source" href="${home}traces/skills.json" target="_blank" rel="noopener">${t('Graph data', '关系数据')} · ${revision.slice(0, 7)} ↗</a>
    </div>
    <div class="connections">
     <svg class="wires" aria-hidden="true" preserveAspectRatio="none"></svg>
     <i class="socket" aria-hidden="true"></i>
     <div class="depth first"></div><div class="depth second"></div>
    </div>
   </div>
   <div class="graph-tip">
     <p>${t('Explore possible next actions. Select a branch to follow it.', '这里展示可选动作。点击分支，探索下一步。')}</p>
     <a class="down" href="#project">${t('About STELLA', '了解 STELLA')} ↑</a>
   </div>
 </div>`;
}

function recordedExamples(data) {
  const unique = new Map();
  for (const [key, events] of Object.entries(data.traces)) {
    for (const [i, event] of events.entries()) {
      const rows = unique.get(event.verb) ?? new Map();
      if (!rows.has(key)) rows.set(key, { event, i });
      unique.set(event.verb, rows);
    }
  }
  return (verb) => {
    const runs = unique.get(verb);
    if (!runs) return '';
    const heading = t('In the replays', '重演片段');
    const links = [...runs.entries()].slice(0, 5).map(
      ([
        key,
        { event, i },
      ]) => `<a href="#demo-${key}" data-start="${event.start}" aria-label="${episodes[key].title} · /${verb} · ${t('Turn ', '回合 ')}${i + 1}">
    <i style="${tile(event, data)}"></i><span>${episodes[key].task}${key === 'lid' ? t(' · lid', ' · 盖') : key === 'plate' ? t(' · plate', ' · 盘') : ''}</span></a>`,
    );
    return `<strong>${heading}</strong><div>${links.join('')}</div>`;
  };
}

// Read geometry once after a layout change. No canvas loop or per-frame forces.
function connect(host) {
  const svg = host.querySelector('.wires');
  let frame = 0;
  function draw() {
    frame = 0;
    const box = host.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const start = host.querySelector('.socket').getBoundingClientRect();
    const selected = host.querySelector('.first .chosen');
    if (!selected) return;
    const middle = selected.getBoundingClientRect();
    let lines = '';
    for (const btn of host.querySelectorAll('button')) {
      const source = btn.closest('.first') ? start : middle,
        dest = btn.getBoundingClientRect();
      const x = source.right - box.left,
        y = source.top + source.height / 2 - box.top;
      const u = dest.left - box.left,
        v = dest.top + dest.height / 2 - box.top;
      const m = x + (u - x) * 0.52;
      lines += `<path class="${btn.classList.contains('chosen') ? 'lit' : ''}" pathLength="1" d="M${x} ${y}C${m} ${y} ${m} ${v} ${u} ${v}"/><circle cx="${u}" cy="${v}" r="2"/>`;
    }
    svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    svg.innerHTML = lines;
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const watcher = new ResizeObserver(schedule);
  for (const element of [host, ...host.querySelectorAll('.depth')]) watcher.observe(element);
  document.fonts.ready.then(schedule);
  return schedule;
}

export async function mountSkills(root, data, library) {
  const res = await fetch(home + 'traces/skills.json');
  if (!res.ok) throw new Error('Missing skill graph');
  const { skills, relations, revision } = await res.json();
  const byName = new Map(skills.map((skill) => [skill.verb, skill]));
  const outgoing = new Map(skills.map((s) => [s.verb, relations.filter((edge) => edge.from === s.verb)]));
  const examples = recordedExamples(data);
  root.innerHTML = screen(skills, revision, relations.length);
  library.innerHTML = libraryMarkup(skills);
  const node = (sel) => root.querySelector(sel);
  const first = node('.depth.first'),
    second = node('.depth.second');
  const explain = node('.edge-text'),
    pair = node('.pair-art'),
    trail = node('.trail');
  const reset = node('.reset-path');
  const link = node('h2 a');
  const draw = connect(node('.connections'));
  let path = [],
    chosen,
    hoverTimer;
  const remember = (verb) => bookmark('#graph-' + verb, () => root.dataset.verb === verb);
  const caption = (edge) => {
    if (edge === undefined) return;
    const code = document.createElement('b');
    code.textContent = kinds[edge.kind] + ' · /' + edge.from + ' → /' + edge.to;
    explain.replaceChildren(code, title(edge));
    const identity = edge.from + ' ' + edge.to;
    if (pair.dataset.for !== identity) {
      pair.dataset.for = identity;
      const plate = identity === 'pick expose';
      pair.innerHTML =
        still(edge.from, plate ? 'thumbs/counter' : undefined) +
        '<i aria-hidden="true">→</i>' +
        still(edge.to, plate ? 'thumbs/push' : undefined);
    }
  };
  function follow(next, keyboard) {
    const origin = first.getBoundingClientRect().y;
    show(next.at(-1), next);
    remember(next.at(-1));
    if (keyboard) link.focus({ preventScroll: true });
    if (origin < 0 || node('.graph-mast').getBoundingClientRect().top < 0) {
      root.closest('#skill-graph').scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  function branch(element, verb, level) {
    const edges = outgoing.get(verb);
    const choices = [];
    element.innerHTML = `<div class="depth-label">${t('Level ', '第 ')}${level}${t('', ' 层')} <b>/${prettyVerb(verb)}</b></div>`;
    const stack = document.createElement('div');
    stack.className = 'link-stack';
    element.append(stack);
    for (const [kind, label] of Object.entries(kinds)) {
      const group = edges.filter((edge) => edge.kind === kind);
      if (!group.length) continue;
      const column = document.createElement('div');
      column.className = 'edge-group ' + kind;
      const heading = document.createElement('span');
      heading.textContent = label;
      column.append(heading);
      for (const edge of group) {
        const button = document.createElement('button');
        button.dataset.to = edge.to;
        button.dataset.kind = edge.kind;
        button.setAttribute('aria-label', label + ' · /' + edge.to + ' · ' + title(edge));
        button.innerHTML =
          drawing(edge.to) +
          '<b>/' +
          prettyVerb(edge.to) +
          '</b><i>' +
          (edge.from === edge.to ? '↻' : '→') +
          '</i>';
        column.append(button);
        choices.push({ button, edge });
        const inspect = () => {
          clearTimeout(hoverTimer);
          if (element === first) preview(edge, choices);
          else {
            for (const b of second.querySelectorAll('button')) b.classList.toggle('chosen', b === button);
            caption(edge);
            draw();
          }
        };
        button.onpointerenter = (e) => {
          if (e.pointerType !== 'mouse') return;
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(inspect, 110);
        };
        button.onpointerleave = () => clearTimeout(hoverTimer);
        button.onfocus = () => {
          if (button.matches(':focus-visible')) inspect();
        };
        button.onclick = () => {
          clearTimeout(hoverTimer);
          follow(
            element === first ? [...path, edge.to] : [...path, chosen.to, edge.to],
            button.matches(':focus-visible'),
          );
        };
      }
      stack.append(column);
    }
    return choices;
  }
  second.addEventListener('pointerleave', () => {
    clearTimeout(hoverTimer);
    if (!chosen || second.querySelector(':focus-visible')) return;
    for (const b of second.querySelectorAll('button')) b.classList.remove('chosen');
    caption(chosen);
    draw();
  });
  function preview(edge, list) {
    for (const { button, edge: item } of list) button.classList.toggle('chosen', item === edge);
    if (chosen !== edge) branch(second, edge.to, path.length + 1);
    chosen = edge;
    caption(edge);
    draw();
  }
  function show(verb, steps, preferred) {
    if (!byName.has(verb)) verb = 'pick';
    path = steps ?? [verb];
    clearTimeout(hoverTimer);
    chosen = null;
    root.dataset.verb = verb;
    link.textContent = '/' + verb;
    link.href = '#graph-' + verb;
    link.parentElement.className = verb.length > 12 ? 'longest' : verb.length > 8 ? 'long' : '';
    const skill = byName.get(verb);
    node('.inspect h3').textContent = t(skill.title, skill.zh);
    node('.examples').innerHTML = examples(verb);
    for (const b of library.querySelectorAll('button[data-verb]'))
      b.setAttribute('aria-pressed', b.dataset.verb === verb);
    const choices = branch(first, verb, path.length);
    const candidates = outgoing.get(verb);
    preview(candidates.find((e) => e.to === preferred) ?? featured(candidates), choices);
    trail.innerHTML =
      `<span>${t('Path', '路径')}</span>` +
      path
        .map(
          (v, i) =>
            `<button data-depth="${i}" aria-current="${i === path.length - 1 ? 'step' : 'false'}">/${v}</button>`,
        )
        .join('');
    trail.scrollLeft = trail.scrollWidth;
    reset.hidden = path.length === 1;
  }
  trail.onclick = (e) => {
    const item = e.target.closest('button');
    if (item) follow(path.slice(0, Number(item.dataset.depth) + 1), item.matches(':focus-visible'));
  };
  reset.onclick = () => follow(path.slice(0, 1), reset.matches(':focus-visible'));
  mountLibrary(library, byName, (verb) => {
    show(verb);
    remember(verb);
    const instant =
      document.body.classList.contains('paused') || matchMedia('(prefers-reduced-motion:reduce)').matches;
    root.closest('#skill-graph').scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'smooth' });
    link.focus({ preventScroll: true });
  });
  return show;
}
