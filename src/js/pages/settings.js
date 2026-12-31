// ===== Settings Page =====
/** Build RAM allocation options (MB values) up to the detected system RAM. */
function ramOptionValues(totalMb) {
  // Cap the selectable max at a whole-GB value ≤ installed RAM (e.g. 63G on a 65407 MB machine).
  const maxMb = Math.max(1024, Math.floor(totalMb / 1024) * 1024);
  const vals = [512];
  for (let g = 1; g <= 16; g++) vals.push(g * 1024); // 1G … 16G in 1G steps
  for (let g = 20; g <= Math.floor(maxMb / 1024); g += 4) vals.push(g * 1024); // then 4G steps
  vals.push(maxMb); // hard max ≈ all installed RAM
  return [...new Set(vals.filter((v) => v <= maxMb))].sort((a, b) => a - b);
}

function ramOptionLabel(mb) {
  return mb % 1024 === 0 ? `${mb / 1024}G` : `${mb}M`;
}

/** Full option list as MB, always including the currently-selected value. */
function ramSelectOptions(totalMb, selectedStr, fallbackMb) {
  let selectedMb = 0;
  const t = String(selectedStr || '').trim().toUpperCase();
  const gm = t.match(/^([\d.]+)\s*G$/);
  if (gm) selectedMb = Math.round(parseFloat(gm[1]) * 1024);
  else {
    const mm = t.match(/^([\d.]+)\s*M$/);
    if (mm) selectedMb = Math.round(parseFloat(mm[1]));
  }
  if (!selectedMb) selectedMb = fallbackMb;
  const maxMb = Math.max(1024, Math.floor(totalMb / 1024) * 1024);
  selectedMb = Math.min(selectedMb, maxMb);
  const vals = ramOptionValues(totalMb);
  if (!vals.includes(selectedMb)) {
    vals.push(selectedMb);
    vals.sort((a, b) => a - b);
  }
  return vals.map((v) => `<option value="${ramOptionLabel(v)}" ${v === selectedMb ? 'selected' : ''}>${ramOptionLabel(v)}</option>`).join('');
}

