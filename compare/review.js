const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const en = params.get('lang') === 'en';
const t = (zh, english) => en ? english : zh;
const root = en ? '../' : '../zh/';
const nameOf = r => r.subject[Number(en)];
const train = r => r.task.startsWith('N');
const source = r => root + (train(r) ? 'training/' : 'catalog.html') + '#' + (r.task + '-' + r.variant).toLowerCase();
const file = (r,mode) => {
  if (mode === 'old') return 'original/' + r.before + '.webp';
  if (mode === 'inside') return '../assets/interiors/' + r.detail + '.webp';
  return '../' + r.path + '?v=' + r.id;
};
if (en) {
  document.documentElement.lang = 'en';
  document.title = 'Camera comparison · STELLA';
  for (const e of document.querySelectorAll('[data-en]')) e.textContent = e.dataset.en;
  for (const [id,title] of Object.entries({task:'Task',type:'View type',query:'Search',prev:'Previous pair',next:'Next pair',close:'Close'})) $(id).ariaLabel = title;
  $('lang').textContent = '中文';
  $('query').placeholder = 'Search objects, tasks or layouts';
}
$('home').href = root;
$('catalog').href = root+'catalog.html#tasks';
$('lang').onclick = () => {
  const url = new URL(location.href);
  url.searchParams.set('lang', en ? 'zh' : 'en');
  location.assign(url.href);
};
const limit = 12;
let split = '', rows = [], page = 0, index = 0;
function tasks() {
  const ids = pairs.filter(r=>r.task.startsWith(split)).map(r=>r.task);
  $('task').replaceChildren(new Option(t('所有任务','All tasks'),''));
  for(const id of [...new Set(ids)].sort()) $('task').add(new Option(id+'  ·  '+ids.filter(s=>s===id).length, id));
  for(const button of $('split').children) button.ariaPressed = button.dataset.group === split;
}
function gallery() {
  const start = page * limit;
  $('section').textContent = (start+1)+'–'+Math.min(rows.length,start+limit)+' / '+rows.length;
  $('back').disabled = page === 0;
  $('forward').disabled = start+limit >= rows.length;
  $('grid').replaceChildren();
  for (const [offset,r] of rows.slice(start,start+limit).entries()) {
    const b = document.createElement('button');
    b.className='tile';
    b.ariaPressed = start + offset === index;
    const thumbs = document.createElement('div');
    for (const m of ['old','fresh']) {
      const image=new Image();
      image.alt=''; image.loading='lazy'; image.src=file(r,m);
      thumbs.append(image);
    }
    const title=document.createElement('span');
    title.textContent = r.task+' · '+nameOf(r)+' · '+r.layout.replaceAll('_',' ');
    b.title = title.textContent;
    b.append(thumbs,title);
    b.onclick = () => {
      select(start+offset);
      $('viewer').scrollIntoView({block:'start'});
    };
    $('grid').append(b);
  }
}
function select(i) {
  if(i<0 || i>=rows.length) return;
  index=i;
  const r=rows[i];
  $('object').textContent=nameOf(r);
  $('code').textContent=t(train(r)?'训练':'测试',train(r)?'Train':'Test')+' · '+r.task;
  $('layout').textContent=r.layout.replaceAll('__',' / ').replaceAll('_',' ')+'  ·  '+t('种子 ','Seed ')+r.seed;
  $('source').href=source(r);
  $('inside').hidden=!r.detail;
  $('pos').textContent=(i+1)+' / '+rows.length;
  $('prev').disabled=i===0;
  $('next').disabled=i===rows.length-1;
  for(const mode of ['old','fresh']) {
    const image=$(mode).querySelector('img');
    image.alt=nameOf(r)+' · '+$(mode).querySelector('span').textContent;
    image.src=file(r,mode);
  }
  history.replaceState(null,'','#'+r.id);
  page=Math.floor(i/limit);
  gallery();
}
function filter(id) {
  const query=$('query').value.toLowerCase().trim().split(/\s+/);
  rows=pairs.filter(r=>{
    if(!r.task.startsWith($('task').value || split)) return false;
    const mode=$('type').value;
    if(mode==='detail' && !r.detail || mode==='closed' && !r.closed || mode==='visible' && r.closed) return false;
    const words=[r.task,r.layout,r.path,...r.subject].join(' ').toLowerCase();
    return query.every(q=>words.includes(q));
  });
  $('empty').hidden=!!rows.length;
  $('viewer').hidden=!rows.length;
  if(rows.length) select(Math.max(0,rows.findIndex(r=>r.id===id)));
  else history.replaceState(null,'',location.pathname+location.search);
}
function zoom(mode) {
  const r=rows[index];
  for(const b of $('modes').children) {
    b.hidden=b.dataset.mode==='inside' && !r.detail;
    b.ariaPressed=b.dataset.mode===mode;
  }
  $('large').alt=nameOf(r)+' · '+$(mode).textContent;
  $('large').src=$('full').href=file(r,mode);
  if(!$('light').open) $('light').showModal();
}
$('split').onclick=e=>{
  const b=e.target.closest('button');
  if(b) {split=b.dataset.group;tasks();filter();}
};
for(const id of ['query','task','type']) $(id).oninput=()=>filter();
$('reset').onclick=()=>{split=''; $('query').value=$('type').value='';tasks();filter();};
$('prev').onclick=()=>select(index-1);
$('next').onclick=()=>select(index+1);
$('back').onclick=()=>{page--;gallery();};
$('forward').onclick=()=>{page++;gallery();};
$('back').ariaLabel=t('上一页','Previous page');
$('forward').ariaLabel=t('下一页','Next page');
for(const b of $('modes').children) {
  b.onclick=$(b.dataset.mode).onclick=()=>zoom(b.dataset.mode);
}
$('close').onclick=()=>$('light').close();
$('light').onclick=e=>{if(e.target===$('light')) $('light').close();};
document.addEventListener('keydown',e=>{
  if(!rows.length || e.target.matches('input,select') || e.altKey || e.metaKey || e.ctrlKey) return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const next=e.key==='ArrowRight';
  if($('light').open) zoom(next?'fresh':'old');
  else select(index+(next?1:-1));
});
$('share').onclick=async()=>{
  try {
    await navigator.clipboard.writeText(location.href);
    $('share').textContent=t('已复制','Copied');
    setTimeout(()=>{$('share').textContent=t('复制本组链接','Copy pair link');},1600);
  } catch {window.prompt(t('本组链接','Pair link'),location.href);}
};
tasks();
filter(location.hash.slice(1));
window.addEventListener('hashchange', () => {
  if ($('light').open) $('light').close();
  split = '';
  $('query').value = $('type').value = '';
  tasks();
  filter(location.hash.slice(1));
});
