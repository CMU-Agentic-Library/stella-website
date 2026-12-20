import { bookmark } from './bookmark.js';
import { home, t } from './content.js';
import { libraryMarkup, mountLibrary } from './library.js?v=kitchen-graph-1';

const kinds = {
  sequence: t('Sequence', '后续动作'),
  fallback: t('Fallback', '失败恢复'),
  alternative: t('Alternative', '替代方案'),
};
const title = (edge) => {
  const s = edge.when[0].toUpperCase() + edge.when.slice(1);
  return t(s + (/[.!?]$/.test(s) ? '' : '.'), edge.zh);
};

export async function mountSkills(root, library) {
  const res = await fetch(home + 'traces/skills.json');
  if (!res.ok) throw new Error('Missing skill graph');
  const { skills, relations } = await res.json();
  const byName = new Map(skills.map((skill) => [skill.verb, skill]));
  const outgoing = new Map(skills.map((s) => [s.verb, relations.filter((edge) => edge.from === s.verb)]));
  library.innerHTML = libraryMarkup(skills);
  root.innerHTML = `
    <div class="graph-heading">
      <h2><a>${t('Skill graph', '技能关系图')}</a></h2>
      <a class="out" href="#skill-library">${t('Skill library', '技能库')} ↑</a>
    </div>
    <p class="graph-boundary">${t(
      'The graph shows how skills can work together. In ReAct, the model chooses each step from the instruction, skill descriptions and visual feedback. The graph does not prescribe a plan.',
      '关系图展示技能之间的联系。在 ReAct 实验中，模型根据指令、技能说明和视觉反馈自主规划，关系图不指定执行顺序。',
    )}</p>
    <div class="relation">
      <div class="skill-pair">
        <span><img alt="" width="288" height="180" loading="lazy"><b></b></span>
        <span aria-hidden="true">→</span>
        <button><img alt="" width="288" height="180" loading="lazy"><b></b></button>
      </div>
      <div class="relation-copy">
        <div aria-live="polite" aria-atomic="true"><strong></strong><p></p></div>
        <div class="relation-controls">
          <button aria-label="${t('Previous relation', '上一组关系')}">←</button>
          <span></span>
          <button aria-label="${t('Next relation', '下一组关系')}">→</button>
        </div>
      </div>
    </div>`;
  const find = (s) => root.querySelector(s);
  const link = find('h2 a');
  const controls = find('.relation-controls');
  const next = find('.skill-pair button');
  let edges, index;
  function select(position) {
    index = (position + edges.length) % edges.length;
    const edge = edges[index];
    const plate = edge.from === 'pick' && edge.to === 'expose';
    const pair = find('.skill-pair');
    [edge.from, edge.to].forEach((verb, i) => {
      const node = pair.children[2 * i];
      const label = byName.get(verb);
      node.querySelector('img').src = home + (plate ? ['thumbs/counter', 'thumbs/push'][i] : 'skills/' + verb) + '.webp';
      node.querySelector('b').textContent = verb;
      node.title = t(label.title, label.zh);
    });
    next.setAttribute('aria-label', t('Explore ', '查看关联技能 ') + edge.to);
    find('.relation-copy strong').textContent = kinds[edge.kind];
    find('.relation-copy p').textContent = title(edge);
    controls.hidden = edges.length === 1;
    find('.relation-controls span').textContent = (index + 1) + ' / ' + edges.length;
  }
  function show(verb, preferred) {
    if (!byName.has(verb)) verb = 'pick';
    root.dataset.verb = verb;
    link.href = '#graph-' + verb;
    for (const b of library.querySelectorAll('button[data-verb]'))
      b.setAttribute('aria-pressed', b.dataset.verb === verb);
    const choices = outgoing.get(verb);
    const first = choices.find(e => e.to === preferred) ?? choices.find(e => e.kind === 'fallback') ?? choices[0];
    edges = [first, ...choices.filter(e => e !== first)];
    select(0);
  }
  function visit(verb) {
    show(verb);
    bookmark('#graph-' + verb, () => root.dataset.verb === verb);
  }
  controls.firstElementChild.onclick = () => select(index - 1);
  controls.lastElementChild.onclick = () => select(index + 1);
  next.onclick = () => visit(edges[index].to);
  mountLibrary(library, byName, (verb) => {
    visit(verb);
    const instant = document.body.classList.contains('paused') || matchMedia('(prefers-reduced-motion:reduce)').matches;
    root.closest('#skill-graph').scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'smooth' });
    link.focus({ preventScroll: true });
  });
  return show;
}
