(() => {
  const library = document.querySelector('#task-library').content;
  const browser = document.querySelector('#task-browser');
  const list = browser.querySelector('#task-list');
  const slot = browser.querySelector('#task-selection');
  const trail = browser.querySelector('.browse-path');
  const filter = browser.querySelector('#category');
  const substitution = browser.querySelector('#substitution');
  const filters = [filter, substitution].filter(Boolean);
  const query = browser.querySelector('#find-task');
  const gtIndex = JSON.parse(document.getElementById('gt-routes')?.textContent || '{}');
  const zh = document.documentElement.lang.startsWith('zh');
  const training = library.getElementById('task-n01');
  const home = document.querySelector('.mast .word');
  const names = (training && !zh ?
    'Breakfast in bed|Rinsing cup|Desk bin|Tidy the room|Store blocks|Paint palette|Deliver oranges|Movie snacks|Send a parcel|Teddy’s bed|Catch a leak|Paperweight|Bath toy|Pencil holder|Pack a picnic|Roll dough|Pot stand|Craft box|Pack books|Tea party|Heat and serve breakfast|Hand soap|Dish sponge|Hair clips|Sunny spot|Fruit salad|Winter clothes|Unpack a parcel|Return spices|School supplies' :
    training ?
    '床上早餐|漱口杯|书桌垃圾桶|整理房间|收纳积木|调色盘|送橘子|电影零食|寄包裹|小熊床|接漏水|压住作业本|洗澡玩具|收纳铅笔|准备野餐|擀饺子皮|垫锅|手工盒|装书搬家|玩具茶会|加热早餐并送到餐桌|补充洗手液|洗碗海绵|归还发卡|给花找阳光|水果沙拉|收冬衣|拆快递|归还调料|上学准备' :
    zh ?
    '早餐读物|搭积木|收好厨具|准备饮品|文具准备|展示积木|加热早餐并送到餐桌|擦拭台面|番茄料理|物品归位|收纳安排|整理物品|摆餐具|收好图书|盖汤锅|准备零食|藏物品|晚餐餐具|垃圾回收|归还瓶子|寻找用品|整理采购|捡起物品|送餐|招待客人|儿童物品|冷藏食品|床边水杯|清理餐桌|准备餐具' :
    'Breakfast reading|Toy tower|Kitchen tools|Drink station|Desk supplies|Block display|Heat and serve breakfast|Wipe surfaces|Tomato dish|Put things away|Storage choices|Tidy up|Set the table|Store books|Cover the pot|Pack a snack|Hide objects|Dinner settings|Recycling|Return a bottle|Find supplies|Store groceries|Dropped items|Deliver food|Serve a guest|Kids’ things|Chill food|Bedside cup|Clear the table|Meal preparation').split('|');
  const empty = document.createElement('p');
  empty.className = 'empty';
  list.append(empty);
  const dialog = document.querySelector('.t01-lightbox');
  const text = (en, cn) => zh ? cn : en;
  const tasks = new Map();
  const variants = new Map();
  const type = () => substitution?.value || '';
  const categories = new Map([...filter.options].map(option => [option.value, option.text]));
  const el = (tag, label, style) => {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    if (style) node.className = style;
    return node;
  };

  home.setAttribute('aria-label', text('STELLA project overview', 'STELLA 项目概览'));
  const guide = text(
    'Choose a task, then a variant to see the scene and how it is scored.',
    '选择任务，再选一个变体，查看场景布置和评分条件。');
  const prompt = el('p', guide, 'browse-prompt');
  list.prepend(prompt);
  // Keep the original articles inert until their variant is selected.
  for (const link of list.querySelectorAll('.task-index a')) {
    const id = link.hash.slice(1);
    const source = library.getElementById(id);
    const title = source.querySelector('.task-title').textContent.trim();
    const task = {id, link, source, title, number: link.textContent.trim(), variants: []};
    const name = names[Number(task.number.slice(1))-1] || title;
    task.name = name;
    const count = el('small', '', 'collection-count');
    count.hidden = true;
    task.count = count;
    link.replaceChildren(el('span', name), count);
    task.keywords = [task.number, name, title].join(' ').toLowerCase();
    link.title = title;
    tasks.set(id, task);
    for (const jump of source.querySelectorAll('.t01-jump a')) {
      const key = jump.hash.slice(1);
      const card = library.getElementById(key);
      const number = jump.querySelector('span').textContent;
      const label = jump.textContent.slice(number.length).trim();
      const panels = [...card.querySelectorAll('[data-layout-panel]')];
      const kinds = new Map(panels.map(panel => {
        const layout = panel.dataset.layoutPanel;
        return [layout, gtIndex[task.number + '/' + layout]?.substitution];
      }));
      const variant = {id: key, task, card, number, label, category: card.dataset.category, panels, kinds};
      task.keywords += ' ' + label.toLowerCase();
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
      const preview = el('div', '', 'preview');
      const source = type() ? v.panels.find(panel => matchesLayout(v, panel.dataset.layoutPanel)) : v.card;
      const photo = source.querySelector('img[src*="_find_"]') || source.querySelector('img');
      if (photo) {
        const image = photo.cloneNode();
        image.alt = '';
        preview.append(image);
      }
      preview.append(el('span', v.number, 'variant-number'));
      link.append(preview, el('span', v.label), category);
      menu.append(link);
    }
    slot.append(heading, menu);
  }

  const assetRoot = new URL('.', document.currentScript.src);
  const gtSeed = Number(new URLSearchParams(location.search).get('gtSeed'));
  const initialVariant = location.hash.slice(1);
  const initialLayout = new URLSearchParams(location.search).get('layout');
  const microwaveActions = {
    open: text('Pull the handle', '抓住把手拉开炉门'),
    close: text('Push the door closed', '推紧炉门'),
    stop: text('Open the door to stop heating', '拉开炉门停止加热'),
    press: text('Press Start', '按下启动键'),
    heat: text('Press Start and wait for the target temperature', '按下启动键，等待达到目标温度'),
  };

  function manualDoor(step) {
    const a = step.args;
    if (step.skill === 'press') return a.button === 'kitchen_microwave/start_button';
    return a.articulated === 'kitchen_microwave' || a.appliance === 'kitchen_microwave';
  }

  function roleLabel(step) {
    if (step.expect === 'fail') return text('Expected failure', '预期失败');
    if (step.role === 'recover' || step.role === 'recovery') return text('Recovery', '恢复操作');
    if (step.role === 'alternative') return text('Alternative', '替代方案');
  }

  function heatingPreview(steam) {
    const box = el('details', '', 'gt-preview');
    box.append(el('summary', steam
      ? text('Steamer · Example frames', '蒸锅 · 回放示例')
      : text('Microwave · Example frames', '微波炉 · 回放示例')));
    const pictures = el('div', '', 'gt-pictures');
    const frames = steam ? [
      ['rack-bowl', text('Bowl on the rack', '碗放在蒸架上')],
      ['covered', text('Lid in place', '锅盖已盖好')],
    ] : [
      ['new-side', text('Microwave door and handle', '微波炉门与把手')],
      ['pull-hand', text('Retrieving the heated bowl', '加热后开门取碗')],
    ];
    for (const [name, caption] of frames) {
      const zoom = el('button', '', 't01-zoom');
      zoom.type = 'button';
      const image = el('img');
      image.alt = caption;
      image.loading = 'lazy';
      image.src = zoom.dataset.image = new URL('gt/' + name + '.webp?v=heat-2', assetRoot).href;
      zoom.append(image);
      pictures.append(zoom);
    }
    box.append(pictures);
    box.append(el('p', text('Frames from a test home reference run. The gallery above shows this layout.',
      '示例截自测试屋参考回放。当前布局请看上方场景图。')));
    return box;
  }

  function mountSequence(panel, variant) {
    const task = variant.task.number;
    const layout = panel.dataset.layoutPanel;
    const entry = gtIndex[task + '/' + layout];
    if (!entry) return;
    const seq = panel.querySelector('.t01-sequence');
    const flow = seq.querySelector('.t01-flow');
    const list = seq.querySelector('.t01-steps');
    const sample = [...list.children].map(li => JSON.parse(li.dataset.step));
    const routeLabel = seq.querySelector('.t01-route-id');
    const route = routeLabel.querySelector('code').textContent;
    routeLabel.remove();
    const title = seq.querySelector('h4');
    const count = el('span');
    count.setAttribute('aria-live', 'polite');
    title.replaceChildren(text('Reference skill sequence', '参考技能序列'), count);
    const controls = el('div', '', 'gt-controls');
    const download = el('button', text('Download JSON', '下载 JSON'), 'gt-download');
    const select = el('select');
    select.setAttribute('aria-label', text('Initial conditions', '初始条件'));
    entry.seeds.forEach((seed, i) => {
      const label = seed === entry.sample ? text('Shown scene', '图示场景') : text('Setup ', '初始条件 ') + (i + 1);
      const movie = entry.recordings?.[seed] ? text(' · Video', ' · 回放') : '';
      select.add(new Option(label + movie, seed));
    });
    select.hidden = entry.seeds.length === 1;
    select.value = initialVariant === variant.id && entry.seeds.includes(gtSeed) &&
      (!initialLayout || initialLayout === layout) ? gtSeed : entry.sample;
    const bar = el('div', '', 'gt-bar');
    title.before(bar);
    controls.append(select, download);
    bar.append(title, controls);
    const note = el('p', '', 'gt-note');
    if (entry.alternatives.length || (entry.seeds.length > 1 && (task === 'T07' || task === 'N21'))) {
      note.textContent = text(
        'The steps below match the selected setup. The gallery shows the original setup.',
        '下方步骤对应所选的初始条件。上方图片展示图示场景。');
    }
    if (note.textContent) bar.after(note);
    const replay = el('a', text('Watch this run ↗', '查看本局回放 ↗'), 'gt-watch');
    replay.target = '_blank';
    replay.rel = 'noopener';
    if (entry.recordings) controls.prepend(replay);
    let preview;

    function current() {
      const seed = Number(select.value);
      const match = entry.alternatives.find(g => g.seeds.includes(seed));
      return {split: training ? 'train' : 'test', task, variant: variant.card.querySelector('.t01-vid').textContent,
        layout, seed, route, steps: match ? match.steps : sample};
    }

    function renderSteps() {
      const {steps, seed} = current();
      const file = entry.recordings?.[seed];
      replay.hidden = !file;
      if (file) replay.href = new URL('gt/' + file + '.mp4', assetRoot).href;
      else replay.removeAttribute('href');
      if (preview) preview.remove();
      const steam = steps.some(s => s.skill === 'heat' && s.args.appliance === 'kitchen_stove');
      if ((steam && (task === 'T07' || task === 'N21')) ||
          steps.some(s => manualDoor(s) && microwaveActions[s.skill])) {
        preview = heatingPreview(steam);
        flow.before(preview);
      }
      count.textContent = text(steps.length + (steps.length === 1 ? ' step' : ' steps'), steps.length + ' 步');
      flow.replaceChildren();
      list.replaceChildren();
      steps.forEach((step, i) => {
        const label = step.skill.split('_').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
        const action = manualDoor(step) && microwaveActions[step.skill];
        const role = roleLabel(step);
        flow.append(el('span', label, 't01-flow-chip'));
        const li = el('li');
        li.dataset.step = JSON.stringify(step);
        const description = el('div');
        const heading = el('div', '', 't01-step-title');
        heading.append(el('strong', label));
        if (role) heading.append(el('span', role, step.expect === 'fail' ? 'gt-failure' : 'gt-role'));
        if (action && step.expect !== 'fail') heading.append(el('span', action, 'gt-action'));
        const args = Object.entries(step.args).map(([k, v]) => k + '=' + JSON.stringify(v));
        description.append(heading, el('code', step.skill + '(' + args.join(', ') + ')'));
        li.append(el('span', String(i + 1).padStart(2, '0'), 't01-step-number'), description);
        list.append(li);
      });
    }

    download.addEventListener('click', () => {
      const data = current();
      const actions = data.steps.flatMap((step, i) =>
        manualDoor(step) && microwaveActions[step.skill]
          ? [{step: i + 1, action: microwaveActions[step.skill]}] : []);
      if (actions.length) data.manual_door_preview = {example: task, actions};
      const link = el('a');
      link.download = task + '-' + layout + '-seed-' + data.seed + '.json';
      link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], {type: 'application/json'}));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
    select.addEventListener('change', renderSteps);
    renderSteps();
  }

  function showCard(v) {
    const card = v.card.cloneNode(true);
    // A single variant can have a different substitution type in each layout.
    if (type()) {
      for (const node of card.querySelectorAll('[data-layout-panel], [data-layout]')) {
        if (!matchesLayout(v, node.dataset.layoutPanel || node.dataset.layout)) node.remove();
      }
      const panels = [...card.querySelectorAll('[data-layout-panel]')];
      const selected = panels.find(panel => !panel.hidden) || panels[0];
      for (const panel of panels) panel.hidden = panel !== selected;
      for (const tab of card.querySelectorAll('[data-layout]')) {
        tab.setAttribute('aria-pressed', String(tab.dataset.layout === selected.dataset.layoutPanel));
      }
      if (panels.length === 1) card.querySelector('.t01-layout-tabs')?.remove();
    }
    // Keep identifiers in the data and downloads. Use descriptive names in the browser.
    for (const label of card.querySelectorAll('.t01-vid,.t01-layout-count,.t01-view-label span,.t01-layout-tabs span,.t01-success-label small,.score-d')) label.remove();
    const strip = value => value.replace(/\s*·\s*(?:Seed|种子)\s*\d+/gi, '');
    for (const caption of card.querySelectorAll('figcaption, .t01-zoom, .t01-zoom img')) {
      for (const node of caption.childNodes) if (node.nodeType === Node.TEXT_NODE) node.textContent = strip(node.textContent);
      for (const attr of ['aria-label', 'alt']) if (caption.hasAttribute(attr)) caption.setAttribute(attr, strip(caption.getAttribute(attr)));
    }
    for (const panel of card.querySelectorAll('[data-layout-panel]')) mountSequence(panel, v);
    slot.append(card);
  }

  const matchesLayout = (v, layout) => !type() || v.kinds.get(layout) === type();
  const matchesType = v => !type() || [...v.kinds.values()].includes(type());
  const matches = v => (!filter.value || v.category === filter.value) && matchesType(v);

  function readFilters() {
    const params = new URLSearchParams(location.search);
    for (const control of filters) {
      control.value = params.get(control.id) || '';
      if (control.selectedIndex < 0) control.value = '';
    }
  }
  function setFilters(url) {
    for (const control of filters) {
      if (control.value) url.searchParams.set(control.id, control.value);
      else url.searchParams.delete(control.id);
    }
  }
  function keepFilters() {
    const url = new URL(location.href);
    setFilters(url);
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }
  function collectionTitle() {
    return filters.filter(control => control.value).map(control => control.selectedOptions[0].text)
      .join(' · ') || text('All tasks', '全部任务');
  }
  let activeTask;
  let activeVariant;
  function render(task, variant, move = false) {
    if (variant && !matchesType(variant)) substitution.value = '';
    if (task && !task.variants.some(matchesType)) substitution.value = '';
    if ((variant && !matches(variant)) || (task && !task.variants.some(matches))) filter.value = '';
    keepFilters();
    const filtered = filters.some(control => control.value);
    activeTask = task;
    activeVariant = variant;
    const term = query.value.trim().toLowerCase();
    let shown = 0, matchingVariants = 0;
    for (const t of tasks.values()) {
      const count = t.variants.filter(matches).length;
      t.link.hidden = !count || !t.keywords.includes(term);
      t.count.hidden = !filtered;
      t.count.textContent = text(count + (count === 1 ? ' variant' : ' variants'), count + ' 个变体');
      t.link.setAttribute('aria-label', t.name + ' · ' + (filtered ? t.count.textContent : t.title));
      if (!t.link.hidden) {
        shown++;
        matchingVariants += count;
      }
    }
    prompt.textContent = type() && shown ? text(
      shown + (shown === 1 ? ' task' : ' tasks') + ' · ' + matchingVariants +
        (matchingVariants === 1 ? ' variant' : ' variants') + ' · Only matching layouts are shown.',
      shown + ' 个任务 · ' + matchingVariants + ' 个变体 · 仅显示符合筛选条件的布局。'
    ) : guide;
    empty.hidden = !!shown;
    empty.textContent = text('No matching tasks. Try another name or category.', '没有匹配的任务，请更换关键词或类别。');
    list.hidden = !!task;
    slot.hidden = !task;
    slot.replaceChildren();
    trail.replaceChildren();
    crumb(collectionTitle(), task && 'tasks');
    if (task) {
      crumb(task.name, variant && task.id);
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
    }
  }
  browser.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !link.matches('.task-index a,.variant-menu a,.browse-path a,[href^="#t"],[href^="#n"]') || event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigate(link.hash.slice(1), true);
  });
  query.addEventListener('input', () => {
    history.replaceState(null,'','#tasks');
    render();
  });
  for (const control of filters) control.addEventListener('change', () => {
    const task = activeTask?.variants.some(matches) ? activeTask : undefined;
    const variant = activeVariant && matches(activeVariant) ? activeVariant : undefined;
    history.replaceState(null, '', '#' + (variant?.id || task?.id || 'tasks'));
    if (variant && control === filter) {
      keepFilters();
      trail.firstElementChild.textContent = collectionTitle();
    } else render(task, variant);
  });
  window.addEventListener('hashchange', () => {
    readFilters();
    navigate(location.hash.slice(1), true);
  });
  // Categories are shareable collections. A layout and seed only initialize the current card.
  const incoming = new URL(location.href);
  readFilters();
  const layout = initialLayout;
  if (layout || gtSeed) {
    incoming.searchParams.delete('gtSeed');
    incoming.searchParams.delete('layout');
    history.replaceState(null, '', incoming);
  }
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
      img.alt = (zoom.querySelector('img') || zoom.parentElement.querySelector('img')).alt;
      dialog.showModal();
    }
    if (event.target === dialog) dialog.close();
  });

  if (layout) {
    const tab = [...slot.querySelectorAll('[data-layout]')].find(t => t.dataset.layout === layout);
    tab?.click();
  }

  // The browsers use pushState as well as normal fragment links.
  const language = document.querySelector('.language');
  const alternate = new URL(language.href);
  function syncLanguageLink() {
    const next = new URL(alternate);
    next.hash = location.hash;
    if (activeVariant && next.hash === '#' + activeVariant.id) {
      const selected = slot.querySelector('[data-layout][aria-pressed="true"]');
      const seed = slot.querySelector('[data-layout-panel]:not([hidden]) .gt-controls select');
      if (seed) next.searchParams.set('gtSeed', seed.value);
      if (selected) next.searchParams.set('layout', selected.dataset.layout);
    }
    setFilters(next);
    language.href = next.href;
  }
  language.addEventListener('click', syncLanguageLink);
  window.addEventListener('hashchange', syncLanguageLink);
  window.addEventListener('click', event => {
    if (!language.contains(event.target)) syncLanguageLink();
  });
  window.addEventListener('change', syncLanguageLink);
  window.addEventListener('input', syncLanguageLink);
  syncLanguageLink();
})();
