import { brief, horizon, method, results } from './research.js?v=research-2';
import { mountReruns } from './paired.js?v=meals-v1';
import { mountChapters } from './chapters.js?v=meals-v1';
import { mountStage } from './stage.js?v=research-2';
import { mountDecision } from './decision.js?v=meals-v1';
import { zh, t, base, home, scene, catalog, episodes, previews, steps, situations, substitutions } from './content.js?v=meals-v1';
import { setupFilms } from './player.js?v=meals-v1';

const $ = (selector) => document.querySelector(selector);
const icon = (path, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${path}</svg>`;
const arrow = icon('<path d="M4 20 20 4M6 4h14v14"/>', 16);
const brand = `<a href="#project" class="brand"><img src="${home}star.svg" width="35" height="35" alt="">STELLA</a>`;
const sections = [
  ['project', t('Overview', '概览')],
  ['pipeline', t('T15', 'T15 对比')],
  ['scoring', t('Scoring', '评分')],
  ['planning', t('Paired tasks', '配对评估')],
  ['worlds', t('Homes', '住宅')],
  ['skill-graph', t('Skills', '技能')],
  ['method', t('Method', '方法')],
  ['gallery', t('Replays', '回放')],
  ['results', t('Results', '结果')],
];
const replay = `<a href="#overview" class="out">${t('M12 mission', 'M12 连续任务')} ↑</a>`;
const navLinks = sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
const go = (href, label) => `<a class="out" href="${href}">${label} ${arrow}</a>`;
const group = (name, labels) =>
  `<div role="group" aria-label="${name}" class="tabs">${labels
    .map((text, i) => `<button type="button" aria-pressed="${i === 0}">${text}</button>`)
    .join('')}</div>`;
const hero = $('.hero');
const taxonomy = `
      <div class="taxonomy">
        <div><h3>${t('Functional substitution in five situations', '功能替换的五种情境')}</h3>
        <p class="summary">${t('A substitute works when it serves the same purpose under the constraints of the scene. Choose a scene to inspect the task and scoring rules.', '功能替换的关键是找到在当前条件下仍能实现原目标的物品、位置或做法。点击实例可查看任务和评分规则。')}</p>
        ${go(catalog('taxonomy-guide'), t('Browse the taxonomy', '查看分类说明'))}</div>
        <div class="situations">${substitutions.map(([path, shot, title, body]) =>
          `<a href="${catalog(path.replace('/', '-'))}"><img width="96" height="62" loading="lazy" alt="" src="${scene(path + '/' + shot)}"><div><strong>${title}</strong><p>${body}</p></div><span>${path.slice(0,3).toUpperCase()} ${arrow}</span></a>`
        ).join('')}</div>
      </div>
`;

const planning = `
    <section id="planning" class="page">
      <div class="research-label">03　/　${t('Paired evaluation of semantic adaptation and physical recovery', '语义适应与物理恢复的配对评估')}</div>
      <h2>${t('Change the plan or adjust the action?', '该改方案，<wbr>还是调整动作？')}</h2>
      <p class="summary">${t('The test set contains 96 pairs of variants. Each pair asks the agent to solve the same planning problem. One variant adds a physical obstacle, so we can examine whether an agent that chooses a suitable alternative can also execute it.',
        '测试集包含 96 对变体。每对都要求智能体解决同一个规划问题，其中一个变体还增加了操作障碍，用来考查智能体选对方案后能否顺利执行。')}</p>
      <div class="matched-example">
        <div class="heading"><h3>${t('T15 · Same missing lid, different grasp', 'T15 · 都缺锅盖，<wbr>抓取条件不同')}</h3>
          ${go(catalog('twin-guide'), t('Pairing guide', '配对说明'))}</div>
        <div class="matched-layouts">
          <a href="catalog.html?layout=no_lid#t15-no_lid">
            <img loading="lazy" alt="" src="${scene('t15/no_lid/2_find_plate_counter_a')}">
            <strong>${t('Task-Level Adaptation', '任务层适应')} ↗</strong>
            <p>${t('Choose a plate to cover the pot. The rim already extends over the edge.', '选择盘子代替锅盖。盘沿伸出台面，可以直接抓取。')}</p>
          </a>
          <a href="catalog.html?layout=no_lid_act#t15-no_lid_act">
            <img loading="lazy" alt="" src="${scene('t15/no_lid_act/2_find_plate_counter_a')}">
            <strong>${t('Action + Task', '动作与任务复合')} ↗</strong>
            <p>${t('The plate still works, but the gripper cannot get under its rim. Slide it to expose the rim before grasping.', '盘子依然适用，但完全平放在台面上。先把盘沿推出台面，再抓取。')}</p>
          </a>
        </div>
        <p class="fine">${t('Paired layouts · Seed 10. Object positions and robot starting poses can vary within a pair.', '配对布局 · 种子 10。同一对变体中，物体位置和机器人起点可以不同。')}</p>
      </div>
      <h3>${t('Two decisions in one recorded run', '同一次实录中的两层决策')}</h3>
      <p class="summary">${t('Watch the original T15 plate run on seed 18. Semantic adaptation changes what the robot uses. Physical recovery changes how it grasps the chosen object.', '回看种子 18 的 T15 盘子盖锅实录。语义适应解决“用什么”的问题，物理恢复解决“怎样抓取选好的物品”的问题。')}</p>
      <div class="levels">
        <a href="#demo-plate" data-start="${episodes.plate.cues[0][0]}">
          <img loading="lazy" alt="" src="${home}step-132.webp">
          <div><h3>${t('Task-level Adaptation', '任务层适应')}</h3>
          <p>${t('The agent checks the cover skill and chooses a plate in place of the missing lid. The goal stays the same.', '找不到锅盖时，智能体查阅盖锅技能的说明，改用盘子，仍要盖好汤锅。')}</p>
          <span>${t('Watch the choice', '查看替换决策')} ↗</span></div>
        </a>
        <a href="#demo-plate" data-start="${steps[1][4]}">
          <img loading="lazy" alt="" src="${home}step-138.webp">
          <div><h3>${t('Action-level Recovery', '动作层恢复')}</h3>
          <p>${t('Keep the plate. Slide it to the edge so the gripper can reach under the rim.', '继续用这只盘子。先把它推到台沿，露出夹爪能伸进去的边缘，再抓取。')}</p>
          <span>${t('Watch the grasp', '查看抓取过程')} ↗</span></div>
        </a>
      </div>
      <p class="fine">${t('In a Control scene, the preferred option is available. Task-Level Adaptation requires a different object, destination or procedure. Action + Task adds a physical obstacle. Comparing paired scenes helps separate the challenge of choosing a new plan from the challenge of executing it.', '对照变体保留可用的首选方案。任务层变体需要改变物品、目的地或操作方案。动作与任务复合变体再增加局部障碍。对照这些布局，可以区分改计划和调整动作各自带来的难度。')}</p>
      <p class="next-example"><a href="#question">${t('Try another decision in T07. Open the microwave to see what changes.', '试试 T07 的另一种决策。打开微波炉，看看原计划还能不能用。')} ↓</a></p>
    </section>`;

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
      ${icon('<path d="M4 18V10M10 18V3M16 18V7" stroke-width="3.3"/>', 17)}${t('Scores', '实验得分')}</button>
      <a class="m12-entry" href="#mission-m12"><span class="play"></span><span>${t('Compare runs', '对照实录')}</span><b>M12</b></a><a class="language" lang="${zh ? 'en' : 'zh-CN'}">${t('中文', 'EN')}</a><a class="jump" href="#project">${t('Project', '项目介绍')} ↑</a><button id="motion"></button>
      <button class="menu" aria-controls="links" aria-expanded="false" aria-label="${t('Menu', '菜单')}">${icon('<path d="M1 8h22M1 16h22"/>', 24)}</button>
    </div></div><div class="progress"></div></div>`,
);

