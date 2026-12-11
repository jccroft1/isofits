const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { transformSync } = require('esbuild');
const { renderToStaticMarkup } = require('react-dom/server');
const { createElement } = require('react');

for (const extension of ['.ts', '.tsx']) {
  require.extensions[extension] = (module, filename) => {
    const { code } = transformSync(fs.readFileSync(filename, 'utf8'), {
      loader: extension === '.tsx' ? 'tsx' : 'ts',
      jsx: 'automatic', format: 'cjs', target: 'es2022',
    });
    module._compile(code, filename);
  };
}
require.extensions['.css'] = () => {};
const FitRangeChart = require('../src/components/organisms/FitRangeChart/FitRangeChart.tsx').default;
const { calculate } = require('../src/lib/fits.ts');

function render(result, unit = 'µm') {
  return renderToStaticMarkup(createElement(FitRangeChart, { result, unit }));
}

test('clearance, interference and transition ranges show the appropriate segments', () => {
  for (const [shaft, negative, positive] of [['g6', false, true], ['p6', true, false], ['js6', true, true]]) {
    const result = calculate(25, 'H7', shaft);
    const html = render(result);
    assert.equal(html.includes('class="fit-range-negative"'), negative);
    assert.equal(html.includes('class="fit-range-positive"'), positive);
    assert.ok(html.includes(`${result.type} fit`));
    assert.ok(!/NaN|Infinity/.test(html));
  }
});

test('selected units preserve fractional endpoints', () => {
  const result = calculate(25, 'H1', 'js2');
  assert.ok(render(result).includes('Minimum: −1.25 µm'));
  assert.ok(render(result, 'mm').includes('Minimum: −0.00125 mm'));
  assert.ok(render(result, 'mm').includes('Maximum: +0.00275 mm'));
});

test('touching zero and coarse grades have finite geometry and bounded ticks', () => {
  for (const result of [calculate(25, 'H7', 'h6'), calculate(25, 'H18', 'h18')]) {
    const html = render(result);
    assert.ok(!html.includes('class="fit-range-negative"'));
    assert.ok(!/NaN|Infinity/.test(html));
    assert.equal((html.match(/text-anchor="middle"/g) || []).length, 9);
  }
});
