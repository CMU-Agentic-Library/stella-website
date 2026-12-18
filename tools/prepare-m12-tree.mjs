// Pack a continuous, frame-aligned follow camera and two filmstrips per run.
// The overview uses event frames and camera observations, never footage from another run.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const check = args.includes('--check');
const sourceDir = args.find((arg) => !arg.startsWith('--'));
const root = sourceDir
  ? resolve(sourceDir)
  : fileURLToPath(new URL('../../工程/dinner12/runs/', import.meta.url));
const out = fileURLToPath(new URL('../assets/home/m12/tree-media/', import.meta.url));
const read = (...names) => JSON.parse(readFileSync(join(root, ...names), 'utf8'));
const only = args.find((arg) => arg.startsWith('--only='))?.slice(7);
const keys = ['deep_10', 'tall_17', 'full_10'].filter((key) => !only || key === only);
assert(keys.length, 'Unknown recording');
const { movies } = read('results.json');
const fps = 25;
const checkVideo = (path, n) => {
  const [stream] = JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=avg_frame_rate,nb_frames,duration,start_time',
      '-of',
      'json',
      path,
    ]),
  ).streams;
  assert.equal(stream.avg_frame_rate, fps + '/1');
  assert.equal(+stream.nb_frames, n);
  assert.equal(+stream.duration, n / fps);
  assert.equal(+stream.start_time, 0);
};
// Fast playback in some browsers can present only keyframes. Keep every
// action boundary independently decodable, with at most 400 ms between keys.
function checkTiming(path, frames, events) {
  checkVideo(path, frames);
  const args = [
    '-v',
    'error',
    '-skip_frame',
    'nokey',
    '-select_streams',
    'v:0',
    '-show_frames',
    '-show_entries',
    'frame=best_effort_timestamp_time',
    '-of',
    'json',
    path,
  ];
  const data = JSON.parse(execFileSync('ffprobe', args, { maxBuffer: 4 * 1024 * 1024 }));
  const keys = new Set(data.frames.map((f) => Math.round(Number(f.best_effort_timestamp_time) * fps)));
  for (const { frame } of events) assert(keys.has(frame), 'No keyframe at ' + frame);
  let last = 0;
  for (const frame of keys) {
    assert(frame - last <= 10);
    last = frame;
  }
  assert(frames - last <= 10);
}
const ff = (...args) =>
  execFileSync(
    'ffmpeg',
    ['-nostdin', '-loglevel', 'error', '-y', '-threads', '3', '-filter_threads', '2', ...args],
    { maxBuffer: 32 * 1024 * 1024 },
  );
