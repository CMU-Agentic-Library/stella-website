import { mountComparisons } from './compare.js?v=clips-1';
import { brief, horizon, method, results } from './research.js?v=decision-1';
import { mountReruns, heatingReference, breakfastComparison, highlights } from './paired.js?v=detail-1';
import { mountStage } from './stage.js?v=detail-1';
import { mountDecision } from './decision.js?v=adaptation-1';
import { zh, t, base, home, scene, catalog, episodes, steps, situations, substitutions } from './content.js?v=types-1';
import { setupFilms } from './player.js?v=steaming-1';

const $ = (selector) => document.querySelector(selector);
const icon = (path, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${path}</svg>`;
const arrow = icon('<path d="M4 20 20 4M6 4h14v14"/>', 16);
const brand = `<a href="#project" class="brand"><img src="${home}star.svg" width="35" height="35" alt="">STELLA</a>`;
const sections = [
  ['project', t('Overview', '概览')],
  ['method', t('Method', '方法')],
  ['pipeline', t('Adaptation', '适应能力')],
  ['scoring', t('Scoring', '评分')],
  ['planning', t('Paired tasks', '配对评估')],
  ['gallery', t('Replays', '回放')],
  ['worlds', t('Scenes', '场景')],
  ['skill-library', t('Skills', '技能')],
  ['results', t('Results', '结果')],
];
const replay = `<a href="#overview" class="out">${t('Dinner replay', '晚餐演示')} ↑</a>`;
const navLinks = sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
const go = (href, label) => `<a class="out" href="${href}">${label} ${arrow}</a>`;
const floorPlans = [
  {
    id: 'test', label: t('Test house', '测试住宅'), alt: t('Test house cutaway', '测试住宅剖视图'),
    counts: [30, 249, 574, '2,490'], link: go(catalog(), t('Test catalog', '测试任务库')),
  },
  {
    id: 'train', label: t('Training house', '训练住宅'), alt: t('Training house cutaway', '训练住宅剖视图'),
    counts: [30, 300, 670, '3,000'], link: go('training/#tasks', t('Training catalog', '训练任务库')),
  },
  {
    id: 'office', label: t('Office', '办公室'),
    alt: t('Zeno AI office cutaway with workspaces and robot demonstration stations', '芝诺机器人办公室剖视图，含办公区和机器人展示区'),
    // Illustrative only. Keep these figures separate from the two benchmark homes.
    counts: [128, '1,536', '6,144', '184,320'],
  },
];
const group = (name, labels) =>
  `<div role="group" aria-label="${name}" class="tabs">${labels
    .map((text, i) => `<button type="button" aria-pressed="${i === 0}">${text}</button>`)
    .join('')}</div>`;
const hero = $('.hero');
const taxonomy = `
      <div class="adaptation-summary" id="substitution">
        <h2>${t('When should a robot switch plans?', '什么时候需要改变方案？')}</h2>
        <p>${t('An object can be missing, in use, too small, or easy to confuse with an unusable lookalike. Sometimes the object is right but its destination is occupied. The agent has to recognize the constraint and decide what can change without losing the goal.',
          '首选物品可能缺失、被占用、尺寸不合适，也可能有外观相似却无法使用的物品。还有些时候，物品选对了，放置位置却被占用。智能体需要识别限制，判断怎样调整方案才能满足用户的要求。')}</p>
        <nav class="type-gallery" aria-label="${t('Substitution types', '替换类型')}">${substitutions.map(([path, shot, title, example, slug, count]) =>
          `<a href="catalog.html?substitution=${slug}#tasks">
            <img loading="lazy" width="320" height="180" alt="${example}" src="${home}pairs/${path}/${shot}.webp">
            <strong>${title} ${arrow}</strong>
            <span>${t(count + ' tasks', count + ' 个任务')}</span>
          </a>`
        ).join('')}</nav>
      </div>
`;

const collections = [
  ['Control', 33, t('Control', '对照组'),
    t('The preferred option is available.', '首选方案可直接使用。')],
  ['Task-Level', 112, t('Task-Level Adaptation', '任务级适应'),
    t('Reconsider the object, destination or procedure.', '根据场景重新选择物品、目的地或操作流程。')],
  ['Action + Task', 104, t('Action + Task', '动作 + 任务'),
    t('Make that choice and work around a physical obstacle.', '做出同样的选择，还要解决抓取或放置等操作障碍。')],
];

const clipControls = (label) => `
            <div class="clip-controls" role="group" aria-label="${label}">
              <button type="button" class="play-pair">${t('Play both', '同步播放')}</button>
              <button type="button" class="reset-pair" hidden>${t('Scene views', '初始画面')}</button>
              <div>
                <input type="range" min="0" max="10" step="0.01" value="0" aria-label="${t('Both videos', '两段视频的播放进度')}" hidden>
                <output hidden aria-live="off"></output>
              </div>
            </div>`;

const planning = `
    <section id="planning" class="page">
      <div class="research-label">03　/　${t('Paired evaluation of semantic adaptation and physical recovery', '语义适应与物理恢复的配对评估')}</div>
      <h2>${t('What changes when a grasp or placement is blocked?', '抓取或放置受阻时，机器人如何应对？')}</h2>
      <p class="summary">${t('Each of the 96 test pairs keeps the same goal and the same planning decision. Both scenes test task-level adaptation. The second also tests action-level recovery by adding a physical obstacle.',
        '测试集有 96 对变体，每对的目标和规划决策都相同。两个场景都考查任务级适应，第二个场景还增加一道操作障碍，考查动作层恢复。')}</p>
      <div class="paired-cases">
        <article class="matched-example" data-comparison="plate">
          <div>
            <h3>${t('Grasping a plate', '抓起盘子')}</h3>
            <p>${t('The lid is missing in both scenes. Can the robot grip a plate to cover the pot?', '两个场景都缺少锅盖。机器人能拿起盘子盖住锅吗？')}</p>
            ${clipControls(t('Plate comparison', '拿盘子对比'))}
            <div class="pair-clips">
              <a href="#demo-plate" data-start="${episodes.plate.cues[0][0]}">${t('Astra’s choice', 'Astra 的选择')} ↗</a>
              <a href="#demo-plate" data-start="${steps[1][4]}">${t('Astra’s grasp', 'Astra 的抓取')} ↗</a>
            </div>
          </div>
          <div class="matched-layouts">
            <a href="catalog.html?layout=no_lid__pair#t15-no_lid">
              <strong>${collections[1][2]} ↗</strong>
              <span class="pair-view"><img loading="lazy" alt="" src="${home}pairs/t15/no_lid/pair_2_find_plate_dining_cabinet.webp"></span>
              <p>${t('The rim overhangs the table. The gripper can reach underneath.', '盘子伸出桌边，夹爪可以直接夹住盘沿。')}</p>
            </a>
            <a href="catalog.html?layout=no_lid__pair_act#t15-no_lid_act">
              <strong>${collections[2][2]} ↗</strong>
              <span class="pair-view"><img loading="lazy" alt="" src="${home}pairs/t15/no_lid_act/pair_act_2_find_plate_dining_cabinet.webp"></span>
              <p>${t('The whole plate rests on the table. Slide it to the edge before grasping it.', '盘子完全在桌面上，需要先把它移到边缘才能夹住。')}</p>
            </a>
          </div>
        </article>
        <article class="matched-example book-placement" data-comparison="book">
          <div>
            <h3>${t('Placing a book', '放下书本')}</h3>
            <p>${t('The guest was reading while watching TV. In both scenes, bring the book from the TV stand to the breakfast table.', '客人说看电视时读过这本书。两次都要找到电视柜上的书，送到早餐桌上。')}</p>
            ${clipControls(t('Book comparison', '放书对比'))}
          </div>
          <div class="matched-layouts">
            <a href="catalog.html?layout=which_book__living#t01-which_book">
              <strong>${collections[1][2]} ↗</strong>
              <span class="pair-view"><img loading="lazy" alt="" src="${home}pairs/t01/which_book/living_3_goal_dining_table_2_top.webp"></span>
              <p>${t('There is room for the book on the breakfast table.', '餐桌上有空位，可以直接放下书。')}</p>
            </a>
            <a href="catalog.html?layout=which_book__living_act#t01-which_book_act">
              <strong>${collections[2][2]} ↗</strong>
              <span class="pair-view"><img loading="lazy" alt="" src="${home}pairs/t01/which_book_act/living_act_4_goal_dining_table_2_top.webp"></span>
              <p>${t('A can occupies that spot. Move it aside before putting down the book.', '易拉罐占住了放书的位置，需要先把它挪开。')}</p>
            </a>
          </div>
        </article>
      </div>
      <p class="pair-note">${t('Unscored Isaac Sim demonstrations rendered in Blender Cycles. Both plate clips use assisted holding after contact. The book clips use unassisted grasps. Each starts near the work area, with travel cut and playback speed adjusted.', '局部动作由 Isaac Sim 执行、Blender Cycles 渲染，不计分。两段拿盘子演示在夹爪接触后启用抓持辅助，放书组全程无辅助。机器人从操作区附近开始，片段略去途中移动，并调整了播放速度。')}</p>
      <nav class="collection-links" aria-label="${t('Browse test variants by category', '按类别浏览测试变体')}">
        ${collections.map(([key, count, label, description]) => `
          <a href="catalog.html?category=${encodeURIComponent(key)}#tasks">
            <strong>${label} ↗</strong>
            <span>${description}</span>
            <small>${t('Browse ' + count + ' variants', '查看 ' + count + ' 个变体')}</small>
          </a>`).join('')}
      </nav>
    </section>`;

const explore = go(catalog(), t('Task explorer', '任务库'));
const route = () => {
  const aliases = { '#metrics':'#scoring', '#adaptation':'#planning', '#archive':'#gallery', '#reruns':'#run-lid', '#cycles-dinner':'#overview', '#mission-guide':'#overview', '#m12-views':'#overview' };
  if (aliases[location.hash]) history.replaceState(history.state, '', aliases[location.hash]);
  // Preserve published catalog links, including the variant, layout and language.
  if (
    /^#(tasks$|task-|t\d\d-|contracts$|contract_|skills-|taxonomy-|figure-|scoring-guide|route-length|twin-guide|variants-and-seeds|dataset-switch)/i.test(
      location.hash,
    )
  ) {
    const target = location.hash.startsWith('#figure-') ? 'method.html' : catalog(location.hash.slice(1)).split('#')[0];
    location.replace(target + location.search + location.hash);
    return;
  }
  if (location.hash === '#skills') $(location.hash).open = true;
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
      <a class="m12-entry" href="#gallery"><span class="play"></span><span>${t('Astra runs', 'Astra 实测')}</span><b>Astra</b></a><a class="language" lang="${zh ? 'en' : 'zh-CN'}">${t('中文', 'EN')}</a><a class="jump" href="#project">${t('Project', '项目介绍')} ↓</a><button id="motion"></button>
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
    ${comparison ? '' : `<div class="byline">${t('Score', '得分')} ${row.score} &nbsp; / &nbsp; ${row.calls} ${t('skill calls', '次技能调用')}</div>`}
    <h3>${title}</h3></a><p>${row.body}</p>${metrics}</article>`;
}
hero.insertAdjacentHTML(
  'afterend',
  `
  <main>
    <div id="showcase-slot"></div>
    <section class="page project" id="project">
      <h1><img width="76" height="84" src="${base}stella.svg" alt="">STELLA</h1>
      <p class="paper-title">${t('A Benchmark and Skill Harness for <mark>Adaptive Long‑Horizon Task Planning</mark> and Execution in VLM Agents', '面向视觉语言智能体的长程任务<span><mark>自适应规划与执行</mark>评测基准及技能框架</span>')}</p>
      <div class="release-links">
        <button type="button" disabled>
          ${icon('<path d="M6 3h8l5 5v13H6z M14 3v5h5 M9 12h7 M9 16h5"/>', 19)}
          ${t('Paper', '论文')} <small>${t('Coming soon', '即将发布')}</small>
        </button>
        <button type="button" disabled>
          ${icon('<path d="M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16"/>', 19)}
          ${t('Code', '代码')} <small>${t('Coming soon', '即将开源')}</small>
        </button>
      </div>
      <div class="actions">
        <a class="watch" href="#pipeline"><span class="play"></span>${t('Compare two runs', '对比两次实验')}</a>
        <a href="#scoring">${t('Try scoring', '交互评分')} ↓</a>
        ${explore}
        ${go(base + 'pipeline/STELLA-overview.pdf?v=decision-1', t('Method PDF', '方法图 PDF'))}
      </div>
      ${brief}
    </section>
    ${method}
    <section id="pipeline" class="page">
      <div class="research-label">01　/　${t('A benchmark for context-dependent functional adaptation', '情境中的功能适应评测基准')}</div>
      ${taxonomy}
      <div class="substitution-title">${t('Object Substitution', '物品替换')} <span>${t('Lid → Plate', '锅盖 → 盘子')}</span></div>
      <div class="heading"><h3>${t('“Cover the pot of soup on the stove.”', '“把灶台上的汤锅盖好。”')}</h3>
      ${go(catalog('task-t15'), t('Explore task variants', '查看任务变体'))}</div>
      <div class="pair">${film('lid', true)}${film('plate', true)}</div>
      <div class="note"><span>Isaac Sim · GPT-6.3 Astra + ReAct · ${t('Accelerated replay in Blender Cycles', 'Blender Cycles 加速重演')}</span>
      <a href="#scoring" class="out">${t('Why both score 1.0', '为什么都是满分')} ↓</a></div>
      <p class="takeaway-line"><strong>${t('Goal preservation', '任务目标')}</strong>
        ${t(`Both runs ended with the pot covered. The plate run took ${episodes.plate.calls} skill calls, compared with ${episodes.lid.calls} for the lid.`, `两次都盖住了锅口。用盘子的那次调用了 ${episodes.plate.calls} 次技能，用锅盖的那次调用了 ${episodes.lid.calls} 次。`)}</p>
      <details id="skills" class="walkthrough">
        <summary>${t('Five steps from the plate run', '盘子盖锅的五个关键动作')}</summary>
        <div class="timeline">
          <div class="plate-steps" role="group" aria-label="${t('Decisions', '决策过程')}">${steps.map(([verb, , name], i) => `<button aria-pressed="${i === 0}"><img width="80" height="45" alt="" loading="lazy" src="${home}step-${[64, 132, 138, 143, 154][i]}.webp"><span>/${verb}</span>${name}</button>`).join('')}</div>
          <div class="still"><a href="#demo-plate"><img width="864" height="486" loading="lazy" alt=""></a><p></p><div></div></div>
        </div>
      </details>
      <div class="procedure" id="question">
        <div class="substitution-title">${t('Procedure Substitution', '流程替换')} <span>${t('Microwave → Steamer', '微波炉 → 蒸锅')}</span></div>
        <div class="heading"><h3>${t('“Please heat up the food in the bowl and bring it to the dining table.”', '“请把碗里的食物加热后送到餐桌上。”')}</h3>
          ${go(catalog('task-t07'), t('Explore task variants', '查看任务变体'))}</div>
        <div class="decision" role="group" aria-labelledby="case-title"></div>
        ${heatingReference}
      </div>
    </section>
    <section id="scoring" class="page">
      <div class="research-label">02　/　${t('Feasibility-aware evaluation of solution quality', '基于可行性的方案质量评估')}</div>
      <h2>${t('When does a plate earn full credit?', '用盘子盖锅，什么时候能得满分？')}</h2>
      <p class="summary">${t('Keep “Use a plate” selected and switch between the three scenes. In the third, the only lid is already covering a pot of stew.', '选中“用盘子”，切换下面三种场景，比较得分。第三种场景里，唯一的锅盖正盖着另一锅炖菜。')}</p>
      ${group(
        t('Kitchen setup', '厨房条件'),
        situations.map((s) => s.name),
      )}
      <div class="experiment">
        <img loading="lazy" width="800" height="500" alt="">
        <div><h3></h3><div class="answers"></div><div class="result" aria-live="polite"></div></div>
      </div>
      <p class="fine">${t('This example assumes the cover fits. Each layout has its own scoring rules, and several solutions can earn full credit. The evaluator awards the highest tier the final state satisfies, or zero if none apply.', '这里假设所选物品能盖住锅口。每种布局都有自己的评分规则，多种方案可以同获满分。评估器根据最终状态取符合条件的最高分，未达到任何一档则记零分。')}</p>
      <div class="evaluation">
        <div><strong>${t('Success rate ↑', '成功率 ↑')}</strong>${t('Share of episodes that earn a positive score, including partial credit.', '得分大于零的任务实例占比，部分得分也算成功。')}</div>
        <div><strong>${t('Task score ↑', '任务得分 ↑')}</strong>${t('Mean across all episodes, including failures. The best feasible outcome earns 1.0, partial credit is 0.6 or 0.3, and failure earns 0.', '所有任务实例的平均分，包含失败。最佳可行结果得 1.0 分，部分达成得 0.6 或 0.3 分，失败得 0 分。')}</div>
        <div><strong>${t('Efficiency ↓', '效率指标 ↓')}</strong>${t('Median time in seconds per episode. Skill calls and VLM calls are each averaged over episodes.', '耗时取各局的中位数，单位为秒。技能调用次数和模型调用次数分别取每局平均值。')}</div>
      </div>
      ${breakfastComparison}
    </section>
    ${planning}
    <section id="gallery" class="page">
      <div class="research-label">Isaac Sim　/　GPT-6.3 Astra + ReAct</div>
      <span id="demos" class="anchor"></span>
      <h2>${t('Astra in action', 'Astra 实测')}</h2>
      <p class="summary">${t('Pick a highlight or explore all nine runs. Each turn shows Astra’s response and the three camera views it received. The two pot-covering runs here were recorded separately from the opening comparison.', '从精选案例或下方九次实验中挑选一局，逐轮查看 Astra 的三个相机视角和公开回复。这里的两次盖锅实验与第一节的演示分别录制。')}</p>
      ${highlights}
      <div id="latest"></div>
    </section>
    <section id="worlds" class="page">
      ${horizon}
      <h3 class="split-heading" id="floor-plans">${t('Homes and office', '住宅与办公室')}</h3>
      <p class="summary">${t('The benchmark covers two homes with different floor plans. Each has 30 tasks and ten initial configurations per variant.', '评测涵盖训练屋和测试屋两种户型。每套住宅有 30 项任务，每个变体有 10 组初始条件。')}</p>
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
          ${group(t('Select a floor plan', '选择平面图'), floorPlans.map((plan) => plan.label))}
          <div class="house-copy" aria-live="polite"></div>
        </div>
      </div>
    </section>
    <section id="skill-library" class="page all-skills" aria-labelledby="skill-collection-title">
      ${go(catalog('contracts'), t('Browse skill definitions', '查阅技能定义'))}
    </section>
    ${results}
  </main>
  <footer><div class="page">
    ${brand}
    <div class="resources">${explore}${go(catalog('contracts'), t('Skill definitions', '技能定义'))}
    <a class="out" href="#question">${t('Heating breakfast', '加热早餐')} ↑</a>
    ${replay}
    ${go(base + 'catalog-audit.json?v=paper-75', t('Catalog data', '目录数据'))}
    <a href="#project">${t('Project overview', '项目概览')} ↑</a></div>
  </div></footer>`,
);

