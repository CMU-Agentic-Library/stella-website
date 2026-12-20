import { home, t } from './content.js?v=steaming-1';
import { drawing } from './skill-art.js';
import { stories } from './stories.js?v=steaming-1';

// Each branch is explicitly an alternate recording, a scoring example,
// or a conditional edge from the published library. Only the solid route ran.
const edge = (to, en, zh) => ({ to, label: t(en, zh) });
const variant = (id, en, zh) => ({ id, label: t(en, zh) });
const score = (en, zh) => ({ score: true, label: t(en, zh) });
export const options = {
  plate: [
    variant('lid', 'Lid nearby', '锅盖就在旁边'),
    score('Use the book?', '能用书盖吗？'),
    edge('retreat', 'Base in the way?', '底盘挡住柜门？'),
    edge('navigate', 'View blocked?', '视线受阻？'),
    variant('lid', 'Lid nearby?', '旁边有锅盖？'),
    edge('pull', 'Out of reach?', '够不到盘子后侧？'),
    edge('lift', 'High rim?', '锅沿太高？'),
    edge('lift', 'Carried too low?', '盘子端得太低？'),
    score('Use the book?', '能用书盖吗？'),
  ],
  breakfast: [
    edge('pull', 'Bowl too far?', '碗太远？'),
    score('Serve cold?', '只送达能得几分？'),
    edge('wait', 'Still cold?', '粥还不够热？'),
  ],
  stack: [
    score('Swap the blocks?', '能换个顺序吗？'),
    edge('separate', 'Blocks touching?', '积木紧挨着？'),
    score('No stack?', '没有叠好？'),
  ],
  fridge: [
    edge('pull', 'Box too far?', '餐盒太靠里？'),
    edge('pull', 'Too far back?', '够不到盒子后侧？'),
    edge('regrasp', 'Grip slipped?', '没夹稳？'),
    score('What would count?', '怎样才能得分？'),
  ],
  can: [
    score('Discard both cans?', '两个罐子都扔？'),
    edge('upright', 'Can tipped over?', '罐子倒了？'),
    edge('place', 'Too fragile?', '需要轻放？'),
  ],
  wipe: [
    edge('separate', 'Sponge wedged?', '海绵被挤住？'),
    edge('pick', 'Surface blocked?', '台面有东西挡住？'),
    score('Keep the sponge?', '海绵不放回去？'),
  ],
  lid: [variant('plate', 'No matching lid', '没找到锅盖'), score('Use a plate instead?', '用盘子代替？')],
  book: [
    edge('expose', 'Book lies flat?', '书贴着台面？'),
    edge('look', 'Just inspect?', '只看桌面？'),
    score('Closer to a seat?', '更靠近餐位？'),
  ],
  snack: [
    edge('open', 'Door closed?', '柜门关着？'),
    edge('regrasp', 'Apple slipped?', '苹果没夹稳？'),
    score('Snacks instead?', '改拿零食？'),
  ],
};

// A dotted fork always leaves the recorded path. Open the evidence for
// that choice without changing the score of the current episode.
export function fork(button, key, events, select, grade) {
  let shown = -1;
  return (i) => {
    if (i === shown) return;
    shown = i;
    const choice = options[key][i];
    const other = stories[choice.id];
    const origin = events[stories[key].steps[i].turn].verb;
    const icon = other
      ? `<img width="112" height="70" alt="" src="${home}thumbs/${other.steps[other.focus].film}.webp?v=meals-v1">`
      : choice.to
        ? drawing(choice.to)
        : '<i>?</i>';
    const title = other
      ? t('Other run', '另一段录像')
      : choice.to
        ? '/' + choice.to
        : t('Scoring', '评分条件');
    button.innerHTML = `${icon}<span><small>${title} ↗</small><strong>${choice.label}</strong></span>`;
    button.setAttribute('aria-label', title + ' · ' + choice.label);
    button.onclick = () =>
      choice.score ? grade() : other ? select(choice.id) : select(null, choice.to, origin);
  };
}
