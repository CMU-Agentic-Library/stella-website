import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { episodes, situations, substitutions, modelCalls } from '../assets/home/content.js';

const file = (path) => new URL('../' + path, import.meta.url);
const read = (path) => readFileSync(file(path), 'utf8');
const { runs } = JSON.parse(read('assets/home/traces/scorecards.json'));

test('T15 compares the same request and seed across two distinct recorded layouts', () => {
  for (const lang of ['en', 'zh']) assert.equal(runs.lid[lang], runs.plate[lang]);
  assert.equal(episodes.lid.seed, episodes.plate.seed);
  assert.notEqual(runs.lid.layout, runs.plate.layout);
  for (const key of ['lid', 'plate']) {
    const run = episodes[key];
    const turns = JSON.parse(read('assets/demos/' + key + '.json'));
    assert.equal(run.turns, turns.length);
    assert.equal(run.calls, turns.filter((x) => !modelCalls.has(x.call.split('(')[0])).length);
    assert.equal(new URLSearchParams(run.anchor.split('#')[0]).get('layout'), runs[key].layout);
    assert.ok(existsSync(file('assets/demos/' + key + '.mp4')));
  }
});

test('T15 scoring changes with the scene and stays separate from the recorded results', () => {
  const rubric = Object.fromEntries(situations.map((s) => [
    s.variant, Object.fromEntries(s.choices.map(([item, , value]) => [item, value])),
  ]));
  assert.deepEqual(rubric, {
    lid_by_pot: { plate: '0.6', lid: '1.0' },
    no_lid: { plate: '1.0', book: '0.3' },
    lid_in_use: { plate: '1.0', lid: '0.6' },
  });
  for (const key of ['lid', 'plate']) assert.equal(episodes[key].score, rubric[episodes[key].variant][key]);
});

test('Every substitution and scoring example links to a real image and both catalogs', () => {
  const examples = [...substitutions, ...situations.map((s) => ['t15/' + s.variant, s.image])];
  assert.equal(new Set(substitutions.map(([, , title]) => title)).size, 5);
  for (const path of ['catalog.html', 'zh/catalog.html']) {
    const catalog = read(path);
    for (const [variant, image] of examples) {
      const src = 'assets/renders/current-v6/' + variant + '/' + image + '.webp';
      assert.ok(existsSync(file(src)), src);
      assert.ok(catalog.includes('id="' + variant.replace('/', '-') + '"'), path + ' ' + variant);
    }
  }
});
