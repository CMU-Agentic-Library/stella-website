(() => {
  const library = document.querySelector('#task-library').content;
  const browser = document.querySelector('#task-browser');
  const list = browser.querySelector('#task-list');
  const slot = browser.querySelector('#task-selection');
  const trail = browser.querySelector('.browse-path');
  const filter = browser.querySelector('#category');
  const guide = document.querySelector('.catalog-guide');
  const dialog = document.querySelector('.t01-lightbox');
  const zh = document.documentElement.lang.startsWith('zh');
  const text = (en, cn) => zh ? cn : en;
  const tasks = new Map();
  const variants = new Map();
  const categories = new Map([...filter.options].map(option => [option.value, option.text]));
  const el = (tag, label, style) => {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    if (style) node.className = style;
    return node;
  };

  // Keep the original articles inert until their variant is selected.
  for (const link of list.querySelectorAll('.task-index a')) {
    const id = link.hash.slice(1);
    const source = library.getElementById(id);
    const title = source.querySelector('.t01-intro h3').textContent.trim();
    const task = {id, link, source, title, number: link.textContent.trim(), variants: []};
    link.title = title;
    link.setAttribute('aria-label', task.number + ' · ' + title);
    tasks.set(id, task);
    for (const jump of source.querySelectorAll('.t01-jump a')) {
      const key = jump.hash.slice(1);
      const card = library.getElementById(key);
      const number = jump.querySelector('span').textContent;
      const label = jump.textContent.slice(number.length).trim();
      const variant = {id: key, task, card, number, label, category: card.dataset.category};
      task.variants.push(variant);
      variants.set(key, variant);
    }
  }

  function crumb(label, hash) {
    const item = el(hash ? 'a' : 'span', label);
    if (hash) item.href = '#' + hash;
    else item.setAttribute('aria-current', 'page');
    trail.append(item);
  }

  function chooseVariant(task, options) {
    const heading = el('div', '', 'variant-heading');
    heading.append(el('h3', task.title), el('span', text(
      options.length + (options.length === 1 ? ' variant' : ' variants'),
      options.length + ' 个变体')));
    const menu = el('nav', '', 'variant-menu');
    menu.setAttribute('aria-label', text('Select a variant', '选择变体'));
    for (const v of options) {
      const link = el('a');
      link.href = '#' + v.id;
      const category = el('span', categories.get(v.category), 'variant-group');
      category.dataset.category = v.category;
      link.append(el('span', v.number, 'variant-number'), el('span', v.label), category);
      menu.append(link);
    }
    slot.append(heading, menu);
  }

  function showCard(v) {
    const about = el('details', '', 'task-notes');
    about.append(el('summary', text('Task overview and image guide', '任务概览与读图说明')));
    for (const note of v.task.source.querySelectorAll('.t01-intro,.t01-evidence-note,.tw-placement-legend,.t01-source')) {
      about.append(note.cloneNode(true));
    }
    slot.append(v.card.cloneNode(true), about);
  }

  let activeTask;
  let activeVariant;
  function render(task, variant, move = false) {
    const matches = v => !filter.value || v.category === filter.value;
    if (variant && !matches(variant)) filter.value = '';
    if (task && !task.variants.some(matches)) filter.value = '';
    activeTask = task;
    activeVariant = variant;
    for (const t of tasks.values()) t.link.hidden = !t.variants.some(matches);
    list.hidden = !!task;
    slot.hidden = !task;
    slot.replaceChildren();
    trail.replaceChildren();
    crumb(text('All tasks', '全部任务'), task && 'tasks');
    if (task) {
      crumb(task.number, variant && task.id);
      if (variant) {
        crumb(text('Variant ', '变体 ') + variant.number);
        showCard(variant);
      } else {
        chooseVariant(task, task.variants.filter(matches));
      }
    }
    if (move) {
      const heading = browser.querySelector('.browse-path [aria-current]');
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
      (task ? browser : document.getElementById('tasks')).scrollIntoView({block: 'start', behavior: 'instant'});
    }
  }

  function navigate(id, move) {
    const variant = variants.get(id);
    const task = variant?.task || tasks.get(id);
    if (task || !id || id === 'tasks' || id === 'dataset-switch') {
      render(task, variant, move && !!id && id !== 'dataset-switch');
    } else {
      const target = document.getElementById(id);
      if (target && guide.contains(target)) {
        guide.open = true;
        target.scrollIntoView({block:'start'});
      }
    }
  }
  browser.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigate(link.hash.slice(1), true);
  });
  filter.addEventListener('change', () => {
    const accepts = v => !filter.value || filter.value === v.category;
    const task = activeTask?.variants.some(accepts) ? activeTask : undefined;
    const variant = activeVariant && accepts(activeVariant) ? activeVariant : undefined;
    history.replaceState(null, '', '#' + (variant?.id || task?.id || 'tasks'));
    if (!variant) render(task);
  });
  window.addEventListener('hashchange', () => navigate(location.hash.slice(1), true));
  render();
  if (location.hash) navigate(location.hash.slice(1), true);

  // Delegation also covers layouts and images inside newly mounted cards.
  document.addEventListener('click', event => {
    const tab = event.target.closest('[data-layout]');
    if (tab) {
      const card = tab.closest('.t01-variant');
      for (const button of card.querySelectorAll('[data-layout]')) {
        button.setAttribute('aria-pressed', String(tab === button));
      }
      for (const panel of card.querySelectorAll('[data-layout-panel]')) {
        panel.hidden = panel.dataset.layoutPanel !== tab.dataset.layout;
      }
    }
    const zoom = event.target.closest('.t01-zoom');
    if (zoom) {
      const img = dialog.querySelector('img');
      img.src = zoom.dataset.image;
      img.alt = zoom.querySelector('img').alt;
      dialog.showModal();
    }
    if (event.target === dialog) dialog.close();
  });
})();