async function renderSettings() {
  const content = document.getElementById('main-content');
  const settings = await window.zenon.getSettings();
  State.settings = settings;
  const authState = await window.zenon.authGetState();
  const themeId = typeof normalizeThemeId === 'function' ? normalizeThemeId(settings.theme) : 'zenon';

  let sys = null;
  try { sys = await window.zenon.getSystemInfo(); } catch (e) {}
  const totalMb = sys?.totalMemMb || 65536;
  const recMaxMb = sys?.recommendedMaxMb || 16384;
  State.systemInfo = sys || { totalMemMb: totalMb, recommendedMaxMb: recMaxMb };
  const totalGbLabel = Math.floor(totalMb / 1024);

  content.innerHTML = `
    <div class="page">
      <div class="page-header">
        <span class="page-kicker">Preferences</span>
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Configure your launcher preferences</p>
      </div>

      <!-- Account -->
      <div class="settings-section">
        <div class="settings-section-title">Account</div>

        <div class="settings-row">
          <div class="settings-label">
            <h4>Signed in</h4>
            <p>Your Minecraft profile used for launching</p>
          </div>
          <div class="settings-control" style="display:flex;justify-content:flex-end;gap:10px;align-items:center">
            <div style="color:var(--text-secondary);font-weight:600">
              ${authState?.profile?.name ? escapeHtml(authState.profile.name) : 'Not signed in'}
            </div>
            <button class="btn btn-ghost btn-sm" id="logout-btn">Logout</button>
          </div>
        </div>
      </div>

      <!-- Java -->
      <div class="settings-section">
        <div class="settings-section-title">Java</div>

        <div class="settings-row">
          <div class="settings-label">
            <h4>Java Path</h4>
            <p>Path to Java executable (leave as "java" to use system default)</p>
          </div>
          <div class="settings-control">
            <input type="text" class="form-input" id="set-java" value="${escapeHtml(settings.javaPath || 'java')}" placeholder="java" />
          </div>
        </div>

        <div class="settings-row">
          <div class="settings-label">
            <h4>Maximum RAM</h4>
            <p>Maximum memory allocated to Minecraft — up to all ${totalGbLabel} GB of RAM detected on this PC</p>
          </div>
          <div class="settings-control">
            <select class="form-select" id="set-max-ram">
              ${ramSelectOptions(totalMb, settings.maxRam, recMaxMb)}
            </select>
          </div>
        </div>

        <div class="settings-row">
          <div class="settings-label">
            <h4>Minimum RAM</h4>
            <p>Starting memory for the JVM (recommended: 512M)</p>
          </div>
          <div class="settings-control">
            <select class="form-select" id="set-min-ram">
              ${(() => {
                const base = [256, 512, 1024, 2048, 4096, 8192].filter((v) => v <= totalMb);
                const cur = (() => {
                  const t = String(settings.minRam || '').trim().toUpperCase();
                  const gm = t.match(/^([\d.]+)\s*G$/);
                  if (gm) return Math.round(parseFloat(gm[1]) * 1024);
                  const mm = t.match(/^([\d.]+)\s*M$/);
                  if (mm) return Math.round(parseFloat(mm[1]) * 1024);
                  return 512;
                })();
                if (!base.includes(cur)) { base.push(Math.min(cur, totalMb)); base.sort((a, b) => a - b); }
                return base.map((v) => `<option value="${ramOptionLabel(v)}" ${v === cur ? 'selected' : ''}>${ramOptionLabel(v)}</option>`).join('');
              })()}
            </select>
          </div>
        </div>
      </div>

      <!-- Launcher -->
      <div class="settings-section">
        <div class="settings-section-title">Launcher</div>

        <div class="settings-row">
          <div class="settings-label">
            <h4>Theme</h4>
            <p>Color preset for the launcher interface</p>
          </div>
          <div class="settings-control">
            <select class="form-select" id="set-theme">
              <option value="zenon" ${themeId === 'zenon' ? 'selected' : ''}>Zenon (default)</option>
              <option value="midnight" ${themeId === 'midnight' ? 'selected' : ''}>Midnight</option>
              <option value="aurora" ${themeId === 'aurora' ? 'selected' : ''}>Aurora</option>
              <option value="slate" ${themeId === 'slate' ? 'selected' : ''}>Slate</option>
              <option value="paper" ${themeId === 'paper' ? 'selected' : ''}>Paper (light)</option>
            </select>
          </div>
        </div>

        <div class="settings-row">
          <div class="settings-label">
            <h4>Close on Launch</h4>
            <p>Close the launcher when Minecraft starts</p>
          </div>
          <div class="settings-control" style="width:auto">
            <div class="toggle-switch ${settings.closeOnLaunch ? 'on' : ''}" id="set-close-on-launch"></div>
          </div>
        </div>

        <div class="settings-row">
          <div class="settings-label">
            <h4>Reopen on Game Close</h4>
            <p>Show the launcher again when Minecraft exits</p>
          </div>
          <div class="settings-control" style="width:auto">
            <div class="toggle-switch ${settings.reopenOnGameClose !== false ? 'on' : ''}" id="set-reopen-on-close"></div>
          </div>
        </div>
      </div>

      <!-- Updates -->
      <div class="settings-section">
        <div class="settings-section-title">Updates</div>
        <div class="settings-row">
          <div class="settings-label">
            <h4>Auto-check updates</h4>
            <p>Check for updates automatically on startup (packaged builds only)</p>
          </div>
          <div class="settings-control" style="width:auto">
            <div class="toggle-switch ${settings.autoCheckUpdates === false ? '' : 'on'}" id="set-auto-check-updates"></div>
          </div>
        </div>
        <div class="settings-row" style="margin-top: 18px">
          <div class="settings-label">
            <h4>Update reminder</h4>
            <p>Show a banner when a downloaded update is ready to install</p>
          </div>
          <div class="settings-control" style="width:auto">
            <div class="toggle-switch ${settings.updateReminder === false ? '' : 'on'}" id="set-update-reminder"></div>
          </div>
        </div>
      </div>

      <!-- About -->
      <div class="settings-section">
        <div class="settings-section-title">About</div>
        <div style="display:flex;align-items:center;gap:20px;padding:8px 0">
          <img class="about-logo-img" src="assets/zenon-logo.png" alt="" draggable="false" />
          <div>
            <div style="font-family:var(--font-display);font-size:20px;font-weight:700;letter-spacing:1px">ZENON CLIENT</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:4px">Version 1.1.6 &nbsp;·&nbsp; Built with Electron &nbsp;·&nbsp; minecraft-launcher-core</div>
          </div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:4px">
        <div id="settings-save-indicator" style="font-size:12px;color:var(--text-muted);display:none">Saved ✓</div>
        <div style="display:flex;gap:12px">
          <button class="btn btn-ghost" id="settings-reset-btn">Reset to Defaults</button>
        </div>
      </div>
    </div>
  `;

  // Auto-save helper
  let saveTimeout = null;
  function showSaveIndicator() {
    const ind = document.getElementById('settings-save-indicator');
    if (!ind) return;
    ind.style.display = 'block';
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => { ind.style.display = 'none'; }, 1500);
  }
  async function saveSettingsFromUI() {
    const prev = await window.zenon.getSettings();
    const themeRaw = document.getElementById('set-theme').value;
    const newSettings = {
      ...prev,
      javaPath: document.getElementById('set-java').value.trim() || 'java',
      maxRam: document.getElementById('set-max-ram').value,
      minRam: document.getElementById('set-min-ram').value,
      theme: typeof normalizeThemeId === 'function' ? normalizeThemeId(themeRaw) : themeRaw,
      closeOnLaunch: document.getElementById('set-close-on-launch')?.classList.contains('on') ?? false,
      reopenOnGameClose: document.getElementById('set-reopen-on-close')?.classList.contains('on') !== false,
      autoCheckUpdates: document.getElementById('set-auto-check-updates')?.classList.contains('on') !== false,
      updateReminder: document.getElementById('set-update-reminder')?.classList.contains('on') !== false
    };
    delete newSettings.username;
    delete newSettings.offlineEnabled;

    await window.zenon.saveSettings(newSettings);
    State.settings = newSettings;
    if (typeof applyTheme === 'function') applyTheme(newSettings.theme);
    showSaveIndicator();
    // Notify any listeners (e.g., instances page) that settings changed
    window.dispatchEvent(new CustomEvent('zenon:settings-changed', { detail: newSettings }));
  }

  // Attach auto-save listeners
  const javaInput = document.getElementById('set-java');
  javaInput?.addEventListener('change', saveSettingsFromUI);

  const maxRamSelect = document.getElementById('set-max-ram');
  maxRamSelect?.addEventListener('change', saveSettingsFromUI);

  const minRamSelect = document.getElementById('set-min-ram');
  minRamSelect?.addEventListener('change', saveSettingsFromUI);

  const themeSelect = document.getElementById('set-theme');
  themeSelect?.addEventListener('change', saveSettingsFromUI);

  // Toggles
  const toggles = [
    'set-close-on-launch',
    'set-reopen-on-close',
    'set-auto-check-updates',
    'set-update-reminder'
  ];
  for (const id of toggles) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => {
      el.classList.toggle('on');
      saveSettingsFromUI();
    });
  }

  // Reset
  document.getElementById('settings-reset-btn').addEventListener('click', async () => {
    if (!await showConfirm({
      title: 'Reset settings',
      message: 'Reset all settings to defaults? This clears your theme, Java path, RAM allocation, and update preferences.',
      confirmLabel: 'Reset'
    })) return;
    const prev = await window.zenon.getSettings();
    const recGb = Math.round((State.systemInfo?.recommendedMaxMb || 16384) / 1024);
    const defaults = {
      ...prev,
      javaPath: 'java',
      maxRam: `${recGb}G`,
      minRam: '512M',
      theme: 'zenon',
      closeOnLaunch: false,
      reopenOnGameClose: true,
      autoCheckUpdates: true,
      updateReminder: true
    };
    delete defaults.username;
    delete defaults.offlineEnabled;
    await window.zenon.saveSettings(defaults);
    State.settings = defaults;
    if (typeof applyTheme === 'function') applyTheme('zenon');
    showToast('Settings reset to defaults', 'info');
    renderSettings();
  });

  // Logout
  document.getElementById('logout-btn').addEventListener('click', async () => {
    if (!await showConfirm({
      title: 'Log out',
      message: 'Log out of Microsoft? You will need to sign in again to launch Minecraft.',
      confirmLabel: 'Log out',
      danger: false
    })) return;
    await window.zenon.authLogout();
    showToast('Logged out', 'info');
    await ensureLoggedInOrShowAuth();
    renderSettings();
  });
}
