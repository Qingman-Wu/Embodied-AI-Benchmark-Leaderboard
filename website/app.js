'use strict';
const $ = selector => document.querySelector(selector);
const state = {rows:[], filtered:[], details:{}, direction:'desc', metric:'average', selected:[]};
const metrics = ['spatial','object','goal','long','average'];
const metricNames = {spatial:'Spatial',object:'Object',goal:'Goal',long:'Long',average:'Avg'};
const labels = {'Open-source VLA':['VLA','vla'],'Foundation Robot Model':['Foundation','foundation'],'World Action Model':['WAM','wam'],'Reference Policy':['Reference','reference']};
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external = (url,text) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
const codeIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 4-4 4 4 4m6-8 4 4-4 4M9 2 7 14"/></svg>';
const weightIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m2 5 6-3 6 3-6 3zM2 5v6l6 3 6-3V5M8 8v6"/></svg>';
let noticeTimer;
function notify(message) {
  const notice = $('#notice');
  notice.textContent = message;
  notice.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(()=>notice.classList.remove('visible'),3000);
}
function releaseCell(asset, kind) {
  const name = kind==='training_code' ? 'Code' : 'Weights';
  const icon = kind==='training_code' ? codeIcon : weightIcon;
  if(!asset) return `<span class="release unknown" title="${name}：待核实">${name} —</span>`;
  const title = `${name}：${asset.label}。${asset.note||''}`;
  return `<span class="release ${esc(asset.status)}" title="${esc(title)}">${asset.url ? `<a href="${esc(asset.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(title)}">${icon}${name}${asset.status==='partial'?' ·':''}</a>` : `${icon}${name} —`}</span>`;
}
function filterOptions() {
  return {query:$('#search').value,track:$('#filter-track').value,suite:$('#filter-suite').value,role:$('#filter-role').value,metric:state.metric,direction:state.direction};
}
function render() {
  const positions = new Map([...document.querySelectorAll('tbody tr[data-id]')].map(row=>[row.dataset.id,row.getBoundingClientRect().top]));
  state.filtered = LiberoCore.filterRows(state.rows,filterOptions());
  const realRows = state.filtered.filter(row=>!row.placeholder);
  $('#record-count').textContent = `${realRows.length} 条${state.filtered.some(r=>r.placeholder)?' + 1 待填':''}`;
  $('#sort-description').textContent = `按 ${metricNames[state.metric]} ${state.direction==='desc'?'从高到低':'从低到高'}排序`;
  const activeFilters = ['filter-track','filter-suite','filter-role'].filter(id=>document.getElementById(id).value).length;
  $('#filter-count').textContent = activeFilters || '';
  document.querySelectorAll('[data-track]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.track===$('#filter-track').value)));
  document.querySelectorAll('[data-suite]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.suite===state.metric)));
  document.querySelectorAll('[data-sort]').forEach(button=>{
    const active = button.dataset.sort===state.metric;
    button.parentElement.setAttribute('aria-sort',active?(state.direction==='desc'?'descending':'ascending'):'none');
    button.innerHTML = `${metricNames[button.dataset.sort]} <span>${active?(state.direction==='desc'?'↓':'↑'):'↕'}</span>`;
    button.setAttribute('aria-label',`按 ${metricNames[button.dataset.sort]} ${active&&state.direction==='desc'?'升序':'降序'}排序`);
  });
  const best = Object.fromEntries(metrics.map(metric=>[metric,Math.max(...realRows.map(row=>row[metric]).filter(Number.isFinite))]));
  $('#leaderboard tbody').innerHTML = state.filtered.map((row,index)=>{
    const placeholder = row.placeholder;
    const [track,color] = labels[row.category]||['待填结果','pending'];
    const evidence = state.details[row.id];
    const scores = metrics.map(metric=>{
      const value = row[metric];
      const classes = ['score',metric==='average'?'avg':'',state.metric===metric?'metric-active':'',value==null?'missing':'',value!=null&&value===best[metric]?'best-score':''].filter(Boolean).join(' ');
      if(placeholder)return `<td class="score" data-score="${metric}"></td>`;
      return `<td class="${classes}" data-score="${metric}"${value!=null&&value===best[metric]?' title="当前筛选中该项最高成绩"':''}><span class="score-value">${value??'—'}</span>${metric===state.metric&&value!=null?`<span class="score-fill" aria-hidden="true" style="--score:${value}%"><i></i></span>`:''}</td>`;
    }).join('');
    return `<tr data-id="${esc(row.id)}" class="${placeholder?'placeholder-row ':''}${state.selected.includes(row.id)?'selected':''}"><td class="selection-column">${placeholder?'<span class="pending-mark">◌</span>':`<input class="compare-check" type="checkbox" data-compare="${esc(row.id)}" aria-label="对比 ${esc(row.model)}，${esc(row.paper_id)}" ${state.selected.includes(row.id)?'checked':''}>`}</td><th scope="row" class="model-column"><div class="model-main"><span class="row-index">${placeholder?'—':String(index+1).padStart(2,'0')}</span>${placeholder?'<span class="model-button">ours</span>':`<button class="model-button" data-details="${esc(row.id)}">${esc(row.model)}</button>`}</div><div class="model-meta"><i class="track-dot ${color}"></i><span>${track}</span>${placeholder?'':`<span>·</span><span class="source" title="${esc(row.paper_id)}">${esc(row.paper_id)}</span>${row.result_role==='baseline'?'<span class="role-label">Baseline</span>':''}`}</div></th>${scores}<td class="assets-column">${placeholder?'':`<div class="resource-links">${releaseCell(evidence?.training_code,'training_code')}${releaseCell(evidence?.libero_weights,'libero_weights')}</div>`}</td><td class="details-column">${placeholder?'':`<button class="details-btn" data-details="${esc(row.id)}" aria-label="查看 ${esc(row.model)} 的实验详情">↗</button>`}</td></tr>`;
  }).join('') || '<tr><td colspan="9" class="loading">没有匹配的记录。试试其他关键词，或重置筛选。</td></tr>';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('tbody tr[data-id]').forEach(row=>{
      const previous = positions.get(row.dataset.id);
      const delta = previous===undefined ? 0 : previous-row.getBoundingClientRect().top;
      if(delta && Math.abs(delta)<650) row.animate([{transform:`translateY(${delta}px)`,opacity:.5},{transform:'translateY(0)',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'});
    });
  }
}
function setMetric(metric,fromCard=false) {
  state.direction = !fromCard&&state.metric===metric&&state.direction==='desc'?'asc':'desc';
  state.metric = metric;
  render();
  if(fromCard) $('#results').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
}
function updateTray() {
  const selected = state.selected.map(id=>state.rows.find(row=>row.id===id)).filter(Boolean);
  $('#compare-tray').hidden = selected.length===0;
  $('#compare-count').textContent = `${selected.length} / 3`;
  $('#open-comparison').disabled = selected.length<2;
  $('#open-comparison').innerHTML = selected.length<2?'再选一条记录':'开始对比 <span>↗</span>';
  $('#compare-chips').innerHTML = selected.map(row=>`<span class="compare-chip" title="${esc(row.model)} · ${esc(row.paper_id)}"><span>${esc(row.model)}</span><button data-remove="${esc(row.id)}" aria-label="移除 ${esc(row.model)}，${esc(row.paper_id)}">×</button></span>`).join('');
}
function selectComparison(row) {
  const result = LiberoCore.toggleComparison(state.selected,row);
  state.selected = result.ids;
  if(result.status==='full') notify('最多对比 3 条记录，请先移除一条。');
  render();
  updateTray();
}
function showDetails(row) {
  const evidence = state.details[row.id];
  const sections = evidence ? evidence.sections.map((section,index)=>`<details class="detail-section"${index===0?' open':''}><summary>${esc(section.title)}</summary><dl>${section.items.map(item=>`<dt>${esc(item.label)}</dt><dd>${esc(item.value)}</dd>`).join('')}</dl><div class="citations">${section.sources.map(source=>external(source.url,source.label)).join(' · ')}</div></details>`).join('') : '';
  $('#details-content').innerHTML = `<p class="detail-kicker">${esc(labels[row.category]?.[0]||row.category)} / ${esc(row.paper_id)}</p><h2 id="details-title">${esc(row.model)}</h2><p class="detail-subtitle">${esc(row.paper)}<br>${esc(row.setting)}</p><div class="detail-scores">${metrics.map(metric=>`<div><span>${metricNames[metric]}</span><strong>${row[metric]??'—'}</strong></div>`).join('')}</div><button class="primary-button detail-compare" id="detail-compare" data-id="${esc(row.id)}">${state.selected.includes(row.id)?'从对比中移除':'加入对比'} <span>＋</span></button>${sections}<section class="detail-section"><h3>代码与 LIBERO 后训练权重</h3>${evidence?['training_code','libero_weights'].map(kind=>`<p>${releaseCell(evidence[kind],kind)}<br>${esc(evidence[kind]?.note)}</p>`).join(''):''}<p>公开状态表示官方发布内容已核查，不等于本项目已复现分数。</p></section><section class="detail-section"><h3>来源与备注</h3><p>${esc(row.notes||'原论文主结果。')}</p>${external(row.source_url+(row.source_type==='paper_pdf'?'#page='+row.source_page:''),'查看成绩原始出处')}<p>核验日期 ${esc(evidence?.verified_at||row.verified_at)}<br>Record ID: ${esc(row.id)}</p></section>`;
  $('#details').scrollTop=0;
  $('#details').showModal();
}
function showComparison() {
  const rows = state.selected.map(id=>state.rows.find(row=>row.id===id)).filter(Boolean);
  if(rows.length<2)return;
  const colors = ['#8b9f76','#839caa','#b4938c'];
  $('#comparison-content').innerHTML = `<div class="comparison-legend" style="--count:${rows.length}">${rows.map((row,index)=>`<article class="comparison-model" style="--comparison-color:${colors[index]}"><h3>${esc(row.model)}</h3><p>${esc(row.paper_id)} · ${esc(row.source_table)}</p><p>${esc(row.setting)}</p>${external(row.source_url,'来源')}</article>`).join('')}</div>${metrics.map(metric=>`<section class="comparison-metric"><h3>${metricNames[metric]}</h3>${rows.map((row,index)=>`<div class="comparison-bar-row" style="--comparison-color:${colors[index]}"><span title="${esc(row.model)} · ${esc(row.paper_id)}">${esc(row.model)}</span><span class="comparison-bar" aria-hidden="true">${row[metric]!=null?`<i style="--score:${row[metric]}%"></i>`:''}</span><strong>${row[metric]??'—'}</strong></div>`).join('')}<div class="comparison-axis"><span>0</span><span>50</span><span>100%</span></div></section>`).join('')}`;
  $('#comparison').showModal();
}
$('#leaderboard tbody').addEventListener('click',event=>{
  const button=event.target.closest('[data-details]');
  if(button)showDetails(state.rows.find(row=>row.id===button.dataset.details));
});
$('#leaderboard tbody').addEventListener('change',event=>{
  if(!event.target.matches('[data-compare]'))return;
  const id=event.target.dataset.compare;
  selectComparison(state.rows.find(row=>row.id===id));
  [...document.querySelectorAll('[data-compare]')].find(input=>input.dataset.compare===id)?.focus({preventScroll:true});
});
$('#compare-chips').addEventListener('click',event=>{
  const button=event.target.closest('[data-remove]');
  if(!button)return;
  state.selected=state.selected.filter(id=>id!==button.dataset.remove);
  render();updateTray();
  ($('#compare-tray').hidden?$('#search'):$('#clear-comparison')).focus({preventScroll:true});
});
$('#details-content').addEventListener('click',event=>{
  const button=event.target.closest('#detail-compare');
  if(!button)return;
  selectComparison(state.rows.find(row=>row.id===button.dataset.id));
  button.innerHTML=`${state.selected.includes(button.dataset.id)?'从对比中移除':'加入对比'} <span>＋</span>`;
});
$('#clear-comparison').onclick=()=>{state.selected=[];render();updateTray();$('#search').focus({preventScroll:true});};
$('#open-comparison').onclick=showComparison;
$('#close-comparison').onclick=()=>$('#comparison').close();
$('.close').onclick=()=>$('#details').close();
['search','filter-track','filter-suite','filter-role'].forEach(id=>document.getElementById(id).addEventListener('input',render));
$('#reset').onclick=()=>{
  ['search','filter-track','filter-suite','filter-role'].forEach(id=>document.getElementById(id).value='');
  state.metric='average';state.direction='desc';render();
  $('.filter-menu').open=false;
  $('.filter-menu summary').focus({preventScroll:true});
};
document.querySelectorAll('[data-track]').forEach(button=>button.onclick=()=>{$('#filter-track').value=button.dataset.track;render();});
document.querySelectorAll('[data-sort]').forEach(button=>button.onclick=()=>setMetric(button.dataset.sort));
document.querySelectorAll('[data-suite]').forEach(button=>button.onclick=()=>setMetric(button.dataset.suite,true));
$('#restore-average').onclick=()=>setMetric('average',true);
document.addEventListener('keydown',event=>{
  if(event.key==='/'&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&!event.target.closest('input,textarea,select,[contenteditable="true"]')&&!document.querySelector('dialog[open]')){event.preventDefault();$('#search').focus();}
  if(event.key==='Escape')$('.filter-menu').open=false;
});
document.addEventListener('click',event=>{if(!event.target.closest('.filter-menu'))$('.filter-menu').open=false;});
async function init() {
  const responses=await Promise.all([fetch('../data/libero_results.jsonl'),fetch('../data/libero_details.json')]);
  for(const response of responses)if(!response.ok)throw Error(`HTTP ${response.status}`);
  state.rows=(await responses[0].text()).trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
  state.details=await responses[1].json();
  $('#total-records').textContent=state.rows.length;
  $('#model-count').textContent=new Set(state.rows.map(row=>row.model)).size;
  $('#verified-date').textContent=state.rows.map(row=>row.verified_at).filter(Boolean).sort().at(-1)||'—';
  state.rows.push({id:'ours-placeholder',model:'ours',placeholder:true,setting:'待填结果',spatial:null,object:null,goal:null,long:null,average:null});
  render();
}
init().catch(error=>{$('#leaderboard tbody').innerHTML=`<tr><td colspan="9" class="loading">数据加载失败：${esc(error.message)}。请刷新重试。</td></tr>`;});
