import { base, t, zh } from './content.js?v=meals-v1';

const contributions = [
  ['pipeline', t('Context-dependent functional adaptation', '情境中的功能适应'),
    t('Objects, destinations and procedures', '物品、目的地与操作流程')],
  ['scoring', t('Feasibility-aware evaluation', '基于可行性的方案评估'),
    t('How the same choice earns different scores', '同一选择在不同场景中的得分')],
  ['planning', t('Paired evaluation of semantic adaptation and physical recovery', '语义适应与物理恢复的配对评估'),
    t('A comparison of 96 test pairs', '96 对测试变体')],
];

export const brief = `
  <div class="brief">
    <div class="brief-copy">
      <h2>TL;DR</h2>
      <p><strong>${t('STELLA tests when and how embodied VLM agents change their plans to carry out a user’s request.',
        'STELLA 评测具身视觉语言智能体能否根据实际情况调整计划，完成用户交代的任务。')}</strong></p>
      <p>${t('The benchmark includes <a href="#worlds">5,490 simulated episodes</a> of long-horizon mobile manipulation and <a href="#skill-graph">43 executable robot skills</a>. For <a href="#planning">96 pairs of variants</a> in the test set, we keep the planning problem fixed and add a physical obstacle to one variant.',
        '围绕长程移动操作，我们设计了 <a href="#worlds">5,490 个仿真任务实例</a>，提供 <a href="#skill-graph">43 项可执行的机器人技能</a>。测试集中有 <a href="#planning">96 对变体</a>。每对考查同一个规划问题，其中一个变体多了一道操作障碍。')}</p>
      <p>${t('In T15, covering the pot with a plate earns 1.0 when the lid is missing and 0.6 when the matching lid sits beside the pot.',
        '以 T15 为例，同样是用盘子盖锅，场景里没有锅盖时得 1.0 分，配套的锅盖就在锅边时得 0.6 分。')}</p>
    </div>
    <a class="brief-demo" href="#run-breakfast">
      <img src="${base}hero/kitchen-island.webp?v=meals-v1" width="1920" height="1080" fetchpriority="high"
        alt="${t('MALO reaches for the oatmeal on the kitchen island.', 'MALO 伸手去拿厨房岛台上的燕麦粥。')}">
      <span><i class="play"></i>${t('Heating breakfast', '加热早餐')} <small>T07</small></span>
    </a>
  </div>
  <nav class="contribution-index" aria-label="${t('Research contributions', '研究贡献')}">
    ${contributions.map(([id, title, note], i) => `<a href="#${id}"><span>0${i + 1}</span><div>${title}<small>${note}</small></div></a>`).join('')}
  </nav>`;

export const horizon = `
  <div class="research-label">${t('Benchmark environments', '评测环境')}</div>
  <h2>${t('Long-horizon tasks across rooms', '跨房间的长程任务')}</h2>
  <p class="summary">${t('In the original T24 run, the robot searches the kitchen and two dining tables, picks up an apple and takes it to the study. Only part of the home is visible at each step, so the agent needs to remember where it has already looked.',
    '在 T24 的原始实验中，机器人找遍厨房和两张餐桌，选了一颗苹果送到书房。每次只能看到家里的一小部分，智能体得记住哪些地方已经找过。')}</p>
  <div class="horizon-links">
    <a href="#run-snack">${t('T24 · Snack rerun', 'T24 · 送点心复测')} ↗</a>
    <a href="#demo-plate" data-start="91.033">${t('T15 · Find a plate', 'T15 · 寻找盘子')} ↗</a>
    <a href="#cycles-dinner">${t('12 independent Isaac Sim tasks', '12 项独立的 Isaac Sim 任务')} ↓</a>
    <a href="#overview">${t('Continuous MuJoCo mission', 'MuJoCo 连续任务')} ↓</a>
  </div>`;

