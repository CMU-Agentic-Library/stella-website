// Run from the STELLA website root. Original source frames stay in the run
// directories. The SVGs embed their images so they can travel with the paper.
// node tools/method-figure.mjs OUTPUT_DIRECTORY
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const out=process.argv[2];
mkdirSync(out,{recursive:true});
const frame=(run,t)=>['paired/'+run+'/follow.mp4',t];
const runs=Object.fromEntries(['plate','lid'].map(name=>[name,JSON.parse(readFileSync('assets/paired/'+name+'/run.json'))]));
const actions=['expose','pick','cover'];
const moments=[258.55,268.65,271.65];
const files={
  train:['home/train.webp'],test:['home/test.webp'],
  kitchen:frame('lid',15.4),lid:frame('lid',18.8),plate:frame('plate',268.6),
  result:frame('plate',273.2), flat:frame('plate',249.2),
  ...Object.fromEntries(['head','left','right'].map((k,i)=>[k,['paired/lid/'+runs.lid.steps[5].views[i]]])),
};
for (const [i,k] of actions.entries()){
  const step=runs.plate.steps[39+i];
  assert.equal(step.skill,k);
  assert.equal(step.status,'ok');
  assert(moments[i]>=step.time && moments[i]<runs.plate.steps[40+i].time);
  files[k]=frame('plate',moments[i]);
}
const library=['pick','open','stack','pull','wipe','cover'];
for(const name of library) files['skill-'+name]=['home/skills/'+name+'.webp'];
const pictures=new Map();
function asset(key){
  if(!pictures.has(key)){
    const [path,time]=files[key];
    const map=key==='train'||key==='test';
    const data=execFileSync('ffmpeg',['-v','error','-threads','1',...(time!=null?['-ss',String(time)]:[]),
        '-i','assets/'+path,'-frames:v','1','-threads','1',...(map?['-vf','scale=620:620','-vcodec','png']:['-vcodec','mjpeg','-q:v','2']),
        '-f','image2pipe','pipe:1'],{maxBuffer:4000000});
    pictures.set(key,'data:image/'+(map?'png':'jpeg')+';base64,'+data.toString('base64'));
  }
  return pictures.get(key);
}

const ink='#102f32',body='#293940',blue='#205e99',orange='#ab481b',green='#296446';
const sky='#d7eafd',apricot='#ffdebd',mint='#d7eed7',paper='#faf8f1',white='#ffffff';
let svg,uid;
function page(name,w,h,make){
  uid=0;
  svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Lato, sans-serif" stroke-linejoin="round">`;
  box(0,0,w,h,paper);
  make();
  writeFileSync(join(out,name+'.svg'),svg+'</svg>');
}
function box(x,y,w,h,bg,stroke='none',sw=2,r=0,dash=''){
  svg+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${bg}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="${dash||'none'}"/>`;
}
function txt(x,y,value,size=34,weight=600,color=ink,anchor='middle',attr=''){
  svg+=`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" ${attr}>${value.replaceAll('&','&amp;')}</text>`;
}
function path(d,c=ink,size=4,dash='none',fill='none'){
  svg+=`<path d="${d}" stroke="${c}" stroke-width="${size}" stroke-dasharray="${dash}" fill="${fill}"/>`;
}
function tip(x,y,deg,c=ink,scale=1){
  svg+=`<path transform="translate(${x} ${y}) rotate(${deg}) scale(${scale})" d="M0 0L-26 -13V13Z" fill="${c}"/>`;
}
function photo(name,x,y,w,h,zoom=1,fx=.5,fy=.5){
  const ratio=['train','test'].includes(name)?1:name.startsWith('skill-')?1.6:16/9;
  const iw=Math.max(w,h*ratio)*zoom, ih=iw/ratio;
  const id='crop'+uid++;
  svg+=`<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>
  <g clip-path="url(#${id})"><image x="${x-(iw-w)*fx}" y="${y-(ih-h)*fy}" width="${iw}" height="${ih}" xlink:href="${asset(name)}"/></g>`;
}

