import {
  BLANK_PIXEL_URI,
  CURATED_THEMES,
  DEFAULT_KEYBINDS,
  DEFAULT_PALETTE,
  DEFAULT_TRUE_TOGGLE_KEYS,
  STORAGE_KEYS,
  SVG_ICONS,
  THEME_LABELS,
  VALID_BACKDROP_MODES,
  VALID_FONT_FAMILIES,
  VALID_FRAME_RATIOS,
  VALID_KINETIC_SPEEDS,
  VALID_LYRIC_CONTRASTS,
  VALID_NEON_BORDERS,
  VALID_NEON_BORDER_STYLES,
  VALID_STAGE_LAYOUTS,
  VALID_SYNTAX_STYLES,
  VALID_WAVE_STYLES,
  VIBE_PRESETS,
  isMacPlatform,
  isSolidBackdrop,
  normalizeBackdropMode,
  normalizeCuratedTheme,
  normalizeFontFamily,
  normalizeFrameRatio,
  normalizeKineticMode,
  normalizeKineticSpeed,
  normalizeLyricContrast,
  normalizeNeonBorder,
  normalizeNeonBorderStyle,
  normalizeNeonColorMode,
  normalizeRevealMode,
  normalizeStageLayout,
  normalizeWaveStyle,
  resolveArtworkUrls
} from "./constants.js";

const HARDWARE_MEDIA_KEYS = new Set([
  "MediaPlayPause",
  "MediaTrackNext",
  "MediaTrackPrevious",
  "AudioVolumeUp",
  "AudioVolumeDown",
  "AudioVolumeMute"
]);

const GROUP_NORMALIZERS = {
  idleTimeout: (v) => parseInt(v, 10),
  ideMode: (v) => v === "true",
  backdropMode: normalizeBackdropMode,
  frameRatio: normalizeFrameRatio,
  lyricRevealMode: normalizeRevealMode,
  stageLayout: normalizeStageLayout,
  kineticMode: normalizeKineticMode,
  kineticSpeed: normalizeKineticSpeed,
  neonBorder: normalizeNeonBorder,
  neonBorderStyle: normalizeNeonBorderStyle,
  neonColorMode: normalizeNeonColorMode,
  waveStyle: normalizeWaveStyle,
  lyricContrast: normalizeLyricContrast,
  fontFamily: normalizeFontFamily,
  curatedTheme: normalizeCuratedTheme
};

const PRESET_NUM_RANGES = {
  rotX: [-30, 45],
  rotY: [-45, 45],
  rotZ: [-20, 20],
  fontSize: [14, 64],
  lineSpacing: [0.8, 2.5],
  tokenPadding: [0, 16],
  lineGutter: [0, 25],
  waveAmplitude: [0, 3.0],
  dofStrength: [0, 8.0],
  glowIntensity: [0.2, 2.5],
  wordZoomScale: [1.05, 1.6],
  bounceIntensity: [0.2, 2.5],
  syncOffsetMs: [-1000, 1000],
  interludeThresholdSec: [1.0, 15.0],
  artworkBgOpacity: [0.20, 1.0],
  artworkBgBlur: [0, 48],
  customBgOpacity: [0.15, 1.0],
  customBgBlur: [0, 16]
};

const PRESET_BOOL_KEYS = new Set([
  "matchSongTheme", "audioMoodShift", "dynamicWordZoom", "wordTracking",
  "beatBounce", "showBackgroundVocals", "activeLineOnly", "showFrameGuide",
  "cinematicFx", "ideMode", "showHudToasts", "kenBurnsMotion",
  "adaptiveScrim", "energyEmphasis"
]);

const PRESET_ENUM_MAPS = {
  syntaxStyle: VALID_SYNTAX_STYLES,
  lyricRevealMode: ["highlight", "typewriter"],
  stageLayout: VALID_STAGE_LAYOUTS,
  kineticMode: ["phrase", "line", "word"],
  kineticSpeed: VALID_KINETIC_SPEEDS,
  neonBorder: VALID_NEON_BORDERS,
  neonBorderStyle: VALID_NEON_BORDER_STYLES,
  neonColorMode: ["contrast", "theme", "album"],
  waveStyle: VALID_WAVE_STYLES,
  lyricContrast: VALID_LYRIC_CONTRASTS,
  fontFamily: VALID_FONT_FAMILIES,
  curatedTheme: ["song", ...Object.keys(CURATED_THEMES)],
  wordTrackingMode: ["stable", "live", "anticipate"],
  idleMode: ["off", "screensaver", "lock"],
  textDirection: ["auto", "ltr", "rtl"],
  annotationMode: ["off", "roman", "trans", "both"],
  adlibMode: ["separate", "hide", "inline"],
  backdropMode: VALID_BACKDROP_MODES,
  customBgType: ["image", "video"],
  frameRatio: VALID_FRAME_RATIOS
};

function formatSettingBadge(key, val) {
  if (key === "rotX" || key === "rotY" || key === "rotZ") return `${Math.round(val)}°`;
  if (key === "fontSize" || key === "tokenPadding" || key === "customBgBlur" || key === "artworkBgBlur") return `${Math.round(val)}px`;
  if (key === "lineGutter") return `${Math.round(val)}%`;
  if (key === "customBgOpacity" || key === "artworkBgOpacity") return `${Math.round(val * 100)}%`;
  if (key === "interludeThresholdSec") return `${Number(val).toFixed(1)}s`;
  if (key === "dofStrength") return `${Number(val).toFixed(1)}px`;
  if (key === "syncOffsetMs") return `${val > 0 ? "+" : ""}${Math.round(val)}ms`;
  return `${Number(val).toFixed(2)}x`;
}

function renderSection(id, cat, title, summary, bodyHtml) {
  return `
    <div class="cider-settings-section" data-section-id="${id}" data-section-cat="${cat}">
      <div class="cider-settings-section-title" data-section-toggle="${id}">
        <span class="cider-settings-section-title-left"><span class="cider-settings-section-chevron">▾</span>${title}</span>
        <span class="cider-settings-section-summary" data-section-summary="${id}">${summary}</span>
      </div>
      <div class="cider-settings-section-body">${bodyHtml}</div>
    </div>`;
}

function renderSlider(key, label, { min, max, step, val, rowSetting, rowStyle } = {}) {
  const rowAttrs = `${rowSetting ? ` data-row-setting="${rowSetting}"` : ""}${rowStyle ? ` style="${rowStyle}"` : ""}`;
  return `
    <div class="cider-settings-row"${rowAttrs}>
      <div class="cider-settings-label-row">
        <label for="cider-slider-${key}">${label}</label>
        <span class="cider-settings-badge" data-badge="${key}">${formatSettingBadge(key, val)}</span>
      </div>
      <input type="range" class="cider-settings-slider" id="cider-slider-${key}" data-setting="${key}" min="${min}" max="${max}" step="${step}" value="${val}" />
    </div>`;
}

function renderToggle(key, label, isOn, { rowSetting, rowStyle } = {}) {
  const rowAttrs = `${rowSetting ? ` data-row-setting="${rowSetting}"` : ""}${rowStyle ? ` style="${rowStyle}"` : ""}`;
  return `
    <div class="cider-settings-row"${rowAttrs}>
      <div class="cider-settings-label-row">
        <label>${label}</label>
        <button type="button" class="cider-settings-toggle-btn ${isOn ? "is-on" : ""}" data-toggle-setting="${key}">${isOn ? "ON" : "OFF"}</button>
      </div>
    </div>`;
}

function renderBtnGroup(key, label, options, currentVal, { wrap = false, gap = "", rowSetting = "", rowStyle = "", collapsed = false } = {}) {
  const rowClass = `cider-settings-row${collapsed ? " is-collapsed" : ""}`;
  const rowAttrs = `${rowSetting ? ` data-row-setting="${rowSetting}"` : ""}${rowStyle ? ` style="${rowStyle}"` : ""}`;
  const groupStyle = (wrap || gap) ? ` style="${wrap ? "flex-wrap:wrap;" : ""}${gap ? `gap:${gap};` : ""}"` : "";
  const curStr = String(currentVal);
  const btns = options.map(([val, html]) =>
    `<button type="button" class="cider-group-btn ${curStr === String(val) ? "is-active" : ""}" data-val="${val}">${html}</button>`
  ).join("");
  return `
    <div class="${rowClass}"${rowAttrs}>
      <div class="cider-settings-label-row">
        <label>${label}</label>
        <div class="cider-settings-btn-group" data-group="${key}"${groupStyle}>${btns}</div>
      </div>
    </div>`;
}

function bindScrubberEvents(engine, scrubber, onInput) {
  const commitScrub = () => {
    if (!engine.isScrubbing) return;
    engine.isScrubbing = false;
    engine.seekToTime(parseFloat(scrubber.value) || 0);
  };
  const cancelScrub = () => {
    engine.isScrubbing = false;
  };
  scrubber.addEventListener("pointerdown", () => {
    engine.isScrubbing = true;
    const onWinEnd = (ev) => {
      window.removeEventListener("pointerup", onWinEnd);
      window.removeEventListener("pointercancel", onWinEnd);
      if (ev.type === "pointercancel") cancelScrub();
      else commitScrub();
    };
    window.addEventListener("pointerup", onWinEnd);
    window.addEventListener("pointercancel", onWinEnd);
  });
  scrubber.addEventListener("input", (e) => {
    engine.isScrubbing = true;
    onInput(parseFloat(e.target.value) || 0);
  });
  scrubber.addEventListener("change", commitScrub);
  scrubber.addEventListener("pointerup", commitScrub);
  scrubber.addEventListener("pointercancel", cancelScrub);
  scrubber.addEventListener("blur", cancelScrub);
}

