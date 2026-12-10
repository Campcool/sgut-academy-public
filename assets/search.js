(() => {
  'use strict';

  const form = document.getElementById('academy-search-form');
  if (!form) return;
  const input = document.getElementById('academy-search-q');
  const list = document.getElementById('find-results');
  const status = document.getElementById('find-status');
  const filter = document.getElementById('find-filter');
  const course = document.getElementById('find-course');
  const courses = { pbx: 'PBX 電話', door: '中保門禁', nvr: '監控 NVR' };
  const maxResults = 24;
  const base = new URL('../', location.href);
  const key = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const queryParts = text => text.normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u).map(key).filter(Boolean);
  const aliasesOf = row => row.terms.split(/\s+/).map(key).filter(Boolean);

  function score(row, q, words) {
    const title = key(row.title);
    const code = key(row.code);
    const aliases = aliasesOf(row);
    // Keep exact codes and curated phrases ahead of incidental mentions.
    if (code && code === q) return 180;
    if (row.primary?.some(text => key(text) === q)) return 175;
    if (title === q) return 160;
    if (aliases.includes(q)) return 140;
    if (title.includes(q)) return 120;
    if (q.length >= 2 && aliases.some(a => a.startsWith(q))) return 94;
    if (q.length >= 2 && aliases.some(a => a.includes(q))) return 86;
    const hay = [title, code, key(row.terms), key(row.summary), key(courses[row.course]), key(row.kind)];
    if (hay.some(h => h.includes(q))) return 65;
    if (words.length > 1 && words.every(w => hay.some(h => h.includes(w)))) return 55;
    return 0;
  }

  function safeEntry(row) {
    if (!row || typeof row !== 'object' || !Object.hasOwn(courses, row.course)) return false;
    if (!['path', 'title', 'kind', 'summary', 'terms', 'code'].every(k => typeof row[k] === 'string')) return false;
    if (row.primary && (!Array.isArray(row.primary) || row.primary.some(x => typeof x !== 'string'))) return false;
    if (!/^[a-z][a-z0-9/-]*\/(?:\?mode=(?:practice|exam))?#[\w-]+$/i.test(row.path)) return false;
    const url = new URL(row.path, base);
    return url.origin === base.origin && url.pathname.startsWith(base.pathname);
  }

  let data;
  let unavailable = false;
  let active = new URL(location.href).searchParams.get('q') || '';

  function render() {
    list.replaceChildren();
    const display = active.trim().slice(0, 90);
    const q = key(display);
    filter.hidden = !data || !q;
    if (!q) {
      status.textContent = display ? '請輸入文字或章節代號。' : '輸入關鍵字開始搜尋。';
      return;
    }
    if (!data) {
      status.textContent = unavailable ? '暫時讀不到教材索引，請重新整理，或前往上方的症狀速查。' : '正在載入教材索引…';
      return;
    }

    const words = queryParts(display);
    const matches = data
      .filter(row => course.value === 'all' || row.course === course.value)
      .map((row, order) => ({ row, order, score: score(row, q, words) }))
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score || a.order - b.order);
    const shown = matches.slice(0, maxResults);
    status.textContent = matches.length
      ? '找到 ' + matches.length + ' 筆' + (shown.length !== matches.length ? '，先顯示最相關的 ' + maxResults + ' 筆。' : '。')
      : '找不到「' + display + '」。試試較短的關鍵字、章節代號，或改選「全部」科別。';

    const fragment = document.createDocumentFragment();
    for (const { row } of shown) {
      const item = document.createElement('li');
      item.dataset.course = row.course;
      const link = document.createElement('a');
      link.href = new URL(row.path, base).href;
      const title = document.createElement('strong');
      title.textContent = row.title;
      const meta = document.createElement('span');
      meta.className = 'findResultMeta';
      meta.textContent = [courses[row.course], row.kind, row.code].filter(Boolean).join(' · ');
      const summary = document.createElement('span');
      summary.className = 'findResultSummary';
      summary.textContent = row.summary;
      link.append(title, meta, summary);
      item.append(link);
      fragment.append(item);
    }
    list.append(fragment);
  }

  function syncFromUrl() {
    active = (new URL(location.href).searchParams.get('q') || '').slice(0, 90);
    input.value = active;
    course.value = 'all';
    render();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const q = input.value.trim().slice(0, 90);
    const url = new URL(location.href);
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    if (url.href !== location.href) history.pushState(null, '', url);
    if (active !== q) course.value = 'all';
    active = q;
    render();
  });
  course.addEventListener('change', render);
  addEventListener('popstate', syncFromUrl);
  syncFromUrl();
  fetch(new URL('assets/search-index.json?v=26.1210', base))
    .then(response => {
      if (!response.ok) throw new Error('Index unavailable');
      return response.json();
    }).then(rows => {
      if (!Array.isArray(rows) || !rows.length || !rows.every(safeEntry)) throw new Error('Invalid index');
      data = rows;
      render();
    }).catch(() => { unavailable = true; render(); });
})();
