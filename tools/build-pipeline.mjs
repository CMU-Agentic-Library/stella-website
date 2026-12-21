// From the website root: node tools/build-pipeline.mjs
// Keep the camera stills from the agent's input at the start of each selected action.
// The third-person view is a retimed excerpt of the Cycles replay, not an agent input.
import {readFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const out='assets/pipeline/live/';
mkdirSync(out,{recursive:true});
const src='assets/paired/';
const pot=[
  ['plate',39,'expose',253.6,264.98], ['plate',40,'pick',265,268.93], ['plate',41,'cover',268.94,273.6],
  ['lid',3,'pick',13.07,19.86], ['lid',4,'navigate',19.87,22.46], ['lid',5,'cover',27.6,34.94]
];
// Three 4s excerpts per example. The plate overview skips intervening turns;
// the separate regrasp shows what changed after the unsuccessful cover attempts.
const benchmark=[
  ['plate',19,'pick',164.6,167.93], ['plate',33,'navigate',211,225.9], ['plate',41,'cover',268.94,273.6],
  ['can',3,'navigate',160.2,170.5], ['can',4,'pick',189.8,198.9], ['can',5,'navigate',198.94,207.65],
  ['plate',38,'place',237,247.7], ['plate',39,'expose',253.6,264.98], ['plate',40,'pick',265,268.93],
  ['fridge',30,'bend',110.94,113.06], ['fridge',31,'pull',113.07,120.72], ['fridge',32,'pick',120.74,127.65],
  ['can',6,'drop',207.67,209.79,'failed'], ['can',7,'place',209.8,217.86], ['can',8,'look',217.87,221.26]
];
function encode(selected,filename){
const args=['-v','error','-y'], filters=[];
for(const [i,[name,turn,skill,start,end,status='ok']] of selected.entries()){
  const {steps}=JSON.parse(readFileSync(src+name+'/run.json'));
  const step=steps[turn];
  assert.equal(step.skill,skill);
  assert.equal(step.status,status);
  assert(start>=step.time && end<=steps[turn+1].time);
  for(let j=0;j<3;j++)assert.equal(step.views[j],turn+'-'+j+'.webp');
  args.push('-threads','2','-ss',String(start),'-t',String(end-start),'-i',src+name+'/follow.mp4');
  filters.push('['+i+':v]settb=AVTB,setpts=(PTS-STARTPTS)*'+4/(end-start)+',fps=24,tpad=stop_mode=clone:stop_duration=1,trim=end_frame=96,setpts=PTS-STARTPTS[v'+i+']');
}
filters.push(selected.map((_,i)=>'[v'+i+']').join('')+'concat=n='+selected.length+':v=1:a=0[out]');
execFileSync('ffmpeg',[...args,'-filter_complex_threads','3','-filter_complex',filters.join(';'),'-map','[out]','-an','-g','48','-c:v','libx264','-crf','19','-threads','6','-pix_fmt','yuv420p','-movflags','+faststart',out+filename]);
for(const [i,row] of selected.entries()){
  execFileSync('ffmpeg',['-v','error','-y','-ss',String(i*4+2.7),'-i',out+filename,'-frames:v','1','-c:v','libwebp','-quality','88',out+row[0]+'-'+row[1]+'.webp']);
}

}
if(!process.argv.includes('--overview-only')) encode(pot,'actions.mp4');
encode(benchmark,'overview.mp4');
