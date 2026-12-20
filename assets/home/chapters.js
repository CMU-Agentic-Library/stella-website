import { home, zh, t, agentMark } from './content.js';
import { clock, pad } from './m12/sequence.js';

// The chapter files are independent reference executions. Only playback time is shared.
const notes = {
  T26: t('The child’s shelf is full. Slide the book to the edge, then use the free shelf.', '孩子的书架满了。先把书推到台沿，再放到有空位的书架上。'),
  T29: t('There’s no toy box. Move the toy car onto the spare tray to clear the table.', '没有玩具箱。把小汽车放到备用托盘里，腾出餐桌。'),
  T22: t('Find the juice on the table and put it in the fridge. Close the door afterwards.', '找到桌上的果汁，放进冰箱，再把门关好。'),
  T25: t('The guest needs a drink and a cup. Bring the juice and use a mug from the shelf.', '给客人送果汁。没有普通杯子，就用架子上的马克杯。'),
  T24: t('Bring the apple to the desk for a snack before dinner.', '晚饭前，把苹果送到书桌上。'),
  T21: t('There are no tissues. Bring the folded towel to the dining table for the spill.', '没有纸巾，拿叠好的毛巾到餐桌边擦洒出来的水。'),
  T08: t('The sponge is by the TV. Fetch it, wipe the island and leave it there.', '海绵在电视旁。取来擦干净厨房岛台，擦完留在岛台上。'),
  T15: t('The pot has no lid. A plate that spans the rim can keep the soup covered.', '汤锅没有盖子。选一只够大的盘子，盖住锅口。'),
  T30: t('There’s no soup bowl. A deep plate can hold the soup without spilling.', '没有汤碗。选一个能盛汤的深盘。'),
  T18: t('Take two bowls out of the cabinet and set them on the table with two spoons.', '从柜子里取出两只碗，和两把勺子一起摆上餐桌。'),
  T10: t('Find the empty can on the island and drop it into the bin.', '找到岛台上的空罐，放进垃圾桶。'),
  T27: t('Slide the leftovers to the edge for a better grip, then put them in the fridge.', '先把剩饭盒推到桌沿，方便抓取，再放进冰箱。'),
};
const svg = d => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const arrow = svg('M4 12h16m-6-6 6 6-6 6');
const chevron = svg('M5 9l7 7 7-7');
const name = row => zh ? row.zh : row.title;
const id = row => row.task.slice(0,3);
const src = row => home+'chapters/'+id(row);
const at = (rows,sec) => Math.max(0,rows.findLastIndex(r=>r.start<=sec));
const headline = t('Can a robot change its plan and still meet the goal?', '条件变了，机器人能否换个办法达成目标？');

