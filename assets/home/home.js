import { brief, horizon, method, results } from './research.js?v=kitchen-graph-1';
import { mountReruns } from './paired.js?v=paper-75';
import { mountStage } from './stage.js?v=kitchen-graph-1';
import { mountDecision } from './decision.js?v=kitchen-graph-1';
import { zh, t, base, home, scene, catalog, episodes, steps, situations, substitutions } from './content.js?v=paper-75';
import { setupFilms } from './player.js?v=paper-75';

const $ = (selector) => document.querySelector(selector);
const icon = (path, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${path}</svg>`;
const arrow = icon('<path d="M4 20 20 4M6 4h14v14"/>', 16);
const brand = `<a href="#project" class="brand"><img src="${home}star.svg" width="35" height="35" alt="">STELLA</a>`;
const sections = [
  ['project', t('Overview', '概览')],
  ['pipeline', t('Adaptation', '适应能力')],
  ['scoring', t('Scoring', '评分')],
  ['planning', t('Paired tasks', '配对评估')],
  ['gallery', t('Replays', '回放')],
  ['worlds', t('Homes', '住宅')],
  ['skill-library', t('Skills', '技能')],
  ['method', t('Method', '方法')],
  ['results', t('Results', '结果')],
];
const replay = `<a href="#overview" class="out">${t('Dinner replay', '晚餐演示')} ↑</a>`;
const navLinks = sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
const go = (href, label) => `<a class="out" href="${href}">${label} ${arrow}</a>`;
const group = (name, labels) =>
  `<div role="group" aria-label="${name}" class="tabs">${labels
    .map((text, i) => `<button type="button" aria-pressed="${i === 0}">${text}</button>`)
    .join('')}</div>`;
const hero = $('.hero');
const taxonomy = `
      <div class="adaptation-summary" id="substitution">
        <h3>${t('When should a robot switch plans?', '什么时候需要改变方案？')}</h3>
        <p>${t('An object can be missing, in use, too small, or easy to confuse with an unusable lookalike. Sometimes the object is right but its destination is occupied. The agent has to recognize the constraint and decide what can change without losing the goal.',
          '首选物品可能缺失、被占用、尺寸不合适，也可能有外观相似却无法使用的物品。还有些时候，物品选对了，放置位置却被占用。智能体需要识别限制，判断怎样调整方案才能满足用户的要求。')}</p>
        <nav aria-label="${t('Substitution types', '替换类型')}">${substitutions.map(([path, , title]) =>
          `<a href="${catalog(path.replace('/', '-'))}">${title} ↗</a>`
        ).join('')}</nav>
      </div>
`;

const planning = `
    <section id="planning" class="page">
      <div class="research-label">03　/　${t('Paired evaluation of semantic adaptation and physical recovery', '语义适应与物理恢复的配对评估')}</div>
      <h2>${t('Changing the plan and carrying it out', '从调整计划到完成操作')}</h2>
      <p class="summary">${t('We pair tasks that require the same decision and add a physical obstacle to one version. This lets us ask two questions separately. Did the agent choose a workable plan? Could it carry out that plan when a grasp or placement became difficult?',
        '每对任务都要求智能体做出相同的规划决策，其中一个变体额外设置了操作障碍。这样就能分别观察智能体能否选出可行的方案，以及抓取或放置受阻时能否把方案执行下去。')}</p>
      <div class="matched-example">
        <div class="matched-layouts">
          <a href="catalog.html?layout=no_lid#t15-no_lid">
            <img loading="lazy" alt="" src="${scene('t15/no_lid/2_find_plate_counter_a')}">
            <strong>${t('Task-Level Adaptation', '任务层适应')} ↗</strong>
            <p>${t('The plate extends over the edge of the counter. The gripper can reach under the rim.', '盘沿伸出台面，夹爪可以直接从下方夹住盘子。')}</p>
          </a>
          <a href="catalog.html?layout=no_lid_act#t15-no_lid_act">
            <img loading="lazy" alt="" src="${scene('t15/no_lid_act/2_find_plate_counter_a')}">
            <strong>${t('Action + Task', '动作与任务复合')} ↗</strong>
            <p>${t('The plate rests entirely on the counter. The robot slides it to the edge first.', '盘子完全放在台面上。机器人得先把它推到边缘，给夹爪留出空间。')}</p>
          </a>
        </div>
        <p class="fine">${t('Both scenes lack a lid. Moving the plate away from the counter edge changes how the robot can grasp it.', '两个场景都没有锅盖。盘子离台沿的距离决定了机器人能否直接抓起它。')}</p>
      </div>
      <h3>${t('From decision to action', '从决策到动作')}</h3>
      <div class="levels">
        <a href="#demo-plate" data-start="${episodes.plate.cues[0][0]}">
          <img loading="lazy" alt="" src="${home}step-132.webp">
          <div><h3>${t('Task-level Adaptation', '任务层适应')}</h3>
          <p>${t('After checking the cover skill, the agent chooses a plate to stand in for the missing lid.', '找不到锅盖，智能体查阅了盖锅技能的说明，决定用盘子。')}</p>
          <span>${t('Watch the choice', '查看替换决策')} ↗</span></div>
        </a>
        <a href="#demo-plate" data-start="${steps[1][4]}">
          <img loading="lazy" alt="" src="${home}step-138.webp">
          <div><h3>${t('Action-level Recovery', '动作层恢复')}</h3>
          <p>${t('The robot slides the plate toward the edge until the gripper can fit under the rim.', '机器人把盘子往外推，直到夹爪能伸到盘沿下方。')}</p>
          <span>${t('Watch the grasp', '查看抓取过程')} ↗</span></div>
        </a>
      </div>
      <p class="adaptation-note">${t(
        `A <a href="${catalog('t01-overhang_ready')}">control</a> keeps the preferred option available. <a href="${catalog('t01-which_book')}">Task-level adaptation</a> requires the agent to reconsider the object, destination or procedure. An <a href="${catalog('t01-which_book_act')}">action + task</a> variant adds a physical prerequisite while keeping that decision the same.`,
        `<a href="${catalog('t01-overhang_ready')}">对照组</a>保留可用的首选方案。<a href="${catalog('t01-which_book')}">任务层适应</a>要求智能体重新选择物品、目的地或操作流程。<a href="${catalog('t01-which_book_act')}">动作与任务结合</a>的变体保留同一决策，同时增加一道必须先解决的操作障碍。`
      )}</p>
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
      <div class="actions">
        <a class="watch" href="#pipeline"><span class="play"></span>${t('Compare two runs', '对比两次实验')}</a>
        <a href="#scoring">${t('Try scoring', '交互评分')} ↓</a>
        ${explore}
        ${go(base + 'pipeline/STELLA-wide' + (zh ? '-zh' : '') + '.pdf?v=paper-75', t('Method PDF', '方法图 PDF'))}
      </div>
      ${brief}
    </section>
    <section id="pipeline" class="page">
      <div class="research-label">01　/　${t('A benchmark for context-dependent functional adaptation', '情境中的功能适应评测基准')}</div>
      <div class="heading"><h2>${t('“Cover the pot of soup on the stove.”', '“把灶台上的汤锅盖好。”')}</h2>
      ${go(catalog('task-t15'), t('Explore task variants', '查看任务变体'))}</div>
      <p class="summary">${t('A household request often specifies the outcome and leaves the means open. Here the goal is to keep the soup covered. When the lid is missing, the agent must find another object wide enough to span the pot.',
        '日常指令往往只说明想要的结果，具体做法留给机器人决定。这里，用户希望汤锅盖好。找不到锅盖时，智能体需要另找一件足够宽、能盖住锅口的物品。')}</p>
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
      ${taxonomy}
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
    </section>
    ${planning}
    <section id="question" class="page decision" aria-labelledby="case-title"></section>
    <section id="gallery" class="page">
      <div class="research-label">Isaac Sim　/　GPT-6.3 Astra + ReAct</div>
      <span id="demos" class="anchor"></span>
      <h2>${t('Astra in action', 'Astra 实测')}</h2>
      <p class="summary">${t('Explore nine independent runs. Each turn pairs Astra’s response with its camera inputs. These runs are separate from the two videos above.', '逐轮查看 Astra 收到的相机画面和公开回复。这 9 局实验与上方的两段盖锅演示分别录制。')}</p>
      <div id="latest"></div>
    </section>
    <section id="worlds" class="page">
      ${horizon}
      <h3 class="split-heading">${t('Training and test homes', '训练屋与测试屋')}</h3>
      <p class="summary">${t('The training and test homes have different floor plans. Each contains 30 tasks, with ten initial configurations per variant.', '训练屋与测试屋采用不同的户型。每套住宅各有 30 项任务，每个变体有 10 组初始条件。')}</p>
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
    <section id="skill-library" class="page all-skills" aria-labelledby="skill-collection-title">
      ${go(catalog('contracts'), t('Browse skill definitions', '查阅技能定义'))}
    </section>
    ${method}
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
mountDecision($('#question'));
mountReruns($('#latest'));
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
    `<p>${t('Object locations and robot starting positions vary across episodes.', '不同任务实例中，物品的位置和机器人的起点会发生变化。')}</p>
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
      'skill-graph': 'skill-library', question: 'planning',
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
    active === 'skill-graph' ? '#graph-' + $('.skills-view').dataset.verb : '#' + active;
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
}, { capture: true });
new ResizeObserver(onScroll).observe($('main'));
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
onScroll();
