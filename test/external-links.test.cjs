const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openLink } = require('../src/external-links.cjs');
test('each link name opens exactly its own page', async () => {
  const opened = [];
  await openLink('rate', async url => { opened.push(url); });
  await openLink('report', async url => { opened.push(url); });
  assert.deepEqual(opened, ['https://apps.microsoft.com/detail/9NCVJBVW5DXL', 'https://github.com/Web1000/Translate/issues']);
});
test('anything other than a known link name opens nothing', async () => {
  const opened = [];
  const names = ['', 'Rate', 'unknown', 'https://example.com', 'https://github.com/Web1000/Translate/issues', 'file:///C:/Windows/System32/calc.exe',
    'constructor', '__proto__', 'toString', 'hasOwnProperty', undefined, null, 0, ['rate'], { name: 'rate' }, { toString: () => 'rate' }];
  for (const name of names) await assert.rejects(openLink(name, async url => { opened.push(url); }), /^Error: Unsupported request\.$/);
  assert.deepEqual(opened, []);
});
test('a browser failure becomes a plain message', async () => {
  const fail = () => { throw new Error('Failed to open: 0x483'); };
  await assert.rejects(openLink('rate', async () => fail()), /^Error: Could not open your browser\./);
  await assert.rejects(openLink('rate', fail), /^Error: Could not open your browser\./);
});