$('#showcase-slot').replaceWith(hero);
route();
window.addEventListener('hashchange', route);
mountDecision($('#question .decision'));
mountReruns($('#latest'), route);
mountStage(hero, $('#skill-library'));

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

setupFilms();
mountComparisons();

const requestedHouse = new URLSearchParams(location.search).get('house');
let selectedHouse;
select('#worlds .tabs', (i) => {
  const plan = floorPlans[i];
  selectedHouse = plan.id;
  const image = $('#worlds .model img');
  image.src = home + plan.id + '.webp';
  image.alt = plan.alt;
  const labels = [
    t('Tasks', '任务'),
    t('Variants', '变体'),
    t('Layouts', '预设布局'),
    t('Episodes', '任务实例'),
  ];
  const office = plan.id === 'office';
  const description = office
    ? t('This office combines a robot-run shop, bakery and parcel sorting station. The figures below are illustrative and excluded from the benchmark.',
        '办公室内设机器人零售店、面包房和快递分拣站。下方数据仅作示例，不计入住宅评测。')
    : t('Object locations and robot starting positions vary across episodes.', '不同任务实例中，物品的位置和机器人的起点会发生变化。');
  $('.house-copy').innerHTML =
    `<p>${description}</p>
    <dl>${plan.counts.map((v, j) => `<div><dt>${labels[j]}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${office ? go(image.src, t('View full floor plan', '查看完整平面图')) : plan.link}`;
}, Math.max(0, floorPlans.findIndex((plan) => plan.id === requestedHouse)));

// Preserve the reader's hypothetical choice when switching languages.
const scoringParams = new URLSearchParams(location.search);
let choice = scoringParams.get('cover') || 'plate';
let kitchen;
select('#scoring .tabs', (i) => {
  const s = situations[i];
  kitchen = s.variant;
  const pic = $('.experiment img');
  pic.src = scene('t15/' + s.variant + '/' + s.image) + '?v=en-figures-1';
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
      'skill-graph': 'skill-library',
      overview: 'project',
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
  link.hash = active === 'gallery' ? '#run-' + $('#latest').dataset.run :
    active === 'pipeline' && $('#question').getBoundingClientRect().top < innerHeight * .32 ? '#question' :
    active === 'skill-graph' ? '#graph-' + $('.skills-view').dataset.verb : '#' + active;
  const params = new URLSearchParams();
  if (active === 'worlds' && selectedHouse !== 'test') {
    params.set('house', selectedHouse);
    link.hash = '#floor-plans';
  }
  if (active === 'method' && $('.method-reader').offsetWidth) {
    params.set('panel', $('.method-reader [aria-pressed=true]').dataset.panel);
  }
  if (active === 'scoring') {
    params.set('kitchen', kitchen);
    params.set('cover', choice);
  }
  link.search = params.toString();
}, { capture: true });
new ResizeObserver(onScroll).observe($('main'));
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
onScroll();