const compactVideo = (key, extra = '') =>
  `<video muted playsinline loop preload="none" data-preview="${key}" ${extra}></video>`;
function film(key, comparison = false) {
  const row = episodes[key];
  const title = comparison
    ? key === 'lid'
      ? t('Use the matching lid', '用配套锅盖')
      : t('Use a plate instead', '用盘子代替锅盖')
    : row.title;
  const metrics = comparison
    ? `<dl class="run-metrics">${[
        [row.score, t('Task score', '任务得分')],
        [row.calls, t('Skill calls', '技能调用')],
        [row.turns, t('Model calls', '模型调用')],
      ].map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
    : '';
  return `<article><a class="film" href="#demo-${key}">
    <div class="frame">${compactVideo(key, 'aria-hidden="true"')}${comparison ? `<span class="condition">${key === 'lid' ? t('Lid available', '锅盖可用') : t('Lid missing', '锅盖缺失')}</span>` : ''}<span class="play"></span><b>${row.time}</b></div>
    ${comparison ? '' : `<div class="byline">${row.task} &nbsp; / &nbsp; ${t('Score', '得分')} ${row.score} &nbsp; / &nbsp; ${row.calls} ${t('skill calls', '次技能调用')}</div>`}
    <h3>${title}</h3></a><p>${row.body}</p>${metrics}</article>`;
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
      <h1><img width="76" height="84" src="${base}stella.svg" alt="">STELLA</h1>
      <p class="paper-title">${t('A Benchmark and Skill Harness for <mark>Adaptive Long‑Horizon Task Planning</mark> and Execution in VLM Agents', '面向视觉语言智能体的长程任务<span><mark>自适应规划与执行</mark>评测基准及技能框架</span>')}</p>
      <div class="actions">
        <a class="watch" href="#pipeline"><span class="play"></span>${t('Compare two runs', '对比两次实验')}</a>
        <a href="#scoring">${t('Try scoring', '交互评分')} ↓</a>
        ${explore}
        ${go(base + 'pipeline/STELLA-wide' + (zh ? '-zh' : '') + '.pdf', t('Method PDF', '方法图 PDF'))}
      </div>
      ${brief}
    </section>
    <section id="pipeline" class="page">
      <div class="research-label">01　/　${t('A benchmark for context-dependent functional adaptation', '情境中的功能适应评测基准')}　·　T15</div>
      <div class="heading"><h2>${t('“Cover the pot of soup on the stove.”', '“把灶台上的汤锅盖好。”')}</h2>
      ${go(catalog('task-t15'), t('Explore T15', '查看 T15'))}</div>
      <p class="summary">${t('STELLA tests whether a robot can preserve the user’s intent by changing the object, destination or procedure as the scene demands. Here the user asks for covered soup. Compare two runs with the same instruction and seed, one with a lid and one without.',
        'STELLA 考查机器人能否根据环境约束调整使用的物品、目的地或操作流程，同时保留用户的原始意图。在这里，用户只要求盖好汤锅。两次实录使用相同的指令和随机种子，一次有锅盖，另一次没有。')}</p>
      <div class="pair">${film('lid', true)}${film('plate', true)}</div>
      <div class="note"><span>Isaac Sim · GPT-6.3 Astra + ReAct · ${t('Seed', '种子')} ${episodes.lid.seed} · ${t('Original runs · Accelerated Cycles reenactments.', '原始实验 · 按原始指令序列重演，Cycles 加速回放。')}</span>
      <a href="#scoring" class="out">${t('Why both score 1.0', '为什么都是满分')} ↓</a></div>
      <p class="takeaway-line"><strong>${t('Goal preservation', '目标保持')}</strong>
        ${t(`A plate works because it spans the pot opening. Finding and positioning it took ${episodes.plate.calls} skill calls, compared with ${episodes.lid.calls} for the lid in these two runs.`, `盘子能盖住锅口，因此可以代替锅盖。这两次实录中，找到并用盘子盖锅用了 ${episodes.plate.calls} 次技能调用，使用锅盖用了 ${episodes.lid.calls} 次。`)}</p>
      <details id="reruns" class="walkthrough"></details>
      <details id="skills" class="walkthrough">
        <summary>${t('See five key moments in the plate run', '用五个关键动作回看餐盘盖锅的过程')}</summary>
        <div class="timeline">
          <div class="plate-steps" role="group" aria-label="${t('Decisions', '决策过程')}">${steps.map(([verb, , name], i) => `<button aria-pressed="${i === 0}"><img width="80" height="45" alt="" loading="lazy" src="${home}step-${[64, 132, 138, 143, 154][i]}.webp"><span>/${verb}</span>${name}</button>`).join('')}</div>
          <div class="still"><a href="#demo-plate"><img width="864" height="486" loading="lazy" alt=""></a><p></p><div></div></div>
        </div>
      </details>
      ${taxonomy}
    </section>
    <section id="scoring" class="page">
      <div class="research-label">02　/　${t('Feasibility-aware evaluation of solution quality', '基于可行性的方案质量评估')}</div>
      <h2>${t('When does a plate earn full credit?', '盘子盖锅能拿满分吗？')}</h2>
      <p class="summary">${t('Each layout ranks outcomes according to the resources and constraints in the starting scene. Several solutions can share the top score. Keep “Use a plate” selected and switch the lid’s availability to see when substitution earns full credit.', '每种布局根据初始场景的可用资源和约束设置评分档位。多种合理方案可以同获满分。选中“用盘子”，切换锅盖的三种状态，就能看到同样用盘子盖锅，得分为什么会变化。')}</p>
      ${group(
        t('Kitchen setup', '厨房条件'),
        situations.map((s) => s.name),
      )}
      <div class="experiment">
        <img loading="lazy" width="800" height="500" alt="">
        <div><h3></h3><div class="answers"></div><div class="result" aria-live="polite"></div></div>
      </div>
      <p class="fine">${t('This interactive example assumes the chosen cover fits. STELLA checks the final scene against the layout’s scoring rules and awards the highest matching tier. A positive score counts as success. No match earns zero.', '这里假设所选物品能盖住锅口。STELLA 按当前布局的规则检查最终场景，取满足条件的最高分档。得分大于零即为成功，未满足任何分档则为零分。')}</p>
      <div class="evaluation">
        <div><strong>${t('Success rate', '成功率')}</strong>${t('Share of episodes with a positive score.', '得分大于零的任务实例占比。')}</div>
        <div><strong>${t('Task score', '任务得分')}</strong>${t('1.0 for the best feasible outcome. Some layouts also award 0.6 or 0.3.', '当前布局下最合适的结果得 1.0 分。部分布局还设有 0.6 或 0.3 分档。')}</div>
        <div><strong>${t('Efficiency', '效率')}</strong>${t('Elapsed time, skill calls and model calls are reported separately from the score.', '单独统计执行耗时、技能调用和模型调用次数，三者不影响任务得分。')}</div>
      </div>
    </section>
    ${planning}
    <section id="question" class="page decision" aria-labelledby="case-title"></section>
    <section id="worlds" class="page">
      ${horizon}
      <h3 class="split-heading">${t('Training and testing in separate homes', '训练和测试各用一套住宅')}</h3>
      <p class="summary">${t('Each home has 30 tasks. Each variant has 10 starting seeds. Switch homes to compare the two splits. Layout images are rendered in Blender Cycles.', '每套住宅包含 30 项任务，每个变体对应 10 个随机种子。切换住宅可对比两组数据。布局图由 Blender Cycles 渲染。')}</p>
      <div class="counts">${[
        [60, t('Tasks', '家务任务')],
        [549, t('Variants', '任务变体')],
        ['5,490', t('Episodes', '评测实例')],
        [2, t('Homes', '住宅场景')],
      ]
        .map(([v, k]) => '<div><b>' + v + '</b>' + k + '</div>')
        .join('')}</div>
      <div class="houses">
        <div class="model"><img loading="lazy" width="1680" height="1680" src="${home}test.webp" alt=""></div>
        <div class="house-info">
          ${group(t('Select a house', '选择住宅'), [t('Test house', '测试住宅'), t('Training house', '训练住宅')])}
          <div class="house-copy" aria-live="polite"></div>
        </div>
      </div>
    </section>
    <section class="page" id="cycles-dinner" hidden></section>
    <section id="mission-guide" class="mission-intro page">
      <div><div class="research-label">${t('Original MuJoCo demo', 'MuJoCo 原始录像')}　/　M12</div>
      <h2>${t('Planning across 12 tasks', '跨越 12 项任务的规划')}</h2>
      <p class="summary">${t('Follow a rule-based RGB-D controller through dinner preparations in MuJoCo. Its demo points are separate from the Isaac Sim benchmark scores.', '观察基于规则的 RGB-D 控制器如何在 MuJoCo 中完成晚餐准备。演示积分与 Isaac Sim 基准得分分开计算。')}</p></div>
      <a class="out" href="#mission-m12">${t('Compare three runs', '对比三次运行')} ${arrow}</a>
    </section>
    <div id="showcase-slot"></div>
    <section id="skill-library" class="page all-skills" aria-labelledby="skill-collection-title">
      ${go(catalog('contracts'), t('Browse skill definitions', '查阅技能定义'))}
    </section>
    ${method}
    <section id="gallery" class="page">
      <div class="research-label">${t('Selected episodes　/　GPT-6.3 Astra + ReAct', '实验实例　/　GPT-6.3 Astra + ReAct')}</div>
      <span id="demos" class="anchor"></span>
      <div class="heading"><h2>${t('Episode replays', '任务回放')}</h2><a href="#scores" class="out">${t('All recorded scores', '查看全部实验得分')} ↗</a></div>
      <p class="summary">${t('Cycles replays the recorded actions in the updated home. Responses, timing and scores come from the original runs. The T27 replay prioritizes recorded grasp positions.', '在新屋内重新执行原动作，用 Cycles 跟拍。回复、计时和得分沿用原始实验。T27 重演优先尝试原记录中的抓取站位。')}</p>
      <div class="filters">${group(t('Filter episodes', '筛选任务'), [t('Highlights', '精选'), t('Recordings', '全部录像'), t('Scenes', '场景预览')])}
        <label>${icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>', 18)}
        <input type="search" aria-label="${t('Search episodes', '搜索演示')}" placeholder="${t('Task or keyword', '任务编号或关键词')}"></label>
      </div>
      <div class="gallery" aria-live="polite"></div>
      <div class="pager"><button>${t('← Previous', '← 上一页')}</button><span aria-live="polite"></span><button>${t('Next →', '下一页 →')}</button></div>
    </section>
    ${results}
  </main>
  <footer><div class="page">
    ${brand}
    <div class="resources">${explore}${go(catalog('contracts'), t('Skill definitions', '技能定义'))}
    <a class="out" href="#question">${t('T07 breakfast', 'T07 早餐')} ↑</a>
    <a class="out" href="#cycles-dinner">${t('Dinner replays', '晚餐回放')} ↑</a>
    ${replay}
    ${go(base + 'catalog-audit.json', t('Catalog data', '目录数据'))}
    <a href="#project">${t('Project overview', '项目概览')} ↑</a></div>
  </div></footer>`,
);

