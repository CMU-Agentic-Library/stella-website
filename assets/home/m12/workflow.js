import { t } from '../content.js';
import { drawing } from '../skill-art.js';
import { actionName, clock, iconFor, media, pad } from './sequence.js';
import { decisions, openings } from './copy.js';

const fork =
  '<svg aria-hidden="true" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 6v10M5 9c0 5 12 0 12 5v2"/><circle cx="5" cy="4" r="2.4"/><circle cx="5" cy="18" r="2.4"/><circle cx="17" cy="18" r="2.4"/></svg>';
const icon = {
  pick: 'pick',
  put: 'place',
  drive: 'navigate',
  observe: 'look',
  wipe: 'wipe',
  stow: 'tuck',
  finish: 'stop',
};

// Restrict the trace to issued commands, including commands sharing a frame.
// A rejected goal never creates a fictitious call or a failure.
export function issuedCalls(run, scene) {
  return run.events
    .slice(0, scene.eventIndex + 1)
    .filter((e) => e.frame >= scene.task.start)
    .flatMap((e) => (e.calls ?? []).map((call) => ({ event: e, ...call })));
}

function labelFor({ op, event }) {
  if (op === 'drive' && event.verb === 'observe') return t('Approach viewpoint', '移动至观察点');
  if (op === 'pick')
    return actionName({ ...event, verb: 'grasp', action: event.action.replace('伸臂靠近', '夹起') });
  if (op === 'wipe') return t('Wipe the island', '擦拭岛台');
  if (op === 'stow') return t('Retract arm', '收回机械臂');
  if (op === 'finish') return t('Mission complete', '任务完成');
  return actionName(event);
}

// Preview a real execution of the original goal in a different run.
// Only fetch this recording's index when somebody asks for the comparison.
let reference;
export function otherRoute(run, id) {
  const step = run.tasks.find((s) => s.id === id);
  if (!step || step.alt || run.id !== 'full') return [];
  const rows = run.events
    .filter((e) => e.frame >= step.choice && e.frame < step.end)
    .flatMap((event) => (event.calls ?? []).map((call) => ({ event, ...call })));
  const pickups = rows.filter(({ op }) => op === 'pick');
  // T18 changes the second serving vessel.
  const start = rows.indexOf(id === 18 ? pickups.findLast(({ item }) => item === 'bowl') : pickups[0]);
  return start < 0 ? [] : rows.slice(start, start + 3);
}
async function preview(link, id) {
  if (link.querySelector('.wf-other')) return;
  try {
    reference ??= fetch(media('full', '.json')).then((r) => {
      if (!r.ok) throw Error('No comparison timeline');
      return r.json();
    });
    const run = await reference;
    if (!link.isConnected || link.querySelector('.wf-other')) return;
    const excerpt = otherRoute(run, id);
    if (!excerpt.length) return;
    const step = run.tasks.find((s) => s.id === id);
    const tip = document.createElement('span');
    tip.className = 'wf-other';
    tip.setAttribute('role', 'tooltip');
    const src = new URL('data/full/' + id + '.jpg', import.meta.url);
    tip.innerHTML = `<span class="wf-still"><img src="${src}" alt=""><span>
      <small>${t('Recorded in ', '另一局实录 · ')}${openings.full}</small>
      <strong>${decisions[step.why][0]}</strong></span></span>`;
    for (const call of excerpt) {
      const line = document.createElement('span');
      line.className = 'wf-sample';
      line.innerHTML = '<code></code><span></span><time></time>';
      line.firstChild.textContent = call.op;
      line.children[1].textContent = labelFor(call);
      line.lastChild.textContent = clock(call.event.frame / run.fps);
      tip.append(line);
    }
    link.append(tip);
  } catch {
    // The direct recording link is still usable if the preview is offline.
    reference = undefined;
  }
}

