import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { brief, horizon, method, results } from '../assets/home/research.js';
import { episodes } from '../assets/home/content.js';

const file = (path) => new URL('../' + path, import.meta.url);
const read = (path) => readFileSync(file(path), 'utf8');

test('Five contributions lead to the corresponding interactive sections', () => {
  const links = [...brief.matchAll(/href="#([^"]+)"><span>0\d/g)].map(m => m[1]);
  assert.deepEqual(links, ['pipeline', 'scoring', 'planning', 'worlds', 'skill-graph']);
  for (const [, key] of (brief + horizon).matchAll(/href="#demo-([^"]+)"/g)) {
    assert.ok(episodes[key], key);
    assert.ok(existsSync(file('assets/demos/' + key + '.mp4')));
  }
});

test('Method links resolve to matching bilingual catalog panels and figures', () => {
  const links = [...method.matchAll(/catalog.html\?panel=(\w+)#pipeline/g)].map(m => m[1]);
  assert.deepEqual(links, ['homes', 'skills', 'plan', 'score']);
  for (const lang of ['en', 'zh']) {
    const dir = lang === 'zh' ? 'zh/' : '';
    const catalog = read(dir + 'catalog.html');
    assert.ok(read(dir + 'index.html').includes('research.css'));
    for (const key of links) {
      assert.ok(catalog.includes('data-panel="' + key + '"'));
      assert.ok(existsSync(file('assets/pipeline/' + lang + '-' + key + '.webp')));
    }
    assert.ok(existsSync(file('assets/pipeline/' + lang + '.webp')));
    assert.ok(existsSync(file('assets/pipeline/STELLA-wide' + (dir ? '-zh' : '') + '.pdf')));
  }
});

test('Reference plans, recorded examples and forthcoming results stay distinct', () => {
  assert.match(method, /reference plans for T15, seed 10/);
  assert.ok(method.includes('agent runs on seed ' + episodes.lid.seed));
  assert.equal(Object.keys(episodes).length, 9);
  assert.match(results, /Coming soon/);
  assert.ok(results.includes('href="#scores"'));
});