export const controlsMethods = {
  saveVisualSettings(includeRevealMode = false) {
    try {
      localStorage.setItem(STORAGE_KEYS.visualSettings, JSON.stringify(this.getVisualSettings()));
      if (includeRevealMode) {
        localStorage.setItem(STORAGE_KEYS.revealMode, normalizeRevealMode(this.settings.lyricRevealMode));
      }
    } catch {}
  },

  bindKeyboardShortcuts() {
    if (this._keyHandlerBound) return;
    this._keyHandlerBound = true;
    this._keydownHandler = (e) => {
      this._lastActivityTime = Date.now();
      const code = e.code || "";
      const rawKey = e.key || "";
      const key = rawKey.toLowerCase();

      if (this.recordingKeybindAction) {
        if (rawKey === "Control" || rawKey === "Shift" || rawKey === "Alt" || rawKey === "Meta") return;
        e.preventDefault();
        e.stopPropagation();
        if (code === "Escape" || rawKey === "Escape") {
          this.recordingKeybindAction = null;
          this.renderKeybindsList();
          return;
        }
        const actKey = this.recordingKeybindAction;
        if (this.keybinds?.[actKey]) {
          this.keybinds[actKey] = {
            ...this.keybinds[actKey],
            label: this.formatKeyDisplay(e),
            key,
            code,
            ctrl: !!e.ctrlKey,
            alt: !!e.altKey,
            shift: !!e.shiftKey,
            meta: !!e.metaKey
          };
          try { localStorage.setItem(STORAGE_KEYS.keybinds, JSON.stringify(this.keybinds)); } catch {}
        }
        this.recordingKeybindAction = null;
        this.renderKeybindsList();
        return;
      }

      const isHardwareMediaKey = HARDWARE_MEDIA_KEYS.has(code) || HARDWARE_MEDIA_KEYS.has(rawKey);
      const tag = (e.target?.tagName || "").toLowerCase();
      const isInput = tag === "input" || tag === "textarea" || tag === "select" || Boolean(e.target?.isContentEditable);

      if ((code === "Escape" || rawKey === "Escape") && this.commandPaletteOpen) {
        e.preventDefault();
        this.closeCommandPalette();
        return;
      }
      if ((code === "Escape" || rawKey === "Escape") && this.settingsPanelOpen) {
        e.preventDefault();
        this.closeSettingsPanel();
        return;
      }
      if (this.isLockActive) {
        e.preventDefault();
        if (e.repeat) return;
        this.deactivateLockOrScreensaver();
        return;
      }

      const kb = this.keybinds || DEFAULT_KEYBINDS;
      if (this.matchesKeybind(e, kb.screensaverLock)) {
        e.preventDefault();
        if (this.isLockActive) this.deactivateLockOrScreensaver();
        else this.activateLockOrScreensaver(true);
        return;
      }

      const isLyricsOrFsActive =
        this.isFullscreen ||
        this.settingsPanelOpen ||
        this.commandPaletteOpen ||
        this.isLyricsActive() ||
        (this.root && this.root.style.display !== "none");

      if (isLyricsOrFsActive && this.enabled && !this.settings.cleanFeed && this.matchesKeybind(e, kb.commandPalette)) {
        e.preventDefault();
        this.toggleCommandPalette();
        return;
      }

      if (isInput && !isHardwareMediaKey) return;

      if ((code === "Escape" || rawKey === "Escape") && this.settings.cleanFeed) {
        e.preventDefault();
        this.setCleanFeed(false);
        return;
      }
      if ((code === "Escape" || rawKey === "Escape") && this.isFullscreen) {
        e.preventDefault();
        this.toggleFullscreenMode();
        return;
      }
      if (this.matchesKeybind(e, kb.toggleVisualizer)) {
        e.preventDefault();
        this.toggleVisualizerEnable();
        return;
      }
      if (this.matchesKeybind(e, kb.toggleFullscreen)) {
        e.preventDefault();
        if (!this.enabled) this.toggleVisualizerEnable(true);
        this.toggleFullscreenMode();
        return;
      }

      const adjustVol = (delta) => {
        const am = this.getAppleMusicStore();
        const curVol = am?.volume ?? window.MusicKit?.getInstance?.()?.volume ?? 1;
        this.setVolume(Math.max(0, Math.min(1, curVol + delta)));
      };

      if (code === "MediaPlayPause" || rawKey === "MediaPlayPause") { e.preventDefault(); this.togglePlayPause(); return; }
      if (code === "MediaTrackNext" || rawKey === "MediaTrackNext") { e.preventDefault(); this.skipNextTrack(); return; }
      if (code === "MediaTrackPrevious" || rawKey === "MediaTrackPrevious") { e.preventDefault(); this.skipPrevTrack(); return; }
      if (code === "AudioVolumeUp" || rawKey === "AudioVolumeUp") { e.preventDefault(); adjustVol(0.05); return; }
      if (code === "AudioVolumeDown" || rawKey === "AudioVolumeDown") { e.preventDefault(); adjustVol(-0.05); return; }
      if (code === "AudioVolumeMute" || rawKey === "AudioVolumeMute") { e.preventDefault(); this.toggleMute(); return; }

      if (!isLyricsOrFsActive) return;

      if (this.enabled && !e.ctrlKey && !e.altKey && !e.metaKey) {
        if (code === "BracketLeft" || rawKey === "[") { e.preventDefault(); this.nudgeSyncOffset(-25); return; }
        if (code === "BracketRight" || rawKey === "]") { e.preventDefault(); this.nudgeSyncOffset(25); return; }
        if (code === "Backslash" || rawKey === "\\") { e.preventDefault(); this.nudgeSyncOffset(null, 0); return; }
      }

      if (this.matchesKeybind(e, kb.toggleSettings)) { e.preventDefault(); this.toggleSettingsPanel(); return; }
      if (this.matchesKeybind(e, kb.toggleCleanFeed)) { e.preventDefault(); this.setCleanFeed(!this.settings.cleanFeed); return; }
      if (this.matchesKeybind(e, kb.toggleImmersive)) {
        e.preventDefault();
        this.setStageLayout(this.settings.stageLayout === "immersive" ? "classic" : "immersive");
        return;
      }
      if (this.matchesKeybind(e, kb.toggleKinetic)) {
        e.preventDefault();
        this.setStageLayout(this.settings.stageLayout === "kinetic" ? "classic" : "kinetic");
        return;
      }
      if (this.matchesKeybind(e, kb.cycleStage)) { e.preventDefault(); this.cycleStageLayout(); return; }
      if (this.matchesKeybind(e, kb.cycleVibe)) { e.preventDefault(); this.cycleVibePreset(); return; }
      if (this.matchesKeybind(e, kb.cycleTheme)) { e.preventDefault(); this.cycleCuratedTheme(); return; }

      const noModifiers = !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey;
      const navModifiers = (e.shiftKey || e.ctrlKey || e.metaKey) && !e.altKey;

      if (this.matchesKeybind(e, kb.playPause) || (noModifiers && (code === "KeyK" || key === "k"))) {
        e.preventDefault();
        this.togglePlayPause();
        return;
      }
      if (this.matchesKeybind(e, kb.nextTrack) || (navModifiers && (code === "ArrowRight" || rawKey === "ArrowRight")) || (noModifiers && (code === "KeyN" || key === "n"))) {
        e.preventDefault();
        this.skipNextTrack();
        return;
      }
      if (this.matchesKeybind(e, kb.prevTrack) || (navModifiers && (code === "ArrowLeft" || rawKey === "ArrowLeft")) || (noModifiers && (code === "KeyP" || key === "p"))) {
        e.preventDefault();
        this.skipPrevTrack();
        return;
      }
      if (noModifiers && (code === "ArrowRight" || rawKey === "ArrowRight" || code === "KeyL" || key === "l")) {
        e.preventDefault();
        this.seekToTime((this.currentTime || 0) + 5);
        return;
      }
      if (noModifiers && (code === "ArrowLeft" || rawKey === "ArrowLeft" || code === "KeyJ" || key === "j")) {
        e.preventDefault();
        this.seekToTime(Math.max(0, (this.currentTime || 0) - 5));
        return;
      }
      if (navModifiers && (code === "ArrowUp" || rawKey === "ArrowUp")) { e.preventDefault(); adjustVol(0.05); return; }
      if (navModifiers && (code === "ArrowDown" || rawKey === "ArrowDown")) { e.preventDefault(); adjustVol(-0.05); return; }
      if (noModifiers && (code === "ArrowUp" || rawKey === "ArrowUp")) { e.preventDefault(); this.jumpRelativeLine(-1); return; }
      if (noModifiers && (code === "ArrowDown" || rawKey === "ArrowDown")) { e.preventDefault(); this.jumpRelativeLine(1); return; }
      if (noModifiers && (code === "KeyM" || key === "m")) { e.preventDefault(); this.toggleMute(); return; }
      if (noModifiers && (code === "KeyF" || key === "f")) { e.preventDefault(); this.toggleFullscreenMode(); }
    };
    window.addEventListener("keydown", this._keydownHandler);
  },

  mountCoverShowcase() {
    if (!this.root) return;
    if (this.coverShowcase) this.coverShowcase.remove();

    const showcase = document.createElement("div");
    showcase.id = "cider-ide-cover-showcase";
    showcase.innerHTML = `
      <div class="cider-cover-art-frame" data-showcase="frame" title="Click to Play / Pause">
        <img class="cider-cover-art-img" data-showcase="art" alt="Album Cover" src="${BLANK_PIXEL_URI}" />
        <div class="cider-cover-art-overlay" data-showcase="overlay">Play / Pause</div>
      </div>
      <div class="cider-cover-showcase-meta">
        <div class="cider-cover-meta-left">
          <div class="cider-cover-showcase-title" data-showcase="title">Cider IDE Visualizer</div>
          <div class="cider-cover-showcase-artist" data-showcase="artist">Playing in Cider</div>
          <div class="cider-cover-showcase-album" data-showcase="album"></div>
        </div>
        <div class="cider-cover-meta-right">
          <button class="cider-cover-btn-icon" data-act="favorite" title="Favorite">★</button>
        </div>
      </div>
      <div class="cider-cover-controls">
        <div class="cider-cover-scrubber-wrap">
          <input type="range" class="cider-cover-scrubber" data-showcase="scrubber" min="0" max="200" step="0.1" value="0" title="Drag to seek" />
          <div class="cider-cover-times">
            <span class="cider-cover-time" data-showcase="time-cur">00:00</span>
            <span class="cider-cover-time" data-showcase="time-rem">-00:00</span>
          </div>
        </div>
        <div class="cider-cover-main-transport">
          <button class="cider-cover-trans-btn" data-act="prev-track" title="Previous Track (Shift+Left)">${SVG_ICONS.prev}</button>
          <button class="cider-cover-trans-btn is-play-main" data-act="play-pause" title="Play / Pause (Space)">${SVG_ICONS.play}${SVG_ICONS.pause}</button>
          <button class="cider-cover-trans-btn" data-act="next-track" title="Next Track (Shift+Right)">${SVG_ICONS.next}</button>
        </div>
        <div class="cider-cover-sub-transport">
          <button class="cider-cover-sub-btn" data-act="repeat" title="Toggle Repeat (Infinity)">${SVG_ICONS.repeat}<span class="cider-rep-badge" style="display:none;">1</span></button>
          <button class="cider-cover-sub-btn" data-act="shuffle" title="Toggle Shuffle">${SVG_ICONS.shuffle}</button>
        </div>
      </div>
    `;

    const refs = {
      frame: showcase.querySelector('[data-showcase="frame"]'),
      art: showcase.querySelector('[data-showcase="art"]'),
      title: showcase.querySelector('[data-showcase="title"]'),
      artist: showcase.querySelector('[data-showcase="artist"]'),
      album: showcase.querySelector('[data-showcase="album"]'),
      overlay: showcase.querySelector('[data-showcase="overlay"]'),
      playIcon: showcase.querySelector(".cider-icon-play"),
      pauseIcon: showcase.querySelector(".cider-icon-pause"),
      cur: showcase.querySelector('[data-showcase="time-cur"]'),
      rem: showcase.querySelector('[data-showcase="time-rem"]'),
      scrubber: showcase.querySelector('[data-showcase="scrubber"]'),
      shuffle: showcase.querySelector('button[data-act="shuffle"]'),
      repeat: showcase.querySelector('button[data-act="repeat"]'),
      repBadge: showcase.querySelector('button[data-act="repeat"] .cider-rep-badge')
    };
    this._showcaseRefs = refs;

    refs.frame?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.togglePlayPause();
    });

    if (refs.scrubber) {
      bindScrubberEvents(this, refs.scrubber, (val) => {
        if (refs.cur) refs.cur.textContent = this.formatTime(val);
        if (refs.rem) refs.rem.textContent = `-${this.formatTime(Math.max(0, (this.duration || 0) - val))}`;
      });
    }

    showcase.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-act]");
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === "play-pause") this.togglePlayPause();
      else if (act === "prev-track") this.skipPrevTrack();
      else if (act === "next-track") this.skipNextTrack();
      else if (act === "shuffle") this.toggleShuffle();
      else if (act === "repeat") this.toggleRepeat();
      else if (act === "favorite") btn.classList.toggle("is-active");
    });

    this.coverShowcase = showcase;
    this.root.appendChild(showcase);
  },

  toggleCoverShowcase() {
    this.showCoverShowcase = !this.showCoverShowcase;
    this.resizeCanvas();
    this.updatePlayerDockUI();
    const pillCoverBtn = this._pillRefs?.coverBtn || this.pill?.querySelector('button[data-act="toggle-cover"]');
    if (pillCoverBtn) pillCoverBtn.classList.toggle("is-on", this.showCoverShowcase);
  },

  mountPlayerDock() {
    if (!this.root) return;
    if (this.playerDock) this.playerDock.remove();

    const dock = document.createElement("div");
    dock.id = "cider-ide-player-dock";
    if (this.dockMinimized) dock.classList.add("is-minimized");
    const fsKey = isMacPlatform() ? "⌘⇧L" : "Ctrl+Shift+L";
    const styleLabel = this.settings.syntaxStyle
      ? this.settings.syntaxStyle.charAt(0).toUpperCase() + this.settings.syntaxStyle.slice(1)
      : "Style";

    dock.innerHTML = `
      <div class="cider-dock-scrubber-row">
        <span class="cider-dock-time is-current" data-dock="time-cur">00:00</span>
        <input type="range" class="cider-dock-slider" data-dock="scrubber" min="0" max="200" step="0.1" value="0" title="Drag or click to seek song" />
        <span class="cider-dock-time" data-dock="time-tot">00:00</span>
      </div>
      <div class="cider-dock-main-row">
        <div class="cider-dock-track">
          <img class="cider-dock-art" data-dock="art" alt="Cover" src="${BLANK_PIXEL_URI}" />
          <div class="cider-dock-meta">
            <div class="cider-dock-title" data-dock="title">Cider IDE Visualizer</div>
            <div class="cider-dock-artist" data-dock="artist">Click any code line to jump</div>
          </div>
        </div>
        <div class="cider-dock-transport">
          <button class="cider-dock-btn cider-dock-hide-compact" data-act="shuffle" title="Toggle Shuffle">${SVG_ICONS.shuffle}</button>
          <button class="cider-dock-btn" data-act="prev-track" title="Previous Track (Shift+Left)">|&lt;&lt;</button>
          <button class="cider-dock-btn cider-dock-hide-compact" data-act="prev-line" title="Previous Lyric Line (Up Arrow)">&lt; Line</button>
          <button class="cider-dock-btn is-play" data-act="play-pause" title="Play / Pause (Space)">Play</button>
          <button class="cider-dock-btn cider-dock-hide-compact" data-act="next-line" title="Next Lyric Line (Down Arrow)">Line &gt;</button>
          <button class="cider-dock-btn" data-act="next-track" title="Next Track (Shift+Right)">&gt;&gt;|</button>
          <button class="cider-dock-btn cider-dock-hide-compact" data-act="repeat" title="Toggle Repeat (Infinity)">${SVG_ICONS.repeat}<span class="cider-rep-badge" style="display:none;">1</span></button>
        </div>
        <div class="cider-dock-extra-controls">
          <button class="cider-dock-btn" data-act="mute" title="Mute / Unmute">${SVG_ICONS.volume}</button>
          <input type="range" class="cider-dock-vol-slider" data-dock="volume" min="0" max="1" step="0.01" value="1" title="Volume" />
          <button class="cider-dock-btn cider-dock-hide-compact" data-act="cycle-style" title="Cycle Syntax Style">${styleLabel}</button>
          <button class="cider-dock-btn cider-dock-hide-compact${this.settings.matchSongTheme ? " is-active" : ""}" data-act="toggle-theme" title="Toggle Song-Adaptive Theme">Theme</button>
          <button class="cider-dock-btn cider-dock-hide-compact" data-act="toggle-settings" title="Visual Settings">Settings</button>
          <button class="cider-dock-btn cider-dock-hide-compact${this.showCoverShowcase ? " is-active" : ""}" data-act="toggle-cover" title="Toggle Large Song Cover Showcase">Cover</button>
          <button class="cider-dock-btn" data-act="fullscreen" title="Toggle Fullscreen Visualizer (${fsKey})">Full</button>
          <button class="cider-dock-btn" data-act="minimize" title="Minimize / Expand Player Bar">${this.dockMinimized ? "▲" : "▼"}</button>
        </div>
      </div>
    `;

    const refs = {
      title: dock.querySelector('[data-dock="title"]'),
      artist: dock.querySelector('[data-dock="artist"]'),
      art: dock.querySelector('[data-dock="art"]'),
      cur: dock.querySelector('[data-dock="time-cur"]'),
      tot: dock.querySelector('[data-dock="time-tot"]'),
      scrubber: dock.querySelector('[data-dock="scrubber"]'),
      playBtn: dock.querySelector('button[data-act="play-pause"]'),
      shufBtn: dock.querySelector('button[data-act="shuffle"]'),
      repBtn: dock.querySelector('button[data-act="repeat"]'),
      repBadge: dock.querySelector('button[data-act="repeat"] .cider-rep-badge'),
      muteBtn: dock.querySelector('button[data-act="mute"]'),
      volEl: dock.querySelector('[data-dock="volume"]'),
      styleBtn: dock.querySelector('button[data-act="cycle-style"]'),
      themeBtn: dock.querySelector('button[data-act="toggle-theme"]'),
      settingsBtn: dock.querySelector('button[data-act="toggle-settings"]'),
      coverBtn: dock.querySelector('button[data-act="toggle-cover"]'),
      fsBtn: dock.querySelector('button[data-act="fullscreen"]')
    };
    this._dockRefs = refs;
    this._lastMuteIconState = null;

    if (refs.scrubber) {
      bindScrubberEvents(this, refs.scrubber, (val) => {
        if (refs.cur) refs.cur.textContent = this.formatTime(val);
      });
    }
    refs.volEl?.addEventListener("input", (e) => this.setVolume(parseFloat(e.target.value)));

    dock.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-act]");
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === "play-pause") this.togglePlayPause();
      else if (act === "prev-track") this.skipPrevTrack();
      else if (act === "next-track") this.skipNextTrack();
      else if (act === "prev-line") this.jumpRelativeLine(-1);
      else if (act === "next-line") this.jumpRelativeLine(1);
      else if (act === "shuffle") this.toggleShuffle();
      else if (act === "repeat") this.toggleRepeat();
      else if (act === "mute") this.toggleMute();
      else if (act === "cycle-style") this._cycleQuickSyntaxStyle();
      else if (act === "toggle-theme") this._toggleQuickSongTheme();
      else if (act === "toggle-settings") this.toggleSettingsPanel();
      else if (act === "toggle-cover") this.toggleCoverShowcase();
      else if (act === "fullscreen") this.toggleFullscreenMode();
      else if (act === "minimize") {
        this.dockMinimized = !this.dockMinimized;
        dock.classList.toggle("is-minimized", this.dockMinimized);
        btn.textContent = this.dockMinimized ? "▲" : "▼";
      }
    });

    this.playerDock = dock;
    this.root.appendChild(dock);
  },

  _cycleQuickSyntaxStyle() {
    const modes = ["mixed", "oop", "control", "pattern"];
    this.settings.syntaxStyle = modes[(modes.indexOf(this.settings.syntaxStyle) + 1) % modes.length];
    this.syncPlayerAndPillStyleLabels();
    this.saveVisualSettings();
    this.lastScrapedSignature = "";
    this.scrapeVisibleCiderLyrics(true);
  },

  _toggleQuickSongTheme() {
    this.settings.matchSongTheme = !this.settings.matchSongTheme;
    const dockTheme = this._dockRefs?.themeBtn;
    if (dockTheme) dockTheme.classList.toggle("is-active", this.settings.matchSongTheme);
    const pillTheme = this._pillRefs?.themeBtn;
    if (pillTheme) pillTheme.classList.toggle("is-on", this.settings.matchSongTheme);
    this.saveVisualSettings();
    if (!this.settings.matchSongTheme) {
      this._artworkReqId = (this._artworkReqId || 0) + 1;
      this.applyPaletteToCSS(DEFAULT_PALETTE);
    } else {
      this.refreshCurrentTrackArtwork(true);
    }
  },

  updatePlayerDockUI() {
    if (!this.playerDock) return;
    const am = this.getAppleMusicStore();
    const mk = window.MusicKit?.getInstance?.();

    const isPlaying = am ? !!am.isPlaying : !!mk?.isPlaying;
    const curTime = am && typeof am.currentTime === "number" ? am.currentTime : this.currentTime;
    const dur = am && typeof am.duration === "number" && am.duration > 0
      ? am.duration
      : (mk?.currentPlaybackDuration || Math.max(curTime + 1, this.compiledLines[this.compiledLines.length - 1]?.end || 180));

    this.isPlaying = isPlaying;
    this.duration = dur;
    this.updateStageProgress(curTime, dur);

    const isCompact = this._isCompact ?? Boolean(this.root?.classList?.contains("is-compact"));
    const cleanOn = Boolean(this.settings.cleanFeed);
    const stageLayout = normalizeStageLayout(this.settings.stageLayout);
    const dockVisible = !cleanOn && (
      (this.isFullscreen && !this.showCoverShowcase) ||
      Boolean(this.root?.classList?.contains("force-dock"))
    );
    const showcaseVisible = !cleanOn && !isCompact && (
      this.showCoverShowcase || stageLayout === "immersive" || stageLayout === "kinetic"
    );

    const item = this.getNowPlayingTrack();
    const attrs = item?.attributes || item || {};
    const title = attrs.name || attrs.title || "Playing in Cider";
    const artist = attrs.artistName || attrs.AlbumName || attrs.albumName || "Click any code line to seek";
    const album = attrs.albumName || "";
    const trackMetaSig = `${title}|${artist}|${album}|${isPlaying}`;
    const metaChanged = trackMetaSig !== this._lastDockMetaSig;
    this._lastDockMetaSig = trackMetaSig;

    if (!dockVisible && !showcaseVisible && !metaChanged) return;

    const { thumb: artUrl, hiRes: hiResArtUrl } = resolveArtworkUrls(attrs, am, mk);
    const curFormatted = this.formatTime(curTime);
    const durFormatted = this.formatTime(dur);
    const pct = Math.min(100, Math.max(0, (curTime / Math.max(1, dur)) * 100));
    const maxStr = String(Math.max(1, Math.ceil(dur)));
    const valStr = String(Math.min(dur, Math.max(0, curTime)));
    const isShuffled = !!(am ? am.isShuffled : false);
    const rMode = am ? am.repeatMode : 0;
    const repActive = rMode === "one" || rMode === "all" || rMode === 1 || rMode === 2;
    const repOne = rMode === "one" || rMode === 1;

    const sc = this._showcaseRefs;
    if (sc && (showcaseVisible || metaChanged)) {
      if (sc.title && sc.title.textContent !== title) sc.title.textContent = title;
      if (sc.artist && sc.artist.textContent !== artist) sc.artist.textContent = artist;
      if (sc.album && sc.album.textContent !== album) sc.album.textContent = album;
      const overlayTxt = isPlaying ? "Pause Track" : "Play Track";
      if (sc.overlay && sc.overlay.textContent !== overlayTxt) sc.overlay.textContent = overlayTxt;
      if (sc.art && hiResArtUrl && sc.art.dataset.src !== hiResArtUrl) {
        sc.art.dataset.src = hiResArtUrl;
        sc.art.src = hiResArtUrl;
      }
      if (sc.playIcon && sc.pauseIcon) {
        sc.playIcon.style.display = isPlaying ? "none" : "block";
        sc.pauseIcon.style.display = isPlaying ? "block" : "none";
      }
      if (showcaseVisible) {
        if (sc.cur && sc.cur.textContent !== curFormatted) sc.cur.textContent = curFormatted;
        const remFormatted = `-${this.formatTime(Math.max(0, dur - curTime))}`;
        if (sc.rem && sc.rem.textContent !== remFormatted) sc.rem.textContent = remFormatted;
        if (sc.scrubber && !this.isScrubbing) {
          if (sc.scrubber.max !== maxStr) sc.scrubber.max = maxStr;
          sc.scrubber.value = valStr;
          const scBg = `linear-gradient(90deg, ${this.palette.keyword} 0%, ${this.palette.method} ${pct.toFixed(1)}%, rgba(255,255,255,0.2) ${pct.toFixed(1)}%)`;
          if (this._lastScScrubBg !== scBg) {
            sc.scrubber.style.background = scBg;
            this._lastScScrubBg = scBg;
          }
        }
        sc.shuffle?.classList.toggle("is-active", isShuffled);
        sc.repeat?.classList.toggle("is-active", repActive);
        if (sc.repBadge) sc.repBadge.style.display = repOne ? "inline-block" : "none";
      }
    }

    const dk = this._dockRefs;
    if (dk && (dockVisible || metaChanged)) {
      if (dk.title && dk.title.textContent !== title) dk.title.textContent = title;
      if (dk.artist && dk.artist.textContent !== artist) dk.artist.textContent = artist;
      if (dk.art && artUrl && dk.art.dataset.src !== artUrl) {
        dk.art.dataset.src = artUrl;
        dk.art.src = artUrl;
      }
      if (dk.tot && dk.tot.textContent !== durFormatted) dk.tot.textContent = durFormatted;
      if (!this.isScrubbing) {
        if (dk.cur && dk.cur.textContent !== curFormatted) dk.cur.textContent = curFormatted;
        if (dk.scrubber) {
          if (dk.scrubber.max !== maxStr) dk.scrubber.max = maxStr;
          dk.scrubber.value = valStr;
          const dkBg = `linear-gradient(90deg, ${this.palette.keyword} 0%, ${this.palette.method} ${pct.toFixed(1)}%, rgba(255,255,255,0.16) ${pct.toFixed(1)}%)`;
          if (this._lastDkScrubBg !== dkBg) {
            dk.scrubber.style.background = dkBg;
            this._lastDkScrubBg = dkBg;
          }
        }
      }
      if (dk.playBtn) {
        const label = isPlaying ? "Pause" : "Play";
        if (dk.playBtn.textContent !== label) dk.playBtn.textContent = label;
      }
      if (dk.shufBtn) {
        dk.shufBtn.classList.toggle("is-active", isShuffled);
        dk.shufBtn.title = isShuffled ? "Shuffle: On" : "Toggle Shuffle";
      }
      if (dk.repBtn) {
        dk.repBtn.classList.toggle("is-active", repActive);
        if (dk.repBadge) dk.repBadge.style.display = repOne ? "inline-block" : "none";
        dk.repBtn.title = repOne ? "Repeat: One" : repActive ? "Repeat: All (Infinity)" : "Toggle Repeat (Infinity)";
      }
      if (dk.volEl && am && typeof am.volume === "number" && document.activeElement !== dk.volEl) {
        dk.volEl.value = String(am.volume);
      }
      if (dk.muteBtn && am && typeof am.volume === "number") {
        const isMuted = am.volume <= 0.01;
        if (this._lastMuteIconState !== isMuted) {
          this._lastMuteIconState = isMuted;
          dk.muteBtn.innerHTML = isMuted ? SVG_ICONS.muted : SVG_ICONS.volume;
          dk.muteBtn.classList.toggle("is-active", isMuted);
        }
      }
      dk.coverBtn?.classList.toggle("is-active", this.showCoverShowcase);
      dk.fsBtn?.classList.toggle("is-active", this.isFullscreen);
    }
  },

  mountFloatingControlPill() {
    if (this.pill) this.pill.remove();
    this.pill = document.createElement("div");
    this.pill.id = "cider-ide-floating-pill";
    const lockKey = isMacPlatform() ? "⌘⌥S" : "Ctrl+Alt+S";
    this.pill.innerHTML = `
      <span class="cider-pill-title" style="display:none !important;"></span>
      <button data-act="toggle-enable" class="${this.enabled ? "is-on" : ""}">${
        this.enabled
          ? "ON"
          : '<span class="pill-long-label">OFF</span><span class="pill-short-label">OFF</span>'
      }</button>
      <button data-act="toggle-theme" class="${this.settings.matchSongTheme ? "is-on" : ""}"><span class="pill-long-label">Song Theme</span><span class="pill-short-label">Theme</span></button>
      <button data-act="cycle-style"><span class="pill-long-label">Style: ${this.settings.syntaxStyle}</span><span class="pill-short-label">${this.settings.syntaxStyle}</span></button>
      <button data-act="toggle-settings" class="${this.settingsPanelOpen ? "is-on" : ""}" title="Visual Settings & Sliders"><span class="pill-long-label">Settings</span><span class="pill-short-label">Settings</span></button>
      <button data-act="toggle-focus" class="${this.settings.dynamicWordZoom ? "is-on" : ""}" title="Focus on active sung word"><span class="pill-long-label">Focus: ${this.settings.dynamicWordZoom ? "ON" : "OFF"}</span><span class="pill-short-label">Focus</span></button>
      <button data-act="toggle-lock" title="Lock Screen / Screensaver Preview (${lockKey})"><span class="pill-long-label">Lock</span><span class="pill-short-label">Lock</span></button>
      <button data-act="toggle-cover" class="${this.showCoverShowcase ? "is-on" : ""}">Cover</button>
      <button data-act="toggle-clean-feed" class="${this.settings.cleanFeed ? "is-on" : ""}" title="Clean Feed / Edit Recording Mode (E)"><span class="pill-long-label">Clean</span><span class="pill-short-label">Clean</span></button>
      <button data-act="toggle-fs"><span class="pill-long-label">Fullscreen</span><span class="pill-short-label">Full</span></button>
    `;
    this.pill.classList.toggle("is-disabled", !this.enabled);
    if (this._isCompact) this.pill.classList.add("is-compact");
    if (this.settings.cleanFeed) this.pill.classList.add("is-clean-feed");

    this._pillRefs = {
      enableBtn: this.pill.querySelector('button[data-act="toggle-enable"]'),
      themeBtn: this.pill.querySelector('button[data-act="toggle-theme"]'),
      styleBtn: this.pill.querySelector('button[data-act="cycle-style"]'),
      settingsBtn: this.pill.querySelector('button[data-act="toggle-settings"]'),
      focusBtn: this.pill.querySelector('button[data-act="toggle-focus"]'),
      coverBtn: this.pill.querySelector('button[data-act="toggle-cover"]'),
      cleanBtn: this.pill.querySelector('button[data-act="toggle-clean-feed"]'),
      fsBtn: this.pill.querySelector('button[data-act="toggle-fs"]')
    };

    this.pill.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === "toggle-enable") this.toggleVisualizerEnable();
      else if (act === "toggle-theme") this._toggleQuickSongTheme();
      else if (act === "cycle-style") this._cycleQuickSyntaxStyle();
      else if (act === "toggle-settings") this.toggleSettingsPanel();
      else if (act === "toggle-focus") this.toggleFocusMode();
      else if (act === "toggle-lock") {
        if (this.isLockActive) this.deactivateLockOrScreensaver();
        else this.activateLockOrScreensaver(true);
      } else if (act === "toggle-cover") this.toggleCoverShowcase();
      else if (act === "toggle-clean-feed") this.setCleanFeed(!this.settings.cleanFeed);
      else if (act === "toggle-fs") this.toggleFullscreenMode();
    });

    const targetHost = this.isFullscreen ? document.body : this.findLyricHost();
    if (targetHost) {
      if (this.pill.parentElement !== targetHost) targetHost.appendChild(this.pill);
      this.pill.classList.toggle("is-fullscreen", this.isFullscreen);
      this.pill.style.display = "flex";
    } else {
      this.pill.style.display = "none";
    }
  },

  mountSettingsPanel() {
    if (this.settingsBackdrop) this.settingsBackdrop.remove();
    if (this.settingsPanel) this.settingsPanel.remove();

    const backdrop = document.createElement("div");
    backdrop.id = "cider-ide-settings-backdrop";
    backdrop.style.display = "none";
    backdrop.addEventListener("click", () => this.closeSettingsPanel());

    const panel = document.createElement("div");
    panel.id = "cider-ide-settings-panel";
    panel.style.display = "none";

    const s = this.settings;
    const dimStyle = (active) => (active ? "" : "opacity:0.4; pointer-events:none;");
    const customUrlSafe = (s.customBgUrl && !String(s.customBgUrl).startsWith("data:") && !String(s.customBgUrl).startsWith("blob:"))
      ? String(s.customBgUrl).replace(/"/g, "&quot;")
      : "";
    const lockHintKey = isMacPlatform() ? "⌘⌥S / Ctrl+Alt+S" : "Ctrl+Alt+S";

    const vibeCardsHtml = Object.entries(VIBE_PRESETS).map(([id, p]) => `
      <button type="button" class="cider-vibe-btn" data-act="apply-vibe-preset" data-vibe="${id}">
        <span class="cider-vibe-btn-left">
          <span class="cider-vibe-dot" style="background:${p.swatch}"></span>
          <span>${p.label}</span>
        </span>
        <span class="cider-vibe-meta">${p.meta}</span>
      </button>`).join("");

    const glowStyleOptions = [
      ["steady", "Static"],
      ["breathe", "Breathing"],
      ["orbit", "Orbit"],
      ["dual-orbit", "Twin Orbit"],
      ["pulse", "Beat Pulse"],
      ["sweep", "Wave Sweep"],
      ["corners", "Corners"],
      ["prism", "Prism"]
    ].map(([val, lbl]) => [val, `<span class="cider-neon-style-glyph" data-glyph="${val}"></span>${lbl}`]);

    const themeOptions = ["song", ...Object.keys(CURATED_THEMES)].map((k) => [k, THEME_LABELS[k] || k]);
    const syntaxOptions = VALID_SYNTAX_STYLES.map((k) => [
      k,
      k === "oop" ? "OOP" : k === "javascript" ? "JavaScript" : k.charAt(0).toUpperCase() + k.slice(1)
    ]);

    const sectionsHtml = [
      renderSection("perspective", "motion", "Perspective Angles", `${Math.round(s.rotX)}° / ${Math.round(s.rotY)}°`, [
        renderSlider("rotX", "Tilt X (Pitch)", { min: -30, max: 45, step: 1, val: s.rotX }),
        renderSlider("rotY", "Tilt Y (Yaw)", { min: -45, max: 45, step: 1, val: s.rotY }),
        renderSlider("rotZ", "Tilt Z (Roll)", { min: -20, max: 20, step: 1, val: s.rotZ })
      ].join("")),

      renderSection("typography", "motion", "Typography & Spacing", `${Math.round(s.fontSize)}px`, [
        renderSlider("fontSize", "Font Size", { min: 14, max: 64, step: 1, val: s.fontSize }),
        renderSlider("lineSpacing", "Line Spacing", { min: 0.8, max: 2.5, step: 0.05, val: s.lineSpacing }),
        renderSlider("tokenPadding", "Token Padding", { min: 0, max: 16, step: 1, val: s.tokenPadding }),
        renderSlider("lineGutter", "Line Gutter / Indent", { min: 0, max: 25, step: 1, val: s.lineGutter })
      ].join("")),

      renderSection("effects", "motion", "Visual Effects", `Glow ${Number(s.glowIntensity).toFixed(1)}x`, [
        renderSlider("waveAmplitude", "Wave Motion", { min: "0.0", max: "3.0", step: 0.05, val: s.waveAmplitude }),
        renderSlider("dofStrength", "Depth of Field (Blur)", { min: "0.0", max: "8.0", step: 0.1, val: s.dofStrength }),
        renderSlider("glowIntensity", "Glow Intensity", { min: 0.2, max: 2.5, step: 0.05, val: s.glowIntensity })
      ].join("")),

      renderSection("wordzoom", "motion", "Word Zoom &amp; Beat Motion", s.lyricRevealMode === "typewriter" ? "Typewriter" : "Highlight", [
        renderBtnGroup("lyricRevealMode", "Lyric Reveal Mode", [["highlight", "Highlight"], ["typewriter", "Typewriter"]], s.lyricRevealMode || "highlight"),
        renderToggle("activeLineOnly", "Active Line Only (Hide past &amp; future lines)", !!s.activeLineOnly),
        renderToggle("dynamicWordZoom", "Word Zoom (Focus active lyric phrase)", !!s.dynamicWordZoom),
        renderSlider("wordZoomScale", "Word Zoom Intensity", { min: 1.05, max: "1.60", step: 0.05, val: s.wordZoomScale ?? 1.25, rowSetting: "wordZoomScale", rowStyle: dimStyle(s.dynamicWordZoom) }),
        renderToggle("wordTracking", "Word-Tracking Camera (Glide with voice)", s.wordTracking !== false, { rowSetting: "wordTracking", rowStyle: dimStyle(s.dynamicWordZoom) }),
        renderBtnGroup("wordTrackingMode", "Word Tracking Style", [
          ["stable", "Stable (Zero Bounce)"],
          ["live", "Real-Time (As Sung)"],
          ["anticipate", "Anticipate (Glides Ahead)"]
        ], s.wordTrackingMode || "stable", { rowSetting: "wordTrackingMode", rowStyle: dimStyle(s.dynamicWordZoom && s.wordTracking !== false) }),
        renderToggle("beatBounce", "Beat Bounce (Pulse on vocal onsets)", !!s.beatBounce),
        renderSlider("bounceIntensity", "Bounce Punch", { min: 0.2, max: 2.5, step: 0.05, val: s.bounceIntensity ?? 1.2, rowSetting: "bounceIntensity", rowStyle: dimStyle(s.beatBounce) })
      ].join("")),

      renderSection("stage", "stage", "Stage Layout, Theme &amp; Vibe", s.stageLayout || "classic", [
        renderBtnGroup("stageLayout", "Stage Layout (I / G / Shift+G)", [
          ["classic", "Classic Stage"], ["immersive", "Immersive Album"], ["kinetic", "Kinetic 3D"]
        ], s.stageLayout || "classic"),
        renderBtnGroup("kineticMode", "Kinetic Pacing", [["phrase", "Phrase"], ["line", "Line"]], s.kineticMode || "phrase", {
          rowSetting: "kineticMode", rowStyle: s.stageLayout === "kinetic" ? "" : "opacity:0.52;"
        }),
        renderBtnGroup("kineticSpeed", "Kinetic Speed", [["chill", "Chill"], ["normal", "Normal"], ["snappy", "Snappy"]], s.kineticSpeed || "normal", {
          rowSetting: "kineticSpeed", rowStyle: s.stageLayout === "kinetic" ? "" : "opacity:0.52;"
        }),
        renderBtnGroup("neonBorder", "Neon Screen Edge Glow", [["off", "Off"], ["subtle", "Subtle"], ["vibrant", "Vibrant"]], s.neonBorder || "off"),
        renderBtnGroup("neonBorderStyle", "Glow Style", glowStyleOptions, s.neonBorderStyle || "breathe", {
          wrap: true, gap: "4px", rowSetting: "neonBorderStyle", collapsed: (s.neonBorder || "off") === "off"
        }),
        renderBtnGroup("neonColorMode", "Glow Color", [
          ["contrast", '<span class="cider-neon-color-swatch" data-swatch="contrast"></span>Contrast'],
          ["theme", '<span class="cider-neon-color-swatch" data-swatch="theme"></span>Theme']
        ], s.neonColorMode || "contrast", {
          rowSetting: "neonColorMode", collapsed: (s.neonBorder || "off") === "off"
        }),
        renderBtnGroup("curatedTheme", "Curated Theme (T)", themeOptions, s.curatedTheme || "song", { wrap: true }),
        renderBtnGroup("ideMode", "Display Mode", [["true", "IDE Code"], ["false", "Clean Lyrics"]], String(s.ideMode !== false)),
        renderBtnGroup("syntaxStyle", "Code Syntax Style", syntaxOptions, s.syntaxStyle || "mixed", { wrap: true }),
        renderBtnGroup("fontFamily", "Font Family", [["mono", "Mono"], ["sans", "Sans"], ["serif", "Serif"], ["rounded", "Rounded"]], s.fontFamily || "mono"),
        renderBtnGroup("lyricContrast", "Lyric Contrast", [["standard", "Standard"], ["crisp", "Crisp"], ["high", "High"], ["pill", "Pill"]], s.lyricContrast || "standard"),
        `<div class="cider-settings-row">
          <div class="cider-settings-label-row" style="margin-bottom:4px;"><label>1-Click Vibe Presets (V)</label></div>
          <div class="cider-vibe-preset-grid" data-vibe-grid>${vibeCardsHtml}</div>
        </div>`
      ].join("")),

      renderSection("backdrop", "backdrop", "Edit Studio &amp; Immersion", s.backdropMode || "ambient", [
        renderToggle("cleanFeed", "Clean Feed (Hide UI Chrome — Hotkey E)", !!s.cleanFeed),
        renderBtnGroup("waveStyle", "Visualizer Style", [["waves", "Waves"], ["bars", "Spectrum"], ["halo", "Halo"]], s.waveStyle || "waves"),
        renderBtnGroup("backdropMode", "Background Style", [
          ["ambient", "Waves"], ["simple", "Simple"], ["artwork", "Album"], ["custom", "Custom"],
          ["vignette", "Vignette"], ["black", "Black"], ["green", "Green"], ["blue", "Blue"]
        ], s.backdropMode || "ambient", { wrap: true }),
        `<div class="cider-settings-row" data-row-setting="artworkBgControls" style="${s.backdropMode === "artwork" ? "" : "display:none;"}">
          <div class="cider-custom-bg-controls">
            <div class="cider-settings-label-row">
              <label for="cider-slider-artworkBgOpacity">Album Hero Brightness</label>
              <span class="cider-settings-badge" data-badge="artworkBgOpacity">${formatSettingBadge("artworkBgOpacity", s.artworkBgOpacity ?? 0.82)}</span>
            </div>
            <input type="range" class="cider-settings-slider" id="cider-slider-artworkBgOpacity" data-setting="artworkBgOpacity" min="0.20" max="1" step="0.05" value="${s.artworkBgOpacity ?? 0.82}" />
            <div class="cider-settings-label-row">
              <label for="cider-slider-artworkBgBlur">Album Hero Blur</label>
              <span class="cider-settings-badge" data-badge="artworkBgBlur">${formatSettingBadge("artworkBgBlur", s.artworkBgBlur ?? 0)}</span>
            </div>
            <input type="range" class="cider-settings-slider" id="cider-slider-artworkBgBlur" data-setting="artworkBgBlur" min="0" max="48" step="2" value="${s.artworkBgBlur ?? 0}" />
          </div>
        </div>`,
        `<div class="cider-settings-row" data-row-setting="customBgControls" style="${s.backdropMode === "custom" ? "" : "display:none;"}">
          <div class="cider-custom-bg-controls">
            <div class="cider-custom-bg-actions">
              <button type="button" class="cider-custom-bg-btn" data-act="upload-custom-bg">Upload Image / Video</button>
              <button type="button" class="cider-custom-bg-btn" data-act="clear-custom-bg">Clear</button>
              <input type="file" accept="image/*,video/*" data-custom-bg-file style="display:none;" />
            </div>
            <div class="cider-custom-bg-url-row">
              <input type="text" class="cider-custom-bg-url-input" data-custom-bg-url placeholder="Or paste image / video URL (https://...)" value="${customUrlSafe}" />
              <button type="button" class="cider-custom-bg-btn" data-act="apply-custom-bg-url">Set</button>
            </div>
            <div class="cider-settings-label-row">
              <label for="cider-slider-customBgOpacity">Background Brightness</label>
              <span class="cider-settings-badge" data-badge="customBgOpacity">${formatSettingBadge("customBgOpacity", s.customBgOpacity ?? 0.6)}</span>
            </div>
            <input type="range" class="cider-settings-slider" id="cider-slider-customBgOpacity" data-setting="customBgOpacity" min="0.15" max="1" step="0.05" value="${s.customBgOpacity ?? 0.6}" />
            <div class="cider-settings-label-row">
              <label for="cider-slider-customBgBlur">Background Blur</label>
              <span class="cider-settings-badge" data-badge="customBgBlur">${formatSettingBadge("customBgBlur", s.customBgBlur ?? 0)}</span>
            </div>
            <input type="range" class="cider-settings-slider" id="cider-slider-customBgBlur" data-setting="customBgBlur" min="0" max="16" step="1" value="${s.customBgBlur ?? 0}" />
          </div>
        </div>`,
        renderToggle("kenBurnsMotion", "Ambient Artwork Ken Burns Motion", s.kenBurnsMotion !== false),
        renderBtnGroup("frameRatio", "Edit Framing Ratio", [["off", "Off"], ["9:16", "9:16"], ["16:9", "16:9"], ["1:1", "1:1"]], s.frameRatio || "off"),
        renderToggle("showFrameGuide", "Show Safe Frame Guide Lines", s.showFrameGuide !== false, { rowSetting: "showFrameGuide", rowStyle: dimStyle((s.frameRatio || "off") !== "off") }),
        renderToggle("cinematicFx", "Cinematic Polish (Motes &amp; Bloom)", s.cinematicFx !== false, { rowSetting: "cinematicFx", rowStyle: dimStyle(!isSolidBackdrop(s.backdropMode)) })
      ].join("")),

      renderSection("language", "lang", "Language &amp; Script Direction", formatSettingBadge("syncOffsetMs", s.syncOffsetMs || 0), [
        renderBtnGroup("textDirection", "Text Flow Direction", [["auto", "Auto"], ["ltr", "LTR"], ["rtl", "RTL (Persian/Arabic)"]], s.textDirection || "auto"),
        renderBtnGroup("annotationMode", "Inline Code Comments (Roman / Trans)", [["off", "Off"], ["roman", "Roman"], ["trans", "Trans"], ["both", "Both"]], s.annotationMode || "both"),
        renderBtnGroup("adlibMode", "Adlibs (Parenthesized &amp; BG)", [["separate", "Separate"], ["hide", "Hide"], ["inline", "Inline"]], s.adlibMode || "separate"),
        renderToggle("showBackgroundVocals", "Background Vocals (/* bg: ... */)", s.showBackgroundVocals !== false),
        renderSlider("syncOffsetMs", "Lyric Sync Offset", { min: -1000, max: 1000, step: 25, val: s.syncOffsetMs ?? 0 }),
        renderSlider("interludeThresholdSec", "Interlude Threshold", { min: "1.0", max: "15.0", step: 0.5, val: s.interludeThresholdSec ?? 3.5 })
      ].join("")),

      renderSection("screensaver", "keys", "Screensaver &amp; Lock Screen", `${s.idleMode || "lock"} · ${Number(s.idleTimeout) || 0}s`, [
        renderBtnGroup("idleMode", "Screensaver / Lock Mode", [["off", "Off"], ["screensaver", "Screensaver"], ["lock", "Lock Screen"]], s.idleMode || "lock"),
        renderBtnGroup("idleTimeout", "Auto-Idle Timeout (while song plays)", [["0", "Off"], ["30", "30s"], ["60", "1m"], ["120", "2m"], ["300", "5m"]], Number(s.idleTimeout) || 0),
        `<div class="cider-settings-row" style="margin-top:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;width:100%;flex-wrap:wrap;gap:8px;">
            <span style="font-size:11px;color:rgba(255,255,255,0.65);">Quick Trigger: <kbd style="background:rgba(255,255,255,0.12);padding:2px 6px;border-radius:4px;font-family:monospace;">${lockHintKey}</kbd> or Pill Lock button</span>
            <button type="button" class="cider-settings-btn cider-settings-reset-btn" data-act="preview-lock" style="padding:4px 12px;font-size:11px;">Preview Now</button>
          </div>
        </div>`
      ].join("")),

      renderSection("keybinds", "keys", "Keyboard Shortcuts", `${Object.keys(this.keybinds || DEFAULT_KEYBINDS).length} keys`, `
        <div class="cider-keybinds-list" id="cider-keybinds-list"></div>
        <div class="cider-settings-row" style="margin-top:6px;">
          <button type="button" class="cider-settings-btn cider-settings-reset-btn" data-act="reset-keybinds" style="width:100%;text-align:center;">Reset Keybinds to Defaults</button>
        </div>`)
    ].join("");

    panel.innerHTML = `
      <div class="cider-settings-header">
        <div class="cider-settings-title-group"><h3 class="cider-settings-title">Visual Settings</h3></div>
        <button class="cider-settings-close-btn" data-act="close-settings" title="Close Settings (Esc)">✕</button>
      </div>
      <div class="cider-settings-toolbar">
        <div class="cider-settings-search-wrap">
          <input type="text" class="cider-settings-search-input" data-settings-search placeholder="Filter settings..." aria-label="Filter settings" />
          <button type="button" class="cider-settings-search-clear" data-act="clear-settings-search" title="Clear search">✕</button>
        </div>
        <div class="cider-settings-cat-pills" data-settings-cats>
          <button type="button" class="cider-settings-cat-pill is-active" data-settings-cat="all">All</button>
          <button type="button" class="cider-settings-cat-pill" data-settings-cat="stage">Stage &amp; Vibe</button>
          <button type="button" class="cider-settings-cat-pill" data-settings-cat="motion">Motion</button>
          <button type="button" class="cider-settings-cat-pill" data-settings-cat="backdrop">Backdrop</button>
          <button type="button" class="cider-settings-cat-pill" data-settings-cat="lang">Sync &amp; Lang</button>
          <button type="button" class="cider-settings-cat-pill" data-settings-cat="keys">Keys</button>
        </div>
      </div>
      <div class="cider-settings-body">
        <div class="cider-settings-empty-msg" data-settings-empty>No matching settings</div>
        ${sectionsHtml}
      </div>
      <div class="cider-preset-import-box" data-preset-import-box style="display:none;">
        <textarea class="cider-preset-textarea" data-preset-input rows="3" placeholder="Paste settings preset JSON here..."></textarea>
        <div class="cider-preset-import-actions">
          <button type="button" class="cider-settings-btn cider-settings-reset-btn" data-act="cancel-import-preset">Cancel</button>
          <button type="button" class="cider-settings-btn cider-settings-done-btn" data-act="apply-import-preset">Apply Preset</button>
        </div>
      </div>
      <div class="cider-settings-toast" data-settings-toast role="status" aria-live="polite"></div>
      <div class="cider-settings-footer">
        <div class="cider-settings-footer-actions">
          <button type="button" class="cider-settings-btn cider-settings-preset-btn" data-act="copy-preset" title="Copy visual/layout/theme settings JSON to clipboard">Copy Preset</button>
          <button type="button" class="cider-settings-btn cider-settings-preset-btn" data-act="toggle-import-preset" title="Paste and import a settings preset JSON">Import Preset</button>
          <button type="button" class="cider-settings-btn cider-settings-reset-btn" data-act="reset-defaults">Reset to Defaults</button>
        </div>
        <button type="button" class="cider-settings-btn cider-settings-done-btn" data-act="close-settings">Done</button>
      </div>
    `;

    const searchInput = panel.querySelector("[data-settings-search]");
    const clearSearchBtn = panel.querySelector('[data-act="clear-settings-search"]');
    searchInput?.addEventListener("input", () => {
      this._settingsSearchQuery = searchInput.value || "";
      clearSearchBtn?.classList.toggle("is-visible", Boolean(this._settingsSearchQuery.trim()));
      this.filterSettingsPanel(panel);
    });

    const handleSliderInput = (e) => {
      const input = e.target.closest("input[data-setting]");
      if (!input) return;
      const key = input.dataset.setting;
      const val = parseFloat(input.value);
      this.settings[key] = val;
      const badge = panel.querySelector(`[data-badge="${key}"]`);
      if (badge) badge.textContent = formatSettingBadge(key, val);
      this.updateSettingsSectionSummaries(panel);
      this.applyVisualSettings();
      if (key === "syncOffsetMs" && this.compiledLines?.length) {
        this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
      }
      this.saveVisualSettings();
    };

    panel.addEventListener("input", handleSliderInput);
    panel.addEventListener("change", handleSliderInput);

    panel.addEventListener("click", (e) => {
      const catPill = e.target.closest("button[data-settings-cat]");
      if (catPill) {
        this._settingsCategory = catPill.dataset.settingsCat || "all";
        panel.querySelectorAll("button[data-settings-cat]").forEach((b) => b.classList.toggle("is-active", b === catPill));
        this.filterSettingsPanel(panel);
        return;
      }

      const secToggle = e.target.closest("[data-section-toggle]");
      if (secToggle) {
        const secId = secToggle.dataset.sectionToggle;
        const secEl = secToggle.closest(".cider-settings-section");
        if (secEl && secId) {
          const nextCollapsed = !secEl.classList.contains("is-collapsed");
          secEl.classList.toggle("is-collapsed", nextCollapsed);
          if (nextCollapsed) this._collapsedSections.add(secId);
          else this._collapsedSections.delete(secId);
        }
        return;
      }

      const groupBtn = e.target.closest(".cider-group-btn");
      if (groupBtn) {
        const group = groupBtn.closest("[data-group]");
        if (group) {
          const key = group.dataset.group;
          const normalizer = GROUP_NORMALIZERS[key];
          const val = normalizer ? normalizer(groupBtn.dataset.val) : groupBtn.dataset.val;
          this.settings[key] = val;
          group.querySelectorAll(".cider-group-btn").forEach((b) => b.classList.remove("is-active"));
          groupBtn.classList.add("is-active");

          if (key === "stageLayout") {
            this.setStageLayout(val);
          } else if (key === "kineticMode" || key === "kineticSpeed") {
            this._resetKineticState();
            this.applyVisualSettings();
            if (normalizeStageLayout(this.settings.stageLayout) === "kinetic") {
              this.updateKineticWordStage(null, this.activeLineIndex, this.activeWordIndex, true);
            }
          } else if (key === "curatedTheme") {
            this.applyCuratedOrSongTheme(val);
          } else if (key === "syntaxStyle") {
            const src = this._lastRawLyrics?.length ? this._lastRawLyrics : this.compiledLines;
            if (src?.length) {
              this.compiledLines = this.compileLyricsArray(src);
              this.buildCodeDOM();
            }
            this.syncPlayerAndPillStyleLabels();
            this.applyVisualSettings();
          } else if (["neonBorder", "neonBorderStyle", "neonColorMode", "waveStyle", "lyricContrast", "ideMode", "fontFamily"].includes(key)) {
            if (key === "neonColorMode") this.syncActiveNeonGlowVars();
            if (key === "neonBorder") this.syncEditStudioDependentRows(panel);
            this.applyVisualSettings();
            this.syncVibePresetUI(panel);
          } else if (key === "lyricRevealMode") {
            this._lastTypingSig = "";
            this.applyVisualSettings();
            if (this.compiledLines?.length) {
              this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
            }
          } else if (key === "textDirection") {
            this.updateTextDirection(true);
            this.applyVisualSettings();
          } else if (key === "annotationMode") {
            this.buildCodeDOM();
            if (this.compiledLines?.length) {
              this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
            }
          } else if (key === "adlibMode") {
            if (this._lastRawLyrics?.length) this.compiledLines = this.compileLyricsArray(this._lastRawLyrics);
            this.buildCodeDOM();
            if (this.compiledLines?.length) {
              this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
            }
          } else if (key === "backdropMode" || key === "frameRatio") {
            this.syncEditStudioDependentRows(panel);
            this.applyVisualSettings();
          }
          this.updateSettingsSectionSummaries(panel);
          this.saveVisualSettings(key === "lyricRevealMode");
          return;
        }
      }

      const toggleSettingBtn = e.target.closest("button[data-toggle-setting]");
      if (toggleSettingBtn) {
        const settingKey = toggleSettingBtn.dataset.toggleSetting;
        if (settingKey === "cleanFeed") {
          this.setCleanFeed(!this.settings.cleanFeed);
          return;
        }
        const isDefaultTrue = DEFAULT_TRUE_TOGGLE_KEYS.has(settingKey);
        this.settings[settingKey] = isDefaultTrue ? (this.settings[settingKey] === false) : !this.settings[settingKey];
        const isSettingOn = isDefaultTrue ? this.settings[settingKey] !== false : !!this.settings[settingKey];
        toggleSettingBtn.classList.toggle("is-on", isSettingOn);
        toggleSettingBtn.textContent = isSettingOn ? "ON" : "OFF";

        if (settingKey === "showBackgroundVocals") {
          this.buildCodeDOM();
          if (this.compiledLines?.length) {
            this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
          }
        } else if (settingKey === "dynamicWordZoom" || settingKey === "wordTracking") {
          this.syncFocusDependentRows(panel);
          if (settingKey === "dynamicWordZoom") this.updatePillFocusState();
        } else if (settingKey === "beatBounce") {
          const row = panel.querySelector('[data-row-setting="bounceIntensity"]');
          if (row) {
            row.style.opacity = this.settings.beatBounce ? "1" : "0.4";
            row.style.pointerEvents = this.settings.beatBounce ? "auto" : "none";
          }
        } else if (settingKey === "adaptiveScrim") {
          this.applyAdaptiveScrimVars(this._lastAvgLuminance);
        }
        this.updateSettingsSectionSummaries(panel);
        this.saveVisualSettings();
        this.applyVisualSettings();
        return;
      }

      const btn = e.target.closest("button[data-act]");
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === "clear-settings-search") {
        this._settingsSearchQuery = "";
        if (searchInput) searchInput.value = "";
        clearSearchBtn?.classList.remove("is-visible");
        this.filterSettingsPanel(panel);
      } else if (act === "close-settings") {
        this.closeSettingsPanel();
      } else if (act === "apply-vibe-preset" && btn.dataset.vibe) {
        this.applyVibePreset(btn.dataset.vibe);
      } else if (act === "preview-lock") {
        this.closeSettingsPanel();
        this.activateLockOrScreensaver(true);
      } else if (act === "reset-defaults") {
        this.resetVisualSettings();
      } else if (act === "copy-preset") {
        this.copySettingsPreset();
      } else if (act === "toggle-import-preset") {
        const box = panel.querySelector("[data-preset-import-box]");
        const input = panel.querySelector("[data-preset-input]");
        if (box) {
          const isOpen = box.style.display !== "none";
          box.style.display = isOpen ? "none" : "flex";
          if (!isOpen && input) {
            input.value = "";
            input.focus();
          }
        }
      } else if (act === "cancel-import-preset") {
        const box = panel.querySelector("[data-preset-import-box]");
        if (box) box.style.display = "none";
      } else if (act === "apply-import-preset") {
        const input = panel.querySelector("[data-preset-input]");
        const box = panel.querySelector("[data-preset-import-box]");
        if (this.importSettingsPreset(input?.value || "").ok && box) {
          box.style.display = "none";
          if (input) input.value = "";
        }
      } else if (act === "upload-custom-bg") {
        panel.querySelector("input[data-custom-bg-file]")?.click();
      } else if (act === "apply-custom-bg-url") {
        const url = (panel.querySelector("input[data-custom-bg-url]")?.value || "").trim();
        if (url) this.setCustomBackground(url, /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url) ? "video" : "image");
      } else if (act === "clear-custom-bg") {
        this.clearCustomBackground();
        const urlInput = panel.querySelector("input[data-custom-bg-url]");
        if (urlInput) urlInput.value = "";
      } else if (act === "reset-keybinds") {
        this.keybinds = { ...DEFAULT_KEYBINDS };
        try { localStorage.removeItem(STORAGE_KEYS.keybinds); } catch {}
        this.recordingKeybindAction = null;
        this.renderKeybindsList();
      }
    });

    panel.querySelector("input[data-custom-bg-file]")?.addEventListener("change", (ev) => {
      const file = ev.target?.files?.[0];
      if (file) this.handleCustomBgFile(file);
      ev.target.value = "";
    });

    this.settingsBackdrop = backdrop;
    this.settingsPanel = panel;
    if (this.root) this.root.append(backdrop, panel);
  },

  _resetKineticState() {
    this._kineticWordHistory = [];
    this._kineticWordSeq = 0;
    this._lastKineticSignature = "";
    this._lastKineticChunkSig = "";
    this._activeKineticChunkEl = null;
    this._activeKineticTokEls = [];
    this._lastKineticLineIdx = -1;
    if (this.kineticWordsEl) this.kineticWordsEl.innerHTML = "";
  },

  openSettingsPanel() {
    if (!this.settingsPanel || !this.settingsBackdrop) this.mountSettingsPanel();
    if (this.root && this.settingsPanel.parentElement !== this.root) {
      this.root.append(this.settingsBackdrop, this.settingsPanel);
    }
    this.syncSettingsPanelInputs();
    this.renderKeybindsList();
    this.settingsBackdrop.style.display = "block";
    this.settingsPanel.style.display = "flex";
    this.settingsPanelOpen = true;
    this._pillRefs?.settingsBtn?.classList.add("is-on");
    this._dockRefs?.settingsBtn?.classList.add("is-active");
    this.clearCursorIdleState();
  },

  closeSettingsPanel() {
    if (this.settingsPanel) {
      this.settingsPanel.style.display = "none";
      const importBox = this.settingsPanel.querySelector("[data-preset-import-box]");
      if (importBox) importBox.style.display = "none";
    }
    if (this.settingsBackdrop) this.settingsBackdrop.style.display = "none";
    this.settingsPanelOpen = false;
    this.recordingKeybindAction = null;
    this._pillRefs?.settingsBtn?.classList.remove("is-on");
    this._dockRefs?.settingsBtn?.classList.remove("is-active");
    this.resetCursorIdleTimer();
  },

  toggleSettingsPanel() {
    if (this.settingsPanelOpen) this.closeSettingsPanel();
    else this.openSettingsPanel();
  },

  toggleFocusMode(forceState) {
    this.settings.dynamicWordZoom = typeof forceState === "boolean" ? forceState : !this.settings.dynamicWordZoom;
    this.saveVisualSettings();
    this.updatePillFocusState();
    this.syncSettingsPanelInputs();
    this.syncActiveNeonGlowVars();
    this.applyVisualSettings();
  },

  syncFocusDependentRows(panel = this.settingsPanel) {
    if (!panel) return;
    const focusOn = !!this.settings.dynamicWordZoom;
    const trackingOn = focusOn && this.settings.wordTracking !== false;
    const setRow = (name, enabled) => {
      const r = panel.querySelector(`[data-row-setting="${name}"]`);
      if (r) {
        r.style.opacity = enabled ? "1" : "0.4";
        r.style.pointerEvents = enabled ? "auto" : "none";
      }
    };
    setRow("wordZoomScale", focusOn);
    setRow("wordTracking", focusOn);
    setRow("wordTrackingMode", trackingOn);
  },

  updatePillFocusState() {
    const isOn = !!this.settings.dynamicWordZoom;
    const focusBtn = this._pillRefs?.focusBtn || this.pill?.querySelector('button[data-act="toggle-focus"]');
    if (focusBtn) {
      focusBtn.classList.toggle("is-on", isOn);
      focusBtn.setAttribute("aria-pressed", isOn ? "true" : "false");
      const lSpan = focusBtn.querySelector(".pill-long-label");
      if (lSpan) lSpan.textContent = `Focus: ${isOn ? "ON" : "OFF"}`;
    }
    const dockFocusBtn = this.playerDock?.querySelector('button[data-act="toggle-focus"]');
    if (dockFocusBtn) {
      dockFocusBtn.classList.toggle("is-active", isOn);
      dockFocusBtn.setAttribute("aria-pressed", isOn ? "true" : "false");
    }
  },

  matchesKeybind(e, kb) {
    if (!kb) return false;
    const keyLower = (e.key || "").toLowerCase();
    const codeMatch = kb.code && e.code === kb.code;
    const keyMatch = kb.key && keyLower === kb.key.toLowerCase();
    if (!codeMatch && !keyMatch) return false;
    if ((e.ctrlKey || e.metaKey) !== !!(kb.ctrl || kb.meta)) return false;
    if (!!e.altKey !== !!kb.alt) return false;
    if (!!e.shiftKey !== !!kb.shift) return false;
    return true;
  },

  formatKeyDisplay(e) {
    const mac = isMacPlatform();
    const parts = [];
    if (e.ctrlKey) parts.push(mac ? "⌃" : "Ctrl");
    if (e.altKey) parts.push(mac ? "⌥" : "Alt");
    if (e.shiftKey) parts.push(mac ? "⇧" : "Shift");
    if (e.metaKey) parts.push(mac ? "⌘" : "Cmd");

    let keyName = e.key;
    if (e.code === "Space" || keyName === " ") keyName = "Space";
    else if (e.code === "ArrowRight") keyName = "→";
    else if (e.code === "ArrowLeft") keyName = "←";
    else if (e.code === "ArrowUp") keyName = "↑";
    else if (e.code === "ArrowDown") keyName = "↓";
    else if (keyName.length === 1) keyName = keyName.toUpperCase();

    parts.push(keyName);
    return mac ? parts.join("") : parts.join(" + ");
  },

  renderKeybindsList() {
    if (!this.settingsPanel) return;
    const list = this.settingsPanel.querySelector("#cider-keybinds-list");
    if (!list) return;
    list.innerHTML = "";
    const frag = document.createDocumentFragment();

    for (const actKey of Object.keys(this.keybinds)) {
      const item = this.keybinds[actKey];
      const row = document.createElement("div");
      row.className = "cider-keybind-row";

      const action = document.createElement("span");
      action.className = "cider-keybind-action";
      action.textContent = item.name || actKey;

      const badge = document.createElement("button");
      badge.type = "button";
      badge.className = `cider-keybind-badge${this.recordingKeybindAction === actKey ? " is-recording" : ""}`;
      badge.textContent = this.recordingKeybindAction === actKey ? "Press key..." : item.label;
      badge.dataset.actKey = actKey;
      badge.addEventListener("click", (e) => {
        e.stopPropagation();
        this.recordingKeybindAction = this.recordingKeybindAction === actKey ? null : actKey;
        this.renderKeybindsList();
      });

      row.append(action, badge);
      frag.appendChild(row);
    }
    list.appendChild(frag);
  },

  syncSettingsPanelInputs() {
    if (!this.settingsPanel) return;
    const s = this.settings;

    this.settingsPanel.querySelectorAll("input[data-setting]").forEach((input) => {
      const key = input.dataset.setting;
      if (typeof s[key] === "number") {
        input.value = s[key];
        const badge = this.settingsPanel.querySelector(`[data-badge="${key}"]`);
        if (badge) badge.textContent = formatSettingBadge(key, s[key]);
      }
    });

    this.settingsPanel.querySelectorAll("button[data-toggle-setting]").forEach((tBtn) => {
      const key = tBtn.dataset.toggleSetting;
      const isOn = DEFAULT_TRUE_TOGGLE_KEYS.has(key) ? s[key] !== false : !!s[key];
      tBtn.classList.toggle("is-on", isOn);
      tBtn.textContent = isOn ? "ON" : "OFF";
      if (key === "beatBounce") {
        const row = this.settingsPanel.querySelector('[data-row-setting="bounceIntensity"]');
        if (row) {
          row.style.opacity = isOn ? "1" : "0.4";
          row.style.pointerEvents = isOn ? "auto" : "none";
        }
      }
    });

    this.syncFocusDependentRows(this.settingsPanel);
    this.syncEditStudioDependentRows(this.settingsPanel);

    this.settingsPanel.querySelectorAll("[data-group]").forEach((group) => {
      const curVal = String(s[group.dataset.group]);
      group.querySelectorAll(".cider-group-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.val === curVal);
      });
    });

    this.syncVibePresetUI(this.settingsPanel);
    this.updateSettingsSectionSummaries(this.settingsPanel);
    this.renderKeybindsList();
  },

  updateSettingsSectionSummaries(panel = this.settingsPanel) {
    if (!panel) return;
    const s = this.settings;
    const setSum = (id, txt) => {
      const el = panel.querySelector(`[data-section-summary="${id}"]`);
      if (el && el.textContent !== txt) el.textContent = txt;
    };
    setSum("perspective", `${Math.round(s.rotX ?? 14)}° / ${Math.round(s.rotY ?? -12)}°`);
    setSum("typography", `${Math.round(s.fontSize ?? 40)}px`);
    setSum("effects", `Glow ${Number(s.glowIntensity ?? 1).toFixed(1)}x`);
    setSum("wordzoom", normalizeRevealMode(s.lyricRevealMode) === "typewriter" ? "Typewriter" : "Highlight");
    setSum("stage", `${normalizeStageLayout(s.stageLayout)} · ${normalizeCuratedTheme(s.curatedTheme)}`);
    setSum("backdrop", normalizeBackdropMode(s.backdropMode));
    const offset = Math.round(s.syncOffsetMs || 0);
    setSum("language", `${offset >= 0 ? "+" : ""}${offset}ms`);
    setSum("screensaver", `${s.idleMode || "lock"} · ${Number(s.idleTimeout) || 0}s`);
    setSum("keybinds", `${Object.keys(this.keybinds || DEFAULT_KEYBINDS).length} keys`);
  },

  filterSettingsPanel(panel = this.settingsPanel) {
    if (!panel) return;
    const q = (this._settingsSearchQuery || "").trim().toLowerCase();
    const cat = this._settingsCategory || "all";
    let visibleCount = 0;

    panel.querySelectorAll(".cider-settings-section").forEach((sec) => {
      const catMatch = q.length > 0 || cat === "all" || (sec.dataset.sectionCat || "") === cat;
      if (!catMatch) {
        sec.classList.add("is-filtered-out");
        return;
      }
      if (!q) {
        sec.classList.remove("is-filtered-out");
        sec.querySelectorAll(".cider-settings-row").forEach((r) => r.classList.remove("is-filtered-out"));
        if (sec.dataset.sectionId) sec.classList.toggle("is-collapsed", this._collapsedSections.has(sec.dataset.sectionId));
        visibleCount++;
        return;
      }

      const secTitle = (sec.querySelector(".cider-settings-section-title")?.textContent || "").toLowerCase();
      const rows = sec.querySelectorAll(".cider-settings-row");
      let anyRowMatch = false;
      rows.forEach((row) => {
        const match = (row.textContent || "").toLowerCase().includes(q) || secTitle.includes(q);
        row.classList.toggle("is-filtered-out", !match);
        if (match) anyRowMatch = true;
      });
      const showSec = anyRowMatch || (rows.length === 0 && secTitle.includes(q));
      sec.classList.toggle("is-filtered-out", !showSec);
      if (showSec) {
        sec.classList.remove("is-collapsed");
        visibleCount++;
      }
    });

    panel.querySelector("[data-settings-empty]")?.classList.toggle("is-visible", visibleCount === 0);
  },

  applyVisualSettings() {
    if (!this.root) return;
    const s = this.settings;
    const isTypewriter = normalizeRevealMode(s.lyricRevealMode) === "typewriter";
    this.root.classList.toggle("is-active-line-only", Boolean(s.activeLineOnly));
    this.root.classList.toggle("is-typewriter", isTypewriter);
    this.codePlane?.classList.toggle("is-typewriter", isTypewriter);
    this.applyEditStudioState();

    const lineSpacingMult = typeof s.lineSpacing === "number" ? s.lineSpacing : 1.0;
    const tokenPad = typeof s.tokenPadding === "number" ? s.tokenPadding : 4;
    const gutterPercent = typeof s.lineGutter === "number" ? s.lineGutter : 4;
    const glow = typeof s.glowIntensity === "number" ? s.glowIntensity : 1.0;
    const dofRaw = typeof s.dofStrength === "number" ? s.dofStrength : 0.55;
    const dofMult = s.linuxLowSpecMode ? dofRaw * 0.35 : dofRaw;

    const st = this.root.style;
    st.setProperty("--ide-line-height", (1.48 * lineSpacingMult).toFixed(3));
    st.setProperty("--ide-line-margin", `${(0.2 * lineSpacingMult).toFixed(3)}em`);
    st.setProperty("--ide-line-height-compact", (1.36 * lineSpacingMult).toFixed(3));
    st.setProperty("--ide-line-margin-compact", `${(0.12 * lineSpacingMult).toFixed(3)}em`);
    st.setProperty("--ide-token-padding", `${Math.max(0, tokenPad * 0.35).toFixed(1)}px ${tokenPad}px`);
    st.setProperty("--ide-token-padding-compact", `${Math.max(0, tokenPad * 0.2).toFixed(1)}px ${Math.max(1, Math.round(tokenPad * 0.65))}px`);
    st.setProperty("--ide-plane-padding-left", `${gutterPercent}%`);
    st.setProperty("--ide-glow-mult", glow.toFixed(2));
    st.setProperty("--ide-dof-mult", dofMult.toFixed(2));

    if (this.codePlane) {
      this.codePlane.style.paddingLeft = `${gutterPercent}%`;
      const isCompact = this._isCompact ?? this.root.classList.contains("is-compact");
      if (!s.dynamicWordZoom || isCompact) {
        this.currentCameraZoom = 1.0;
        this.currentPanX = 0;
        this.targetPanX = 0;
        this.sustainedPanX = 0;
        this.root.classList.remove("is-vocal-zoomed");
      } else if (!this.rafId && this.isCurrentlySpeaking) {
        this.currentCameraZoom = typeof s.wordZoomScale === "number" ? s.wordZoomScale : 1.25;
        this.root.classList.toggle("is-vocal-zoomed", this.currentCameraZoom > 1.05);
      }

      let nextTransform;
      if (isCompact) {
        nextTransform = `translateY(${this.currentScrollRem.toFixed(1)}px)`;
      } else {
        const rotX = s.rotX ?? 14;
        const rotY = s.rotY ?? -12;
        const rotZ = s.rotZ ?? -4;
        const zoom = this.currentCameraZoom ?? 1.0;
        const bounceMult = typeof s.bounceIntensity === "number" ? s.bounceIntensity : 1.2;
        const bounceZ = s.beatBounce ? this.audioState.bassPulse * 16 * bounceMult : 0;
        const bounceScale = s.beatBounce ? this.audioState.bassPulse * 0.024 * bounceMult : 0;
        const effectiveRotY = this.isRtlSong ? -rotY : rotY;
        const panX = this.currentPanX ?? 0;
        nextTransform = `translate3d(${panX.toFixed(1)}px, ${this.currentScrollRem.toFixed(1)}px, 0px) rotateX(${rotX.toFixed(1)}deg) rotateY(${effectiveRotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) translateZ(${bounceZ.toFixed(1)}px) scale(${(zoom + bounceScale).toFixed(3)})`;
      }
      if (nextTransform !== this._lastPlaneTransformStr) {
        this.codePlane.style.transform = nextTransform;
        this._lastPlaneTransformStr = nextTransform;
      }
    }

    // Update font size / frame metrics without reallocating canvas unless viewport size changed
    this.syncStageMetrics(true);
    this.updateTokenVisuals();
  },

  resetVisualSettings() {
    Object.assign(this.settings, this.defaultVisualSettings);
    this._resetKineticState();
    this.updateTextDirection(false);
    this.saveVisualSettings(true);
    this.syncSettingsPanelInputs();
    this.updatePillFocusState();
    if (this.compiledLines?.length > 0) {
      this.buildCodeDOM();
      this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
    }
    this.syncActiveNeonGlowVars();
    this.applyVisualSettings();
    this.showHudToast("Layout & Settings Reset");
  },

  showSettingsToast(message, variant = "success") {
    const toastEl = this.settingsPanel?.querySelector("[data-settings-toast]");
    if (!toastEl) return;
    toastEl.textContent = String(message || "");
    toastEl.classList.remove("is-success", "is-error");
    toastEl.classList.add(variant === "error" ? "is-error" : "is-success", "is-visible");
    if (this._settingsToastTimer) clearTimeout(this._settingsToastTimer);
    this._settingsToastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      this._settingsToastTimer = null;
    }, 2400);
  },

  exportSettingsPreset() {
    const safeVisual = { ...this.getVisualSettings() };
    if (typeof safeVisual.customBgUrl === "string" && (safeVisual.customBgUrl.startsWith("blob:") || safeVisual.customBgUrl.length > 4096)) {
      safeVisual.customBgUrl = "";
    }
    return JSON.stringify({
      presetVersion: 1,
      app: "cider-ide-lyrics",
      settings: safeVisual,
      showCoverShowcase: Boolean(this.showCoverShowcase)
    }, null, 2);
  },

  copySettingsPreset() {
    const json = this.exportSettingsPreset();
    const fallbackCopy = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = json;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        const ok = typeof document.execCommand === "function" && document.execCommand("copy");
        ta.remove();
        return Boolean(ok);
      } catch {
        return false;
      }
    };

    if (typeof navigator !== "undefined" && typeof navigator.clipboard?.writeText === "function") {
      navigator.clipboard.writeText(json).then(
        () => this.showSettingsToast("Preset JSON copied to clipboard!", "success"),
        () => {
          const ok = fallbackCopy();
          this.showSettingsToast(ok ? "Preset JSON copied to clipboard!" : "Could not access clipboard", ok ? "success" : "error");
        }
      );
    } else if (fallbackCopy()) {
      this.showSettingsToast("Preset JSON copied to clipboard!", "success");
    } else {
      this.showSettingsToast("Clipboard unavailable", "error");
    }
    return json;
  },

  importSettingsPreset(rawText) {
    const text = typeof rawText === "string" ? rawText.trim() : "";
    if (!text) {
      this.showSettingsToast("Paste a preset JSON first", "error");
      return { ok: false, error: "Empty preset input" };
    }
    if (text.length > 65536) {
      this.showSettingsToast("Preset JSON is too large", "error");
      return { ok: false, error: "Preset exceeds size limit" };
    }
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      this.showSettingsToast("Invalid JSON format", "error");
      return { ok: false, error: "Invalid JSON syntax" };
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      this.showSettingsToast("Preset must be a JSON object", "error");
      return { ok: false, error: "Root must be a JSON object" };
    }

    const src = parsed.settings && typeof parsed.settings === "object" && !Array.isArray(parsed.settings)
      ? parsed.settings
      : parsed;

    const validIdleTimeouts = [0, 30, 60, 120, 300];
    const validated = {};
    let appliedCount = 0;

    for (const [k, v] of Object.entries(src)) {
      if (k === "__proto__" || k === "constructor" || k === "prototype" || k === "cleanFeed") continue;
      if (Object.prototype.hasOwnProperty.call(PRESET_NUM_RANGES, k)) {
        const n = Number(v);
        if (Number.isFinite(n)) {
          const [min, max] = PRESET_NUM_RANGES[k];
          validated[k] = Math.max(min, Math.min(max, n));
          appliedCount++;
        }
      } else if (k === "idleTimeout") {
        const n = parseInt(v, 10);
        if (validIdleTimeouts.includes(n)) {
          validated[k] = n;
          appliedCount++;
        }
      } else if (PRESET_BOOL_KEYS.has(k)) {
        if (typeof v === "boolean") {
          validated[k] = v;
          appliedCount++;
        }
      } else if (Object.prototype.hasOwnProperty.call(PRESET_ENUM_MAPS, k)) {
        if (typeof v === "string" && PRESET_ENUM_MAPS[k].includes(v)) {
          validated[k] = v;
          appliedCount++;
        }
      } else if (k === "customBgUrl" && typeof v === "string") {
        const trimmed = v.trim();
        if (trimmed === "" || /^https?:\/\//i.test(trimmed)) {
          validated[k] = trimmed;
          appliedCount++;
        }
      }
    }

    const hasCoverToggle = typeof parsed.showCoverShowcase === "boolean";
    if (appliedCount === 0 && !hasCoverToggle) {
      this.showSettingsToast("No valid preset settings found", "error");
      return { ok: false, error: "No recognized settings in preset" };
    }

    const prevTheme = this.settings.matchSongTheme;
    const prevStyle = this.settings.syntaxStyle;
    const prevAdlib = this.settings.adlibMode;
    const prevAnno = this.settings.annotationMode;
    const prevBgVocals = this.settings.showBackgroundVocals;
    const prevDir = this.settings.textDirection;

    Object.assign(this.settings, validated);
    this.settings.lyricRevealMode = normalizeRevealMode(this.settings.lyricRevealMode);
    this.settings.backdropMode = normalizeBackdropMode(this.settings.backdropMode);
    this.settings.frameRatio = normalizeFrameRatio(this.settings.frameRatio);
    this.settings.kineticMode = normalizeKineticMode(this.settings.kineticMode);
    this.settings.neonColorMode = normalizeNeonColorMode(this.settings.neonColorMode);

    if (hasCoverToggle) {
      this.showCoverShowcase = parsed.showCoverShowcase;
      this._pillRefs?.coverBtn?.classList.toggle("is-on", this.showCoverShowcase);
      appliedCount++;
    }

    this._pillRefs?.themeBtn?.classList.toggle("is-on", this.settings.matchSongTheme !== false);
    this._dockRefs?.themeBtn?.classList.toggle("is-active", this.settings.matchSongTheme !== false);
    this.syncPlayerAndPillStyleLabels();

    if (this.settings.matchSongTheme !== prevTheme) {
      if (!this.settings.matchSongTheme) {
        this._artworkReqId = (this._artworkReqId || 0) + 1;
        this.applyPaletteToCSS(DEFAULT_PALETTE);
      } else {
        this.refreshCurrentTrackArtwork(true);
      }
    }

    this.updateTextDirection(false);
    this.saveVisualSettings(true);

    const needsRecompile =
      (this.settings.syntaxStyle !== prevStyle || this.settings.adlibMode !== prevAdlib) &&
      this._lastRawLyrics?.length > 0;
    const needsRebuild =
      needsRecompile ||
      this.settings.annotationMode !== prevAnno ||
      this.settings.showBackgroundVocals !== prevBgVocals ||
      this.settings.textDirection !== prevDir;

    if (needsRecompile) this.compiledLines = this.compileLyricsArray(this._lastRawLyrics);
    this._lastTypingSig = "";
    this.syncSettingsPanelInputs();
    this.updatePillFocusState();
    this.applyVisualSettings();
    if (needsRebuild && this.compiledLines?.length > 0) {
      this.buildCodeDOM();
    } else if (this.compiledLines?.length > 0) {
      this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
    }
    this.updatePlayerDockUI();
    this.showSettingsToast(`Preset imported (${appliedCount} settings)`, "success");
    return { ok: true, appliedCount };
  },

  getVisualSettings() {
    const s = this.settings;
    return {
      matchSongTheme: s.matchSongTheme !== false,
      syntaxStyle: s.syntaxStyle || "mixed",
      rotX: s.rotX,
      rotY: s.rotY,
      rotZ: s.rotZ,
      fontSize: s.fontSize,
      lineSpacing: s.lineSpacing,
      tokenPadding: s.tokenPadding,
      lineGutter: s.lineGutter,
      waveAmplitude: s.waveAmplitude,
      dofStrength: s.dofStrength,
      glowIntensity: s.glowIntensity,
      dynamicWordZoom: s.dynamicWordZoom,
      wordZoomScale: s.wordZoomScale,
      wordTracking: s.wordTracking ?? true,
      wordTrackingMode: s.wordTrackingMode ?? "stable",
      beatBounce: s.beatBounce,
      bounceIntensity: s.bounceIntensity,
      idleMode: s.idleMode ?? "lock",
      idleTimeout: typeof s.idleTimeout === "number" ? s.idleTimeout : 60,
      textDirection: s.textDirection ?? "auto",
      annotationMode: s.annotationMode ?? "both",
      showBackgroundVocals: s.showBackgroundVocals !== false,
      adlibMode: ["separate", "hide", "inline"].includes(s.adlibMode) ? s.adlibMode : "separate",
      activeLineOnly: Boolean(s.activeLineOnly),
      lyricRevealMode: normalizeRevealMode(s.lyricRevealMode),
      syncOffsetMs: typeof s.syncOffsetMs === "number" ? s.syncOffsetMs : 0,
      backdropMode: normalizeBackdropMode(s.backdropMode),
      customBgUrl: (typeof s.customBgUrl === "string" && !s.customBgUrl.startsWith("blob:")) ? s.customBgUrl : "",
      customBgType: s.customBgType === "video" ? "video" : "image",
      customBgOpacity: typeof s.customBgOpacity === "number" ? s.customBgOpacity : 0.6,
      customBgBlur: typeof s.customBgBlur === "number" ? s.customBgBlur : 0,
      artworkBgOpacity: typeof s.artworkBgOpacity === "number" ? s.artworkBgOpacity : 0.82,
      artworkBgBlur: typeof s.artworkBgBlur === "number" ? s.artworkBgBlur : 0,
      frameRatio: normalizeFrameRatio(s.frameRatio),
      showFrameGuide: s.showFrameGuide !== false,
      cinematicFx: s.cinematicFx !== false,
      stageLayout: normalizeStageLayout(s.stageLayout),
      kineticMode: normalizeKineticMode(s.kineticMode),
      kineticSpeed: normalizeKineticSpeed(s.kineticSpeed),
      neonBorder: normalizeNeonBorder(s.neonBorder),
      neonBorderStyle: normalizeNeonBorderStyle(s.neonBorderStyle),
      neonColorMode: normalizeNeonColorMode(s.neonColorMode),
      waveStyle: normalizeWaveStyle(s.waveStyle),
      lyricContrast: normalizeLyricContrast(s.lyricContrast),
      ideMode: s.ideMode !== false,
      fontFamily: normalizeFontFamily(s.fontFamily),
      curatedTheme: normalizeCuratedTheme(s.curatedTheme),
      interludeThresholdSec: Number(Number(s.interludeThresholdSec ?? 3.5).toFixed(1)),
      showHudToasts: s.showHudToasts !== false,
      kenBurnsMotion: s.kenBurnsMotion !== false,
      adaptiveScrim: s.adaptiveScrim !== false,
      energyEmphasis: s.energyEmphasis !== false
    };
  },

  syncPlayerAndPillStyleLabels() {
    const pillStyleBtn = this._pillRefs?.styleBtn || this.pill?.querySelector('button[data-act="cycle-style"]');
    if (pillStyleBtn) {
      const lSpan = pillStyleBtn.querySelector(".pill-long-label");
      const sSpan = pillStyleBtn.querySelector(".pill-short-label");
      if (lSpan && sSpan) {
        lSpan.textContent = `Style: ${this.settings.syntaxStyle}`;
        sSpan.textContent = this.settings.syntaxStyle;
      } else {
        pillStyleBtn.textContent = `Style: ${this.settings.syntaxStyle}`;
      }
    }
    const dockStyleBtn = this._dockRefs?.styleBtn || this.playerDock?.querySelector('button[data-act="cycle-style"]');
    if (dockStyleBtn) {
      dockStyleBtn.textContent = this.settings.syntaxStyle.charAt(0).toUpperCase() + this.settings.syntaxStyle.slice(1);
    }
  },

  applyCuratedOrSongTheme(themeName) {
    const key = normalizeCuratedTheme(themeName);
    this.settings.curatedTheme = key;
    if (key === "song") {
      if (this.settings.matchSongTheme) this.refreshCurrentTrackArtwork(true);
      else this.applyPaletteToCSS(DEFAULT_PALETTE);
    } else if (CURATED_THEMES[key]) {
      this.palette = { ...CURATED_THEMES[key] };
      this.applyPaletteToCSS(this.palette);
    }
    this.saveVisualSettings();
    this.syncVibePresetUI();
  },

  setStageLayout(layoutName, silent = false) {
    const next = normalizeStageLayout(layoutName);
    this.settings.stageLayout = next;
    this._resetKineticState();
    if (next !== "kinetic" && this.root) {
      this.root.style.removeProperty("--kinetic-cam-x");
      this.root.style.removeProperty("--kinetic-cam-yaw");
      this.root.style.removeProperty("--kinetic-bg-x");
    }
    this.saveVisualSettings();
    this.applyVisualSettings();
    this.applyEditStudioState();
    if (this.settingsPanel) this.syncSettingsPanelInputs();
    this.updateKineticWordStage(null, this.activeLineIndex, this.activeWordIndex, true);
    if (!silent) {
      const labels = { classic: "Classic 3D", immersive: "Immersive Album", kinetic: "Kinetic 3D" };
      this.showHudToast(`Stage: ${labels[next] || next}`);
    }
  },

  _matchesVibePreset(p) {
    const s = this.settings;
    return Boolean(
      p &&
      normalizeStageLayout(s.stageLayout) === p.stageLayout &&
      normalizeNeonBorder(s.neonBorder) === p.neonBorder &&
      normalizeCuratedTheme(s.curatedTheme) === p.curatedTheme &&
      normalizeBackdropMode(s.backdropMode) === p.backdropMode &&
      normalizeWaveStyle(s.waveStyle) === p.waveStyle &&
      normalizeRevealMode(s.lyricRevealMode) === p.lyricRevealMode
    );
  },

  syncVibePresetUI(panel = this.settingsPanel) {
    if (!panel) return;
    panel.querySelectorAll('button[data-act="apply-vibe-preset"]').forEach((btn) => {
      btn.classList.toggle("is-active", this._matchesVibePreset(VIBE_PRESETS[btn.dataset.vibe]));
    });
  },

  applyVibePreset(presetId, silent = false) {
    const p = VIBE_PRESETS[presetId];
    if (!p) return false;
    this.settings.stageLayout = p.stageLayout;
    if (p.kineticMode) this.settings.kineticMode = normalizeKineticMode(p.kineticMode);
    if (p.kineticSpeed) this.settings.kineticSpeed = normalizeKineticSpeed(p.kineticSpeed);
    this.settings.neonBorder = p.neonBorder;
    if (p.neonBorderStyle) this.settings.neonBorderStyle = normalizeNeonBorderStyle(p.neonBorderStyle);
    if (p.neonColorMode) this.settings.neonColorMode = normalizeNeonColorMode(p.neonColorMode);
    this.settings.curatedTheme = p.curatedTheme;
    this.settings.lyricRevealMode = p.lyricRevealMode;
    this.settings.backdropMode = p.backdropMode;
    this.settings.waveStyle = p.waveStyle;
    this.settings.rotX = p.rotX;
    this.settings.rotY = p.rotY;
    this.settings.cinematicFx = p.cinematicFx;
    if (typeof p.beatBounce === "boolean") this.settings.beatBounce = p.beatBounce;
    if (p.fontFamily) this.settings.fontFamily = normalizeFontFamily(p.fontFamily);
    if (typeof p.ideMode === "boolean") this.settings.ideMode = p.ideMode;

    this._resetKineticState();
    this.applyCuratedOrSongTheme(p.curatedTheme);
    this.applyVisualSettings();
    this.syncSettingsPanelInputs();
    this.showSettingsToast(`Preset: ${p.label}`, "success");
    if (!silent) {
      const keys = Object.keys(VIBE_PRESETS);
      const idx = keys.indexOf(presetId);
      this.showHudToast(`Vibe: ${p.label}${idx >= 0 ? ` (${idx + 1}/${keys.length})` : ""}`);
    }
    this.saveVisualSettings();
    return true;
  },

  cycleVibePreset() {
    const keys = Object.keys(VIBE_PRESETS);
    if (!keys.length) return null;
    const curIdx = keys.findIndex((k) => this._matchesVibePreset(VIBE_PRESETS[k]));
    const nextKey = keys[curIdx >= 0 ? (curIdx + 1) % keys.length : 0];
    this.applyVibePreset(nextKey);
    return nextKey;
  },

  cycleStageLayout() {
    const cur = normalizeStageLayout(this.settings.stageLayout);
    const next = VALID_STAGE_LAYOUTS[(VALID_STAGE_LAYOUTS.indexOf(cur) + 1) % VALID_STAGE_LAYOUTS.length];
    this.setStageLayout(next);
    return next;
  },

  cycleCuratedTheme() {
    const order = ["song", ...Object.keys(CURATED_THEMES)];
    const cur = normalizeCuratedTheme(this.settings.curatedTheme);
    const next = order[(order.indexOf(cur) + 1) % order.length];
    this.applyCuratedOrSongTheme(next);
    this.syncSettingsPanelInputs();
    this.showHudToast(`Theme: ${THEME_LABELS[next] || next}`);
    return next;
  },

  syncEditStudioDependentRows(panel = this.settingsPanel) {
    if (!panel) return;
    const hasRatio = normalizeFrameRatio(this.settings.frameRatio) !== "off";
    const rowGuide = panel.querySelector('[data-row-setting="showFrameGuide"]');
    if (rowGuide) {
      rowGuide.style.opacity = hasRatio ? "1" : "0.4";
      rowGuide.style.pointerEvents = hasRatio ? "auto" : "none";
    }
    const rowCustomBg = panel.querySelector('[data-row-setting="customBgControls"]');
    if (rowCustomBg) rowCustomBg.style.display = this.settings.backdropMode === "custom" ? "" : "none";
    const rowArtworkBg = panel.querySelector('[data-row-setting="artworkBgControls"]');
    if (rowArtworkBg) rowArtworkBg.style.display = this.settings.backdropMode === "artwork" ? "" : "none";

    const solid = isSolidBackdrop(this.settings.backdropMode);
    const rowCin = panel.querySelector('[data-row-setting="cinematicFx"]');
    if (rowCin) {
      rowCin.style.opacity = solid ? "0.4" : "1";
      rowCin.style.pointerEvents = solid ? "none" : "auto";
    }
    const neonOff = normalizeNeonBorder(this.settings.neonBorder) === "off";
    for (const key of ["neonBorderStyle", "neonColorMode"]) {
      panel.querySelector(`[data-row-setting="${key}"]`)?.classList.toggle("is-collapsed", neonOff);
    }
    const isKinetic = normalizeStageLayout(this.settings.stageLayout) === "kinetic";
    for (const key of ["kineticMode", "kineticSpeed"]) {
      const r = panel.querySelector(`[data-row-setting="${key}"]`);
      if (r) r.style.opacity = isKinetic ? "1" : "0.52";
    }
  },

  getSyncAdjustedTime(baseTime = this.currentTime) {
    return Math.max(0, (Number(baseTime) || 0) + (Number(this.settings?.syncOffsetMs) || 0) / 1000);
  },

  nudgeSyncOffset(deltaMs, exactMs = null) {
    const current = Number(this.settings?.syncOffsetMs) || 0;
    const next = Math.max(-1000, Math.min(1000, Math.round(exactMs !== null ? exactMs : current + deltaMs)));
    this.settings.syncOffsetMs = next;
    this.saveVisualSettings();
    this.syncSettingsPanelInputs();
    if (this.compiledLines?.length) {
      this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
    }
    this.showSyncOffsetHud(next);
  },

  showHudToast(message, durationMs = 1500) {
    if (!this.syncHudEl || this.settings?.showHudToasts === false) return;
    this.syncHudEl.textContent = String(message || "");
    this.syncHudEl.classList.add("is-visible");
    if (this._syncHudTimer) clearTimeout(this._syncHudTimer);
    this._syncHudTimer = setTimeout(() => {
      this.syncHudEl?.classList.remove("is-visible");
      this._syncHudTimer = null;
    }, Math.max(300, Number(durationMs) || 1500));
  },

  showSyncOffsetHud(ms) {
    const rounded = Math.round(ms || 0);
    this.showHudToast(`sync: ${rounded > 0 ? "+" : ""}${rounded}ms`, 1200);
  },

  mountCommandPalette() {
    if (!this.root) return;
    if (this.commandPaletteBackdrop) this.commandPaletteBackdrop.remove();
    if (this.commandPaletteEl) this.commandPaletteEl.remove();

    const backdrop = document.createElement("div");
    backdrop.className = "cider-ide-command-palette-backdrop";
    backdrop.style.display = "none";
    backdrop.addEventListener("click", () => this.closeCommandPalette());

    const paletteEl = document.createElement("div");
    paletteEl.className = "cider-ide-command-palette";
    paletteEl.setAttribute("role", "dialog");
    paletteEl.setAttribute("aria-label", "Command Palette");
    paletteEl.style.display = "none";
    paletteEl.innerHTML = `
      <div class="cider-cmd-input-row">
        <input type="text" class="cider-cmd-search" data-cmd-search placeholder="Type a command, vibe, theme, layout..." aria-label="Search commands" />
        <span class="cider-cmd-esc-chip">ESC</span>
      </div>
      <div class="cider-cmd-list" data-cmd-list></div>
    `;

    const searchInput = paletteEl.querySelector("[data-cmd-search]");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        this._cmdSelectedIdx = 0;
        this.renderCommandPaletteList(searchInput.value || "");
      });
      searchInput.addEventListener("keydown", (e) => {
        if (e.code === "ArrowDown" || e.key === "ArrowDown") {
          e.preventDefault();
          if (this._cmdFilteredItems.length) {
            this._cmdSelectedIdx = (this._cmdSelectedIdx + 1) % this._cmdFilteredItems.length;
            this.renderCommandPaletteList(searchInput.value || "");
          }
        } else if (e.code === "ArrowUp" || e.key === "ArrowUp") {
          e.preventDefault();
          if (this._cmdFilteredItems.length) {
            this._cmdSelectedIdx = (this._cmdSelectedIdx - 1 + this._cmdFilteredItems.length) % this._cmdFilteredItems.length;
            this.renderCommandPaletteList(searchInput.value || "");
          }
        } else if (e.code === "Enter" || e.key === "Enter") {
          e.preventDefault();
          const item = this._cmdFilteredItems[this._cmdSelectedIdx] || this._cmdFilteredItems[0];
          if (item) this.executeCommandPaletteItem(item, e.shiftKey);
        } else if (e.code === "Escape" || e.key === "Escape") {
          e.preventDefault();
          this.closeCommandPalette();
        }
      });
    }

    paletteEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".cider-cmd-item");
      if (!btn) return;
      const item = this._cmdFilteredItems[Number(btn.dataset.cmdIdx)];
      if (item) this.executeCommandPaletteItem(item, e.shiftKey);
    });

    this.commandPaletteBackdrop = backdrop;
    this.commandPaletteEl = paletteEl;
    this.root.append(backdrop, paletteEl);
  },

  getCommandPaletteItems() {
    const s = this.settings || {};
    const items = [];
    Object.entries(VIBE_PRESETS).forEach(([id, p]) => {
      const active =
        normalizeStageLayout(s.stageLayout) === p.stageLayout &&
        normalizeNeonBorder(s.neonBorder) === p.neonBorder &&
        normalizeCuratedTheme(s.curatedTheme) === p.curatedTheme &&
        normalizeBackdropMode(s.backdropMode) === p.backdropMode;
      items.push({ id: `vibe:${id}`, cat: "Vibe", label: p.label, active, key: "", run: () => this.applyVibePreset(id) });
    });
    [
      { id: "classic", label: "Classic 3D Stage", key: "Shift+G" },
      { id: "immersive", label: "Immersive Album Stage", key: "I" },
      { id: "kinetic", label: "Kinetic 3D Stage", key: "G" }
    ].forEach((st) => {
      items.push({ id: `stage:${st.id}`, cat: "Stage", label: st.label, active: normalizeStageLayout(s.stageLayout) === st.id, key: st.key, run: () => this.setStageLayout(st.id) });
    });
    ["song", ...Object.keys(CURATED_THEMES)].forEach((th) => {
      items.push({
        id: `theme:${th}`, cat: "Theme", label: th === "song" ? "Song Art Theme" : th,
        active: normalizeCuratedTheme(s.curatedTheme) === th, key: "T",
        run: () => {
          this.applyCuratedOrSongTheme(th);
          this.syncSettingsPanelInputs();
          this.showHudToast(`Theme: ${THEME_LABELS[th] || th}`);
        }
      });
    });
    VALID_BACKDROP_MODES.forEach((bd) => {
      items.push({
        id: `backdrop:${bd}`, cat: "Backdrop", label: `Backdrop: ${bd}`,
        active: normalizeBackdropMode(s.backdropMode) === bd, key: "",
        run: () => {
          this.settings.backdropMode = bd;
          this.saveVisualSettings();
          this.applyVisualSettings();
          this.syncSettingsPanelInputs();
          this.showHudToast(`Backdrop: ${bd}`);
        }
      });
    });
    [
      { id: "waves", label: "Wave Style: Waves" },
      { id: "bars", label: "Wave Style: Spectrum" },
      { id: "halo", label: "Wave Style: Halo" }
    ].forEach((ws) => {
      items.push({
        id: `wave:${ws.id}`, cat: "Wave", label: ws.label,
        active: normalizeWaveStyle(s.waveStyle) === ws.id, key: "",
        run: () => {
          this.settings.waveStyle = ws.id;
          this.saveVisualSettings();
          this.applyVisualSettings();
          this.syncSettingsPanelInputs();
          this.showHudToast(ws.label);
        }
      });
    });
    ["highlight", "typewriter"].forEach((rm) => {
      items.push({
        id: `reveal:${rm}`, cat: "Reveal", label: `Reveal Mode: ${rm}`,
        active: normalizeRevealMode(s.lyricRevealMode) === rm, key: "",
        run: () => {
          this.settings.lyricRevealMode = rm;
          this._lastTypingSig = "";
          this.saveVisualSettings(true);
          this.applyVisualSettings();
          this.syncSettingsPanelInputs();
          if (this.compiledLines?.length) this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
          this.showHudToast(`Reveal: ${rm}`);
        }
      });
    });
    items.push(
      { id: "act:lock", cat: "Action", label: "Lock Screen / Screensaver", active: this.isLockActive, key: "Ctrl+Alt+S", run: () => this.activateLockOrScreensaver(true) },
      { id: "act:clean", cat: "Action", label: "Toggle Clean Feed", active: Boolean(s.cleanFeed), key: "E", run: () => { this.setCleanFeed(!this.settings.cleanFeed); this.showHudToast(`Clean Feed: ${this.settings.cleanFeed ? "ON" : "OFF"}`); } },
      { id: "act:sync+", cat: "Action", label: "Nudge Sync +25ms", active: false, key: "]", run: () => this.nudgeSyncOffset(25) },
      { id: "act:sync-", cat: "Action", label: "Nudge Sync -25ms", active: false, key: "[", run: () => this.nudgeSyncOffset(-25) },
      { id: "act:copy", cat: "Action", label: "Copy Preset JSON", active: false, key: "", run: () => { this.copySettingsPreset(); this.showHudToast("Preset JSON Copied"); } },
      { id: "act:settings", cat: "Action", label: "Open Visual Settings", active: this.settingsPanelOpen, key: "S", run: () => this.openSettingsPanel() },
      { id: "act:ide", cat: "Action", label: "Toggle IDE / Clean Lyrics", active: s.ideMode === false, key: "", run: () => { this.settings.ideMode = !(this.settings.ideMode !== false); this.saveVisualSettings(); this.applyVisualSettings(); this.syncSettingsPanelInputs(); this.showHudToast(this.settings.ideMode ? "IDE Code Mode" : "Clean Lyrics Mode"); } },
      { id: "act:reset", cat: "Action", label: "Reset Layout & Settings", active: false, key: "", run: () => this.resetVisualSettings() }
    );
    return items;
  },

  renderCommandPaletteList(query = "") {
    if (!this.commandPaletteEl) return;
    const listEl = this.commandPaletteEl.querySelector("[data-cmd-list]");
    if (!listEl) return;
    const q = String(query || "").trim().toLowerCase();
    const allItems = this.getCommandPaletteItems();
    const filtered = q ? allItems.filter((it) => `${it.cat} ${it.label} ${it.id}`.toLowerCase().includes(q)) : allItems;
    this._cmdFilteredItems = filtered;
    if (this._cmdSelectedIdx >= filtered.length) this._cmdSelectedIdx = 0;

    if (!filtered.length) {
      listEl.innerHTML = '<div class="cider-cmd-empty">No matching commands</div>';
      return;
    }
    listEl.innerHTML = filtered.map((it, idx) => `
      <button type="button" class="cider-cmd-item${idx === this._cmdSelectedIdx ? " is-selected" : ""}" data-cmd-idx="${idx}">
        <span class="cider-cmd-item-left">
          <span class="cider-cmd-cat">${it.cat}</span>
          <span class="cider-cmd-label">${it.label}</span>
        </span>
        <span class="cider-cmd-item-right">
          ${it.active ? '<span class="cider-cmd-active-badge">Active</span>' : ""}
          ${it.key ? `<span class="cider-cmd-key">${it.key}</span>` : ""}
        </span>
      </button>`).join("");
  },

  executeCommandPaletteItem(item, keepOpen = false) {
    if (!item || typeof item.run !== "function") return;
    item.run();
    if (keepOpen) {
      this.renderCommandPaletteList(this.commandPaletteEl?.querySelector("[data-cmd-search]")?.value || "");
    } else {
      this.closeCommandPalette();
    }
  },

  openCommandPalette() {
    if (!this.root || this.settings?.cleanFeed) return;
    if (!this.commandPaletteEl || !this.commandPaletteBackdrop) this.mountCommandPalette();
    if (this.commandPaletteBackdrop.parentElement !== this.root) {
      this.root.append(this.commandPaletteBackdrop, this.commandPaletteEl);
    }
    this._cmdSelectedIdx = 0;
    const searchInput = this.commandPaletteEl.querySelector("[data-cmd-search]");
    if (searchInput) searchInput.value = "";
    this.renderCommandPaletteList("");
    this.commandPaletteBackdrop.style.display = "block";
    this.commandPaletteEl.style.display = "flex";
    this.commandPaletteOpen = true;
    searchInput?.focus();
  },

  closeCommandPalette() {
    if (this.commandPaletteEl) this.commandPaletteEl.style.display = "none";
    if (this.commandPaletteBackdrop) this.commandPaletteBackdrop.style.display = "none";
    this.commandPaletteOpen = false;
  },

  toggleCommandPalette() {
    if (this.commandPaletteOpen) this.closeCommandPalette();
    else this.openCommandPalette();
  },

  toggleVisualizerEnable(forceState) {
    this.enabled = typeof forceState === "boolean" ? forceState : !this.enabled;
    try { localStorage.setItem(STORAGE_KEYS.enabled, this.enabled ? "true" : "false"); } catch {}
    this.updatePillEnableState();

    const lyricHost = this.findLyricHost();
    const active = this.isLyricsActive(lyricHost);
    const targetHost = this.isFullscreen ? document.body : lyricHost;

    if (!this.enabled) {
      if (this.settings.cleanFeed) this.setCleanFeed(false);
      if (this.settingsPanelOpen) this.closeSettingsPanel();
      this.clearCursorIdleState();
      if (this.root) this.root.style.display = "none";
      document.body.classList.remove("cider-ide-host-active", "cider-ide-lyrics-active", "cider-ide-clean-feed");
      lyricHost?.classList.remove("cider-ide-host-active");
      if (active && targetHost) {
        if (this.pill) {
          if (this.pill.parentElement !== targetHost) targetHost.appendChild(this.pill);
          this.pill.classList.toggle("is-fullscreen", this.isFullscreen);
          this.pill.style.display = "flex";
        }
      } else if (this.pill) {
        this.pill.style.display = "none";
      }
      this.pauseRenderLoop();
    } else if (this.isFullscreen || (active && lyricHost)) {
      if (targetHost) {
        this.mountStage(targetHost);
        if (this.compiledLines.length > 0) this.buildCodeDOM();
      }
      if (this.root) this.root.style.display = "flex";
      document.body.classList.add("cider-ide-lyrics-active");
      if (targetHost && targetHost !== document.body) targetHost.classList.add("cider-ide-host-active");
      if (this.pill) {
        if (this.pill.parentElement !== targetHost) targetHost.appendChild(this.pill);
        this.pill.classList.toggle("is-fullscreen", this.isFullscreen);
        this.pill.style.display = "flex";
      }
      this.resizeCanvas();
      this.updatePlayerDockUI();
      this.resumeRenderLoop();
    } else {
      if (this.root) this.root.style.display = "none";
      document.body.classList.remove("cider-ide-host-active", "cider-ide-lyrics-active");
      if (this.pill) this.pill.style.display = "none";
      this.pauseRenderLoop();
    }
  },

  updatePillEnableState() {
    if (!this.pill) return;
    this.pill.classList.toggle("is-disabled", !this.enabled);
    const btn = this._pillRefs?.enableBtn || this.pill.querySelector('button[data-act="toggle-enable"]');
    if (!btn) return;
    btn.classList.toggle("is-on", this.enabled);
    btn.innerHTML = this.enabled
      ? "ON"
      : '<span class="pill-long-label">OFF</span><span class="pill-short-label">OFF</span>';
  }
};
