const theme = document.body.className;
const site = document.querySelector('#site');
const dialog = document.querySelector('#detail');
const params = new URLSearchParams(location.search);
let lang = params.get('lang') === 'zh' ? 1 : 0;
let group = -1;
let query = '';
let expanded = false;
let cancelArt;
const t = (en, zh) => (lang ? zh : en);
const glyphs = {
  github: 'f09b',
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
  return `<i aria-hidden="true" class="icon ${name === 'github' ? 'brandicon' : ''}">&#x${glyphs[name]};</i>`;
}
function out(url, title, cls = '') {
  return `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`;
}
function social() {
  return `<div class="social">
    <a href="mailto:${links.mail}">${icon('mail')}${t('Email', '邮箱')}</a>
    ${out(links.scholar, icon('scholar') + 'Google Scholar')}
    ${out(links.github, icon('github') + 'GitHub')}
  </div>`;
}
function nav() {
  const items = [
    ['home', 'Home', '首页'],
    ['research', 'Research', '研究'],
    ['papers', 'Publications', '论文'],
    ['experience', 'Experience', '经历'],
    ['about', 'About', '关于我'],
  ];
  return `<nav aria-label="${t('Sections', '章节')}">${items.map(([id, en, cn]) => `<a href="#${id}">${t(en, cn)}</a>`).join('')}</nav>`;
}
function tools() {
  return `<div class="tools"><button class="lang" data-action="lang" aria-label="${t('切换为中文', 'Switch to English')}">${t('中文', 'EN')}</button>
    ${out(links.cv, t('CV', '简历') + ' <span>↗</span>', 'cv')}
    <button class="menu" data-action="menu" aria-expanded="false" aria-label="${t('Navigation', '导航')}">${icon('menu')}</button></div>`;
}
function header() {
  let logo =
    theme === 'ink' ? '<b class="stamp">子瑞</b> Zirui Tang' : '<b class="spark">✳</b> Z. Tang';
  if (theme === 'studio') logo = '<b class="cube">ZT</b>';
  return `<header><div class="wrap bar"><a href="#home" class="logo">${logo}</a>${nav()}${tools()}</div></header>`;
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
    ${social()}${out(links.cv, t('Curriculum vitae ↗', '个人简历 ↗'), 'full-cv')}
    <div class="visitor-slot"></div>
  </aside>`;
}
function research() {
  const title = t('Selected research', '代表研究');
  const link = `<a href="#papers" class="more">${t('All publications', '全部论文')} ${icon('arrow')}</a>`;
  const cards = projects
    .map((p, i) => {
      const heading = `<span class="project-name">${p.name}<span>↗</span></span>`;
      const description = `<span class="question">${p.question[lang]}</span>`;
      let inner = `<div class="scene"><img src="assets/scene${i}.webp" alt=""></div>${heading}${description}`;
      if (theme === 'atlas')
        inner = `<span class="field">${p.field[lang]}</span>${heading}${description}<span class="open">↗</span>`;
      if (theme === 'studio')
        inner = `<div class="print"><canvas data-print="${i}"></canvas><span>↗</span></div>${heading}${description}`;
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
  const limit = expanded ? matches.length : 5;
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
    matches.length > 5
      ? `<button data-action="expand" class="expand">${expanded ? t('Show fewer', '收起') : t('Show all ' + matches.length + ' papers', '展开全部 ' + matches.length + ' 篇')} ${icon(expanded ? 'up' : 'down')}</button>`
      : '';
  document.querySelector('#results').innerHTML = entries
    ? entries + more
    : `<p class="empty">${t('No papers match this search.', '没有匹配的论文。')} <button data-action="reset">${t('Clear filters', '清空筛选')}</button></p>`;
}
function experience() {
  const rows = journey.map(
    (r) => `<article class="job"><div class="institution"><img src="assets/${r[0]}.png" alt=""></div>
    <div><h3>${r[3 + lang]}</h3><strong>${r[5 + lang]}</strong>${r[7] ? `<p>${r[7 + lang]}</p>` : ''}</div>
    <time>${r[1 + lang]}</time></article>`,
  );
  return `<section id="experience" class="block"><h2>${t('Experience', '实习经历')}</h2>${rows.slice(0, 3).join('')}
    <h2>${t('Education', '教育背景')}</h2>${rows.slice(3).join('')}
    <h2>${t('Honors', '荣誉奖项')}</h2>
    ${honors.map((h) => `<div class="award"><time>${h[0]}</time> ${h[1 + lang]}</div>`).join('')}</section>`;
}
function about() {
  return `<section id="about" class="block">
    <h2>${t('Beyond research', '研究之外')}</h2>
    <p>${t('I’m from Changzhou, Jiangsu. Away from my desk, I enjoy badminton, books, instrumental music, and long, occasionally idealistic conversations about how the world could be a little better.', '我来自江苏常州。工作之余，喜欢打羽毛球、看书、听纯音乐，也喜欢聊一些带着理想主义色彩的大问题，比如世界怎样才能变得更好一点。')}</p>
    <div class="contact"><a href="mailto:${links.mail}"><span>${links.mail}</span> ↗</a><button data-action="copy" aria-label="${t('Copy email', '复制邮箱')}" title="${t('Copy email', '复制邮箱')}">${icon('copy')}</button><span role="status"></span></div>
    </section>${theme === 'studio' ? '<div class="visitor-slot"></div>' : ''}
    <footer>© 2026 Zirui Tang <a href="#home">${t('Back to top', '回到顶部')} ↑</a></footer>`;
}
function openProject(i) {
  const p = projects[i];
  const art = theme === 'ink' ? `<img class="cover" alt="" src="assets/scene${i}.webp">` : '';
  dialog.innerHTML = `<button data-action="close" class="close" aria-label="${t('Close', '关闭')}">${icon('close')}</button>${art}
    <div class="note"><small>${p.field[lang]}</small><h2 id="note-title">${p.name}</h2><h3>${p.question[lang]}</h3><p>${p.intro[lang]}</p>
    <h4>${t('Approach', '方法')}</h4><p>${p.method[lang]}</p>
    <h4>${t('Findings', '发现')}</h4><p>${p.result[lang]}</p>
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
  const content = research() + paperSection() + experience() + about();
  const intro = `<div class="intro"><h2>${t('Hi, I’m Zirui.', '你好，我是子瑞。')}</h2>
    <p>${t('I study <em>agent memory</em> and <em>data agents</em>. I’m curious about a simple question: what should an AI remember today to do better work tomorrow?', '我研究<em>智能体记忆</em>与<em>数据智能体</em>。我想弄清楚一个简单的问题，AI 今天应该记住什么，才能做好明天的工作？')}</p>
    <p>${t('My recent work at ByteDance explores how agents use the history of a team’s decisions. Previously, I worked on document understanding at Shanghai AI Laboratory and post-training at ModelBest.', '我在字节跳动研究如何让智能体利用团队的历史决策。此前在上海人工智能实验室参与文档理解研究，在面壁智能参与模型后训练。')}</p></div>`;
  const body =
    theme === 'studio'
      ? `<div class="wrap columns">${hero()}<main>${intro}${content}</main></div>`
      : `${hero()}<main class="wrap">${content}</main>`;
  site.innerHTML = '<div id="home"></div>' + header() + body;
  const input = site.querySelector('input');
  input.value = query;
  input.addEventListener('input', () => {
    query = input.value;
    expanded = false;
    updateResults();
  });
  updateResults();
  if (theme === 'atlas') cancelArt = mountGlobe();
  if (theme === 'studio') {
    document.querySelectorAll('[data-print]').forEach(drawPrint);
    visits.render();
  }
  markSection();
}
function markSection() {
  const targets = Array.from(document.querySelectorAll('nav a'));
  const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
  const active = end
    ? targets.at(-1)
    : targets.filter((a) => document.querySelector(a.hash).getBoundingClientRect().top <= 130).at(-1);
  targets.forEach((a) => a.classList.toggle('current', a === active));
}
function menu(open) {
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
  try {
    await navigator.clipboard.writeText(links.mail);
    b.nextElementSibling.textContent = t('Copied', '已复制');
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(b.previousElementSibling.firstElementChild);
    b.nextElementSibling.textContent = t('Email selected', '已选中邮箱');
  }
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
      const target = site.querySelector('.current')?.hash;
      lang = 1 - lang;
      render();
      if (target) document.querySelector(target).scrollIntoView({ behavior: 'instant' });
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
window.addEventListener('scroll', markSection, { passive: true });
render();
if (theme === 'studio') visits.start();
