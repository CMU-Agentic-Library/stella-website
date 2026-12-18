(() => {
  const library = document.querySelector('#task-library').content;
  const browser = document.querySelector('#task-browser');
  const list = browser.querySelector('#task-list');
  const slot = browser.querySelector('#task-selection');
  const trail = browser.querySelector('.browse-path');
  const filter = browser.querySelector('#category');
  const query = browser.querySelector('#find-task');
  const zh = document.documentElement.lang.startsWith('zh');
  const training = library.getElementById('task-n01');
  const home = document.querySelector('.mast .word');
  const names = (training && !zh ?
    'Breakfast in bed|Rinsing cup|Desk bin|Tidy the room|Store blocks|Paint palette|Deliver oranges|Movie snacks|Send a parcel|Teddy’s bed|Catch a leak|Paperweight|Bath toy|Pencil holder|Pack a picnic|Roll dough|Pot stand|Craft box|Pack books|Tea party|Warm milk|Hand soap|Dish sponge|Hair clips|Sunny spot|Fruit salad|Winter clothes|Unpack a parcel|Return spices|School supplies' :
    training ?
    '床上早餐|漱口杯|书桌垃圾桶|整理房间|收纳积木|调色盘|送橘子|电影零食|寄包裹|小熊床|接漏水|压住作业本|洗澡玩具|收纳铅笔|准备野餐|擀饺子皮|垫锅|手工盒|装书搬家|玩具茶会|热奶瓶|补充洗手液|洗碗海绵|归还发卡|给花找阳光|水果沙拉|收冬衣|拆快递|归还调料|上学准备' :
    zh ?
    '早餐读物|搭积木|收好厨具|准备饮品|文具准备|展示积木|加热早餐|擦拭台面|番茄料理|物品归位|收纳安排|整理物品|摆餐具|收好图书|盖汤锅|准备零食|藏物品|晚餐餐具|垃圾回收|归还瓶子|寻找用品|整理采购|捡起物品|送餐|招待客人|儿童物品|冷藏食品|床边水杯|清理餐桌|准备餐具' :
    'Breakfast reading|Toy tower|Kitchen tools|Drink station|Desk supplies|Block display|Heat breakfast|Wipe surfaces|Tomato dish|Put things away|Storage choices|Tidy up|Set the table|Store books|Cover the pot|Pack a snack|Hide objects|Dinner settings|Recycling|Return a bottle|Find supplies|Store groceries|Dropped items|Deliver food|Serve a guest|Kids’ things|Chill food|Bedside cup|Clear the table|Meal preparation').split('|');
  const empty = document.createElement('p');
  empty.className = 'empty';
  list.append(empty);
  const guide = document.querySelector('.catalog-guide');
  const dialog = document.querySelector('.t01-lightbox');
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

  // Share one catalog layout across the two homes and both languages.
  // Put the interactive method figure after the definitions it refers to.
  document.body.classList.add('catalog-view');
  const mast = document.querySelector('.mast nav');
  mast.querySelector('[href="#overview"]').remove();
  mast.querySelector('[href="#demos"]').remove();
  mast.append(mast.querySelector('[href="#pipeline"]'));
  document.querySelector('main .end').before(
    document.getElementById('pipeline'), document.querySelector('main > .brief'));
  const project = training ? '../' : './';
  home.href = project + '#project';
  home.setAttribute('aria-label', text('STELLA project overview', 'STELLA 项目概览'));
  document.querySelector('.end a').href = home.href;
  if (training) document.querySelector('#dataset-switch a').href = project + 'catalog.html#tasks';
  const heading = document.querySelector('#tasks .catalog-heading h2');
  heading.textContent = text('Task explorer', '任务库');
  heading.setAttribute('aria-level', '1');
  document.title = 'STELLA · ' + (training ? text('Training tasks', '训练任务库') : text('Test tasks', '测试任务库'));
  list.prepend(el('p', text(
    'Choose a task, then a variant to see the scene and how it is scored.',
    '选择任务，再选一个变体，查看场景布置和评分条件。'), 'browse-prompt'));
  const version = el('p', text(
    'This catalog includes /crouch and /push. The interactive skill library includes /handover and /sidestep instead. ',
    '两个版本有两项差异。本目录包含 /crouch 和 /push，交互技能库包含 /handover 和 /sidestep。'), 'catalog-context');
  const back = el('a', text('View skill library', '查看交互技能库'));
  back.href = project + '#skill-library';
  version.append(back);
  document.getElementById('skill-browser').before(version);

  // Keep the original articles inert until their variant is selected.
  for (const link of list.querySelectorAll('.task-index a')) {
    const id = link.hash.slice(1);
    const source = library.getElementById(id);
    const title = source.querySelector('.t01-intro h3').textContent.trim();
    const task = {id, link, source, title, number: link.textContent.trim(), variants: []};
    const name = names[Number(task.number.slice(1))-1] || title;
    link.append(el('span', name));
    task.keywords = [task.number, name, title].join(' ').toLowerCase();
    link.title = title;
    link.setAttribute('aria-label', task.number + ' · ' + title);
    tasks.set(id, task);
    for (const jump of source.querySelectorAll('.t01-jump a')) {
      const key = jump.hash.slice(1);
      const card = library.getElementById(key);
      const number = jump.querySelector('span').textContent;
      const label = jump.textContent.slice(number.length).trim();
      const variant = {id: key, task, card, number, label, category: card.dataset.category};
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
      const photo = v.card.querySelector('img[src*="_find_"]') || v.card.querySelector('img');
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

  // The prototype keeps the original high-level skill names.
  // Describe the prototype separately from the original scored recordings.
  const gtIndex = JSON.parse(document.getElementById('gt-routes')?.textContent || '{}');
  const assetRoot = new URL('.', document.currentScript.src);
  const gtSeed = Number(new URLSearchParams(location.search).get('gtSeed'));
  const initialVariant = location.hash.slice(1);
  const initialLayout = new URLSearchParams(location.search).get('layout');
  const microwaveActions = {
    open: text('Pull the handle', '抓住把手拉开炉门'),
    close: text('Close by the handle', '握住把手合上炉门'),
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

  function doorPreview() {
    const box = el('details', '', 'gt-preview');
    box.append(el('summary', text('Manual door prototype · T07', '手拉门原型 · T07')));
    box.append(el('p', text(
      'The robot pulls the handle to open the door. Opening it stops heating. The original benchmark uses a door button. The frames below show a separate T07 check and a replay of its recorded motion.',
      '机器人抓住把手拉开炉门，开门即停止加热。原版基准使用按键开门。下图来自 T07 独立验证和该次验证的轨迹回放。')));
    const pictures = el('div', '', 'gt-pictures');
    for (const [name, caption] of [
      ['new-side', text('Start button and handle', '启动键与把手')],
      ['pull-hand', text('Handle grasp · trajectory replay', '抓拉把手 · 轨迹回放')],
    ]) {
      const zoom = el('button', '', 't01-zoom');
      const image = el('img');
      image.alt = caption;
      image.loading = 'lazy';
      image.src = zoom.dataset.image = new URL('gt/' + name + '.webp', assetRoot).href;
      zoom.append(image);
      pictures.append(zoom);
    }
    box.append(pictures);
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
    if (zh) routeLabel.replaceChildren('参考路线 · ', el('code', route));
    const title = seq.querySelector('h4');
    const count = el('span');
    count.setAttribute('aria-live', 'polite');
    title.replaceChildren(text('GT skill sequence', 'GT 技能调用序列'), count);
    const controls = el('div', '', 'gt-controls');
    const download = el('button', text('Download JSON', '下载 JSON'), 'gt-download');
    const select = el('select');
    select.setAttribute('aria-label', text('Reference seed', '参考序列种子'));
    for (const seed of entry.seeds) select.add(new Option('Seed ' + seed, seed));
    select.value = initialVariant === variant.id && entry.seeds.includes(gtSeed) &&
      (!initialLayout || initialLayout === layout) ? gtSeed : entry.sample;
    const bar = el('div', '', 'gt-bar');
    title.before(bar);
    controls.append(select, download);
    bar.append(title, controls);
    const note = el('p', '', 'gt-note');
    if (entry.alternatives.length) {
      note.textContent = text(
        'Steps vary by seed. Scene images show seed ' + entry.sample + '.',
        '步骤随种子变化。场景图固定展示种子 ' + entry.sample + '。');
    } else if (entry.seeds.length > 1) {
      note.textContent = text('All ' + entry.seeds.length + ' seeds share this sequence.',
        '该布局的 ' + entry.seeds.length + ' 个种子共用此序列。');
    }
    if (note.textContent) bar.after(note);
    if (sample.some(s => manualDoor(s) && microwaveActions[s.skill])) {
      flow.before(doorPreview());
    }

    function current() {
      const seed = Number(select.value);
      const match = entry.alternatives.find(g => g.seeds.includes(seed));
      return {split: training ? 'train' : 'test', task, variant: variant.card.querySelector('.t01-vid').textContent,
        layout, seed, route, steps: match ? match.steps : sample};
    }

    function renderSteps() {
      const {steps} = current();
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
      if (actions.length) data.manual_door_preview = {example: 'T07', actions};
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
    const about = el('details', '', 'task-notes');
    about.append(el('summary', text('Task overview and image guide', '任务概览与读图说明')));
    for (const note of v.task.source.querySelectorAll('.t01-intro,.t01-evidence-note,.tw-placement-legend,.t01-source')) {
      about.append(note.cloneNode(true));
    }
    const card = v.card.cloneNode(true);
    for (const panel of card.querySelectorAll('[data-layout-panel]')) mountSequence(panel, v);
    slot.append(card, about);
  }

  let activeTask;
  let activeVariant;
  function render(task, variant, move = false) {
    const matches = v => !filter.value || v.category === filter.value;
    if (variant && !matches(variant)) filter.value = '';
    if (task && !task.variants.some(matches)) filter.value = '';
    activeTask = task;
    activeVariant = variant;
    const term = query.value.trim().toLowerCase();
    let shown = 0;
    for (const t of tasks.values()) {
      t.link.hidden = !t.variants.some(matches) || !t.keywords.includes(term);
      if (!t.link.hidden) shown++;
    }
    empty.hidden = !!shown;
    empty.textContent = text('No matching tasks. Try another name or category.', '没有匹配的任务，请更换关键词或类别。');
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
    if (!link || !link.matches('.task-index a,.variant-menu a,.browse-path a,[href^="#t"],[href^="#n"]') || event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigate(link.hash.slice(1), true);
  });
  query.addEventListener('input', () => {
    history.replaceState(null,'','#tasks');
    render();
  });
  filter.addEventListener('change', () => {
    const accepts = v => !filter.value || filter.value === v.category;
    const task = activeTask?.variants.some(accepts) ? activeTask : undefined;
    const variant = activeVariant && accepts(activeVariant) ? activeVariant : undefined;
    history.replaceState(null, '', '#' + (variant?.id || task?.id || 'tasks'));
    if (!variant) render(task);
  });
  window.addEventListener('hashchange', () => navigate(location.hash.slice(1), true));
  // Language links carry the selected layout and filter only across this page load.
  const incoming = new URL(location.href);
  const category = incoming.searchParams.get('category');
  if (categories.has(category)) filter.value = category;
  const layout = initialLayout;
  if (layout || category || gtSeed) {
    incoming.searchParams.delete('gtSeed');
    incoming.searchParams.delete('layout');
    incoming.searchParams.delete('category');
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
  if (!training) alternate.pathname = new URL('catalog.html', alternate).pathname;
  function syncLanguageLink() {
    const next = new URL(alternate);
    next.hash = location.hash;
    if (activeVariant && next.hash === '#' + activeVariant.id) {
      const selected = slot.querySelector('[data-layout][aria-pressed="true"]');
      const seed = slot.querySelector('[data-layout-panel]:not([hidden]) .gt-controls select');
      if (seed) next.searchParams.set('gtSeed', seed.value);
      if (selected) next.searchParams.set('layout', selected.dataset.layout);
    }
    if (filter.value && /^#(tasks$|task-|[tn]\d{2}-)/.test(next.hash)) {
      next.searchParams.set('category', filter.value);
    }
    language.href = next.href;
  }
  // Readers can reach the metrics by scrolling without changing the fragment.
  language.addEventListener('click', () => {
    syncLanguageLink();
    const metrics = document.getElementById('metrics');
    const evaluation = document.querySelector('.evaluation');
    const focusLine = Math.min(innerHeight / 2, 320);
    if (metrics.getBoundingClientRect().top <= focusLine &&
        evaluation.getBoundingClientRect().bottom > focusLine) {
      language.hash = 'metrics';
    }
  });
  window.addEventListener('hashchange', syncLanguageLink);
  window.addEventListener('click', event => {
    if (!language.contains(event.target)) syncLanguageLink();
  });
  window.addEventListener('change', syncLanguageLink);
  window.addEventListener('input', syncLanguageLink);
  syncLanguageLink();
})();
