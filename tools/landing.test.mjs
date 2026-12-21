import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const chapters = JSON.parse(read('assets/home/chapters/index.json'));

test('the opening timeline contains 12 distinct, timed reference runs', () => {
  assert.equal(chapters.length, 12);
  assert.equal(new Set(chapters.map(row => row.task)).size, 12);
  assert.equal(chapters.reduce((sum, row) => sum + row.duration, 0), 1800);
  const player = read('assets/home/chapters.js');
  for (const {task, title, zh, steps, duration} of chapters) {
    const id = task.slice(0, 3);
    assert.ok(title && zh && player.includes(id + ': t('), id);
    for (const ext of ['webp', 'mp4']) {
      assert.ok(statSync(new URL('assets/home/chapters/' + id + '.' + ext, root)).size > 0);
    }
    assert.equal(steps[0].start, 0);
    let last = -1;
    for (const step of steps) {
      assert.ok(step.skill && step.start > last && step.start < duration, id);
      last = step.start;
    }
  }
});

test('the replay precedes the paper and the only Astra gallery precedes the homes', () => {
  const page = read('assets/home/home.js');
  const sections = [...page.matchAll(/id="(showcase-slot|project|gallery|worlds)"/g)].map(m => m[1]);
  assert.deepEqual(sections, ['showcase-slot', 'project', 'gallery', 'worlds']);
  assert.doesNotMatch(page, /id="(archive|reruns|cycles-dinner|mission-guide|m12-views)"/);
  for (const lang of ['', 'zh/']) {
    const heading = read(lang + 'index.html').match(/class="first-request">([^<]+)/)[1];
    assert.ok(read('assets/home/chapters.js').includes(heading));
  }
});

function size(file) {
  const bytes = readFileSync(new URL('assets/home/chapters/' + file, root));
  assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ');
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

test('dinner preview sheets cover every chapter and every logged action', () => {
  const actions = chapters.reduce((count, row) => count + row.steps.length, 0);
  assert.deepEqual(size('stills.webp'), [320 * 4, 180 * chapters.length]);
  assert.deepEqual(size('actions.webp'), [160 * 10, 90 * Math.ceil(actions / 10)]);
});

test('dinner sidebar and background use the published recordings', () => {
  const tree = read('assets/home/dinner-tree.js');
  const player = read('assets/home/chapters.js');
  assert.match(player, /class="room-wall" muted loop playsinline/);
  assert.match(player, /tree\(index,step\)/);
  assert.match(tree, /row\.start \+ s\.start/);
  assert.match(player, /prefers-reduced-motion/);
  assert.match(player, /portrait.matches/);
  for (const step of chapters.flatMap(row => row.steps)) {
    assert.ok(tree.includes(step.skill + ': t('), 'Missing action label for ' + step.skill);
  }
});

test('both wall layouts have full detail and smaller low-bandwidth alternatives', () => {
  for (const [name, full, lite] of [
    ['rooms', [2560, 1440], [1792, 1008]],
    ['rooms-mobile', [960, 2160], [640, 1440]],
  ]) {
    assert.deepEqual(size(name + '.webp'), full);
    assert.deepEqual(size(name + '-lite.webp'), lite);
    const bytes = suffix => statSync(new URL('assets/home/chapters/' + name + suffix + '.mp4', root)).size;
    assert.ok(bytes('-lite') > 0 && bytes('-lite') < bytes(''));
  }
});

test('The opening wall uses 64 distinct excerpts and includes all dinner chapters', () => {
  const list = read('tools/dinner-wall.py').split('CLIPS = [')[1].split(']')[0];
  const clips = [...list.matchAll(/\('([^']+)', (\d+)\)/g)];
  assert.equal(clips.length, 64);
  assert.equal(new Set(clips.map(m => m[0])).size, clips.length);
  for (const row of chapters) assert.ok(clips.some(m => m[1] === row.task.slice(0, 3)));
});

test('Paper and code are disabled notices under the bilingual paper title', () => {
  const row = read('assets/home/home.js').split('class="paper-title"')[1].split('class="actions"')[0];
  assert.equal(row.match(/<button type="button" disabled>/g).length, 2);
  assert.ok(row.includes("'Paper', '论文'") && row.includes("'Code', '代码'"));
  assert.equal(row.match(/Coming soon/g).length, 2);
  assert.doesNotMatch(row, /href=|onclick=/);
});

test('The replay appears one second after the wall without requiring a scroll', () => {
  const player = read('assets/home/chapters.js');
  const style = read('assets/home/chapters.css');
  assert.match(player, /setTimeout\(showReplay,\s*1000\)/);
  assert.match(player, /clearTimeout\(introTimer\)/);
  assert.doesNotMatch(player, /enter-dinner|window\.scrollTo|addEventListener\(['"]scroll['"]/);
  assert.doesNotMatch(style, /--reveal-distance|enter-dinner/);
  assert.match(player, /class="dinner" id="dinner-replay" inert/);
  assert.match(player, /replay\.inert=false/);
  assert.match(player, /if \(!watching \|\| !enabled/);
  assert.match(player, /hash\.startsWith\('#tree-m12'\).*showReplay\(\)/);
  assert.match(style, /@media\(prefers-reduced-motion:no-preference\)\s*\{\s*\.dinner-stage \.dinner/);
  assert.doesNotMatch(player, /addEventListener\(['"](?:wheel|touchmove)['"]/);
});
