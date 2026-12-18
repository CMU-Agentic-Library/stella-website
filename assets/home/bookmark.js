// WebKit limits history writes. Update the view synchronously, share the latest
// destination after rapid task or skill changes, and never overwrite a video.
let pending,
  lastWrite = -Infinity;
export function bookmark(hash, current) {
  clearTimeout(pending);
  if (location.hash === hash || location.hash.startsWith('#demo-')) return;
  const from = location.href;
  const write = () => {
    if (location.href !== from || !current()) return;
    history.replaceState(history.state, '', hash);
    lastWrite = performance.now();
  };
  const wait = 185 - (performance.now() - lastWrite);
  if (wait <= 0) write();
  else pending = setTimeout(write, wait);
}
