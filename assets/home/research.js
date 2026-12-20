import { base, t, zh } from './content.js?v=steaming-1';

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
      <p>${t('The benchmark includes <a href="#worlds">5,490 simulated episodes</a> of long-horizon mobile manipulation and <a href="#skill-library">43 executable robot skills</a>. For <a href="#planning">96 pairs of variants</a> in the test set, we keep the planning problem fixed and add a physical obstacle to one variant.',
        '围绕长程移动操作，我们设计了 <a href="#worlds">5,490 个仿真任务实例</a>，提供 <a href="#skill-library">43 项可执行的机器人技能</a>。测试集中有 <a href="#planning">96 对变体</a>。每对考查同一个规划问题，其中一个变体多了一道操作障碍。')}</p>
      <p>${t('We score each outcome against the best solution available in that scene. A substitute can earn full credit when the preferred option is unavailable and less when it would have worked.',
        '评分取决于当前场景下的最佳可行方案。首选方案不可用时，合适的替代方案可以得满分。首选方案可用时，同样的替换可能只能得到部分分数。')}</p>
    </div>
    <a class="brief-demo" href="#run-breakfast">
      <img src="${base}hero/kitchen-island.webp?v=steaming-1" width="1920" height="1080" fetchpriority="high"
        alt="${t('MALO reaches for the oatmeal on the kitchen island.', 'MALO 伸手去拿厨房岛台上的燕麦粥。')}">
      <span><i class="play"></i>${t('Heating breakfast', '加热早餐')}</span>
    </a>
  </div>
  <nav class="contribution-index" aria-label="${t('Research contributions', '研究贡献')}">
    ${contributions.map(([id, title, note], i) => `<a href="#${id}"><span>0${i + 1}</span><div>${title}<small>${note}</small></div></a>`).join('')}
  </nav>`;

export const horizon = `
  <div class="research-label">${t('Benchmark environments', '评测环境')}</div>
  <h2>${t('Long-horizon tasks across rooms', '跨房间的长程任务')}</h2>
  <p class="summary">${t('The robot sees only part of the home at a time. To complete a request across rooms, it must remember where it has looked, return to useful objects and revise its route as it learns what is available.',
    '机器人每次只能看到住宅的一部分。要跨房间完成任务，它需要记住已经搜索过的位置，返回发现有用物品的地方，并根据新观察调整路线。')}</p>
  <div class="horizon-links">
    <a href="#run-snack">${t('Bring a snack', '送点心')} ↗</a>
    <a href="#demo-plate" data-start="91.033">${t('Find a plate', '寻找盘子')} ↗</a>
    <a href="#overview">${t('Watch all 12 tasks', '观看 12 项任务')} ↑</a>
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
      <a class="out" href="${base}pipeline/STELLA-wide${zh ? '-zh' : ''}.pdf?v=paper-75">${t('Method PDF', '方法图 PDF')} ↗</a></div>
    <p class="summary">${t('Given a household request, the agent chooses a skill and observes the result in Isaac Sim. It repeats this process until it stops or reaches the episode limit. The evaluator scores the final state.',
      '收到家务指令后，智能体选择一项技能，观察它在 Isaac Sim 中的执行结果，再决定下一步。智能体主动结束或达到执行上限后，评估器根据场景的最终状态打分。')}</p>
    <figure class="method-figure">
      <div class="method-reader">
        <div class="tabs" role="group" aria-label="${t('Figure panels', '方法图分栏')}">
          ${panels.map(([key, title], i) => `<button type="button" data-panel="${key}" data-image="${diagram}-${key}.webp?v=paper-75"
            aria-label="${title}">${[t('Scenes', '场景'), t('Skills', '技能'), t('Plan', '规划'), t('Score', '评分')][i]}</button>`).join('')}
        </div>
        <a class="method-panel" target="_blank" rel="noopener">
          <img loading="lazy" width="915" height="1101" alt="">
        </a>
        <a class="out" href="${diagram}.webp?v=paper-75" target="_blank" rel="noopener">${t('Open the full figure', '查看完整方法图')} ↗</a>
      </div>
      <a class="method-wide" href="${diagram}.webp?v=paper-75" target="_blank" rel="noopener">
        <img loading="lazy" src="${diagram}.webp?v=paper-75" width="4960" height="2340"
          alt="${t('The STELLA pipeline from simulation and skill design through planning to evaluation. Open the full resolution figure.', '从场景构建、技能设计到自适应规划与评估的完整流程，点击查看原图。')}"></a>
      <figcaption>${t('The figure shows a reference plan. The videos show the actions chosen by the agent in separate runs, so the number of skill calls can differ.',
        '方法图展示参考方案。视频记录了智能体在独立实验中选择的动作，技能调用次数可能与参考方案不同。')}</figcaption>
    </figure>
    <div class="method-steps">${panels.map(([key, title, body], i) => `
      <a href="method.html?panel=${key}">
        <span>(${'abcd'[i]})</span><h3>${title} ↗</h3><p>${body}</p>
      </a>`).join('')}
    </div>
  </section>`;

export const results = `
  <section class="page results-section" id="results" aria-labelledby="results-title">
    <div class="research-label">${t('Coming soon', '即将发布')}</div>
    <h2 id="results-title">${t('Benchmark results & more real-world evaluation', '基准测试结果与更多真机评测')}</h2>
    <a class="out" href="#gallery">${t('Watch Astra runs', '查看 Astra 实测')} ↑</a>
    <a class="out" href="#scores">${t('Replay scores', '演示得分')} ↗</a>
  </section>`;
