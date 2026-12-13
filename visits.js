const visits = (() => {
  const local =
    location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const storageKey = 'zt.studio.visits';
  const endpoint = document.querySelector('meta[name="visitor-api"]')?.content ||
    (location.hostname.endsWith('.github.io') ? '' : './api/visits');
  const feed = !endpoint && location.hostname === 'zirui-tang.github.io';
  const service = 'https://feed-pulse.com/api';
  const pixel = 'd36fbbb0-7e1a-4437-b805-7ebee8c7f970';
  let totals = [];
  let views;
  function map(rows) {
    const dots = rows
      .filter((row) => row.views && regionPoints[row.region])
      .map((row) => {
        const [x, y] = regionPoints[row.region];
        const size = Math.min(4.6, 1.9 + Math.log2(1 + row.views) * 0.45);
        return `<i style="left:${x / 12}%;top:${y / 5.6}%;width:${size}%"></i>`;
      });
    return `<span class="dots" aria-hidden="true"><img src="assets/world.png" alt="" width="1200" height="560">${dots.join('')}</span>`;
  }
  function counters() {
    return `<span class="counters"><span><b>${views.toLocaleString()}</b>${t('Page views', '页面浏览')}</span></span>`;
  }
  function render() {
    if (views === undefined) return;
    const html = `<button type="button" class="visitors" aria-haspopup="dialog">
      <span class="map-title">${t('Visitor map', '访客地图')} <span>↗</span></span>
      ${map(totals)}
      ${counters()}
      ${local ? `<span class="local">${t('This browser only', '仅本机浏览器')}</span>` : ''}
    </button>`;
    document.querySelectorAll('.visitor-slot').forEach((el) => {
      el.innerHTML = html;
      el.querySelector('button').onclick = () => {
        detail();
        dialog.showModal();
        dialog.scrollTop = 0;
        document.body.classList.add('reading');
      };
    });
  }
  function detail() {
    const names = new Intl.DisplayNames([lang ? 'zh' : 'en'], { type: 'region' });
    const breakdown = totals.filter(r => r.views > 0).sort((a,b) => b.views - a.views);
    const title = local ? t('This browser only', '仅本机浏览器') : t('Site activity', '网站统计');
    dialog.setAttribute('aria-labelledby', 'visitor-title');
    dialog.innerHTML = `<button data-action="close" class="close" aria-label="${t('Close', '关闭')}">${icon('close')}</button>
      <div class="note visit-note"><small>${title}</small>
      <h2 id="visitor-title">${t('Visitor map', '访客地图')}</h2>
      ${counters()}
      ${map(totals)}
      <p>${local ? t('Local preview only.', '仅限本地预览。') : t('Approximate activity by country or region. Repeat visits count.', '按国家或地区估算访问活动，重复访问也计入。')}</p>
      <div class="countries">${breakdown.map(r => `<div><span>${names.of(r.region)}</span><b>${r.views.toLocaleString()}</b></div>`).join('')}</div>
      ${feed ? `<p><a href="https://feed-pulse.com/" target="_blank" rel="noopener noreferrer">via FeedPulse ↗</a> · <a href="https://feed-pulse.com/privacy" target="_blank" rel="noopener noreferrer">${t('Privacy', '隐私说明')} ↗</a></p>` : ''}
      </div>`;
  }
  // GitHub Pages has no backend. Request only the counting pixel and public
  // aggregates, without executing remote code or passing the incoming URL.
  async function recordFeed() {
    const host = location.hostname;
    const path = location.pathname === '/publications.html' ? '/publications.html' : '/';
    const params = new URLSearchParams({ host, path, title: document.title, ref: '' });
    const options = { credentials: 'omit', cache: 'no-store' };
    try {
      if (navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
        await fetch(`${service}/track-pixel/${pixel}?${params}`, {
          ...options, mode: 'no-cors', referrerPolicy: 'origin', keepalive: true,
          signal: AbortSignal.timeout(8000),
        }).catch(() => {});
      }
      const response = await fetch(`${service}/public/site/${host}`, {
        ...options, referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) return;
      const { domain, pages, countries } = await response.json();
      const valid = (row) => Number.isSafeInteger(row?.count) && row.count >= 0;
      if (domain !== host || !Array.isArray(pages) || !Array.isArray(countries)) return;
      const hits = (path) => pages.find((p) => valid(p) && p.value === path)?.count ?? 0;
      views = hits('/') + hits('/publications.html');
      totals = countries.filter(valid).map(({ country_code, count }) => ({
        region: typeof country_code === 'string' && /^[A-Z]{2}$/.test(country_code) ? country_code : 'ZZ',
        views: count,
      }));
      render();
    } catch {
      // A blocked or offline analytics service must never interfere with the site.
    }
  }
  async function start() {
    if (feed) return recordFeed();
    if (local) {
      views = 1;
      try {
        const previous = JSON.parse(localStorage.getItem(storageKey));
        if (Number.isSafeInteger(previous?.views)) views += previous.views;
        localStorage.setItem(storageKey, JSON.stringify({ views }));
      } catch { /* Private browsing */ }
    } else if (endpoint) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'X-Page-Event': 'view' }, credentials: 'omit',
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!Array.isArray(data) || !data.every(r =>
          /^[A-Z]{2}$/.test(r.region) && Number.isSafeInteger(r.views) && r.views >= 0)) return;
        totals = data;
        views = totals.reduce((sum, row) => sum + row.views, 0);
      } catch { return; }
    }
    render();
  }
  return { start, render };
})();
