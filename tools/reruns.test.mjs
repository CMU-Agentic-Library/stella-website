import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { episodes, modelCalls } from '../assets/home/content.js';

const file = path => new URL('../assets/' + path, import.meta.url);
const read = path => JSON.parse(readFileSync(file(path), 'utf8'));
const original = read('demos/replay.json').episodes;

for (const [key, ref] of Object.entries(episodes)) {
  test(key + ' pairs independent runs of the same episode with three camera views per turn', () => {
    const dir = 'paired/' + key + '/';
    const { original: old, current: run, steps, wallOverlapSeconds = [] } = read(dir + 'run.json');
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
