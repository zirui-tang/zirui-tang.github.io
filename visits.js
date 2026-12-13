const visits = (() => {
  const local = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const endpoint = document.querySelector('meta[name="visitor-api"]')?.content;
  const countable = !navigator.webdriver && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  let stats;

  function counters() {
    const metrics = stats.unique ? [
      [t('Total visitors', '累计访客'), stats.visitors],
      [t('Today’s visitors', '今日访客'), stats.today],
      [t('Page views', '浏览次数'), stats.views],
    ] : [[t('Page views', '浏览次数'), stats.views]];
    return `<span class="visit-counts">${metrics.map(([label,n]) =>
      `<span><span>${label}</span><b>${n.toLocaleString()}</b></span>`).join('')}</span>`;
  }
  function visitorMap() {
    const dots = stats.countries.map(({region, n}) => {
      const point = regionPoints[region];
      if (!point) return '';
      const [x,y] = point;
      const size = Math.min(4.6, 1.9 + Math.log2(1 + n) * 0.45);
      return `<i style="left:${x / 12}%;top:${y / 5.6}%;width:${size}%"></i>`;
    }).join('');
    return `<span class="dots" aria-hidden="true"><img src="assets/world.png" alt="" width="1200" height="560">${dots}</span>`;
  }
  function rows() {
    const regionName = new Intl.DisplayNames([lang ? 'zh-CN' : 'en'], {type:'region'});
    return stats.countries.map(({region,n}) =>
      `<span class="region-row"><span>${regionName.of(region)}</span><b>${n.toLocaleString()}</b></span>`
    ).join('');
  }
  function heading() {
    return stats.unique ? t('Visitors by region', '各地区访客') : t('Activity by region', '各地区访问次数');
  }
  function detail() {
    const explanation = local
      ? t('Local preview. Only this browser is counted.', '本地预览仅统计当前浏览器。')
      : stats.unique
        ? t('Each public IP counts once, grouped by its first observed region. Today starts at midnight in Shanghai. Shared networks and VPNs can affect these estimates.',
            '每个公网 IP 只计一次，按首次访问时的地区归类。今日访客按北京时间零点重算。共享网络和 VPN 会影响估算。')
        : t('Counts include repeat visits. Regions reflect approximate network locations.', '重复访问会计入次数，地区依据网络出口估算。');
    dialog.setAttribute('aria-labelledby','visitor-title');
    dialog.innerHTML = `<button data-action="close" class="close" aria-label="${t('Close','关闭')}">${icon('close')}</button>
      <div class="note visit-note">
        <h2 id="visitor-title">${t('Site traffic','访问统计')}</h2>
        ${counters()}
        <p>${explanation}</p>
        ${stats.countries.length ? `<h3>${heading()}</h3>
          <div class="countries" role="region" aria-label="${heading()}" tabindex="0">${rows()}</div>` : ''}
        ${local || stats.unique ? '' : '<a class="stats-source" href="https://feed-pulse.com/privacy" target="_blank" rel="noopener noreferrer">FeedPulse ↗</a>'}
      </div>`;
    dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add('reading');
  }
  function render() {
    if (!stats) return;
    const html = `<button type="button" class="visitors" aria-haspopup="dialog">
      <span class="map-title">${t('Visitor map', '访客地图')}<span>↗</span></span>
      ${visitorMap()}
      ${counters()}
      ${local ? `<span class="local">${t('This browser only','仅本机浏览器')}</span>` : ''}
    </button>`;
    document.querySelectorAll('.visitor-slot').forEach(el=>{
      el.innerHTML = html;
      el.querySelector('button').onclick = detail;
    });
  }
  const options = { credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer' };
  async function readUnique() {
    const response = await fetch(endpoint, {
      ...options, signal:AbortSignal.timeout(10000),
      ...(countable ? {method:'POST', headers:{'X-Page-Event':'view'}, keepalive:true} : {}),
    });
    if (!response.ok) return;
    const {views,visitors,today,countries} = await response.json();
    if (![views,visitors,today].every(valid) || !Array.isArray(countries) || today > visitors || visitors > views) return;
    return {unique:true,views,visitors,today,countries:countries.map(r=>({region:r.region,n:r.visitors}))};
  }
  async function readPageViews() {
    const host = location.hostname;
    if (host !== 'zirui-tang.github.io') return;
    const service = 'https://feed-pulse.com/api';
    if (countable) {
      const path = location.pathname === '/publications.html' ? '/publications.html' : '/';
      const params = new URLSearchParams({host,path,title:document.title,ref:''});
      await fetch(`${service}/track-pixel/d36fbbb0-7e1a-4437-b805-7ebee8c7f970?${params}`,{
        ...options,mode:'no-cors',referrerPolicy:'origin',keepalive:true,signal:AbortSignal.timeout(8000)
      }).catch(()=>{});
    }
    const response = await fetch(`${service}/public/site/${host}`,{...options,signal:AbortSignal.timeout(10000)});
    if (!response.ok) return;
    const {domain,pages,countries} = await response.json();
    if (domain !== host || !Array.isArray(pages) || !Array.isArray(countries)) return;
    const views = pages.filter(p=>['/','/publications.html'].includes(p.value) && valid(p.count))
      .reduce((sum,p)=>sum+p.count,0);
    return {unique:false,views,countries:countries.map(r=>({region:r.country_code,n:r.count}))};
  }
  async function start() {
    try {
      if (endpoint) stats = await readUnique();
      else if (local) {
        const key='zt.studio.visits';
        const previous = JSON.parse(localStorage.getItem(key));
        stats = {views: (valid(previous?.views) ? previous.views : 0) + 1, countries:[]};
        localStorage.setItem(key,JSON.stringify({views:stats.views}));
      } else stats = await readPageViews();
      if (!stats) return;
      stats.countries = stats.countries.filter(r=>valid(r.n) && r.n > 0 && typeof r.region === 'string' && /^[A-Z]{2}$/.test(r.region))
        .sort((a,b)=>b.n-a.n);
      render();
    } catch { /* The homepage remains usable if analytics is unavailable. */ }
  }
  return {start,render};
})();