// Limit the parser's recursion depth for long runs.
function matchFrames(frames) {
  if (frames.length === 1) return 'eq(n,' + frames[0] + ')';
  const m = Math.floor(frames.length / 2);
  return '(' + matchFrames(frames.slice(0, m)) + '+' + matchFrames(frames.slice(m)) + ')';
}
const strip = (dest, ...args) => {
  const input = ff(...args, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-');
  execFileSync('cwebp', ['-quiet', '-q', '81', '-o', dest, '--', '-'], { input });
};
if (!check) mkdirSync(out, { recursive: true });
for (const key of keys) {
  const [id, seed] = key.split('_');
  const camera = join(root, key, 'raw.mp4');
  const { states, n } = read(key, 'timeline.json');
  const audit = read(key, 'audit.json');
  const { steps } = movies[key];
  const policyLog = read(key, 'policy.json');
  const notes = policyLog.filter(({ q }) => q.event);
  const starts = notes.filter(({ q }) => q.event === 'begin');
  const changes = notes.filter(({ q }) => q.event === 'reschedule');
  assert.equal(n, audit.frames);
  assert.equal(new Set(steps.map((t) => t.id)).size, 12);
  assert.equal(starts.length, steps.length);
  assert.equal(states[0].frame, 0);
  assert.equal(states.at(-1).done, steps.length);
  checkVideo(camera, n);
  const tasks = steps.map(({ id, start, choice, why, alt, action, end, options, eye }, i) => {
    assert.equal(starts[i].q.task, id);
    assert.deepEqual(starts[i].q.ready, options);
    assert(options.includes(id));
    assert.equal(audit.last_frame_tasks['T' + String(id).padStart(2, '0')], true);
    assert(start <= choice && choice < action && action < end && end < n);
    if (i) assert.equal(start, steps[i - 1].end);
    const change = states.find((s) => s.frame === choice);
    assert.equal(change.choice, why);
    assert.equal(change.snapshot, key + '/' + eye + '.jpg');
    assert.equal(states.find((s) => s.frame === end).done, i + 1);
    const policy = notes.find(({ q }) => q.event === 'choice' && q.task === id);
    assert.equal(policy.q.why, why);
    assert.equal(policy.q.alt, alt);
    assert(Math.abs(policy.t * fps - choice) <= 1);
    const item = { id, start, choice, why, alt, action, end, options };
    const reschedule = changes.find(({ q }) => q.task === id);
    if (reschedule) {
      // The controller can change the task queue independently of choosing a substitute.
      const { advance, defer } = reschedule.q;
      assert.equal(reschedule.t, policy.t);
      assert.equal(steps[i + 1].id, advance);
      assert(steps.findIndex((step) => step.id === defer) > i + 1);
      item.reschedule = { advance, defer };
    }
    return item;
  });
  assert.equal(tasks.filter((t) => t.reschedule).length, changes.length);
  const events = states.map(({ frame, i, verb, action, site, image, changes, done, turns }, j) => {
    assert(frame < n && (!j || frame > states[j - 1].frame));
    assert.equal(
      i,
      Math.max(
        0,
        tasks.findLastIndex((t) => t.start <= frame),
      ),
    );
    assert.equal(changes, tasks.filter((s) => s.alt && s.choice <= frame).length);
    assert.equal(done, tasks.filter((s) => s.end <= frame).length);
    const eye = image ? Number(image.match(/eye_(\d+)\.jpg$/)[1]) : 0;
    return { frame, verb, action, eye, site, changes, done, ...(turns && { turns }) };
  });
  // Preserve the controller's call boundaries. A pick can span reach and
  // grasp, while two short commands can begin on the same recorded frame.
  const byFrame = new Map(events.map((event) => [event.frame, event]));
  for (const { t, q } of policyLog) {
    if (q.op === 'note') continue;
    const frame = Math.ceil((Math.round(t * 1000) * fps) / 1000);
    const event = byFrame.get(frame);
    assert(event, key + ' has no video event at call frame ' + frame);
    const item = q.kind || q.load;
    (event.calls ??= []).push(item ? { op: q.op, item } : { op: q.op });
  }
  const eyes = Math.max(...events.map((e) => e.eye));
  assert.equal(new Set(events.map((e) => e.eye)).size, eyes + 1);
  const frames = [...new Set([...events.map((e) => e.frame), ...steps.map((t) => t.thumb)])].sort(
    (a, b) => a - b,
  );
  tasks.forEach((t, i) => {
    assert(steps[i].thumb < t.end);
    t.shot = frames.indexOf(steps[i].thumb);
  });
  events.forEach((e) => (e.shot = frames.indexOf(e.frame)));
  const data = { id, seed: +seed, fps, frames: n, tasks, events, shots: frames.length, eyes };
  const file = join(out, id + '.json');
  if (check) {
    checkTiming(join(out, id + '.mp4'), n, events);
    for (const [name, cols, cellWidth, cellHeight, count] of [
      ['eyes', 8, 240, 180, eyes],
      ['frames', 16, 192, 108, frames.length],
    ]) {
      const src = join(out, id + '-' + name + '.webp');
      const size = execFileSync(
        'ffprobe',
        [
          '-v',
          'error',
          '-select_streams',
          'v:0',
          '-show_entries',
          'stream=width,height',
          '-of',
          'csv=p=0',
          src,
        ],
        { encoding: 'utf8' },
      ).trim();
      assert.equal(size, cols * cellWidth + ',' + Math.ceil(count / cols) * cellHeight);
    }
  }
  if (check) assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), data);
  else writeFileSync(file, JSON.stringify(data));
  console.log(key, n, 'frames', events.length, 'events', eyes, 'camera images');
}
if (!check && !args.includes('--index-only')) {
  for (const key of keys) {
    const id = key.split('_')[0];
    const source = join(root, key, 'raw.mp4');
    const target = (name) => join(out, id + name);
    const { frames, eyes, events, shots } = JSON.parse(readFileSync(target('.json'), 'utf8'));
    const images = [...new Set([...events.map((e) => e.frame), ...movies[key].steps.map((t) => t.thumb)])];
    strip(
      target('-eyes.webp'),
      '-start_number',
      '1',
      '-i',
      join(root, key, 'eye_%02d.jpg'),
      '-vf',
      'scale=240:180:flags=lanczos,tile=8x' + Math.ceil(eyes / 8) + ':nb_frames=' + eyes,
    );
    strip(
      target('-frames.webp'),
      '-i',
      source,
      '-vf',
      "select='" +
        matchFrames(images) +
        "',scale=192:108:flags=lanczos,tile=16x" +
        Math.ceil(shots / 16) +
        ':nb_frames=' +
        shots,
    );
    console.log(key, 'filmstrips ready');
    const temp = target('.tmp.mp4');
    const stamps = events.map(({ frame }) => (frame / fps).toFixed(2)).join(',');
    ff(
      '-i',
      source,
      '-an',
      '-vf',
      'scale=640:360:flags=lanczos',
      '-pix_fmt',
      'yuv420p',
      '-c:v',
      'libx264',
      '-threads',
      '3',
      '-crf',
      '26.5',
      '-maxrate',
      '436k',
      '-bufsize',
      '1300k',
      '-preset',
      'medium',
      '-g',
      '10',
      '-keyint_min',
      '1',
      '-force_key_frames',
      stamps,
      '-movflags',
      '+faststart',
      temp,
    );
    checkTiming(temp, frames, events);
    renameSync(temp, target('.mp4'));
    console.log(key, 'video verified');
  }
}
