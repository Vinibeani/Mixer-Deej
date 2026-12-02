const { existsSync } = require('node:fs');
const path = require('node:path');

// Keep the registry name used by previous releases, avoiding duplicate entries.
const STARTUP_NAME = 'electron.app.Mixer de Áudio';
const START_IN_TRAY_ARG = '--start-in-tray';
class WindowsStartup {
  constructor(app, { executable = process.env.PORTABLE_EXECUTABLE_FILE || app.getPath('exe'), name = STARTUP_NAME, args = [START_IN_TRAY_ARG], exists = existsSync } = {}) {
    Object.assign(this, { app, executable, name, args, exists });
  }
  inspect() {
    const settings = this.app.getLoginItemSettings({ path: `"${this.executable}"`, args: this.args });
    const samePath = value => path.win32.normalize(value.replace(/^"|"$/g, '')).toLowerCase() === path.win32.normalize(this.executable).toLowerCase();
    const items = (settings.launchItems || []).filter(item => item.name === this.name && item.scope === 'user' && samePath(item.path));
    return { registered: items.length > 0, enabled: items.some(item => item.enabled), path: this.executable };
  }
  sync(enabled) {
    if (!this.app.isPackaged) throw Error('A opção de iniciar com o Windows está disponível no aplicativo portátil.');
    if (enabled && !this.exists(this.executable)) throw Error('O executável do mixer não foi encontrado para iniciar com o Windows.');
    this.app.setLoginItemSettings({ name: this.name, path: `"${this.executable}"`, args: this.args, openAtLogin: enabled, enabled });
    const actual = this.inspect();
    if (enabled ? !actual.enabled : actual.registered) throw Error('O Windows não confirmou a alteração da inicialização automática.');
    return actual;
  }
}
module.exports = { WindowsStartup, STARTUP_NAME, START_IN_TRAY_ARG };
