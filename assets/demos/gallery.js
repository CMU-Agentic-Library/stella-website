(() => {
  const root = document.getElementById('demos');
  const scene = document.querySelector('#simulation .scene');
  const image = scene.querySelector('img');
  const zh = document.documentElement.lang.startsWith('zh');
  const local = (en, cn) => zh ? cn : en;
  const angle = scene.querySelector('.angle');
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
  const grid = root.querySelector('.takes');
  const language = document.querySelector('.language');
  language.addEventListener('click', () => {
    const bounds = root.getBoundingClientRect();
    const line = Math.min(innerHeight / 2, 320);
    if (bounds.top <= line && bounds.bottom > line) language.hash = 'demos';
  });
  let reveal = () => {};
  if (entries.length > 3) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'more-films';
    more.setAttribute('aria-controls', grid.id);
    function expand(value) {
      grid.classList.toggle('preview-only', !value);
      more.setAttribute('aria-expanded', String(value));
      more.textContent = value
        ? local('Show fewer episodes', '收起视频')
        : local('View all ' + entries.length + ' episodes', '查看全部 ' + entries.length + ' 段视频');
    }
    reveal = () => expand(true);
    expand(false);
    more.addEventListener('click', () => {
      const wasOpen = more.getAttribute('aria-expanded') === 'true';
      expand(!wasOpen);
      if (wasOpen) grid.scrollIntoView({block: 'center'});
    });
    grid.after(more);
  }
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
    const example = document.createElement('a');
    example.href = link.dataset.taskLink;
    example.textContent = local('Task & scoring ↗', '场景和评分 ↗');
    example.target = '_blank';
    example.rel = 'noopener';
    example.className = 'sample-link';
    info.append(example);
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
        'demo-breakfast': [10, local('Breakfast arrives cold', '送到了，但还是冷的')],
        'demo-lid': [5, local('Place the lid', '盖上锅盖')],
        'demo-plate': [16, local('Consider a plate', '考虑用盘子代替锅盖')]
      }[link.id] || [Number(link.dataset.cue), link.dataset.action];
      const seek = time => {
        video.currentTime = time;
        video.play().catch(() => {});
        dialog.scrollTop = 0;
      };
      const chapters = link.id === 'demo-fridge'
        ? [highlight, [16, local('Side grip', '尝试侧抓')], [37, local('Change posture', '调整姿势')]]
        : [highlight];
      const controls = chapters.length > 1 ? document.createElement('div') : info;
      if (controls !== info) {
        controls.className = 'film-chapters';
        info.append(controls);
      }
      for (const [index, label] of chapters) {
        if (!turns[index]) continue;
        const start = turns[index].start;
        const cue = document.createElement('button');
        cue.className = 'cue';
        cue.type = 'button';
        cue.textContent = '▶  ' + stamp(start) + '  ' + label;
        cue.addEventListener('click', () => seek(start));
        controls.insertBefore(cue, controls === info ? example : null);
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
    if (route()) {
      history.replaceState(null,'',back || '#demos');
      if (!back) root.scrollIntoView({block:'start', behavior:'instant'});
    }
    back = null;
    active=null;
  });
  function restore() {
    const link=route();
    if (link) {
      if (entries.indexOf(link) >= 3) reveal();
      show(link,false);
    }
    else if (dialog.open) dialog.close();
  }
  window.addEventListener('hashchange',restore);
  restore();
})();
