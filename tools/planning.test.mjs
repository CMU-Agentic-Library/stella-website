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

test('Each illustrated substitution link opens the corresponding test layout collection', () => {
  const home = read('assets/home/home.js');
  assert.ok(home.includes('catalog.html?substitution=${slug}#tasks'));
  const manifest = JSON.parse(read('assets/renders/current-v6/manifest.json')).layouts;
  for (const prefix of ['', 'zh/']) {
    const page = read(prefix + 'catalog.html');
    const index = JSON.parse(page.match(/id="gt-routes" type="application\/json">([^<]+)/)[1]);
    const selector = page.split('<select id="substitution"')[1].split('</select>')[0];
    const types = substitutions.map(row => row[4]);
    assert.deepEqual([...selector.matchAll(/value="([^"]+)"/g)].map(m => m[1]), types);
    const labeled = Object.entries(index).filter(([, value]) => value.substitution);
    assert.equal(labeled.length, 369);
    assert.ok(labeled.every(([, row]) => types.includes(row.substitution)));
    for (const [path, shot, , , slug, count] of substitutions) {
      const subset = labeled.filter(([, row]) => row.substitution === slug);
      assert.equal(new Set(subset.map(([key]) => key.split('/')[0])).size, count, slug);
      const view = manifest.find(r => r.views.some(v =>
        v.path === 'assets/renders/current-v6/' + path + '/' + shot + '.webp'));
      assert.equal(index[view.task + '/' + view.layout].substitution, slug);
      assert.ok(existsSync(file('assets/home/pairs/' + path + '/' + shot + '.webp')));
    }
    assert.equal(index['T07/microwave_holds_pot'].substitution, 'in-use');
    assert.equal(index['T07/microwave_works'].substitution, undefined);
    assert.equal(index['T06/display_spot_or_tv__front_free'].substitution, undefined);
    assert.equal(index['T06/display_spot_or_tv__front_taken'].substitution, 'alternate-destination');
  }
});
