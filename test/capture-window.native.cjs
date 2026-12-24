// The capture picture includes the taskbar. If its window stops short of the
// real taskbar, or sits below it, the user sees two.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { _electron: electron } = require('playwright');
const root = path.resolve(__dirname, '..');
test('the capture window covers the whole display, taskbar included', { skip: process.platform !== 'win32', timeout: 45000 }, async () => {
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'hanzi-lens-capture-'));
  const application = await electron.launch({
    args: [`--user-data-dir=${userData}`, ...(process.env.ELECTRON_APP_PATH ? [] : [root])],
    ...(process.env.ELECTRON_APP_PATH ? { executablePath: process.env.ELECTRON_APP_PATH } : {}), timeout: 20000
  });
  try {
    await application.firstWindow();
    const opened = application.waitForEvent('window', { timeout: 20000 });
    await application.evaluate(async ({ app }) => {
      const require = process.getBuiltinModule('node:module').createRequire(`${app.getAppPath()}/package.json`);
      await require(`${app.getAppPath()}/src/main.cjs`).captureAction();
    });
    const page = await opened;
    await page.waitForFunction(() => document.getElementById('capture')?.width > 300);
    const result = await application.evaluate(({ app, BrowserWindow, screen }) => {
      const require = process.getBuiltinModule('node:module').createRequire(`${app.getAppPath()}/package.json`);
      const koffi = require('koffi'), user32 = koffi.load('user32.dll');
      const Point = koffi.struct({ x: 'long', y: 'long' });
      const at = user32.func('WindowFromPoint', 'intptr_t', [Point]);
      const owner = user32.func('GetWindowThreadProcessId', 'uint32_t', ['intptr_t', koffi.out(koffi.pointer('uint32_t'))]);
      const window = BrowserWindow.getAllWindows().find(item => item.webContents.getURL().endsWith('/capture.html'));
      const display = screen.getDisplayMatching(window.getBounds());
      const covered = [0.02, 0.5, 0.98].map(part => {
        const point = screen.dipToScreenPoint({ x: Math.round(display.bounds.x + display.bounds.width * part), y: display.bounds.y + display.bounds.height - 8 });
        const id = [0]; owner(at(point), id); return id[0] === process.pid;
      });
      return { window: window.getContentBounds(), display: display.bounds, workArea: display.workArea, covered };
    });
    const view = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
    console.log(`Capture window: ${JSON.stringify({ ...result, view })}`);
    assert.ok(result.workArea.height < result.display.height, 'This check needs a visible taskbar.');
    assert.deepEqual(result.covered, [true, true, true]);
    for (const side of ['x', 'y', 'width', 'height']) assert.ok(Math.abs(result.window[side] - result.display[side]) <= 1, side);
    assert.ok(Math.abs(view.height - result.display.height) <= 1);
  } finally {
    await promisify(execFile)('taskkill', ['/F', '/T', '/PID', String(application.process().pid)]).catch(() => {});
  }
});
