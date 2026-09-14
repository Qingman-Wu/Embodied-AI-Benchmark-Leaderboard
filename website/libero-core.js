(function(root){
  function sortByAverage(rows,direction='desc') {
    return [...rows].sort((a,b)=>{
      const av=Number.isFinite(a.average),bv=Number.isFinite(b.average);
      if(!av||!bv)return av?-1:bv?1:0;
      return (a.average-b.average)*(direction==='asc'?1:-1);
    });
  }
  function filterRows(rows,{query='',track='',suite='',role='',direction='desc'}={}) {
    const q=query.trim().toLowerCase();
    return sortByAverage(rows.filter(r=>(!q||JSON.stringify(r).toLowerCase().includes(q))&&(!track||r.category===track)&&(!suite||r.suite===suite)&&(!role||r.result_role===role)),direction);
  }
  const api={sortByAverage,filterRows};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.LiberoCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
