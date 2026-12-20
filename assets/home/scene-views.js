import { home, t, zh } from './content.js';

const path = home+'m12/cycles/';
const secondsPerTask = 6;

export async function mountViews(root, catalog, playOrder) {
  const runs = await fetch(path+'runs.json').then(r=>r.json());
  const routes = Object.keys(runs);
  const labels = {motion:t('Preview','预览'),deep:'Deep',tall:'Tall',full:'Full'};
  const player = root.parentElement.querySelector('.cinema-body video');
  root.innerHTML = `
    <div class="view-header">
      <h3>${t('M12 in the updated home','新版住宅里的 M12')}</h3>
      <div class="view-routes" role="group" aria-label="${t('Task order','任务顺序')}">
        ${Object.entries(labels).map(([key,label])=>`<button type="button" data-route="${key}">${label}</button>`).join('')}
      </div>
    </div>
    <p class="fine">${t('These Cycles stills follow the task order of each original run. Choose a route to inspect STELLA layouts and cutaway views of the shelves. The continuous MuJoCo recordings and their scores are preserved below.','场景图按原版三条路线的任务顺序排列。选择路线可查看对应的 STELLA 布局。部分视角隐藏门板以展示内部物品。下方保留了原版 MuJoCo 连续录像与得分。')}</p>
    <div class="view-body">
      <video controls playsinline preload="none" aria-label="${t('Scene slideshow','场景幻灯片')}"></video>
      <div>
        <div class="view-picks"></div>
        <strong class="view-title"></strong>
        <div class="view-layout"></div>
        <div class="view-images"></div>
        <div class="view-links"></div>
      </div>
    </div>
    <div class="view-play">
      <button type="button"></button>
      <small>${t('Reorders the twelve reference chapters above. Chapter seeds and layouts stay fixed.','按所选顺序播放上方的 12 章参考动作，各章仍使用各自的种子与布局。')}</small>
    </div>`;
  const get = key=>root.querySelector(key);
  const movie = get('video');
  const picks = get('.view-picks');
  const play = get('.view-play button');
  const preview = routes.flatMap((route,i)=>runs[route].filter((_,j)=>j%3===i).map(row=>({...row,route})));
  const link = (url,body)=>`<a href="${path+url}" target="_blank" rel="noopener">${body}</a>`;
  let selected, rows, current, interval;
  function show(index) {
    if(index===current) return;
    current=index;
    const row=rows[index], route=row.route ?? selected;
    const {title,zh:chinese}=catalog.get(row.task).row;
    get('.view-title').textContent=labels[route]+' · '+row.task+' · '+(zh?chinese:title);
    get('.view-layout').textContent=row.layout+' · '+t('Seed ','种子 ')+row.seed;
    [...picks.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    get('.view-images').innerHTML=row.views.map(([key],i)=>{
      const url=route+'/'+key+'.webp';
      return link(url,`<img width="144" height="81" src="${path+url}" alt="${row.task} · ${t('View','视角')} ${i+1}">`);
    }).join('');
    get('.view-links').innerHTML=link(route+'-frames.webp',t('Room views ↗','房间全景 ↗'))+link(route+'-eyes.webp',t('All details ↗','全部细节 ↗'));
  }
  function select(route) {
    selected=route;
    rows=runs[route] ?? preview;
    interval=route==='motion'?2:secondsPerTask;
    current=-1;
    root.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.route===route)));
    movie.poster=path+(rows[0].route ?? route)+'/'+rows[0].views[0][0]+'.webp';
    movie.src=path+route+'.mp4';
    picks.replaceChildren(...rows.map((row,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.textContent=row.task;
      b.onclick=()=>{movie.currentTime=i*interval;show(i);movie.play().catch(()=>{});};
      return b;
    }));
    play.textContent=route==='motion'?t('Play default order ↑','按默认顺序播放 ↑'):t('Play chapters in ','按 ')+labels[route]+t(' order ↑',' 顺序播放 ↑');
    show(0);
  }
  play.onclick=()=>{
    movie.pause();
    playOrder(runs[selected]?.map(row=>row.task) ?? [...catalog.keys()],selected==='motion'?t('12 chapters','12 章'):labels[selected]);
  };
  root.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>select(b.dataset.route));
  movie.addEventListener('timeupdate',()=>show(Math.min(rows.length-1,Math.floor(movie.currentTime/interval))));
  movie.addEventListener('play',()=>{player.pause();document.querySelectorAll('.hero video').forEach(v=>v.pause());});
  document.addEventListener('play',e=>{if(e.target===player || e.target.closest?.('.hero,dialog'))movie.pause();},true);
  select('motion');
}
