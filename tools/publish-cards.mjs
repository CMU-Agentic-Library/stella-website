// Run from the website root after tools/render-card.cpp has rendered the
// complete batch into a staging folder. Preserve the source capture metadata.
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const output = process.argv[2];
assert(output, 'Supply a staging directory');
const copies = new Map(), updates = new Map();
for (const [dir, index] of [['renders/current-v6','catalog.html'],['training-renders','training/index.html']]) {
  const file = 'assets/' + dir + '/manifest.json';
  const manifest = JSON.parse(readFileSync(file,'utf8'));
  const urls = new Map();
  for (const row of manifest.layouts) {
    if (row.task === 'T07' || row.task === 'N21') continue;
    for (const view of row.views) {
      const src = join(output,view.path);
      const bytes = readFileSync(src);
      assert.equal(bytes.toString('ascii',8,16), 'WEBPVP8 ');
      assert.equal(bytes.readUInt16LE(26) & 0x3fff,1280);
      assert.equal(bytes.readUInt16LE(28) & 0x3fff,798);
      view.source_sha256 ??= view.sha256;
      view.sha256 = createHash('sha256').update(bytes).digest('hex');
      urls.set(view.path,view.sha256.slice(0,9));
      copies.set(view.path,src);
    }
  }
  manifest.annotation_language = 'en';
  updates.set(file,JSON.stringify(manifest,null,1)+'\n');
  for (const page of [index,'zh/'+index]) {
    const used = new Set();
    const html = readFileSync(page,'utf8').replace(/(assets\/(?:renders\/current-v6|training-renders)\/[^"?]+\.webp)\?v=[\w-]+/g,
      (url,path) => {
        if (!urls.has(path)) return url;
        used.add(path);
        return path+'?v='+urls.get(path);
      });
    assert.equal(used.size,urls.size,page);
    updates.set(page,html);
  }
  console.log(dir,urls.size);
}
for (const [path,src] of copies) copyFileSync(src,path);
for (const [path,body] of updates) writeFileSync(path,body);
