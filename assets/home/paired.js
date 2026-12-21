import { base, t, episodes } from './content.js?v=steaming-1';

const labels = {
  breakfast: t('Heat and serve breakfast', '加热并送餐'),
  book: t('Bring the book', '把书送到餐桌'),
  stack: t('Stack the blocks', '叠积木'),
  wipe: t('Wipe the island', '擦厨房岛台'),
  can: t('Discard the empty can', '扔掉空罐'),
  lid: t('Lid available', '有锅盖'),
  plate: t('Lid missing', '无锅盖'),
  snack: t('Bring a snack', '送点心'),
  fridge: t('Store the leftovers', '冷藏剩饭'),
};

const routes = [
  ['microwave', t('Microwave', '微波炉'), t('Available', '可直接使用'),
    [[1, t('Open', '开门')], [5, t('Load', '放碗')], [6, t('Close', '关门')], [7, t('Heat', '加热')],
     [8, t('Open', '开门')], [10, t('Retrieve', '取碗')], [12, t('Serve', '送餐')]]],
  ['matched', t('Steamer', '蒸锅'), t('Microwave occupied', '微波炉被占用'),
    [[1, t('Uncover', '揭盖')], [5, t('Load rack', '放碗上架')], [9, t('Cover', '盖锅')], [11, t('Steam', '蒸热')],
     [13, t('Uncover', '揭盖')], [15, t('Retrieve', '取碗')], [17, t('Serve', '送餐')]]],
];

const recording = (path, poster, title) => `<video controls muted playsinline preload="none"
  aria-label="${title}" poster="${base}${poster}.webp" src="${base}${path}.mp4"></video>`;

export const heatingReference = `
  <div id="steam-reference" class="evidence">
    <h3>${t('Two ways to serve a hot breakfast', '两种加热送餐方式')}</h3>
    <p>${t('Both reference plans score 1.0. Select a step to see how the robot heats and serves the food.',
      '两条参考轨迹均得 1.0 分。点击关键步骤，对比两种加热和送餐流程。')}</p>
    <div class="pair">
      ${routes.map(([file, title, condition]) => `
        <div class="heat-route" data-route="${file}">
          ${recording('gt/' + file, 'gt/' + file, title)}
          <div class="evidence-title"><strong>${title}</strong><span>${condition}</span></div>
          <div class="heat-steps" role="group" aria-label="${title} · ${t('Key steps', '关键步骤')}"></div>
          <a class="trace-link" href="${base}gt/${file}.json" target="_blank" rel="noopener">${t('Full action log', '完整动作记录')} ↗</a>
        </div>`).join('')}
    </div>
    <details class="more-setups">
      <summary>${t('Other starting conditions', '其他初始条件')}</summary>
      <p><strong>${t('Lid beside the steamer', '锅盖放在旁边')}</strong>
        <a href="${base}gt/steaming.mp4" target="_blank" rel="noopener">${t('Watch the run', '观看回放')} ↗</a> ·
        <a href="${base}gt/steaming.json" target="_blank" rel="noopener">${t('16 actions', '16 步记录')} ↗</a></p>
      <p><strong>${t('Steamer on the counter · Training home', '蒸锅在台面上 · 训练屋')}</strong>
        <a href="${base}gt/transfer.mp4" target="_blank" rel="noopener">${t('Move the steamer', '搬锅片段')} ↗</a> ·
        <a href="${base}gt/countertop.mp4" target="_blank" rel="noopener">${t('Full run', '完整回放')} ↗</a> ·
        <a href="${base}gt/countertop.json" target="_blank" rel="noopener">${t('21 actions', '21 步记录')} ↗</a></p>
    </details>
  </div>`;

