import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { episodes, modelCalls } from '../assets/home/content.js';

const file = path => new URL('../assets/' + path, import.meta.url);
const read = path => JSON.parse(readFileSync(file(path), 'utf8'));
const original = read('demos/replay.json').episodes;

for (const [key, ref] of Object.entries(episodes)) {
  test(key + ' checks recording provenance and three camera views per turn', () => {
    const dir = 'paired/' + key + '/';
    const { original: old, current: run, steps, wallOverlapSeconds = [] } = read(dir + 'run.json');
    if (key === 'breakfast') {
      const {recorded, evaluation} = read(dir + 'run.json');
      assert.equal(run.run, original[key].recording);
      assert.equal(recorded.run, run.run);
      assert.equal(recorded.score, 0);
      assert.equal(evaluation.surface, 'dining_table_1/top');
      assert.equal(evaluation.heatingCompleted, false);
      assert.equal(run.score, .3);
      assert.equal(run.score, Number(ref.score));
      assert.equal(run.api, ref.turns);
      assert.equal(run.skills, ref.calls);
      assert.equal(run.seed, ref.seed);
      assert.equal(run.layout, ref.variant);
    } else {
      assert.equal(old.run, original[key].originalRun ?? original[key].recording);
      assert.notEqual(run.run, original[key].recording);
      assert.notEqual(run.run, old.run);
      assert.ok(run.run.startsWith(original[key].task + '-'));
      assert.equal(old.seed, ref.seed);
      assert.equal(run.seed, old.seed);
      assert.equal(run.layout, original[key].layout);
      assert.equal(old.layout, run.layout);
      assert.equal(old.score, Number(ref.score));
      assert.equal(old.api, ref.turns);
      assert.equal(old.skills, ref.calls);
    }
    assert.equal(steps.length, run.api);
    assert.equal(run.names, steps.filter(s => s.skill === 'name').length);
    assert.equal(run.skills, steps.filter(s => s.status && !modelCalls.has(s.skill)).length);
    assert.ok(run.seconds > 0 && [0, .3, .6, 1].includes(run.score));
    assert.equal(steps[0].time, 0);
    for (const time of wallOverlapSeconds) {
      assert.ok(Number.isFinite(time) && time > 0 && time < steps.at(-1).time);
    }
    for (const [i, step] of steps.entries()) {
      if (i) assert.ok(steps[i - 1].time < step.time);
      assert.deepEqual(step.views, [0, 1, 2].map(j => i + '-' + j + '.webp'));
      for (const view of step.views) assert.ok(statSync(file(dir + view)).size > 0);
    }
    for (const name of ['follow.mp4', 'start.webp']) assert.ok(statSync(file(dir + name)).size > 0);
  });
}

test('Wall close-ups have ordered frame ranges and working comparison markers', () => {
  const { originalCommit, videos } = read('home/clearance.json');
  assert.match(originalCommit, /^[a-f0-9]{40}$/);
  for (const [path, { fps, frames, ranges }] of Object.entries(videos)) {
    assert.ok(statSync(new URL('../' + path, import.meta.url)).size > 0);
    assert.ok(Number.isInteger(fps) && fps > 0 && ranges.length > 0);
    let previous = 0;
    for (const [first, end] of ranges) {
      assert.ok(Number.isInteger(first) && Number.isInteger(end));
      assert.ok(previous <= first && first < end && end <= frames, path);
      previous = end;
    }
  }
  for (const key of Object.keys(episodes)) {
    const { wallOverlapSeconds = [] } = read('paired/' + key + '/run.json');
    const clip = videos['assets/paired/' + key + '/follow.mp4'];
    assert.equal(Boolean(clip), Boolean(wallOverlapSeconds.length), key);
    for (const time of wallOverlapSeconds) {
      const frame = Math.floor(time * clip.fps);
      assert.ok(clip.ranges.some(([start, end]) => start <= frame && frame < end), key);
    }
  }
});
