// Freeze only the layouts linked to the nine recorded runs. Read the committed
// benchmark tree so an in-progress experiment cannot silently change the exhibit.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { episodes } from '../assets/home/content.js';
import { stories } from '../assets/home/stories.js';
import { options } from '../assets/home/route.js';
import { missions, routeFor } from '../assets/home/missions.js';

const [repo = '../ZenoBench', ref = 'origin/main'] = process.argv.slice(2);
const git = (...args) =>
  execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const revision = git('rev-parse', '--verify', ref + '^{commit}').trim();
const fromGit = (path) => JSON.parse(git('show', revision + ':' + path));
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const { tasks } = fromGit('benchmark/test/tasks.json');
const { traces } = json('assets/home/traces/runs.json');
const graph = json('assets/home/traces/skills.json');
const catalog = fromGit('skill_library/catalog.json').skills;
const verbs = new Set(catalog.map((x) => x.verb));
assert.deepEqual(
  graph.skills.map((x) => x.verb),
  Array.from(verbs),
);
assert.deepEqual(
  graph.relations.map(({ from, kind, to, when }) => [from, kind, to, when]),
  fromGit('skill_library/relations.json').relations.map(({ from_verb, kind, to_verb, when }) => [
    from_verb,
    kind,
    to_verb,
    when,
  ]),
);
for (const { verb, definition, contract_id } of catalog) {
  const live = fromGit('skill_library/' + definition);
  const local = graph.skills.find((x) => x.verb === verb);
  assert.deepEqual([local.group, local.title, local.contract], [live.group, live.title, contract_id]);
}

const runs = {};
const mainRoute = missions.flatMap((m) => m.parts);
assert.equal(new Set(mainRoute.map((key) => episodes[key].task)).size, mainRoute.length);
assert.deepEqual(Object.keys(episodes).sort(), [...mainRoute, 'lid'].sort());
assert.equal(episodes.plate.task, episodes.lid.task);
assert.equal(episodes.plate.seed, episodes.lid.seed);
assert.notEqual(episodes.plate.variant, episodes.lid.variant);
const table = readFileSync('README.md', 'utf8').split('\n');
for (const [key, run] of Object.entries(episodes)) {
  const task = tasks.find((t) => t.task_id.startsWith(run.task + '_'));
  const layout = task.v6_variants[run.variant].seeds[run.seed];
  assert.equal(new URLSearchParams(run.anchor.split('#')[0]).get('layout'), layout);
  const { scoring } = task.variants[layout];
  const tiers = scoring.tiers.map(({ score, goal }) => ({ score, goal }));
  assert(
    tiers.every(
      ({ goal, score }, i) =>
        goal && !goal.by_layout && !goal.drop && score > 0 && (!i || score < tiers[i - 1].score),
    ),
    key,
  );
  assert(tiers.some((t) => t.score === Number(run.score)) || run.score === '0.0', key);
  const recorded = table.find((row) => row.includes('#demo-' + key + ')'));
  assert.deepEqual(
    recorded
      .split('|')
      .slice(2, -1)
      .map((x) => x.trim()),
    [run.seed, run.score, run.calls, run.turns].map(String),
  );
  const calls = json('assets/demos/' + key + '.json');
  assert.equal(calls.length, run.turns);
  const sequence = traces[key];
  assert.equal(sequence.length, run.turns);
  assert.equal(sequence.filter((e) => verbs.has(e.verb)).length, run.calls);
  for (const [index, item] of sequence.entries()) {
    assert.equal(item.verb, calls[index].call.split('(')[0], key + ' ' + index);
    assert.equal(item.start, calls[index].start);
  }
  const { steps, change } = stories[key];
  assert.equal(steps.length, options[key].length);
  const route = routeFor(key);
  assert.equal(route.parts[route.index], key);
  for (const [i, step] of steps.entries()) {
    const fork = options[key][i];
    if (fork.id) assert.equal(episodes[fork.id].task, run.task);
    if (fork.to)
      assert(
        graph.relations.some((e) => e.from === sequence[step.turn].verb && e.to === fork.to),
        key + ' unsupported link ' + fork.to,
      );
    assert(sequence[step.turn] && (i === 0 || step.turn > steps[i - 1].turn), key + ' chapter ' + i);
  }
  if (change)
    assert(
      sequence[change.turn] &&
        steps[change.after + 1] &&
        change.turn >= steps[change.after].turn &&
        change.turn <= steps[change.after + 1].turn,
      key,
    );
  runs[key] = { id: task.task_id, layout, en: task.instruction, zh: task.instruction_zh, tiers };
}
writeFileSync('assets/home/traces/scorecards.json', JSON.stringify({ revision, runs }) + '\n');
console.log(Object.keys(runs).length, 'runs verified against', revision);
