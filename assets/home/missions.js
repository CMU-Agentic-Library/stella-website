import { home, episodes, t } from './content.js';
import { stories } from './stories.js';

// These are editorial playlists. State, prompts and scores belong to individual
// (task, variant, seed) recordings. The two T15 layouts share one story beat.
const dinner = {
  id: 'dinner',
  film: 'dinner',
  line: t(
    'Soup first, then a snack. After dinner I’ll wipe the island and put the leftovers away.',
    '我先盖好汤锅，送一份点心。吃完饭再擦净中岛，把剩菜收进冰箱。',
  ),
  title: t('Help with dinner', '帮忙张罗晚餐'),
  goal: t(
    'Cover the soup and bring us a snack while we wait. After dinner, wipe the island and put the leftovers away.',
    '开饭前先把汤盖好，再送一份点心。饭后擦净中岛，把剩菜放进冰箱。',
  ),
  parts: ['plate', 'snack', 'wipe', 'fridge'],
};
const morning = {
  id: 'morning',
  film: 'setting',
  line: t(
    'I’ll make room for the book at the table, then warm up the oatmeal.',
    '我先在餐桌上给书腾个位置，再去热燕麦粥。',
  ),
  title: t('Breakfast & a book', '边看书边吃早餐'),
  goal: t(
    'Bring my book to the table and warm up the oatmeal so I can read over breakfast.',
    '把书拿到餐桌上，再把燕麦粥热好，我想边吃早餐边看书。',
  ),
  parts: ['book', 'breakfast'],
};
const play = {
  id: 'play',
  film: 'grasp',
  line: t(
    'I’ll stack the blocks, then look for the empty can. The other drink stays on the desk.',
    '我先把积木叠起来，再找出空罐子。没喝完的那罐要留在书桌上。',
  ),
  title: t('After school', '放学回家'),
  goal: t(
    'Stack the blocks, then clear the empty can off the desk.',
    '把积木叠起来，再把桌上空了的饮料罐收走。',
  ),
  parts: ['stack', 'can'],
};
export const missions = [dinner, morning, play];
export const routeFor = (key) => {
  const mission = missions.find((m) => m.parts.includes(key === 'lid' ? 'plate' : key));
  const parts = mission.parts.map((id) => (id === 'plate' && key === 'lid' ? 'lid' : id));
  return { ...mission, parts, index: parts.indexOf(key) };
};
export const chapterNames = {
  plate: t('Soup', '盖汤锅'),
  lid: t('Soup', '盖汤锅'),
  snack: t('Snack', '送点心'),
  wipe: t('Clean up', '擦中岛'),
  fridge: t('Leftovers', '收剩菜'),
  book: t('Bring a book', '送书到餐桌'),
  breakfast: t('Heat oatmeal', '热燕麦粥'),
  stack: t('Stack blocks', '叠积木'),
  can: t('Clear the desk', '收空罐'),
};
export function taskStrip(host, key, jump) {
  const { title, parts, index } = routeFor(key);
  const name = host.querySelector('.missions span');
  name.textContent = title;
  name.parentNode.setAttribute(
    'aria-label',
    t('Choose a mission. Current story, ', '切换任务故事，当前为') + title,
  );
  const strip = host.querySelector('.mission-parts');
  strip.setAttribute('aria-label', title + t('. Independently scored tasks.', '。各项任务独立计分。'));
  if (parts.join('.') !== strip.dataset.sequence) {
    strip.dataset.sequence = parts.join('.');
    strip.innerHTML = parts
      .map((id) => {
        const s = stories[id],
          r = episodes[id];
        const text = s.title.replace(/[.。]$/, '');
        return `<button type="button" class="task-leaf" data-run="${id}" aria-label="${r.task} · ${s.title}">
        <span><small>${r.task}</small><strong>${text}</strong><b>${chapterNames[id]}</b></span>
      </button>`;
      })
      .join('');
  }
  parts.forEach((_, i) => strip.children[i].setAttribute('aria-pressed', i === index));
  strip.onclick = (ev) => {
    const child = ev.target.closest('[data-run]');
    if (!child) return;
    const keyboard = child.matches(':focus-visible');
    jump(child.dataset.run);
    if (keyboard) strip.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  };
}

export function chooserList(key) {
  const thumb = (id) => {
    const r = episodes[id],
      story = stories[id],
      cover = story.steps[story.focus];
    return `<button data-run="${id}" aria-pressed="${key === id}">
       <img width="288" height="180" src="${home}thumbs/${cover.film}.webp?v=meals-v1" alt="">
       <span><small>${id === 'lid' ? t('Other layout · ', '另一种布局 · ') : ''}${r.task} · ${r.turns} ${t('turns', '回合')}</small><b>${r.title}</b></span>
      </button>`;
  };
  const continuous = `<a class="m12-option" href="#mission-m12/deep"><i class="mt-preview" aria-hidden="true"></i><span><small>M12 · MuJoCo · ${t("3 recorded runs", "3 段实录")}</small><b>${t("Dinner for everyone", "为全家准备晚餐")}</b><span>${t("Follow 12 tasks in one home. Watch the plan change as the robot works.", "一个场景连续完成 12 项任务。跟着实录看机器人如何调整计划。")}</span></span><strong>↗</strong></a>`;
  return `${continuous}
    <details class="motion-sample">
      <summary>${t('Book pickup at 1× speed', '原速看取书、搬运与收臂')} <span>T26 · 01:16</span></summary>
      <video controls muted playsinline preload="none" data-src="${home}m12/motion.mp4" aria-label="${t('MuJoCo follow camera, unscored', 'MuJoCo 原速跟拍，不计分')}"></video>
    </details>
    <p class="series-note">${t('The stories below connect independent recordings. The robot starts fresh for each task and earns a separate score.', '下面的故事把独立的录像串在一起。机器人每次从该任务的初始状态开始，每项任务单独计分。')}</p>
   <div class="series">${missions
     .map(
       (m) => `<section>
    <h3><button data-mission="${m.parts[0]}">${m.title} <span>▷</span></button></h3><p class="goal">${m.goal}</p><div class="sheet-list">${m.parts.map(thumb).join('')}${m === dinner ? `<div class="compare-layout">${thumb('lid')}<small>${t('The same request with a lid nearby. Compare the two T15 scoring rules.', '同样是盖好汤锅，锅盖就在旁边时，T15 的得分条件也会跟着变。')}</small></div>` : ''}</div>
    </section>`,
     )
     .join('')}</div>`;
}
