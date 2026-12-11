const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { transformSync } = require('esbuild');

// Transpile the pure calculation modules in memory; no generated files or test dependencies.
require.extensions['.ts'] = (module, filename) => {
  const { code } = transformSync(fs.readFileSync(filename, 'utf8'), {
    loader: 'ts', format: 'cjs', target: 'es2022',
  });
  module._compile(code, filename);
};
const { calculate, availableClasses, holeClasses, shaftClasses } = require('../src/lib/fits.ts');
const { formatDeviation, formatSize } = require('../src/lib/fitFormatting.ts');
const { itWidths } = require('../src/lib/data/it-widths.ts');
const chart = require('../src/lib/data/machiningcharts-iso286.json');

test('every published endpoint matches, including both sides of each size boundary', () => {
  for (const row of chart.rows) {
    for (const col of chart.columns.filter(c => c.endsWith('_lower_um'))) {
      const cls = col.replace('_lower_um', '');
      const hole = /^[A-Z]/.test(cls);
      for (const n of [row.over_mm === 0 ? 1 : row.over_mm + 0.001, row.up_to_mm]) {
        const run = () => calculate(n, hole ? cls : 'H7', hole ? 'h6' : cls);
        if (row[col] === null) {
          assert.throws(run, /not defined/);
          assert.ok(!availableClasses(n, hole).includes(cls));
        } else {
          const result = run();
          const zone = hole ? result.hole : result.shaft;
          assert.deepEqual(zone, [row[col], row[`${cls}_upper_um`]], `${n} ${cls}`);
          const index = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500].findIndex(b => n <= b);
          assert.equal(zone[1] - zone[0], itWidths[index][Number(cls.match(/\d+$/)[0]) - 1]);
        }
      }
    }
  }
});

test('all exposed classes calculate at a supported nominal size', () => {
  for (const cls of holeClasses) calculate(25, cls, 'h6');
  for (const cls of shaftClasses) calculate(25, 'H7', cls);
});

test('reference fits and new corrected hole classes', () => {
  const r = calculate(25, 'H7', 'g6');
  assert.deepEqual([r.min, r.max, r.type], [7, 41, 'Clearance']);
  assert.deepEqual(calculate(8, 'K6', 'h6').hole, [-7, 2]);
  assert.deepEqual(calculate(20, 'K7', 'h6').hole, [-15, 6]);
  assert.deepEqual(calculate(150, 'H7', 'f6').shaft, [-68, -43]);
});

test('independent deviation intervals and undefined T/t entries', () => {
  assert.deepEqual(calculate(40, 'C11', 'h6').hole, [120, 280]);
  assert.deepEqual(calculate(40.001, 'C11', 'h6').hole, [130, 290]);
  assert.throws(() => calculate(24, 'T7', 'h6'), /not defined/);
  assert.throws(() => calculate(24, 'H7', 't6'), /not defined/);
  assert.deepEqual(calculate(24.001, 'T7', 't6').shaft, [41, 54]);
});

test('fine and coarse grades preserve widths and fractional micrometres', () => {
  assert.deepEqual(calculate(25, 'H1', 'js2').shaft, [-1.25, 1.25]);
  assert.deepEqual(calculate(25, 'H18', 'h18').hole, [0, 3300]);
  assert.equal(formatDeviation(0.75, 'mm'), '+0.00075');
  assert.equal(formatSize(25, 0.75), '25.00075');
});

test('reject unsupported classes, ranges and nonpositive physical dimensions', () => {
  for (const n of [0, -1, 501, NaN, Infinity, '']) assert.throws(() => calculate(n, 'H7', 'h6'));
  for (const cls of ['A7', 'H01', 'H0', 'H19', 'h7']) assert.throws(() => calculate(25, cls, 'h6'));
  assert.throws(() => calculate(0.001, 'H18', 'h18'), /nonpositive/);
});
