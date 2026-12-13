const visits = (() => {
  const local =
    location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const storageKey = 'zt.studio.visits';
  const endpoint = document.querySelector('meta[name="visitor-api"]')?.content ||
    (location.hostname.endsWith('.github.io') ? '' : './api/visits');
  const feed = !endpoint && location.hostname === 'zirui-tang.github.io';
  const service = 'https://feed-pulse.com/api';
  const pixel = 'd36fbbb0-7e1a-4437-b805-7ebee8c7f970';
  let pageCounts;
  let totals = [];
  let metric = 'views';
  let demo = false;

  function count(rows, key) {
    return rows.reduce((sum, r) => sum + r[key], 0);
  }
  function map(rows, key) {
    const dots = rows
      .filter((row) => row[key] && regionPoints[row.region])
      .map((row) => {
        const [x, y] = regionPoints[row.region];
        const size = Math.min(4.6, 1.9 + Math.log2(1 + row[key]) * 0.45);
        return `<i style="left:${x / 12}%;top:${y / 5.6}%;width:${size}%"></i>`;
      });
    return `<span class="dots" aria-hidden="true"><img src="assets/world.png" alt="" width="1200" height="560">${dots.join('')}</span>`;
  }
  function label(key) {
    return key === 'cv' ? t('CV clicks', '简历点击') : t('Page views', '主页浏览');
  }
  function counters() {
    return `<span class="counters">${['views', 'cv'].map((key) =>
      `<span><b>${(pageCounts?.[key] ?? count(totals, key)).toLocaleString()}</b>${label(key)}</span>`
    ).join('')}</span>`;
  }
  function render() {
    if (!totals.length && !pageCounts) return;
    const html = `<button type="button" class="visitors" aria-haspopup="dialog">
      <span class="map-title">${t('Visitor map', '访客地图')} <span>↗</span></span>
      ${map(totals, feed ? 'events' : 'views')}
      ${counters()}
      ${local ? `<span class="local">${t('This browser only', '仅本机浏览器')}</span>` : ''}
    </button>`;
    document.querySelectorAll('.visitor-slot').forEach((el) => {
      el.innerHTML = html;
      el.querySelector('button').onclick = () => {
        metric = feed ? 'events' : 'views';
        demo = false;
        detail();
        dialog.showModal();
        dialog.scrollTop = 0;
        document.body.classList.add('reading');
      };
    });
  }
  function detail() {
    // Fictional data is only visible after choosing the local demo in the dialog.
    const rows = demo
      ? [
          { region: 'CN', views: 36, cv: 8 },
          { region: 'US', views: 19, cv: 4 },
          { region: 'GB', views: 12, cv: 3 },
          { region: 'AU', views: 7, cv: 1 },
          { region: 'BR', views: 6, cv: 0 },
          { region: 'JP', views: 8, cv: 2 },
          { region: 'DE', views: 6, cv: 0 },
          { region: 'SG', views: 5, cv: 2 },
        ]
      : totals;
    const names = new Intl.DisplayNames([lang ? 'zh' : 'en'], { type: 'region' });
    const breakdown = rows
      .filter((r) => r[metric] > 0 && (!local || r.region !== 'ZZ'))
      .sort((a, b) => b[metric] - a[metric]);
    const localText = t(
      'Local preview counts only this browser. No location is inferred.',
      '本地预览只统计当前浏览器，不推断位置。',
    );
    const title = demo
      ? t('Sample data', '示例数据')
      : local
        ? t('This browser only', '仅本机浏览器')
        : t('Site activity', '网站统计');
    const caption =
      local && !demo
        ? localText
        : t(
            'Locations are approximate. Each point represents a country or region.',
            '位置为近似值，每个圆点代表一个国家或地区。',
          );
    dialog.setAttribute('aria-labelledby', 'visitor-title');
    dialog.innerHTML = `<button data-action="close" class="close" aria-label="${t('Close', '关闭')}">${icon('close')}</button>
      <div class="note visit-note"><small>${title}</small>
      <h2 id="visitor-title">${t('Visitor map', '访客地图')}</h2>
      ${feed ? counters() : `<div class="filters">${['views', 'cv'].map((key) => `<button data-metric="${key}" aria-pressed="${key === metric}">${label(key)} · ${count(rows, key).toLocaleString()}</button>`).join('')}</div>`}
      ${map(rows, metric)}
      <p>${feed ? t('The map and list combine page views and CV link clicks by approximate country or region. Repeat visits count.', '地图和列表按国家或地区汇总主页浏览和简历链接点击次数。位置为估算值，重复访问也计入。') : caption + ' ' + (metric === 'cv' ? t('Counts clicks on the CV links on this page.', '统计本页所有简历入口的点击次数。') : t('Repeat views are counted.', '重复浏览也计入次数。'))}</p>
      <div class="countries">${breakdown.map((r) => `<div><span>${names.of(r.region)}</span><b>${r[metric].toLocaleString()}</b></div>`).join('')}</div>
      ${feed ? `<p><a href="https://feed-pulse.com/" target="_blank" rel="noopener noreferrer">via FeedPulse ↗</a> · <a href="https://feed-pulse.com/privacy" target="_blank" rel="noopener noreferrer">${t('Privacy', '隐私说明')} ↗</a></p>` : ''}
      ${local ? `<button class="try-demo">${demo ? t('Back to local counts', '返回本机统计') : t('Preview with sample data', '查看示例地图')} →</button>` : ''}</div>`;
    dialog.querySelectorAll('[data-metric]').forEach((button) => {
      button.onclick = () => {
        metric = button.dataset.metric;
        detail();
        dialog.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
      };
    });
    const toggle = dialog.querySelector('.try-demo');
    if (toggle)
      toggle.onclick = () => {
        demo = !demo;
        detail();
        dialog.scrollTop = 0;
        dialog.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
      };
  }
  // GitHub Pages has no backend. Request only the counting pixel and public
  // aggregates, without executing remote code or passing the incoming URL.
  async function recordFeed(event) {
    const host = location.hostname;
    const cvPath = new URL(links.cv, location.href).pathname;
    const params = new URLSearchParams({
      host, path: event === 'cv' ? cvPath : '/',
      title: event === 'cv' ? 'CV' : 'Zirui Tang', ref: '',
    });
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
      const next = { views: hits('/'), cv: hits(cvPath) };
      if (pageCounts && (next.views < pageCounts.views || next.cv < pageCounts.cv)) return;
      totals = countries.filter(valid).map(({ country_code, count }) => ({
        region: typeof country_code === 'string' && /^[A-Z]{2}$/.test(country_code) ? country_code : 'ZZ',
        events: count,
      }));
      pageCounts = next;
      render();
    } catch {
      // A blocked or offline analytics service must never interfere with the CV.
    }
  }
  async function record(event) {
    if (feed) return recordFeed(event);
    if (local) {
      let current = totals[0] || { region: 'ZZ', views: 0, cv: 0 };
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (Number.isSafeInteger(saved?.views) && Number.isSafeInteger(saved.cv)) current = saved;
      } catch {
        /* Storage may be disabled in file previews. */
      }
      current[event === 'cv' ? 'cv' : 'views']++;
      totals = [current];
      try {
        localStorage.setItem(storageKey, JSON.stringify(current));
      } catch {
        /* Session only. */
      }
    } else {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'X-Page-Event': event },
          keepalive: true,
          credentials: 'omit',
        });
        if (!response.ok) return;
        const data = await response.json();
        if (
          !Array.isArray(data) ||
          !data.every(
            (row) =>
              /^[A-Z]{2}$/.test(row.region) &&
              Number.isSafeInteger(row.views) &&
              Number.isSafeInteger(row.cv),
          )
        )
          return;
        if (count(data, 'views') + count(data, 'cv') < count(totals, 'views') + count(totals, 'cv'))
          return;
        totals = data;
      } catch {
        return;
      }
    }
    render();
  }
  function start() {
    if (!local && !endpoint && !feed) return;
    record('view');
    const onClick = (event) => {
      if (event.button === (event.type === 'click' ? 0 : 1) && event.target.closest('a.cv,a.full-cv')) record('cv');
    };
    document.addEventListener('click', onClick);
    document.addEventListener('auxclick', onClick);
  }
  return { start, render };
})();
