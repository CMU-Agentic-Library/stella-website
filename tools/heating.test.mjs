import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const file = path => new URL('../' + path, import.meta.url);
const json = path => JSON.parse(readFileSync(file(path), 'utf8'));
const task = json('assets/t07/reference.json');

test('Breakfast uses one goal and four discrete outcomes', () => {
  assert.equal(task.instruction, 'Please heat up the food in the bowl and bring it to the dining table.');
  assert.equal(Object.keys(task.v6_variants).length, 7);
  for (const row of Object.values(task.variants)) {
    assert.deepEqual(row.scoring.tiers.map(t => t.score), [1, .6, .3]);
    assert.deepEqual(row.scoring.tiers[0].goal, task.goal);
  }
  const sample = json('assets/home/traces/scorecards.json').runs.breakfast;
  assert.equal(sample.en, task.instruction);
  assert.equal(sample.zh, task.instruction_zh);
  assert.deepEqual(sample.tiers.map(t => t.score), [1, .6, .3]);
});

for (const [path, code, count, page] of [
  ['renders/current-v6', 'T07', 15, 'catalog.html'],
  ['training-renders', 'N21', 20, 'training/index.html'],
]) {
  test(code + ' has current Cycles views in both languages', () => {
    const layouts = json('assets/' + path + '/manifest.json').layouts.filter(r => r.task === code);
    assert.equal(layouts.length, count);
    const pages = ['', 'zh/'].map(prefix => readFileSync(file(prefix + page), 'utf8'));
    for (const {views, batch_id} of layouts) {
      assert.equal(batch_id, 'steaming-v1');
      assert.equal(views.length, 5);
      for (const {path, sha256} of views) {
        assert.equal(createHash('sha256').update(readFileSync(file(path))).digest('hex'), sha256);
        for (const html of pages) assert.ok(html.includes(path + '?v=' + sha256.slice(0,9)), path);
      }
    }
  });
}

test('Steam demonstration is a separate recorded reference run', () => {
  const ref = json('assets/gt/steaming.json');
  const agent = json('assets/paired/breakfast/run.json');
  assert.notEqual(ref.seed, agent.current.seed);
  assert.equal(ref.variant, agent.current.layout);
  assert.equal(ref.score.score, 1);
  assert.equal(ref.final_state.heating_source.oatmeal, 'kitchen_stove');
  assert.ok(ref.steps.every(step => step.status === 'ok'));
  const verbs = ref.steps.map(s => s.action.contract);
  assert.ok(verbs.indexOf('cover') >= 0 && verbs.indexOf('cover') < verbs.indexOf('heat'));
  assert.ok(verbs.lastIndexOf('uncover') > verbs.indexOf('heat'));
  assert.equal(verbs.at(-1), 'place');
  for (const ext of ['mp4', 'webp']) assert.ok(statSync(file('assets/gt/steaming.' + ext)).size > 0);
});

test('Microwave demonstration heats only after the door closes', () => {
  const ref = json('assets/gt/microwave.json');
  assert.equal(ref.score.score, 1);
  assert.equal(ref.final_state.heating_source.oatmeal, 'kitchen_microwave');
  const verbs = ref.steps.map(s => s.action.contract);
  assert.ok(verbs.indexOf('close') > verbs.indexOf('place'));
  assert.ok(verbs.indexOf('heat') > verbs.indexOf('close'));
  assert.ok(verbs.lastIndexOf('open') > verbs.indexOf('heat'));
  assert.equal(verbs.at(-1), 'place');
  for (const ext of ['mp4', 'webp']) assert.ok(statSync(file('assets/gt/microwave.' + ext)).size > 0);
});

test('The training home transfer clip accompanies the steamer reference', () => {
  const page = readFileSync(file('assets/home/paired.js'), 'utf8');
  assert.match(page, /gt\/transfer\.mp4/);
  assert.ok(statSync(file('assets/gt/transfer.mp4')).size > 0);
});

test('Training route transfers the pot, heats and delivers with full credit', () => {
  const ref = json('assets/gt/countertop.json');
  assert.equal(ref.steps.length, 21);
  assert.equal(ref.steps[1].action.args.object, 'steamer');
  assert.equal(ref.steps[3].action.args.receptacle, 'kitchen_stove/top');
  assert.ok(ref.steps.every(step => step.status === 'ok'));
  assert.equal(ref.final_state.heating_source.oatmeal, 'kitchen_stove');
  assert.equal(ref.final_state.oatmeal.on, 'dining_table_2/top');
  assert.equal(ref.score.score, 1);
  assert.ok(statSync(file('assets/gt/countertop.mp4')).size > 0);
});

test('The covered steamer starts in the same scene as the Astra episode', () => {
  const ref = json('assets/gt/matched.json');
  const agent = json('assets/paired/breakfast/run.json').current;
  assert.ok(ref.config_hash);
  assert.equal(ref.config_hash, agent.config_hash);
  assert.equal(ref.seed, agent.seed);
  assert.equal(ref.variant, agent.layout);
  assert.equal(ref.score.score, 1);
  assert.equal(ref.steps.length, 18);
  assert.equal(ref.steps[1].action.contract, 'uncover');
  assert.ok(ref.steps.every(step => step.status === 'ok'));
  assert.equal(ref.final_state.heating_source.oatmeal, 'kitchen_stove');
  for (const ext of ['mp4', 'webp']) assert.ok(statSync(file('assets/gt/matched.' + ext)).size > 0);
});

for (const [taskId, path, layouts, total] of [
  ['T07', 'catalog.html', 15, 70],
  ['N21', 'training/index.html', 20, 100],
]) {
  test(taskId + ' shows the same four scores and matching reference videos in both languages', () => {
    for (const lang of ['', 'zh/']) {
      const html = readFileSync(file(lang + path), 'utf8');
      const index = JSON.parse(html.match(/id="gt-routes" type="application\/json">([^<]+)/)[1]);
      const cards = html.split('id="task-' + taskId.toLowerCase() + '"')[1].split(/id="task-[tn]\d\d"/)[0];
      const panels = cards.split('data-layout-panel="').slice(1);
      assert.equal(panels.length, layouts);
      const clips = [];
      let count = 0;
      for (const panel of panels) {
        const layout = panel.split('"')[0];
        const entry = index[taskId + '/' + layout];
        count += entry.seeds.length;
        assert.ok(panel.includes(lang ? task.instruction_zh : task.instruction));
        assert.deepEqual([...panel.matchAll(/class="score-tier"><b>([\d.]+)<\/b>/g)].map(m => m[1]),
          ['1.0', '0.6', '0.3', '0.0']);
        assert.ok(panel.includes(lang ? '18 秒' : '18 uninterrupted seconds'));
        for (const [seed, clip] of Object.entries(entry.recordings ?? {})) {
          const ref = json('assets/gt/' + clip + '.json');
          assert.equal(ref.variant, layout);
          assert.equal(ref.seed, Number(seed));
          assert.ok(entry.seeds.includes(ref.seed));
          clips.push(clip);
        }
      }
      assert.equal(count, total);
      assert.deepEqual(clips.sort(), taskId === 'T07' ? ['matched','microwave','steaming'] : ['countertop']);
    }
  });
}