// Actual matched counter layouts are distinct from the agent runs.
files.overhang=['home/pairs/t15/no_lid/2_find_plate_counter_a.webp'];
files.flush=['home/pairs/t15/no_lid_act/2_find_plate_counter_a.webp'];
files.dining=frame('plate',167.77);
const gold='#f0bc50', copper='#935316', teal='#066b62', slate='#486162', line='#b8c6bf';
const prompt='“Cover the pot of soup on the stove.”';
const starPath=readFileSync('assets/home/star.svg','utf8').match(/<path d="([^"]+)"/)[1];
const start=(x,y,s,size=34,weight=600,c=ink)=>txt(x,y,s,size,weight,c,'start');
const cap=(x,y,s,c=teal,size=27)=>txt(x,y,s,size,900,c,'start','letter-spacing="2.6"');
const serif=(x,y,s,size,c=ink,align='start')=>txt(x,y,s,size,400,c,align,'font-family="Liberation Serif" font-style="italic"');
function star(x,y,w=55){svg+='<path d="'+starPath+'" fill="#d69815" transform="translate('+x+' '+y+') scale('+w/48+')"/>';}
function brand(){
  star(67,42,56);start(139,88,'STELLA',48,900);
  path('M356 47V97',line,2);
  start(391,83,'Adaptive planning',35,600,slate);
  serif(1844,87,prompt,46,ink,'end');
  path('M72 130H1848',line,2);
}
const names=['Functional substitution','Action-level recovery','Feasibility-aware scoring'];
function frameTitle(i,title){
  brand();
  cap(72,194,names[i].toUpperCase(),teal,31);
  start(69,280,title,68,900);
  for(let j=0;j<3;j++)box(72+598*j,1035,580,8,j<i?teal:'#d6ddd7');
}
function darkLabel(x,w,lead,action){
  box(x,820,w,105,ink);
  start(x+30,886,lead,35,600,white);
  txt(x+w-32,887,action,39,900,gold,'end');
}
function matchShots(){
  for(const [i,k] of ['overhang','flush'].entries()){
    const y=394+i*270;
    photo(k,72,y,368,228,1.46,.49,.5);
    start(467,y+94,i?'Rim blocked':'Rim accessible',36,900);
    start(467,y+150,i?'Slide first':'Pick directly',34,600,teal);
  }
}
page('en-film1',1920,1080,()=>{
  frameTitle(0,'What can cover the soup?');
  // The live video windows are inserted here in the film export.
  darkLabel(72,864,'Lid available','Use the lid');
  darkLabel(984,864,'Lid missing','Choose a plate');
  start(72,990,'The goal stays the same. The agent changes which object it uses.',35,500,slate);
});
page('en-film2',1920,1080,()=>{
  frameTitle(1,'Can the gripper reach the rim?');
  cap(72,359,'PAIRED SCENES',copper);
  cap(824,359,'AGENT REPLAY',teal);
  path('M779 335V928',line,2);
  matchShots();
  start(72,990,'Across 96 test pairs, the planning problem stays fixed. One scene adds a physical obstacle.',34,500,slate);
});
page('en-film3',1920,1080,()=>{
  frameTitle(2,'When does a plate earn full credit?');
  cap(72,357,'AGENT REPLAY',teal);
  cap(1170,357,'SCORING RULE',copper);
  start(1170,471,'A plate covers the pot.',52,900);
  for(const i of [0,1]){
    const y=549+i*174;
    path('M1170 '+y+'H1848',line,2);
    start(1170,y+68,i?'No lid available':'Lid available',36,600,slate);
    start(1170,y+132,i?'Full credit':'Partial credit',52,900,i?teal:ink);
  }
  start(72,990,'STELLA rewards the best solution available in each scene.',36,600,slate);
});


