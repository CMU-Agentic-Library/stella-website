import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { brief, horizon, method, results } from '../assets/home/research.js';
import { episodes } from '../assets/home/content.js';

const file = (path) => new URL('../' + path, import.meta.url);
const read = (path) => readFileSync(file(path), 'utf8');

test('The VLM decision loop follows the overview and precedes Section 01', () => {
  const home = read('assets/home/home.js');
  assert.equal(home.split('${method}').length - 1, 1);
  assert.match(home, /\$\{brief\}\s*<\/section>\s*\$\{method\}\s*<section id="pipeline"/);
  const menu = home.split('const sections = [')[1].split('];')[0];
  assert.deepEqual([...menu.matchAll(/\['([\w-]+)', t\(/g)].slice(0, 3).map(match => match[1]),
    ['project', 'method', 'pipeline']);
  const flow = read('assets/pipeline/flow.js');
  assert.match(flow, /Skill feasible\?[\s\S]+Planned skill[\s\S]+Recovery skill[\s\S]+New observation/);
});

test('Three contributions lead to the corresponding interactive sections', () => {
  const links = [...brief.matchAll(/href="#([^"]+)"><span>0\d/g)].map(m => m[1]);
  assert.deepEqual(links, ['pipeline', 'scoring', 'planning']);
  for (const id of ['worlds', 'skill-library']) assert.ok(brief.includes('href="#' + id + '"'));
  for (const [, key] of (brief + horizon).matchAll(/href="#demo-([^"]+)"/g)) {
    assert.ok(episodes[key], key);
    assert.ok(existsSync(file('assets/demos/' + key + '.mp4')));
  }
});

test('Both locales use English method figures, including legacy image and PDF links', () => {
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
    assert.ok(page.includes('pipeline/overview.webp?'));
    assert.ok(page.includes('pipeline/STELLA-overview.pdf?'));
  }
  for (const suffix of ['', '-homes', '-skills', '-plan', '-score']) {
    assert.deepEqual(readFileSync(file('assets/pipeline/en'+suffix+'.webp')),
                     readFileSync(file('assets/pipeline/zh'+suffix+'.webp')));
  }
  assert.deepEqual(readFileSync(file('assets/pipeline/STELLA-wide.pdf')),
                   readFileSync(file('assets/pipeline/STELLA-wide-zh.pdf')));
});

test('Every gallery image has a matching digest and versioned preview and zoom in both locales', () => {
  for (const [dir, page] of [['renders/current-v6', 'catalog.html'], ['training-renders','training/index.html']]) {
    const manifest = JSON.parse(read('assets/' + dir + '/manifest.json'));
    assert.equal(manifest.annotation_language, 'en');
    const versions = new Map();
    for (const layout of manifest.layouts) for (const view of layout.views) {
      const bytes = readFileSync(file(view.path));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), view.sha256, view.path);
      versions.set(view.path, view.sha256.slice(0,9));
    }
    assert.equal(versions.size, manifest.images);
    for (const locale of ['', 'zh/']) {
      const urls = new Map();
      const html = read(locale + page);
      for (const [,attribute,path,version] of html.matchAll(/(src|data-image)="[^"]*?(assets\/(?:renders\/current-v6|training-renders)\/[^"?]+\.webp)\?v=([^"]+)"/g)) {
        assert.equal(versions.get(path),version,path);
        if (!urls.has(path)) urls.set(path,new Set());
        urls.get(path).add(attribute);
      }
      assert.equal(urls.size, versions.size);
      for (const [path, attrs] of urls) assert.equal(attrs.size,2,path);
    }
  }
});

test('Reframed task cameras clear the foreground and keep annotations inside the image', () => {
  for (const [dir, count] of [['renders/current-v6', 207], ['training-renders', 87]]) {
    const {layouts} = JSON.parse(read('assets/' + dir + '/manifest.json'));
    const shots = layouts.flatMap(row => row.views).filter(view => view.camera);
    assert.ok(shots.length >= count);
    for (const {path, camera: c} of shots) {
      assert.ok(c.near_m > 0 && c.near_m <= 0.04, path);
      assert.ok(c.clearance_lower_bound_m >= 0.12, path);
      assert.ok(c.min_grid_depth_m > c.near_m + 0.1, path);
      assert.ok(c.eye_m.length === 3 && c.target_m.length === 3, path);
      assert.ok(c.eye_m.concat(c.target_m).every(Number.isFinite), path);
      assert.match(c.frame_sha256, /^[0-9a-f]{64}$/);
      for (const [x, y] of c.pixels) {
        assert.ok(x >= 45 && x < 1235 && y >= 76 && y < 672, path);
      }
    }
  }
});

