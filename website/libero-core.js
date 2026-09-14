(function(root){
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
  function filterRows(rows,{query='',track='',suite='',role='',metric='average',direction='desc'}={}) {
    const q=query.trim().toLowerCase();
    return sortByMetric(rows.filter(r=>(!q||JSON.stringify(r).toLowerCase().includes(q))&&(!track||r.category===track)&&(!suite||r.suite===suite)&&(!role||r.result_role===role)),metric,direction);
  }
  function toggleComparison(ids,row) {
    if(row.placeholder)return {ids:[...ids],status:'pending'};
    if(ids.includes(row.id))return {ids:ids.filter(id=>id!==row.id),status:'removed'};
    if(ids.length>=3)return {ids:[...ids],status:'full'};
    return {ids:[...ids,row.id],status:'added'};
  }
  const api={sortByAverage,sortByMetric,filterRows,toggleComparison};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.LiberoCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
