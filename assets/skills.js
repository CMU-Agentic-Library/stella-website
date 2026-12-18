(() => {
  const root = document.querySelector('#skill-browser');
  const search = root.querySelector('[data-contract-search]');
  const selector = root.querySelector('[data-contract-group]');
  const path = root.querySelector('.browse-path');
  const slot = root.querySelector('#skill-selection');
  const zh = document.documentElement.lang.startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  const icons = [
    'M5 19 12 3l7 16-7-3z M3 21h18',
    'M2 12Q12-4 22 12Q12 28 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    'M9 3v7l-5 4v4l3 3 M15 3v7l5 4v4l-3 3 M7 4h10 M9 15h6v6H9z',
    'M9 11V6a2 2 0 0 1 4 0v6l2-1 5 3-2 7H9l-5-7q0-2 2-2l3 3z M5 7a6 6 0 0 1 12 0',
    'M5 2h14v20H5z M5 10h14 M9 6v1 M9 13v3'
  ];
  const groups = [...selector.options].slice(1).map((opt, i) => ({
    key:opt.value, id:'skills-'+opt.value, name:opt.text, icon:icons[i], items:[]
  }));
  const skills = [...root.querySelector('template').content.querySelectorAll('.contract-card')].map(card => {
    const header = card.querySelector('summary');
    const group = groups.find(g => g.key === card.dataset.contractGroupValue);
    const [verb,number] = header.querySelector('span').textContent.split(' · ');
    const name = header.querySelector('strong').textContent;
    const item = {group,card,verb,number,name,id:card.id,
      text:[name,verb,number,group.name,card.dataset.contractSearchText].join(' ').toLowerCase()};
    group.items.push(item);
    return item;
  });

  function el(tag, text, style) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (style) node.className = style;
    return node;
  }
  function link(id, title, cls) {
    const a = el('a',title,cls);
    a.href = '#' + id;
    return a;
  }
  function crumb(title,id) {
    const node = id ? link(id,title) : el('span',title);
    if (!id) node.setAttribute('aria-current','page');
    path.append(node);
  }
  function render(group, skill, move = false) {
    const query = search.value.trim().toLowerCase();
    selector.value = group?.key || '';
    path.replaceChildren();
    crumb(label('All skills','全部技能'),(group || query) && 'contracts');
    if (group) crumb(group.name,skill && group.id);
    if (skill) crumb(skill.verb);
    else if (query && !group) crumb(label('Results','搜索结果'));
    slot.replaceChildren();
    if (skill) {
      const card = skill.card.cloneNode(true);
      card.open = true;
      slot.append(card);
    } else if (group || query) {
      const grid = el('nav',null,'verbs');
      for (const item of group ? group.items : skills) {
        if (query && !item.text.includes(query)) continue;
        const a = link(item.id);
        a.append(el('small',item.number),el('b',item.verb),el('span',item.name));
        grid.append(a);
      }
      slot.append(grid.children.length ? grid : el('p',label('No matching skills. Try another name or group.','没有匹配的技能，请更换关键词或分组。'),'empty'));
    } else {
      const grid = el('nav',null,'families');
      for (const [i,g] of groups.entries()) {
        const a = link(g.id);
        a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+g.icon+'"/></svg>';
        a.append(el('b',g.name),el('small',g.items.length+label(' skills',' 个技能')));
        grid.append(a);
      }
      slot.append(grid);
    }
    if (move) {
      const focus = path.lastChild;
      focus.tabIndex = -1;
      focus.focus({preventScroll:true});
      document.getElementById('contracts').scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function go(id) {
    const skill = skills.find(x => x.id === id);
    const group = skill?.group || groups.find(x => x.id === id);
    if (!group && id !== 'contracts') return;
    search.value = '';
    render(group,skill,true);
  }
  function filter() {
    const group=groups.find(g=>g.key===selector.value);
    history.replaceState(null,'','#'+(group?.id || 'contracts'));
    render(group);
  }
  search.addEventListener('input',filter);
  selector.addEventListener('change',filter);
  window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
    if (!/^#(contracts$|contract_|skills-)/.test(a.hash)) return;
    e.preventDefault();
    if (a.hash !== location.hash) history.pushState(null,'',a.hash);
    go(a.hash.slice(1));
  });
  render();
  go(location.hash.slice(1));
})();

const tabs = [...document.querySelectorAll('.mast nav a')];
const sections = tabs.map(a => document.getElementById(a.hash.slice(1)));
function highlightSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const selected = atEnd ? sections.length - 1 : Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top < 130));
  tabs.forEach((a,i) => {
    if (i === selected) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',highlightSection,{passive:true});
highlightSection();
