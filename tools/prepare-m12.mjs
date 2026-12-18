// Build the local continuous-mission player from the recorded MuJoCo runs.
// Each thumbnail and branch time belongs to the selected run and task ID.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { constants, copyFileSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../../工程/dinner12/runs/', import.meta.url));
const target = fileURLToPath(new URL('../assets/home/m12/data/', import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(source, name), 'utf8'));
const { movies } = read('results.json');
const fps = 25;
const runs = [];
const keys = ['deep_10', 'tall_17', 'full_10'];
for (const key of keys) {
  const [id, seed] = key.split('_');
  const { steps } = movies[key];
  const { n, states } = read(key + '/timeline.json');
  const audit = read(key + '/audit.json');
  const src = join(source, key, 'raw.mp4');
  const dst = join(target, id);
  const [info] = JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=start_time,nb_frames,avg_frame_rate,duration',
      '-of',
      'json',
      src,
    ]),
  ).streams;
  assert.equal(info.avg_frame_rate, fps + '/1');
  assert.equal(+info.start_time, 0);
  assert.equal(+info.duration, n / fps);
  assert.equal(+info.nb_frames, n);
  assert.equal(audit.frames, n);
  assert.equal(new Set(steps.map((s) => s.id)).size, 12);
  assert.equal(states[0].frame, 0);
  mkdirSync(dst, { recursive: true });
  const tasks = steps.map((s, i) => {
    const { id, start, choice, action, end, why, alt } = s;
    assert(start <= choice && choice < action && action < end && end < n);
    assert.equal(audit.last_frame_tasks['T' + String(id).padStart(2, '0')], true);
    const event = states.find((e) => e.frame === choice);
    assert.equal(event.i, i);
    assert.equal(event.choice, why);
    assert.equal(event.snapshot, key + '/' + s.eye + '.jpg');
    // Show the chosen container for T18, not the spoon placed afterwards.
    const shot = (action + (id === 8 ? 59 : 39)) / fps;
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-ss',
      String(shot),
      '-i',
      src,
      '-frames:v',
      '1',
      '-vf',
      'crop=1168:800:184:32,scale=380:-2:flags=lanczos',
      '-q:v',
      '3',
      join(dst, id + '.jpg'),
    ]);
    return { id, start: i ? start : 0, choice, action, end, why, alt, eye: s.eye };
  });
  const images = new Set();
  const events = states.map((s, i) => {
    assert((!i || states[i - 1].frame < s.frame) && s.frame < n);
    assert.equal(
      s.i,
      tasks.findLastIndex((task) => task.start <= s.frame),
    );
    const eye = s.image ? s.image.split('/').at(-1).replace('.jpg', '') : '';
    if (eye) {
      assert(/^eye_\d+$/.test(eye));
      images.add(eye);
    }
    return { frame: s.frame, verb: s.verb, eye, done: s.done, changes: s.changes };
  });
  for (const name of images) {
    execFileSync('cwebp', [
      '-quiet',
      '-resize',
      '420',
      '0',
      '-q',
      '86',
      join(source, key, name + '.jpg'),
      '-o',
      join(dst, name + '.webp'),
    ]);
  }
  assert.equal(tasks.filter((s) => s.alt).length, events.at(-1).changes);
  copyFileSync(src, join(dst, 'follow.tmp'), constants.COPYFILE_FICLONE);
  renameSync(join(dst, 'follow.tmp'), join(dst, 'follow.mp4'));
  runs.push({ id, seed: +seed, frames: n, tasks, events });
  console.log(key, n, 'frames,', events.length, 'states,', images.size, 'observations');
}
for (const t of runs[0].tasks) {
  const paths = runs.map((run) => run.tasks.find((s) => s.id === t.id).alt);
  assert(paths.includes(true) && paths.includes(false));
}
writeFileSync(join(target, 'index.json'), JSON.stringify({ fps, runs }));
