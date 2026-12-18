import { t } from './content.js';
import { routeFor } from './missions.js';

// The introduction describes a story across recordings. Nothing here counts
// as an action, response or score in the selected run.
export function openMission(host, key, enter) {
  const m = routeFor(key);
  const go = host.querySelector('.begin-task');
  host.classList.add('briefing');
  go.textContent = t('Start', '开始') + ' →';
  go.onclick = () => enter(key);
  return {
    film: m.film,
    label: m.title,
    duration: m.id === 'dinner' ? 4300 : 3800,
    mediaLength: m.id === 'dinner' ? 4 : 3,
    close() {
      const keyboard = go.matches(':focus-visible');
      host.classList.remove('briefing');
      if (keyboard) host.querySelector('.lens[aria-pressed=true]')?.focus({ preventScroll: true });
      go.onclick = null;
    },
  };
}
