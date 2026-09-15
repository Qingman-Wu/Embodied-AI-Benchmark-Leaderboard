'use strict';

// The same selection logic powers the browser and the dependency-free Node tests.
function selectRows(rows, {query = '', training = '', sort = 'total', direction = 'desc'} = {}) {
  const needle = query.trim().toLowerCase();
  return rows.filter(row => (!training || row.training_group === training) &&
    (!needle || [row.model, row.notes, row.setting].join(' ').toLowerCase().includes(needle)))
    .sort((a, b) => {
      const left = a[sort], right = b[sort];
      if (left == null) return right == null ? 0 : 1;
      if (right == null) return -1;
      const difference = sort === 'model' ? left.localeCompare(right) : left - right;
      return difference * (direction === 'asc' ? 1 : -1);
    });
}

if (typeof module !== 'undefined') module.exports = {selectRows};
if (typeof document !== 'undefined') initialize();

async function initialize() {
  const $ = selector => document.querySelector(selector);
  const body = $('#results-body');
  const dialog = $('#details');
  const state = {rows: [], query: '', training: '', sort: 'total', direction: 'desc'};
  const columns = ['total', 'camera', 'robot', 'language', 'light', 'background', 'noise', 'layout'];
  const create = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  function showDetails(row) {
    const content = $('#detail-content');
    const title = create('h2', row.model);
    title.id = 'detail-title';
    content.replaceChildren(title);
    content.append(create('p', row.setting, 'detail-setting'), create('p', row.notes));
    const source = create('a', '查看官方榜单原始记录 ↗', 'source-link');
    source.href = row.source_url;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    content.append(source, create('p', `${row.source_table} · 核验 ${row.verified_at}`, 'detail-meta'),
      create('p', `来源版本：${row.source_version}`, 'detail-meta'),
      create('p', `记录 ID：${row.id}`, 'detail-meta'));
    dialog.showModal();
  }
  function render() {
    const rows = selectRows(state.rows, state);
    body.replaceChildren();
    $('#visible-count').textContent = `${rows.length} / ${state.rows.length}`;
    document.querySelectorAll('[data-sort]').forEach(button => {
      const active = button.dataset.sort === state.sort;
      button.parentElement.setAttribute('aria-sort', active ? (state.direction === 'desc' ? 'descending' : 'ascending') : 'none');
      button.querySelector('span').textContent = active ? (state.direction === 'desc' ? '↓' : '↑') : '';
    });
    for (const row of rows) {
      const tr = create('tr');
      const name = create('th', null, 'model-column');
      name.scope = 'row';
      name.append(create('strong', row.model));
      const trained = row.training_group === 'plus_sft';
      name.append(create('span', row.placeholder ? '待填结果' : trained ? 'LIBERO-Plus mix-SFT' : '官方基线', trained ? 'training-tag plus-sft' : 'training-tag'));
      tr.append(name);
      for (const key of columns) {
        const value = row[key];
        const cell = create('td', null, key === 'total' ? 'total-score' : 'score');
        cell.append(create('span', row.placeholder ? '' : value == null ? '—' : value.toFixed(1), value == null ? 'missing' : ''));
        if (key === 'total' && value != null) {
          const bar = create('span', null, 'score-bar');
          bar.setAttribute('aria-hidden', 'true');
          bar.style.setProperty('--score', `${value}%`);
          cell.append(bar);
        }
        tr.append(cell);
      }
      const sourceCell = create('td');
      const sourceButton = create('button', '官方榜单 ↗', 'detail-button');
      sourceButton.setAttribute('aria-label', `查看 ${row.model} 的来源和备注`);
      sourceButton.onclick = () => showDetails(row);
      if (!row.placeholder) sourceCell.append(sourceButton);
      tr.append(sourceCell);
      body.append(tr);
    }
    if (!rows.length) {
      const row = create('tr'), cell = create('td', '没有匹配的模型，请调整搜索条件或重置筛选。', 'empty');
      cell.colSpan = 10;
      row.append(cell);
      body.append(row);
    }
  }
  $('#close-details').onclick = () => dialog.close();
  $('#search').oninput = event => { state.query = event.target.value; render(); };
  $('#training').onchange = event => { state.training = event.target.value; render(); };
  $('#reset').onclick = () => {
    state.query = state.training = '';
    state.sort = 'total'; state.direction = 'desc';
    $('#search').value = $('#training').value = '';
    render();
  };
  document.querySelectorAll('[data-sort]').forEach(button => {
    button.onclick = () => {
      const key = button.dataset.sort;
      state.direction = state.sort === key ? (state.direction === 'desc' ? 'asc' : 'desc') : (key === 'model' ? 'asc' : 'desc');
      state.sort = key;
      render();
    };
  });
  try {
    const response = await fetch('../../data/libero_plus_results.jsonl');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    state.rows = text.trim().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
    if (!state.rows.length || state.rows.some(row => row.benchmark !== 'LIBERO-Plus')) {
      throw new Error('数据不是有效的 LIBERO-Plus 结果');
    }
    state.rows.push({model: 'ours', placeholder: true, training_group: 'pending',
      ...Object.fromEntries(columns.map(key => [key, null]))});
    $('#models-count').textContent = new Set(state.rows.map(row => row.model)).size;
    $('#verified-date').textContent = state.rows.filter(row => !row.placeholder).map(row => row.verified_at).sort().at(-1);
    render();
  } catch (error) {
    body.replaceChildren();
    const row = create('tr'), cell = create('td', `数据加载失败（${error.message}），请刷新页面重试。`, 'empty');
    cell.colSpan = 10;
    cell.setAttribute('role', 'alert');
    row.append(cell); body.append(row);
  }
}
