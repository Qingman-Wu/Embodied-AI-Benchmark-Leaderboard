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
