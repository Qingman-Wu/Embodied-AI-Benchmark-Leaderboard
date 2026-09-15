'use strict';
const $ = selector => document.querySelector(selector);
const state = {rows:[], filtered:[], details:{}, direction:'desc', metric:'average', selected:[], benchmark:'libero', datasets:{}};
let metrics = ['spatial','object','goal','long','average'];
const metricNames = {spatial:'Spatial',object:'Object',goal:'Goal',long:'Long',average:'Avg',camera:'Camera',robot:'Robot',language:'Language',light:'Light',background:'Background',noise:'Noise',layout:'Layout',total:'报告总分',c2c:'C2C · Clean',c2r:'C2R · Random'};
const labels = {'RoboTwin Co-train':['Co-train','vla'],'RoboTwin Single':['Single','foundation'],'Open-source VLA':['VLA','vla'],'Foundation Robot Model':['Foundation','foundation'],'World Action Model':['WAM','wam'],'Reference Policy':['Reference','reference']};
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external = (url,text) => !url ? '' : `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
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
  return {query:$('#search').value,track:$('#filter-track').value,suite:$('#filter-suite').value,role:$('#filter-role').value,training:$('#filter-training').value,aggregation:$('#filter-aggregation').value,metric:state.metric,direction:state.direction};
}
function render() {
  const positions = new Map([...document.querySelectorAll('tbody tr[data-id]')].map(row=>[row.dataset.id,row.getBoundingClientRect().top]));
  state.filtered = LiberoCore.filterRows(state.rows,filterOptions());
  const realRows = state.filtered.filter(row=>!LiberoCore.isPending(row));
  $('#record-count').textContent = `${realRows.length} 条${state.filtered.filter(LiberoCore.isPending).length?' + '+state.filtered.filter(LiberoCore.isPending).length+' 待填':''}`;
  $('#sort-description').textContent = `${state.benchmark==='libero-plus'&&!$('#filter-aggregation').value?'跨来源浏览 · ':''}按 ${metricNames[state.metric]} ${state.direction==='desc'?'从高到低':'从低到高'}排序`;
  const activeFilters = ['filter-track','filter-suite','filter-role','filter-training','filter-aggregation'].filter(id=>document.getElementById(id).value).length;
  $('#filter-count').textContent = activeFilters || '';
  document.querySelectorAll('[data-track]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.track===$('#filter-track').value)));
  document.querySelectorAll('[data-suite]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.suite===state.metric)));
  document.querySelectorAll('[data-sort]').forEach(button=>{
    const active = button.dataset.sort===state.metric;
    button.parentElement.setAttribute('aria-sort',active?(state.direction==='desc'?'descending':'ascending'):'none');
    button.innerHTML = `${metricNames[button.dataset.sort]} <span>${active?(state.direction==='desc'?'↓':'↑'):'↕'}</span>`;
    button.setAttribute('aria-label',`按 ${metricNames[button.dataset.sort]} ${active&&state.direction==='desc'?'升序':'降序'}排序`);
  });
  const best = Object.fromEntries(metrics.map(metric=>[metric,state.benchmark==='libero-plus'&&metric==='total'&&!$('#filter-aggregation').value?null:Math.max(...realRows.map(row=>row[metric]).filter(Number.isFinite))]));
  $('#leaderboard tbody').innerHTML = state.filtered.map((row,index)=>{
    const placeholder = row.placeholder;
    const pending = LiberoCore.isPending(row);
    const [track,color] = labels[row.category]||[placeholder?'待填结果':pending?'待核实':'未分类','pending'];
    const evidence = state.details[row.id];
    const scores = metrics.map(metric=>{
      const value = row[metric];
      const classes = ['score',metric===LiberoCore.benchmarks[state.benchmark].aggregate?'avg':'',state.metric===metric?'metric-active':'',value==null?'missing':'',value!=null&&value===best[metric]?'best-score':''].filter(Boolean).join(' ');
      if(pending)return `<td class="score" data-score="${metric}"></td>`;
      return `<td class="${classes}" data-score="${metric}"${value!=null&&value===best[metric]?' title="当前筛选中该项最高成绩"':''}><span class="score-value">${value??'—'}</span>${metric===state.metric&&value!=null?`<span class="score-fill" aria-hidden="true" style="--score:${value}%"><i></i></span>`:''}</td>`;
    }).join('');
    return `<tr data-id="${esc(row.id)}" class="${placeholder?'placeholder-row ':''}${state.selected.includes(row.id)?'selected':''}"><td class="selection-column">${pending?'<span class="pending-mark">◌</span>':`<input class="compare-check" type="checkbox" data-compare="${esc(row.id)}" aria-label="对比 ${esc(row.model)}，${esc(row.paper_id)}" ${state.selected.includes(row.id)?'checked':''}>`}</td><th scope="row" class="model-column"><div class="model-main"><span class="row-index">${pending||state.benchmark==='libero-plus'?'—':String(index+1).padStart(2,'0')}</span>${placeholder?'<span class="model-button">ours</span>':`<button class="model-button" data-details="${esc(row.id)}">${esc(row.model)}</button>`}</div><div class="model-meta"><i class="track-dot ${color}"></i><span>${track}</span>${placeholder?'':`<span>·</span><span class="source" title="${esc(row.paper_id)}">${esc(row.paper_id)}</span>${row.result_role==='baseline'?'<span class="role-label">Baseline</span>':''}`}</div></th>${scores}<td class="assets-column">${placeholder?'':`<div class="resource-links">${releaseCell(evidence?.training_code,'training_code')}${releaseCell(evidence?.libero_weights,'libero_weights')}</div>`}</td><td class="details-column">${placeholder?'':`<button class="details-btn" data-details="${esc(row.id)}" aria-label="查看 ${esc(row.model)} 的实验详情">↗</button>`}</td></tr>`;
  }).join('') || `<tr><td colspan="${metrics.length+4}" class="loading">没有匹配的记录。试试其他关键词，或重置筛选。</td></tr>`;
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
  const sections = evidence ? (evidence.sections||[]).map((section,index)=>`<details class="detail-section"${index===0?' open':''}><summary>${esc(section.title)}</summary><dl>${section.items.map(item=>`<dt>${esc(item.label)}</dt><dd>${esc(item.value)}</dd>`).join('')}</dl><div class="citations">${(section.sources||[]).map(source=>external(source.url,source.label)).join(' · ')}</div></details>`).join('') : '';
  const resourceHeading=state.benchmark==='libero'?'代码与 LIBERO 后训练权重':'代码与模型权重';
  $('#details-content').innerHTML = `<p class="detail-kicker">${esc(labels[row.category]?.[0]||row.category)} / ${esc(row.paper_id)}</p><h2 id="details-title">${esc(row.model)}</h2><p class="detail-subtitle">${esc(row.paper)}<br>${esc(row.setting)}${row.aggregation_label?'<br>聚合口径：'+esc(row.aggregation_label):''}</p><div class="detail-scores">${metrics.map(metric=>`<div><span>${metricNames[metric]}</span><strong>${LiberoCore.isPending(row)?'':row[metric]??'—'}</strong></div>`).join('')}</div><button class="primary-button detail-compare" id="detail-compare" ${LiberoCore.isPending(row)?'disabled':''} data-id="${esc(row.id)}">${state.selected.includes(row.id)?'从对比中移除':'加入对比'} <span>＋</span></button>${sections}<section class="detail-section"><h3>${resourceHeading}</h3>${evidence?['training_code','libero_weights'].map(kind=>`<p>${releaseCell(evidence[kind],kind)}<br>${esc(evidence[kind]?.note)}</p>`).join(''):''}<p>${evidence?'公开状态表示官方发布内容已核查，不等于本项目已复现分数。':'本条代码与权重链接尚未单独核验；成绩来源见下方。'}</p></section><section class="detail-section"><h3>来源与备注</h3><p>${esc(row.source_table)} · ${esc(row.source_version)}</p><p>${esc(row.notes||'尚无补充备注。')}</p>${external(row.source_url&&row.source_url+(row.source_type==='paper_pdf'?'#page='+row.source_page:''),'查看成绩原始出处')}<p>核验日期 ${esc(evidence?.verified_at||row.verified_at||'待核实')}<br>Record ID: ${esc(row.id)}</p></section>`;
  $('#details').scrollTop=0;
  $('#details').showModal();
}
function showComparison() {
  const rows = state.selected.map(id=>state.rows.find(row=>row.id===id)).filter(Boolean);
  if(rows.length<2)return;
  const colors = ['#8b9f76','#839caa','#b4938c'];
  $('#comparison-content').innerHTML = `<div class="comparison-legend" style="--count:${rows.length}">${rows.map((row,index)=>`<article class="comparison-model" style="--comparison-color:${colors[index]}"><h3>${esc(row.model)}</h3><p>${esc(row.paper_id)} · ${esc(row.source_table)}</p><p>${esc(row.setting)}</p><p>${esc(row.aggregation_label||'')}</p>${external(row.source_url,'来源')}</article>`).join('')}</div>${metrics.map(metric=>`<section class="comparison-metric"><h3>${metricNames[metric]}</h3>${rows.map((row,index)=>`<div class="comparison-bar-row" style="--comparison-color:${colors[index]}"><span title="${esc(row.model)} · ${esc(row.paper_id)}">${esc(row.model)}</span><span class="comparison-bar" aria-hidden="true">${row[metric]!=null?`<i style="--score:${row[metric]}%"></i>`:''}</span><strong>${LiberoCore.isPending(row)?'':row[metric]??'—'}</strong></div>`).join('')}<div class="comparison-axis"><span>0</span><span>50</span><span>100%</span></div></section>`).join('')}`;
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
['search','filter-track','filter-suite','filter-role','filter-training','filter-aggregation'].forEach(id=>document.getElementById(id).addEventListener('input',render));
$('#reset').onclick=()=>{
  ['search','filter-track','filter-suite','filter-role','filter-training','filter-aggregation'].forEach(id=>document.getElementById(id).value='');
  state.metric=LiberoCore.benchmarks[state.benchmark].aggregate;state.direction='desc';render();
  $('.filter-menu').open=false;
  $('.filter-menu summary').focus({preventScroll:true});
};
document.querySelectorAll('[data-track]').forEach(button=>button.onclick=()=>{$('#filter-track').value=button.dataset.track;render();});
$('#leaderboard thead').addEventListener('click',event=>{const button=event.target.closest('[data-sort]');if(button)setMetric(button.dataset.sort);});
$('.suite-grid').addEventListener('click',event=>{const button=event.target.closest('[data-suite]');if(button)setMetric(button.dataset.suite,true);});
$('#restore-average').onclick=()=>setMetric(LiberoCore.benchmarks[state.benchmark].aggregate,true);
document.addEventListener('keydown',event=>{
  if(event.key==='/'&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&!event.target.closest('input,textarea,select,[contenteditable="true"]')&&!document.querySelector('dialog[open]')){event.preventDefault();$('#search').focus();}
  if(event.key==='Escape')$('.filter-menu').open=false;
});
document.addEventListener('click',event=>{if(!event.target.closest('.filter-menu'))$('.filter-menu').open=false;});
const liberoCards=$('.suite-grid').innerHTML;
const liberoGuide=$('.reading-guide p').textContent;
const initialTracks=$('#filter-track').innerHTML;
let switchVersion=0;
function applyBenchmark(key) {
  const config=LiberoCore.benchmarks[key];
  state.benchmark=key;metrics=config.metrics;state.metric=config.aggregate;state.direction='desc';state.selected=[];
  const dataset=state.datasets[key];
  state.rows=LiberoCore.prepareRows([...dataset.rows,{id:key+'-ours-placeholder',model:'ours',placeholder:true,setting:'待填结果'}],key);
  state.details=dataset.details;
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
  ['search','filter-track','filter-suite','filter-role','filter-training','filter-aggregation'].forEach(id=>document.getElementById(id).value='');
  $('.filter-menu').open=false;
  document.body.classList.toggle('plus-view',key==='libero-plus');
  document.body.classList.toggle('robotwin-view',key==='robotwin-clean');
  document.querySelector('.benchmark-switch').style.setProperty('--active-tab',Object.keys(LiberoCore.benchmarks).indexOf(key));
  document.title=config.name+' Leaderboard · Embodied AI';
  $('.hero h1').innerHTML=config.name+'<br><em>Leaderboard.</em>';
  $('.hero-copy .eyebrow').innerHTML='<span class="status-dot"></span> OPEN BENCHMARK / VOL. '+(key==='libero'?'01':'02');
  $('.explorer-heading').innerHTML=key==='libero'?'<span>FOUR WAYS TO GENERALIZE</span><span>01 — 04</span>':'<span>SEVEN ROBUSTNESS DIMENSIONS</span><span>01 — 07</span>';
  const translations={camera:'相机视角',robot:'机器人初始状态',language:'语言指令',light:'光照变化',background:'背景变化',noise:'传感器噪声',layout:'场景布局'};
  const diagrams=[...new DOMParser().parseFromString(liberoCards,'text/html').querySelectorAll('svg')].map(svg=>svg.outerHTML);
  $('.suite-grid').innerHTML=key==='libero'?liberoCards:metrics.slice(0,-1).map((metric,index)=>`<button class="suite-card ${['spatial','object','goal','long'][index%4]}" data-suite="${metric}" aria-pressed="false"><span class="suite-index">0${index+1} <span>↗</span></span>${diagrams[index%4]}<span class="suite-label">${metricNames[metric]} <span>${translations[metric]}</span></span><span class="suite-hint">按 ${metricNames[metric]} 排序 <span>→</span></span></button>`).join('');
  $('#suite-count').textContent=key==='libero'?'04':'07';
  $('#suite-count').nextElementSibling.innerHTML=key==='libero'?'评测套件 <small>SUITES</small>':'扰动维度 <small>DIMENSIONS</small>';
  $('.download-link').href='../data/'+config.file;
  $('.table-scroll').setAttribute('aria-label',config.name+' 成绩，可滚动查看');
  $('#leaderboard caption').textContent=config.name+' 模型成功率；勾选最多三个实验记录进行对比';
  $('#leaderboard thead tr').innerHTML='<th class="selection-column"><span title="勾选最多三个实验记录进行对比">＋</span></th><th class="model-column">Model <span class="th-caption">/ 模型</span></th>'+metrics.map(metric=>`<th data-metric="${metric}" aria-sort="none"><button data-sort="${metric}">${metricNames[metric]}</button></th>`).join('')+'<th class="assets-column">Open resources</th><th class="details-column"><span class="sr-only">详情</span></th>';
  $('#filter-suite').innerHTML=key==='libero'?'<option value="">全部套件</option><option value="all">四套件记录</option><option value="long">仅 Long</option>':'<option value="">全部扰动维度</option>';
  const groups=[...new Set(dataset.rows.map(row=>row.training_group).filter(Boolean))];
  const trainingNames={baseline:'基线训练设置',plus_sft:'LIBERO-Plus SFT',unspecified:'来源未充分说明'};
  $('#filter-training').innerHTML='<option value="">全部设置</option>'+groups.map(group=>`<option value="${esc(group)}">${esc(trainingNames[group]||group)}</option>`).join('');
  $('#filter-training').parentElement.hidden=!groups.length;
  $('#filter-aggregation').parentElement.hidden=key==='libero';
  $('.reading-guide p').textContent=key==='libero'?liberoGuide:'Camera、Robot、Language、Light、Background、Noise 与 Layout 分别报告七类扰动成功率。报告总分保留来源值：官方 Benchmark Total、七维非加权平均与四任务套件平均并非同一口径，请使用聚合口径筛选并结合来源比较。';
  $('.table-footer>span:first-child').innerHTML=key==='libero'?'<i class="status-dot"></i> 成功率 % · — 表示来源未报告 · ours 留空待填':'<i class="status-dot"></i> 成功率 % · 总分按来源报告，聚合口径不同，请筛选后比较 · 待核实与 ours 留空';
  $('#filter-track').innerHTML=key==='robotwin-clean'?'<option value="">全部训练方式</option><option value="RoboTwin Co-train">Co-train · 多任务</option><option value="RoboTwin Single">Single · 单任务</option>':initialTracks;
  document.querySelectorAll('[data-track]').forEach(button=>button.hidden=key==='robotwin-clean'&&button.dataset.track!=='');
  if(key==='robotwin-clean') {
    $('.hero-copy .eyebrow').innerHTML='<span class="status-dot"></span> 仅 CLEAN 训练 / C2C + C2R';
    $('.explorer-heading').innerHTML='<span>ONE TRAINING SET · TWO EVALUATIONS</span><span>CLEAN ONLY</span>';
    $('.suite-grid').innerHTML=[['c2c','Clean → Clean','同分布评测'],['c2r','Clean → Random','随机化泛化'],['average','Average','两项成功率均值']].map(([metric,title,subtitle],index)=>`<button class="suite-card ${['spatial','object','goal'][index]}" data-suite="${metric}" aria-pressed="false"><span class="suite-index">0${index+1} <span>↗</span></span>${diagrams[index]}<span class="suite-label">${title}<span>${subtitle}</span></span><span class="suite-hint">按 ${metricNames[metric]} 排序 <span>→</span></span></button>`).join('');
    $('#suite-count').textContent='50';
    $('#suite-count').nextElementSibling.innerHTML='评测任务 <small>TASKS</small>';
    $('#model-count').parentElement.querySelector('span').innerHTML='收录模型 <small>MODELS</small>';
    $('#filter-suite').innerHTML='<option value="">全部 50 个任务</option>';
    $('#filter-training').innerHTML='<option value="">全部训练方式</option><option value="cotrain">Co-train · 50 任务联合训练</option><option value="sft">Single · 单任务 SFT</option>';
    $('#filter-aggregation').parentElement.hidden=true;
    $('.reading-guide p').textContent='仅使用 Clean 训练数据：每任务 50 条演示，共 50 个任务；在 Clean 和 Randomized 场景各评测每任务 100 次。C2C = Clean → Clean；C2R = Clean → Random；Avg = (C2C + C2R) / 2。Co-train 是多任务联合训练，Single 是单任务微调，两者均不是 Clean + Random 混训。混训结果将使用独立榜单。';
    $('.table-footer>span:first-child').innerHTML='<i class="status-dot"></i> Clean-only · C2C / C2R · 官方来源 · ours 留空待填';
  }
  $('#filter-suite').parentElement.hidden=key==='robotwin-clean';
  $('#comparison .drawer-top>span').textContent='SIDE BY SIDE / '+config.name;
  const stats=LiberoCore.recordStats(state.rows);
  $('#total-records').textContent=stats.records;$('#model-count').textContent=stats.models;$('#verified-date').textContent=stats.date;
  document.querySelectorAll('[data-benchmark]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.benchmark===key)));
  render();updateTray();
}
async function switchBenchmark(key,animate=true) {
  if(!LiberoCore.benchmarks[key]||!state.datasets[key]||key===state.benchmark&&state.rows.length)return;
  const version=++switchVersion;
  const main=$('main');
  main.getAnimations().forEach(animation=>animation.cancel());
  const direction=Object.keys(LiberoCore.benchmarks).indexOf(key)>Object.keys(LiberoCore.benchmarks).indexOf(state.benchmark)?1:-1;
  const motion=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(motion)await main.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:`translateX(${-direction*28}px)`}],{duration:150,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});
  if(version!==switchVersion)return;
  applyBenchmark(key);
  main.getAnimations().forEach(animation=>animation.cancel());
  if(motion)main.animate([{opacity:0,transform:`translateX(${direction*28}px)`},{opacity:1,transform:'translateX(0)'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
}
document.querySelectorAll('[data-benchmark]').forEach(button=>button.onclick=()=>{if(location.hash==='#'+button.dataset.benchmark)switchBenchmark(button.dataset.benchmark);else location.hash=button.dataset.benchmark;});
window.addEventListener('hashchange',()=>switchBenchmark(LiberoCore.benchmarks[location.hash.slice(1)]?location.hash.slice(1):'libero'));
async function init() {
  const responses=await Promise.all([fetch('../data/libero_results.jsonl', {cache:'no-cache'}),fetch('../data/libero_details.json', {cache:'no-cache'}),fetch('../data/libero_plus_results.jsonl', {cache:'no-cache'}),fetch('../data/libero_plus_details.json', {cache:'no-cache'}),fetch('../data/robotwin_clean_results.jsonl', {cache:'no-cache'}),fetch('../data/robotwin_clean_details.json', {cache:'no-cache'})]);
  for(const response of responses)if(!response.ok)throw Error(`HTTP ${response.status}`);
  const parse=text=>text.trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
  state.datasets.libero={rows:parse(await responses[0].text()),details:await responses[1].json()};
  state.datasets['libero-plus']={rows:parse(await responses[2].text()),details:await responses[3].json()};
  state.datasets['robotwin-clean']={rows:parse(await responses[4].text()),details:await responses[5].json()};
  await switchBenchmark(LiberoCore.benchmarks[location.hash.slice(1)]?location.hash.slice(1):'libero',false);
}
init().catch(error=>{$('#leaderboard tbody').innerHTML=`<tr><td colspan="${metrics.length+4}" class="loading">数据加载失败：${esc(error.message)}。请刷新重试。</td></tr>`;});
