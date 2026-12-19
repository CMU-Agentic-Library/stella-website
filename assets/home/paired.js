import { base, t } from './content.js';

export function mountReruns(root) {
  const buttons = [t('Lid available', '有盖'), t('Lid missing', '无盖')];
  root.innerHTML = `
    <summary>${t('New T15 runs · Compare the original results and inspect camera inputs', 'T15 新实验 · 对比新旧结果，逐轮查看相机输入')}</summary>
    <div class="rr-toolbar">
      <div>${buttons.map((s, i) => '<button data-key="' + ['lid', 'plate'][i] + '">' + s + '</button>').join('')}</div>
      <span>GPT-6.3 Astra + ReAct · ${t('Seed 18', '种子 18')}</span>
    </div>
    <div class="rr-grid">
      <div><video controls playsinline muted preload="metadata"></video>
        <div class="rr-jumps"></div><div class="rr-views"></div>
        <p>${t('Accelerated Cycles replay above. Open the head and wrist views to inspect the Isaac Sim inputs for this turn.', '上方是本次轨迹的 Cycles 加速跟拍。点击下方头部和双腕画面，可查看本轮 Isaac Sim 相机输入。')}</p>
      </div>
      <div class="rr-panel">
        <table><thead><tr><th>${t('Run', '实验')}</th><th>${t('Score', '得分')}</th><th>${t('Skills', '技能')}</th><th>${t('API', '模型调用')}</th><th>${t('Time', '用时')}</th></tr></thead><tbody></tbody></table>
        <p>${t('Skill calls include retries and exclude naming. Scene, navigation and GPU load differed between runs.', '技能计入重试，不计命名。两批实验的场景、导航实现和 GPU 负载有变化。')}</p>
        <div class="rr-nav"><button aria-label="${t('Previous turn', '上一轮')}">←</button><b></b><button aria-label="${t('Next turn', '下一轮')}">→</button></div>
        <strong></strong>
        <blockquote lang="en"></blockquote>
      </div>
    </div>`;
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
    video.currentTime = steps[i].time + 0.01;
    show(i);
  }
  video.ontimeupdate = () => {
    if (steps) show(steps.findLastIndex((s) => s.time <= video.currentTime + 0.001));
  };
  prev.onclick = () => seek(turn - 1);
  next.onclick = () => seek(turn + 1);
  async function load(key) {
    current = key;
    turn = steps = null;
    path = base + 'paired/' + key + '/';
    keys.forEach((el) => el.setAttribute('aria-pressed', el.dataset.key === key));
    video.pause();
    video.poster = path + 'start.webp';
    video.src = path + 'follow.mp4';
    find('tbody').replaceChildren();
    find('.rr-jumps').replaceChildren();
    find('.rr-views').replaceChildren();
    find('blockquote').textContent = find('b').textContent = find('strong').textContent = '';
    try {
      const run = await (await fetch(path + 'run.json')).json();
      if (current !== key) return;
      [run.current, run.original].forEach((r, i) => {
        const tr = find('tbody').insertRow();
        tr.title = r.run;
        [i ? t('Original', '原始') : t('New', '新跑'), r.score.toFixed(2), r.skills, r.api, r.seconds.toFixed(1) + 's']
          .forEach((s) => { tr.insertCell().textContent = s; });
      });
      steps = run.steps;
      const jump = (i, name) => {
        if (i < 0) return;
        const btn = document.createElement('button');
        btn.textContent = (i + 1) + ' · ' + name;
        btn.onclick = () => seek(i);
        find('.rr-jumps').append(btn);
      };
      const first = (skill, status) => steps.findIndex((s) => s.skill === skill && s.status === status);
      const pickup = first('pick', 'ok');
      jump(pickup, t('Pick up', '抓取'));
      jump(first('navigate', 'failed'), t('Route blocked', '导航失败'));
      jump(first('handover', 'ok'), t('Switch hands', '换手'));
      jump(first('cover', 'failed'), t('Cover failed', '盖锅失败'));
      jump(first('expose', 'ok'), t('Slide to edge', '推到台沿'));
      jump(steps.findIndex((s, i) => i > pickup && s.skill === 'pick'), t('Regrasp', '重新抓取'));
      jump(first('cover', 'ok'), t('Cover', '盖锅'));
      jump(steps.length - 1, t('Last turn', '最后一轮'));
      video.ontimeupdate();
    } catch {
      if (current === key) find('blockquote').textContent = t('Unable to load this run.', '无法加载实验记录。');
    }
  }
  keys.forEach((btn) => { btn.onclick = () => load(btn.dataset.key); });
  root.ontoggle = () => {
    if (!root.open) video.pause();
    else if (!current) load('lid');
  };
  if (location.hash === '#reruns') root.open = true;
  addEventListener('hashchange', () => { if (location.hash === '#reruns') root.open = true; });
}