export const breakfastComparison = `
  <div id="breakfast-score" class="evidence">
    <h3>${t('What if breakfast arrives cold?', '早餐送到了，却还是冷的，得多少分？')}</h3>
    <p>${t('The microwave contains a pot in both recordings. Astra and the reference plan start from the same kitchen layout with the same bowl, steamer and lid.',
      '两次从完全相同的厨房布置开始。微波炉里有一口锅，食物碗、蒸锅和锅盖的位置都相同。')}</p>
    <div class="pair">
      <div>
        ${recording('paired/breakfast/follow', 'gt/new-side', 'GPT-6.3 Astra + ReAct')}
        <div class="evidence-title"><strong>Astra + ReAct</strong><b>0.3</b></div>
        <p>${t('Astra tries to clear the microwave, then delivers the bowl at 4 °C. It earns credit for delivery alone.',
          'Astra 尝试腾空微波炉，最终把 4°C 的食物送到餐桌，只获得送达分。')}</p>
        <a class="trace-link" href="#run-breakfast">${t('Inspect the camera inputs', '查看相机输入')} ↗</a>
      </div>
      <div>
        ${recording('gt/matched', 'gt/rack-bowl', t('Reference run · Steamer', '参考轨迹 · 蒸锅'))}
        <div class="evidence-title"><strong>${t('Reference plan', '参考方案')}</strong><b>1.0</b></div>
        <p>${t('The robot steams the food to 59.8 °C and brings the bowl to the table. Both appliances are off at the end.',
          '机器人用蒸锅把食物加热到 59.8°C，送至餐桌，结束时两台设备都已关闭。')}</p>
        <a class="trace-link" href="#steam-reference">${t('Compare heating steps', '对比加热步骤')} ↑</a>
      </div>
    </div>
    <p class="fine">${t('Scores use the current delivery rule, which accepts either dining table. The original east-table check gave Astra 0.0.',
      '按现行规则，送至任一餐桌均有效。旧规则只认东侧餐桌，Astra 原记录为 0.0 分。')}</p>
  </div>`;

export const highlights = `
  <nav class="run-highlights" aria-label="${t('Featured runs', '精选实验')}">
    ${[
      ['plate', '1.0', t('Successful adaptation', '成功适应'), t('A plate covers the pot', '用盘子盖住汤锅')],
      ['book', '0.6', t('Partial completion', '部分完成'), t('Right table, wrong spot', '餐桌正确，摆放位置有偏差')],
      ['breakfast', '0.3', t('Missed alternative', '未采用可行替代方案'), t('Breakfast arrives cold', '早餐送到时仍是冷的')],
    ].map(([key, score, label, detail]) => `<a href="#run-${key}">
      <img width="96" height="64" loading="lazy" alt="" src="${base}paired/${key}/highlight.webp">
      <div><small>${label} · ${score}</small><strong>${detail} ↗</strong></div>
    </a>`).join('')}
  </nav>`;

async function mountSteps([file, title, , cues]) {
  const row = document.querySelector(`[data-route="${file}"]`);
  const player = row.querySelector('video');
  const log = row.querySelector('a');
  const bar = row.querySelector('.heat-steps');
  try {
    const {steps} = await (await fetch(log.href)).json();
    const buttons = cues.map(([index, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-label', title + ' · ' + (index + 1) + ' · ' + label);
      button.onclick = () => {
        player.currentTime = steps[index].time + .01;
        player.play().catch(() => {});
      };
      bar.append(button);
      return button;
    });
    const update = () => {
      const active = cues.findLastIndex(([index]) => steps[index].time <= player.currentTime);
      buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === active)));
    };
    player.addEventListener('timeupdate', update);
    update();
    log.textContent = t('All ' + steps.length + ' actions', '全部 ' + steps.length + ' 步') + ' ↗';
  } catch {
    // Keep the native player and the full record available on offline copies.
    bar.textContent = cues.map(([, name]) => name).join(' → ');
  }
}

