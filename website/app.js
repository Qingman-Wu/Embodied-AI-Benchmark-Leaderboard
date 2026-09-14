const state={rows:[],filtered:[],details:{},direction:'desc'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label={'Open-source VLA':['VLA','vla'],'Foundation Robot Model':['Foundation','foundation'],'World Action Model':['WAM','wam'],'Reference Policy':['Reference','reference']};
const external=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
function releaseCell(asset){
  if(!asset)return '<span class="release unknown">待核实</span>';
  return `<span class="release ${esc(asset.status)}" title="${esc(asset.note)}">${asset.url?external(asset.url,asset.label):esc(asset.label)}</span>`;
}
function render(){
  state.filtered=LiberoCore.filterRows(state.rows,{query:document.querySelector('#search').value,track:document.querySelector('#filter-track').value,suite:document.querySelector('#filter-suite').value,role:document.querySelector('#filter-role').value,direction:state.direction});
  document.querySelector('#record-count').textContent=state.filtered.length;
  document.querySelector('#model-count').textContent=new Set(state.rows.map(r=>r.model)).size;
  document.querySelector('#avg-heading').setAttribute('aria-sort',state.direction==='desc'?'descending':'ascending');
  document.querySelector('#sort-avg').textContent=`Avg ${state.direction==='desc'?'↓':'↑'}`;
  document.querySelector('#sort-avg').setAttribute('aria-label',`按 Avg ${state.direction==='desc'?'升序':'降序'}排序`);
  document.querySelector('#leaderboard tbody').innerHTML=state.filtered.map((r,i)=>{
    const [t,c]=label[r.category]||[r.category,'reference'];
    const d=state.details[r.id];
    return `<tr><td><span class="track ${c}">${esc(t)}</span></td><td class="model">${esc(r.model)}</td><td class="source">${external(r.source_url,r.paper_id)} · ${esc(r.source_table)}<br><span class="setting">${esc(r.setting)}</span></td>${['spatial','object','goal','long'].map(k=>`<td class="score">${r[k]??'—'}</td>`).join('')}<td class="score avg">${r.average??'—'}</td><td class="role">${r.result_role==='main'?'★ Main':'Baseline'}</td><td>${releaseCell(d?.training_code)}</td><td>${releaseCell(d?.libero_weights)}</td><td><button class="details-btn" data-index="${i}" aria-label="查看 ${esc(r.model)} 的实验详情">View ↗</button></td></tr>`;
  }).join('')||'<tr><td colspan="12" class="loading">No matching records</td></tr>';
  document.querySelectorAll('.details-btn').forEach(b=>b.onclick=()=>details(state.filtered[+b.dataset.index]));
}
function details(r){
  const d=state.details[r.id];
  const sections=d?d.sections.map(s=>`<section class="detail-section"><h3>${esc(s.title)}</h3><dl>${s.items.map(item=>`<dt>${esc(item.label)}</dt><dd>${esc(item.value)}</dd>`).join('')}</dl><div class="citations">${s.sources.map(src=>external(src.url,src.label)).join(' · ')}</div></section>`).join(''):'';
  document.querySelector('#details-content').innerHTML=`<p class="detail-kicker">LIBERO · EXPERIMENT RECORD</p><h2 id="details-title">${esc(r.model)}</h2><p>${esc(r.paper)} · ${esc(r.source_table)}</p><div class="detail-scores">${['spatial','object','goal','long','average'].map(k=>`<div><span>${k==='average'?'Avg':k}</span><strong>${r[k]??'—'}</strong></div>`).join('')}</div>${sections}<section class="detail-section"><h3>代码与 LIBERO 后训练权重</h3>${d?['training_code','libero_weights'].map(k=>`<p>${releaseCell(d[k])}<br>${esc(d[k].note)}</p>`).join(''):''}<p class="setting">公开状态表示官方发布内容已核查；不等于我们已复现分数。仅在来源明确时标注权重与表中成绩的对应关系。</p></section><section class="detail-section"><h3>来源与合并备注</h3><p>${esc(r.notes||'原论文主结果。')}</p>${external(r.source_url+(r.source_type==='paper_pdf'?'#page='+r.source_page:''),'查看分数原始出处')}<p class="setting">核查日期：${esc(d?.verified_at||r.verified_at)} · Record ID: ${esc(r.id)}</p></section>`;
  document.querySelector('#details').showModal();
}
async function init(){
  const responses=await Promise.all([fetch('../data/libero_results.jsonl'),fetch('../data/libero_details.json')]);
  for(const res of responses)if(!res.ok)throw Error(`HTTP ${res.status}`);
  state.rows=(await responses[0].text()).trim().split('\n').map(JSON.parse);
  state.details=await responses[1].json();
  render();
}
['search','filter-track','filter-suite','filter-role'].forEach(id=>document.getElementById(id).oninput=render);
document.getElementById('sort-avg').onclick=()=>{state.direction=state.direction==='desc'?'asc':'desc';render()};
document.getElementById('reset').onclick=()=>{['search','filter-track','filter-suite','filter-role'].forEach(id=>document.getElementById(id).value='');state.direction='desc';render()};
document.querySelector('.close').onclick=()=>document.querySelector('#details').close();
init().catch(e=>document.querySelector('#leaderboard tbody').innerHTML=`<tr><td colspan="12" class="loading">Unable to load data: ${esc(e.message)}</td></tr>`);
