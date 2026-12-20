import { catalog, home, t } from './content.js?v=pages-1';
import { drawing } from './skill-art.js';

const families = [
  ['grasp_and_hand', t('Grasp & carry', '抓取与搬运')],
  ['contact', t('Surface contact', '接触与调整')],
  ['articulated_and_appliance', t('Doors & appliances', '柜门与电器')],
  ['base_and_body', t('Move & position', '移动与姿态')],
  ['perception_and_gesture', t('Observe & signal', '观察与表达')],
];

export const prettyVerb = (verb) => verb.replaceAll('_', '_<wbr>');
export function libraryMarkup(skills) {
  const shelves = families
    .map(([id, label]) => {
      const members = skills.filter((s) => s.group === id);
      const cells = members
        .map(
          ({
            verb,
            title,
            zh,
          }) => `<button type="button" data-verb="${verb}" aria-label="${verb} · ${t(title, zh)}">
     ${drawing(verb)}<span>${prettyVerb(verb)}</span>
    </button>`,
        )
        .join('');
      return `<div class="shelf"><div class="family"><h3>${label}</h3><small>${members.length} ${t('skills', '项技能')}</small></div>
      <div class="shelf-items" role="group" aria-label="${label}">${cells}</div></div>`;
    })
    .join('');
  return `
    <div class="library-top">
      <div>
        <h2 id="skill-collection-title">${t('Skill library', '技能库')}</h2>
        <p>${t('The VLM chooses among 43 skills and supplies their arguments. The harness executes each call in Isaac Sim and returns feedback.', '视觉语言模型从 43 项技能中选择动作并给出参数。技能框架在 Isaac Sim 中执行动作，返回执行结果。')}
        <span class="for-mouse">${t('Hover to preview a skill. Click to see related skills.', '悬停预览动作，点击查看关联技能。')}</span>
        <span class="for-finger">${t('Tap to preview. Tap again to see related skills.', '轻触预览动作，再点一次查看关联技能。')}</span></p>
      </div>
      <a class="out" href="${catalog('contracts')}">${t('Skill definitions', '技能定义')} ↗</a>
    </div>
    ${shelves}`;
}

// Use one decoder for the whole library. A short delay skips tiles in transit.
export function mountLibrary(tiles, byName, onJump) {
  const preview = document.createElement('div');
  preview.className = 'skill-preview';
  preview.hidden = true;
  preview.setAttribute('aria-hidden', 'true');
  preview.innerHTML = `<div><img width="288" height="180" alt=""><video loop muted playsinline preload="none"></video>
  <small>${t('Blender illustration', 'Blender 动作示意')}</small></div>
  <strong></strong><span></span>`;
  document.body.append(preview);
  const still = preview.querySelector('img'),
    player = preview.querySelector('video');
  player.muted = true;
  let active = null,
    hoverTimer,
    pressed = null,
    scrollFrame = 0,
    displayed,
    source;
  const touch = matchMedia('(hover: none)');
  function position() {
    if (!active || preview.hidden) return;
    const r = active.getBoundingClientRect();
    // The opening scale animation changes the painted rect, not the space needed at rest.
    const { offsetWidth: w, offsetHeight: h } = preview;
    const left = Math.max(10, Math.min(innerWidth - w - 10, r.left + (r.width - w) / 2));
    const above = r.top > h + 13 || r.top > innerHeight - r.bottom;
    const y = above ? r.top - 10 - h : r.bottom + 10;
    preview.style.left = left + 'px';
    preview.style.top = Math.max(5, Math.min(y, innerHeight - h - 5)) + 'px';
    preview.style.setProperty('--from', above ? 'bottom' : 'top');
  }
  function sync() {
    if (
      !active ||
      preview.hidden ||
      document.hidden ||
      document.body.matches('.paused,.replaying') ||
      document.querySelector('dialog[open]')
    ) {
      player.pause();
      return;
    }
    const video = home + 'skills/' + active.dataset.verb + '.mp4?v=steaming-1';
    if (source !== video) {
      player.src = source = video;
    }
    player.play().catch(() => {
      /* Keep the still if autoplay or decoding is unavailable. */
    });
  }
  player.onplaying = () => {
    if (!active || source !== player.getAttribute('src') || preview.hidden) {
      player.pause();
      return;
    }
    player.classList.add('ready');
  };
  player.onerror = () => player.classList.remove('ready');
  function clear() {
    clearTimeout(hoverTimer);
    active?.classList.remove('previewing');
    active = null;
    pressed = null;
    preview.hidden = true;
    player.pause();
    player.classList.remove('ready');
    if (source) {
      player.removeAttribute('src');
      player.load();
      source = null;
    }
  }
  function open(button, delay = 80) {
    if (button === active) return;
    clear();
    active = button;
    hoverTimer = setTimeout(() => {
      if (active !== button || document.hidden) return;
      const verb = button.dataset.verb;
      const skill = byName.get(verb);
      button.classList.add('previewing');
      if (displayed !== verb) {
        still.src = home + 'skills/' + verb + '.webp?v=steaming-1';
        preview.querySelector('strong').textContent = '/' + verb;
        preview.querySelector('span').textContent = t(skill.title, skill.zh);
        displayed = verb;
      }
      preview.hidden = false;
      position();
      sync();
    }, delay);
  }
  for (const button of tiles.querySelectorAll('[data-verb]')) {
    button.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') open(button);
    });
    button.addEventListener('pointerleave', (e) => {
      if (active === button && e.pointerType === 'mouse' && !button.matches(':focus-visible')) clear();
    });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) open(button, 0);
    });
    button.addEventListener('blur', () => {
      if (active === button) clear();
    });
    button.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen' || touch.matches) pressed = button;
    });
    button.onclick = (e) => {
      if ((pressed === button || touch.matches) && e.detail !== 0 && (active !== button || preview.hidden)) {
        open(button, 0);
        return;
      }
      clear();
      onJump(button.dataset.verb);
    };
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (active && !active.contains(e.target)) clear();
    },
    { passive: true },
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') clear();
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? clear() : sync()));
  addEventListener('resize', clear);
  addEventListener(
    'scroll',
    () => {
      if (!active || scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        if (!active) return;
        const box = active.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight || !active.matches(':focus-visible,:hover')) clear();
        else position();
      });
    },
    { passive: true },
  );
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
}
