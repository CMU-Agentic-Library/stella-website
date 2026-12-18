import { t } from '../content.js';
import { openings, tasks } from './copy.js';
import { pad } from './sequence.js';

// Presentation only. A task owns calls in [start, end), so a single frame
// can close one task and issue the first command of the next.
const reward = 100;
export function pointsAt(run, frame) {
  const rows = [];
  let cost = 0,
    earned = 0,
    index = 0,
    last;
  for (const step of run.tasks) {
    if (step.start > frame) break;
    let calls = 0;
    while (index < run.events.length) {
      const event = run.events[index];
      if (event.frame > frame || event.frame >= step.end) break;
      index++;
      if (event.frame < step.start || !event.calls?.length) continue;
      if (last?.frame !== event.frame) last = { frame: event.frame, ops: [] };
      last.ops.push(...event.calls.map((c) => c.op));
      calls += event.calls.length;
    }
    const done = frame >= step.end;
    if (done) last = { frame: step.end, ops: [], completed: step.id };
    const gain = done ? reward : 0;
    earned += gain;
    cost += calls;
    rows.push({ id: step.id, done, calls, total: gain - calls });
  }
  return { rows, cost, earned, total: earned - cost, last, final: frame >= run.tasks.at(-1).end };
}

const name = (final) => (final ? t('Final demo points', '演示总分') : t('Demo points', '演示积分'));
const signed = (n) => (n < 0 ? '−' + Math.abs(n) : n > 0 ? '+' + n : '0');
const amount = (n) => (n < 0 ? signed(n) : String(n));

function breakdown(run, points) {
  const { rows, earned, cost, total } = points;
  return `<p class="results-source">MuJoCo · ${openings[run.id]} · ${t('Seed', '种子')} ${run.seed}</p>
    <div class="pts-sum">
      <span><b>${earned}</b>${t('Completed', '完成奖励')}</span>−
      <span><b>${cost}</b>${t('Task calls', '调用成本')}</span>=
      <span><b>${amount(total)}</b>${name(points.final)}</span>
    </div>
    <p class="results-note">${t(
      'Each completed task earns 100 points. Each command during a task costs 1, including observation. Switching plans is free. The initial survey and shutdown are excluded. Demo points do not affect STELLA scores.',
      '完成一项加 100 分。任务内每次调用扣 1 分，观察也算。换方案不另扣分，开场巡查、最后收臂和结束指令不计。演示积分不计入 STELLA 基准成绩。',
    )}</p>
    <table class="pts-table"><thead><tr><th>${t('Task', '任务')}</th><th>${t('Reward', '奖励')}</th>
      <th>${t('Calls', '调用')}</th><th>${t('Net', '小计')}</th></tr></thead>
      <tbody>${rows
        .map(
          ({ id, done, calls, total }) => `<tr>
        <th scope="row"><span>T${pad(id)}</span> ${tasks[id][0]}</th>
        <td>${done ? signed(reward) : t('Active', '进行中')}</td><td>${signed(-calls)}</td>
        <td>${amount(total)}</td></tr>`,
        )
        .join('')}</tbody>
    </table>
    ${rows.length ? '' : `<p class="results-note">${t('Points start with the first task.', '第一项任务开始后计分。')}</p>`}`;
}

export function createPoints(parent, show) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'demo-pts';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = '<span class="pts-label"></span><strong></strong><span class="pts-delta"></span>';
  parent.prepend(button);
  const label = button.firstElementChild;
  const total = button.querySelector('strong');
  const delta = button.lastElementChild;
  let run, points;
  button.onclick = () => show('points', name(points.final), breakdown(run, points), button);
  return (next, frame) => {
    button.hidden = !next;
    if (!next) return;
    const state = pointsAt(next, frame);
    if (run === next && state.last?.frame === points.last?.frame) return;
    run = next;
    points = state;
    const { last, final, earned, cost } = state;
    label.textContent = name(final);
    total.textContent = amount(state.total);
    const calls = last?.ops.length ?? 0;
    const bonus = last?.completed ? signed(reward) : '';
    const expense = calls ? signed(-calls) : '';
    const change = [bonus, expense].filter(Boolean).join(' ');
    const reason = [last?.completed && 'T' + pad(last.completed), ...(last?.ops ?? [])]
      .filter(Boolean)
      .join(' · ');
    delta.replaceChildren();
    if (final) delta.textContent = earned + ' − ' + cost;
    else {
      if (bonus) {
        const gain = document.createElement('span');
        gain.textContent = bonus;
        gain.dataset.why = 'T' + pad(last.completed);
        delta.append(gain);
      }
      if (expense) {
        const loss = document.createElement('span');
        loss.textContent = expense;
        loss.dataset.why = calls === 1 ? last.ops[0] : t('calls', '次调用');
        delta.append(loss);
      }
    }
    button.classList.toggle('pts-award', !!bonus);
    button.classList.toggle('pts-final', final);
    button.title = [reason, t('View point breakdown', '查看积分明细')].filter(Boolean).join(' · ');
    button.setAttribute('aria-label', [label.textContent, total.textContent, change, button.title].join(' '));
    if (last && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      delta.animate(
        [
          { opacity: 0.4, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220 },
      );
    }
  };
}
