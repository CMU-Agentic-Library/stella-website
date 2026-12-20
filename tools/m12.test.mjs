import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';

const asset = path=>new URL('../assets/'+path,import.meta.url);
const read = path=>JSON.parse(readFileSync(asset(path),'utf8'));
const runs = read('home/m12/cycles/runs.json');
const chapters = read('home/chapters/index.json').map(c=>c.task.slice(0,3)).sort();
const {layouts} = read('renders/current-v6/manifest.json');
const check = path=>assert.ok(statSync(asset('home/m12/cycles/'+path)).size>0,path);

test('The scene preview covers the three archived M12 routes',()=>{
  assert.deepEqual(Object.keys(runs),['deep','tall','full']);
  check('motion.mp4');
});

for(const [route,rows] of Object.entries(runs)){
  test(route+' preserves M12 order and links each scene to a published layout',()=>{
    const original = read('home/m12/tree-media/'+route+'.json');
    assert.deepEqual(rows.map(r=>r.task).sort(),chapters);
    assert.equal(rows.length,original.tasks.length);
    const keys = new Set();
    for(const [i,row] of rows.entries()){
      const task = original.tasks[i];
      assert.equal(row.task,'T'+String(task.id).padStart(2,'0'));
      assert.equal(row.reason,task.why);
      assert.ok(layouts.some(l=>l.task===row.task && l.layout===row.layout && l.seed===row.seed));
      assert.equal(row.views[0][1],'overview');
      assert.equal(30%row.views.length,0);
      for(const [key] of row.views){
        check(route+'/'+key+'.webp');
        keys.add(key);
      }
    }
    assert.equal(keys.size,rows.length+original.eyes);
    for(const suffix of ['.mp4','-frames.webp','-eyes.webp'])check(route+suffix);
  });
}
