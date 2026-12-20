import { base, t, zh } from './content.js?v=meals-v1';

const contributions = [
  ['pipeline', t('Context-dependent functional adaptation', '情境中的功能适应'),
    t('When should the robot change its plan?', '什么时候应该改变方案？')],
  ['scoring', t('Feasibility-aware evaluation', '基于可行性的方案评估'),
    t('Which solution best fits this scene?', '哪个方案最适合当前场景？')],
  ['planning', t('Paired evaluation of semantic adaptation and physical recovery', '语义适应与物理恢复的配对评估'),
    t('Can the robot carry out its new plan?', '选对方案后，机器人能执行吗？')],
];

export const brief = `
  <div class="brief">
    <div class="brief-copy">
      <h2>TL;DR</h2>
      <p><strong>${t('STELLA evaluates whether embodied VLM agents know when and how to adapt.',
        'STELLA 评测具身视觉语言智能体能否判断何时需要调整计划，以及如何调整。')}</strong></p>
      <p>${t('STELLA provides <a href="#worlds">5,490 simulated episodes</a> of long-horizon mobile manipulation and <a href="#skill-graph">43 executable robot skills</a>. In the test set, <a href="#planning">96 pairs of variants</a> probe how agents choose alternatives, overcome physical obstacles and preserve user intent.',
        'STELLA 提供 <a href="#worlds">5,490 个仿真任务实例</a>和 <a href="#skill-graph">43 项可执行的机器人技能</a>。测试集中的 <a href="#planning">96 对变体</a>考查智能体如何在长程移动操作中选择替代方案、克服操作障碍并实现用户的原始目标。')}</p>
      <p>${t('Scoring rewards the best feasible solutions in each scene. An unnecessary substitution can earn less credit.',
        '每个场景中最合适的可行方案都能获得满分。不必要的替换可能得分更低。')}</p>
    </div>
    <a class="brief-demo" href="#demo-breakfast" data-start="44.3">
      <img src="${base}hero/kitchen-island.webp?v=meals-v1" width="1920" height="1080" fetchpriority="high"
        alt="${t('MALO reaches for the oatmeal on the kitchen island.', 'MALO 伸手去拿厨房岛台上的燕麦粥。')}">
      <span><i class="play"></i>${t('Watch MALO adapt', '看 MALO 如何调整计划')} <small>T07</small></span>
    </a>
  </div>
  <nav class="contribution-index" aria-label="${t('Research contributions', '研究贡献')}">
    ${contributions.map(([id, title, question], i) => `<a href="#${id}"><span>0${i + 1}</span><div>${title}<small>${question}</small></div></a>`).join('')}
  </nav>`;

export const horizon = `
  <div class="research-label">${t('Benchmark environments　/　Long-Horizon Embodied Agency', '评测环境　/　长程具身决策')}</div>
  <h2>${t('What must the robot remember across rooms?', '跨房间执行任务时，机器人要记住什么？')}</h2>
  <p class="summary">${t('The robot sees only part of the home at a time. In T24, the agent searches the kitchen and two dining tables for a snack. It has to keep track of where it has looked and remember where to deliver the apple it chooses.',
    '机器人每次只能看到住宅的一部分。在 T24 中，智能体要在厨房和两张餐桌上寻找餐前点心。它需要记住已经找过的地方，选好苹果后，还要记得把它送到书房。')}</p>
  <div class="horizon-links">
    <a href="#demo-snack">${t('Watch T24 from kitchen to study', '看 T24 从厨房到书房')} ↗</a>
    <a href="#demo-plate" data-start="91.033">${t('Follow the plate search', '跟随机器人找盘子')} ↗</a>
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
    <div class="heading"><h2 id="method-title">${t('How STELLA works', 'STELLA 如何运行')}</h2>
      <a class="out" href="${base}pipeline/STELLA-wide${zh ? '-zh' : ''}.pdf">${t('Method PDF', '方法图 PDF')} ↗</a></div>
    <p class="summary">${t('An episode starts with a household request. The agent alternates between observation and action in Isaac Sim until it finishes or reaches its budget. The evaluator then checks what the robot achieved.',
      '每个任务实例从一条家务指令开始。智能体在 Isaac Sim 中反复观察和执行动作，直到主动结束或用完预算。评估器随后检查机器人实际完成了什么。')}</p>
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
    <p class="summary">${t('The replay gallery shows nine individual runs. Full benchmark comparisons and additional evaluations on physical robots will be published here.',
      '回放库里的 9 次实验展示了单个任务中的决策。完整的基准对比结果和更多真机评测将在这里发布。')}</p>
    <a class="out" href="#scores">${t('Inspect the nine recorded scores', '查看 9 次实录的得分')} ↗</a>
  </section>`;
