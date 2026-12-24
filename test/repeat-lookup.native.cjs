// Closing the popup must return focus to the user's app, so the same selection
// can be looked up again without selecting it a second time.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const { _electron: electron } = require('playwright');
const run = promisify(execFile);
const root = path.resolve(__dirname, '..');
const powershell = (...args) => run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', ...args.map(String)], { timeout: 20000 });
const input = async (...args) => (await powershell('-File', path.join(root, 'scripts/windows-input.ps1'), ...args)).stdout.trim();
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
for (const method of ['close button', 'Escape']) {
  test(`the same selection can be looked up again after closing with ${method}`, { skip: process.platform !== 'win32', timeout: 60000 }, async () => {
    // Keep the test runner's own console from receiving clicks or key presses.
    await powershell('-Command', '(New-Object -ComObject Shell.Application).MinimizeAll()');
    const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'hanzi-lens-repeat-'));
    const application = await electron.launch({
      args: [`--user-data-dir=${userData}`, ...(process.env.ELECTRON_APP_PATH ? [] : [root])],
      ...(process.env.ELECTRON_APP_PATH ? { executablePath: process.env.ELECTRON_APP_PATH } : {}), timeout: 20000
    });
    let fixture;
    try {
      const settings = await application.firstWindow();
      await settings.waitForFunction(() => /entries/.test(document.getElementById('dictionary-status').textContent));
      // Without this library the app silently uses a less reliable fallback.
      assert.ok(await application.evaluate(({ app }) => process.getBuiltinModule('node:module').createRequire(`${app.getAppPath()}/package.json`)('koffi').version));
      const windowState = title => application.evaluate(({ BrowserWindow }, name) => {
        const window = BrowserWindow.getAllWindows().find(item => item.getTitle().includes(name));
        return { visible: window.isVisible(), minimized: window.isMinimized(), focused: window.isFocused() };
      }, title);
      await application.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows()[0].close(); });
      const opened = application.waitForEvent('window', { timeout: 30000 });
      fixture = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-STA', '-File', path.join(root, 'scripts/store-text-fixture.ps1')], { stdio: 'ignore' });
      const popup = await opened;
      let previous = 0;
      const nextResult = async () => {
        for (const deadline = Date.now() + 15000; Date.now() < deadline; await pause(100)) {
          const result = await popup.evaluate(() => window.hanzi.result()).catch(() => null);
          if (result?.id > previous && result.status !== 'loading') { previous = result.id; return result; }
        }
        throw new Error('The shortcut produced no result.');
      };
      assert.equal((await nextResult()).text, '我喜欢学习中文。');
      for (let round = 0; round < 2; round++) {
        await pause(300);
        const place = await popup.evaluate(() => {
          const close = document.getElementById('close').getBoundingClientRect();
          return { x: Math.round(screenX + close.x + close.width / 2), y: Math.round(screenY + close.y + close.height / 2), bottom: Math.round(screenY + innerHeight - 12) };
        });
        let focused;
        if (method === 'Escape') { await input('-X', place.x + 150, '-Y', place.bottom); focused = await input('-Escape'); }
        else focused = await input('-X', place.x, '-Y', place.y);
        assert.equal((await windowState('Lookup')).visible, false);
        assert.equal(focused, 'Reading sample');
        await input('-Shortcut');
        const result = await nextResult();
        assert.equal(result.error, undefined);
        assert.equal(result.text, '我喜欢学习中文。');
        const shown = await windowState('Lookup');
        assert.equal(shown.visible, true); assert.equal(shown.minimized, false);
      }
      // Starting PowerShell for every lookup took seconds on ordinary PCs. Compare
      // that path with the loaded helper on the same selection.
      await application.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows().find(item => item.getTitle().includes('Lookup')).close(); });
      await pause(500);
      const timing = await application.evaluate(async ({ app, clipboard, ClipboardItem }) => {
        const require = process.getBuiltinModule('node:module').createRequire(`${app.getAppPath()}/package.json`);
        const { selectedText } = require(`${app.getAppPath()}/src/main.cjs`);
        const { readSelection } = require(`${app.getAppPath()}/src/selection.cjs`);
        const scriptPath = app.isPackaged ? `${process.resourcesPath}/data/copy-selection.ps1` : `${app.getAppPath()}/src/copy-selection.ps1`;
        let started = performance.now();
        const text = await readSelection({ clipboard, ClipboardItem, scriptPath });
        const cold = Math.round(performance.now() - started);
        started = performance.now(); await selectedText();
        return { text, cold, lookup: Math.round(performance.now() - started) };
      });
      console.log(`Lookup time: ${timing.lookup} ms with the loaded helper; reading alone took ${timing.cold} ms without it`);
      const memory = (await powershell('-Command', "Get-CimInstance Win32_Process -Filter \"Name='powershell.exe'\" | Where-Object { $_.CommandLine -like '*-EncodedCommand*' } | ForEach-Object { [math]::Round($_.WorkingSetSize / 1MB) }")).stdout.trim();
      console.log(`Helper memory: ${memory.replace(/\s+/g, ', ')} MB`);
      assert.equal(timing.text, '我喜欢学习中文。');
      assert.equal((await nextResult()).text, '我喜欢学习中文。');
      assert.ok(timing.lookup < 1000, `Lookup took ${timing.lookup} ms.`);
      // Settings is hidden the same way, and must come back at full size.
      await application.evaluate(({ app }) => { app.emit('second-instance'); });
      await pause(300);
      assert.equal((await windowState('Settings')).minimized, false);
      await application.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows().find(item => item.getTitle().includes('Settings')).close(); });
      assert.equal((await windowState('Settings')).visible, false);
      await application.evaluate(({ app }) => { app.emit('second-instance'); });
      await pause(300);
      const reopened = await windowState('Settings');
      assert.equal(reopened.visible, true); assert.equal(reopened.minimized, false);
    } finally {
      fixture?.kill();
      // Playwright starts Electron through a shell, so stop the whole tree.
      await run('taskkill', ['/F', '/T', '/PID', String(application.process().pid)]).catch(() => {});
    }
  });
}
