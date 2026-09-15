const {test}=require('node:test');
const assert=require('node:assert/strict');
const {sortByAverage,filterRows}=require('../website/libero-core.js');
test('Avg sorts numerically in both directions, preserves ties and places missing scores last',()=>{
 const rows=[{id:'missing',average:null},{id:'low',average:9},{id:'high',average:98.9},{id:'tie',average:98.9},{id:'zero',average:0}];
 assert.deepEqual(sortByAverage(rows,'desc').map(r=>r.id),['high','tie','low','zero','missing']);
 assert.deepEqual(sortByAverage(rows,'asc').map(r=>r.id),['zero','low','high','tie','missing']);
 assert.equal(rows[0].id,'missing');
});
test('filters retain source-specific rows and apply sorting to the matching subset',()=>{
 const rows=[{id:'a',model:'π0',category:'Foundation',average:94.2},{id:'b',model:'π0',category:'Foundation',average:94.4},{id:'c',model:'DreamWAM',category:'WAM',average:98.9}];
 assert.deepEqual(filterRows(rows,{query:'π0',direction:'desc'}).map(r=>r.id),['b','a']);
 assert.deepEqual(filterRows(rows,{track:'WAM',direction:'asc'}).map(r=>r.id),['c']);
});

test('suite sorting uses the selected metric and keeps missing values last',()=>{
 const rows=[{id:'a',spatial:0,average:99},{id:'b',spatial:null,average:100},{id:'c',spatial:90,average:80}];
 assert.deepEqual(filterRows(rows,{metric:'spatial'}).map(r=>r.id),['c','a','b']);
 assert.deepEqual(filterRows(rows,{metric:'spatial',direction:'asc'}).map(r=>r.id),['a','c','b']);
});
test('comparison keeps independent records, caps at three, and permits removal when full',()=>{
 const {toggleComparison}=require('../website/libero-core.js');
 const selected=['pi0-source-a','pi0-source-b','dreamwam'];
 assert.deepEqual(toggleComparison(selected,{id:'fourth'}),{ids:selected,status:'full'});
 assert.deepEqual(toggleComparison(selected,{id:'pi0-source-a'}),{ids:['pi0-source-b','dreamwam'],status:'removed'});
 assert.deepEqual(toggleComparison([],{id:'ours',placeholder:true}),{ids:[],status:'pending'});
 assert.deepEqual(toggleComparison(['pi0-source-a'],{id:'pi0-source-b'}),{ids:['pi0-source-a','pi0-source-b'],status:'added'});
 assert.deepEqual(selected,['pi0-source-a','pi0-source-b','dreamwam']);
});
test('Plus training filters and pending records retain honest scores and counts',()=>{
 const core=require('../website/libero-core.js');
 const rows=[{id:'reported',model:'OpenVLA',training_group:'baseline',total:15.6},{id:'pending',verification_status:'pending',total:99},{id:'ours',placeholder:true}];
 assert.deepEqual(core.filterRows(rows,{training:'baseline',metric:'total'}).map(r=>r.id),['reported']);
 assert.deepEqual(core.toggleComparison([] ,rows[1]),{ids:[],status:'pending'});
 assert.equal(core.prepareRows(rows,'libero-plus')[1].total,null);
 assert.equal(core.recordStats(core.prepareRows(rows,'libero-plus')).records,1);
 assert.deepEqual(core.benchmarks['libero-plus'].metrics,['camera','robot','language','light','background','noise','layout','total']);
 assert.equal(core.prepareRows([{id:'unknown',model:'Unspecified'}],'libero-plus')[0].category,'');
});
test('aggregation filter separates source-reported totals from macro averages',()=>{
 const rows=[{id:'official',aggregation:'benchmark_total',total:43.9},{id:'paper',aggregation:'macro_average',total:45.81}];
 assert.deepEqual(filterRows(rows,{aggregation:'benchmark_total',metric:'total'}).map(r=>r.id),['official']);
});

test('RoboTwin Clean-only uses its own metrics and preserves unknown placeholders', () => {
  const core = require('../website/libero-core.js');
  assert.deepEqual(core.benchmarks['robotwin-clean'].metrics, ['c2c','c2r','average']);
  const rows = core.prepareRows([{id:'ours',placeholder:true,c2c:100,c2r:100,average:100}], 'robotwin-clean');
  assert.equal(rows[0].c2c,null);
  assert.equal(core.recordStats(rows).records,0);
});
