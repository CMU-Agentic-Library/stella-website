import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { actionName, autoRate, fromLink, pad, snapshot } from '../assets/home/m12/sequence.js';

function recording(id) {
  const path = new URL('../assets/home/m12/tree-media/' + id + '.json', import.meta.url);
  return JSON.parse(readFileSync(path, 'utf8'));
}

for (const id of ['deep', 'tall', 'full']) {
  const run = recording(id);
  test(id + ' reconstructs every frame on the same clock, including the survey and final check', () => {
    assert.equal(run.tasks.length, 12);
    assert.equal(new Set(run.tasks.map((t) => t.id)).size, 12);
    let index = 0;
    for (let f = 0; f < run.frames; f++) {
      if (run.events[index + 1]?.frame === f) index++;
      const s = snapshot(run, f);
      const link = '#tree-m12/' + id + '/T' + pad(s.task.id);
      assert.equal(s.eventIndex, index);
      assert.equal(fromLink(run, link + '/f' + f), f);
      assert.equal(s.survey, f < run.tasks[0].start);
      assert.equal(s.complete, f >= run.tasks.at(-1).end);
      assert.equal(s.changed, s.task.alt && f >= s.task.choice);
      assert.equal(s.event.done, run.tasks.filter((t) => f >= t.end).length);
      assert.equal(s.event.changes, run.tasks.filter((t) => f >= t.choice && t.alt).length);
      if (f === s.event.frame) {
        assert.ok(actionName(s.event));
        assert.doesNotMatch(actionName(s.event), /undefined/);
        assert.ok([1, 2, 4].includes(autoRate(s.task, f, run.fps, s.event)));
      }
    }
  });
  test(id + ' reveals only the commitments known at each decision', () => {
    for (const t of run.tasks) {
      const link = '#tree-m12/' + id + '/T' + pad(t.id);
      for (const key of ['start', 'choice', 'action']) assert.equal(fromLink(run, link + '/' + key), t[key]);
      const prior = snapshot(run, t.choice - 1),
        at = snapshot(run, t.choice);
      assert.ok(fromLink(run, link) < t.choice);
      assert.deepEqual(
        prior.ready,
        t.options.filter((v) => v !== t.id),
      );
      assert.equal(prior.plan, prior.first);
      assert.equal(prior.order, null);
      assert.equal(prior.obstacle, '');
      assert.ok(at.event.eye > 0 && at.event.eye <= run.eyes);
      assert.equal(at.event.frame, t.choice);
      assert.equal(Boolean(at.obstacle), t.alt);
      assert.equal(at.order, t.reschedule ?? null);
      assert.deepEqual(snapshot(run, t.choice - 1), prior);
    }
  });
}

test('the desk changes scheduling, the missing lid changes only the tool', () => {
  const deep = recording('deep');
  const desk = deep.tasks.find((t) => t.id === 29);
  assert.deepEqual(snapshot(deep, desk.choice).order, { advance: 25, defer: 24 });
  assert.equal(deep.tasks[2].id, 25);
  assert.equal(deep.tasks[7].id, 24);
  const plate = snapshot(deep, fromLink(deep, '#tree-m12/deep/T15/choice'));
  assert.equal(plate.task.why, 'plate_cover');
  assert.equal(plate.changed, true);
  assert.equal(plate.order, null);
  const full = recording('full');
  const lid = snapshot(full, fromLink(full, '#tree-m12/full/T15/choice'));
  assert.equal(lid.task.why, 'real_lid');
  assert.equal(lid.changed, false);
});

test('automatic playback preserves turns and arm motion at recorded speed', () => {
  for (const name of ['deep', 'tall', 'full']) {
    const run = recording(name);
    assert(run.events.some((e) => e.turns?.length));
    for (const event of run.events) {
      const { task } = snapshot(run, event.frame);
      if (!['navigate', 'carry'].includes(event.verb))
        assert.equal(autoRate(task, event.frame, run.fps, event), 1);
      for (const [a, b] of event.turns ?? []) {
        assert(0 <= a && a < b && b <= run.frames);
        assert.equal(autoRate(task, Math.max(a, event.frame), run.fps, event), 1);
      }
    }
  }
});

test('straight travel accelerates only outside the turn and decision windows', () => {
  const task = { choice: 400 };
  for (const [verb, rate] of [['navigate', 4], ['carry', 2]]) {
    const event = { verb, turns: [[50, 120]] };
    assert.equal(autoRate(task, 49, 25, event), rate);
    assert.equal(autoRate(task, 50, 25, event), 1);
    assert.equal(autoRate(task, 119, 25, event), 1);
    assert.equal(autoRate(task, 120, 25, event), rate);
    assert.equal(autoRate(task, 325, 25, event), 1);
    assert.equal(autoRate(task, 475, 25, event), 1);
    assert.equal(autoRate(task, 476, 25, event), rate);
  }
});
