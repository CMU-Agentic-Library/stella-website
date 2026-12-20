import { mountViews } from './scene-views.js';
import {home,t,zh} from './content.js';

const pad = n => String(n).padStart(2,'0');
const stamp = s => Math.floor(s/60)+':'+pad(Math.floor(s%60));

export async function mountChapters(root) {
  const chapters = await fetch(home+'chapters/index.json').then(r=>r.ok?r.json():[]);
  if (!chapters.length) return;
  const length = chapters.reduce((n, row) => n + row.duration,0);
  const title = row => zh ? row.zh : row.title;
  root.innerHTML = `
    <div class="research-label">STELLA　/　Isaac Sim + Blender Cycles</div>
    <div class="cinema-heading"><h2>${t('Twelve tasks around dinner','晚餐前后的十二件事')}</h2>
    <span>${chapters.length} ${t('chapters','章')} · ${stamp(length)}</span></div>
    <p class="summary">${t('Watch MALO follow the reference plan for each task. Each chapter starts from a fresh layout. Long sequences are sped up. Near-wall close-ups show the original collision boundary.','MALO 按各任务的参考步骤执行。每章使用独立的初始布局，较长的片段经过加速。靠墙特写按当时的碰撞边界重建。')}</p>
    <div class="cinema-body">
      <div><video controls playsinline preload="none" aria-label="${t('Dinner preparation','晚餐准备')}"></video>
      <div class="cinema-bar"><strong></strong><span></span></div>
      <div class="cinema-steps"></div></div>
      <div class="cinema-list" role="group" aria-label="${t('Chapters','章节')}">
        ${chapters.map((r,i)=>`<button type="button" data-chapter="${i}"><span>${pad(i+1)}</span><img loading="lazy" decoding="async" width="80" height="45" src="${home}chapters/${r.task.slice(0,3)}.webp?v=audit-5" alt=""><b>${title(r)}</b><small>${stamp(r.duration)}</small></button>`).join('')}
      </div>
    </div>
    <p class="fine">${t('Scripted demonstrations with assisted carrying. The original MuJoCo mission and Astra evaluations are shown separately.','本片按脚本执行，使用辅助持物。原版 MuJoCo 连续任务与 Astra 测评另行展示。')}</p>
    <div id="m12-views"></div>`;
  root.hidden=false;
  const video = root.querySelector('video');
  const steps = root.querySelector('.cinema-steps');
  const buttons = [...root.querySelectorAll('[data-chapter]')];
  let index = 0;
  function activate(i, play) {
    const row=chapters[i]; index=i;
    const stem = home+'chapters/'+row.task.slice(0,3);
    const rate=video.playbackRate;
    video.poster=stem+'.webp?v=audit-5';
    video.src=stem+'.mp4?v=audit-5';
    video.defaultPlaybackRate=rate;
    video.playbackRate=rate;
    root.querySelector('.cinema-bar strong').textContent = row.task.slice(0,3)+' · '+title(row)+(row.success ? '' : t(' · incomplete',' · 未完成'));
    root.querySelector('.cinema-bar span').textContent = t('Seed ','种子 ')+row.seed+'  ·  '+row.playback.toFixed(2)+'×';
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    steps.replaceChildren(...row.steps.map((step,k)=>{
      const b=document.createElement('button');
      b.textContent=step.skill + (step.ok ? '' : t(' · failed',' · 失败'));
      b.title=stamp(step.start);
      b.onclick=()=>{video.currentTime=step.start;video.play().catch(()=>{});};
      b.setAttribute('aria-current', String(k===0)); return b;
    }));
    steps.scrollLeft=0;
    if (play) {
      const btn=buttons[i];
      const list=btn.parentElement;
      if(btn.offsetTop<list.scrollTop || btn.offsetTop+btn.offsetHeight>list.scrollTop+list.clientHeight) {
        list.scrollTop=btn.offsetTop-12;
      }
      video.play().catch(()=>{});
    }
  }
  buttons.forEach((b,i)=>b.onclick=()=>activate(i,true));
  video.addEventListener('ended',()=>{if(index+1<chapters.length)activate(index+1,true);});
  video.addEventListener('timeupdate',()=>{
    const k=chapters[index].steps.findIndex(x=>x.end>video.currentTime);
    if(k<0 || steps.children[k]?.getAttribute('aria-current')==='true')return;
    for(const [i,b] of [...steps.children].entries())b.setAttribute('aria-current',String(i===k));
    steps.scrollLeft=steps.children[k].offsetLeft-steps.clientWidth*.35;
  });
  video.addEventListener('play',()=>document.querySelectorAll('.hero video').forEach(v=>v.pause()));
  document.addEventListener('play',e=>{if(e.target.closest?.('.hero,dialog'))video.pause();},true);
  activate(0,false);
  const catalog = new Map(chapters.map((row,i)=>[row.task.slice(0,3), {row,button:buttons[i]}]));
  await mountViews(root.querySelector('#m12-views'), catalog, (tasks, label)=>{
    const list=root.querySelector('.cinema-list');
    tasks.forEach((id,i)=>{
      const {row,button}=catalog.get(id);
      chapters[i]=row;
      buttons[i]=button;
      button.dataset.chapter=i;
      button.querySelector('span').textContent=pad(i+1);
      button.onclick=()=>activate(i,true);
      list.append(button);
    });
    root.querySelector('.cinema-heading span').textContent=label+' · '+stamp(length);
    list.scrollTop=0;
    activate(0,true);
    video.scrollIntoView({block:'center'});
  });
}
