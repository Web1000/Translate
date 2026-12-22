// Installs the Store package and uses it as a reader would: real shortcut, real
// selection, real screen capture, real language pack download. Store apps run
// with redirected app data, so the unpackaged tests do not cover these paths.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const { chromium } = require('playwright');
const run = promisify(execFile);
const root = path.resolve(__dirname, '..');
const evidence = path.join(root, '.cache/store-test');
// Windows PowerShell, because the Appx commands do not load reliably in PowerShell 7.
const shellEnv = { ...process.env }; delete shellEnv.PSModulePath;
const script = async (...args) => (await run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(root, 'scripts/store-package.ps1'), ...args], { timeout: 180000, env: shellEnv })).stdout.trim();
async function until(description, check, timeoutMs = 60000) {
  let last;
  for (const deadline = Date.now() + timeoutMs; Date.now() < deadline;) {
    try { const value = await check(); if (value) return value; } catch (error) { last = error; }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error(`Timed out waiting for ${description}. ${last?.message || ''}`);
}
test('the installed Store package looks up, captures, and translates', { skip: process.platform !== 'win32', timeout: 600000 }, async () => {
  fs.mkdirSync(evidence, { recursive: true });
  let browser, fixture;
  try {
    const location = await script('-Action', 'Install', '-Package', path.join(root, 'dist/Hanzi-Lens-Store.appx'));
    assert.match(location, /WindowsApps/);
    await script('-Action', 'Launch', '-Arguments', '--remote-debugging-port=9333');
    browser = await until('the app to start', () => chromium.connectOverCDP('http://127.0.0.1:9333'));
    const pageNamed = name => browser.contexts().flatMap(context => context.pages()).find(page => page.url().endsWith(`/${name}`));
    const settings = await until('Settings', () => pageNamed('index.html'));
    assert.match(decodeURI(settings.url()), /WindowsApps/);
    const state = () => settings.evaluate(() => window.hanzi.settings());
    assert.ok((await until('the dictionary', async () => { const value = await state(); return value.dictionaryEntries && value; })).dictionaryEntries > 100000);
    assert.deepEqual((await state()).shortcutErrors, []);

    await settings.evaluate(() => window.hanzi.installLanguagePack());
    await until('the translation engine', async () => { const value = (await state()).localTranslation; if (value.engineError) throw new Error(value.engineError); return value.engine === 'ready'; }, 120000);

    fixture = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-STA', '-File', path.join(root, 'scripts/store-text-fixture.ps1')], { stdio: 'inherit' });
    const popup = await until('the popup', () => pageNamed('popup.html'));
    const result = () => popup.evaluate(() => window.hanzi.result());
    const selected = await until('the selected text', async () => { const value = await result(); if (value.error || value.translationError) throw new Error(value.error || value.translationError); return value.translationStatus === 'ready' && value; });
    assert.equal(selected.source, 'selection'); assert.equal(selected.text, '我喜欢学习中文。');
    assert.match(selected.translation, /Chinese/i);
    console.log(`Selection: ${selected.text} -> ${selected.translation}`);
    await popup.screenshot({ path: path.join(evidence, 'selection.png') });

    settings.evaluate(() => window.hanzi.capture()).catch(() => {});
    const overlay = await until('the capture overlay', () => pageNamed('capture.html'));
    await until('the screenshot', () => overlay.evaluate(() => document.getElementById('capture').width > 300));
    await overlay.screenshot({ path: path.join(evidence, 'capture.png') });
    await overlay.mouse.move(52, 76); await overlay.mouse.down();
    await overlay.mouse.move(660, 220, { steps: 5 });
    // Releasing the button closes this window, so its reply may never arrive.
    overlay.mouse.up().catch(() => {});
    const captured = await until('OCR', async () => { const value = await result(); if (value.error) throw new Error(value.error); return value.source === 'capture' && value.status === 'ready' && value; });
    assert.match(captured.text.replace(/\s/g, ''), /学习中文/);
    console.log(`Capture: ${captured.text}`);
  } finally {
    fixture?.kill();
    await browser?.close().catch(() => {});
    await script('-Action', 'Remove');
  }
});