$('#showcase-slot').replaceWith(hero);
route();
window.addEventListener('hashchange', route);
mountDecision($('#question'));
mountChapters($('#cycles-dinner')).then(() => {
  if (location.hash === '#cycles-dinner') $('#cycles-dinner').scrollIntoView({ behavior: 'instant' });
}).catch(console.warn);
mountReruns($('#reruns'));
mountStage(hero, $('#skill-library'));

const recordings = Object.entries(episodes).map(([key, row]) => ({ ...row, key }));
const scenes = previews.filter(
  (scene) => !recordings.some((run) => run.task === scene.task && run.variant === scene.variant),
);
const highlights = ['can', 'book', 'fridge'].map((key) => ({ ...episodes[key], key }));
function select(selector, paint, initial = 0) {
  const buttons = [...document.querySelectorAll(selector + ' button')];
  function set(i) {
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    paint(i);
  }
  buttons.forEach((b, i) => (b.onclick = () => set(i)));
  set(initial);
}

const figureTabs = [...document.querySelectorAll('.method-reader button')];
const requestedPanel = new URLSearchParams(location.search).get('panel');
select('.method-reader .tabs', (i) => {
  const button = figureTabs[i];
  const image = $('.method-panel img');
  image.alt = button.getAttribute('aria-label');
  image.src = $('.method-panel').href = button.dataset.image;
}, Math.max(0, figureTabs.findIndex((button) => button.dataset.panel === requestedPanel)));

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
}, new URLSearchParams(location.search).get('house') === 'train' ? 1 : 0);

