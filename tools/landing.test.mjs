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

test('dinner preview sheets cover every chapter and every logged action', () => {
  function size(file) {
    const bytes = readFileSync(new URL('assets/home/chapters/' + file, root));
    assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ');
    return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  }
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
  for (const file of ['rooms.mp4','rooms.webp']) {
    assert.ok(statSync(new URL('assets/home/chapters/' + file, root)).size > 0);
  }
  for (const step of chapters.flatMap(row => row.steps)) {
    assert.ok(tree.includes(step.skill + ': t('), 'Missing action label for ' + step.skill);
  }
});