export async function createDinner() {
  const response = await fetch(home+'chapters/index.json');
  if (!response.ok) throw new Error('Dinner chapters unavailable');
  const rows = await response.json();
  let total=0;
  for (const row of rows) {
    row.start=total;
    total+=row.duration;
  }
  const element = document.createElement('div');
  element.className='showcase mt-tree dinner';
  element.innerHTML=`
    <div class="storyboard">
      <div class="tree-root">
        <h1>${headline}</h1>
        <p>${t('STELLA tests whether a robot can choose the best substitute when its first choice is unavailable.', '首选方案行不通时，STELLA 评测机器人能否选出最合适的替代方案。')}</p>
        <label class="mt-pick missions mt-missions"><span>${t('Dinner for everyone','为全家准备晚餐')}</span>${chevron}<select aria-label="${t('Choose a chapter','选择章节')}"></select></label>
      </div>
      <div class="reader">
        <div class="reasoning">
          <div class="agent-face" aria-hidden="true">${agentMark}</div>
          <div class="comment"><div class="speaker-line"><b>${t('Reference plan','参考方案')}</b><span class="mt-state"></span></div>
            <p class="reason"></p></div>
        </div>
        <div class="controls">
          <button class="back-run" aria-label="${t('Previous chapter','上一章')}">${arrow}</button>
          <label class="mt-pick mt-current"><span></span>${chevron}<select aria-label="${t('Jump to task','跳到任务')}"></select></label>
          <button class="next-run" aria-label="${t('Next chapter','下一章')}">${arrow}</button>
        </div>
      </div>
      <div class="mt-crown">
        <svg class="dinner-wires" aria-hidden="true"><path/><path/><path/></svg>
        <button class="chapter-node"></button>
        <div class="adjacent"></div>
        <div class="mt-film">
          <div class="mt-shot">
            <video muted playsinline preload="metadata" aria-label="${t('Isaac Sim reference replay','Isaac Sim 参考动作回放')}"></video>
            <button type="button" class="mt-toggle"></button>
            <button type="button" class="mt-full" aria-label="${t('Full screen','全屏')}">${svg('M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5')}</button>
          </div>
          <span class="mt-action"></span>
          <span class="mt-motion"></span>
        </div>
        <div class="skill-log">
          <header><b>›_　${t('Skills','技能序列')}</b><span></span></header>
          <div role="group" aria-label="${t('Jump to a skill','跳到技能')}"></div>
        </div>
      </div>
    </div>
    <div class="mt-footer">
      <div class="mt-meter">
        <button type="button" class="mt-reset" aria-label="${t('From the beginning','从头重播')}">${svg('M3 11a9 9 0 1 1 2.4 7.3M3 5v6h6M12 7v5l3 2')}</button>
        <span class="mt-clock"></span>
        <div class="mt-track"><div class="mt-track-bg"><i></i></div><div class="mt-ticks"></div>
          <input type="range" aria-label="${t('Dinner timeline','晚餐演示进度')}" min="0" max="${total}" step="1" value="0"><output hidden></output>
        </div>
        <label class="mt-pick mt-speed"><span></span>${chevron}<select aria-label="${t('Playback speed','播放速度')}">${[1,2,4,8,12,16].map(x=>`<option value="${x}">${x}×</option>`).join('')}</select></label>
        <button class="mt-watch">${svg('M5 21v-9q0-5 6-5h6m-3-3 3 3-3 3M5 12q0 4 5 4h7m-3-3 3 3-3 3')}<b>${t('See a fallback','看替代方案')}</b></button>
      </div>
      <div class="mt-meta"><span>Isaac Sim · Blender Cycles</span>
        <small>${t('12 reference runs with assisted carrying. The scene resets between tasks.', '12 段参考动作连播，使用辅助持物，每项任务开始时重置场景。')}</small>
        <a href="#project">${t('About STELLA','项目介绍')} ↓</a>
      </div>
    </div>`;
  const q=s=>element.querySelector(s);
  const video=q('video'), slider=q('input'), rate=q('.mt-speed select'), log=q('.skill-log div');
  const menus=[q('.mt-missions select'),q('.mt-current select')];
  let index=-1, step=-1, enabled=false, paused=false, blocked=false, ended=false, dragging=false;
  const note=q('.mt-toggle');
  const label=()=> {
    note.innerHTML='<span class="'+(video.paused?'play':'pause')+'"></span>';
    note.setAttribute('aria-label',video.paused?t('Play','播放'):t('Pause','暂停'));
  };
  const wires=()=>{
    const crown=q('.mt-crown'), root=crown.getBoundingClientRect();
    if(!root.width) return;
    // Reserve the space below the video for the horizontal skill log on narrow screens.
    const style=getComputedStyle(crown);
    const below=q('.adjacent').offsetWidth?0:q('.skill-log').offsetHeight+parseFloat(style.rowGap);
    const height=root.height-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-below;
    q('.mt-film').style.maxWidth=Math.floor(Math.max(0,height)*16/9)+'px';
    const paths=q('.dinner-wires').children;
    ['.adjacent','.mt-film','.skill-log'].forEach((s,i)=>{
      const b=q(s).getBoundingClientRect();
      const x=b.left-root.left+b.width/2, y=b.top-root.top;
      paths[i].setAttribute('d',b.width?`M${root.width/2} 0 C${root.width/2} ${y*.55} ${x} ${y*.32} ${x} ${y}`:'');
    });
  };
  new ResizeObserver(wires).observe(q('.mt-crown'));
  function sync(active,hold) {
    enabled=active; paused=hold;
    if(!enabled || paused || dragging || ended || blocked) video.pause();
    else if(video.paused) video.play().catch(e=>{
      if(e.name==='NotAllowedError'){blocked=true;label();}
    });
  }
  function tick() {
    const row=rows[index];
    if(!row || dragging) return;
    const now=row.start+video.currentTime;
    slider.value=Math.floor(now);
    q('.mt-clock').textContent=clock(now)+' / '+clock(total);
    q('.mt-track').style.setProperty('--progress',100*now/total+'%');
    const n=at(row.steps,video.currentTime);
    if(n===step)return;
    step=n;
    const action=row.steps[step].skill;
    q('.mt-action').textContent=action;
    q('.skill-log header span').textContent=(step+1)+' / '+row.steps.length;
    [...log.children].forEach((button,i)=>button.setAttribute('aria-current',String(i===step)));
    const button=log.children[step];
    log.scrollTop=button.offsetTop-(log.clientHeight-button.offsetHeight)/2;
    log.scrollLeft=button.offsetLeft-(log.clientWidth-button.offsetWidth)/2;
    q('.mt-state').textContent=t('Seed ','种子 ')+row.seed;
  }
  function load(i,offset=0) {
    ended=false;blocked=false;step=-1;
    const row=rows[i];
    if(i!==index) {
      index=i;
      video.poster=src(row)+'.webp?v=audit-5';
      video.src=src(row)+'.mp4?v=audit-5';
      video.defaultPlaybackRate=video.playbackRate=Number(rate.value);
      q('.chapter-node').textContent=id(row)+'　'+name(row);
      q('.mt-motion').textContent=t('Chapter ','第 ')+pad(i+1)+t(' · ',' 章 · ')+clock(row.duration);
      q('.reason').textContent=notes[id(row)];
      q('.mt-current span').textContent=pad(i+1)+' / '+rows.length;
      menus.forEach(m=>m.value=String(i));
      q('.back-run').disabled=i===0;
      q('.next-run').disabled=i===rows.length-1;
      const alt=i===rows.length-1?i-1:i+1;
      const target=rows[alt];
      const jump=document.createElement('button');
      jump.innerHTML=`<small>${alt>i?t('Up next','下一章'):t('Previous','上一章')} · ${id(target)}</small><img alt="" src="${src(target)}.webp?v=audit-5"><b>${name(target)}</b>`;
      jump.onclick=()=>load(alt);
      q('.adjacent').replaceChildren(jump);
      log.replaceChildren(...row.steps.map(s=>{
        const b=document.createElement('button');
        b.innerHTML='<time>'+clock(row.start+s.start)+'</time><span>'+s.skill+'</span>';
        b.onclick=()=>load(i,s.start+.01);
        return b;
      }));
      requestAnimationFrame(wires);
    }
    video.currentTime=offset;
    tick();sync(enabled,paused);
  }
  function jump(sec) {
    const i=at(rows,sec);
    load(i,Math.min(sec-rows[i].start,rows[i].duration-.05));
  }
  const nextFallback=()=>{
    const choices=['T15','T21','T25','T30','T29'].map(key=>rows.findIndex(r=>id(r)===key));
    const i=choices[(choices.indexOf(index)+1)%choices.length];
    load(i,Math.max(0,rows[i].steps.find(s=>s.skill==='pick').start-1.5));
  };
  q('.mt-ticks').innerHTML=rows.slice(1).map(r=>`<i style="left:${100*r.start/total}%"></i>`).join('');
  menus.forEach(menu=>{
    rows.forEach((r,i)=>menu.add(new Option(pad(i+1)+' · '+name(r),i)));
    menu.onchange=()=>load(Number(menu.value));
  });
  q('.mt-watch').onclick=nextFallback;
  q('.back-run').onclick=()=>load(index-1);
  q('.next-run').onclick=()=>load(index+1);
  q('.chapter-node').onclick=()=>load(index);
  q('.mt-reset').onclick=()=>load(0);
  rate.value='4';
  rate.onchange=()=>{
    q('.mt-speed span').textContent=rate.value+'×';
    video.defaultPlaybackRate=video.playbackRate=Number(rate.value);
  };
  rate.onchange();
  slider.oninput=()=>{
    dragging=true;video.pause();
    const sec=Number(slider.value);
    q('.mt-clock').textContent=clock(sec)+' / '+clock(total);
    q('.mt-track').style.setProperty('--progress',100*sec/total+'%');
    const tip=q('output');
    tip.hidden=false;tip.textContent=clock(sec)+' · '+name(rows[at(rows,sec)]);
  };
  slider.onchange=()=>{dragging=false;q('output').hidden=true;jump(Number(slider.value));};
  slider.onpointercancel=()=>{dragging=false;q('output').hidden=true;tick();sync(enabled,paused);};
  video.ontimeupdate=tick;
  video.onplay=video.onpause=label;
  video.onended=()=>{
    if(index+1<rows.length)load(index+1);
    else {ended=true;label();}
  };
  note.onclick=()=>{
    if(video.error){video.load();blocked=false;sync(enabled,paused);return;}
    if(ended){load(0);return;}
    if(blocked || paused){blocked=false;if(paused)document.querySelector('#motion').click();sync(enabled,false);}
    else if(!ended)document.querySelector('#motion').click();
  };
  q('.mt-full').onclick=()=>{
    if(document.fullscreenElement)document.exitFullscreen();
    else if(q('.mt-shot').requestFullscreen)q('.mt-shot').requestFullscreen();
    else video.webkitEnterFullscreen?.();
  };
  video.onerror=()=>{
    blocked=true;
    note.innerHTML='<span>'+t('Retry video','重新加载视频')+'</span>';
  };
  function open(hash) {
    const match=hash.match(/^#tree-m12\/dinner\/(\d+)/);
    const task=hash.match(/\/(T\d\d)(?:\/|$)/);
    const target=rows.find(r=>id(r)===task?.[1]);
    jump(match?Math.min(total,Number(match[1])):target?.start??0);
    label();
  }
  return { element, open, sync, permalink:()=> '#tree-m12/dinner/'+Math.floor(rows[index].start+video.currentTime) };
}
