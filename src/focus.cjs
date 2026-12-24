// Remembers which app the user is reading in, so closing the popup can return
// to it. Hiding a focused window leaves focus on that invisible window, and
// Windows' own choice of the next window is not reliably the user's app.
function createFocusKeeper(api = loadWindowsApi(), { ownProcess = process.pid, intervalMs = 250 } = {}) {
  let target = null, timer = null;
  function remember() {
    const window = api?.foreground();
    if (window && api.processOf(window) !== ownProcess) target = window;
  }
  return {
    // Follow app switches made while the popup is open.
    start() { remember(); if (api && !timer) timer = setInterval(remember, intervalMs); },
    stop() { clearInterval(timer); timer = null; },
    restore() {
      const window = target;
      target = null;
      return Boolean(window && api.exists(window) && api.focus(window));
    }
  };
}
function loadWindowsApi() {
  if (process.platform !== 'win32') return null;
  try {
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll');
    const getForeground = user32.func('intptr_t __stdcall GetForegroundWindow()');
    const setForeground = user32.func('bool __stdcall SetForegroundWindow(intptr_t window)');
    const isVisible = user32.func('bool __stdcall IsWindowVisible(intptr_t window)');
    const getProcess = user32.func('uint32_t __stdcall GetWindowThreadProcessId(intptr_t window, _Out_ uint32_t *process)');
    return {
      foreground: getForeground, focus: setForeground, exists: isVisible,
      processOf(window) { const id = [0]; getProcess(window, id); return id[0]; }
    };
  } catch (error) { console.error('Focus restoration is unavailable:', error.message); return null; }
}
module.exports = { createFocusKeeper };
