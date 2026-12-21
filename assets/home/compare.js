import {home, t} from './content.js?v=types-1';

// Both excerpts in a row share a display clock. The recordings can have
// different approach times, so only the local manipulation is shown.
export function mountComparisons() {
  const comparisons = [...document.querySelectorAll('[data-comparison]')];
  for (const row of comparisons) {
    const name = row.dataset.comparison;
    const videos = [...row.querySelectorAll('.pair-view')].map((frame, i) => {
      const player = document.createElement('video');
      player.muted = true;
      player.playsInline = true;
      player.preload = 'none';
      player.hidden = true;
      player.setAttribute('aria-hidden', 'true');
      player.src = home + 'pairs/' + name + (i ? '-obstructed' : '-clear') + '.mp4';
      frame.append(player);
      return player;
    });
    const [leader, follower] = videos;
    const bar = row.querySelector('.clip-controls');
    const play = bar.querySelector('.play-pair');
    const reset = bar.querySelector('.reset-pair');
    const seek = bar.querySelector('input');
    const status = bar.querySelector('output');
    let playing = false, loaded = false, revision = 0;
    const stamp = time => '0:' + String(Math.floor(time)).padStart(2, '0');

    function showClips(visible) {
      for (const video of videos) {
        video.hidden = !visible;
        video.previousElementSibling.hidden = visible;
      }
      reset.hidden = !visible;
      seek.hidden = !visible;
      status.hidden = !visible;
    }
    function update() {
      const duration = leader.duration;
      if (!Number.isFinite(duration)) return;
      seek.max = duration;
      seek.value = leader.currentTime;
      status.textContent = stamp(leader.currentTime) + ' / ' + stamp(duration);
      seek.setAttribute('aria-valuetext', status.textContent);
    }
    function stop() {
      revision++;
      for (const player of videos) player.pause();
      playing = false;
      play.textContent = leader.ended ? t('Replay both', '重播两段') : t('Play both', '同步播放');
    }
    function fail() {
      stop();
      showClips(false);
      play.textContent = t('Retry videos', '重试加载');
    }
    function jump(time) {
      for (const player of videos) player.currentTime = time;
      update();
    }
    async function start() {
      for (const other of comparisons) if (row !== other) other.dispatchEvent(new Event('stopclips'));
      document.querySelectorAll('video[controls]').forEach(player => player.pause());
      const version = ++revision;
      playing = true;
      play.textContent = t('Loading…', '加载中…');
      if (leader.ended || follower.ended) jump(0);
      try {
        await Promise.all(videos.map(player => {
          if (player.error) player.load();
          return player.play();
        }));
        if (version !== revision) return;
        if (leader.ended) return stop();
        if (!loaded || Math.abs(leader.currentTime - follower.currentTime) > .1) {
          jump(loaded ? Math.min(leader.currentTime, follower.currentTime) : 0);
        }
        loaded = true;
        showClips(true);
        update();
        play.textContent = t('Pause both', '暂停');
      } catch {
        if (version === revision) fail();
      }
    }
    leader.addEventListener('timeupdate', () => {
      update();
      if (!playing || !loaded || leader.ended || follower.seeking) return;
      if (Math.abs(leader.currentTime - follower.currentTime) > .12) follower.currentTime = leader.currentTime;
    });
    leader.addEventListener('ended', stop);
    row.addEventListener('stopclips', stop);
    play.onclick = () => playing ? stop() : start();
    reset.onclick = () => {
      stop();
      jump(0);
      showClips(false);
      play.textContent = t('Play both', '同步播放');
    };
    seek.oninput = () => {
      const time = seek.valueAsNumber;
      stop();
      jump(time);
      play.textContent = time >= leader.duration ? t('Replay both', '重播两段') : t('Play both', '同步播放');
    };
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && playing) stop();
    }).observe(row);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && playing) stop();
    });
    document.getElementById('motion').addEventListener('click', stop);
    document.addEventListener('play', event => {
      if (playing && !videos.includes(event.target) && event.target.controls) stop();
    }, true);
  }
}
