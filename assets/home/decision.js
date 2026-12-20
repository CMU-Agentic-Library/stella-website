import { agentMark, agentName, home, t } from './content.js';

// The viewer controls the hinge. Once the pot becomes visible, switch to
// the public response immediately following the open() action.
export function mountDecision(section) {
  const cues = [
    {
      start: 57.133,
      label: t('Pull to open', '拉开炉门'),
      title: t('What’s inside?', '微波炉里有什么？'),
      prompt: t(
        'Can the robot heat the oatmeal here? Drag the handle to the left to look inside.',
        '这碗燕麦粥能用微波炉加热吗？向左拖动把手，看看里面有什么。',
      ),
      copy: t(
        'I’m holding the oatmeal. My other hand is free to open the door.',
        '我正端着燕麦粥，可以用另一只手打开微波炉。',
      ),
    },
    {
      start: 61.833,
      label: t('Close the door', '关上炉门'),
      title: t('A change of plan', '换个办法热早餐'),
      prompt: t(
        'A metal pot leaves no room for the bowl. The agent switches to the stove to heat the oatmeal.',
        '金属锅占了微波炉，放不下粥碗。智能体改用灶台，把燕麦粥热好。',
      ),
      copy: t(
        'There’s a metal pot inside. I’ll leave it in place and check the stove.',
        '里面有一口金属锅。先把门关好，带着粥去看灶台。',
      ),
    },
  ];
  const frame = (n) => home + 'hinge/' + n + '.webp?v=manual-door';
  section.innerHTML = `
  <div class="decision-inner">
   <div class="case-copy">
    <div class="eyebrow"><span>T07</span> ${t('Heat breakfast', '热早餐')} <small>${t('Blender · Manual door', 'Blender 重演 · 手拉门')}</small></div>
    <h2 id="case-title"></h2>
    <p class="case-prompt"></p>
    <div class="fork">
    <a href="#demo-breakfast" data-start="44.3"><img width="288" height="180" loading="lazy" src="${home}thumbs/bowl.webp?v=meals-v1" alt=""><b>/pick</b><span>${t('Oatmeal', '燕麦粥')}</span></a>
    <i>→</i>
    <a href="#demo-breakfast" data-start="57.133"><img width="288" height="180" loading="lazy" class="door-thumb" src="${frame(0)}" alt=""><b>/open</b><span>${t('Microwave', '微波炉')}</span></a>
    <i>→</i>
    <a href="#demo-breakfast" data-start="83.067"><img width="288" height="180" loading="lazy" src="${home}thumbs/heat.webp?v=meals-v1" alt=""><b>/heat</b><span>${t('Stove', '灶台')}</span></a>
    </div>
    <div class="voice">${agentMark}<div><b>${agentName}</b><p aria-live="polite"></p>
    <a class="run-link" href="#demo-breakfast"></a></div></div>
   </div>
   <div class="appliance">
    <button class="appliance-view"><img draggable="false" loading="lazy" alt="" src="${frame(0)}" width="1120" height="840"></button>
    <div class="handle"><input type="range" min="0" max="24" step="1" value="0" aria-label="${t('Microwave door opening', '微波炉门开合程度')}"><button></button></div>
   </div>
  </div>`;
  const find = (s) => section.querySelector(s);
  const control = find('input'),
    photo = find('.appliance-view img'),
    toggle = find('.appliance-view');
  let active = -1,
    animation,
    loaded = false;
  const images = [];
  function preload() {
    if (loaded) return;
    loaded = true;
    // Load both endpoints and the reveal first when the reader scrolls here.
    for (const j of new Set([24, 12, ...Array.from({ length: 24 }, (_, i) => i)])) {
      const image = new Image();
      image.src = frame(j);
      images.push(image);
    }
  }
  function set(n) {
    photo.src = frame(n);
    control.value = n;
    control.style.setProperty('--amt', (n * 100) / 24 + '%');
    control.setAttribute('aria-valuetext', Math.round((n * 100) / 24) + '%');
    const state = Number(n >= 12);
    if (state === active) return;
    active = state;
    const cue = cues[state];
    section.classList.toggle('discovered', !!state);
    find('h2').textContent = cue.title;
    find('.case-prompt').textContent = cue.prompt;
    find('.door-thumb').src = frame(state ? 24 : 0);
    find('.voice p').textContent = cue.copy;
    find('.handle button').textContent = cue.label;
    toggle.setAttribute('aria-label', cue.label);
    const link = find('.run-link');
    link.dataset.start = cue.start;
    link.textContent =
      t('Cycles replay · Pull handle', 'Cycles 重演 · 拉门') + ' · ' + (state ? '01:01' : '00:57') + ' ↗';
  }
  function move() {
    preload();
    cancelAnimationFrame(animation);
    const from = Number(control.value),
      to = active ? 0 : 24;
    if (
      document.body.classList.contains('paused') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      set(to);
      return;
    }
    const start = performance.now();
    function rotate(time) {
      const r = Math.min(1, Math.max(0, (time - start) / 850));
      set(Math.round(from + (to - from) * r));
      if (r < 1) animation = requestAnimationFrame(rotate);
    }
    animation = requestAnimationFrame(rotate);
  }
  // Keep vertical scrolling on touchscreens. A completed drag also emits
  // a click in some browsers, which must not reverse the selected angle.
  let drag;
  toggle.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    preload();
    cancelAnimationFrame(animation);
    drag = {id: event.pointerId, x: event.clientX, frame: Number(control.value), moved: false};
    toggle.setPointerCapture(event.pointerId);
  };
  toggle.onpointermove = (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = drag.x - event.clientX;
    if (!drag.moved && Math.abs(dx) < 5) return;
    drag.moved = true;
    const angle = drag.frame + 24 * dx / (toggle.clientWidth * 0.58);
    set(Math.min(24, Math.max(0, Math.round(angle))));
  };
  toggle.onpointercancel = () => { drag = null; };
  toggle.onpointerup = (event) => {
    if (drag?.id === event.pointerId) drag.id = null;
  };
  toggle.onclick = (event) => {
    if (!event.detail || !drag?.moved) move();
    drag = null;
  };
  find('.handle button').onclick = move;
  control.oninput = () => {
    cancelAnimationFrame(animation);
    preload();
    set(Number(control.value));
  };
  set(0);
  const observer = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        preload();
        observer.disconnect();
      }
    },
    { rootMargin: '0px' },
  );
  observer.observe(toggle);
}
