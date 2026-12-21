import { dinnerTree } from './dinner-tree.js?v=sequence-1';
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
export async function createDinner() {
  const response = await fetch(home+'chapters/index.json');
  if (!response.ok) throw new Error('Dinner chapters unavailable');
  const rows = await response.json();
  const headline = t('Change the plan. Keep the goal.', '改变计划，目标不变。');
  const [lead, goal] = headline.split(zh ? /(?<=，)/ : /(?<=\.) /);
  let total=0, actions=0;
  for (const row of rows) {
    row.start=total;
    row.firstAction=actions;
    actions+=row.steps.length;
    total+=row.duration;
  }
  const element = document.createElement('div');
  // Each cell is the midpoint of a logged skill, in playback order.
  const columns=10, lines=Math.ceil(actions/columns);
  function still(n) {
    return (n%columns)*100/(columns-1)+'% '+Math.floor(n/columns)*100/(lines-1)+'%';
  }
  element.style.setProperty('--action-sheet',columns*100+'% '+lines*100+'%');
  const scene = (i) => `<span class="chapter-still" style="--row:${i * 100 / (rows.length-1)}%"></span>`;
  element.className='dinner-stage';
  element.innerHTML=`
    <div class="wall-frame" aria-hidden="true">
      <video class="room-wall" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
    </div>
    <button type="button" class="enter-dinner" aria-controls="dinner-replay">
      ${t('Scroll to watch the replay','向下滚动，观看回放')}${svg('M12 4v16m-6-6 6 6 6-6')}
    </button>
    <div class="dinner" id="dinner-replay" inert>
      <div class="opening-copy">
        <h1>${lead}${zh ? '' : ' '}<span>${goal}</span></h1>
        <p>${t('A full shelf. A missing pot lid. Can a robot find another way to do what you asked?', '书架满了，锅盖找不到了。机器人能否换个办法，完成你交代的事？')}</p>
      </div>
      <div class="chapter-heading">
        <div class="plan-note">${agentMark}<div><span>${t('Reference plan','参考方案')}</span><p class="reason"></p></div></div>
        <div class="chapter-nav">
          <span class="mt-motion"></span>
          <button class="back-run" aria-label="${t('Previous chapter','上一章')}">${arrow}</button>
          <button class="next-run" aria-label="${t('Next chapter','下一章')}">${arrow}</button>
        </div>
      </div>
      <div class="opening-screen">
        <svg class="dinner-links" aria-hidden="true"></svg>
          <label class="chapter-select">
            <b class="chapter-node"></b>${chevron}
            <select aria-label="${t('Jump to task','跳到任务')}"></select>
          </label>
        <div class="mt-shot">
          <video muted playsinline preload="metadata" aria-label="${t('Isaac Sim reference replay','Isaac Sim 参考动作回放')}"></video>
          <button type="button" class="mt-toggle"></button>
          <button type="button" class="mt-full" aria-label="${t('Full screen','全屏')}">${svg('M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5')}</button>
          <details class="skill-log">
            <summary><i aria-hidden="true">›_</i><span class="mt-action"></span>${chevron}</summary>
            <div role="group" aria-label="${t('Jump to a skill','跳到技能')}"></div>
          </details>
        </div>
        <div class="side-branch step-branch">
          <strong class="steps-title">${t('Skill sequence','技能序列')}</strong>
          <div class="sequence-steps"></div>
        </div>
        <div class="side-branch next-branch">
          <strong class="neighbors-title"></strong>
          <div class="chapter-neighbors"></div>
        </div>
      </div>
      <div class="reel-controls">
        <div class="mt-meter">
          <button type="button" class="mt-reset" aria-label="${t('From the beginning','从头重播')}">${svg('M3 11a9 9 0 1 1 2.4 7.3M3 5v6h6M12 7v5l3 2')}</button>
          <span class="mt-clock"></span>
          <div class="film-time"><div class="film-line"></div><div class="film-ticks"></div>
            <input type="range" aria-label="${t('Dinner timeline','晚餐演示进度')}" min="0" max="${total}" step="1" value="0"><output hidden><i class="step-still"></i><span></span></output>
          </div>
          <label class="film-speed"><span></span>${chevron}<select aria-label="${t('Playback speed','播放速度')}">${[1,2,4,8,12,16].map(x=>`<option value="${x}">${x}×</option>`).join('')}</select></label>
        </div>
        <div class="opening-links">
          <button class="mt-watch">${svg('M4 12h4c5 0 5-7 10-7h2m-3-3 3 3-3 3M8 12c5 0 5 7 10 7h2m-3-3 3 3-3 3')}${t('See a fallback','看替代方案')}</button>
          <a href="#project">${t('About STELLA','项目介绍')} ↓</a>
        </div>
      </div>
    <div class="chapter-shelf">
      <div class="shelf-heading"><strong>${t('Dinner for everyone','为全家准备晚餐')}</strong>
        <span>${rows.length} ${t('chapters','章')} · ${clock(total)}</span>
      </div>
      <div class="chapter-strip" role="group" aria-label="${t('Dinner chapters','晚餐演示章节')}">
        ${rows.map((row,i)=>`<button aria-label="${pad(i+1)} · ${name(row)} · ${clock(row.start)}">${scene(i)}<b>${pad(i+1)}</b>
          <span class="scene-preview" aria-hidden="true">${scene(i)}<strong>${name(row)}</strong><time>${clock(row.start)}</time></span>
        </button>`).join('')}
      </div>
      <div class="film-meta"><span>Isaac Sim · Blender Cycles</span>
        <small>${t('Reference runs use assisted carrying. Each chapter starts in a separate scene.', '参考演示使用辅助持物，每章从独立场景开始。')}</small>
      </div>
    </div>
    </div>`;
  const q=s=>element.querySelector(s);
  const video=q('.mt-shot video'), slider=q('input'), rate=q('.film-speed select'), log=q('.skill-log div');
  const menu=q('.chapter-select select'), strip=q('.chapter-strip');
  let index=-1, step=-1, enabled=false, paused=false, blocked=false, ended=false, dragging=false;
  const note=q('.mt-toggle');
  const tree = dinnerTree(q('.opening-screen'), rows, still, scene, jump);
  const wall=q('.room-wall'), replay=q('.dinner'), enter=q('.enter-dinner');
  let watching=false;
  // A short sticky section lets a single scroll bring in the full player.
  // Leave wheel, touch, keyboard scrolling and history restoration to the browser.
  function reveal(show) {
    if (watching===show) return;
    watching=show;
    replay.inert=!show;
    enter.inert=show;
    element.classList.toggle('watching',show);
    sync(enabled,paused);
  }
  function onScroll() {
    if (!element.hidden && !document.fullscreenElement) reveal(scrollY>6);
  }
  function showReplay() {
    const stage=element.parentElement;
    const distance=stage.offsetHeight-element.offsetHeight;
    window.scrollTo({top:stage.getBoundingClientRect().top+scrollY+distance,behavior:'instant'});
    reveal(true);
  }
  enter.onclick=event=>{
    showReplay();
    if (event.detail===0) menu.focus({preventScroll:true});
  };
  addEventListener('scroll',onScroll,{passive:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const portrait=matchMedia('(orientation: portrait)');
  function wallAsset(ext) {
    return home + 'chapters/rooms' + (portrait.matches ? '-mobile' : '') + '.' + ext + '?v=wall-64';
  }
  function setPoster() {
    wall.poster=wallAsset('webp');
    wall.parentElement.style.setProperty('--wall-poster', 'url("' + wall.poster + '")');
  }
  setPoster();
  portrait.addEventListener('change', () => {
    setPoster();
    if (wall.hasAttribute('src')) {
      wall.removeAttribute('src');
      wall.load();
    }
    syncWall();
  });
  function syncWall() {
    if (!enabled || paused || (watching && (video.paused || dragging)) || reduced.matches || navigator.connection?.saveData) {
      wall.pause();
      return;
    }
    if (!wall.src) wall.src=wallAsset('mp4');
    if (wall.paused) wall.play().catch(()=>{}); // Keep the poster if autoplay is blocked.
  }
  reduced.addEventListener('change',syncWall);
  video.addEventListener('playing',syncWall);
  video.addEventListener('pause',syncWall);
  video.addEventListener('ended',syncWall);
  const label=()=> {
    note.innerHTML='<span class="'+(video.paused?'play':'pause')+'"></span>';
    note.setAttribute('aria-label',video.paused?t('Play','播放'):t('Pause','暂停'));
  };
  function sync(active,hold) {
    enabled=active; paused=hold;
    if (!watching || !enabled || paused || dragging || ended || blocked) { video.pause(); syncWall(); }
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
    q('.film-time').style.setProperty('--progress',100*now/total+'%');
    const n=at(row.steps,video.currentTime);
    if(n===step)return;
    step=n;
    tree(index,step);
    const action=row.steps[step].skill;
    q('.mt-action').textContent=action;
    q('.skill-log summary').setAttribute('aria-label',t('Skill sequence','技能序列')+' · '+action+' · '+(step+1)+' / '+row.steps.length);
    [...log.children].forEach((button,i)=>button.setAttribute('aria-current',String(i===step)));
    if(q('.skill-log').open) centerStep();
  }
  function centerStep() {
    const button=log.children[step];
    if(!button)return;
    log.scrollTop=button.offsetTop-(log.clientHeight-button.offsetHeight)/2;
  }
  function load(i,offset=0) {
    ended=false;blocked=false;step=-1;
    tip.hidden=true;
    const row=rows[i];
    if(i!==index) {
      index=i;
      video.poster=src(row)+'.webp?v=audit-5';
      video.src=src(row)+'.mp4?v=audit-5';
      video.defaultPlaybackRate=video.playbackRate=Number(rate.value);
      q('.chapter-node').textContent=name(row);
      q('.mt-motion').textContent=pad(i+1)+' / '+rows.length;
      q('.reason').textContent=notes[id(row)];
      menu.value=String(i);
      q('.back-run').disabled=i===0;
      q('.next-run').disabled=i===rows.length-1;
      [...strip.children].forEach((button,j)=>button.setAttribute('aria-current',String(i===j)));
      log.replaceChildren(...row.steps.map((s,j)=>{
        const b=document.createElement('button');
        b.innerHTML='<i class="step-still" aria-hidden="true"></i><time>'+clock(row.start+s.start)+'</time><span>'+s.skill+'</span>';
        b.firstElementChild.style.backgroundPosition=still(row.firstAction+j);
        b.onclick=()=>{
          load(i,s.start+.01);
          list.open=false;
          list.querySelector('summary').focus({preventScroll:true});
        };
        return b;
      }));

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
  q('.film-ticks').innerHTML=rows.slice(1).map(r=>`<i style="left:${100*r.start/total}%"></i>`).join('');
  rows.forEach((r,i)=>{
    menu.add(new Option(pad(i+1)+' · '+name(r),i));
    strip.children[i].onclick=()=>load(i);
  });
  menu.onchange=()=>load(Number(menu.value));
  const list=q('.skill-log');
  list.ontoggle=()=>{if(list.open)centerStep();};
  element.addEventListener('pointerdown',e=>{if(!list.contains(e.target))list.open=false;});
  list.onkeydown=e=>{if(e.key==='Escape'){list.open=false;list.querySelector('summary').focus();}};
  q('.mt-watch').onclick=nextFallback;
  q('.back-run').onclick=()=>load(index-1);
  q('.next-run').onclick=()=>load(index+1);
  q('.mt-reset').onclick=()=>load(0);
  rate.value='4';
  rate.onchange=()=>{
    q('.film-speed span').textContent=rate.value+'×';
    video.defaultPlaybackRate=video.playbackRate=Number(rate.value);
  };
  rate.onchange();
  const tip=q('output');
  function preview(sec) {
    const row=rows[at(rows,sec)];
    const action=at(row.steps,sec-row.start);
    tip.firstElementChild.style.backgroundPosition=still(row.firstAction+action);
    tip.lastElementChild.textContent=clock(sec)+' · '+row.steps[action].skill;
    tip.style.left=Math.max(0,Math.min(100,sec/total*100))+'%';
    tip.hidden=false;
  }
  slider.onpointermove=e=>{
    if(dragging || e.pointerType!=='mouse')return;
    const box=slider.getBoundingClientRect();
    preview(Math.max(0,Math.min(total,(e.clientX-box.left)/box.width*total)));
  };
  slider.onpointerleave=()=>{if(!dragging)tip.hidden=true;};
  slider.oninput=()=>{
    dragging=true;video.pause();
    const sec=Number(slider.value);
    q('.mt-clock').textContent=clock(sec)+' / '+clock(total);
    q('.film-time').style.setProperty('--progress',100*sec/total+'%');
    preview(sec);
  };
  slider.onchange=()=>{dragging=false;tip.hidden=true;jump(Number(slider.value));};
  slider.onpointercancel=()=>{dragging=false;tip.hidden=true;tick();sync(enabled,paused);};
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
    if (hash.startsWith('#tree-m12') || hash==='#mission-m12') showReplay();
    else onScroll();
    jump(match?Math.min(total,Number(match[1])):target?.start??0);
    label();
  }
  return { element, open, sync, permalink:()=>watching ? '#tree-m12/dinner/'+Math.floor(rows[index].start+video.currentTime) : '#overview' };
}
