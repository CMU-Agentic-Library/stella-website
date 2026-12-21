// From the site root, run "node tools/english-cards.mjs <render batch> ...".
// Each batch contains the original *-jobs.json, raw/ PNGs and checks.json.
// The source checksum selects the exact Cycles export for each annotated view.
// For a view with camera metadata, STELLA_CAMERA_DIR contains the new
// uncropped frames, mirroring the gallery paths with .png extensions.
import {readFileSync, existsSync, statSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const read = p => readFileSync(p, 'utf8');
const json = p => JSON.parse(read(p));
const hash = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const roles = new Map(Object.entries({
  '要拿':'Pick up', '放到':'Place on', '也可以用':'Alternative', '相关':'Related',
  '别动':'Leave in place', '参照':'Reference', '放进':'Place in',
  '叠在它上面':'Stack on', '要用':'Use',
}));
function pretty(s) {
  return s.replace(/\/top$/, '')
    .replace(/^act_\d+_in_the_way$/, 'obstruction')
    .replace(/\bbook_(blue|green|red)\b/g, '$1 book')
    .replace(/\bkid_cup\b/g, "child’s cup")
    .replace(/\b(mug|bowl|cup|spoon|plate)_(counter|side_table|target_table|dining_cabinet|kitchen_cabinet|shelf)(_[ab])?(?=$| )/g,
      (_, item, place, id) => item + (id ? ' ' + id[1].toUpperCase() : '') + ' (' + place + ')')
    .replace(/\bwooden_block_([ab])\b/g, (_, id) => 'wooden block ' + id.toUpperCase())
    .replaceAll('_',' ').replaceAll('/', ' / ').replace(/\btv\b/g,'TV');
}
function label(s) {
  if (s === '机器人起点') return 'Robot start';
  if (s.endsWith(' 放这里')) return 'Place here · ' + pretty(s.split(' ')[0]);
  if (s.startsWith('放到 ')) return 'Anywhere on ' + pretty(s.split(' ')[1]);
  if (s.startsWith('放进 ')) return 'Inside ' + pretty(s.split(' ')[1]);
  if (!s.includes('：')) return pretty(s);
  const [role, name] = s.split('：');
  assert(roles.has(role), role);
  return roles.get(role) + ' · ' + pretty(name.replace('（在里面）',' (inside)'));
}
function title(kind, detail) {
  const s = detail.split(' · ').at(-1);
  const name = s.split(/[ （：，；]/)[1];
  if (kind === 'overview') return 'Initial layout';
  if (s.startsWith('放进 ')) return 'Place inside ' + pretty(name);
  if (s.startsWith('叠在它上面')) return 'Stack on ' + pretty(name);
  if (kind === 'find') {
    const location = s.match(/在关着的 (.+?) 里/);
    const shelf = s.match(/开局位置，(.+?)）/);
    if (location) return 'Inside the closed ' + pretty(location[1]);
    if (shelf) return 'On ' + pretty(shelf[1]);
    return 'Starting position';
  }
  if (s.startsWith('要打开再关好')) return 'Open and close again';
  if (s.startsWith('要用的电器')) return 'Appliance';
  if (s.startsWith('别擦的')) return 'Do not wipe ' + pretty(name);
  if (s.startsWith('要用的 ')) return 'Use ' + pretty(name);
  if (s.startsWith('放置处 ')) {
    let t = 'Destination · ' + pretty(name);
    if (s.includes('绿色')) t += ' · Green dots show valid placements';
    if (s.includes('参考路线')) t += ' · Stars show reference placements';
    if (s.includes('别动')) t += ' · Leave other items in place';
    return t;
  }
  assert(s.includes(' 的'), s);
  return 'Scene details · ' + pretty(s.split(' ')[0].replace('地上','Floor'));
}
function text(s) {
  return s.replace(/&#x27;|&#39;|&apos;/g,"'").replaceAll('&quot;', '"').replaceAll('&amp;', '&')
    .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&nbsp;', ' ').trim();
}

const batches = process.argv.slice(2).map(dir => resolve(dir));
assert(batches.length, 'Supply Cycles batch directories');
const sources = new Map();
for (const dir of batches) {
  const checks = json(join(dir, 'checks.json'));
  for (const split of ['train','test']) {
    const path = join(dir, split + '-jobs.json');
    if (!existsSync(path)) continue;
    for (const job of json(path)) for (const view of job.views) {
      const file = view.at(-1);
      if (!checks[file]) continue;
      const {sha256, stamp} = checks[file];
      sources.set(file + sha256, {dir, stamp, job, view});
    }
  }
}
for (const [prefix,page] of [['renders/current-v6','catalog.html'],['training-renders','training/index.html']]) {
  const manifest = json('assets/' + prefix + '/manifest.json');
  const notes = new Map();
  for (const block of read(page).split('<article class="t01-variant"').slice(1)) {
    const category = block.match(/data-category="([^"]+)"/)[1];
    for (const panel of block.split('</article>')[0].split('data-layout-panel="').slice(1)) {
      const note = panel.match(/Design note[^<]*<\/strong>([^<]*)/);
      const heading = block.match(/<h3>([^<]+)<\/h3>/)[1];
      for (const [,path] of panel.matchAll(/data-image="[^"]*?(assets\/[^"?]+\.webp)/g)) {
        notes.set(path, {category, note:text(note?.[1]?.length <= 115 ? note[1] : heading)});
      }
    }
  }
  for (const row of manifest.layouts) for (const image of row.views) {
    const {path,sha256,kind} = image;
    assert.equal(hash(path), sha256, path);
    if (row.task === 'T07' || row.task === 'N21') continue; // Text-free camera exports.
    const {dir, stamp, job, view} = sources.get(path + (image.source_sha256 || sha256)) ?? {};
    assert.equal(job?.layout, row.layout, path);
    assert.equal(job.seed, row.seed, path);
    const [tag,,,labels,spots,,detail] = view;
    const {camera} = image;
    const raw = camera ? process.env.STELLA_CAMERA_DIR : join(dir, 'raw');
    assert(raw, 'Set STELLA_CAMERA_DIR to the re-framed Cycles export');
    const src = join(raw, path.replace(/\.webp$/,'.png'));
    if (camera) {
      assert.equal(hash(src), camera.frame_sha256, path);
      assert.equal(camera.pixels.length, labels.length, path);
      assert.equal(spots.length, 0, 'Reproject valid placement points before changing this view');
    } else {
      assert(Math.abs(stamp - statSync(src).mtimeMs * 1e6) < 10000, src);
    }
    const {category, note} = notes.get(path);
    const marks = labels.map(([pt,s],i) => [camera?.pixels[i] ?? pt, label(s)]);
    let titleText = title(tag.split('_')[0],detail);
    if (camera && !camera.closed && tag === 'find_plate_inside_kitchen_cabinet' && row.task === 'T15') {
      // The plate in these layouts rests on the cabinet top despite its asset ID.
      titleText = 'Plate on the sideboard';
      for (const mark of marks) mark[1] = mark[1].replace('plate inside kitchen cabinet', 'plate');
    }
    if (camera?.closed && kind === 'find') {
      titleText = tag.includes('kitchen_drawer') ? 'Inside the closed kitchen drawer'
        : 'Inside the closed kitchen cabinet';
      for (const mark of marks) {
        mark[1] = mark[1].replace(/ inside kitchen (drawer|cabinet)/, '').replace(/ \(inside\)$/, '');
      }
    }
    if (camera?.closed && kind === 'goal') {
      titleText = tag.includes('fridge') ? 'Destination · Inside the refrigerator' : 'Destination · Inside the kitchen cabinet';
      titleText += '  ·  Door closed';
      if (marks.length === 2 && marks[0][1] === '1 leftover rice' && marks[1][1] === '2 leftover soup') {
        marks.splice(1);
        marks[0][1] = 'Rice and soup';
      }
      // Hidden contents project onto the same small patch of door.
      const boxes = marks.filter(([,s]) => /^Related · stored box \d+$/.test(s)).length;
      const bottles = marks.filter(([,s]) => /^Related · stored juice \d+$/.test(s)).length;
      if (boxes && bottles && boxes + bottles === marks.length - 1 && marks[0][1].startsWith('Place here')) {
        marks.splice(1);
        titleText = `Closed refrigerator  ·  ${boxes} boxes and ${bottles} juice bottles inside`;
      }
    }
    const meta = [row.task, category === 'Task-Level' ? 'Task-Level Adaptation' : category, 'Seed ' + row.seed].join('   ·   ');
    assert(!/\p{Script=Han}|undefined|&#/u.test(JSON.stringify([titleText, meta, note, marks])), path);
    console.log(JSON.stringify({path,src,marks,spots,title:titleText,meta,note,kind}));
  }
}
