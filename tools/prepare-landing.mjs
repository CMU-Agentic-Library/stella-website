// Run from the site root with Node, FFmpeg and cwebp. The benchmark is read-only.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const repo = process.argv[2] || '../ZenoBench';
const out = 'assets/home/traces';
mkdirSync(out, { recursive: true });
const save = (name, data) => writeFileSync(join(out, name + '.json'), JSON.stringify(data) + '\n');
const zh = read('tools/skill-labels.zh.json');
const skills = read(join(repo, 'skill_library/catalog.json')).skills.map(
  ({ verb, definition, contract_id }) => {
    const { group, title } = read(join(repo, 'skill_library', definition));
    return { verb, group, contract: contract_id, title, zh: zh.verbs[verb] };
  },
);
const relations = read(join(repo, 'skill_library/relations.json')).relations.map(
  ({ from_verb: from, to_verb: to, kind, when }) => ({
    from,
    to,
    kind,
    when,
    zh: zh.conditions[[from, kind, to].join(' ')],
  }),
);
const verbs = new Set(skills.map((s) => s.verb));
assert(relations.every((e) => verbs.has(e.from) && verbs.has(e.to)));
assert(
  [...skills, ...relations].every((item) => item.zh),
  'Supply the missing Chinese graph labels before rebuilding.',
);
const revision = execFileSync('git', ['-C', repo, 'log', '-1', '--format=%H', '--', 'skill_library'], {
  encoding: 'utf8',
}).trim();
save('skills', { revision, skills, relations });
if (process.argv.includes('--graph-only')) process.exit();
const root = mkdtempSync(join(tmpdir(), 'stella-frames-'));
function ff(...args) {
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-threads', '3', ...args.map(String)], {
    stdio: 'inherit',
  });
}
// Full published recordings have a 1600 x 900 frame with the camera in the left panel.
const encode = (dest, ...args) => {
  const temp = join(root, 'still.png');
  ff(...args, '-frames:v', 1, temp);
  execFileSync('cwebp', ['-quiet', '-q', '86', temp, '-o', dest]);
};
const crop = 'crop=944:692:48:118';
const jobs = ['breakfast', 'plate', 'lid', 'stack', 'can', 'wipe', 'snack', 'book', 'fridge'];
const traces = {};
let cell = 0;
const cols = 15;
function responsiveFilms() {
  const base = 'assets/home';
  const film = join(base, 'film');
  const newer = (src, dest) =>
    !statSync(dest, { throwIfNoEntry: false }) || statSync(src).mtimeMs > statSync(dest).mtimeMs;
  for (const name of ['small', 'thumbs']) mkdirSync(join(base, name), { recursive: true });
  for (const name of readdirSync(film).filter((name) => name.endsWith('.mp4'))) {
    const src = join(film, name);
    const dest = join(base, 'small', name);
    const poster = src.replace('.mp4', '.webp');
    const thumb = join(base, 'thumbs', name.replace('.mp4', '.webp'));
    if (newer(poster, thumb))
      execFileSync('cwebp', ['-quiet', '-resize', '288', '180', '-q', '80', poster, '-o', thumb]);
    if (newer(src, dest))
      ff(
        '-i',
        src,
        '-vf',
        'scale=720:450:flags=lanczos',
        '-c:v',
        'libx264',
        '-crf',
        '21',
        '-preset',
        'medium',
        '-threads',
        '3',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-an',
        dest,
      );
  }
  execFileSync('cwebp', [
    '-quiet',
    '-resize',
    String(64 * cols),
    '0',
    '-q',
    '77',
    join(out, 'atlas.webp'),
    '-o',
    join(out, 'small.webp'),
  ]);
}
try {
  // A paused jump must show the evidence for the chosen phase, including the
  // final object pose. Poster midpoints are only used for the individual steps.
  const cues = {
    'plate-revise': ['film/counter', 1.95],
    'breakfast-revise': ['film/open', 1.95],
    'fridge-revise': ['film/miss', 1.95],
    'plate-end': ['film/seal'],
    'lid-end': ['film/lid-on'],
    'breakfast-end': ['film/serve'],
    'can-end': ['film/discard'],
    'stack-end': ['film/stack'],
    'fridge-end': ['film/edge'],
    'book-end': ['film/leave'],
    'snack-end': ['film/deliver'],
    'wipe-end': ['film/return'],
  };
  const posters = () => {
    for (const [name, [clip, time = 2.91]] of Object.entries(cues)) {
      encode(
        join(out, name + '.webp'),
        '-ss',
        time,
        '-i',
        'assets/home/' + clip + '.mp4',
        '-vf',
        "scale='min(iw,960)':-2",
      );
    }
  };
  if (!process.argv.includes('--posters-only')) {
    for (const key of jobs) {
      const video = 'assets/demos/' + key + '.mp4';
      const rows = read('assets/demos/' + key + '.json');
      traces[key] = [];
      for (const { start, end, call } of rows) {
        const verb = call.split('(')[0];
        const time = start + (end - start) * 0.72;
        const path = join(root, String(cell).padStart(4, '0') + '.png');
        ff('-ss', time, '-i', video, '-vf', key === 'breakfast' ? 'scale=168:94,crop=128:94' : crop + ',scale=128:94', '-frames:v', 1, path);
        traces[key].push({ verb, start, cell: cell++ });
      }
      console.log(key, rows.length);
    }
    const lines = Math.ceil(cell / cols);
    encode(
      join(out, 'atlas.webp'),
      '-i',
      join(root, '%04d.png'),
      '-vf',
      'tile=' + cols + 'x' + lines + ':nb_frames=' + cell,
    );
    save('runs', { cols, lines, traces });
  }
  posters();
  responsiveFilms();
} finally {
  rmSync(root, { recursive: true, force: true });
}
