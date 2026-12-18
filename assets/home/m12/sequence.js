import { t, zh } from '../content.js';
import { decisions, tasks, verbs } from './copy.js';

export const pad = (n) => String(n).padStart(2, '0');
export const clock = (seconds) => pad(Math.floor(seconds / 60)) + ':' + pad(Math.floor(seconds % 60));
export const media = (id, suffix) => new URL('tree-media/' + id + suffix, import.meta.url).href;

export async function recording(id) {
  const response = await fetch(media(id, '.json'));
  if (!response.ok) throw Error('M12 timeline ' + id + ' unavailable');
  const data = await response.json();
  if (data.id !== id || data.tasks?.length !== 12 || data.events?.[0]?.frame !== 0)
    throw Error('Invalid M12 recording');
  return data;
}

// The first choice describes a goal. A fallback only becomes visible on the
// policy's decision frame. Neither the goal nor an available task is a rollout.
export const goals = {
  26: [t('Shelve the picture book', '把绘本放回书架'), t('Children’s shelf', '儿童书架'), 'place'],
  29: [t('Put the homework away', '收好作业本和笔'), t('Study desk', '书房桌'), 'place'],
  24: [t('Bring a snack', '把点心送到作业旁'), t('Study desk', '书房桌'), 'navigate'],
  25: [t('Serve two drinks', '给两位客人送饮料'), t('Two glasses', '两只高杯'), 'place'],
  10: [t('Recycle the can', '扔掉空罐'), t('Usual bin', '常用桶'), 'drop'],
  27: [t('Store the leftovers', '把剩菜收进冰箱'), t('Left side', '冷藏层左侧'), 'place'],
  21: [t('Set out napkins', '准备擦手用品'), t('Tissues', '纸巾盒'), 'pick'],
  15: [t('Cover the pot', '盖好汤锅'), t('Pot lid', '锅盖'), 'cover'],
  22: [t('Put groceries away', '收好苹果和果汁'), t('Fruit basket', '果篮'), 'place'],
  18: [t('Set the table for two', '摆好两套餐具'), t('Two bowls', '两只汤碗'), 'place'],
  8: [t('Wipe the island', '擦净岛台'), t('Yellow sponge', '黄海绵'), 'wipe'],
  30: [t('Save a serving', '给晚归的人留一份'), t('Soup plate', '深盘'), 'place'],
};
const blockers = {
  shelf_full: t('Shelf occupied', '书架已有书'),
  desk_busy: t('Desk occupied', '书桌被占'),
  follow_books: t('Homework moved', '作业换了位置'),
  mug_guest: t('Only one glass', '只有一只高杯'),
  bin_full: t('Bin full', '常用桶已满'),
  fridge_busy: t('Drink in the way', '左侧有饮料'),
  towel: t('No tissues', '没找到纸巾'),
  plate_cover: t('No lid found', '没找到锅盖'),
  basket_full: t('Basket full', '果篮已满'),
  pair_box: t('Mug in use', '马克杯已送出'),
  pair_mug: t('Only one bowl', '只有一只碗'),
  blue_tool: t('Toy, not a sponge', '方块是玩具'),
  reserve_box: t('No soup plate', '没找到深盘'),
};
const places = {
  岛台: 'Island',
  电视柜: 'TV stand',
  儿童书架: 'Children’s shelf',
  备用书架: 'Other bookcase',
  书房桌: 'Study desk',
  卧室桌: 'Bedroom desk',
  餐桌: 'Dining table',
  矮柜: 'Low cabinet',
  水果台: 'Fruit counter',
  备用柜: 'Spare cabinet',
  垃圾桶: 'Bins',
  冰箱: 'Fridge',
  备餐台: 'Prep counter',
  灶台: 'Stove',
};
const objects = {
  绘本: 'picture book',
  作业本: 'notebook',
  笔: 'pen',
  果汁: 'juice',
  高杯: 'tall glass',
  马克杯: 'mug',
  空罐: 'empty can',
  剩菜盒: 'food box',
  毛巾: 'towel',
  纸巾: 'tissues',
  餐盘: 'plate',
  锅盖: 'lid',
  点心: 'snack',
  苹果: 'apple',
  汤碗: 'bowl',
  勺子: 'spoon',
  玻璃盒: 'glass dish',
  备用海绵: 'blue sponge',
  海绵: 'sponge',
  深盘: 'soup plate',
};
export const siteName = (name) => (zh ? name : places[name]);
const inspectionSite = (action) => action.match(/^前往(.+)查看$/)?.[1] ?? action.match(/^查看(.+)$/)?.[1];
const objectOf = (action) => action.replace(/^(对准|伸臂靠近|夹起|放下|放低|提起)/, '');

