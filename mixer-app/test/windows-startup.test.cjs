const { test } = require('node:test');
const assert = require('node:assert/strict');
const { WindowsStartup, STARTUP_NAME, START_IN_TRAY_ARG } = require('../lib/windows-startup.cjs');

function fixture() {
  let entry, written;
  const app = {
    isPackaged: true,
    getPath: () => 'C:\\Temp\\unpacked\\Mixer de Audio.exe',
    setLoginItemSettings: settings => { written = settings; entry = settings.openAtLogin ? { name: settings.name, path: settings.path, args: settings.args, scope: 'user', enabled: settings.enabled } : undefined; },
    getLoginItemSettings: () => ({ launchItems: entry ? [entry] : [] })
  };
  const startup = new WindowsStartup(app, { executable: 'D:\\Meus Apps\\Mixer de Audio 0.4.2.exe', exists: () => true });
  return { app, startup, written: () => written };
}
test('uses the portable path and legacy key, verifies registration, and removes it when unchecked', () => {
  const f = fixture();
  assert.equal(f.startup.sync(true).enabled, true);
  assert.equal(f.written().name, STARTUP_NAME);
  assert.equal(f.written().path, '"D:\\Meus Apps\\Mixer de Audio 0.4.2.exe"');
  assert.deepEqual(f.written().args, [START_IN_TRAY_ARG]);
  assert.equal(f.startup.sync(false).registered, false);
});
test('refreshes the executable path when a newer portable is opened with the preference enabled', () => {
  const f = fixture();
  f.startup.sync(true);
  f.startup.executable = 'D:\\Meus Apps\\Mixer de Audio 0.4.3.exe';
  f.startup.sync(true);
  assert.equal(f.written().path, `"${f.startup.executable}"`);
});
test('does not report success when Windows rejects or disables the startup item', () => {
  const f = fixture();
  f.app.getLoginItemSettings = () => ({ launchItems: [] });
  assert.throws(() => f.startup.sync(true), /não confirmou/);
});
test('rejects missing executables and development builds without touching registration', () => {
  const f = fixture();
  f.app.isPackaged = false;
  assert.throws(() => f.startup.sync(true), /portátil/);
  assert.equal(f.written(), undefined);
  f.app.isPackaged = true; f.startup.exists = () => false;
  assert.throws(() => f.startup.sync(true), /não foi encontrado/);
  assert.equal(f.written(), undefined);
});
