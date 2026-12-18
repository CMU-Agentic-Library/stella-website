// As the viewer scrolls, carry the selected episode into the library.
// Layout is sampled only when the selection or geometry changes.
export function connectScenes(stage, graph) {
  const panel = graph.querySelector('.skills-view');
  const transport = stage.querySelector('.transport-tail');
  const inspect = panel.querySelector('.inspect');
  const joint = graph.querySelector('.traversal');
  const transfer = document.createElement('div');
  transfer.className = 'transfer';
  transfer.setAttribute('aria-hidden', 'true');
  transfer.innerHTML =
    '<svg><path class="ghost"/><path class="running" pathLength="1"/></svg><div class="ticket"><img alt="" width="128" height="80"><b></b></div>';
  graph.prepend(transfer);
  const ticket = transfer.querySelector('.ticket');
  const paths = transfer.querySelectorAll('path');
  const clamp = (n) => Math.max(0, Math.min(1, n));
  let queue = 0,
    measure = true,
    linePoints = [],
    top,
    span,
    last;
  function layout() {
    const recorded = stage.classList.contains('is-tree') || stage.classList.contains('is-m12');
    // Direct links to the library can arrive before the film is mounted.
    const active = recorded
      ? stage.querySelector('.mt-film') || stage
      : stage.querySelector('.lens[aria-pressed=true]');
    if (!active) return;
    // Use the shot for this verb, which may differ from the episode cover.
    // Exploring other library skills must not imply they ran in this episode.
    const activeVerb = panel.dataset.verb;
    const step = recorded
      ? null
      : active.dataset.verb === activeVerb
        ? active
        : [...stage.querySelectorAll('.shoot.chosen .moment:not([hidden]) .node')].find(
            (node) => node.dataset.verb === activeVerb,
          );
    // M12 is a continuous MuJoCo run, not a trace of benchmark skill calls.
    ticket.hidden = recorded;
    transfer.hidden = (!recorded && !step) || panel.querySelectorAll('.trail button').length !== 1;
    const start = (step || active).getBoundingClientRect();
    const end = (joint.querySelector('[aria-current=step]') || joint).getBoundingClientRect();
    const host = graph.getBoundingClientRect();
    const portrait = host.width <= 759 || innerWidth <= innerHeight * 1.06;
    const x = portrait ? host.width * 0.5 : start.x - host.x + start.width / 2;
    const y = portrait || recorded ? -14 : start.bottom - host.y + 8;
    // Turn toward the path label through the clear area of the masthead.
    const tx = end.right - host.x + 8;
    const ty = end.top - host.y + end.height / 2;
    const hub = portrait ? host.width * 0.672 : Math.max(host.width * 0.54, tx + 100);
    const bend = ty - y;
    const d = [
      'M',
      x,
      y,
      'C',
      x,
      y + bend * 0.21,
      hub,
      y + bend * 0.17,
      hub,
      y + bend * 0.5,
      'C',
      hub,
      y + bend * 0.95,
      hub,
      ty,
      tx,
      ty,
    ].join(' ');
    for (const p of paths) p.setAttribute('d', d);
    const length = paths[0].getTotalLength();
    linePoints = Array.from({ length: 151 }, (_, i) => paths[0].getPointAtLength((length * i) / 150));
    top = host.y + scrollY - innerHeight;
    span = innerHeight;
    if (step) ticket.querySelector('img').src = step.querySelector('img').src;
    ticket.querySelector('b').textContent = '/' + panel.dataset.verb;
    measure = false;
    last = undefined;
  }
  function frame() {
    queue = 0;
    if (measure) layout();
    if (!linePoints.length) return;
    const progress = clamp((scrollY - top) / span);
    if (last === progress) return;
    last = progress;
    const amount = clamp((progress - 0.035) / 0.656);
    const a = clamp(amount * 8) * clamp((0.89 - amount) * 5);
    transport.style.setProperty('--transport', clamp(1 - progress * 7.5));
    transfer.style.opacity = clamp((amount - 0.1) * 10) * clamp((0.96 - progress) * 5);
    inspect.style.setProperty('--unfold', clamp((progress - 0.115) / 0.61));
    graph.classList.toggle('in-frame', progress > 0.38);
    if (progress <= 0.035 || progress >= 0.96) return;
    const point = linePoints[Math.round(150 * amount)];
    ticket.style.transform =
      'translate3d(' +
      point.x +
      'px,' +
      point.y +
      'px,0) translate(-50%,-50%) scale(' +
      (0.54 + 0.46 * a) +
      ')';
    ticket.style.opacity = a;
    paths[1].style.strokeDashoffset = 1 - amount;
  }
  function request() {
    if (!queue) queue = requestAnimationFrame(frame);
  }
  function refresh() {
    measure = true;
    request();
  }
  stage.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'transform' && e.target.matches('.current')) refresh();
  });
  const resize = new ResizeObserver(refresh);
  for (const el of [stage, graph, joint, panel]) resize.observe(el);
  new MutationObserver(refresh).observe(panel, { attributes: true, attributeFilter: ['data-verb'] });
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', refresh);
  refresh();
  return { refresh };
}
