(() => {
  const root = document.getElementById('pipeline');
  const tabs = [...root.querySelectorAll('.pipeline-tabs button')];
  const panels = [...root.querySelectorAll('.pipeline-panels img')];
  function select(index) {
    tabs.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      panels[i].hidden = i !== index;
    });
  }
  tabs.forEach((button, i) => button.addEventListener('click', () => select(i)));
  const initial = new URL(location.href);
  const requested = tabs.findIndex(button => button.dataset.panel === initial.searchParams.get('panel'));
  if (requested >= 0) {
    select(requested);
    initial.searchParams.delete('panel');
    history.replaceState(null, '', initial);
  }
  // Retain the current figure and subpanel when switching languages after scrolling.
  const language = document.querySelector('.language');
  language.addEventListener('click', () => {
    const rect = root.getBoundingClientRect();
    const line = Math.min(innerHeight / 2, 320);
    if (rect.top > line || rect.bottom < line) return;
    const target = new URL(language.href);
    target.hash = 'pipeline';
    if (tabs[0].offsetWidth) {
      target.searchParams.set('panel', tabs.find(button => button.getAttribute('aria-pressed') === 'true').dataset.panel);
    }
    language.href = target.href;
  });

  const dialog = root.querySelector('dialog');
  const scroll = dialog.querySelector('.pipeline-scroll');
  const picture = scroll.querySelector('img');
  const [less, more, close] = dialog.querySelectorAll('button');
  const output = dialog.querySelector('output');
  let zoom;
  function resize(value) {
    const ratio = (scroll.scrollLeft + scroll.clientWidth / 2) / scroll.scrollWidth;
    const y = (scroll.scrollTop + scroll.clientHeight / 2) / scroll.scrollHeight;
    zoom = Math.min(500, Math.max(100, value));
    picture.style.width = zoom + '%';
    scroll.toggleAttribute('data-zoomed', zoom > 100);
    output.value = zoom + '%';
    less.disabled = zoom === 100;
    more.disabled = zoom === 500;
    scroll.scrollLeft = ratio * scroll.scrollWidth - scroll.clientWidth / 2;
    scroll.scrollTop = y * scroll.scrollHeight - scroll.clientHeight / 2;
  }
  for (const button of root.querySelectorAll('[data-expand]')) {
    button.addEventListener('click', () => {
      picture.src = root.querySelector('.pipeline-wide img').src;
      dialog.showModal();
      resize(innerWidth < 700 ? 300 : 100);
      scroll.scrollTo(0, 0);
    });
  }
  less.onclick = () => resize(zoom - 50);
  more.onclick = () => resize(zoom + 50);
  close.onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  let drag;
  scroll.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || zoom === 100) return;
    scroll.setPointerCapture(event.pointerId);
    drag = [event.clientX + scroll.scrollLeft, event.clientY + scroll.scrollTop];
    scroll.classList.add('dragging');
  });
  scroll.addEventListener('pointermove', event => {
    if (drag) scroll.scrollTo(drag[0] - event.clientX, drag[1] - event.clientY);
  });
  scroll.addEventListener('lostpointercapture', () => {
    drag = null;
    scroll.classList.remove('dragging');
  });
})();
