import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { brief, horizon, method, results } from '../assets/home/research.js';
import { episodes } from '../assets/home/content.js';

const file = (path) => new URL('../' + path, import.meta.url);
const read = (path) => readFileSync(file(path), 'utf8');

test('Three contributions lead to the corresponding interactive sections', () => {
  const links = [...brief.matchAll(/href="#([^"]+)"><span>0\d/g)].map(m => m[1]);
  assert.deepEqual(links, ['pipeline', 'scoring', 'planning']);
  for (const id of ['worlds', 'skill-library']) assert.ok(brief.includes('href="#' + id + '"'));
  for (const [, key] of (brief + horizon).matchAll(/href="#demo-([^"]+)"/g)) {
    assert.ok(episodes[key], key);
    assert.ok(existsSync(file('assets/demos/' + key + '.mp4')));
  }
});

test('Method links resolve to matching bilingual method panels and figures', () => {
  const links = [...method.matchAll(/method\.html\?panel=(\w+)/g)].map(m => m[1]);
  assert.deepEqual(links, ['homes', 'skills', 'plan', 'score']);
  for (const lang of ['en', 'zh']) {
    const dir = lang === 'zh' ? 'zh/' : '';
    const page = read(dir + 'method.html');
    assert.ok(read(dir + 'index.html').includes('research.css'));
    for (const key of links) {
      assert.ok(page.includes('data-panel="' + key + '"'));
      assert.ok(existsSync(file('assets/pipeline/' + lang + '-' + key + '.webp')));
    }
    assert.ok(existsSync(file('assets/pipeline/' + lang + '.webp')));
    assert.ok(existsSync(file('assets/pipeline/STELLA-wide' + (dir ? '-zh' : '') + '.pdf')));
  }
});

test('Reference plans, recorded examples and forthcoming results stay distinct', () => {
  assert.match(method, /reference plan/);
  assert.match(method, /actions chosen by the agent in separate runs/);
  assert.doesNotMatch(brief + horizon + method, /\bT\d{2}\b|\bseeds?\b/i);
  assert.equal(Object.keys(episodes).length, 9);
  assert.match(results, /Coming soon/);
  assert.ok(results.includes('href="#scores"'));
});

test('T15 compares two variants with the lid missing and a different grasp prerequisite', () => {
  const home = read('assets/home/home.js');
  const skills = JSON.parse(read('assets/home/traces/skills.json')).skills;
  assert.ok(brief.includes(skills.length + ' executable robot skills'));
  assert.ok(brief.includes('96 pairs of variants'));
  for (const variant of ['no_lid', 'no_lid_act']) {
    const path = 't15/' + variant + '/2_find_plate_counter_a';
    assert.ok(home.includes(path));
    assert.ok(existsSync(file('assets/renders/current-v6/' + path + '.webp')));
    assert.ok(home.includes('catalog.html?layout=' + variant + '#t15-' + variant));
    for (const lang of ['', 'zh/']) {
      assert.ok(read(lang + 'catalog.html').includes('id="t15-' + variant + '"'));
    }
  }
});

test('Each catalog page has just its own browser, in both languages', () => {
  for (const dir of ['', 'zh/']) {
    const skills = read(dir + 'skills.html');
    const figure = read(dir + 'method.html');
    const tasks = read(dir + 'catalog.html');
    const train = read(dir + 'training/index.html');
    for (const [page, section] of [[skills, 'contracts'], [figure, 'pipeline'], [tasks, 'tasks'], [train, 'tasks']]) {
      assert.deepEqual([...page.matchAll(/<section [^>]*id="(tasks|contracts|pipeline)"/g)].map(m => m[1]), [section]);
      assert.doesNotMatch(page, /class="(brief|paper-intro)"|id="(metrics|adaptation)"/);
      const nav = page.match(/<nav [^>]+>(.*?)<\/nav>/)[1];
      assert.ok(page.includes('assets/layout.css'));
      if (section === 'tasks') assert.doesNotMatch(page, /class="catalog-guide"/);
      assert.doesNotMatch(page, /VARIANT ATLAS|class="t01-source"|<footer class="end"/);
      assert.equal(nav.match(/aria-current="page"/g).length, 1);
      assert.ok(nav.includes('skills.html') && nav.includes('method.html'));
    }
    assert.equal(skills.match(/class="contract-card"/g).length, 43);
    assert.ok(figure.includes('href="./#scoring"'));
    assert.ok(figure.includes('href="skills.html#contract_025"'));
    assert.ok(skills.includes('id="contract_025"'));
    for (const key of ['overhang_ready', 'which_book', 'which_book_act']) {
      assert.ok(read('assets/home/home.js').includes("catalog('t01-" + key + "')"));
      assert.ok(tasks.includes('id="t01-' + key + '"'));
    }
  }
});

test('Skill pages, downloads, graph and method figures describe the same library', () => {
  const graph = JSON.parse(read('assets/home/traces/skills.json'));
  const { contracts } = JSON.parse(read('assets/contracts/skill_contracts.json'));
  assert.deepEqual(JSON.parse(read('assets/contracts/enabled_skill_contracts.json')).contracts, contracts);
  assert.equal(contracts.length, 43);
  assert.deepEqual(graph.skills.map(s => [s.contract, s.verb]).sort(),
    contracts.map(c => [c.contract_id, c.verb]).sort());
  const edges = contracts.flatMap(c => c.relations.map(r => [c.verb, r.kind, r.to]));
  assert.deepEqual(graph.relations.map(r => [r.from, r.kind, r.to]).sort(), edges.sort());
  const paths = contracts.flatMap(c => c.policy_plan.paths);
  const policies = new Set(paths.flatMap(p => p.steps.map(s => s.policy)));
  assert.equal(paths.length, 75);
  assert.equal(policies.size, 57);
  for (const dir of ['', 'zh/']) {
    const page = read(dir + 'skills.html');
    const ids = [...page.matchAll(/class="contract-card" id="(contract_\d+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.sort(), contracts.map(c => c.contract_id).sort());
    const label = dir ? '57 个底层策略 · 75 条策略路径 · 43 项机器人技能'
                      : '57 low-level policies · 75 policy paths · 43 robotic skills';
    assert.ok(read(dir + 'method.html').includes(label));
    assert.doesNotMatch(read(dir + 'catalog.html'), /the best the seed offers|旧版汇总|on one seed|in some seeds/i);
  }
});

test('The library opens a two-level interactive graph without the replay and download footer', () => {
  assert.match(read('assets/home/stage.js'), /library\.after\(graph\)/);
  const graph = read('assets/home/skill-map.js');
  assert.match(graph, /class="depth first"/);
  assert.match(graph, /class="depth second"/);
  assert.match(graph, /<svg class="wires"/);
  assert.match(graph, /class="reset-path"/);
  assert.doesNotMatch(graph, /graph-source|recordedExamples|graph-tip|class="examples"/);
});

test('Every microwave position has a frame', () => {
  const slider = read('assets/home/decision.js');
  const maximum = Number(slider.match(/type="range" min="0" max="(\d+)"/)[1]);
  assert.equal(maximum, 24);
  const frames = Array.from({length: maximum + 1}, (_, i) =>
    readFileSync(file('assets/home/hinge/' + i + '.webp')).toString('base64'));
  assert.equal(new Set(frames).size, frames.length);
});
