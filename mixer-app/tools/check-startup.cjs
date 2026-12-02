const { app } = require('electron');
const { WindowsStartup, START_IN_TRAY_ARG } = require('../lib/windows-startup.cjs');
const assert = require('node:assert/strict');
app.whenReady().then(() => {
  const executable = process.argv[2];
  if (!executable) throw Error('Informe o caminho do executável portátil.');
  const actual = new WindowsStartup(app, { executable }).inspect();
  console.log(JSON.stringify({ configuredItem: actual }));
  const testApp = { isPackaged: true, getPath: key => app.getPath(key), getLoginItemSettings: options => app.getLoginItemSettings(options), setLoginItemSettings: settings => app.setLoginItemSettings(settings) };
  if (process.argv.includes('--repair-current')) {
    console.log(JSON.stringify({ repairedItem: new WindowsStartup(testApp, { executable }).sync(true) }));
  }
  if (process.argv.includes('--test-registration')) {
    // A unique disposable entry; do not change the user's startup configuration.
    const name = `Mixer de Audio QA ${process.pid}`;
    const startup = new WindowsStartup(testApp, { executable, name });
    try {
      assert.equal(startup.sync(true).enabled, true);
      const entry = require('node:child_process').execFileSync('reg.exe', ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', '/v', name], { encoding: 'utf8', windowsHide: true });
      assert.ok(entry.includes(START_IN_TRAY_ARG), 'O argumento de início na bandeja não foi gravado no Windows.');
      assert.equal(startup.sync(false).registered, false);
      console.log(JSON.stringify({ temporaryRegistrationVerified: true, trayArgumentRegistered: true, temporaryEntryRemoved: true }));
    } finally {
      app.setLoginItemSettings({ name, path: executable, args: ['--verify'], openAtLogin: false, enabled: false });
      require('node:child_process').spawnSync('reg.exe', ['delete', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run', '/v', name, '/f'], { windowsHide: true });
    }
  }
  app.quit();
}).catch(error => { console.error(error); app.exit(1); });
