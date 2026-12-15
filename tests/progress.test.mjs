import test from 'node:test';
import assert from 'node:assert/strict';
import { progressCounts } from '../src/portal.js';

const criteria = ['A1', 'A2', 'A3', 'A4'].map(id => ({ id }));

test('only completed activities contribute to their own group', () => {
  const items = [
    { criterion: 'A1', completed: true, days: 4 },
    { criterion: 'A1', completed: false },
    { criterion: 'A3', completed: true },
    { criterion: 'A3', completed: true },
    { criterion: 'A4', completed: false, days: 30 }
  ];
  assert.deepEqual(progressCounts(criteria, items), { A1: 1, A2: 0, A3: 2, A4: 0 });
});

test('A4 adds days from old guest records and new records without rounding or capping the total', () => {
  const items = [
    { criterion: 'A4', completed: true, days: '12' },
    { criterion: 'A4', completed: true, days: 18 }
  ];
  assert.equal(progressCounts(criteria, items).A4, 30);
  items.push({ criterion: 'A4', completed: true, days: 2 });
  assert.equal(progressCounts(criteria, items).A4, 32);
});
