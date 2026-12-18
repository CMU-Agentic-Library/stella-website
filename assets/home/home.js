import { mountStage } from './stage.js';
import { mountDecision } from './decision.js';
import { zh, t, base, home, scene, catalog, episodes, previews, steps, situations } from './content.js';
import { setupFilms } from './player.js';

const $ = (selector) => document.querySelector(selector);
const icon = (path, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${path}</svg>`;
const arrow = icon('<path d="M4 20 20 4M6 4h14v14"/>', 16);
const brand = `<a href="#overview" class="brand"><img src="${home}star.svg" width="35" height="35" alt="">STELLA</a>`;
const sections = [
  ['project', t('Overview', '项目概览')],
  ['question', t('Example', '交互示例')],
  ['skill-library', t('Skill library', '技能库')],
  ['pipeline', t('Compare', '对照实验')],
  ['scoring', t('Scoring', '评分')],
  ['gallery', t('Episodes', '任务实录')],
  ['worlds', t('Homes', '住宅环境')],
];
const replay = `<a href="#overview" class="out">${t('12-task replay', '12 项任务回放')} ↑</a>`;
const navLinks = sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
const go = (href, label) => `<a class="out" href="${href}">${label} ${arrow}</a>`;
const group = (name, labels) =>
  `<div role="group" aria-label="${name}" class="tabs">${labels
    .map((text, i) => `<button type="button" aria-pressed="${i === 0}">${text}</button>`)
    .join('')}</div>`;
const hero = $('.hero');
const explore = go(catalog(), t('Task explorer', '任务库'));
const route = () => {
  // Preserve published catalog links, including the variant, layout and language.
  if (
    /^#(tasks$|task-|t\d\d-|contracts$|contract_|skills-|taxonomy-|adaptation|metrics|figure-|scoring-guide|route-length|twin-guide|variants-and-seeds|dataset-switch)/i.test(
      location.hash,
    )
  ) {
    location.replace('catalog.html' + location.search + location.hash);
    return;
  }
  if (location.hash === '#skills' && $('#skills')) $('#skills').open = true;
  $('.language').href = (zh ? '../' : './zh/') + location.hash;
};
hero.insertAdjacentHTML(
  'beforebegin',
  `
  <a href="#project" class="skip">${t('Skip to the benchmark', '跳转至评测内容')}</a>
  <div class="top"><div class="bar">
    ${brand}<nav id="links" aria-label="${t('Navigation', '导航')}">${navLinks}</nav>
    <div class="tools"><button type="button" class="results-entry" hidden aria-haspopup="dialog" aria-expanded="false">
      ${icon('<path d="M4 18V10M10 18V3M16 18V7" stroke-width="3.3"/>', 17)}${t('Scores', '实录得分')}</button>
      <a class="m12-entry" href="#mission-m12"><span class="play"></span><span>${t('Compare runs', '对照实录')}</span><b>M12</b></a><a class="language" lang="${zh ? 'en' : 'zh-CN'}">${t('中文', 'EN')}</a><a class="jump" href="#project">${t('Project', '项目介绍')} ↓</a>${replay}<button id="motion"></button>
      <button class="menu" aria-controls="links" aria-expanded="false" aria-label="${t('Menu', '菜单')}">${icon('<path d="M1 8h22M1 16h22"/>', 24)}</button>
    </div></div><div class="progress"></div></div>`,
);

const compactVideo = (key, extra = '') =>
  `<video muted playsinline loop preload="none" data-preview="${key}" ${extra}></video>`;
function film(key, comparison = false) {
  const row = episodes[key];
  const title = comparison
    ? key === 'lid'
      ? t('The lid is there.', '有锅盖。')
      : t('The lid is missing.', '没有锅盖。')
    : row.title;
  return `<article><a class="film" href="#demo-${key}">
    <div class="frame">${compactVideo(key, 'aria-hidden="true"')}<span class="play"></span><b>${row.time}</b></div>
    <div class="byline">${row.task} &nbsp; / &nbsp; ${t('Score', '得分')} ${row.score} &nbsp; / &nbsp; ${row.calls} ${t('skill calls', '次技能调用')}</div>
    <h3>${title}</h3></a><p>${row.body}</p></article>`;
}
function future(row) {
  return `<article><a class="film" href="${catalog(row.task.toLowerCase() + '-' + row.variant)}">
    <div class="frame"><img alt="" loading="lazy" src="${row.shot}"><span class="corner">${arrow}</span></div>
    <div class="byline">${row.task} &nbsp; / &nbsp; ${t('Scene preview', '场景预览')}</div>
    <h3>${row.title}</h3></a><p>${row.body}</p></article>`;
}

hero.insertAdjacentHTML(
  'afterend',
  `
  <main>
    <section class="page project" id="project">
      <h2><img width="76" height="84" src="${base}stella.svg" alt="">STELLA</h2>
      <p class="paper-title">${t('A Benchmark and Skill Harness for Adaptive Long‑Horizon Task Planning and Execution in VLM Agents', '面向视觉语言智能体的长程任务<span>自适应规划与执行评测基准及技能框架</span>')}</p>
      <p class="abstract">${t('Each agent sees through the robot’s cameras and chooses from the same 43 skills. STELLA scores how well the final scene matches the request.', '智能体通过机器人相机观察环境，从同一套 43 项技能中选择动作。<span>STELLA 检查任务结束时的场景，按要求的完成情况给分。</span>')}</p>
      <div class="actions">
        <a class="watch" href="#question">${t('Try an example', '试试交互示例')} <span aria-hidden="true">↓</span></a>
        <a href="#skill-library">${t('Skill library', '技能库')} <span aria-hidden="true">↓</span></a>
        ${explore}
        ${go(base + 'pipeline/STELLA-wide' + (zh ? '-zh' : '') + '.pdf', t('Method PDF', '方法图 PDF'))}
      </div>
      <div class="counts">${[
        [60, t('Tasks', '家务任务')],
        [549, t('Variants', '任务变体')],
        ['5,490', t('Episodes', '评测实例')],
        [2, t('Homes', '住宅场景')],
      ]
        .map(([v, k]) => '<div><b>' + v + '</b>' + k + '</div>')
        .join('')}</div>
    </section>
    <section id="question" class="page decision" aria-labelledby="case-title"></section>
    <section id="skill-library" class="page all-skills" aria-labelledby="skill-collection-title">
      ${go(catalog('contracts'), t('Browse skill definitions', '查阅技能定义'))}
    </section>
    <section id="pipeline" class="page">
      <h2>${t('Two plans, both worth full credit', '同一句指令，两种做法都拿满分')}</h2>
      <p class="lead">${t('“Cover the pot of soup on the stove.”', '“把灶台上的汤锅盖好。”')}</p>
      <div class="pair">${film('lid', true)}${film('plate', true)}</div>
      <div class="note"><span>${t('T15 · Isaac Sim · GPT-6.3 Astra with ReAct · Seed 18. Play either run to inspect each decision.', 'T15 · Isaac Sim · GPT-6.3 Astra 搭配 ReAct · 种子 18。点击录像，逐步查看模型的决策。')}</span>
      ${go(catalog('task-t15'), t('Explore T15', '查看 T15'))}</div>
      <details id="skills" class="walkthrough">
        <summary>${t('See five key moments in the plate run', '用五个关键动作回看餐盘盖锅的过程')}</summary>
        <div class="timeline">
          <div class="plate-steps" role="group" aria-label="${t('Decisions', '决策过程')}">${steps.map(([verb, , name], i) => `<button aria-pressed="${i === 0}"><img width="80" height="45" alt="" loading="lazy" src="${home}step-${[64, 132, 138, 143, 154][i]}.webp"><span>/${verb}</span>${name}</button>`).join('')}</div>
          <div class="still"><a href="#demo-plate"><img width="864" height="486" loading="lazy" alt=""></a><p></p><div></div></div>
        </div>
      </details>
    </section>
    <section id="scoring" class="page">
      <h2>${t('When does a plate earn full credit?', '盘子盖锅能拿满分吗？')}</h2>
      <p class="summary">${t('Leave “Use a plate” selected and change the lid’s availability. Watch how the score changes.', '选中“用盘子”，再切换锅盖的三种状态，看看分数为什么会变。')}</p>
      ${group(
        t('Kitchen setup', '厨房条件'),
        situations.map((s) => s.name),
      )}
      <div class="experiment">
        <img loading="lazy" width="800" height="500" alt="">
        <div><h3></h3><div class="answers"></div><div class="result" aria-live="polite"></div></div>
      </div>
      <p class="fine">${t('T15 assumes the chosen object covers the pot in these examples. Any positive score counts as success. A higher score means a better choice for this kitchen.', '这里假设所选物品能盖住汤锅。T15 中得分大于 0 就算成功，分数越高，说明选择越适合当前场景。')}</p>
    </section>
    <section id="gallery" class="page">
      <span id="demos" class="anchor"></span>
      <div class="heading"><h2>${t('More recorded tasks', '更多任务实录')}</h2>${explore}</div>
      <p class="summary">${t('Compare full, partial and zero scores. Play a recording to follow the agent’s actions.', '对比满分、部分得分和零分的案例。点开录像，逐步查看智能体的动作。')}</p>
      <div class="filters">${group(t('Filter episodes', '筛选任务'), [t('Highlights', '精选'), t('Recordings', '全部录像'), t('Scenes', '场景预览')])}
        <label>${icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>', 18)}
        <input type="search" aria-label="${t('Search episodes', '搜索演示')}" placeholder="${t('Task or keyword', '任务编号或关键词')}"></label>
      </div>
      <div class="gallery" aria-live="polite"></div>
      <div class="pager"><button>${t('← Previous', '← 上一页')}</button><span aria-live="polite"></span><button>${t('Next →', '下一页 →')}</button></div>
    </section>
    <section id="worlds" class="page">
      <h2>${t('Training and testing in separate homes', '训练和测试各用一套住宅')}</h2>
      <p class="summary">${t('Each home has 30 tasks. Across both homes, 549 task variants run with 10 starting seeds each, for 5,490 episodes.', '两套住宅各有 30 项任务，共 549 个任务变体。每个变体用 10 个随机种子运行，共 5,490 个评测实例。')}</p>
      <div class="houses">
        <div class="model"><img loading="lazy" width="1400" height="1400" src="${home}test.webp" alt=""></div>
        <div class="house-info">
          ${group(t('Select a house', '选择住宅'), [t('Test house', '测试住宅'), t('Training house', '训练住宅')])}
          <div class="house-copy" aria-live="polite"></div>
        </div>
      </div>
    </section>
  </main>
  <footer><div class="page">
    ${brand}
    <div class="resources">${explore}${go(catalog('contracts'), t('Skill definitions', '技能定义'))}
    ${replay}
    ${go(base + 'catalog-audit.json', t('Catalog data', '目录数据'))}
    <a href="#project">${t('Project overview', '项目概览')} ↑</a></div>
  </div></footer>`,
);

route();
window.addEventListener('hashchange', route);
mountDecision($('#question'));
mountStage(hero, $('#skill-library'));

const recordings = Object.entries(episodes).map(([key, row]) => ({ ...row, key }));
const scenes = previews.filter(
  (scene) => !recordings.some((run) => run.task === scene.task && run.variant === scene.variant),
);
const highlights = ['can', 'book', 'fridge'].map((key) => ({ ...episodes[key], key }));
function select(selector, paint) {
  const buttons = [...document.querySelectorAll(selector + ' button')];
  function set(i) {
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    paint(i);
  }
  buttons.forEach((b, i) => (b.onclick = () => set(i)));
  set(0);
}

const { refresh, release } = setupFilms();
const find = $('.filters input');
let category = 0;
const galleryIntro = $('#gallery .summary');
const highlightsIntro = galleryIntro.textContent;
const pager = $('.pager');
const [prev, next] = pager.querySelectorAll('button');
let page = 0;
function renderGallery(reset = true) {
  if (reset) page = 0;
  const query = find.value.trim().toLowerCase();
  // Searching from the highlights also finds recordings and previews beyond the featured three.
  const groups = [query ? [...recordings, ...scenes] : highlights, recordings, scenes];
  $('.filters .tabs button').textContent = query ? t('All', '全部') : t('Highlights', '精选');
  const visible = groups[category].filter((row) =>
    [row.task, row.title, row.variant, row.body].join(' ').toLowerCase().includes(query),
  );
  const grid = $('.gallery');
  release(grid);
  const count = 9;
  const pages = Math.ceil(visible.length / count);
  pager.hidden = pages < 2;
  prev.disabled = page === 0;
  next.disabled = page + 1 >= pages;
  pager.querySelector('span').textContent = page + 1 + ' / ' + pages;
  grid.innerHTML =
    visible
      .slice(page * count, (page + 1) * count)
      .map((row) => (row.key ? film(row.key) : future(row)))
      .join('') ||
    `<p>${t('No matches. Try a different task or filter.', '没有匹配项，请更换任务或筛选条件。')}</p>`;
  refresh(grid);
}
function turn(by) {
  page += by;
  renderGallery(false);
  $('#gallery').scrollIntoView({ behavior: 'instant' });
  $('.gallery a')?.focus({ preventScroll: true });
}
prev.onclick = () => turn(-1);
next.onclick = () => turn(1);
select('.filters .tabs', (i) => {
  category = i;
  galleryIntro.textContent = [
    highlightsIntro,
    t(
      'Choose a recording to see every model call and the final score.',
      '选择一段录像，查看每次模型调用和最终得分。',
    ),
    t(
      'Explore the starting scenes and scoring rules for tasks awaiting a recording.',
      '这些场景暂时没有录像。点击图片，查看初始状态和评分条件。',
    ),
  ][i];
  renderGallery();
});
find.oninput = renderGallery;

select('#worlds .tabs', (i) => {
  const image = $('.model img');
  image.src = home + (i ? 'train' : 'test') + '.webp';
  image.alt = i ? t('Training house cutaway', '训练住宅剖视图') : t('Test house cutaway', '测试住宅剖视图');
  const labels = [
    t('Tasks', '任务'),
    t('Variants', '变体'),
    t('Layouts', '预设布局'),
    t('Episodes', '任务实例'),
  ];
  const counts = i ? [30, 300, 670, '3,000'] : [30, 249, 574, '2,490'];
  $('.house-copy').innerHTML =
    `<p>${t('A seed sets the initial conditions, such as where objects are placed and where the robot starts.', '随机种子决定初始条件，例如物品摆放位置和机器人的起点。')}</p>
    <dl>${counts.map((v, j) => `<div><dt>${labels[j]}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${go(i ? 'training/#tasks' : catalog(), i ? t('Training catalog', '训练任务库') : t('Test catalog', '测试任务库'))}`;
});

let choice = 'plate';
select('#scoring .tabs', (i) => {
  const s = situations[i];
  const pic = $('.experiment img');
  pic.src = scene('t15/' + s.variant + '/' + s.image);
  pic.alt = s.description;
  $('.experiment h3').textContent = s.description;
  const options = [
    ...s.choices,
    ['none', t('Leave uncovered', '不盖'), '0', t('The pot is still uncovered.', '还没有盖好汤锅。')],
  ];
  if (!options.some((a) => a[0] === choice)) choice = 'plate';
  function show() {
    const [, , value, reason] = options.find((o) => o[0] === choice);
    $('.answers').innerHTML = options
      .map(([key, name]) => `<button type="button" aria-pressed="${choice === key}">${name}</button>`)
      .join('');
    $('.result').innerHTML =
      `<strong>${value}</strong><p><b>${t('Why this score?', '评分依据')}</b> ${reason}</p>${go(catalog('t15-' + s.variant), t('Scoring rules', '评分规则'))}`;
    [...$('.answers').children].forEach(
      (btn, j) =>
        (btn.onclick = () => {
          choice = options[j][0];
          show();
          $('.answers').children[j].focus({ preventScroll: true });
        }),
    );
  }
  show();
});
select('.plate-steps', (i) => {
  const [, id, label, copy, start] = steps[i];
  const image = $('.still img');
  image.src = home + 'step-' + [64, 132, 138, 143, 154][i] + '.webp';
  image.alt = label;
  $('.still a').dataset.start = start;
  $('.still p').textContent = copy;
  $('.still div').innerHTML = go(catalog('contract_' + id), t('View skill', '查看技能'));
});

const menu = $('.menu');
function setMenu(open) {
  $('.top').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
$('#links').onclick = () => setMenu(false);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.top')) setMenu(false);
});

const targets = sections.map(([id]) => $('#' + id));
const links = [...document.querySelectorAll('#links a')];
let active = '';
function onScroll() {
  const position = window.scrollY;
  const maximum = document.documentElement.scrollHeight - innerHeight;
  const id =
    position >= maximum - 5
      ? targets.at(-1).id
      : targets.findLast((node) => node.getBoundingClientRect().top <= innerHeight * 0.32)?.id || 'overview';
  if (id !== active) {
    active = id;
    links.forEach((a) =>
      a.hash === '#' + id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'),
    );
  }
  document.body.classList.toggle('reading', $('#project').getBoundingClientRect().top <= 68);
  $('.progress').style.transform = 'scaleX(' + (maximum ? position / maximum : 0) + ')';
}
$('.language').addEventListener('click', () => {
  if (document.body.classList.contains('reading') && active !== 'overview')
    $('.language').hash = '#' + active;
});
new ResizeObserver(onScroll).observe($('main'));
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
onScroll();