test('Door-open details are separate links to the same illustrations in both languages', () => {
  for (const [page, count] of [['catalog.html', 2], ['training/index.html', 4]]) {
    const details = locale => Array.from(read(locale + page).matchAll(/href="([.\/]+assets\/interiors\/[a-f0-9]+\.webp)"/g),
      ([, path]) => new URL(path, 'https://example.org/' + locale + page).pathname.slice(1));
    const paths = details('');
    assert.equal(new Set(paths).size, count);
    assert.deepEqual(paths, details('zh/'));
    for (const path of paths) assert.equal(readFileSync(file(path)).toString('ascii', 8, 12), 'WEBP');
  }
});

test('Recorded examples, scoring rules and forthcoming results stay distinct', () => {
  const flow = read('assets/pipeline/flow.js');
  assert.match(flow, /Action-level adaptation/);
  assert.doesNotMatch(flow, /Only one scene requires|Spot blocked|5,490 episodes vary|home\/pairs\/t01/);
  assert.match(method, /96 test pairs/);
  assert.match(method, /<stella-method/);
  for (const mode of ['loop', 'method']) {
    const video = readFileSync(file('assets/pipeline/STELLA-' + mode + '.mp4'));
    assert.equal(video.toString('ascii', 4, 8), 'ftyp');
  }
  assert.match(flow, /What STELLA tests/);
  assert.match(flow, /STELLA Benchmark/);
  assert.match(flow, /Simulated Homes/);
  assert.ok(flow.includes("t('Simulated tasks','仿真任务')"));
  assert.match(flow, /Task-level adaptation/);
  assert.doesNotMatch(flow, /VLM agent/);
  assert.ok(flow.includes("t('Feasibility-aware scoring','基于可行性的评分')"));
  assert.match(flow, /Full credit for the best feasible outcome/);
  const scale = flow.split('<ul class="tiers">')[1].split('</ul>')[0];
  assert.deepEqual([...scale.matchAll(/<b>([0-9.]+)<\/b>/g)].map(([,score])=>score),
    ['1.0', '0.6', '0.3', '0']);
  assert.doesNotMatch(read('assets/pipeline/motion.js'), /Case study|Video · 24s|Still figure|data-mode=/);
  assert.match(read('assets/home/home.js'), /section id="scoring"/);
  assert.doesNotMatch(method, /\d+ skill calls/i);
  assert.match(method, /Camera views show the inputs before each action/);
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
    const name = variant.endsWith('_act') ? 'pair_act' : 'pair';
    const path = 't15/' + variant + '/' + name + '_2_find_plate_dining_cabinet';
    assert.ok(home.includes(path));
    assert.ok(existsSync(file('assets/renders/current-v6/' + path + '.webp')));
    assert.ok(home.includes('catalog.html?layout=no_lid__' + name + '#t15-' + variant));
    for (const lang of ['', 'zh/']) {
      assert.ok(read(lang + 'catalog.html').includes('id="t15-' + variant + '"'));
    }
  }
});

test('The microwave closes Section 01 and both procedures have independent reference runs', () => {
  const home = read('assets/home/home.js');
  const pipeline = home.split('<section id="pipeline"')[1].split('<section id="scoring"')[0];
  assert.match(pipeline, /Object Substitution[\s\S]+id="question"[\s\S]+Procedure Substitution[\s\S]+heatingReference/);
  assert.equal(home.match(/id="question"/g).length, 1);
  assert.ok(home.includes("mountDecision($('#question .decision'))"));
  assert.ok(read('assets/home/paired.js').includes('href="#steam-reference"'));
});

