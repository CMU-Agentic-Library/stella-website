// The diagram is live HTML. Only the left-hand replay is a video.
// Each excerpt lasts four seconds. The benchmark pair and rubric are independent of the replay.
class StellaFlow extends HTMLElement {
  connectedCallback() {
    if(this.shadowRoot) return;
    const root=this.attachShadow({mode:'open'});
    const cn=document.documentElement.lang.startsWith('zh');
    const t=(en,zh)=>cn?zh:en;
    const asset=path=>this.dataset.assets+'../'+path;
    const still=(run,turn)=>asset('pipeline/live/'+run+'-'+turn+'.webp');
    const overview=this.hasAttribute('overview');
    const plans=overview?[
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
    ]:[
      {run:'plate',first:39,steps:['expose','pick','cover'],notes:[
        t('Slide the plate until the rim clears the counter.','把盘子移到台面边缘，让盘沿露出来。'),
        t('Grip the plate by its exposed rim.','夹住露出的盘沿，提起盘子。'),
        t('Lower the plate onto the pot.','把盘子放到锅口上。')]},
      {run:'lid',first:3,steps:['pick','navigate','cover'],notes:[
        t('Lift the lid by its knob.','抓住锅盖的提钮，提起锅盖。'),
        t('Carry the lid to the stove.','拿着锅盖移动到炉灶旁。'),
        t('Center the lid over the pot and release it.','把锅盖对准锅口后松开。')]}
    ];
    const rail=(type,label)=>`<div class="rail ${type}">
      <span>${label}</span>
      <svg viewBox="0 0 240 46" aria-hidden="true">
        <path d="M3 42C58 -4 182 -4 237 42" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M219 38L238 43L231 25Z" fill="currentColor"/>
        <path class="trail" d="M3 42C58 -4 182 -4 237 42" pathLength="100" stroke-dasharray="16 110" fill="none" stroke-linecap="round" stroke-width="4" stroke="currentColor"/>
        <circle r="6" stroke="#fffcf4" stroke-width="2" fill="currentColor"/>
      </svg></div>`;
    const choice=(index,condition,object)=>`<button class="choice" data-plan="${index}" aria-pressed="false">
      <span>${condition}</span><img loading="lazy" alt="" src="${asset('pipeline/'+plans[index].run+'.svg')}">
      <b>${object}</b></button>`;
    const pair=(act,title,action)=>`<div>
      <div class="crop"><img loading="lazy" src="${asset('home/pairs/t15/no_lid'+(act?'_act':'')+'/2_find_plate_counter_a.webp')}" alt="${title}">
        <svg viewBox="0 0 100 65" aria-hidden="true"><path d="M29 55L36 45L33 44L41 40L41 49L38 47L31 57Z" fill="#ffc746" stroke="#1d3d3e" stroke-width="1"/></svg>
      </div><span>${title}</span><code>${action}</code></div>`;
    const playback=`<button class="play" type="button"><svg viewBox="0 0 16 16" aria-hidden="true"><path/></svg><span></span></button>`;
    const tasks=()=>`<div class="switcher">
      <select aria-label="${t('Select a replay','选择任务回放')}">
        ${plans.map((p,i)=>`<option value="${i}">${p.goal}</option>`).join('')}
      </select>
      ${playback}
    </div>`;
    const reasoning=()=>`<div class="adapt">
      <h4>${t('Task-level adaptation','任务层适应')}</h4>
      <p>${t('Same goal, different plan.','目标不变，方案可调。')}</p>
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
      </div></div>
      <div class="select-skill">${t('Choose a skill, observe the result and replan.','选择技能，观察结果，调整计划。')}</div>`;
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
    const scoring=()=>`<h4>${t('Feasibility-aware scoring','按场景可行性评分')}</h4>
      <p class="explain">${t('Full credit for the best feasible outcome.','当前场景下的最佳可行结果得满分。')}</p>
      <div class="tiers">${['1.0','0.6','0.3','0'].map((v,i)=>`<div><b>${v}</b>${[t('Best','最佳'),t('Good','良好'),t('Acceptable','可接受'),t('Failed','失败')][i]}</div>`).join('')}</div>`;
    root.innerHTML=`<style>
      :host{display:block;container-type:inline-size;--ink:#122f32;--sea:#00665e;--ochre:#a0491d;--line:#cccec0;--gold:#e4a11e;--paper:#fcfaf3;color:var(--ink)}
      *{box-sizing:border-box}
      button{font:inherit;background:none;border:none;color:inherit;cursor:pointer;padding:0}
      button:focus-visible{outline:3px solid #2b6c90;outline-offset:3px}
      [hidden]{display:none!important}
      img,video,svg{display:block;width:100%}
      .sheet{font:500 1.48cqw/1.26 "Outfit",system-ui,sans-serif;letter-spacing:0;background:var(--paper);padding:0 2.05cqw 2cqw;border:1px solid #deded2;border-radius:12px;overflow:hidden}
      .mast{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:1.4cqw 0;border-bottom:1px solid var(--line)}
      .brand{display:flex;align-items:center;font-weight:750;gap:.32em}
      .brand svg{width:1em;color:#dd9809}
      q{font:italic 2.45cqw/1.26 Georgia,serif;text-align:center}
      .play{display:flex;align-items:center;justify-content:center;gap:.55em;border:1px solid #b1bdb1;border-radius:20px;padding:.4em .85em;font-size:1.32cqw;min-width:7em}
      .play:hover{background:#eceee3}
      .play svg{width:1em;fill:currentColor}
      .main{display:grid;grid-template-columns:37% 26% 37%;margin:1.6cqw 0 2cqw}
      h3,h4{margin:0;font-size:2.13cqw;line-height:1.2;letter-spacing:-.02em;font-weight:680}
      h3{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:1cqw}
      h3 small{font-size:1.28cqw;font-weight:550;letter-spacing:0}
      .sim h3,.rail.obs{color:var(--sea)}
      .agent h3,.rail.call{color:var(--ochre)}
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
      .environment .brand{justify-content:center;margin-top:.38cqw;font-size:1.81cqw;letter-spacing:.045em}
      .goal{display:flex;align-items:center;gap:.45em;font-size:1.62cqw;font-weight:650}
      .goal svg{width:1.18em;color:var(--sea)}
      .decision{font-size:1.33cqw;line-height:1.2;text-align:center;color:var(--ochre);font-weight:600;margin-bottom:.22em}
      .fork{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:1.2cqw;padding-top:2.2cqw}
      .fork>svg{position:absolute;top:0;height:2.1cqw}
      .fork path{fill:none;stroke:#c5c7bb;stroke-width:2}
      .fork path.lit{stroke:var(--ochre);stroke-width:3}
      .choice{border-radius:5px;line-height:1.24;color:#526464;padding:.4cqw}
      .choice span{font-size:1.35cqw}
      .choice img{aspect-ratio:1.86;object-fit:cover;margin:.38em 0;border-radius:3px}
      .choice b{display:block;font-size:1.65cqw;font-weight:650}
      .choice:hover,.choice[aria-pressed=true]{background:#f9e9d4;color:#893913}
      .choice[aria-pressed=true]{box-shadow:0 0 0 1.5px #b95e27}
      .trace{display:flex;align-items:center;justify-content:space-between;margin:1.6cqw 0 1cqw;gap:.32em}
      code,.trace button,.skills span{font:600 1.32cqw/1.3 ui-monospace,monospace}
      .trace button{position:relative;color:#304b48;padding:.55em .15em;flex:1;min-width:0;border-radius:4px;overflow:hidden;background:#e7e9df}
      .trace button:hover{box-shadow:0 0 0 1px var(--sea)}
      .trace button[aria-current=true]{color:white;background:#164a48}
      .trace button[aria-current=true]:after{content:"";position:absolute;bottom:0;left:0;right:0;height:3px;transform-origin:left;transform:scaleX(var(--elapsed));background:#ffbe3f}
      .note{font-size:1.4cqw;line-height:1.35;min-height:2.35em}
      .outcome{font-size:1.25cqw;color:var(--sea);font-weight:650}
      @container(max-width:760px){.outcome{font-size:13px;margin-top:7px}}
      .foot{display:grid;grid-template-columns:30% 38% 32%;border-top:1px solid #a4b6ab;padding-top:1.5cqw}
      .foot>div+div{border-left:1px solid var(--line);padding-left:1.6cqw}
      .foot>div:not(:last-child){padding-right:1.6cqw}
      h4{font-size:1.86cqw;margin-bottom:1cqw}
      .skills{display:grid;grid-template-columns:repeat(3,1fr);gap:.5cqw}
      .skills>div{background:#f1eee7;overflow:hidden;border-radius:3px}
      .skills img{aspect-ratio:1.63;object-fit:cover}
      .skills span{display:block;color:white;text-align:center;font-size:1.13cqw;background:#385956;padding:.13em}
      .skills .active span{background:#9e471f}
      .skills .active{outline:2px solid #b5592a;outline-offset:-1px}
      .pair{display:grid;grid-template-columns:1fr 1fr;gap:1cqw;text-align:center}
      .crop{position:relative;overflow:hidden;border-radius:3px}
      .crop img{aspect-ratio:100/65;object-fit:cover;transform:scale(1.28)}
      .crop svg{position:absolute;inset:0}
      .pair span,.pair code{display:block;font-size:1.29cqw;margin-top:.4em}
      .pair code{color:var(--sea)}
      .score-intro{display:flex;align-items:center;gap:1em;text-align:left;line-height:1.25;font-weight:600}
      .score-intro img{width:44%;aspect-ratio:1.65;object-fit:cover;border-radius:3px}
      .row{display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding:.62em .2em;font-size:1.32cqw}
      .row:first-of-type{margin-top:.8em}
      .row.mark{background:#e4efe6;color:#144e47}
      .row b{font-weight:650}
      .kicker{text-transform:uppercase;letter-spacing:.08em;font-weight:650;font-size:1.05cqw;color:var(--sea);margin:0 0 .47em}
      @container(max-width:760px){
        .sheet{font-size:15px;padding:0 3cqw 4cqw}
        .mast{display:grid;grid-template-columns:auto auto;gap:10px;padding:13px 0}
        .goal{font-size:16px}.play{font-size:13px;justify-self:end}
        q{grid-row:2;grid-column:1/-1;font-size:clamp(17px,4.9cqw,23px);text-align:left}
        .main,.foot{display:block;margin:0;padding:0}
        .sim,.agent,.foot>div{padding:16px 0!important}
        .foot>div+div{border-left:0;border-top:1px solid var(--line)}
        h3,h4{font-size:20px;margin-bottom:10px}
        .screen b,h3 small,.views,.rail,.pair span,.pair code,.skills span,.choice span,.trace button,.row{font-size:clamp(12px,3.6cqw,15px)}
        .views,.skills{gap:5px;margin-top:5px}
        .bridge{padding:5px 0;display:grid;grid-template-columns:29% 42% 29%;align-items:center;border-block:1px solid var(--line)}
        .obs svg{transform:rotate(90deg);width:42px;margin:12px auto 0;height:26px}
        .call svg{transform:rotate(-90deg);width:42px;margin:12px auto 0;height:26px}
        .call{flex-direction:column}
        .environment{width:min(92%,185px)}.environment .brand{font-size:clamp(13px,3.9cqw,18px);margin-top:4px}
        .decision{font-size:14px}.choice{padding:4px}.choice b,.note{font-size:15px}.fork{gap:12px;padding-top:21px}.fork>svg{height:19px}
        .trace{margin:16px 0 10px}.note{min-height:0}.kicker{font-size:11px}
        .pair{gap:10px}
      }
      .switcher{position:absolute;bottom:0;right:0;display:flex;align-items:stretch;gap:1px;color:#fff}
      .switcher select,.switcher .play{background:#0a3639e8;color:inherit;border:0;cursor:pointer;padding:.42em .65em;font:550 1.16cqw/1.35 system-ui}
      .switcher select{border-top-left-radius:5px;min-width:0}
      .switcher .play{border-radius:0;min-width:2.5em}
      .switcher .play span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
      .switcher button:focus-visible,.switcher select:focus-visible{outline:2px solid #ffc64f;outline-offset:-2px}
      .switcher button:hover,.switcher select:hover{background:#005850}
      .overview .agent h3{margin-bottom:1.3cqw}
      .adapt{padding:.8cqw 0 1cqw;border-block:1px solid #decfba}
      .adapt h4{margin-bottom:.25em;font-size:1.68cqw}
      .adapt p,.select-skill,.explain{font-size:1.36cqw;margin:0;line-height:1.35;color:#39504e}
      .options{display:flex;justify-content:space-between;text-align:center;margin-top:.48cqw;font-size:1.3cqw;font-weight:600}
      .options div{width:33.3%}
      .options svg{width:72%;margin:0 auto .2em;stroke:#15524e;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;fill:none}
      .select-skill{margin-top:1.16cqw}
      .overview .trace{margin:1.35cqw 0 1cqw}
      .overview .note{min-height:1.4em;font-weight:600;color:var(--sea)}
      .overview .foot{grid-template-columns:32% 35% 33%}
      .overview .skills{grid-template-columns:repeat(4,1fr);gap:.45cqw}
      .overview .skills img{aspect-ratio:1.45}
      .overview .skills span{font-size:1.08cqw;letter-spacing:-.05em}
      .recovery{margin-top:.5cqw}
      .overview .explain{margin:2.25cqw 0 1.75cqw}
      .tiers{display:flex;justify-content:space-between;text-align:center;gap:.45em;margin:1.1cqw 0 1.3cqw;font-size:1.12cqw}
      .tiers div{width:25%}
      .tiers b{display:block;font-size:1.72cqw;color:white;padding:.38em 0;background:#12685b;border-radius:3px;margin-bottom:.32em}
      .tiers div:nth-child(2) b{background:#48716a}
      .tiers div:nth-child(3) b{background:#886327}
      .tiers div:nth-child(4) b{background:#685c56}
      @container(max-width:760px){
        .switcher select,.switcher .play{font-size:12px;min-height:32px}
        .overview h4{font-size:18px}
        .overview .explain{margin:12px 0}
        .recovery{max-width:390px;margin:auto}
        .adapt,.overview .agent h3{padding:8px 0}.select-skill{margin:10px 0}
        .adapt p,.select-skill,.explain,.options{font-size:14px}
        .options svg{max-width:88px}
        .tiers{font-size:13px;margin:14px 0}
        .tiers b{font-size:16px}
        .overview .skills{gap:5px}
        .overview .skills span{font-size:clamp(11px,3cqw,16px)}
        .overview .trace{margin:12px 0}
      }
    </style>
    <div class="sheet ${overview?'overview':'case'}">
      ${overview?'':`<div class="mast">
        <div class="goal"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>${t('User goal','用户目标')}</div>
        <q>${t('Cover the pot of soup on the stove.','请把炉灶上的汤锅盖好。')}</q>
        ${playback}
      </div>`}
      <div class="main">
        <div class="sim">
          <h3>${t('Robot execution','机器人执行')}<small>Isaac Sim</small></h3>
          <div class="screen">
            <img alt="" loading="lazy">
            <video playsinline muted loop preload="none" aria-label="${t('Selected robot actions replayed in Cycles','Cycles 重演选取的机器人动作')}"></video>
            ${overview?tasks():''}
            <b>${t('Cycles replay','Cycles 重演')}</b>
          </div>
          <div class="views">${[t('Head','头部相机'),t('Left wrist','左腕相机'),t('Right wrist','右腕相机')].map(v=>`<div><img loading="lazy" alt="${v}">${v}</div>`).join('')}</div>
        </div>
        <div class="bridge">
          ${rail('obs',t('Visual feedback','视觉反馈'))}
          <div class="environment">
            <img loading="lazy" src="${asset('pipeline/environment.svg')}" alt="${t('Illustrative home floor plan','住宅平面示意图')}">
            <div class="brand"><svg aria-hidden="true" viewBox="0 0 40 40"><path fill="currentColor" d="M20 0L23 14L34 6L26 17L40 20L26 23L34 34L23 26L20 40L17 26L6 34L14 23L0 20L14 17L6 6L17 14Z"/></svg>STELLA</div>
          </div>
          ${rail('call',t('Skill + inputs','技能与参数'))}
        </div>
        <div class="agent">
          <h3>${t('VLM agent','VLM 智能体')}</h3>
          ${overview?reasoning():`<div class="decision">${t('Task-level adaptation','任务层适应')}</div>
          <div class="fork" role="group" aria-label="${t('Switch between runs','切换实验')}">
            <svg viewBox="0 0 360 24" preserveAspectRatio="none" aria-hidden="true">
              <path d="M180 0V6Q180 11 175 11H92Q87 11 87 16V24"/>
              <path d="M180 0V6Q180 11 185 11H268Q273 11 273 16V24"/>
            </svg>
            ${choice(1,t('Lid available','有锅盖'),t('Use the lid','用锅盖'))}
            ${choice(0,t('Lid missing','缺锅盖'),t('Use a plate','换用盘子'))}
          </div>
          `}<div class="trace" role="group" aria-label="${t('Jump to an action','跳到对应动作')}"><button></button>→<button></button>→<button></button></div>
          <div class="note"></div><div class="outcome"></div>
        </div>
      </div>
      <div class="foot">
        <div>
          ${overview?'':`<p class="kicker">${t('Skill harness','技能接口')}</p>`}
          <h4>${t('43 executable skills','43 个可执行技能')}</h4>
          <div class="skills">${(overview?['pick','navigate','place','wipe','stack','cover','expose','close']:['pick','navigate','open','expose','wipe','cover']).map(k=>`<div data-skill="${k}"><img alt="" loading="lazy" src="${asset('home/skills/'+k+'.webp')}"><span>${k}</span></div>`).join('')}</div>
        </div>
        <div>
          ${overview?'':`<p class="kicker">${t('96 test pairs','96 对测试变体')}</p>`}
          ${overview?recovery():`<h4>${t('Action-level recovery','动作层恢复')}</h4>
          <div class="pair">${pair(false,t('Rim over the edge','盘沿外露'),'pick')}${pair(true,t('Rim on the counter','盘沿贴着台面'),'expose → pick')}</div>`}
        </div>
        <div>
          ${overview?scoring():`<p class="kicker">${t('Functional substitution','功能替换')}</p>
          <h4>${t('Feasibility-aware scoring','按场景可行性评分')}</h4>
          <div class="score-intro"><img alt="" loading="lazy" src="${still('plate',41)}">${t('If a plate covers the pot','用盘子盖锅')}</div>
          <div class="rules">
            <div data-case="1" class="row">${t('Lid available','有锅盖')}<b>${t('Partial credit','部分得分')}</b></div>
            <div data-case="0" class="row mark">${t('Lid missing','缺锅盖')}<b>${t('Full credit','满分')}</b></div>
          </div>`}
        </div>
      </div>
    </div>`;
    const find=s=>root.querySelector(s);
    const all=s=>Array.from(root.querySelectorAll(s));
    const film=find('video'), control=find('.play'), trace=all('.trace button');
    const forks=all('[data-plan]'), paths=all('.fork path'), sensors=all('.views img');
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
          if(overview)find('select').value=String(branch);
          forks.forEach((btn,n)=>{
            const chosen=Number(btn.dataset.plan)===branch;
            btn.setAttribute('aria-pressed',String(chosen));
            paths[n]?.classList.toggle('lit',chosen);
          });
          trace.forEach((btn,n)=>btn.textContent=plan.steps[n]);

        }
        index=k;
        find('.screen img').src=still(plan.run,turn);
        sensors.forEach((img,n)=>img.src=asset('paired/'+plan.run+'/'+turn+'-'+n+'.webp'));
        trace.forEach((btn,n)=>btn.setAttribute('aria-current',String(i===n)));
        find('.note').textContent=plan.notes[i];
        if(!overview)find('.outcome').textContent=(branch?t('Lid used','用锅盖'):t('Plate used','用盘子'))+t('  ·  Full credit in this run','  ·  本次实验满分');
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
      if(!film.hasAttribute('src'))film.src=asset(overview?'pipeline/live/overview.mp4':'pipeline/live/actions.mp4');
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
    if(overview)find('select').onchange=e=>jump(Number(e.target.value)*3);
    forks.forEach(b=>b.onclick=()=>jump(Number(b.dataset.plan)*3));
    trace.forEach((b,i)=>b.onclick=()=>jump(Math.floor(index/3)*3+i));
    this.pause=()=>{paused=true;sync();};
    this.setBlocked=value=>{if(blocked!==value){blocked=value;sync();}};
    render(0);
    sync();
  }
}
customElements.define('stella-flow',StellaFlow);
