import { t, episodes, home } from './content.js';
import { chooserList } from './missions.js';

// Compact bilingual labels for the exact seeded layouts. Numeric values,
// ordering, and checks come from benchmark/test/tasks.json at build time.
const captions = {
  plate: {
    '1.0': t('Any plate', '任一餐盘'),
    0.3: t('Book', '用书'),
    '0.0': t('Other', '其他结果'),
  },
  lid: {
    '1.0': t('Pot lid', '配套锅盖'),
    0.6: t('Plate', '用盘子'),
    '0.0': t('Neither', '都没用'),
  },
  breakfast: {
    '1.0': t('Pot & lid stay', '锅和盖留在原处'),
    0.6: t('Pot or lid moved', '移动了锅或盖'),
    '0.0': t('Unfinished', '未完成'),
  },
  stack: { '1.0': t('Blocks stacked', '积木叠好'), '0.0': t('Not stacked', '没叠好') },
  fridge: {
    '1.0': t('Rice only', '只放剩饭'),
    0.6: t('Tray too', '空盘也放进去了'),
    '0.0': t('Rice left out', '剩饭未入冰箱'),
  },
  can: {
    '1.0': t('Empty can only', '只扔空罐'),
    0.6: t('Desk disturbed', '动了书桌物品'),
    0.3: t('Both cans', '两罐都扔'),
    '0.0': t('Miss', '未完成'),
  },
  wipe: { '1.0': t('Wipe & return', '擦净并归还海绵'), '0.0': t('Unfinished', '未完成') },
  book: {
    '1.0': t('By a seat', '餐位旁'),
    0.6: t('Far away', '离餐位远'),
    0.3: t('Crowded', '过于拥挤'),
    '0.0': t('Miss', '未完成'),
  },
  snack: {
    '1.0': t('Fruit', '水果'),
    0.6: t('Both', '两种都拿'),
    0.3: t('Snacks', '零食'),
    '0.0': t('Neither', '都没送到'),
  },
};
const detail = {
  plate: [
    t('Any of the three available plates covers the pot.', '用场景中三只餐盘的任意一只盖住汤锅。'),
    t('The book covers the pot, but is a poor choice near food.', '书能盖住锅口，但不适合接触食物。'),
  ],
  lid: [
    t('Use the matching lid beside the stove.', '用灶台旁的配套锅盖盖好。'),
    t('Use a plate even though the matching lid is available.', '有配套锅盖可用，却选择了餐盘。'),
  ],
  breakfast: [
    t(
      'Reach 40°C or more, switch both appliances off and keep the pot and lid within 10 cm of their original positions.',
      '燕麦粥达到 40°C，两台电器均关闭，锅和锅盖离原位均不超过 10 厘米。',
    ),
    t(
      'Heat to at least 40°C and switch both appliances off. If the pot or lid moves, the pot must stay off the floor.',
      '加热达标并关好两台电器。如果挪动了锅或锅盖，锅不能落地。',
    ),
  ],
  stack: [
    t(
      'Stack any two of the three eligible blocks in this layout.',
      '这个布局里有三块可用积木，任意两块上下叠好就行。',
    ),
  ],
  wipe: [t('Wipe the island and put the sponge back on it.', '擦净中岛，再把海绵放回中岛。')],
  can: [
    t(
      'Discard the empty can. Keep the child’s can, pencil and notebook within 10 cm of where they started.',
      '扔掉空罐，孩子的饮料罐、铅笔和作业本各自离原位均不超过 10 厘米。',
    ),
    t(
      'Discard the empty can and leave the child’s can out of the trash, but disturb the desk.',
      '扔掉空罐，孩子的饮料罐没被扔掉，但移动了桌上物品。',
    ),
    t('Both cans end up in the trash.', '两个罐子都被扔进了垃圾桶。'),
  ],
  snack: [
    t(
      'Put the apple on the study desk without bringing the snack box to the desk.',
      '把苹果放到书桌上，零食盒不能在书桌上。',
    ),
    t('Bring both fruit and snacks to the desk.', '水果和零食都拿到了书桌上。'),
    t('Bring only the snacks just before dinner.', '晚餐前只拿了零食。'),
  ],
  fridge: [
    t(
      'Put the rice on the fridge shelf. Keep the empty tray off that shelf.',
      '把剩饭放到冰箱搁板上，空托盘不能放上去。',
    ),
    t('The rice is on the fridge shelf, but so is the empty tray.', '剩饭和空托盘都放到了冰箱搁板上。'),
  ],
  book: [
    t(
      'Place the book on the set table within 15 cm of a dish, with 5 cm of clearance and the place settings undisturbed.',
      '书放在摆好餐具的餐桌上，距最近的餐盘或碗不超过 15 厘米，留出 5 厘米间隙，餐具保持原位。',
    ),
    t(
      'Keep the place settings within 10 cm of their original positions. Leave the book clear of them but too far away, or use the other table.',
      '餐具等物品位移不超过 10 厘米。书和餐具留足间隙但离餐位太远，或放在另一张餐桌上。',
    ),
    t(
      'The book is on the set table, but too close to the dishes or with settings disturbed.',
      '书在摆好餐具的餐桌上，但离餐具太近，或挪动了餐具。',
    ),
  ],
};
export const pad = (n) => String(n).padStart(2, '0');
export function createSheets(scorecards, container, onSelect, onToggle) {
  const sheet = document.createElement('dialog');
  sheet.className = 'mission-sheet';
  sheet.setAttribute('aria-labelledby', 'sheet-title');
  document.body.append(sheet);
  const close = () => sheet.close();
  const chooser = container.querySelector('.missions');
  const score = container.querySelector('.score-button');
  const results = document.querySelector('.results-entry');
  let activeOpener;
  const hide = () => {
    const sample = sheet.querySelector('.motion-sample');
    if (sample) sample.open = false;
    activeOpener?.setAttribute('aria-expanded', 'false');
    onToggle(false);
  };
  sheet.addEventListener('close', hide);
  sheet.addEventListener('click', (ev) => {
    const r = sheet.getBoundingClientRect();
    if (
      ev.target === sheet &&
      (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
    )
      close();
  });
  function show(type, title, html, opener = type === 'runs' ? chooser : score) {
    sheet.dataset.type = type;
    sheet.innerHTML = `<div class="sheet-top"><h2 id="sheet-title">${title}</h2>
     <button class="dismiss" aria-label="${t('Close', '关闭')}">×</button></div>${html}`;
    sheet.querySelector('.dismiss').onclick = close;
    activeOpener = opener;
    opener.setAttribute('aria-expanded', 'true');
    onToggle(true, type);
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  const rows = (key) =>
    [...scorecards.runs[key].tiers, { score: 0 }].map(({ score }, i) => {
      const value = score.toFixed(1);
      const description =
        detail[key][i] ||
        t('No positive tier matches the final state.', '最终状态没有满足任何正分档的条件。');
      return { value, caption: captions[key][value], description };
    });
  function choose(key) {
    const active = container.hidden;
    show('runs', t('Choose a mission', '选择任务'), chooserList(active ? null : key));
    const option = sheet.querySelector('.m12-option');
    if (option) option.onclick = close;
    const sample = sheet.querySelector('.motion-sample');
    const clip = sample.querySelector('video');
    sample.ontoggle = () => {
      if (sample.open && sheet.open) {
        clip.src = clip.dataset.src;
        clip.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
      } else {
        clip.removeAttribute('src');
        clip.load();
      }
    };
    for (const btn of sheet.querySelectorAll('[data-mission]'))
      btn.onclick = () => {
        close();
        onSelect(btn.dataset.mission, true);
      };
    for (const btn of sheet.querySelectorAll('[data-run]'))
      btn.onclick = () => {
        close();
        onSelect(btn.dataset.run);
      };
  }
  function showResults(previous) {
    // Only these recordings have recorded scores. The M12 timeline tracks completion separately.
    const runs = Object.entries(episodes).sort(([, a], [, b]) => a.task.localeCompare(b.task));
    const full = runs.filter(([, row]) => Number(row.score) === 1).length;
    const zero = runs.filter(([, row]) => Number(row.score) === 0).length;
    const partial = runs.length - full - zero;
    const sum = runs.reduce((total, [, row]) => total + Number(row.score), 0).toFixed(1);
    show(
      'results',
      t('Recorded scores', '实录得分'),
      `<div class="results-meta"><p class="results-source">Isaac Sim · GPT-6.3 Astra · ReAct</p>
       <span>${t('Selected runs', '样例合计')} <strong>${sum} / ${runs.length}</strong></span></div>
       <div class="results-summary">
         <span><b>${full}</b> ${t('Full credit', '满分')}</span>
         <span><b>${partial}</b> ${t('Partial credit', '部分得分')}</span>
         <span><b>${zero}</b> ${t('No credit', '未得分')}</span>
       </div>
       <p class="results-note">${t(
         'This sum covers only these ' + runs.length + ' examples. It excludes the MuJoCo demo.',
         '仅合计这 ' + runs.length + ' 段精选录像的得分，不代表完整基准成绩。MuJoCo 演示积分另计。',
       )}</p>
       <div class="results-labels"><span>${t('Recording', '任务实录')}</span><span>${t('Skill calls', '技能调用')}</span><span>${t('Score / 1.0', '得分 / 1.0')}</span></div>
       ${runs
         .map(
           ([key, row]) => `<div class="result-row">
          <a href="#demo-${key}" aria-label="${t('Play', '播放')} ${row.task} · ${row.title}">
            <img src="${home}${key}.webp" alt="" width="64" height="36"><span class="play"></span>
          </a>
          <button type="button" data-result="${key}" aria-label="${row.task} · ${row.title} · ${row.calls} ${t('skill calls', '次技能调用')} · ${t('Score', '得分')} ${row.score} · ${t('See scoring rules', '查看评分依据')}">
            <span class="result-name"><small>${row.task}</small> ${row.title}</span>
            <span class="result-calls">${row.calls}</span>
            <span class="result-value"><i style="--earned:${row.score}"></i>${row.score}</span>
          </button>
        </div>`,
         )
         .join('')}`,
      results,
    );
    for (const link of sheet.querySelectorAll('.result-row a')) link.onclick = close;
    for (const button of sheet.querySelectorAll('[data-result]')) {
      button.onclick = () => grade(button.dataset.result, true);
      if (button.dataset.result === previous) button.focus();
    }
  }
  results.onclick = () => showResults();
  results.hidden = false;
  function grade(key, fromResults = false) {
    const { revision, runs } = scorecards;
    const row = episodes[key],
      record = runs[key];
    const isPot = key === 'plate' || key === 'lid';
    const git = 'https://github.com/CMU-Agentic-Library/ZenoBench/blob/' + revision + '/';
    show(
      'score',
      t('How this run is scored', '这次任务如何计分'),
      `
     <div class="grade-header">
      <div><small>${row.task} · ${t('Seed', '种子')} ${row.seed} · ${row.turns} ${t('turns', '回合')} · ${row.calls} ${t('skill calls', '次技能调用')}</small>
      <p>${t(record.en, record.zh)}</p></div>
      <div class="grade-total"><b>${row.score}</b><span>${t('Recorded score', '录像得分')}</span></div>
     </div>
     ${fromResults ? `<p class="result-outcome">${row.body}</p>` : ''}
     <p class="rule">${t('The evaluator checks the final state against this layout’s tiers, highest first. The first match sets the score. Any positive score counts as success. Steps earn no points on their own.', '评测器按当前布局从高到低检查最终状态，命中第一档就停止。正分都算成功，步骤本身不累加分数。')}</p>
     ${
       isPot
         ? `<div class="condition" role="group" aria-label="${t('Compare layouts', '对比布局')}">
      <button data-layout="plate">${t('No lid', '没有锅盖')}</button><button data-layout="lid">${t('Lid available', '有锅盖')}</button>
     </div>`
         : ''
     }
     <div class="rule-list"></div>
     <details class="predicates">
       <summary>${t('View the exact goal checks', '查看评分器的原始判定条件')}</summary>
       <div></div>
     </details>
     <div class="rule-foot"><a href="${git}benchmark/test/scoring.py#L50-L69" rel="noopener" target="_blank">${t('Scoring code', '评分代码')} ↗</a>
     <a class="layout-ref" target="_blank" rel="noopener"></a>
     <a href="#demo-${key}" data-start="0" class="run-source">${t('Original run', '查看原始录像')} ↗</a></div>`,
      fromResults ? results : score,
    );
    if (fromResults) {
      const back = document.createElement('button');
      back.className = 'results-back';
      back.textContent = '← ' + t('Scores', '得分列表');
      back.onclick = () => showResults(key);
      sheet.querySelector('.sheet-top').prepend(back);
      back.focus();
    }
    sheet.querySelector('.run-source').addEventListener('click', close);
    function draw(layout) {
      const actual = layout === key;
      const here = runs[layout];
      for (const el of sheet.querySelectorAll('[data-layout]'))
        el.setAttribute('aria-pressed', el.dataset.layout === layout);
      const link = sheet.querySelector('.layout-ref');
      link.textContent = here.layout + ' ↗';
      link.href = 'catalog.html' + episodes[layout].anchor;
      sheet.querySelector('.rule-list').innerHTML = `
        ${isPot ? `<p class="plate-note">${layout === 'plate' ? t('With no lid, a plate earns 1.0.', '没有配套锅盖时，用盘子得 1.0。') : t('When a lid is available, using a plate earns 0.6.', '旁边有配套锅盖时，同样用盘子只得 0.6。')}</p>` : ''}
        ${rows(layout)
          .map(
            ({
              value,
              caption,
              description,
            }) => `<div class="grade-row ${actual && row.score === value ? 'recorded' : ''}">
          <b>${value}</b><div><strong>${caption}</strong> ${actual && row.score === value ? `<small>${t('This run', '本次结果')}</small>` : ''}<p>${description}</p></div>
        </div>`,
          )
          .join('')}
        ${actual ? '' : `<button class="visit-variant">${t('Play the other layout', '播放另一种布局')} →</button>`}`;
      const checks = sheet.querySelector('.predicates div');
      checks.replaceChildren();
      for (const tier of here.tiers) {
        const source = document.createElement('code');
        const atom = ([fn, ...args]) =>
          fn + '(' + args.map((a) => (Array.isArray(a) ? '[' + a.join(', ') + ']' : a)).join(', ') + ')';
        const terms = (tier.goal.all || []).map(atom);
        if (tier.goal.any?.length)
          terms.push(
            '(\n  ' + tier.goal.any.map((group) => group.map(atom).join(' AND ')).join('\n  OR ') + '\n)',
          );
        source.textContent = tier.score.toFixed(1) + '  ' + terms.join('\nAND ');
        checks.append(source);
      }
      const visit = sheet.querySelector('.visit-variant');
      if (visit)
        visit.onclick = () => {
          close();
          onSelect(layout);
        };
    }
    for (const el of sheet.querySelectorAll('[data-layout]')) el.onclick = () => draw(el.dataset.layout);
    draw(key);
  }
  function bindSheets(key) {
    chooser.onclick = () => choose(key);
    score.onclick = () => grade(key);
    score.innerHTML = `<span>${t('Scoring', '评分规则')} ↗</span><div>${rows(key)
      .map(({ value, caption }) => `<span><b>${value}</b> ${caption}</span>`)
      .join('')}</div>`;
    score.setAttribute('aria-label', t('How this run is scored', '这次任务如何计分'));
    return () => grade(key);
  }
  return { bindSheets, show };
}
