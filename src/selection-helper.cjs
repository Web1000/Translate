const fs = require('node:fs');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const run = promisify(execFile);
const encode = source => Buffer.from(source, 'utf16le').toString('base64');
// Keeps one PowerShell process loaded so a lookup does not wait for it to start
// and compile. The process exits by itself when this app closes its input.
class SelectionHelper {
  constructor(scriptPath, { start = spawn, once = run, timeoutMs = 12000 } = {}) {
    Object.assign(this, { scriptPath, spawn: start, once, timeoutMs, child: null, pending: null, sequence: 0 });
    this.execute = this.execute.bind(this);
  }
  start() {
    if (this.child) return;
    const source = `& {${fs.readFileSync(this.scriptPath, 'utf8')}} -Serve`;
    const child = this.spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-STA', '-EncodedCommand', encode(source)], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    this.child = child;
    let buffer = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', data => {
      buffer += data;
      for (let end; (end = buffer.indexOf('\n')) >= 0; buffer = buffer.slice(end + 1)) {
        const [id, answer] = buffer.slice(0, end).trim().split(/\t(.*)/s);
        if (answer && Number(id) === this.pending?.id) this.settle('resolve', { stdout: answer });
      }
    });
    const ended = () => {
      if (this.child !== child) return;
      this.child = null; this.settle('reject', Object.assign(new Error('The selection helper stopped.'), { helperStopped: true }));
    };
    child.on('error', ended); child.on('exit', ended); child.stdin.on('error', ended);
  }
  settle(outcome, value) {
    const pending = this.pending; this.pending = null;
    if (pending) { clearTimeout(pending.timer); pending[outcome](value); }
  }
  request() {
    return new Promise((resolve, reject) => {
      const id = ++this.sequence;
      const timer = setTimeout(() => { this.settle('reject', new Error('The selection helper timed out.')); this.stop(); }, this.timeoutMs);
      this.pending = { id, resolve, reject, timer };
      try { this.start(); this.child.stdin.write(`${id}\n`); }
      catch (error) { this.settle('reject', Object.assign(error, { helperStopped: true })); }
    });
  }
  // Same shape as execFile, which remains the fallback if the helper cannot run.
  async execute(file, args, options) {
    try { return await this.request(); }
    catch (error) { if (error.helperStopped) return this.once(file, args, options); throw error; }
  }
  stop() {
    const child = this.child; this.child = null;
    this.settle('reject', new Error('Text lookup was turned off.'));
    child?.kill();
  }
}
module.exports = { SelectionHelper };
