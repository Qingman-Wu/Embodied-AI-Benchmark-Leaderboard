(function(root){
  const benchmarks={
    libero:{name:'LIBERO',metrics:['spatial','object','goal','long','average'],aggregate:'average',file:'libero_results.jsonl'},
    'libero-plus':{name:'LIBERO-Plus',metrics:['camera','robot','language','light','background','noise','layout','total'],aggregate:'total',file:'libero_plus_results.jsonl'},
    'robotwin-clean':{name:'RoboTwin 2.0',metrics:['c2c','c2r','average'],aggregate:'average',file:'robotwin_clean_results.jsonl'}
  };
  function isPending(row){return !!row.placeholder||row.verification_status==='pending';}
  function prepareRows(rows,benchmark){
    return rows.map(row=>{
      const prepared={...row};
      if(benchmark==='libero-plus') {
        const known={'OpenVLA':'Open-source VLA','OpenVLA-OFT':'Open-source VLA','NORA':'Open-source VLA','π0':'Foundation Robot Model','pi0':'Foundation Robot Model','π0.5':'Foundation Robot Model'};
        prepared.category=row.category||known[row.model]||'';
        prepared.paper_id=row.paper_id||row.source_table||'';
      }
      if(isPending(row))for(const metric of benchmarks[benchmark].metrics)prepared[metric]=null;
      return prepared;
    });
  }
  function recordStats(rows){
    const reported=rows.filter(row=>!isPending(row));
    return {records:reported.length,models:new Set(reported.map(row=>row.model)).size,date:reported.map(row=>row.verified_at).filter(Boolean).sort().at(-1)||'—'};
  }
  function sortByAverage(rows,direction='desc') {
    return sortByMetric(rows,'average',direction);
  }
  function sortByMetric(rows,metric='average',direction='desc') {
    return [...rows].sort((a,b)=>{
      const av=Number.isFinite(a[metric]),bv=Number.isFinite(b[metric]);
      if(!av||!bv)return av?-1:bv?1:0;
      return (a[metric]-b[metric])*(direction==='asc'?1:-1);
    });
  }
  function filterRows(rows,{query='',track='',suite='',role='',training='',aggregation='',metric='average',direction='desc'}={}) {
    const q=query.trim().toLowerCase();
    return sortByMetric(rows.filter(r=>(!q||JSON.stringify(r).toLowerCase().includes(q))&&(!track||r.category===track)&&(!suite||r.suite===suite)&&(!role||r.result_role===role)&&(!training||r.training_group===training)&&(!aggregation||r.aggregation===aggregation)),metric,direction);
  }
  function toggleComparison(ids,row) {
    if(isPending(row))return {ids:[...ids],status:'pending'};
    if(ids.includes(row.id))return {ids:ids.filter(id=>id!==row.id),status:'removed'};
    if(ids.length>=3)return {ids:[...ids],status:'full'};
    return {ids:[...ids,row.id],status:'added'};
  }
  const api={benchmarks,isPending,prepareRows,recordStats,sortByAverage,sortByMetric,filterRows,toggleComparison};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.LiberoCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