export function mountReruns(root, syncRoute) {
  const cases = Object.keys(labels);
  const buttons = cases.map(key => `<button type="button" data-key="${key}">${labels[key]}</button>`).join('');
  root.innerHTML = `
    <div class="rr-toolbar">
      <div role="group" aria-label="${t('Choose a recording', '选择录像')}">${buttons}</div>
    </div>
    <div class="rr-grid">
      <div><video controls playsinline muted preload="none"></video>
        <div class="rr-jumps"></div>
        <details class="rr-contact" hidden>
          <summary>${t('Check the wall clearance', '查看机械臂与墙面的间距')}</summary>
          <p>${t('At these moments, the arm passes through the decorative wall finish. The close-ups show the simulated collision boundary with the recorded poses and camera inputs.',
            '这些片段中，机械臂穿过了墙面装饰层。特写按仿真的碰撞边界展示墙面，保留了实验中的机器人姿态和相机输入。')}</p>
          <div></div>
          <a class="out" target="_blank" rel="noopener">${t('Compare the original replay','对照原始回放')} ↗</a>
        </details>
      </div>
      <div class="rr-panel">
        <div class="rr-case"><h3></h3></div>
        <dl class="rr-metrics"></dl>
        <div class="rr-nav"><button aria-label="${t('Previous turn', '上一轮')}">←</button><b></b><button aria-label="${t('Next turn', '下一轮')}">→</button></div>
        <strong></strong><code class="rr-args" hidden></code>
        <blockquote lang="en"></blockquote>
        <div class="rr-views"></div>
      </div>
    </div>
    <p class="rr-info">${t('Cycles replay · Isaac Sim camera inputs · Skill calls include retries and exclude naming.', 'Cycles 跟拍 · Isaac Sim 相机输入 · 技能调用含重试，不计命名。')} <span></span></p>
    <a class="out rr-reference" href="#steam-reference">${t('Compare the two heating procedures', '对比两种加热流程')} ↑</a>`;
  const find = (s) => root.querySelector(s);
  const video = find('video');
  // Let the opening montage and first chapter start before fetching Astra video.
  const nearby = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    video.preload = 'metadata';
    nearby.disconnect();
  }, { rootMargin: '400px' });
  nearby.observe(video);
  const keys = [...root.querySelectorAll('[data-key]')];
  const [prev, next] = root.querySelectorAll('.rr-nav button');
  let current, steps, path, turn;
  function show(i) {
    if (turn === i || !steps?.[i]) return;
    turn = i;
    const step = steps[i];
    prev.disabled = !i;
    next.disabled = i === steps.length - 1;
    find('b').textContent = t('Turn ', '轮次 ') + (i + 1) + ' / ' + steps.length;
    find('strong').textContent = step.skill + (step.status ? ' · ' + step.status : '');
    const args = find('.rr-args');
    args.hidden = !step.args || !Object.keys(step.args).length;
    args.textContent = args.hidden ? '' : Object.entries(step.args)
      .map(([key, value]) => key + '=' + JSON.stringify(value)).join(', ');
    find('blockquote').textContent = step.text || t('No public text for this turn.', '本轮没有公开文本。');
    const names = [t('Head', '头部'), t('Left wrist', '左腕'), t('Right wrist', '右腕')];
    find('.rr-views').replaceChildren(...step.views.map((name, j) => {
      const a = document.createElement('a');
      a.href = path + name + '?v=steaming-1';
      a.target = '_blank';
      a.rel = 'noopener';
      const img = new Image();
      img.alt = names[j];
      img.src = a.href;
      a.append(img, names[j]);
      return a;
    }));
  }
  function seek(i) {
    if (!steps?.[i]) return;
    video.pause();
    video.currentTime = steps[i].time + 0.01;
    show(i);
  }
  routes.forEach(mountSteps);
  const players = [video, ...document.querySelectorAll('.evidence video')];
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) if (!entry.isIntersecting) entry.target.pause();
  });
  for (const player of players) {
    visibility.observe(player);
    player.addEventListener('play', () => {
      for (const other of players) if (other !== player) other.pause();
    });
  }
  video.ontimeupdate = () => {
    if (steps) show(steps.findLastIndex((s) => s.time <= video.currentTime + 0.001));
  };
  prev.onclick = () => seek(turn - 1);
  next.onclick = () => seek(turn + 1);
  async function load(key) {
    find('.rr-reference').hidden = key !== 'breakfast';
    current = root.dataset.run = key;
    for (const link of document.querySelectorAll('.run-highlights a')) {
      link.setAttribute('aria-current', String(link.hash === '#run-' + key));
    }
    find('.rr-case h3').textContent = labels[key];
    find('.rr-info span').textContent = key === 'breakfast' ? episodes[key].body + ' ' + episodes[key].note : episodes[key].task === 'T15'
      ? t('The home layout and navigation behavior in this recording differ from the current simulator.', '这段录像中的住宅布局和导航方式与当前仿真环境有差异。') : '';
    video.setAttribute('aria-label', labels[key]);
    turn = steps = null;
    path = base + 'paired/' + key + '/';
    keys.forEach((el) => el.setAttribute('aria-pressed', el.dataset.key === key));
    const tab = find('[aria-pressed="true"]'), bar = tab.parentElement;
    bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
    video.pause();
    video.poster = path + 'start.webp?v=steaming-1';
    video.src = path + 'follow.mp4?v=steaming-1';
    find('.rr-metrics').replaceChildren();
    find('.rr-args').hidden = true;
    prev.disabled = next.disabled = true;
    find('.rr-jumps').replaceChildren();
    find('.rr-views').replaceChildren();
    const contact = find('.rr-contact');
    contact.open = false;
    contact.hidden = true;
    find('.rr-contact div').replaceChildren();
    find('blockquote').textContent = find('b').textContent = find('strong').textContent = '';
    try {
      const response = await fetch(path + 'run.json?v=steaming-1');
      if (!response.ok) throw new Error('Recording unavailable');
      const run = await response.json();
      if (current !== key) return;
      const r=run.current;
      const metrics=[
        [t('Score','得分'),r.score.toFixed(1)], [t('Skills','技能调用'),r.skills],
        [t('Model calls','模型调用'),r.api], [t('Time','耗时'),r.seconds.toFixed(1)+'s'],
      ];
      find('.rr-metrics').innerHTML=metrics.map(([key,val])=>`<div><dt>${key}</dt><dd>${val}</dd></div>`).join('');
      steps = run.steps;
      if (run.wallOverlapSeconds?.length) {
        find('.rr-contact a').href = 'https://github.com/CMU-Agentic-Library/stella-website/blob/4541926e0301f57be65f19b5afd26b01b107f98e/assets/paired/' + key + '/follow.mp4';
        contact.hidden = false;
        for (const time of run.wallOverlapSeconds) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = Math.floor(time / 60) + ':' + (time % 60).toFixed(2).padStart(5, '0');
          btn.onclick = () => {
            video.pause();
            video.currentTime = time;
            show(steps.findLastIndex(s => s.time <= time));
          };
          find('.rr-contact div').append(btn);
        }
      }
      const jumps = [];
      const jump = (i, name) => {
        if (i >= 0) jumps.push([i, name]);
      };
      const first = (skill, status) => steps.findIndex((s) => s.skill === skill && s.status === status);
      steps.forEach((step, i) => {
        if (step.skill === 'explore_room') jump(i, t('Search room', '搜索房间'));
        if (step.skill === 'retreat') jump(i, t('Back up', '后退'));
        if (step.skill === 'sidestep') jump(i, t('Step aside', '侧移'));
      });
      const pickup = first('pick', 'ok');
      jump(first('pick', 'failed'), t('Grasp failed', '抓取失败'));
      jump(pickup, t('Pick up', '抓取'));
      jump(first('drop', 'failed'), t('Drop failed', '放入失败'));
      jump(first('navigate', 'failed'), t('Route blocked', '导航失败'));
      jump(first('handover', 'ok'), t('Switch hands', '换手'));
      jump(first('cover', 'failed'), t('Cover failed', '盖锅失败'));
      jump(first('expose', 'ok'), t('Slide to edge', '推到台沿'));
      if (pickup >= 0) jump(steps.findIndex((s, i) => i > pickup && s.skill === 'pick'
        && s.args?.object === steps[pickup].args?.object), t('Regrasp', '重新抓取'));
      jump(first('cover', 'ok'), t('Cover', '盖锅'));
      for (const [skill, label] of [
        ['stack', t('Stack', '堆叠')], ['open', t('Open', '打开')], ['close', t('Close', '关闭')],
        ['wipe', t('Wipe', '擦拭')], ['pull', t('Pull closer', '拉近')],
        ['place', t('Place', '放置')], ['heat', t('Heat', '加热')], ['drop', t('Drop', '放入')],
      ]) jump(first(skill, 'ok'), label);
      jump(steps.length - 1, t('Last turn', '最后一轮'));
      for (const [i, name] of jumps.sort(([a], [b]) => a - b)) {
        const btn = document.createElement('button');
        btn.textContent = (i + 1) + ' · ' + name;
        btn.onclick = () => seek(i);
        find('.rr-jumps').append(btn);
      }
      show(0);
    } catch {
      if (current === key) find('blockquote').textContent = t('Unable to load this run.', '无法加载实验记录。');
    }
  }
  keys.forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.key;
      history.replaceState(history.state, '', '#run-' + key);
      syncRoute();
      if (current !== key) load(key);
    };
  });
  const selectRun = () => {
    const key = location.hash.slice(5);
    if (!location.hash.startsWith('#run-') || !cases.includes(key)) return;
    if (current !== key) load(key);
    root.scrollIntoView({behavior:'instant'});
  };
  // Re-selecting the active highlight doesn't emit hashchange.
  for (const link of document.querySelectorAll('a[href^="#run-"]')) {
    link.addEventListener('click', event => {
      if (link.hash !== location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectRun();
    });
  }
  addEventListener('hashchange', selectRun);
  selectRun();
  if (!current) load(cases[0]);
}
