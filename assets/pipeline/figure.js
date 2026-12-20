(() => {
  const root = document.getElementById('pipeline');
  const tabs = [...root.querySelectorAll('.pipeline-tabs button')];
  const panels = tabs.map(button => document.getElementById(button.getAttribute('aria-controls')));
  function select(index) {
    tabs.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      panels[i].hidden = i !== index;
    });
  }
  const language = document.querySelector('.language');
  function openPanel(index, updateURL) {
    select(index);
    const panel = tabs[index].dataset.panel;
    const url = new URL(location.href);
    const alternate = new URL(language.href);
    alternate.searchParams.set('panel', panel);
    language.href = alternate.href;
    if (updateURL) {
      url.hash = '';
      url.searchParams.set('panel', panel);
      history.replaceState(null, '', url);
    }
  }
  tabs.forEach((button, i) => button.addEventListener('click', () => openPanel(i, true)));
  function restore() {
    const param = new URLSearchParams(location.search).get('panel');
    const key = location.hash.startsWith('#figure-') ? location.hash.slice(8) : param;
    const index = tabs.findIndex(button => button.dataset.panel === key);
    openPanel(index < 0 ? tabs.findIndex(button => button.dataset.panel === 'plan') : index, false);
  }
  restore();
  document.documentElement.classList.remove('selecting-panel');
  window.addEventListener('hashchange', restore);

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
      picture.src = picture.dataset.src;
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