// The paper and loop share every label and camera aperture.
function overview(still){
  const xs=[48,750,1452];
  star(47,39,62);start(126,91,'STELLA',54,900);
  path('M366 45V102',line,2);
  start(401,86,'Adaptive planning',38,600,slate);
  serif(2110,90,prompt,54,ink,'end');
  path('M48 139H2112',line,3);
  const key=['FUNCTIONAL SUBSTITUTION','PAIRED EVALUATION','FEASIBILITY-AWARE SCORING'];
  const questions=['What can cover the pot?','Can the robot grasp it?','Is the plate the best choice?'];
  xs.forEach((x,i)=>{
    cap(x,201,key[i],teal,27);
    start(x,263,questions[i],47,900);
    if(i)path('M'+(x-21)+' 177V994',line,2);
  });
  // These four regions are replaced with time-aligned clips in the animated version.
  if(still){
    photo('lid',48,297,660,276,1.12,.56,.76);
    photo('dining',48,667,660,276,1.08,.55,.98);
    photo('expose',750,667,660,276,1.18,.68,.83);
    photo('result',1452,297,660,276,1.76,.76,.73);
  }
  for(const i of [0,1]){
    const y=630+i*370;
    start(48,y,i?'Lid missing':'Lid available',35,600,slate);
    txt(708,y,i?'Use a plate':'Use the lid',37,900,ink,'end');
    const x=750+340*i;
    photo(i?'flush':'overhang',x,297,320,276,1.24,.5,.5);
    const edgeX=x+126,edgeY=471;
    path('M'+(edgeX-37)+' '+(edgeY+57)+'l27 -41',ink,8);
    path('M'+(edgeX-37)+' '+(edgeY+57)+'l27 -41',gold,5);
    tip(edgeX,edgeY,-57,ink,.96);tip(edgeX-1,edgeY+2,-57,gold,.78);
    txt(x+160,630,i?'Slide first':'Pick directly',34,800,i?teal:ink);
  }
  start(750,1000,'Action-level recovery',32,700);
  txt(1410,1000,'expose → pick',32,800,teal,'end');
  start(1452,630,'Cover the pot with a plate',35,800);
  for(const i of [0,1]){
    const y=691+168*i;
    path('M1452 '+y+'H2112',line,2);
    start(1452,y+95,i?'Lid missing':'Lid available',35,600,slate);
    txt(2112,y+95,i?'Full credit':'Partial credit',44,900,i?teal:ink,'end');
  }
  box(0,1052,2160,222,ink);
  const loop=[['VLM agent','Choose a skill and its inputs'],['Skill harness','Run one of 43 skills in Isaac Sim'],['Visual feedback','Check the result and replan']];
  const offsets=[96,794,1554];
  for(const [i,[a,b]] of loop.entries()){
    start(offsets[i],1126,a,37,900,gold);
    start(offsets[i],1176,b,32,500,white);
    if(i<2){
      const x=offsets[i+1];
      path('M'+(x-143)+' 1140h96','#b0ceca',4);
      tip(x-35,1140,0,'#b0ceca',.87);
    }
  }
  path('M2050 1204v22H99v-17','#8bb6af',3);
  tip(99,1198,-90,'#8bb6af',.7);
}
page('en',2160,1274,()=>overview(true));
page('en-film-loop',2160,1274,()=>overview(false));


function compact(key,category,title,body){
  page('en-'+key,720,804,()=>{
    star(25,21,48);
    cap(89,56,category.toUpperCase(),teal,27);
    path('M26 90H694',line,2);
    start(23,163,title,47,900);
    body();
  });
}
compact('homes','Scene design','Two homes in Isaac Sim',()=>{
  photo('train',26,207,322,296);photo('test',372,207,322,296);
  txt(188,565,'Train',36,800);txt(533,565,'Test',36,800);
  start(27,665,'5,490 mobile manipulation episodes',36,800,teal);
  start(27,724,'Layouts, objects and starting poses vary.',32,500,slate);
});
compact('skills','Skill harness','43 executable skills',()=>{
  library.forEach((k,i)=>{
    const x=24+(i%3)*228,y=206+Math.floor(i/3)*210;
    photo('skill-'+k,x,y,214,146);
    txt(x+106,y+184,k,31,700,teal);
  });
  start(24,672,'The VLM chooses a skill and its inputs.',34,700);
  start(24,732,'The harness executes it and checks the result.',30,500,slate);
});
compact('plan','Adaptive planning','What can cover the soup?',()=>{
  photo('lid',24,207,326,232,1.47,.62,.78);
  photo('dining',370,207,326,232,1.12,.5,.9);
  txt(187,491,'Use the lid',34,900);txt(532,491,'Use a plate',34,900);
  for(const [i,k] of actions.entries()){
    const x=24+i*228;
    photo(k,x,542,214,132,1.2,.62,.8);
    txt(x+107,720,k,31,700,teal);
  }
  txt(360,778,'If the rim is blocked, slide the plate first.',32,500,slate);
});
compact('score','Feasibility-aware scoring','Is the plate the best choice?',()=>{
  photo('result',24,206,672,300,1.72,.72,.8);
  for(const i of [0,1]){
    start(28,608+i*108,i?'No lid available':'Lid available',36,600,slate);
    txt(692,608+i*108,i?'Full credit':'Partial credit',40,900,i?teal:ink,'end');
  }
  path('M25 655H695',line,2);
});
for(const [k,n] of [['lid','lid'],['plate','plate'],['slide','expose']]){
  page(k,480,270,()=>photo(n,0,0,480,270,n==='expose'?1.32:1.93,.59,.87));
}
writeFileSync(join(out,'sources.json'),JSON.stringify({files,actions,moments,
  note:'Matched initial layouts illustrate a test pair. Separate Astra runs illustrate grasp recovery and choosing a cover. Scoring labels are rubric conditions.'},null,2));