const panels = [
  ['homes', t('Build scenes', '构建场景'), t('Vary the layout and starting conditions while keeping the task goal fixed.', '固定任务目标，改变布局与初始状态。')],
  ['skills', t('Define skills', '定义技能'), t('A contract specifies the inputs, preconditions and effects of a robot action.', '用技能契约规定输入、执行前提和动作效果。')],
  ['plan', t('Plan and act', '规划与执行'), t('The VLM selects a skill and its arguments, observes the outcome and revises the plan.', '视觉语言模型选择技能和参数，观察执行结果，再调整计划。')],
  ['score', t('Evaluate', '评估结果'), t('Check the final state against the layout’s scoring tiers. Track time and calls separately.', '根据当前布局的评分条件检查终态，另行统计耗时和调用次数。')],
];
const diagram = base + 'pipeline/' + (zh ? 'zh' : 'en');

export const method = `
  <section class="page" id="method" aria-labelledby="method-title">
    <div class="research-label">${t('Method', '方法')}</div>
    <div class="heading"><h2 id="method-title">${t('How STELLA works', '评测流程')}</h2>
      <a class="out" href="${base}pipeline/STELLA-wide${zh ? '-zh' : ''}.pdf">${t('Method PDF', '方法图 PDF')} ↗</a></div>
    <p class="summary">${t('Given a household request, the agent chooses a skill and observes the result in Isaac Sim. It repeats this process until it stops or reaches the episode limit. The evaluator scores the final state.',
      '收到家务指令后，智能体选择一项技能，观察它在 Isaac Sim 中的执行结果，再决定下一步。智能体主动结束或达到执行上限后，评估器根据场景的最终状态打分。')}</p>
    <figure class="method-figure">
      <div class="method-reader">
        <div class="tabs" role="group" aria-label="${t('Figure panels', '方法图分栏')}">
          ${panels.map(([key, title], i) => `<button type="button" data-panel="${key}" data-image="${diagram}-${key}.webp"
            aria-label="${title}">${[t('Scenes', '场景'), t('Skills', '技能'), t('Plan', '规划'), t('Score', '评分')][i]}</button>`).join('')}
        </div>
        <a class="method-panel" target="_blank" rel="noopener">
          <img loading="lazy" width="915" height="1101" alt="">
        </a>
        <a class="out" href="${diagram}.webp" target="_blank" rel="noopener">${t('Open the full figure', '查看完整方法图')} ↗</a>
      </div>
      <a class="method-wide" href="${diagram}.webp" target="_blank" rel="noopener">
        <img loading="lazy" src="${diagram}.webp" width="4960" height="2340"
          alt="${t('The STELLA pipeline from simulation and skill design through T15 planning to evaluation. Open the full resolution figure.', '从场景构建、技能设计到 T15 自适应规划与评估的完整流程，点击查看原图。')}"></a>
      <figcaption>${t('The figure uses reference plans for T15, seed 10. The paired videos above show agent runs on seed 18. Reference call counts and recorded calls can differ.',
        '图中以 T15 种子 10 的参考计划为例。上方双视频是种子 18 的智能体实录，实际调用次数可能与参考计划不同。')}</figcaption>
    </figure>
    <div class="method-steps">${panels.map(([key, title, body], i) => `
      <a href="catalog.html?panel=${key}#pipeline">
        <span>(${'abcd'[i]})</span><h3>${title} ↗</h3><p>${body}</p>
      </a>`).join('')}
    </div>
  </section>`;

export const results = `
  <section class="page results-section" id="results" aria-labelledby="results-title">
    <div class="research-label">${t('Coming soon', '即将发布')}</div>
    <h2 id="results-title">${t('Benchmark results & more real-world evaluation', '基准测试结果与更多真机评测')}</h2>
    <p class="summary">${t('The gallery compares nine individual reruns with their original recordings.',
      '回放库列出了 9 局复测及对应原始实验的得分。')}</p>
    <a class="out" href="#gallery">${t('Compare runs', '对比复测结果')} ↗</a>
    <a class="out" href="#scores">${t('Original scores', '原始得分')} ↗</a>
  </section>`;
