const { contextBridge, ipcRenderer } = require('electron');

let authFinishedHandler = null;
function cancelAuthFinishedWait() {
  if (authFinishedHandler) {
    ipcRenderer.removeListener('auth:finished', authFinishedHandler);
    authFinishedHandler = null;
  }
}

contextBridge.exposeInMainWorld('zenon', {
  // Auth
  authGetState: () => ipcRenderer.invoke('auth:get-state'),
  authStartDeviceCode: () => ipcRenderer.invoke('auth:start-device-code'),
  authPollDeviceCode: (device_code) => ipcRenderer.invoke('auth:poll-device-code', { device_code }),
  authLogout: () => ipcRenderer.invoke('auth:logout'),
  waitForAuthFinished: () => new Promise((resolve) => {
    cancelAuthFinishedWait();
    authFinishedHandler = (_e, data) => {
      cancelAuthFinishedWait();
      resolve(data);
    };
    ipcRenderer.on('auth:finished', authFinishedHandler);
  }),
  cancelAuthFinishedWait: () => cancelAuthFinishedWait(),
  onAuthLog: (cb) => {
    const handler = (_e, data) => cb(data);
    ipcRenderer.on('auth:log', handler);
    return () => ipcRenderer.removeListener('auth:log', handler);
  },

  // Updates (packaged builds only)
  updateCheck: () => ipcRenderer.invoke('update:check'),
  updateInstall: () => ipcRenderer.invoke('update:install'),
  onUpdateEvent: (fn) => {
  const listener = (_event, payload) => fn(payload);
  ipcRenderer.on('update:event', listener);
  return () => ipcRenderer.removeListener('update:event', listener);
},

  // Window controls
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  minimizeToTray: () => ipcRenderer.send('window-minimize-to-tray'),
  forceQuit: () => ipcRenderer.send('window-force-quit'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),

  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (s) => ipcRenderer.invoke('save-settings', s),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
getAppInfo: () => ipcRenderer.invoke('app:get-version'),

  // Instances
  getInstances: () => ipcRenderer.invoke('get-instances'),
  createInstance: (data) => ipcRenderer.invoke('create-instance', data),
  deleteInstance: (id) => ipcRenderer.invoke('delete-instance', id),
  duplicateInstance: (id) => ipcRenderer.invoke('duplicate-instance', id),
  repairInstance: (id) => ipcRenderer.invoke('repair-instance', id),
  updateInstance: (id, updates) => ipcRenderer.invoke('update-instance', { id, updates }),
  setInstanceIcon: (instanceId, base64, mime) => ipcRenderer.invoke('instance-set-icon', { instanceId, base64, mime }),
  clearInstanceIcon: (instanceId) => ipcRenderer.invoke('instance-clear-icon', instanceId),
  openInstanceFolder: (id) => ipcRenderer.invoke('open-instance-folder', id),
  exportInstance: (id) => ipcRenderer.invoke('export-instance', id),
  importInstance: () => ipcRenderer.invoke('import-instance'),

  // Dedicated servers (vanilla jar)
  listServers: () => ipcRenderer.invoke('list-servers'),
  createServer: (data) => ipcRenderer.invoke('create-server', data),
  deleteServer: (serverId) => ipcRenderer.invoke('delete-server', serverId),
  openServerFolder: (serverId) => ipcRenderer.invoke('open-server-folder', serverId),
  serverStart: (serverId) => ipcRenderer.invoke('server-start', serverId),
  serverStop: (serverId) => ipcRenderer.invoke('server-stop', serverId),
  serverSendCommand: (serverId, cmd) => ipcRenderer.invoke('server-send', { serverId, cmd }),
  serverConsoleBuffer: (serverId) => ipcRenderer.invoke('server-console-buffer', serverId),
  serverStatus: (serverId) => ipcRenderer.invoke('server-status', serverId),
  serverAcceptEula: (serverId) => ipcRenderer.invoke('server-accept-eula', serverId),
  serverGetContent: (serverId, kind) => ipcRenderer.invoke('server-get-content', { serverId, kind }),
  serverToggleContent: (serverId, kind, filename) => ipcRenderer.invoke('server-toggle-content', { serverId, kind, filename }),
  serverDeleteContent: (serverId, kind, filename) => ipcRenderer.invoke('server-delete-content', { serverId, kind, filename }),
  serverDownloadContent: (serverId, kind, versionData, meta = null) => ipcRenderer.invoke('server-download-content', { serverId, kind, versionData, meta }),
  onServerLog: (cb) => {
    const fn = (_e, d) => cb(d);
    ipcRenderer.on('server-log', fn);
    return () => ipcRenderer.removeListener('server-log', fn);
  },
  onServerPlayers: (cb) => {
    const fn = (_e, d) => cb(d);
    ipcRenderer.on('server-players', fn);
    return () => ipcRenderer.removeListener('server-players', fn);
  },
  onServerState: (cb) => {
    const fn = (_e, d) => cb(d);
    ipcRenderer.on('server-state', fn);
    return () => ipcRenderer.removeListener('server-state', fn);
  },
  getForgeVersions: (mcVersion) => ipcRenderer.invoke('get-forge-versions', mcVersion),
  getPaperMcVersions: () => ipcRenderer.invoke('get-paper-mc-versions'),

  // Versions
  getMcVersions: () => ipcRenderer.invoke('get-mc-versions'),
  getFabricVersions: (mcVersion) => ipcRenderer.invoke('get-fabric-versions', mcVersion),

  // Mods
  getMods: (instanceId) => ipcRenderer.invoke('get-mods', instanceId),
  toggleMod: (instanceId, filename) => ipcRenderer.invoke('toggle-mod', { instanceId, filename }),
  deleteMod: (instanceId, filename) => ipcRenderer.invoke('delete-mod', { instanceId, filename }),
  getModIntelligence: (instanceId) => ipcRenderer.invoke('mod:intelligence', instanceId),
  getContent: (instanceId, kind) => ipcRenderer.invoke('get-content', { instanceId, kind }),
  toggleContent: (instanceId, kind, filename) => ipcRenderer.invoke('toggle-content', { instanceId, kind, filename }),
  deleteContent: (instanceId, kind, filename) => ipcRenderer.invoke('delete-content', { instanceId, kind, filename }),

  // Modrinth
  searchModrinth: (params) => ipcRenderer.invoke('search-modrinth', params),
searchCurseforge: (params) => ipcRenderer.invoke('search-curseforge', params),
  getModVersions: (opts) => ipcRenderer.invoke('get-mod-versions', opts),
  getProjectVersions: (opts) => ipcRenderer.invoke('get-project-versions', opts),
  spigetSearch: (params) => ipcRenderer.invoke('spiget-search', params),
  spigetInstallPlugin: (serverId, resourceId) => ipcRenderer.invoke('spiget-install-plugin', { serverId, resourceId }),
  listInstanceRoot: (instanceId) => ipcRenderer.invoke('list-instance-root', instanceId),
  listInstanceWorlds: (instanceId) => ipcRenderer.invoke('list-instance-worlds', instanceId),
  readInstanceLatestLog: (instanceId) => ipcRenderer.invoke('read-instance-latest-log', instanceId),
  worldRename: (instanceId, oldName, newName) => ipcRenderer.invoke('world:rename', { instanceId, oldName, newName }),
  worldDelete: (instanceId, worldName) => ipcRenderer.invoke('world:delete', { instanceId, worldName }),
  worldExport: (instanceId, worldName) => ipcRenderer.invoke('world:export', { instanceId, worldName }),
  worldImport: (instanceId, zipPath) => ipcRenderer.invoke('world:import', { instanceId, zipPath }),
  downloadMod: (instanceId, versionData, meta = null) => ipcRenderer.invoke('download-mod', { instanceId, versionData, meta }),
  downloadContent: (instanceId, kind, versionData, meta = null) => ipcRenderer.invoke('download-content', { instanceId, kind, versionData, meta }),
  createInstanceFromMrpack: (payload) => ipcRenderer.invoke('create-instance-from-mrpack', payload),

  // Launcher
  launchGame: (instanceId) => ipcRenderer.invoke('launch-game', instanceId),
  launchGameSafe: (instanceId) => ipcRenderer.invoke('launch-game-safe', { instanceId }),
  launchGameWithServer: (instanceId, host, port) => ipcRenderer.invoke('launch-game-with-server', { instanceId, host, port }),
  stopGame: () => ipcRenderer.invoke('launch-stop'),
  stopGameInstance: (instanceId) => ipcRenderer.invoke('launch-stop', instanceId),
  getRunningInstances: () => ipcRenderer.invoke('get-running-instances'),
  backupInstance: (instanceId) => ipcRenderer.invoke('backup-instance', instanceId),
  listBackups: (instanceId) => ipcRenderer.invoke('backup:list', instanceId),
  restoreBackup: (file) => ipcRenderer.invoke('backup:restore', file),
  deleteBackup: (file) => ipcRenderer.invoke('backup:delete', file),
  exportInstanceMrpack: (instanceId) => ipcRenderer.invoke('instance-export-mrpack', instanceId),
  installCfModpack: (payload) => ipcRenderer.invoke('install-cf-modpack', payload),
  updateAllMods: (instanceId) => ipcRenderer.invoke('instance-update-mods', instanceId),
  listCrashes: (instanceId) => ipcRenderer.invoke('crash:list', instanceId),
  clearCrashes: () => ipcRenderer.invoke('crash:clear'),
  onLaunchLog: (cb) => ipcRenderer.on('launch-log', (_, data) => cb(data)),
  onLaunchClose: (cb) => ipcRenderer.on('launch-close', (_, data) => cb(data)),
  onLaunchProgress: (cb) => {
    const listener = (_event, payload) => cb(payload);
    ipcRenderer.on('launch-progress', listener);
    return () => ipcRenderer.removeListener('launch-progress', listener);
  },
  removeLaunchListeners: () => {
    ipcRenderer.removeAllListeners('launch-log');
    ipcRenderer.removeAllListeners('launch-close');
  },

  // Tools
  openUserDataFolder: () => ipcRenderer.invoke('open-user-data-folder'),
  openInstancesRootFolder: () => ipcRenderer.invoke('open-instances-root-folder'),

  // Skins
  skinGetProfile: (force) => ipcRenderer.invoke('skin:get-profile', { force: !!force }),
  skinListLibrary: () => ipcRenderer.invoke('skin:list-library'),
  skinAddToLibrary: (data) => ipcRenderer.invoke('skin:add-to-library', data),
  skinSaveCurrentToLibrary: (data) => ipcRenderer.invoke('skin:save-current-to-library', data),
  skinRenameLibrarySkin: (data) => ipcRenderer.invoke('skin:rename-library-skin', data),
skinRemoveFromLibrary: (id) => ipcRenderer.invoke('skin:remove-from-library', id),
  skinApply: (data) => ipcRenderer.invoke('skin:apply', data)
});
