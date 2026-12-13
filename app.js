const theme = document.body.className;
const site = document.querySelector('#site');
const dialog = document.querySelector('#detail');
const params = new URLSearchParams(location.search);
let lang = params.get('lang') === 'zh' ? 1 : 0;
let group = -1;
let query = '';
let expanded = false;
let cancelArt, cancelEmail;
const page = document.body.dataset.page || 'home';
const t = (en, zh) => (lang ? zh : en);
const glyphs = {
  github: 'f09b',
  linkedin: 'f08c',
  scholar: 'f19d',
  mail: 'f0e0',
  down: 'f063',
  arrow: 'f061',
  up: 'f062',
  close: 'f00d',
  menu: 'f0c9',
  search: 'f002',
  pin: 'f3c5',
  copy: 'f0c5',
  pause: 'f04c',
  play: 'f04b',
};
function setFavicon() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 64;
  const drawing = tile.getContext('2d');
  drawing.fillStyle = { ink: '#ad402c', atlas: '#0d253a', studio: '#214fde' }[theme];
  drawing.fillRect(0, 0, 64, 64);
  drawing.fillStyle = theme === 'atlas' ? '#7ef4d2' : '#ffffff';
  drawing.font = theme === 'atlas' ? '50px sans-serif' : 'bold 36px sans-serif';
  drawing.textAlign = 'center';
  drawing.fillText(theme === 'atlas' ? '✳' : 'ZT', 32, 46);
  const link = document.createElement('link');
  link.rel = 'icon';
  link.href = tile.toDataURL();
  document.head.appendChild(link);
}
setFavicon();
function icon(name) {
  return `<i aria-hidden="true" class="icon ${name === 'github' || name === 'linkedin' ? 'brandicon' : ''}">&#x${glyphs[name]};</i>`;
}
function out(url, title, cls = '') {
  return `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`;
}
function social() {
  return `<div class="social">
    ${emailMenu()}
    ${out(links.scholar, icon('scholar') + 'Google Scholar')}
    ${out(links.github, icon('github') + 'GitHub')}
    ${out(links.linkedin, icon('linkedin') + 'LinkedIn')}
  </div>`;
}
function emailMenu() {
  const addresses = [[t('Personal','个人邮箱'),links.mail],[t('Academic · SJTU','学术邮箱 · 上海交通大学'),links.academic]];
  return `<div class="mail-menu">
    <button class="email" aria-controls="addresses" aria-expanded="false">${icon('mail')}${t('Email', '邮箱')}</button>
    <div id="addresses" hidden>
      <div class="mail-card">${addresses.map(([type,address])=>`
        <div class="mail-row"><div><small>${type}</small><a href="mailto:${address}">${address}</a></div>
          <button data-action="copy" data-mail="${address}" aria-label="${t('Copy', '复制')} ${address}" title="${t('Copy address','复制地址')}">${icon('copy')}</button>
        </div>`).join('')}<span role="status"></span></div>
    </div></div>`;
}
function mountEmail() {
  const box = site.querySelector('.mail-menu');
  const trigger = box.querySelector('.email');
  const panel = box.querySelector('#addresses');
  let delay, pinned = false;
  function show(open) {
    clearTimeout(delay);
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', open);
    if (!open) pinned = false;
  }
  box.onpointerenter = e => { if (e.pointerType === 'mouse') show(true); };
  box.onpointerleave = () => {
    if (!pinned && !panel.contains(document.activeElement)) delay = setTimeout(() => show(false),180);
  };
  trigger.onfocus = () => { if (trigger.matches(':focus-visible')) show(true); };
  trigger.onclick = () => { pinned = !pinned; show(pinned); };
  box.onfocusout = e => { if (!box.contains(e.relatedTarget)) show(false); };
  box.onkeydown = e => {
    if (e.key === 'Escape') { trigger.focus(); show(false); }
  };
  const dismiss = e => {
    if (!box.contains(e.target) && (e.type === 'pointerdown' || e.key === 'Escape')) show(false);
  };
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('keydown', dismiss);
  return () => {
    clearTimeout(delay);
    document.removeEventListener('pointerdown', dismiss);
    document.removeEventListener('keydown', dismiss);
  };
}
function pageLink(key) {
  const localPreview = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const prefix = key === 'home' ? (localPreview ? 'studio.html' : './') : key + '.html';
  return prefix + (lang ? '?lang=zh' : '');
}
function nav() {
  const items = theme === 'studio'
    ? [['home', 'Home', '首页'], ['publications', 'Publications', '论文']]
    : [['home', 'Home', '首页'], ['research', 'Research', '研究'], ['papers', 'Publications', '论文'],
       ['experience', 'Experience', '经历'], ['about', 'About', '关于我']];
  return `<nav aria-label="${t('Navigation', '导航')}">${items.map(([id, en, cn]) => {
    const href = theme === 'studio' && (id !== 'home' || page !== 'home') ? pageLink(id) : '#' + id;
    return `<a href="${href}" data-nav="${id}">${t(en,cn)}</a>`;
  }).join('')}</nav>`;
}
function tools() {
  const toggle = theme === 'studio' ? '' :
    `<button class="menu" data-action="menu" aria-expanded="false" aria-label="${t('Navigation', '导航')}">${icon('menu')}</button>`;
  return `<div class="tools"><button class="lang" data-action="lang" aria-label="${t('切换为中文', 'Switch to English')}">${t('中文', 'EN')}</button>${toggle}</div>`;
}
function header() {
  let logo =
    theme === 'ink' ? '<b class="stamp">子瑞</b> Zirui Tang' : '<b class="spark">✳</b> Z. Tang';
  if (theme === 'studio') logo = '<b class="cube">ZT</b>';
  return `<header><div class="wrap bar"><a href="${page === 'home' ? '#home' : pageLink('home')}" class="logo" aria-label="Zirui Tang">${logo}</a>${nav()}${tools()}</div></header>`;
}
function hero() {
  const name = `<h1>${t('Zirui Tang', '汤子瑞')}<span class="signature">${t('汤子瑞', 'Zirui Tang')}</span></h1>`;
  const school = out('https://en.sjtu.edu.cn/', t('Shanghai Jiao Tong University', '上海交通大学'));
  const role = t(`PhD student at ${school}`, `${school} · 计算机科学与技术博士研究生`);
  if (theme === 'ink')
    return `<section class="hero"><div class="wrap">
    ${name}<div class="role">${role}</div>
    <p>${t('I study how <em>AI agents</em> learn from experience, remember what matters, and use that knowledge to help people work.', '我研究智能体如何从经历中学习，记住重要的事情，并在未来的工作中用好这些记忆。')}</p>
    ${social()}</div></section>`;
  if (theme === 'atlas')
    return `<section class="hero wrap"><div class="hero-copy">
    <div class="coord"><i></i>${t('PhD student · Shanghai, CN', '博士研究生 · 中国上海')}</div>
    ${name}<p>${t('I build AI agents that learn from <em>memory</em> and navigate complex workspaces.', '我研究如何让智能体从<em>记忆</em>中学习，在复杂的工作空间中自主探索。')}</p>
    <div class="role">${school}</div>${social()}</div>
    <div class="orbit"><canvas id="globe" aria-hidden="true"></canvas>
      ${projects.map((p, i) => `<button class="node node${i}" data-project="${i}"><i></i>${p.name} ↗</button>`).join('')}
      <button class="motion" data-action="motion" aria-label="${t('Pause motion', '暂停动画')}">${icon('pause')}</button>
    </div></section>`;
  return `<aside><span class="portrait"><img src="assets/avatar-santa.jpg" alt="Zirui Tang" width="940" height="940"></span>
    ${name}<div class="role">${t('PhD student','计算机科学与技术博士研究生')}<br>${school}</div>
    <span class="location">${icon('pin')}${t('Shanghai, China', '中国上海')}</span>
    ${social()}
    <div class="visitor-slot"></div>
  </aside>`;
}
let activeProject = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const slideInterval = 5000;