// Keep the terminal's readable destinations distinct from raw controller arguments.
export function callTarget({ op, event }) {
  const { action, verb } = event;
  if (op === 'stow') return t('arm', '机械臂');
  if (op === 'finish') return t('complete', '完成');
  if (op === 'wipe') return siteName('岛台');
  const destination = inspectionSite(action);
  if (destination) return siteName(destination);
  const carry = action.match(/^把(.+)送到(.+)$/);
  const object = carry ? carry[1] : objectOf(action);
  const name = zh ? object : objects[object];
  if (!name) return actionName(event);
  if (carry) return name + ' → ' + siteName(carry[2]);
  if (verb === 'align') return t('align ', '对准') + name;
  return name;
}

export function actionName(event) {
  const { verb, action } = event;
  if (zh) return action;
  if (action === '观察厨房岛台') return 'Inspect the island';
  if (action === '准备抓取') return 'Prepare to grasp';
  if (action === '松爪并收臂') return 'Release and retract';
  if (action === '沿岛台往返擦拭') return 'Wipe back and forth';
  if (action === '收回机械臂') return 'Retract the arm';
  const dest = inspectionSite(action);
  if (dest) return (verb === 'navigate' ? 'To ' : 'Inspect ') + places[dest].toLowerCase();
  if (verb === 'carry') {
    const [, obj, where] = action.match(/^把(.+)送到(.+)$/);
    return objects[obj][0].toUpperCase() + objects[obj].slice(1) + ' to ' + places[where].toLowerCase();
  }
  const obj = objects[objectOf(action)];
  return obj ? verbs[verb] + ' ' + obj : verbs[verb];
}
export const iconFor = (verb) =>
  ({
    observe: 'look',
    prepare: 'pick',
    align: 'square',
    reach: 'touch',
    grasp: 'pick',
    carry: 'navigate',
    stow: 'tuck',
    finish: 'stop',
  })[verb] || verb;

// A seek, a normal playback tick and reopening a shared URL all reconstruct
// the same state. Never infer completion or replanning from wall-clock time.
export function snapshot(run, frame) {
  const index = Math.max(
    0,
    run.tasks.findLastIndex((s) => s.start <= frame),
  );
  const task = run.tasks[index];
  const eventIndex = run.events.findLastIndex((s) => s.frame <= frame);
  const event = run.events[eventIndex];
  const decided = frame >= task.choice;
  const changed = decided && task.alt;
  const complete = event.done === run.tasks.length;
  const ready = frame < task.start || complete ? [] : task.options.filter((id) => id !== task.id);
  const survey = frame < task.start;
  const [title, first, icon] = goals[task.id];
  const order = decided ? (task.reschedule ?? null) : null;
  const [picked, explanation] = decisions[task.why];
  let line = decided ? explanation : tasks[task.id][1];
  if (survey)
    line = t(
      'Guests are coming. I’ll check the kitchen island before tackling 12 tasks around the house.',
      '今晚有客人来，家里有 12 件事要做。先看看厨房岛台。',
    );
  else if (complete)
    line = t(
      'All twelve tasks passed the final check in this home. Everything set out earlier is still in place.',
      '12 项任务都通过了最后检查。客厅、餐桌和岛台上的物品仍在原位。',
    );
  else if (task.why === 'blue_tool' && !decided && event.site === '备餐台')
    line = t(
      'That block looks too small for a sponge. I’ll check the spare cabinet.',
      '这个方块的尺寸不对。我去备用柜找找海绵。',
    );
  return {
    index,
    task,
    event,
    eventIndex,
    ready,
    first,
    icon,
    title,
    survey,
    order,
    decided,
    changed,
    complete,
    line,
    plan: decided ? picked : first,
    obstacle: changed ? blockers[task.why] : '',
  };
}
export const approaching = (run, task) => Math.max(task.start, task.choice - 4 * run.fps);
export function fromLink(run, hash) {
  const [, , code, point] = hash.split('/');
  const task = run.tasks.find((t) => 'T' + pad(t.id) === code);
  if (!task) return 0;
  if (/^f\d+$/.test(point)) {
    const frame = Number(point.slice(1));
    if (
      frame < run.frames &&
      frame >= (task === run.tasks[0] ? 0 : task.start) &&
      (task === run.tasks.at(-1) || frame < task.end)
    )
      return frame;
  }
  if (point === 'start') return task.start;
  if (point === 'choice') return task.choice;
  if (point === 'action') return task.action;
  return approaching(run, task);
}
// Follow-camera pivots and articulated motions are easiest to read at real time.
// Accelerate straight travel only. The turn windows come from the logged base yaw.
export function autoRate(task, frame, fps, event) {
  if (!['navigate', 'carry'].includes(event.verb)) return 1;
  if (event.turns?.some(([start, end]) => frame >= start && frame < end)) return 1;
  if (Math.abs(task.choice - frame) <= fps * 3) return 1;
  return event.verb === 'carry' ? 2 : 4;
}
