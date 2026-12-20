import { base, t, episodes } from './content.js';

const labels = {
  breakfast: t('Heat the oatmeal', '加热燕麦粥'),
  book: t('Bring the book', '把书送到餐桌'),
  stack: t('Stack the blocks', '叠积木'),
  wipe: t('Wipe the island', '擦厨房岛台'),
  can: t('Discard the empty can', '扔掉空罐'),
  lid: t('Lid available', '有锅盖'),
  plate: t('Lid missing', '无锅盖'),
  snack: t('Bring a snack', '送点心'),
  fridge: t('Store the leftovers', '冷藏剩饭'),
};

export function mountReruns(root) {
  const cases = Object.keys(labels);
  const buttons = cases.map(key => `<button type="button" data-key="${key}"><small>${episodes[key].task}</small> ${labels[key]}</button>`).join('');
  root.innerHTML = `
    <div class="rr-toolbar">
      <div role="group" aria-label="${t('Choose a recording', '选择录像')}">${buttons}</div>
    </div>
    <div class="rr-grid">
      <div><video controls playsinline muted preload="metadata"></video>
        <div class="rr-jumps"></div>
        <details class="rr-contact" hidden>
          <summary>${t('Check the wall clearance', '查看机械臂与墙面的间距')}</summary>
          <p>${t('In the original replay, the arm crossed the decorative wall surface. These close-ups show the collision boundary used during the run. Robot poses and camera inputs are unchanged.',
            '原回放中，机械臂穿过了墙面装饰层。这几处特写按实验当时的碰撞边界重建墙面，机器人姿态和相机输入保持原样。')}</p>
          <div></div>
          <a class="out" target="_blank" rel="noopener">${t('Compare the original replay','对照原始回放')} ↗</a>
        </details>
      </div>
      <div class="rr-panel">
        <div class="rr-case"><h3></h3><small></small></div>
        <dl class="rr-metrics"></dl>
        <div class="rr-nav"><button aria-label="${t('Previous turn', '上一轮')}">←</button><b></b><button aria-label="${t('Next turn', '下一轮')}">→</button></div>
        <strong></strong><code class="rr-args" hidden></code>
        <blockquote lang="en"></blockquote>
        <div class="rr-views"></div>
      </div>
    </div>
    <p class="rr-info">${t('Cycles replay · Isaac Sim camera inputs · Skill calls include retries and exclude naming.', 'Cycles 跟拍 · Isaac Sim 相机输入 · 技能调用含重试，不计命名。')} <span></span></p>`;
  const find = (s) => root.querySelector(s);
  const video = find('video');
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
      a.href = path + name;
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
  video.ontimeupdate = () => {
    if (steps) show(steps.findLastIndex((s) => s.time <= video.currentTime + 0.001));
  };
  prev.onclick = () => seek(turn - 1);
  next.onclick = () => seek(turn + 1);
  async function load(key) {
    current = root.dataset.run = key;
    find('.rr-case h3').textContent = episodes[key].task + ' · ' + labels[key];
    find('.rr-case small').textContent = t('Seed ', '种子 ') + episodes[key].seed;
    find('.rr-info span').textContent = episodes[key].task === 'T15'
      ? t('T15 predates the latest home and navigation updates.', 'T15 录制于最近一次住宅和导航更新之前。') : '';
    video.setAttribute('aria-label', labels[key]);
    turn = steps = null;
    path = base + 'paired/' + key + '/';
    keys.forEach((el) => el.setAttribute('aria-pressed', el.dataset.key === key));
    const tab = find('[aria-pressed="true"]'), bar = tab.parentElement;
    bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
    video.pause();
    video.poster = path + 'start.webp';
    video.src = path + 'follow.mp4?v=audit-5';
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
      const response = await fetch(path + 'run.json?v=audit-5');
      if (!response.ok) throw new Error('Recording unavailable');
      const run = await response.json();
      if (current !== key) return;
      const r=run.current;
      const metrics=[
        [t('Score','得分'),r.score.toFixed(2)], [t('Skills','技能调用'),r.skills],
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
      load(key);
    };
  });
  const selectRun = () => {
    const key = location.hash.slice(5);
    if (!location.hash.startsWith('#run-') || !cases.includes(key)) return;
    if (current !== key) load(key);
    root.closest('section').scrollIntoView({behavior:'instant'});
  };
  addEventListener('hashchange', selectRun);
  selectRun();
  if (!current) load(cases[0]);
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting) video.pause();}).observe(root);
}
