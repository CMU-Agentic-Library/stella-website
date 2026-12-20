import { t } from './content.js';
import { clock, pad } from './m12/sequence.js';

// The two sides show recorded skills and adjacent reference chapters. No
// scheduler state is available for these independent Isaac Sim runs.
export function dinnerTree(root, rows, still, scene, seek) {
  const q = s => root.querySelector(s);
  const wires = q('.dinner-links');
  const steps = q('.sequence-steps');
  const neighbors = q('.chapter-neighbors');
  const compact = matchMedia('(max-width: 780px)');
  const title = row => t(row.title, row.zh);
  const labels = {
    explore_furniture: t('Inspect furniture','查看家具'), navigate: t('Navigate','导航'),
    expose: t('Expose edge','露出边缘'), look: t('Look','观察'), pick: t('Pick up','抓取'),
    place: t('Place','放置'), open: t('Open','打开'), close: t('Close','关闭'),
    wipe: t('Wipe','擦拭'), cover: t('Cover','盖上'), bend: t('Bend','弯腰'),
    straighten: t('Straighten','直起身'), retreat: t('Retreat','后退'),
    explore_room: t('Explore room','查看房间'), lift: t('Lift','抬起'),
    hover: t('Hold above','移到上方'), drop: t('Drop','松手'),
  };
  let index = -1, frame;

  function action(row, j, small = false) {
    const s = row.steps[j];
    const stamp = clock(row.start + s.start);
    const text = labels[s.skill] ?? s.skill.replaceAll('_', ' ');
    const b = document.createElement('button');
    b.title = stamp + ' · ' + title(row) + ' · ' + text;
    b.setAttribute('aria-label', b.title);
    b.innerHTML = '<i class="step-still"></i>';
    b.firstChild.style.backgroundPosition = still(row.firstAction + j);
    if (!small) {
      b.dataset.step = j;
      b.insertAdjacentHTML('beforeend', '<small>' + pad(j + 1) + '</small><span>' + text + '</span>');
    }
    b.onclick = () => seek(row.start + s.start + .01);
    return b;
  }

  function preview(i) {
    const row = rows[i];
    const group = document.createElement('div');
    group.innerHTML = '<button class="scene-node">' + scene(i) + '<span>' + title(row) + '</span></button><div class="leaves"></div>';
    group.firstChild.onclick = () => seek(row.start);
    group.firstChild.title = clock(row.start) + ' · ' + title(row);
    const pick = row.steps.findIndex(s => s.skill === 'pick');
    const wipe = row.steps.findIndex(s => s.skill === 'wipe');
    const last = wipe >= 0 ? wipe
      : row.steps.findLastIndex(s => ['place','drop','cover'].includes(s.skill));
    group.lastChild.append(action(row, Math.max(0, pick), true),
      action(row, last < 0 ? row.steps.length - 1 : last, true));
    return group;
  }

  // As in the original M12 tree, route curves to actual thumbnail positions.
  function draw() {
    const rect = root.getBoundingClientRect();
    if (!rect.width) return;
    const point = (el, bottom = false) => {
      const r = el.getBoundingClientRect();
      return [r.left - rect.left + r.width / 2, (bottom ? r.bottom : r.top) - rect.top];
    };
    let paths = '';
    const connect = (a, b, active = false, wide = false) => {
      const [x,y] = point(a, true), [u,v] = point(b);
      const mid = wide ? y + 12 : y + (v-y)*.52;
      const end = wide ? Math.min(v, y + 19) : v;
      paths += `<path class="${active?'current':''}" d="M${x} ${y}C${x} ${mid} ${u} ${mid} ${u} ${end} V${v}" />`;
    };
    const source = q('.chapter-select');
    const left = q('.steps-title'), right = q('.neighbors-title');
    if (compact.matches) {
      connect(q('.mt-shot'), left);
      connect(q('.mt-shot'), right);
    } else {
      connect(source, left, true, true);
      connect(source, right, false, true);
    }
    connect(source, q('.mt-shot'), true);
    const visible = [...steps.children].filter(b => !b.hidden);
    for (const [j,b] of visible.entries()) {
      const parent = j % 2 ? visible[j-1] : left;
      connect(parent, b, b.getAttribute('aria-current') === 'step');
    }
    for (const group of neighbors.children) {
      connect(right, group.firstChild);
      for (const b of group.lastChild.children) connect(group.firstChild,b);
    }
    wires.setAttribute('viewBox', '0 0 ' + rect.width + ' ' + rect.height);
    wires.innerHTML = paths;
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(schedule);
  for (const el of [root,steps,neighbors,q('.mt-shot'),q('.chapter-select')]) resize.observe(el);
  document.fonts.ready.then(schedule);
  compact.addEventListener('change',schedule);

  return (i, step) => {
    if (i !== index) {
      index = i;
      const row = rows[i];
      steps.replaceChildren(...row.steps.map((s,j)=>action(row,j)));
      const later = rows.length - i - 1;
      q('.neighbors-title').textContent = later ? t('Up next', '接下来') : t('Earlier chapters', '之前的章节');
      neighbors.replaceChildren(...(later ? [i+1,i+2].filter(n=>n<rows.length) : [i-2,i-1]).map(preview));
    }
    const first = Math.max(0, Math.min(Math.floor(step/4)*4, steps.children.length-4));
    for (const [j,b] of [...steps.children].entries()) {
      b.hidden = j < first || j >= first+4;
      b.setAttribute('aria-current', j === step ? 'step' : 'false');
    }
    schedule();
  };
}
