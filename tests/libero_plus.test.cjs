const { test } = require('node:test');
const assert = require('node:assert/strict');
const { selectRows } = require('../website/libero-plus/app.js');

const rows = [
  {model: 'Alpha', notes: '官方基线', training_group: 'baseline', total: 25, camera: null},
  {model: 'Beta', notes: '训练增强', training_group: 'plus_sft', total: 80, camera: 0},
  {model: 'Gamma', notes: '官方基线', training_group: 'baseline', total: null, camera: 50},
];
test('numeric ordering keeps unknown scores last in both directions', () => {
  assert.deepEqual(selectRows(rows, {sort: 'camera', direction: 'desc'}).map(r => r.model), ['Gamma', 'Beta', 'Alpha']);
  assert.deepEqual(selectRows(rows, {sort: 'camera', direction: 'asc'}).map(r => r.model), ['Beta', 'Gamma', 'Alpha']);
});
test('search combines with training filter and does not mutate data', () => {
  assert.deepEqual(selectRows(rows, {query: '官方', training: 'baseline'}).map(r => r.model), ['Alpha', 'Gamma']);
  assert.deepEqual(selectRows(rows, {query: 'beta', training: 'baseline'}), []);
  assert.equal(rows[0].model, 'Alpha');
});
