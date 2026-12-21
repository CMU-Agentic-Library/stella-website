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
const benchmark=[
  ['snack',13,'pick',188.5,194.18], ['snack',14,'navigate',198,211], ['snack',15,'place',224.41,231.55],
  ['fridge',36,'navigate',143.5,148.89], ['fridge',37,'place',148.94,157.5], ['fridge',38,'close',157.54,168.8],
  ['stack',5,'pick',13.21,19.1], ['stack',6,'navigate',19.14,22.45], ['stack',7,'stack',22.47,32.8],
  ['wipe',3,'pick',13.47,22], ['wipe',4,'wipe',22.07,30.03], ['wipe',5,'place',30.07,36.6],
  ...pot.slice(0,3)
];
function encode(selected,filename){
const args=['-v','error','-y'], filters=[];
for(const [i,[name,turn,skill,start,end]] of selected.entries()){
  const {steps}=JSON.parse(readFileSync(src+name+'/run.json'));
  const step=steps[turn];
  assert.equal(step.skill,skill);
  assert.equal(step.status,'ok');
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
