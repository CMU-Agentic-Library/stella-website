import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

function index(file) {
  const html = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const match = html.match(/<script id="gt-routes" type="application\/json">([^<]+)<\/script>/);
  assert.ok(match, 'Missing seed index in ' + file);
  return JSON.parse(match[1]);
}

for (const [file, layouts, episodes] of [['catalog.html', 574, 2490], ['training/index.html', 670, 3000]]) {
  test(file + ' covers every episode and agrees across languages', () => {
    const rows = index(file);
    assert.deepEqual(index('zh/' + file), rows);
    assert.equal(Object.keys(rows).length, layouts);
    let total = 0;
    for (const {sample, seeds, alternatives} of Object.values(rows)) {
      assert.ok(seeds.includes(sample));
      assert.equal(new Set(seeds).size, seeds.length);
      total += seeds.length;
      const seen = new Set([sample]);
      for (const group of alternatives) {
        assert.ok(group.steps.length);
        for (const seed of group.seeds) {
          assert.ok(!seen.has(seed) && seeds.includes(seed));
          seen.add(seed);
        }
      }
    }
    assert.equal(total, episodes);
  });
}

test('T23 and T24 keep distinct routes even when step counts match', () => {
  const rows = index('catalog.html');
  const variants = Object.entries(rows).filter(([, row]) => row.alternatives.length);
  assert.equal(variants.filter(([name]) => !name.startsWith('T07/')).length, 16);
  const steam = variants.filter(([name]) => name.startsWith('T07/'));
  assert.equal(steam.length, 7);
  for (const [, row] of steam) {
    assert.ok(row.alternatives.some(({steps}) => JSON.stringify(steps).includes('steamer')));
  }
  // Both empty-basket routes now use the orange for every seed.
  for (const suffix of ['', '_act']) {
    const layout = 'fruit_out_of_view__basket_empty' + suffix;
    assert.deepEqual(rows['T24/' + layout].alternatives, []);
    const panel = readFileSync(new URL('../catalog.html', import.meta.url), 'utf8')
        .split('data-layout-panel="' + layout + '"')[1].split('</ol>')[0];
    assert.match(panel, /pick\(object=&quot;snack_orange&quot;\)/);
    assert.doesNotMatch(panel, /pick\(object=&quot;snack_banana&quot;\)/);
  }
  const byKind = rows['T23/by_kind__bin_full'];
  assert.equal(byKind.sample, 10);
  assert.equal(byKind.alternatives.find(g => g.seeds.includes(19)).steps.length, 17);
  const snacks = rows['T24/fruit_out_of_view__snacks_only'];
  assert.equal(snacks.alternatives.length, 1);
  assert.equal(snacks.alternatives[0].steps.length, 7);
});
