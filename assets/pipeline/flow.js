// The diagram is live HTML. Only the left-hand replay is a video.
// Each excerpt lasts four seconds. Camera inputs and skills are aligned to their recorded turns.
class StellaFlow extends HTMLElement {
  connectedCallback() {
    if(this.shadowRoot) return;
    const root=this.attachShadow({mode:'open'});
    const cn=document.documentElement.lang.startsWith('zh');
    const t=(en,zh)=>cn?zh:en;
    const asset=path=>this.dataset.assets+'../'+path;
    const still=(run,turn)=>asset('pipeline/live/'+run+'-'+turn+'.webp');
    const plans=[
      {run:'snack',goal:t('Deliver a snack','送点心'),first:13,steps:['pick','navigate','place'],notes:[
        t('Pick up the apple on the dining table.','拿起餐桌上的苹果。'),
        t('Carry the apple to the study.','把苹果带到书房。'),
        t('Set it down beside the notebook.','把苹果放在笔记本旁。')]},
      {run:'fridge',goal:t('Store leftovers','冷藏剩菜'),first:36,steps:['navigate','place','close'],notes:[
        t('Move around the open fridge door.','绕到打开的冰箱门前。'),
        t('Place the container on an empty shelf.','把保鲜盒放在空架上。'),
        t('Close the fridge door.','关上冰箱门。')]},
      {run:'stack',goal:t('Stack blocks','叠积木'),first:5,steps:['pick','navigate','stack'],notes:[
        t('Pick up the patterned block.','拿起带图案的积木。'),
        t('Move to the block with a star.','移动到星形图案的积木旁。'),
        t('Stack one block on the other.','把积木叠在另一块上。')]},
      {run:'wipe',goal:t('Wipe a counter','擦台面'),first:3,steps:['pick','wipe','place'],notes:[
        t('Pick up the sponge by the edge.','拿起台面边的海绵。'),
        t('Wipe the open area of the counter.','擦拭台面空出来的部分。'),
        t('Set the sponge back down.','放回海绵。')]},
      {run:'plate',goal:t('Cover a pot','盖汤锅'),first:39,steps:['expose','pick','cover'],notes:[
        t('Slide the plate to expose the rim.','移动盘子，让盘沿露出来。'),
        t('Grip the plate by its rim.','夹住盘沿，提起盘子。'),
        t('Use the plate in place of a lid.','用盘子代替锅盖。')]}
    ];
    const rail=(type,label)=>`<div class="rail ${type}">
      <span>${label}</span>
      <svg viewBox="0 0 240 46" aria-hidden="true">
        <path d="M3 42C58 -4 182 -4 237 42" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M219 38L238 43L231 25Z" fill="currentColor"/>
        <path class="trail" d="M3 42C58 -4 182 -4 237 42" pathLength="100" stroke-dasharray="16 110" fill="none" stroke-linecap="round" stroke-width="4" stroke="currentColor"/>
        <circle r="6" stroke="#fffcf4" stroke-width="2" fill="currentColor"/>
      </svg></div>`;
    const playback=`<button class="play" type="button"><svg viewBox="0 0 16 16" aria-hidden="true"><path/></svg><span></span></button>`;
    const tasks=()=>`<div class="switcher">
      <select aria-label="${t('Select a replay','选择任务回放')}">
        ${plans.map((p,i)=>`<option value="${i}">${p.goal}</option>`).join('')}
      </select>
      ${playback}
    </div>`;
    const reasoning=()=>`<div class="adapt">
      <h4>${t('Task-level adaptation','任务层适应')}</h4>
      <div class="options">
        <div><svg viewBox="0 0 80 44" aria-hidden="true">
          <path d="M7 27Q20 21 33 27L30 32H10Z" fill="#efd7b3"/><path d="M12 24Q20 12 28 24M20 18V14M17 14H23"/>
          <path d="M37 24H48M44 20L48 24L44 28"/>
          <ellipse cx="63" cy="26" rx="13" ry="6" fill="#b1d4c8"/><ellipse cx="63" cy="25" rx="8" ry="3" fill="#fffaf2"/>
        </svg>${t('Object','物品')}</div>
        <div><svg viewBox="0 0 80 44" aria-hidden="true">
          <path d="M8 32H22C40 32 14 12 34 12H43" stroke-dasharray="3 4"/>
          <circle cx="9" cy="32" r="4" fill="#edb85f"/>
          <path d="M66 16C66 24 55 35 55 35S44 24 44 16a11 11 0 1 1 22 0Z" fill="#b1d4c8"/><circle cx="55" cy="16" r="4" fill="#fffaf2"/>
        </svg>${t('Destination','目的地')}</div>
        <div><svg viewBox="0 0 80 44" aria-hidden="true">
          <path d="M11 22H22Q26 22 26 17V15Q26 10 31 10H63M26 18V29Q26 34 31 34H66M61 29L66 34L61 39"/>
          <rect x="5" y="17" width="10" height="10" rx="2" fill="#efd7b3"/><circle cx="44" cy="34" r="5" fill="#b1d4c8"/><path d="M58 5L68 15M68 5L58 15" stroke="#a34c23"/>
        </svg>${t('Procedure','操作流程')}</div>
      </div></div>`;
    const recovery=()=>`<h4>${t('Action-level recovery','动作层恢复')}</h4>
      <svg class="recovery" viewBox="0 0 348 154" role="img" aria-label="${t('The VLM judges whether the next skill is feasible. If blocked, it chooses a recovery skill and checks the next observation before deciding again.','VLM 根据观察判断能否执行下一步。如果受阻，它选择恢复技能，再根据新观察重新判断。')}">
        <g stroke-width="2.4" stroke-linejoin="round" fill="none">
          <rect x="2" y="28" width="138" height="68" rx="11" fill="#faead8" stroke="#b26030"/>
          <path d="M140 62H155Q165 62 165 52V34Q165 24 175 24H228" stroke="#17685f"/>
          <path d="M155 62Q165 62 165 72V85Q165 95 175 95H228" stroke="#af5820"/>
          <rect x="232" y="5" width="114" height="38" rx="8" fill="#e0f0e9" stroke="#17685f"/>
          <rect x="232" y="76" width="114" height="38" rx="8" fill="#fff2d9" stroke="#af5820"/>
          <path d="M289 114V127Q289 140 276 140H83Q71 140 71 127V101" stroke="#17685f" stroke-dasharray="4 3"/>
        </g>
        <path d="M219 18L230 24L219 30ZM65 108L71 97L77 108Z" fill="#17685f"/>
        <path d="M219 89L230 95L219 101Z" fill="#af5820"/>
        <rect x="107" y="127" width="145" height="24" fill="#fcfaf3"/>
        <g font-size="16" font-weight="600" text-anchor="middle">
          <text x="71" y="53" font-size="18" font-weight="750" fill="#9d471d">VLM</text>
          <text x="71" y="77" fill="#152f32">${t('Skill feasible?','能直接执行吗？')}</text>
          <text x="194" y="16" font-size="14" fill="#17685f">${t('Yes','能')}</text>
          <text x="194" y="87" font-size="14" fill="#9d471d">${t('No','不能')}</text>
          <text x="289" y="30" font-size="15" fill="#16554e">${t('Planned skill','原定技能')}</text>
          <text x="289" y="101" font-size="15" fill="#934615">${t('Recovery skill','恢复技能')}</text>
          <text x="180" y="145" font-size="15" fill="#17685f">${t('New observation','重新观察')}</text>
        </g>
      </svg>`;
    root.innerHTML=`<style>
      :host{display:block;container-type:inline-size;--ink:#122f32;--sea:#00665e;--ochre:#a0491d;--line:#cccec0;--gold:#e4a11e;--paper:#fcfaf3;color:var(--ink)}
      *{box-sizing:border-box}
      button{font:inherit;background:none;border:none;color:inherit;cursor:pointer;padding:0}
      button:focus-visible{outline:3px solid #2b6c90;outline-offset:3px}
      [hidden]{display:none!important}
      img,video,svg{display:block;width:100%}
      .sheet{font:500 1.48cqw/1.26 "Outfit",system-ui,sans-serif;letter-spacing:0;background:var(--paper);padding:0 2.05cqw 2cqw;border:1px solid #deded2;border-radius:12px;overflow:hidden}
      .brand{display:flex;justify-content:center;align-items:center;gap:.32em;padding-top:1.35cqw;font-size:2.7cqw;line-height:1.15;font-weight:730;letter-spacing:-.02em}
      .brand:before,.brand:after{content:'';height:1px;background:var(--line);flex:1}
      .brand:before{margin-right:.28em}
      .brand:after{margin-left:.28em}
      .brand svg{width:1em;color:#dd9809}
      .play{display:flex;align-items:center;justify-content:center;gap:.55em;border:1px solid #b1bdb1;border-radius:20px;padding:.4em .85em;font-size:1.32cqw;min-width:7em}
      .play:hover{background:#eceee3}
      .play svg{width:1em;fill:currentColor}
      .main{display:grid;grid-template-columns:37% 26% 37%;margin:1.6cqw 0 2cqw}
      h3,h4{margin:0;font-size:2.13cqw;line-height:1.2;letter-spacing:-.02em;font-weight:680}
      h3{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:1cqw}
      h3 small{font-size:1.28cqw;font-weight:550;letter-spacing:0}
      .sim h3,.rail.obs{color:var(--sea)}
      .rail.call{color:var(--ochre)}
      .screen{position:relative;aspect-ratio:16/9;background:#e1e5d9;overflow:hidden;border-radius:5px}
      .screen video,.screen img{position:absolute;height:100%;object-fit:cover;inset:0}
      .screen b{position:absolute;bottom:0;left:0;font:550 1.22cqw/1.4 system-ui;color:white;padding:.25em .7em;background:#072f32d9;border-top-right-radius:5px}
      .views{display:grid;grid-template-columns:repeat(3,1fr);gap:.52cqw;margin-top:.62cqw;text-align:center;font-size:1.25cqw;color:#295457}
      .views img{aspect-ratio:1.6;object-fit:cover;border-radius:3px;margin-bottom:.4em}
      .bridge{padding:3.8cqw 1.2cqw 2.2cqw;display:flex;flex-direction:column;justify-content:space-between;text-align:center}
      .rail path:not(.trail){vector-effect:non-scaling-stroke}.rail{font-weight:650;font-size:1.45cqw}
      .call{display:flex;flex-direction:column-reverse}
      .call svg{transform:rotate(180deg)}
      .environment{width:79%;margin:.48cqw auto}
      .environment img{aspect-ratio:240/154}
      .home-label{margin-top:.48cqw;font-size:1.57cqw;font-weight:650}
      .trace{display:flex;align-items:center;justify-content:space-between;margin:1cqw 0 .75cqw;gap:.32em}
      .trace button,.skills span{font:600 1.32cqw/1.3 ui-monospace,monospace}
      .trace button{position:relative;color:#304b48;padding:.55em .15em;flex:1;min-width:0;border-radius:4px;overflow:hidden;background:#e7e9df}
      .trace button:hover{box-shadow:0 0 0 1px var(--sea)}
      .trace button[aria-current=true]{color:white;background:#164a48}
      .trace button[aria-current=true]:after{content:"";position:absolute;bottom:0;left:0;right:0;height:3px;transform-origin:left;transform:scaleX(var(--elapsed));background:#ffbe3f}
      .note{font-size:1.4cqw;line-height:1.35;color:var(--sea)}
      .foot{display:grid;grid-template-columns:61% 39%;border-top:1px solid #a4b6ab;padding-top:1.5cqw}
      .foot>div+div{border-left:1px solid var(--line);padding-left:1.6cqw}
      .foot>div:not(:last-child){padding-right:1.6cqw}
      h4{font-size:1.86cqw;margin-bottom:1cqw}
      .skills{display:grid;grid-template-columns:repeat(8,1fr);gap:.44cqw}
      .skills>div{background:#f1eee7;overflow:hidden;border-radius:3px}
      .skills img{aspect-ratio:1.18;object-fit:cover}
      .skills span{display:block;color:white;text-align:center;font-size:1.06cqw;letter-spacing:-.04em;background:#385956;padding:.13em}
      .skills .active span{background:#9e471f}
      .skills .active{outline:2px solid #b5592a;outline-offset:-1px}
      .switcher{position:absolute;bottom:0;right:0;display:flex;align-items:stretch;gap:1px;color:#fff}
      .switcher select,.switcher .play{background:#0a3639e8;color:inherit;border:0;cursor:pointer;padding:.42em .65em;font:550 1.16cqw/1.35 system-ui}
      .switcher select{border-top-left-radius:5px;min-width:0}
      .switcher .play{border-radius:0;min-width:2.5em}
      .switcher .play span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
      .switcher button:focus-visible,.switcher select:focus-visible{outline:2px solid #ffc64f;outline-offset:-2px}
      .switcher button:hover,.switcher select:hover{background:#005850}
      .tests h3{color:var(--ochre)}
      .tests h4{font-size:1.65cqw}
      .adapt{padding:.92cqw 0 1.08cqw;margin:0 0 1.04cqw;border-block:1px solid #decfba}
      .options{display:flex;text-align:center;font-size:1.3cqw;font-weight:600}
      .options div{width:33.3%}
      .options svg{width:68%;margin:0 auto .24em;stroke:#15524e;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;fill:none}
      .recovery{width:91%;margin:0 auto}
      @container(max-width:760px){
        .sheet{font-size:15px;padding:0 3cqw 4cqw}
        .main,.foot{display:block;margin:0;padding:0}
        .sim,.tests,.foot>div{padding:16px 0!important}
        .foot>div+div{border-left:0;border-top:1px solid var(--line)}
        h3,h4{font-size:20px;margin-bottom:10px}
        .screen b,h3 small,.views,.rail,.trace button{font-size:clamp(12px,3.6cqw,15px)}
        .views{gap:5px;margin-top:5px}
        .bridge{padding:5px 0;display:grid;grid-template-columns:29% 42% 29%;align-items:center;border-block:1px solid var(--line)}
        .obs svg,.call svg{width:42px;margin:12px auto 0;height:26px;transform:rotate(90deg)}
        .call svg{transform:rotate(-90deg)}
        .call{flex-direction:column}
        .environment{width:min(92%,185px)}.home-label{font-size:clamp(11px,3.35cqw,17px);margin-top:4px}
        .brand{font-size:clamp(20px,5.4cqw,27px);padding-top:16px}
        .switcher select,.switcher .play{font-size:12px;min-height:32px}
        .tests h4,.foot h4{font-size:18px}
        .recovery{max-width:390px;width:100%}
        .adapt{padding:12px 0;margin:12px 0}
        .options{font-size:14px}
        .options svg{max-width:88px}
        .skills{grid-template-columns:repeat(4,1fr);gap:5px}
        .skills span{font-size:clamp(11px,3cqw,16px)}
        .trace{margin:12px 0}
        .note{font-size:15px}
      }
    </style>
    <div class="sheet">
      <div class="brand"><svg aria-hidden="true" viewBox="0 0 40 40"><path fill="currentColor" d="M20 0L23 14L34 6L26 17L40 20L26 23L34 34L23 26L20 40L17 26L6 34L14 23L0 20L14 17L6 6L17 14Z"/></svg><span>${t('STELLA Benchmark','STELLA 评测基准')}</span></div>
      <div class="main">
        <div class="sim">
          <h3>${t('Benchmark tasks','评测任务')}<small>Isaac Sim</small></h3>
          <div class="screen">
            <img alt="" loading="lazy">
            <video playsinline muted loop preload="none" aria-label="${t('Selected robot actions replayed in Cycles','Cycles 重演选取的机器人动作')}"></video>
            ${tasks()}
            <b>${t('Cycles replay','Cycles 重演')}</b>
          </div>
          <div class="views">${[t('Head','头部相机'),t('Left wrist','左腕相机'),t('Right wrist','右腕相机')].map(v=>`<div><img loading="lazy" alt="${v}">${v}</div>`).join('')}</div>
        </div>
        <div class="bridge">
          ${rail('obs',t('Visual feedback','视觉反馈'))}
          <div class="environment">
            <img loading="lazy" src="${asset('pipeline/environment.svg')}" alt="${t('Illustrative home floor plan','住宅平面示意图')}">
            <div class="home-label">${t('Simulated Homes','仿真住宅')}</div>
          </div>
          ${rail('call',t('Skill + inputs','技能与参数'))}
        </div>
        <div class="tests">
          <h3>${t('What STELLA tests','STELLA 考查什么')}</h3>
          ${reasoning()}
          ${recovery()}
        </div>
      </div>
      <div class="foot">
        <div>
          <h4>${t('43 executable skills','43 个可执行技能')}</h4>
          <div class="skills">${['pick','navigate','place','wipe','stack','cover','expose','close'].map(k=>`<div data-skill="${k}"><img alt="" loading="lazy" src="${asset('home/skills/'+k+'.webp')}"><span>${k}</span></div>`).join('')}</div>
        </div>
        <div>
          <h4>${t('Recorded skill sequence','实测技能序列')}</h4>
          <div class="trace" role="group" aria-label="${t('Jump to an action','跳到对应动作')}"><button></button>→<button></button>→<button></button></div>
          <div class="note"></div>
        </div>
      </div>
    </div>`;
    const find=s=>root.querySelector(s);
    const all=s=>Array.from(root.querySelectorAll(s));
    const film=find('video'), control=find('.play'), trace=all('.trace button');
    const sensors=all('.views img');
    const rails=all('.rail svg').map(svg=>{
      const path=svg.querySelector('path');
      return {path,dot:svg.querySelector('circle'),trail:svg.querySelector('.trail'),length:path.getTotalLength()};
    });
    let index=-1, frame, pos=0, blocked=true, paused=this.hasAttribute('paused'), fallback=false;
    function render(time) {
      const k=Math.max(0,Math.min(plans.length*3-1,Math.floor(time/4))), branch=Math.floor(k/3), i=k%3;
      if(index!==k){
        const plan=plans[branch], turn=plan.first+i;
        if(Math.floor(index/3)!==branch){
          find('select').value=String(branch);
          trace.forEach((btn,n)=>btn.textContent=plan.steps[n]);
        }
        index=k;
        find('.screen img').src=still(plan.run,turn);
        sensors.forEach((img,n)=>img.src=asset('paired/'+plan.run+'/'+turn+'-'+n+'.webp'));
        trace.forEach((btn,n)=>btn.setAttribute('aria-current',String(i===n)));
        find('.note').textContent=plan.notes[i];
        all('[data-skill]').forEach(el=>el.classList.toggle('active',el.dataset.skill===plan.steps[i]));
      }
      const fraction=(time-k*4)/4;
      trace[i].style.setProperty('--elapsed',fraction);
      rails.forEach(({path,dot,trail,length},n)=>{
        const p=Math.min(1,Math.max(0,2*fraction-n));
        const point=path.getPointAtLength(length*p);
        trail.setAttribute('stroke-dashoffset',16-100*p);
        trail.setAttribute('opacity',Math.min(1,(1-p)*7));
        dot.setAttribute('cx',point.x);
        dot.setAttribute('cy',point.y);
        dot.setAttribute('opacity',p>0 && p<1?1:0);
      });
    }
    function tick(){
      render(film.currentTime);
      if(!film.paused)frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      const stop=blocked||paused||fallback;
      control.disabled=blocked||fallback;
      control.hidden=fallback;
      find('.play span').textContent=stop?t('Play','播放'):t('Pause','暂停');
      find('.play path').setAttribute('d',stop?'M3 1L15 8L3 15Z':'M3 2H7V14H3ZM9 2H13V14H9Z');
      if(stop){film.pause();return;}
      if(!film.hasAttribute('src'))film.src=asset('pipeline/live/overview.mp4');
      film.play().catch(e=>{
        if(e.name==='NotAllowedError'){paused=true;sync();}
      });
      if(film.readyState)tick();
    }
    function jump(k){
      pos=k*4;
      if(film.readyState>0)film.currentTime=pos;
      render(pos);
    }
    film.onloadedmetadata=()=>{if(pos)film.currentTime=pos;};
    film.onseeked=()=>{if(film.paused)render(film.currentTime);};
    film.onplaying=()=>{cancelAnimationFrame(frame);tick();};
    film.onerror=()=>{fallback=true;film.hidden=true;sync();};
    control.onclick=()=>{paused=!paused;sync();};
    find('select').onchange=e=>jump(Number(e.target.value)*3);
    trace.forEach((b,i)=>b.onclick=()=>jump(Math.floor(index/3)*3+i));
    this.pause=()=>{paused=true;sync();};
    this.setBlocked=value=>{if(blocked!==value){blocked=value;sync();}};
    render(0);
    sync();
  }
}
customElements.define('stella-flow',StellaFlow);
