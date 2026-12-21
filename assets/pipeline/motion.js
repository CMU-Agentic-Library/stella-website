// The interactive diagram, optional walkthrough and static figure share playback controls.
class StellaMethod extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const cn = document.documentElement.lang.startsWith('zh');
    const t = (en, zh) => cn ? zh : en;
    const shadow = this.attachShadow({mode:'open'});
    const assets = this.dataset.assets;
    const detail = this.hasAttribute('steps');
    const modes = [
      t('Case study','盖锅示例'),
      t('Video · 24s','短片 · 24 秒'),
      detail ? t('Explore steps','查看步骤') : t('Still figure','静态图'),
      t('Overview','项目总览')
    ];
    shadow.innerHTML = `
      <style>
        :host{display:block;margin:16px auto 22px;min-width:0;scroll-margin-top:78px}
        [hidden]{display:none!important}
        nav{display:flex;gap:clamp(11px,2.5vw,32px);align-items:center;margin:0 0 14px;border-bottom:1px solid #d9d7cc}
        button,a{font:inherit;font-weight:540;font-size:clamp(13px,1.2vw,17px);cursor:pointer;color:#555850;background:transparent;border:0;padding:12px 0;line-height:1.35}
        button{border-bottom:3px solid transparent;margin-bottom:-1px}
        button:hover,a:hover{color:#00685f}
        button[aria-pressed="true"]{color:#105d54;border-color:#c68a11}
        a{margin-left:auto;text-decoration:none}
        video{width:100%;height:auto;display:block;border-radius:10px;outline:1px solid #dedcd1;background:#faf8f1}
        p{font-size:clamp(15px,1.2vw,18px);line-height:1.55;max-width:74ch;margin:18px 0 10px;color:#173d39}
        small{display:block;font-size:14px;line-height:1.6;color:#5c6461}
        @media(max-width:520px){nav{justify-content:space-between;gap:4px}button{font-size:clamp(11px,3.2vw,13px)}a{display:none}}
      </style>
      <nav aria-label="${t('Method views','方法图视图')}">
        ${[3,0,1,2].map(i=>'<button type="button" data-mode="'+i+'">'+modes[i]+'</button>').join('')}
        <a download></a>
      </nav>
      <stella-flow data-assets="${assets}"></stella-flow>
      <stella-flow overview data-assets="${assets}"></stella-flow>
      <video controls muted loop playsinline preload="none" aria-label="${t('Covering a pot with a lid or a plate. Paired views illustrate why a plate may need to slide before grasping.','盖锅时选择锅盖或盘子。配对图展示何时需要先移动盘子才能抓住盘沿。')}"></video>
      <aside hidden>
        <p></p>
        <small>${t('Replays are retimed. Camera views show the inputs before each action.', '回放已变速。三路相机展示动作前的输入。')}</small>
      </aside>
      <slot></slot>`;
    const film = shadow.querySelector('video');
    const flow = shadow.querySelector('stella-flow');
    const overview = shadow.querySelector('stella-flow[overview]');
    const slot = shadow.querySelector('slot');
    const download = shadow.querySelector('a');
    const buttons = [...shadow.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let shown = false, manualPause = false, mode = -1, autoPaused = false;
    const caption = shadow.querySelector('aside p');
    const chapters = [
      t('The goal stays the same. With no lid available, the agent chooses a plate to cover the pot.', '目标始终是盖住汤锅。找不到可用的锅盖时，智能体选择用盘子代替。'),
      t('Both layouts call for a plate. If the rim is flat against the counter, the robot must slide the plate to the edge before grasping it.', '两种布局都要用盘子。盘沿贴着台面时，机器人得先把盘子挪到台边，才能夹住盘沿。'),
      t('A plate earns full credit when the lid is missing. With a usable lid nearby, the same outcome earns partial credit.', '没有锅盖时，用盘子盖锅可得满分。旁边有可用的锅盖时，同样的做法只能得到部分分数。')
    ];
    function describe() {
      if (!detail || mode===2) return;
      const text = mode===3 ? t('Switch tasks in the replay or select a skill.', '在回放画面中切换任务，点击技能跳转。') : mode===0 ? t('Choose a lid condition or select a skill to follow the agent’s actions. The scoring comparison holds the plate fixed in both scenes.', '选择有无锅盖或点击技能查看动作。评分区对照的是两种场景下用盘子盖锅的得分规则。') : chapters[Math.min(2, Math.floor(film.currentTime / 8))];
      if (caption.textContent!==text) caption.textContent=text;
    }
    film.ontimeupdate=describe;
    function sync() {
      const blocked = document.hidden || !shown || document.body.matches('.paused,.replaying') || !!document.querySelector('dialog[open]');
      overview.setBlocked(blocked || mode!==3);
      flow.setBlocked(blocked || mode!==0);
      if (mode!==1 || blocked) {
        if (!film.paused) {autoPaused=true;film.pause();}
      } else if (!manualPause) {
        if (!film.hasAttribute('src')) film.src = download.href;
        if (film.paused) film.play().catch(()=>{ /* Native controls remain available. */ });
      }
    }
    film.onplay=()=>{manualPause=false;autoPaused=false;};
    film.onpause=()=>{if(!autoPaused && !film.ended)manualPause=true;autoPaused=false;};
    film.onerror=()=>{if(mode===1) show(2);};
    function show(index) {
      if (mode===index) return;
      mode=index;
      for(const b of buttons)b.setAttribute('aria-pressed',String(Number(b.dataset.mode)===mode));
      const paper=mode===2;
      film.hidden=mode!==1;
      flow.hidden=mode!==0;
      overview.hidden=mode!==3;
      shadow.querySelector('aside').hidden=paper || !detail;
      describe();
      slot.hidden=!paper;
      download.href=assets+['STELLA-loop.mp4','STELLA-method.mp4','STELLA-overview.pdf','STELLA-overview.pdf'][mode]+'?v=decision-1';
      download.hidden=detail && (paper || mode===3);
      download.textContent=paper || mode===3?'PDF ↓':mode===0?t('Case video ↓','下载示例 ↓'):'MP4 ↓';
      if(mode===1){
        manualPause=false;
        film.poster=assets+'en.webp?v=motion-1';
        film.style.aspectRatio='16 / 9';
        if(shown || film.hasAttribute('src')) film.src=download.href;
      }
      sync();
    }
    buttons.forEach(b=>{b.onclick=()=>{
      show(Number(b.dataset.mode));
      // A compact walkthrough may replace a much taller mobile diagram.
      const top=this.getBoundingClientRect().top;
      if(top<0 || top>innerHeight-90) this.scrollIntoView({block:'start',behavior:'instant'});
    };});
    new IntersectionObserver(([entry])=>{
      shown=entry.isIntersecting;
      sync();
    }).observe(this);
    const watch = new MutationObserver(sync);
    watch.observe(document.body,{attributes:true,attributeFilter:['class']});
    document.querySelectorAll('dialog').forEach(d=>watch.observe(d,{attributes:true,attributeFilter:['open']}));
    document.addEventListener('visibilitychange',sync);
    still.addEventListener('change',()=>{if(still.matches){overview.pause();flow.pause();film.pause();}});
    const panelRequested=()=>location.hash.startsWith('#figure-') || new URLSearchParams(location.search).has('panel');
    if(detail) addEventListener('hashchange',()=>{if(panelRequested())show(2);});
    if(still.matches){overview.pause();flow.pause();}
    show(panelRequested() ? 2 : 3);
  }
}
customElements.define('stella-method',StellaMethod);
