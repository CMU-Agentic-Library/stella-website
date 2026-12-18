import { home, t } from './content.js';

// Authored callouts for the film, placed with the actual Blender camera.
// These are explanations for readers, not detections returned by the agent.
const captions = {
  scan: [t('Soup pot', '汤锅'), 1],
  island: [t('A book', '一本书'), -1],
  counter: [t('A plate could fit', '盘子能盖住锅口'), 1, true],
  returning: [t('Back to the stove', '回到灶台'), -1],
  push: [t('Plate rim', '盘沿'), 1],
  rim: [t('Grip here', '夹住盘沿'), 1],
  knob: [t('Lid handle', '锅盖提手'), -1],
  open: [t('Metal pot', '金属锅'), 1, true],
  book: [t('Tulip block', '花朵积木'), -1],
  homework: [t('Keep this one', '这罐要留下'), 1],
  select: [t('Empty can', '空罐'), 1],
  miss: [t('Grip missed', '抓取落空'), 1, true],
  setting: [t('Nearest dish', '最近的餐具'), -1],
  fruit: [t('Light snack', '清淡点心'), 1],
};

export function annotate(video) {
  const marker = document.createElement('div');
  marker.className = 'pointer';
  marker.setAttribute('aria-hidden', 'true');
  marker.hidden = true;
  marker.innerHTML = '<div><i></i><span></span></div>';
  video.after(marker);
  let motion, points, clip, stillTime;
  const place = (time) => {
    if (!motion) return;
    motion.pause();
    motion.currentTime = 1000 * time;
  };
  const follow = () => {
    if (!motion || video.paused || !video.classList.contains('ready')) return;
    motion.playbackRate = video.playbackRate;
    motion.currentTime = 1000 * video.currentTime;
    if (!video.ended) motion.play();
  };
  for (const event of ['playing', 'seeked', 'ratechange']) video.addEventListener(event, follow);
  for (const event of ['pause', 'waiting', 'ended']) video.addEventListener(event, () => motion?.pause());
  function draw() {
    motion?.cancel();
    motion = null;
    marker.hidden = true;
    if (!clip || !points?.[clip] || !marker.animate) return;
    const [label, side] = captions[clip];
    marker.querySelector('span').textContent = label;
    marker.classList.toggle('left', side < 0);
    marker.hidden = false;
    // The full-size layer makes percentage translations independent of the viewport.
    const frames = points[clip].map(([x, y], i) => ({
      transform: 'translate3d(' + x + '%,' + y + '%,0)',
      offset: i / 54,
    }));
    frames.push({ ...frames.at(-1), offset: 1 });
    motion = marker.animate(frames, { duration: 3000, fill: 'both' });
    place(stillTime);
    follow();
  }
  Promise.all(
    ['points', 'mission-points'].map((name) =>
      fetch(home + 'film/' + name + '.json')
        .then((r) => r.json())
        .catch(() => ({})),
    ),
  )
    .then((parts) => Object.assign({}, ...parts))
    .then((data) => {
      points = data;
      draw();
    })
    .catch(() => {
      marker.hidden = true;
    });
  return (name, changed, at = 28 / 18) => {
    const label = captions[name];
    clip = label && (!label[2] || changed) ? name : null;
    stillTime = at;
    draw();
  };
}
