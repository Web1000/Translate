const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const { SelectionHelper } = require('../src/selection-helper.cjs');
const scriptPath = path.resolve(__dirname, '../src/copy-selection.ps1');
function fakeProcesses(respond) {
  const children = [];
  const start = (file, args) => {
    const child = Object.assign(new EventEmitter(), { stdin: new PassThrough(), stdout: new PassThrough(), killed: false, kill() { this.killed = true; }, args });
    child.stdin.setEncoding('utf8');
    child.stdin.on('data', line => respond(child, line.trim()));
    children.push(child); return child;
  };
  return { children, start };
}
test('lookups reuse one process and accept replies split across chunks', async () => {
  const { children, start } = fakeProcesses((child, id) => { child.stdout.write(`ready\r\n${id}\t{"text":"学`); child.stdout.write('习"}\r\n'); });
  const helper = new SelectionHelper(scriptPath, { start });
  assert.deepEqual(JSON.parse((await helper.execute()).stdout), { text: '学习' });
  await helper.execute();
  assert.equal(children.length, 1);
  assert.match(Buffer.from(children[0].args.at(-1), 'base64').toString('utf16le'), /-Serve$/);
  helper.stop(); assert.equal(children[0].killed, true);
});
test('a helper that stops falls back to a single run, then restarts', async () => {
  let alive = false;
  const { children, start } = fakeProcesses((child, id) => { if (alive) child.stdout.write(`${id}\t{"text":"ok"}\n`); else child.emit('exit', 1); });
  const helper = new SelectionHelper(scriptPath, { start, once: async file => ({ stdout: `fallback ${file}` }) });
  assert.equal((await helper.execute('powershell.exe')).stdout, 'fallback powershell.exe');
  alive = true;
  assert.equal((await helper.execute('powershell.exe')).stdout, '{"text":"ok"}');
  assert.equal(children.length, 2);
  helper.stop();
});
test('a stuck helper times out, is stopped, and its late reply is ignored', async () => {
  const { children, start } = fakeProcesses(() => {});
  const helper = new SelectionHelper(scriptPath, { start, timeoutMs: 20 });
  await assert.rejects(helper.execute(), /timed out/);
  assert.equal(children[0].killed, true);
  children[0].stdout.write('1\t{"text":"late"}\n');
});