export function createWorkflow(root, seek, redraw) {
  const panel = document.createElement('aside');
  const mobile = document.createElement('button');
  const title = t('Workflow', '执行树');
  mobile.type = 'button';
  mobile.className = 'wf-open';
  mobile.innerHTML = fork + title;
  mobile.setAttribute('aria-controls', 'workflow');
  root.closest('.mt-tree').querySelector('.mt-legend').append(mobile);
  panel.className = 'wf';
  panel.id = 'workflow';
  panel.setAttribute('aria-label', t('Recorded controller calls', '控制器实际调用'));
  panel.innerHTML = `
    <div class="wf-tabs">
      <button type="button" class="wf-trace">${fork}${title} <b></b></button>
      <button type="button" class="wf-ready"></button>
      <button type="button" class="wf-close" aria-label="${t('Close', '关闭')}">×</button>
    </div>
    <div class="wf-detail">
      <div class="wf-decision"></div>
      <div class="wf-log" tabindex="0" role="group" aria-label="${t('Replay a recorded call', '点击调用回看录像')}"></div>
    </div>`;
  root.append(panel);
  const q = (sel) => panel.querySelector(sel);
  const trace = q('.wf-trace'),
    ready = q('.wf-ready'),
    close = q('.wf-close');
  const detail = q('.wf-detail'),
    decision = q('.wf-decision'),
    log = q('.wf-log');
  let queue = false,
    expanded = false,
    earlier = false,
    lastTask,
    lastKey,
    lastCall;
  function toggleMobile(on) {
    expanded = on;
    redraw();
    (on ? close : mobile).focus({ preventScroll: true });
  }
  mobile.onclick = () => toggleMobile(!expanded);
  close.onclick = () => toggleMobile(false);
  panel.onkeydown = (e) => {
    if (expanded && e.key === 'Escape') toggleMobile(false);
  };
  trace.onclick = () => {
    queue = earlier = false;
    redraw();
    log.scrollTop = log.scrollHeight;
  };
  ready.onclick = () => {
    queue = true;
    redraw();
  };
  panel.onclick = (e) => {
    if (e.target.closest('.wf-prior')) {
      earlier = !earlier;
      redraw();
      q('.wf-prior')?.focus({ preventScroll: true });
      return;
    }
    const target = e.target.closest('[data-frame]');
    if (!target && !e.target.closest('.wf-skipped')) return;
    if (expanded) toggleMobile(false);
    if (!root.querySelector('video').paused) document.querySelector('#motion').click();
    if (target) seek(Number(target.dataset.frame));
  };

  function render(run, scene, inline) {
    const { task, survey, ready: others, order, first, plan, changed, decided, obstacle } = scene;
    if (inline || survey) expanded = false;
    if (task !== lastTask || !decided) earlier = false;
    if (task !== lastTask || !others.length) queue = false;
    lastTask = task;
    mobile.hidden = inline || survey;
    mobile.setAttribute('aria-expanded', String(expanded));
    panel.hidden = survey || (!inline && !expanded);
    if (panel.hidden) return false;
    panel.classList.toggle('wf-overlay', !inline);
    const show = !inline || !queue;
    detail.hidden = !show;
    close.hidden = inline;
    ready.hidden = !inline || !others.length;
    ready.textContent = order ? t('Order changed', '顺序调整') : t('Ready ', '待办 ') + others.length;
    ready.classList.toggle('wf-order', Boolean(order));
    trace.setAttribute('aria-pressed', String(show));
    ready.setAttribute('aria-pressed', String(!show));
    const issued = issuedCalls(run, scene);
    const prior = issued.filter((call) => call.event.frame < task.choice);
    const calls = decided && !earlier ? issued.slice(prior.length) : prior;
    q('.wf-trace b').textContent = issued.length + t(issued.length === 1 ? ' call' : ' calls', ' 次调用');
    const key = [run.id, task.id, decided, changed, earlier].join('-');
    if (key !== lastKey) {
      lastKey = key;
      lastCall = null;
      const at = decided && !earlier ? task.choice : task.start;
      const summary = earlier
        ? t('Before decision', '决策前')
        : changed
          ? obstacle
          : decided
            ? t('Plan confirmed', '沿用原计划')
            : t('First choice', '原计划');
      log.classList.toggle('wf-past', earlier);
      decision.innerHTML = `
        <div class="wf-top">
        <button class="wf-observe" type="button" data-frame="${at}">
          ${drawing('look')}<strong>${summary}</strong><time>${clock(at / run.fps)}</time>
        </button>
        ${decided && prior.length ? `<button type="button" class="wf-prior">${earlier ? t('Back to decision', '返回决策') : t(prior.length + ' earlier', '此前 ' + prior.length + ' 次')}</button>` : ''}
        </div>
        <div class="wf-split">
          <button type="button" class="wf-plan" data-frame="${at}">${drawing(scene.icon)}${earlier ? first : plan}</button>
          ${
            changed && !earlier
              ? `<a class="wf-skipped" href="#tree-m12/full/T${pad(task.id)}/choice"
            aria-label="${t('Not used here. Watch in Fully stocked', '本局未采用，查看物品齐全开局')} · ${first}">
            <s>${first}</s><small>${openings.full} ↗</small></a>`
              : ''
          }
        </div>`;
      const other = q('.wf-skipped');
      if (other) {
        other.onpointerenter = other.onfocus = () => preview(other, task.id);
        other.onkeydown = (e) => {
          if (e.key === 'Escape') other.querySelector('.wf-other')?.remove();
        };
      }
    }
    // Preserve the focused row and any manual scrolling as more calls arrive.
    if (lastCall !== calls.at(-1)?.event || !lastCall) {
      const firstRender = !lastCall;
      const follow =
        firstRender ||
        log.scrollHeight - log.scrollTop - log.clientHeight < 10 ||
        calls.length < log.children.length;
      if (firstRender) log.replaceChildren();
      while (log.children.length > calls.length) log.lastElementChild.remove();
      for (const call of calls.slice(log.children.length)) {
        const { event, op, item } = call;
        const row = document.createElement('button');
        row.type = 'button';
        row.dataset.frame = event.frame;
        row.dataset.op = op;
        const label = labelFor(call);
        row.title = [op, item, label, t('Replay', '回看')].filter(Boolean).join(' · ');
        row.innerHTML = drawing(icon[op] ?? iconFor(event.verb)) + '<code></code><span></span><time></time>';
        row.querySelector('code').textContent = op;
        row.querySelector('span').textContent = label;
        row.querySelector('time').textContent = clock(event.frame / run.fps);
        log.append(row);
      }
      lastCall = calls.at(-1)?.event;
      if (follow) log.scrollTop = log.scrollHeight;
    }
    return inline && show;
  }
  return { render };
}
