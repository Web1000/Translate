const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createFocusKeeper } = require('../src/focus.cjs');
function fakeWindows() {
  const state = { foreground: 10, owners: { 10: 1, 20: 2, 99: 500 }, closed: new Set(), focused: [] };
  return { state, api: { foreground: () => state.foreground, processOf: window => state.owners[window], exists: window => !state.closed.has(window), focus: window => { state.focused.push(window); return true; } } };
}
test('closing returns to the last app used, never to our own windows', async () => {
  const { state, api } = fakeWindows();
  const keeper = createFocusKeeper(api, { ownProcess: 500, intervalMs: 5 });
  keeper.start();
  state.foreground = 20; await new Promise(resolve => setTimeout(resolve, 30));
  state.foreground = 99; await new Promise(resolve => setTimeout(resolve, 30));
  keeper.stop();
  assert.equal(keeper.restore(), true); assert.deepEqual(state.focused, [20]);
  assert.equal(keeper.restore(), false);
});
test('a closed app or a system without the Windows API is left alone', () => {
  const { state, api } = fakeWindows();
  const keeper = createFocusKeeper(api, { ownProcess: 500 });
  keeper.start(); keeper.stop(); state.closed.add(10);
  assert.equal(keeper.restore(), false); assert.deepEqual(state.focused, []);
  const unavailable = createFocusKeeper(null);
  unavailable.start(); unavailable.stop(); assert.equal(unavailable.restore(), false);
});
