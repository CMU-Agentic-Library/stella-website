(() => {
  const root = document.getElementById('demos');
  const scene = root.querySelector('.scene');
  const image = scene.querySelector('img');
  const zh = document.documentElement.lang.startsWith('zh');
  const local = (en, cn) => zh ? cn : en;
  const angle = root.querySelector('.angle');
  const initial = {src: image.src, alt: image.alt};
  angle.addEventListener('click', () => {
    const overhead = scene.classList.toggle('overhead');
    image.src = overhead ? angle.dataset.image : initial.src;
    image.alt = overhead ? local('Malo and the kitchen island viewed from above', '俯视厨房中岛和 Malo') : initial.alt;
    angle.querySelector('span').textContent = overhead ? local('Front view', '正面') : local('Overhead', '俯视');
    scene.querySelector('.t01-zoom').dataset.image = image.src;
  });
  const dialog = document.getElementById('watch-episode');
  const video = dialog.querySelector('video');
  const title = dialog.querySelector('#film-title');
  const entries = [...root.querySelectorAll('a.take')];
  const notes = dialog.querySelector('.screen-notes');
  const steps = notes.querySelector('ol');
  const stamp = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2,'0');
  const caption = document.createElement('div');
  caption.className='film-caption';
  caption.lang='en';
  video.after(caption);
  let turns = [];
  function syncTurn() {
    const current = turns.findLast(t => t.start <= video.currentTime);
    const text = current && video.currentTime < current.end ? current.text : '';
    if (caption.textContent !== text) caption.textContent = text;
  }
  video.addEventListener('timeupdate',syncTurn);
  video.addEventListener('seeked',syncTurn);
  let active;
  async function show(link, play) {
    active = link;
    turns=[];
    caption.textContent='';
    title.textContent = link.dataset.title;
    notes.querySelector('p').textContent = link.dataset.description;
    const info = notes.querySelector('.screen-data');
    info.replaceChildren();
    for (const label of link.dataset.stats.split('|')) {
      const tag = document.createElement('span');
      tag.textContent = label;
      info.append(tag);
    }
    const direct = document.createElement('a');
    direct.href = link.href;
    direct.textContent = local('Open MP4 ↗','打开 MP4 ↗');
    direct.target='_blank';
    direct.rel='noopener';
    info.append(direct);
    steps.replaceChildren();
    const details = notes.querySelector('details');
    details.open = false;
    details.hidden = true;
    video.poster = link.querySelector('img').src;
    video.src = link.href;
    video.setAttribute('aria-label', title.textContent);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    if (play) video.play().catch(() => {});
    try {
      const response = await fetch(link.dataset.steps);
      if (!response.ok) return;
      const loaded = await response.json();
      if (link !== active) return;
      turns=loaded;
      syncTurn();
      const highlight = {
        'demo-breakfast': [10, local('Switch to the stove', '改用灶台')],
        'demo-lid': [5, local('Place the lid', '盖上锅盖')],
        'demo-plate': [16, local('Consider a plate', '考虑用盘子代替锅盖')]
      }[link.id];
      const seek = time => {
        video.currentTime = time;
        video.play().catch(() => {});
        dialog.scrollTop = 0;
      };
      if (highlight && turns[highlight[0]]) {
        const start = turns[highlight[0]].start;
        const cue = document.createElement('button');
        cue.className = 'cue';
        cue.type = 'button';
        cue.textContent = '▶  ' + stamp(start) + '  ' + highlight[1];
        cue.addEventListener('click', () => seek(start));
        info.insertBefore(cue, direct);
      }
      for (const t of turns) {
        const row = document.createElement('li');
        const jump = document.createElement('button');
        jump.type = 'button';
        jump.textContent = stamp(t.start);
        jump.addEventListener('click', () => seek(t.start));
        const line = document.createElement('span');
        line.lang='en';
        line.textContent=t.text;
        const code = document.createElement('code');
        code.textContent = t.call;
        line.append(code);
        row.append(jump,line);
        steps.append(row);
      }
      details.hidden = false;
    } catch { /* Playback and the direct link remain available offline. */ }
  }
  const route = () => entries.find(el => location.hash === '#' + el.id);
  let back;
  for (const link of entries) link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    back=location.href;
    history.replaceState(null,'','#'+link.id);
    show(link,true);
  });
  dialog.querySelector('.close-film').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (route()) history.replaceState(null,'',back || '#demos');
    active=null;
  });
  function restore() {
    const link=route();
    if (link) show(link,false);
    else if (dialog.open) dialog.close();
  }
  window.addEventListener('hashchange',restore);
  restore();
})();
