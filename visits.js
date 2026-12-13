const visits = (() => {
  const local =
    location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const storageKey = 'zt.studio.visits';
  const endpoint = document.querySelector('meta[name="visitor-api"]')?.content ||
    (location.hostname.endsWith('.github.io') ? '' : './api/visits');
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
    return `<span class="dots" aria-hidden="true"><img src="assets/world.png" alt="">${dots.join('')}</span>`;
  }
  function label(key) {
    return key === 'cv' ? t('CV clicks', '简历点击') : t('Page views', '主页浏览');
  }
  function render() {
    if (!totals.length) return;
    const html = `<button type="button" class="visitors" aria-haspopup="dialog">
      <span class="map-title">${t('Visitor map', '访客地图')} <span>↗</span></span>
      ${map(totals, 'views')}
      <span class="counters">${['views', 'cv'].map((key) => `<span><b>${count(totals, key).toLocaleString()}</b>${label(key)}</span>`).join('')}</span>
      ${local ? `<span class="local">${t('This browser only', '仅本机浏览器')}</span>` : ''}
    </button>`;
    document.querySelectorAll('.visitor-slot').forEach((el) => {
      el.innerHTML = html;
      el.querySelector('button').onclick = () => {
        metric = 'views';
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
        : t('All time', '累计统计');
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
      <div class="filters">${['views', 'cv'].map((key) => `<button data-metric="${key}" aria-pressed="${key === metric}">${label(key)} · ${count(rows, key).toLocaleString()}</button>`).join('')}</div>
      ${map(rows, metric)}
      <p>${caption} ${metric === 'cv' ? t('Counts clicks on the CV links on this page.', '统计本页所有简历入口的点击次数。') : t('Repeat views are counted.', '重复浏览也计入次数。')}</p>
      <div class="countries">${breakdown.map((r) => `<div><span>${names.of(r.region)}</span><b>${r[metric].toLocaleString()}</b></div>`).join('')}</div>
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
  async function record(event) {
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
    if (!local && !endpoint) return;
    record('view');
    const onClick = (event) => {
      if (event.button <= 1 && event.target.closest('a.cv,a.full-cv')) record('cv');
    };
    document.addEventListener('click', onClick);
    document.addEventListener('auxclick', onClick);
  }
  return { start, render };
})();