// Preserve the reader's hypothetical choice when switching languages.
const scoringParams = new URLSearchParams(location.search);
let choice = scoringParams.get('cover') || 'plate';
let kitchen;
select('#scoring .tabs', (i) => {
  const s = situations[i];
  kitchen = s.variant;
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
}, Math.max(0, situations.findIndex((s) => s.variant === scoringParams.get('kitchen'))));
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

const targets = [...document.querySelectorAll('main > section[id]')];
const links = [...document.querySelectorAll('#links a')];
let active = '';
function onScroll() {
  const position = window.scrollY;
  const maximum = document.documentElement.scrollHeight - innerHeight;
  const id =
    position >= maximum - 5
      ? targets.at(-1).id
      : targets.findLast((node) => !node.hidden && node.getBoundingClientRect().top <= innerHeight * 0.32)?.id || 'project';
  if (id !== active) {
    active = id;
    const navId = {
      'skill-library': 'skill-graph', question: 'planning',
      'cycles-dinner': 'worlds', 'mission-guide': 'worlds', overview: 'worlds',
    }[id] || id;
    links.forEach((a) =>
      a.hash === '#' + navId ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'),
    );
  }
  const stageBox = hero.getBoundingClientRect();
  document.body.classList.toggle('reading', stageBox.top > 68 || stageBox.bottom < 100);
  $('.progress').style.transform = 'scaleX(' + (maximum ? position / maximum : 0) + ')';
}
$('.language').addEventListener('click', () => {
  const link = $('.language');
  link.hash = active === 'pipeline' && $('#reruns').open ? '#reruns' : '#' + active;
  const params = new URLSearchParams();
  if (active === 'worlds' && $('#worlds .tabs button:last-child').getAttribute('aria-pressed') === 'true') {
    params.set('house', 'train');
  }
  if (active === 'method' && $('.method-reader').offsetWidth) {
    params.set('panel', $('.method-reader [aria-pressed=true]').dataset.panel);
  }
  if (active === 'scoring') {
    params.set('kitchen', kitchen);
    params.set('cover', choice);
  }
  link.search = params.toString();
});
new ResizeObserver(onScroll).observe($('main'));
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
onScroll();