test('Both examples show the same seed on each side and link to that layout', () => {
  const home = read('assets/home/home.js');
  const { layouts } = JSON.parse(read('assets/renders/current-v6/manifest.json'));
  const pairs = [...home.matchAll(/<article class="matched-example[^"]*" data-comparison="[^"]+">([\s\S]*?)<\/article>/g)];
  assert.equal(pairs.length, 2);
  for (const [, pair] of pairs) {
    const views = [...pair.matchAll(/href="catalog.html\?layout=([^#]+)#(t\d\d)-([^"]+)"[\s\S]*?pairs\/([^"]+)"/g)];
    assert.equal(views.length, 2);
    const rows = views.map(([, layout, task, variant, path]) => {
      const row = layouts.find(r => r.task.toLowerCase() === task && r.layout === layout);
      assert.equal(row.variant, variant);
      assert.ok(row.views.some(v => v.path === 'assets/renders/current-v6/' + path));
      assert.ok(existsSync(file('assets/home/pairs/' + path)));
      return row;
    });
    assert.equal(rows[1].variant, rows[0].variant + '_act');
    assert.equal(rows[1].seed, rows[0].seed);
    assert.equal(rows[1].task, rows[0].task);
  }
});

test('Category links and the 96 matched pairs agree with both test catalogs', () => {
  const home = read('assets/home/home.js');
  assert.ok(home.includes('catalog.html?category=${encodeURIComponent(key)}#tasks'));
  for (const dir of ['', 'zh/']) {
    const page = read(dir + 'catalog.html');
    const variants = new Map([...page.matchAll(/data-category="([^"]+)" id="([^"]+)"/g)]
      .map(([, category, id]) => [id, category]));
    assert.equal(variants.size, 249);
    for (const category of new Set(variants.values())) {
      const count = [...variants.values()].filter(c => c === category).length;
      assert.ok(home.includes("['" + category + "', " + count + ","));
      assert.ok(page.includes('<option value="' + category + '">'));
    }
    const paired = [...variants].filter(([id, category]) =>
      category === 'Task-Level' && variants.get(id + '_act') === 'Action + Task');
    assert.equal(paired.length, 96);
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

test('The featured outcomes and hot breakfast comparison use the published records', () => {
  const panel = read('assets/home/paired.js');
  for (const id of ['book', 'plate', 'breakfast']) {
    const {current} = JSON.parse(read('assets/paired/' + id + '/run.json'));
    assert.ok(panel.includes(`['${id}', '${current.score.toFixed(1)}',`));
    assert.ok(existsSync(file('assets/paired/' + id + '/highlight.webp')));
  }
  const {current, recorded, evaluation} = JSON.parse(read('assets/paired/breakfast/run.json'));
  const ref = JSON.parse(read('assets/gt/matched.json'));
  assert.equal(current.config_hash, ref.config_hash);
  assert.equal(current.run, recorded.run);
  assert.ok(panel.includes('gave Astra ' + recorded.score.toFixed(1)));
  for (const value of [current.score, ref.score.score]) assert.ok(panel.includes('<b>' + value.toFixed(1) + '</b>'));
  for (const temperature of [evaluation.temperatureC, ref.final_state.temp_c.oatmeal]) {
    assert.ok(panel.includes(temperature + ' °C'));
    assert.ok(panel.includes(temperature + '°C'));
  }
});

test('Paired clips use the layouts shown in the stills, matching capture modes and a shared clock', () => {
  const home = read('assets/home/home.js');
  const { clips } = JSON.parse(read('assets/home/pairs/clips.json'));
  const { layouts } = JSON.parse(read('assets/renders/current-v6/manifest.json'));
  assert.equal(clips.length, 4);
  for (const name of ['plate', 'book']) {
    const block = home.split('data-comparison="' + name + '"')[1].split('</article>')[0];
    const views = [...block.matchAll(/layout=([^#]+)#(t\d\d)-/g)];
    assert.equal(views.length, 2);
    const pair = ['clear', 'obstructed'].map((suffix, i) => {
      const clip = clips.find(x => x.file === name + '-' + suffix + '.mp4');
      assert.equal(clip.layout, views[i][1]);
      assert.equal(clip.task.toLowerCase(), views[i][2]);
      const row = layouts.find(r => r.task === clip.task && r.layout === clip.layout);
      assert.equal(row.seed, clip.seed);
      const bytes = readFileSync(file('assets/home/pairs/' + clip.file));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), clip.sha256);
      assert.ok(clip.durationSeconds >= 8 && clip.durationSeconds <= 15);
      return clip;
    });
    for (const prop of ['seed', 'profile', 'durationSeconds', 'fps']) assert.equal(pair[0][prop], pair[1][prop]);
    const prerequisite = name === 'plate' ? 'expose' : 'pick';
    const hasExtraStep = c => c.recordedCalls.some(s => s.skill === prerequisite &&
      s.args.object === (name === 'plate' ? 'plate_dining_cabinet' : 'act_01_in_the_way') && s.status === 'ok');
    assert.deepEqual(pair.map(hasExtraStep), [false, true]);
  }
});

test('Archived lid and plate clips match the original recorded steps', () => {
  for (const page of ['index.html','method.html','zh/index.html','zh/method.html']) {
    assert.match(read(page), /pipeline\/flow\.js[\s\S]+pipeline\/motion\.js/);
  }
  assert.ok(existsSync(file('assets/pipeline/live/actions.mp4')));
  const sources=read('tools/build-pipeline.mjs');
  for (const [run,first,skills] of [['plate',39,['expose','pick','cover']],['lid',3,['pick','navigate','cover']]]) {
    const {current,steps}=JSON.parse(read('assets/paired/'+run+'/run.json'));
    assert.equal(current.score,1);
    assert.ok(sources.includes("['"+run+"',"+first+","));
    skills.forEach((skill,i)=>{
      const turn=first+i;
      assert.equal(steps[turn].skill,skill);
      assert.equal(steps[turn].status,'ok');
      assert.ok(existsSync(file('assets/pipeline/live/'+run+'-'+turn+'.webp')));
      assert.deepEqual(steps[turn].views,[0,1,2].map(k=>turn+'-'+k+'.webp'));
      for (const path of steps[turn].views) assert.ok(existsSync(file('assets/paired/'+run+'/'+path)));
    });
  }
});

test('The paper title matches the homepage and website README', () => {
  const title = 'STELLA: A Skill-Based Testbed for Evaluating Long-Horizon Adaptation in Vision-Language Agents';
  assert.ok(read('index.html').includes('<title>' + title + '</title>'));
  assert.ok(read('README.md').startsWith('# ' + title));
  assert.ok(read('assets/home/home.js').replace(/<[^>]+>/g,'').includes(title.slice(8)));
});

test('The overview shows two task and three action excerpts with their actual camera inputs', () => {
  const diagram = read('assets/pipeline/flow.js');
  assert.match(read('assets/pipeline/motion.js'), /<stella-flow data-assets=/);
  for (const entry of [read('assets/home/home.js'), method, read('method.html'), read('zh/method.html')]) {
    assert.match(entry, /STELLA-overview\.pdf/);
  }
  for (const path of ['STELLA-overview.pdf','overview.webp','live/overview.mp4','environment.svg']) {
    assert.ok(existsSync(file('assets/pipeline/' + path)));
  }
  const clips = [...diagram.matchAll(/level:'(task|action)',run:'(\w+)',goal:.*?turns:\[([\d,]+)\],steps:\[([^\]]+)\],(?:failed:(\d),)?notes:/g)];
  assert.deepEqual(clips.map(([,level,run]) => level + '/' + run),
    ['task/plate','task/can','action/plate','action/fridge','action/can']);
  const build = read('tools/build-pipeline.mjs').split('const benchmark=[')[1].split('];')[0];
  const encoded = [...build.matchAll(/\['(\w+)',(\d+),'(\w+)',([\d.]+),([\d.]+)(?:,'(failed)')?\]/g)];
  assert.equal(encoded.length, clips.length * 3);
  for (const [, , name, turns, sequence, failed] of clips) {
    const {steps} = JSON.parse(read('assets/paired/'+name+'/run.json'));
    const skills = sequence.replaceAll("'",'').split(',');
    assert.equal(skills.length,3);
    for (const [i,turn] of turns.split(',').map(Number).entries()) {
      const action = steps[turn];
      const [,source,index,skill,start,end,status='ok'] = encoded.shift();
      assert.deepEqual([source,Number(index),skill,status],[name,turn,skills[i],i===Number(failed)?'failed':'ok']);
      assert.deepEqual([action.skill,action.status],[skill,status]);
      assert.ok(Number(start)>=action.time && Number(end)<=steps[turn+1].time && Number(start)<Number(end));
      assert.ok(existsSync(file('assets/pipeline/live/'+name+'-'+turn+'.webp')));
      assert.deepEqual(action.views, [0,1,2].map(camera=>turn+'-'+camera+'.webp'));
      for (const path of action.views) assert.ok(existsSync(file('assets/paired/'+name+'/'+path)));
    }
  }
});
