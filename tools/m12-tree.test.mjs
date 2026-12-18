import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { actionName, autoRate, callTarget, fromLink, pad, snapshot } from '../assets/home/m12/sequence.js';
import { issuedCalls, otherRoute } from '../assets/home/m12/workflow.js';
import { pointsAt } from '../assets/home/m12/points.js';

function recording(id) {
  const path = new URL('../assets/home/m12/tree-media/' + id + '.json', import.meta.url);
  return JSON.parse(readFileSync(path, 'utf8'));
}

test('T24 searches both desks before changing the delivery destination', () => {
  const run = recording('deep');
  const task = run.tasks.find((step) => step.id === 24);
  const search = snapshot(run, task.choice - 1);
  assert.equal(search.changed, false);
  assert.deepEqual(
    issuedCalls(run, search).map((call) => [call.op, callTarget(call)]),
    [
      ['drive', 'Study desk'],
      ['observe', 'Study desk'],
      ['drive', 'Bedroom desk'],
      ['observe', 'Bedroom desk'],
    ],
  );
  assert.equal(snapshot(run, task.choice).changed, true);
});

for (const id of ['deep', 'tall', 'full']) {
  const run = recording(id);
  test(id + ' demo points reconcile to issued task calls, independent of playback order', () => {
    const first = run.tasks[0];
    assert.equal(pointsAt(run, first.start - 1).total, 0);
    assert.equal(pointsAt(run, first.start).total, -1);
    const final = pointsAt(run, run.frames - 1);
    assert.equal(final.total, { deep: 1017, tall: 1021, full: 1025 }[id]);
    assert.deepEqual(pointsAt(run, run.tasks.at(-1).end), final);
    for (const event of [...run.events].reverse()) {
      const { rows, total, cost, earned } = pointsAt(run, event.frame);
      const active = run.tasks.filter((task) => task.start <= event.frame);
      assert.deepEqual(
        rows.map((r) => r.id),
        active.map((r) => r.id),
      );
      const calls = run.events
        .filter((e) => e.frame <= event.frame && e.frame >= first.start && e.frame < run.tasks.at(-1).end)
        .flatMap((e) => e.calls ?? []);
      assert.equal(cost, calls.length);
      assert.equal(earned, 100 * event.done);
      assert.equal(total, earned - cost);
      assert.equal(
        rows.reduce((sum, row) => sum + row.total, 0),
        total,
      );
    }
  });
  test(id + ' exposes only calls issued so far in the current task', () => {
    const counts = { deep: 187, tall: 183, full: 179 };
    assert.equal(run.events.flatMap((e) => e.calls ?? []).length, counts[id]);
    for (const event of run.events) {
      const scene = snapshot(run, event.frame);
      const calls = issuedCalls(run, scene);
      if (scene.survey) {
        assert.deepEqual(calls, [], 'the initial survey belongs to no task');
        continue;
      }
      assert.ok(calls.every((c) => c.event.frame >= scene.task.start && c.event.frame <= event.frame));
      for (const call of calls.filter((c) => c.event === event)) {
        assert.ok(callTarget(call));
        assert.doesNotMatch(callTarget(call), /undefined|NaN/);
      }
      assert.deepEqual(
        calls.filter((c) => c.event === event).map(({ op }) => op),
        (event.calls ?? []).map(({ op }) => op),
      );
    }
  });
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

test('simultaneous task completion and the next command both appear in the ledger', () => {
  const run = recording('deep');
  const frame = run.tasks.find((task) => task.id === 24).end;
  const score = pointsAt(run, frame);
  assert.equal(score.total - pointsAt(run, frame - 1).total, 99);
  assert.equal(score.rows.at(-2).total, 88);
  assert.equal(score.rows.at(-1).total, -1);
  assert.equal(score.last.completed, 24);
  assert.deepEqual(score.last.ops, ['drive']);
  const pair = run.events.find((e) => e.calls?.length === 2);
  assert.equal(pointsAt(run, pair.frame).total - pointsAt(run, pair.frame - 1).total, -2);
});

test('the reference recording actually executed each rejected first choice', () => {
  const full = recording('full');
  for (const id of ['deep', 'tall']) {
    for (const task of recording(id).tasks.filter((s) => s.alt)) {
      const ref = full.tasks.find((s) => s.id === task.id);
      const calls = otherRoute(full, task.id);
      assert.equal(ref.alt, false);
      assert.deepEqual(
        calls.map(({ op }) => op),
        ['pick', 'drive', task.id === 8 ? 'wipe' : 'put'],
      );
      assert.ok(calls.every((c) => c.event.frame >= ref.choice && c.event.frame < ref.end));
    }
  }
  assert.equal(otherRoute(full, 15)[0].item, 'lid');
  assert.deepEqual(otherRoute(recording('deep'), 15), []);
});

test('a rejected bin does not create a second attempt to put down the can', () => {
  const run = recording('deep');
  const t = run.tasks.find((s) => s.id === 10);
  const at = (f) => issuedCalls(run, snapshot(run, f)).map((c) => c.op);
  assert.deepEqual(at(t.choice - 1), ['drive', 'observe']);
  assert.deepEqual(at(t.choice), ['drive', 'observe', 'drive']);
  assert.equal(at(t.end - 1).filter((op) => op === 'put').length, 1);
});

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
  for (const [verb, rate] of [
    ['navigate', 4],
    ['carry', 2],
  ]) {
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