function selectedResearch() {
  const slides = projects.map((p, i) => `
    <button class="project feature" data-project="${i}" ${activeProject === i ? '' : 'hidden'}>
      <span class="print"><canvas data-print="${i}" aria-hidden="true"></canvas></span>
      <span class="feature-copy">
        <span class="field">${p.field[lang]}</span>
        <span class="project-name">${p.name}</span>
        <span class="question">${p.question[lang]}</span>
        <span class="more">${t('Research notes', '研究笔记')} ↗</span>
      </span>
    </button>`).join('');
  return `<section id="research" class="block" aria-roledescription="${t('carousel','轮播')}" aria-labelledby="selected-title">
    <div class="section-head"><h2 id="selected-title">${t('Selected Research','代表研究')}</h2>
      <a class="more" href="${pageLink('publications')}">${t('All publications','全部论文')} ${icon('arrow')}</a>
    </div>
    <div class="slider">
      <div class="stage">${slides}</div>
      <div class="indicators">${projects.map((p,i)=>`<button data-slide="${i}" aria-label="${p.name}"></button>`).join('')}</div>
    </div></section>`;
}
function mountSlider() {
  const slider = site.querySelector('.slider');
  const stage = slider.querySelector('.stage');
  const slides = [...stage.children];
  const dots = [...slider.querySelectorAll('[data-slide]')];
  let timer, startTouch, lastSwipe = -Infinity;
  function schedule() {
    clearTimeout(timer);
    if (document.hidden || dialog.open || startTouch) return;
    timer = setTimeout(() => {
      if (!dialog.open && !document.hidden) move(1);
    }, slideInterval);
  }
  function refresh() {
    dots.forEach((btn,i) => btn.setAttribute('aria-pressed', i === activeProject));
    schedule();
  }
  function move(step) {
    const next = (activeProject + step + slides.length) % slides.length;
    if (next !== activeProject) {
      const from = slides[activeProject], to = slides[next];
      activeProject = next;
      slides.forEach(slide => {
        slide.getAnimations().forEach(a => a.cancel());
        slide.hidden = slide !== to;
        slide.inert = slide !== to;
      });
      if (!reducedMotion.matches) {
        const shift = Math.sign(step) * 100;
        const timing = { duration: 480, easing: 'cubic-bezier(.22,.68,.24,1)' };
        from.hidden = false;
        from.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-shift}%)` }],timing)
          .onfinish = () => { if (from.inert) from.hidden = true; };
        to.animate([{ transform: `translateX(${shift}%)` }, { transform: 'translateX(0)' }],timing);
      }
    }
    refresh();
  }
  slider.onkeydown = e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const onSlide = stage.contains(e.target);
    move(e.key === 'ArrowRight' ? 1 : -1);
    if (onSlide) slides[activeProject].focus({preventScroll:true});
  };
  dots.forEach((btn,i) => { btn.onclick = () => move(i-activeProject); });
  stage.ontouchstart = e => { startTouch = e.touches[0]; schedule(); };
  stage.ontouchcancel = () => { startTouch = null; schedule(); };
  stage.ontouchend = e => {
    if (!startTouch) return;
    const dx = e.changedTouches[0].clientX - startTouch.clientX;
    const dy = e.changedTouches[0].clientY - startTouch.clientY;
    startTouch = null;
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy)) {
      lastSwipe = performance.now();
      move(dx < 0 ? 1 : -1);
    } else schedule();
  };
  stage.addEventListener('click', e => {
    if (performance.now() - lastSwipe < 350) e.stopPropagation();
  }, true);
  document.addEventListener('visibilitychange', schedule);
  dialog.addEventListener('close', schedule);
  refresh();
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', schedule);
    dialog.removeEventListener('close', schedule);
  };
}

function news() {
  const rows = [
    ['2026-12', 'Dec 2026', 3, 'HybridSpec-CUA', 'We study how the ability to undo an action can help computer-use agents plan ahead.', '我们研究智能体如何根据操作能否撤销，判断哪些步骤可以提前执行。'],
    ['2026-10', 'Oct 2026', 6, 'CRAFT', 'Our new preprint looks at how agents fill spreadsheets while preserving the original template.', '我们研究如何让智能体在填写电子表格时保留原有模板。'],
    ['2026-09', 'Sep 2026', 2, 'Breaking the Environment Wall', 'We study how to build work environments that evolve as agents use them.', '我们研究怎样构建随智能体使用而不断演化的工作环境。'],
    ['2026-05', 'May 2026', 1, 'Workspace-Bench 1.0', 'We introduced a benchmark that asks agents to find the files they need in a complete workspace.', '我们提出工作空间评测基准，让智能体在完整的工作环境中自主寻找所需文件。'],
  ];
  return `<section class="block" id="news"><h2>${t('News','近况')}</h2>
    ${rows.map(([date, month, id, name, en, zh]) => `<article><time datetime="${date}">${lang ? date.replace('-','.') : month}</time><p>${out(papers[id].url, name + ' ↗')} ${t(en,zh)}</p></article>`).join('')}
  </section>`;
}
function research() {
  if (theme === 'studio') return selectedResearch();
  const title = t('Selected research', '代表研究');
  const link = `<a href="#papers" class="more">${t('All publications', '全部论文')} ${icon('arrow')}</a>`;
  const cards = projects
    .map((p, i) => {
      const heading = `<span class="project-name">${p.name}<span>↗</span></span>`;
      const description = `<span class="question">${p.question[lang]}</span>`;
      let inner = `<div class="scene"><img src="assets/scene${i}.webp" alt=""></div>${heading}${description}`;
      if (theme === 'atlas')
        inner = `<span class="field">${p.field[lang]}</span>${heading}${description}<span class="open">↗</span>`;
      return `<button class="project" data-project="${i}">${inner}</button>`;
    })
    .join('');
  return `<section id="research" class="block"><div class="section-head"><h2>${title}</h2>${link}</div><div class="projects">${cards}</div></section>`;
}
function paperSection() {
  return `<section id="papers" class="block"><div class="section-head">
    <h2>${t('Publications', '论文与手稿')}</h2>
    <label class="search">${icon('search')}<input type="search" aria-label="${t('Search publications', '搜索论文')}" placeholder="${t('Search papers', '搜索论文')}"></label></div>
    <div class="filters">${[['All', '全部'], ...topics].map((topic, i) => `<button data-group="${i - 1}" aria-pressed="${group === i - 1}">${topic[lang]}</button>`).join('')}</div>
    <div class="key"><span>${t('Published', '已发表')}</span><span>${t('Under review', '审稿中')}</span><span>* ${t('Equal contribution', '共同贡献')}</span></div>
    <div id="results" aria-live="polite"></div></section>`;
}
function authorList(paper) {
  return paper.authors.replace('Zirui Tang', '<strong>Zirui Tang</strong>');
}
function paperActions(i) {
  const paper = papers[i];
  let result = '';
  if (paper.url) result += out(paper.url, (i === 5 ? 'OpenReview' : t('Paper', '论文')) + ' ↗');
  if (codeLinks[i])
    result += out('https://github.com/' + codeLinks[i], icon('github') + t('Code', '代码'));
  if (i === 1) result += out(projects[1].demo, t('Project', '项目') + ' ↗');
  return result;
}
function updateResults() {
  const matches = papers
    .map((p, i) => i)
    .filter((i) => {
      const p = papers[i];
      return (
        (group === -1 || group === p.group) &&
        [p.title, p.authors, p.venue, ...topics[p.group]]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      );
    });
  const limit = expanded || page === 'publications' ? matches.length : 5;
  const entries = matches
    .slice(0, limit)
    .map((i) => {
      const paper = papers[i];
      const title = paper.url
        ? out(paper.url, paper.title)
        : `<button data-project="0">${paper.title}</button>`;
      return `<article class="paper">
      <span class="venue ${paper.published ? 'published' : 'review'}">${paper.venue}</span>
      <div><h3>${title}</h3><p>${authorList(paper)}</p>
      <div class="actions">${i === 0 ? `<button data-project="0">${t('Research notes', '研究笔记')} ↗</button>` : paperActions(i)}</div></div></article>`;
    })
    .join('');
  const more =
    page !== 'publications' && matches.length > 5
      ? `<button data-action="expand" class="expand">${expanded ? t('Show fewer', '收起') : t('Show all ' + matches.length + ' papers', '展开全部 ' + matches.length + ' 篇')} ${icon(expanded ? 'up' : 'down')}</button>`
      : '';
  document.querySelector('#results').innerHTML = entries
    ? entries + more
    : `<p class="empty">${t('No papers match this search.', '没有匹配的论文。')} <button data-action="reset">${t('Clear filters', '清空筛选')}</button></p>`;
}
function about() {
  const rows = journey.map(
    (r) => `<article class="job"><div class="institution"><img src="assets/${r[0]}.png" alt=""></div>
    <div><h4>${r[3 + lang]}</h4><strong>${r[5 + lang]}</strong>${r[7] ? `<p>${r[7 + lang]}</p>` : ''}</div>
    <time>${r[1 + lang]}</time></article>`,
  );
  return `<section id="about" class="block">
    <h2>${t('About', '关于我')}</h2>
    <h3 id="experience">${t('Experience', '实习经历')}</h3>${rows.slice(0, 3).join('')}
    <h3 id="education">${t('Education', '教育背景')}</h3>${rows.slice(3).join('')}
    <h3 id="honors">${t('Honors', '荣誉奖项')}</h3>
    ${honors.map((h) => `<div class="award"><time>${h[0]}</time> ${h[1 + lang]}</div>`).join('')}
    <h3 id="beyond">${t('Beyond research', '研究之外')}</h3>
    <p>${t('I’m from Changzhou, Jiangsu. Away from my desk, I enjoy badminton, books, instrumental music, and long, occasionally idealistic conversations about how the world could be a little better.', '我来自江苏常州。工作之余，喜欢打羽毛球、看书、听纯音乐，也喜欢聊一些带着理想主义色彩的大问题，比如世界怎样才能变得更好一点。')}</p>
    </section>`;
}
function footer() {
  return `${theme === 'studio' ? '<div class="visitor-slot"></div>' : ''}
    <footer>© 2026 Zirui Tang <a href="#home">${t('Back to top', '回到顶部')} ↑</a></footer>`;
}
const indexSections = [
  ['home', 'Home', '首页'],
  ['research', 'Research', '研究'],
  ['news', 'News', '近况'],
  ['about', 'About', '关于我'],
  ['experience', 'Experience', '实习经历'],
  ['education', 'Education', '教育背景'],
  ['honors', 'Honors', '荣誉奖项'],
  ['beyond', 'Beyond research', '研究之外'],
];
const wideIndex = matchMedia('(min-width: 1240px)');
let indexExpanded = wideIndex.matches;
let cancelIndex;
function pageIndex() {
  return `<div class="page-index" role="navigation" aria-label="${t('On this page','本页目录')}">
    <button class="index-toggle" aria-expanded="${indexExpanded}" aria-controls="index-links">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
        <path d="M3 5h1m0 5H3m0 5h1M8 5h9M8 10h6M8 15h9"/>
      </svg><span>${t('Index','目录')}</span><i aria-hidden="true"></i>
    </button>
    <div id="index-links">${indexSections.map(([id,en,zh],i) =>
      `<a href="#${id}" class="${i>3?'child':''}">${t(en,zh)}</a>`).join('')}
    </div></div>`;
}
function mountIndex() {
  const box = site.querySelector('.page-index');
  const toggle = box.querySelector('button');
  const list = box.querySelector('#index-links');
  const items = [...list.querySelectorAll('a')].map(link=>({link, section:document.querySelector(link.hash)}));
  let frame, selected;
  function update() {
    frame = null;
    const bottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const top = Math.min(155, Math.max(96,innerHeight*.18));
    const near = items.filter(({section})=>section.getBoundingClientRect().top <= top).at(-1);
    const target = items.find(({link})=>link.hash === location.hash);
    const current = bottom ? (target && target.section.getBoundingClientRect().top >= 78 ? target : items.at(-1)) : near || items[0];
    if (selected === current) return;
    selected = current;
    for (const {link} of items) {
      if (link === current.link) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    box.classList.toggle('in-about', current.link.classList.contains('child'));
    if (!list.hidden) {
      const y = current.link.offsetTop;
      if (y < list.scrollTop || y + current.link.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = Math.max(0, y - list.clientHeight/2);
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function expand(open) {
    indexExpanded = open;
    toggle.setAttribute('aria-expanded', open);
    toggle.title = open ? t('Collapse index','收起目录') : t('Expand index','展开目录');
    toggle.setAttribute('aria-label',toggle.title);
    list.hidden = !open;
    selected = null;
    queue();
  }
  toggle.onclick = () => expand(!indexExpanded);
  list.onclick = e => { if (e.target.closest('a') && !wideIndex.matches) expand(false); };
  function dismiss(e) {
    if (!indexExpanded) return;
    if (e.type === 'keydown') {
      if (e.key === 'Escape' && !dialog.open && (box.contains(document.activeElement) || !wideIndex.matches)) {
        expand(false);
        toggle.focus({preventScroll:true});
      }
    } else if (!wideIndex.matches && !box.contains(e.target)) expand(false);
  }
  const resize = () => expand(wideIndex.matches);
  const listeners = [[window,'scroll',queue],[window,'resize',queue],[window,'hashchange',queue],
    [wideIndex,'change',resize],[document,'keydown',dismiss],[document,'pointerdown',dismiss]];
  listeners.forEach(([el,type,fn])=>el.addEventListener(type,fn));
  const observer = new ResizeObserver(queue);
  observer.observe(site.querySelector('main'));
  expand(indexExpanded);
  return () => {
    if (frame) cancelAnimationFrame(frame);
    observer.disconnect();
    listeners.forEach(([el,type,fn])=>el.removeEventListener(type,fn));
  };
}

function openProject(i) {
  const p = projects[i];
  const art = theme === 'ink' ? `<img class="cover" alt="" src="assets/scene${i}.webp">` : '';
  dialog.innerHTML = `<button data-action="close" class="close" aria-label="${t('Close', '关闭')}">${icon('close')}</button>${art}
    <div class="note project-note">
      <small>${p.field[lang]}</small>
      <h2 id="note-title">${p.name}</h2>
      <h3>${p.question[lang]}</h3>
      ${p.notes.map((row,k) => `<section class="note-section">
        <h4><span aria-hidden="true">0${k+1}</span>${row[lang]}</h4>
        <p>${row[2+lang]}</p>
      </section>`).join('')}
    <div class="authors">${authorList(papers[p.paper])}</div>
    <div class="actions">${i === 0 ? t('Public release forthcoming', '即将公开') : paperActions(p.paper)}</div></div>`;
  dialog.setAttribute('aria-labelledby', 'note-title');
  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.classList.add('reading');
}
function render() {
  if (cancelArt) cancelArt();
  document.documentElement.lang = t('en', 'zh-CN');
  if (cancelEmail) cancelEmail();
  if (cancelIndex) cancelIndex();
  const content = (theme !== 'studio' ? research() + paperSection() + about()
    : page === 'publications' ? paperSection()
    : research() + news() + about()) + footer();
  const intro = `<div class="intro"><h2>${t('Hi, I’m Zirui.', '你好，我是子瑞。')}</h2>
    <p>${t('I study <em>agent memory</em> and <em>data agents</em>. I’m curious about a simple question: what should an AI remember today to do better work tomorrow?', '我研究<em>智能体记忆</em>与<em>数据智能体</em>。我想弄清楚一个简单的问题，AI 今天应该记住什么，才能做好明天的工作？')}</p>
    <p>${t('My recent work at ByteDance explores how agents use the history of a team’s decisions. Previously, I worked on document understanding at Shanghai AI Laboratory and post-training at ModelBest.', '我在字节跳动研究如何让智能体利用团队的历史决策。此前在上海人工智能实验室参与文档理解研究，在面壁智能参与模型后训练。')}</p></div>`;
  const body =
    theme === 'studio'
      ? `<div class="wrap columns">${hero()}<main>${page === 'home' ? intro : ''}${content}</main>${page === 'home' ? pageIndex() : ''}</div>`
      : `${hero()}<main class="wrap">${content}</main>`;
  site.innerHTML = '<div id="home"></div>' + header() + body;
  const input = site.querySelector('input');
  cancelEmail = mountEmail();
  if (input) {
    input.value = query;
    input.addEventListener('input', () => {
      query = input.value;
      expanded = false;
      updateResults();
    });
    updateResults();
  }
  if (theme === 'studio' && page === 'home') {
    cancelArt = mountSlider();
    cancelIndex = mountIndex();
  }
  if (theme === 'atlas') cancelArt = mountGlobe();
  if (theme === 'studio') {
    document.querySelectorAll('[data-print]').forEach(drawPrint);
    visits.render();
  }
  markSection();
}
function markSection() {
  const targets = Array.from(document.querySelectorAll('nav a'));
  let active = page;
  if (theme !== 'studio') {
    const sections = targets.filter(link => link.hash && document.querySelector(link.hash));
    const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 5;
    const atResearch = location.hash === '#research' && document.querySelector('#research')?.getBoundingClientRect().top >= 80;
    const current = bottom && scrollY > 0 ? (atResearch ? sections.find(link => link.hash === '#research') : sections.at(-1))
      : sections.filter(link => document.querySelector(link.hash).getBoundingClientRect().top <= 130).at(-1);
    active = current?.dataset.nav || page;
  }
  targets.forEach(link => {
    const current = link.dataset.nav === active;
    link.classList.toggle('current', current);
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}
function menu(open) {
  if (theme === 'studio') return;
  site.querySelector('header').classList.toggle('open', open);
  site.querySelector('.menu').setAttribute('aria-expanded', open);
}
function filter(i) {
  group = i;
  expanded = false;
  site
    .querySelectorAll('[data-group]')
    .forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.group) === group));
  updateResults();
}
async function copyMail(b) {
  const status = b.closest('.mail-card').querySelector('[role=status]');
  try {
    await navigator.clipboard.writeText(b.dataset.mail);
    status.textContent = t('Copied', '已复制');
    b.innerHTML = '✓';
  } catch {
    window.getSelection().selectAllChildren(b.parentElement.querySelector('a'));
    status.textContent = t('Address selected', '已选中邮箱');
  }
  setTimeout(() => { status.textContent = ''; b.innerHTML = icon('copy'); },1500);
}
document.addEventListener('click', (event) => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  }
  if (!event.target.closest('.menu')) menu(false);
  const b = event.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-project')) openProject(Number(b.dataset.project));
  if (b.hasAttribute('data-group')) filter(Number(b.dataset.group));
  switch (b.dataset.action) {
    case 'menu':
      menu(b.getAttribute('aria-expanded') !== 'true');
      break;
    case 'close':
      dialog.close();
      break;
    case 'copy':
      copyMail(b);
      break;
    case 'lang': {
      const target = site.querySelector('#index-links [aria-current], header nav a.current:not([href="#home"])')?.hash;
      lang = 1 - lang;
      if (location.protocol !== 'file:') {
        const url = new URL(location.href);
        if (lang) url.searchParams.set('lang', 'zh');
        else url.searchParams.delete('lang');
        history.replaceState(null, '', url);
      }
      render();
      if (target && target !== '#home') document.querySelector(target).scrollIntoView({ behavior: 'instant' });
      break;
    }
    case 'reset':
      query = '';
      site.querySelector('input').value = '';
      filter(-1);
      break;
    case 'expand':
      expanded = !expanded;
      updateResults();
      if (!expanded) document.querySelector('#papers').scrollIntoView();
      break;
  }
});
dialog.addEventListener('close', () => document.body.classList.remove('reading'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menu(false);
});
if (theme !== 'studio') {
  window.addEventListener('hashchange', markSection);
  window.addEventListener('scroll', markSection, { passive: true });
}
render();
if (theme === 'studio') visits.start();
