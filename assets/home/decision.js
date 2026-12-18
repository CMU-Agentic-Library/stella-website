import { agentMark, agentName, home, t } from './content.js';

// The viewer controls the hinge. Once the pot becomes visible, switch to
// the public response immediately following the open() action.
export function mountDecision(section) {
  const cues = [
    {
      start: 57.133,
      label: t('Open the door', '打开炉门'),
      title: t('What’s inside?', '微波炉里有什么？'),
      prompt: t(
        'Can the robot heat the oatmeal in the microwave? Open the door to find out.',
        '机器人要热一碗燕麦粥。打开炉门，看看微波炉能不能用。',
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
        'A metal pot blocks the microwave. The agent can still heat the oatmeal by switching to the stove.',
        '微波炉里有一口金属锅。智能体改用灶台，照样能热好燕麦粥。',
      ),
      copy: t(
        'There’s a metal pot inside. I’ll leave it in place and check the stove.',
        '里面有一口金属锅。先把门关好，带着粥去看灶台。',
      ),
    },
  ];
  const frame = (n) => home + 'hinge/' + n + '.webp';
  section.innerHTML = `
  <div class="decision-inner">
   <div class="case-copy">
    <div class="eyebrow"><span>T07</span> ${t('Heat breakfast', '热早餐')} <small>${t('Blender reenactment', 'Blender 重演')}</small></div>
    <h2 id="case-title"></h2>
    <p class="case-prompt"></p>
    <div class="fork">
    <a href="#demo-breakfast" data-start="44.3"><img width="288" height="180" loading="lazy" src="${home}thumbs/bowl.webp" alt=""><b>/pick</b><span>${t('Oatmeal', '燕麦粥')}</span></a>
    <i>→</i>
    <a href="#demo-breakfast" data-start="57.133"><img width="288" height="180" loading="lazy" src="${home}thumbs/open.webp" alt=""><b>/open</b><span>${t('Microwave', '微波炉')}</span></a>
    <i>→</i>
    <a href="#demo-breakfast" data-start="83.067"><img width="288" height="180" loading="lazy" src="${home}thumbs/heat.webp" alt=""><b>/heat</b><span>${t('Stove', '灶台')}</span></a>
    </div>
    <div class="voice">${agentMark}<div><b>${agentName}</b><p aria-live="polite"></p>
    <a class="run-link" href="#demo-breakfast"></a></div></div>
   </div>
   <div class="appliance">
    <button class="appliance-view"><img loading="lazy" alt="" src="${frame(0)}" width="1120" height="840"></button>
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
    find('.fork a:nth-of-type(2) img').src =
      home + (state ? 'traces/breakfast-revise.webp' : 'thumbs/open.webp');
    find('.voice p').textContent = cue.copy;
    find('.handle button').textContent = cue.label;
    toggle.setAttribute('aria-label', cue.label);
    const link = find('.run-link');
    link.dataset.start = cue.start;
    link.textContent =
      t('Watch the Isaac Sim replay', '查看仿真录像') + ' · ' + (state ? '01:01' : '00:57') + ' ↗';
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
      const r = Math.min(1, (time - start) / 850);
      set(Math.round(from + (to - from) * r));
      if (r < 1) animation = requestAnimationFrame(rotate);
    }
    animation = requestAnimationFrame(rotate);
  }
  toggle.onclick = move;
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
