import { agentMark, agentName, home, t } from './content.js?v=steaming-1';

// This is an editorial summary of the recorded run. The transcript is in the player.
export function mountDecision(section) {
  const cues = [
    {
      start: 14.27,
      label: t('Pull to open', '拉开炉门'),
      title: t('What’s inside?', '微波炉里有什么？'),
      prompt: t('Drag the handle to see what Astra found when it opened the microwave.',
        '向左拖动把手，看看 Astra 打开微波炉时发现了什么。'),
      copy: t('Astra found the food on the island and checked the microwave before picking up the bowl.',
        'Astra 在岛台发现了食物，取碗前先检查了微波炉。'),
    },
    {
      start: 39.33,
      label: t('Close the door', '关上炉门'),
      title: t('An occupied microwave', '微波炉被占用了'),
      prompt: t('A pot blocks the microwave. The robot could put the bowl on the steamer rack, cover the pot and turn on the cooktop.',
        '锅占住了微波炉。机器人可以把碗放到蒸架上，盖好锅盖，再打开电磁炉。'),
      copy: t('The pot stayed put. Astra served the food cold and earned partial credit for delivery.',
        '锅没能取出。Astra 把冷食送到了餐桌上，获得送达的部分分数。'),
    },
  ];
  const frame = (n) => home + 'hinge/' + n + '.webp?v=kitchen-graph-1';
  section.innerHTML = `
  <div class="decision-inner">
   <div class="case-copy">
    <div class="eyebrow">${t('Heat breakfast', '热早餐')} <small>${t('Interactive scene · Blender Cycles', '交互场景 · Blender Cycles')}</small></div>
    <h3 id="case-title"></h3>
    <p class="case-prompt"></p>
    <div class="fork">
    <a href="#demo-breakfast" data-start="14.27"><img width="288" height="180" loading="lazy" class="door-thumb" src="${frame(0)}" alt=""><b>/open</b><span>${t('Microwave', '微波炉')}</span></a>
    <i>→</i>
    <a href="#demo-breakfast" data-start="20.53"><img width="288" height="180" loading="lazy" src="${home}thumbs/bowl.webp?v=steaming-1" alt=""><b>/pick</b><span>${t('Food bowl', '食物碗')}</span></a>
    <i>→</i>
    <a href="#demo-breakfast" data-start="101.33"><img width="288" height="180" loading="lazy" src="${home}thumbs/serve.webp" alt=""><b>/place</b><span>${t('Dining table', '餐桌')}</span></a>
    </div>
    <div class="voice">${agentMark}<div><b>${agentName}</b><p aria-live="polite"></p>
    <a class="run-link" href="#demo-breakfast"></a></div></div>
   </div>
   <div class="appliance">
    <button class="appliance-view"><img draggable="false" loading="lazy" alt="" src="${frame(0)}" width="1440" height="1080"></button>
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
    find('#case-title').textContent = cue.title;
    find('.case-prompt').textContent = cue.prompt;
    find('.door-thumb').src = frame(state ? 24 : 0);
    find('.voice p').textContent = cue.copy;
    find('.handle button').textContent = cue.label;
    toggle.setAttribute('aria-label', cue.label);
    const link = find('.run-link');
    link.dataset.start = cue.start;
    link.textContent =
      t('Watch the replay', '观看重演') + ' · ' + (state ? '00:39' : '00:14') + ' ↗';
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
