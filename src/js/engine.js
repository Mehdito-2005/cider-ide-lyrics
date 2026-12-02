/* global INJECTED_CSS */
import {
  DEFAULT_KEYBINDS,
  DEFAULT_PALETTE,
  DEFAULT_VISUAL_SETTINGS,
  PLUGIN_VERSION,
  STORAGE_KEYS,
  VALID_SYNTAX_STYLES,
  isChromaBackdrop,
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
  normalizeWaveStyle
} from "./constants.js";
import { storesMethods } from "./stores.js";
import { paletteMethods } from "./palette.js";
import { lyricsMethods } from "./lyrics.js";
import { stageMethods } from "./stage.js";
import { controlsMethods } from "./controls.js";

export class CiderIDELyricsEngine {
  constructor() {
    this.version = PLUGIN_VERSION;

    let storedEnabled = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.enabled);
      if (saved !== null) storedEnabled = saved === "true";
    } catch {}
    this.enabled = storedEnabled;
    this.isFullscreen = false;

    let storedVisuals = {};
    try {
      const savedVisuals = localStorage.getItem(STORAGE_KEYS.visualSettings);
      if (savedVisuals) storedVisuals = JSON.parse(savedVisuals);
    } catch {}

    let storedRevealMode = null;
    try {
      const savedReveal = localStorage.getItem(STORAGE_KEYS.revealMode);
      if (savedReveal === "typewriter" || savedReveal === "highlight") storedRevealMode = savedReveal;
    } catch {}

    this.defaultVisualSettings = { ...DEFAULT_VISUAL_SETTINGS };
    const s = {
      matchSongTheme: true,
      audioMoodShift: true,
      syntaxStyle: "mixed",
      ...DEFAULT_VISUAL_SETTINGS,
      ...storedVisuals,
      chromaStrength: 0.75,
      grainAmount: 16,
      linuxLowSpecMode: false
    };
    s.cleanFeed = false;
    s.lyricRevealMode = normalizeRevealMode(storedRevealMode ?? s.lyricRevealMode);
    s.backdropMode = normalizeBackdropMode(s.backdropMode);
    s.frameRatio = normalizeFrameRatio(s.frameRatio);
    s.stageLayout = normalizeStageLayout(s.stageLayout);
    s.kineticMode = normalizeKineticMode(s.kineticMode);
    s.kineticSpeed = normalizeKineticSpeed(s.kineticSpeed);
    s.neonBorder = normalizeNeonBorder(s.neonBorder);
    s.neonBorderStyle = normalizeNeonBorderStyle(s.neonBorderStyle);
    s.neonColorMode = normalizeNeonColorMode(s.neonColorMode);
    s.waveStyle = normalizeWaveStyle(s.waveStyle);
    s.lyricContrast = normalizeLyricContrast(s.lyricContrast);
    s.fontFamily = normalizeFontFamily(s.fontFamily);
    s.curatedTheme = normalizeCuratedTheme(s.curatedTheme);
    s.ideMode = s.ideMode !== false;
    s.showHudToasts = s.showHudToasts !== false;
    s.kenBurnsMotion = s.kenBurnsMotion !== false;
    s.adaptiveScrim = s.adaptiveScrim !== false;
    s.energyEmphasis = s.energyEmphasis !== false;
    s.showFrameGuide = s.showFrameGuide !== false;
    s.cinematicFx = s.cinematicFx !== false;
    s.artworkBgOpacity = Math.max(0.20, Math.min(1, Number(s.artworkBgOpacity) || 0.82));
    s.artworkBgBlur = Math.max(0, Math.min(48, Number(s.artworkBgBlur) || 0));
    s.interludeThresholdSec = Math.max(1.0, Math.min(15.0, Number(s.interludeThresholdSec) || 3.5));
    if (!VALID_SYNTAX_STYLES.includes(s.syntaxStyle)) s.syntaxStyle = "mixed";
    this.settings = s;

    let storedKeybinds = {};
    try {
      const savedKb = localStorage.getItem(STORAGE_KEYS.keybinds);
      if (savedKb) storedKeybinds = JSON.parse(savedKb);
    } catch {}
    this.keybinds = { ...DEFAULT_KEYBINDS, ...storedKeybinds };
    this.recordingKeybindAction = null;

    this._kineticWordHistory = [];
    this._kineticWordSeq = 0;
    this._lastKineticSignature = "";
    this._lastKineticChunkSig = "";
    this._activeKineticChunkEl = null;
    this._activeKineticTokEls = [];
    this._lastKineticSpawnMs = 0;
    this._lastKineticLineIdx = -1;
    this._lastKineticTimeSec = 0;
    this._lastKineticClockStr = "";
    this._spectrumBands = new Float32Array(32);
    this._ambientMotes = null;
    this._lastCinematicBassStr = "";
    this._lastVignetteOpacityStr = "";
    this._songEnergy = 0;
    this._lastSongEnergyStr = "";
    this._lastPlaneTransformStr = "";
    this._lastProgressPctStr = "";
    this._paletteCache = new Map();
    this._collapsedSections = new Set();
    this._settingsCategory = "all";
    this._settingsSearchQuery = "";
    this.settingsPanelOpen = false;
    this.commandPaletteOpen = false;
    this._cmdSelectedIdx = 0;
    this._cmdFilteredItems = [];

    this.isLockActive = false;
    this.currentLockMode = "lock";
    this._lockActivatedAt = 0;
    this._lockInitialMouse = null;
    this._preLockFullscreen = false;
    this._lastActivityTime = Date.now();
    this._lockClockTimer = null;
    this._screensaverClockTimer = null;
    this._idleCheckTimer = null;
    this._idleWatcherInitialized = false;

    this.palette = { ...DEFAULT_PALETTE };
    this._albumContrastGlow = null;
    this._lastAvgLuminance = null;
    this.audioState = { bassPulse: 0 };
    this.currentCameraZoom = 1.0;
    this.currentPanX = 0;
    this.targetPanX = 0;
    this.isRtlSong = false;
    this.isCurrentlySpeaking = false;
    this._lastActiveWordToken = null;
    this._lastBeatFired = 0;
    this.compiledLines = [];
    this.cachedLineNodes = [];
    this.activeLineIndex = -1;
    this.activeTokenIndex = -1;
    this.currentScrollRem = 0;
    this.targetScrollRem = 0;
    this.currentTime = 0;
    this.duration = 0;
    this.isPlaying = false;
    this.isScrubbing = false;
    this.dockMinimized = false;
    this.showCoverShowcase = true;
    this.lastMutedVolume = 0.8;
    this.lastScrapedSignature = "";
    this.lastArtworkTrackUrl = "";
    this.currentTrackId = null;
    this.staleDomLyricsSig = "";
    this.staleLyricsTextSig = "";
    this.staleLyricsExpireAt = 0;
    this.lastConfirmedLyricsTextSig = "";
    this.confirmedLyricsByTrack = new Map();
    this.domSyncedTime = null;
    this._cachedW = 0;
    this._cachedH = 0;
    this._cachedDpr = 0;
    this._cachedBgGlow = null;
    this._destroyed = false;
    this._renderCallback = null;
    this.rafId = null;
    this._resizeObserver = null;
    this.domObserver = null;
    this.pollInterval = null;
    this._trackPollTimers = [];
    this.invalidateStoreCache();
  }

  onReady() {
    if (window.__CIDER_IDE_LYRICS_ACTIVE__) return;
    window.__CIDER_IDE_LYRICS_ACTIVE__ = this;

    this.injectStylesheet();
    this.initGrainPattern();
    this.mountStage();
    this.mountFloatingControlPill();
    this.mountSettingsPanel();
    this.applyPaletteToCSS(this.palette);
    this.applyVisualSettings();
    this.bindCiderAndMusicKitHooks();
    this.bindKeyboardShortcuts();
    this.initIdleWatcher();
    this.observeCiderLyricDOM();
    this.startRenderLoop();
    console.log(`[Cider IDE Lyrics v${this.version}] Ready`);
  }

  injectStylesheet() {
    if (document.getElementById("cider-ide-lyrics-injected-style")) return;
    const styleEl = document.createElement("style");
    styleEl.id = "cider-ide-lyrics-injected-style";
    styleEl.textContent = INJECTED_CSS;
    document.head.appendChild(styleEl);
  }

  bindCiderAndMusicKitHooks() {
    const attachMK = () => {
      if (this._destroyed) return;
      const mk = window.MusicKit?.getInstance?.();
      if (!mk || this._mkBound) return;
      this._mkBound = true;
      this._mkInstance = mk;
      this._mkNowPlayingHandler = () => {
        if (this._destroyed) return;
        const key = this.getTrackUniqueKey();
        const np = this.getNowPlayingTrack();
        if (key && key !== this.currentTrackId) {
          this.handleTrackChange(key, np);
        } else {
          this.refreshCurrentTrackArtwork(true);
          if (this._mkScrapeTimer) clearTimeout(this._mkScrapeTimer);
          this._mkScrapeTimer = setTimeout(() => {
            this._mkScrapeTimer = null;
            if (!this._destroyed) this.scrapeVisibleCiderLyrics(true);
          }, 350);
        }
      };
      this._mkPlaybackTimeHandler = (ev) => {
        if (this._destroyed) return;
        const t = ev?.currentPlaybackTime ?? mk.currentPlaybackTime;
        if (typeof t === "number") {
          this.currentTime = t;
          this._lastRawAudioTime = t;
          this.syncWordCursor(this.getSyncAdjustedTime(this.currentTime));
        }
      };
      mk.addEventListener("nowPlayingItemDidChange", this._mkNowPlayingHandler);
      mk.addEventListener("playbackTimeDidChange", this._mkPlaybackTimeHandler);
    };
    attachMK();
    this._attachMkTimeout = setTimeout(attachMK, 2000);

    this._nowPlayingHandler = (e) => {
      if (this._destroyed) return;
      const np = e.detail || this.getNowPlayingTrack();
      const key = this.getTrackUniqueKey(np);
      if (key && key !== this.currentTrackId) this.handleTrackChange(key, np);
      const artUrl = e.detail?.artwork?.url?.replace("{w}", "128").replace("{h}", "128").replace("{f}", "webp");
      if (this.settings.matchSongTheme && artUrl) {
        this.lastArtworkTrackUrl = artUrl;
        this.extractAndApplyArtworkUrl(artUrl);
      }
    };
    window.addEventListener("cider:NowPlayingItemDidChange", this._nowPlayingHandler);
  }

  observeCiderLyricDOM() {
    if (this.domObserver) {
      this.domObserver.disconnect();
      this.domObserver = null;
    }
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    if (this._checkRafId) {
      cancelAnimationFrame(this._checkRafId);
      this._checkRafId = null;
    }

    const checkAndMount = () => {
      if (this._destroyed) return;
      const lyricHost = this.findLyricHost();
      const active = this.isLyricsActive(lyricHost);

      if (this.isFullscreen) {
        this.ensureBackgroundLyricFeeder();
        if (this.root.parentElement !== document.body) {
          this.mountStage(document.body);
          if (this.compiledLines.length > 0) this.buildCodeDOM();
        }
        this.root.classList.add("is-fullscreen");
        this.root.style.display = (this.enabled || this.isLockActive) ? "flex" : "none";
        document.body.classList.toggle("cider-ide-lyrics-active", this.enabled);
        if (!this.enabled) document.body.classList.remove("cider-ide-host-active", "cider-ide-lyrics-active");
        if (this.pill && !this.isLockActive) {
          if (this.pill.parentElement !== document.body) document.body.appendChild(this.pill);
          this.pill.classList.add("is-fullscreen");
          this.pill.style.display = "flex";
        }
        if (!this._cursorIdleTimer && !this.root.classList.contains("is-cursor-idle")) {
          this.resetCursorIdleTimer();
        }
      } else if (active && lyricHost) {
        this.clearCursorIdleState();
        if (this.root.parentElement !== lyricHost) {
          this.mountStage(lyricHost);
          if (this.compiledLines.length > 0) this.buildCodeDOM();
        }
        this.root.classList.remove("is-fullscreen");
        this.root.style.display = this.enabled ? "flex" : "none";
        document.body.classList.toggle("cider-ide-lyrics-active", this.enabled);
        if (!this.enabled) {
          document.body.classList.remove("cider-ide-host-active", "cider-ide-lyrics-active");
          lyricHost.classList.remove("cider-ide-host-active");
        }
        if (this.pill) {
          if (this.pill.parentElement !== lyricHost) lyricHost.appendChild(this.pill);
          this.pill.classList.remove("is-fullscreen");
          this.pill.style.display = "flex";
        }
      } else {
        if (this.settingsPanelOpen) this.closeSettingsPanel();
        if (this.root) {
          this.root.style.display = "none";
          if (this.root.parentElement && this.root.parentElement !== document.body) {
            this.root.parentElement.classList.remove("cider-ide-host-active");
          }
        }
        document.body.classList.remove("cider-ide-host-active", "cider-ide-lyrics-active");
        if (this.pill) this.pill.style.display = "none";
      }

      const trackKey = this.getTrackUniqueKey();
      if (trackKey && trackKey !== this.currentTrackId) {
        this.handleTrackChange(trackKey, this.getNowPlayingTrack());
      } else {
        this.scrapeVisibleCiderLyrics(false);
        this.syncActiveLineFromCiderDOM();
        this.refreshCurrentTrackArtwork(false);
      }
      if (this.isRenderActive()) this.resumeRenderLoop();
      else this.pauseRenderLoop();
    };

    const scheduleCheck = () => {
      if (this._destroyed || this._checkRafId) return;
      this._checkRafId = requestAnimationFrame(() => {
        this._checkRafId = null;
        if (!this._destroyed) checkAndMount();
      });
    };

    this.domObserver = new MutationObserver((mutations) => {
      const isRelevant = mutations.some((record) => {
        const target = record.target;
        if (!target) return false;
        if (target === document.body && record.type === "attributes") return false;
        const elem = target.nodeType === 1 ? target : target.parentElement;
        if (!elem) return false;
        if (elem.id === "cider-ide-visualizer-root" || elem.id === "cider-ide-floating-pill") return false;
        if (elem.closest?.("#cider-ide-visualizer-root, #cider-ide-floating-pill")) return false;
        if (record.type === "childList") {
          const isExternal = (n) => n.id !== "cider-ide-visualizer-root" && n.id !== "cider-ide-floating-pill";
          const hasExt = Array.from(record.addedNodes).some(isExternal) || Array.from(record.removedNodes).some(isExternal);
          if (!hasExt && (record.addedNodes.length > 0 || record.removedNodes.length > 0)) return false;
        }
        return true;
      });
      if (isRelevant) scheduleCheck();
    });

    this.domObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"]
    });

    checkAndMount();
    this.scrapeVisibleCiderLyrics(true);
    this.pollInterval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      scheduleCheck();
    }, 500);
  }

  fallbackToNativeLyrics(err = null) {
    if (err) console.warn("[Cider IDE Lyrics] Fallback to native lyrics:", err);
    try {
      if (this.root) this.root.style.display = "none";
      this.settings.cleanFeed = false;
      this.root?.classList.remove("is-clean-feed");
      this.pill?.classList.remove("is-clean-feed");
      document.body.classList.remove("cider-ide-lyrics-active", "cider-ide-host-active", "cider-ide-clean-feed");
      this.findLyricHost()?.classList.remove("cider-ide-host-active");
      this.compiledLines = [];
      this.cachedLineNodes = [];
      if (this.codePlane) this.codePlane.innerHTML = "";
      if (this.defaultVisualSettings && this.settings) {
        Object.assign(this.settings, this.defaultVisualSettings);
        this.syncSettingsPanelInputs();
        this.updatePillFocusState();
        this.applyVisualSettings();
      }
    } catch (fallbackErr) {
      console.error("[Cider IDE Lyrics] Fallback error:", fallbackErr);
    }
  }

  syncWordCursor(timeSec, forceUpdate = false) {
    try {
      if (!this.compiledLines.length) return;
      let activeL = 0;
      for (let i = 0; i < this.compiledLines.length; i++) {
        if (timeSec >= this.compiledLines[i].start) activeL = i;
      }

      // Read scroll geometry before any DOM writes in updateInterludeIndicator
      const activeNode = this.cachedLineNodes[activeL];
      if (activeNode?.row && this.codePlane) {
        this.targetScrollRem = (this.codePlane.offsetHeight / 2) - (activeNode.row.offsetTop + activeNode.row.offsetHeight / 2);
      } else {
        this.targetScrollRem = -Math.max(0, activeL - 1.75) * 42;
      }

      this.updateInterludeIndicator(timeSec, activeL);

      const lineObj = this.compiledLines[activeL];
      let activeWordIdx = -1;
      let cursorTokIdx = 0;
      const typedCounts = [];

      if (lineObj) {
        const beforeLineStart = timeSec < lineObj.start - 0.04;
        if (!beforeLineStart) {
          activeWordIdx = 0;
          for (let w = 0; w < lineObj.wordTimings.length; w++) {
            if (timeSec >= lineObj.wordTimings[w].start) activeWordIdx = w;
          }
        }

        lineObj.tokens.forEach((tok, tIdx) => {
          let count = 0;
          if (!beforeLineStart) {
            if (tok.wordIndex < activeWordIdx) {
              count = tok.text.length;
            } else if (tok.wordIndex === activeWordIdx) {
              const raw = this.computeTokenTypedChars(tok, timeSec);
              count = tok.isWord ? Math.max(1, raw) : raw;
            }
          }
          typedCounts.push(count);
          if (count > 0) cursorTokIdx = tIdx;
        });
      }

      const revealMode = normalizeRevealMode(this.settings.lyricRevealMode);
      const lineDoneFlag = lineObj && timeSec > lineObj.end + 0.35 ? 1 : 0;
      const am = this.getAppleMusicStore();
      const mk = window.MusicKit?.getInstance?.();
      const pausedFlag = ((am && am.isPlaying === false) || (mk && mk.isPlaying === false)) ? 1 : 0;
      const typingSig = `${revealMode}:${activeL}:${activeWordIdx}:${cursorTokIdx}:${lineDoneFlag}:${pausedFlag}:${typedCounts.join(",")}`;

      if (!forceUpdate && typingSig === this._lastTypingSig) {
        this.updateWordTrackingPan(timeSec);
        return;
      }

      this.audioState.bassPulse = Math.max(
        this.audioState.bassPulse,
        (activeL !== this.activeLineIndex || activeWordIdx !== this.activeWordIndex) ? 0.55 : 0.22
      );

      this._lastTypingSig = typingSig;
      this.activeLineIndex = activeL;
      this.activeTokenIndex = cursorTokIdx;
      this.activeWordIndex = activeWordIdx;
      this.activeTypedCounts = typedCounts;
      this.updateTokenVisuals(timeSec);
      this.updateKineticWordStage(lineObj, activeL, activeWordIdx, forceUpdate, timeSec);
    } catch (err) {
      this.fallbackToNativeLyrics(err);
    }
  }

  updateTokenVisuals(timeSec = this.getSyncAdjustedTime(this.currentTime)) {
    try {
      if (!this.cachedLineNodes.length) return;
      const activeL = Math.max(0, this.activeLineIndex);
      const cursorT = Math.max(0, this.activeTokenIndex);
      const activeW = this.activeWordIndex ?? 0;
      const typedCounts = this.activeTypedCounts || [];
      const dofMult = this.settings.linuxLowSpecMode ? this.settings.dofStrength * 0.35 : this.settings.dofStrength;
      const isCompact = this._isCompact ?? Boolean(this.root?.classList?.contains("is-compact"));
      const isChroma = isChromaBackdrop(this.settings.backdropMode);
      const activeLineOnly = Boolean(this.settings.activeLineOnly);
      const isTypewriter = normalizeRevealMode(this.settings.lyricRevealMode) === "typewriter";
      const glow = typeof this.settings.glowIntensity === "number" ? this.settings.glowIntensity : 1.0;
      const actBlur = (14 * glow).toFixed(1);
      const spkBlur = (8 * glow).toFixed(1);
      const methodColor = this.palette.method;

      this.root?.classList.toggle("is-typewriter", isTypewriter);
      this.codePlane?.classList.toggle("is-typewriter", isTypewriter);

      const activeLineObj = this.compiledLines[activeL];
      const lineFinishedHolding = Boolean(activeLineObj && timeSec > activeLineObj.end + 0.35);
      const am = this.getAppleMusicStore();
      const mk = window.MusicKit?.getInstance?.();
      const explicitlyPaused = Boolean((am && am.isPlaying === false) || (mk && mk.isPlaying === false));

      let isSpeakingNow = false;
      if (activeLineObj && activeL >= 0 && !lineFinishedHolding && timeSec >= activeLineObj.start - 0.08 && timeSec <= activeLineObj.end + 0.35) {
        const curTok = this.activeTokenIndex >= 0 ? activeLineObj.tokens[this.activeTokenIndex] : null;
        if (curTok) {
          const wordEnd = curTok.holdEndTime ?? curTok.endTime ?? (curTok.time + 0.35);
          if (timeSec >= curTok.time - 0.08 && timeSec <= wordEnd + 0.22) isSpeakingNow = true;
        } else {
          isSpeakingNow = true;
        }
      }
      this.isCurrentlySpeaking = isSpeakingNow;
      this.activeVocalWordEl = null;
      if (!isSpeakingNow && (this.settings.wordTrackingMode === "stable" || this.settings.wordTracking === false)) {
        this.targetPanX = 0;
        this.sustainedPanX = 0;
      }

      const bounceTokensToRestart = [];
      const caretBatchTargets = [];

      for (let lIdx = 0; lIdx < this.cachedLineNodes.length; lIdx++) {
        const lineNode = this.cachedLineNodes[lIdx];
        const { row, tokenSpans, clusters } = lineNode;
        const lineDist = Math.abs(lIdx - activeL);
        const isPastLine = lIdx < activeL;
        const isActiveLine = lIdx === activeL;
        const isFutureLine = lIdx > activeL;
        const role = isActiveLine ? "active" : (isPastLine ? "past" : "future");

        const isNear1 = !isActiveLine && lineDist === 1;
        const isNear2 = !isActiveLine && lineDist === 2;
        const isFarLine = !isActiveLine && lineDist >= 3;

        row.classList.toggle("is-past-line", isPastLine);
        row.classList.toggle("is-active-line", isActiveLine);
        row.classList.toggle("is-future-line", isFutureLine);
        row.classList.toggle("is-near-1", isNear1);
        row.classList.toggle("is-near-2", isNear2);
        row.classList.toggle("is-far-line", isFarLine);

        const hideLine = isFutureLine || (activeLineOnly && !isActiveLine);
        if (lineNode.lastHideState !== hideLine) {
          lineNode.lastHideState = hideLine;
          if (hideLine) {
            row.style.opacity = "0";
            row.style.visibility = "hidden";
            row.style.pointerEvents = "none";
          } else {
            row.style.visibility = "visible";
            row.style.pointerEvents = "auto";
            row.style.opacity = "1";
          }
        }

        let rawBlur = 0;
        if (!hideLine && !isCompact && !isChroma && isPastLine && dofMult > 0) {
          if (isNear1) rawBlur = Math.min(2.5, 0.75 * dofMult);
          else if (isNear2) rawBlur = Math.min(4.5, 1.85 * dofMult);
          else rawBlur = Math.min(8.0, (2.4 + (lineDist - 2) * 0.85) * dofMult);
        }
        const nextBlurStr = rawBlur > 0.15 ? `blur(${Math.min(8.0, rawBlur).toFixed(2)}px)` : "none";
        if (nextBlurStr !== lineNode.lastBlurStr) {
          row.style.filter = nextBlurStr;
          lineNode.lastBlurStr = nextBlurStr;
        }

        const chromaOffset = (isCompact || isChroma)
          ? 0
          : (lineDist > 1 ? (lineDist - 1) * 0.55 : 0) * this.settings.chromaStrength;

        const styleKey = role === "past"
          ? `p:${isChroma ? 1 : 0}:${chromaOffset.toFixed(1)}:${methodColor}`
          : (role === "future" ? `f:${isTypewriter ? 1 : 0}` : "");

        // Skip rewriting past/future tokens & clusters when neither role nor visual key changed
        if (!isActiveLine && lineNode.lastRole === role && lineNode.lastStyleKey === styleKey) {
          continue;
        }
        lineNode.lastRole = role;
        lineNode.lastStyleKey = styleKey;

        const tokenWrap = lineNode.tokenWrap;
        let twCaretEl = lineNode.twCaretEl;
        let caretAnchorTok = null;
        let caretPct = 100;

        if (isPastLine) {
          const shadow = isChroma
            ? "0 1px 2px rgba(0, 0, 0, 0.85)"
            : (chromaOffset > 0.35
                ? `${chromaOffset.toFixed(1)}px 0px 1px ${methodColor}, -${chromaOffset.toFixed(1)}px 0px 1px rgba(0, 230, 255, 0.65)`
                : "0 1px 4px rgba(0, 0, 0, 0.85)");

          for (let tIdx = 0; tIdx < tokenSpans.length; tIdx++) {
            const tokenEntry = tokenSpans[tIdx];
            const tokEl = tokenEntry.el;
            this.setTokenSplitText(tokenEntry, tokenEntry.tok.text.length);
            tokEl.classList.remove("active-word", "spoken-word", "is-sung", "is-upcoming", "is-typing", "is-untyped", "is-untyped-token", "is-typing-token", "is-typed-token");
            tokEl.style.removeProperty("--type-pct");
            tokEl.style.visibility = "";
            tokEl.style.opacity = "0.95";
            tokEl.style.textShadow = shadow;
          }
          for (let c = 0; c < clusters.length; c++) {
            const clusterEl = clusters[c];
            clusterEl.classList.remove("is-untyped-cluster");
            clusterEl.style.display = "inline-flex";
            clusterEl.style.visibility = "visible";
          }
          twCaretEl?.classList.remove("is-visible", "is-typing-solid");
          continue;
        }

        if (isFutureLine) {
          for (let tIdx = 0; tIdx < tokenSpans.length; tIdx++) {
            const tokenEntry = tokenSpans[tIdx];
            const tokEl = tokenEntry.el;
            this.setTokenSplitText(tokenEntry, 0);
            tokEl.classList.remove("active-word", "spoken-word", "is-sung", "is-upcoming", "is-typing");
            tokEl.classList.toggle("is-untyped", isTypewriter);
            tokEl.style.removeProperty("--type-pct");
            tokEl.style.opacity = "0";
            tokEl.style.display = "none";
          }
          for (let c = 0; c < clusters.length; c++) {
            const clusterEl = clusters[c];
            clusterEl.classList.add("is-untyped-cluster");
            clusterEl.style.display = "none";
            clusterEl.style.visibility = "hidden";
          }
          twCaretEl?.classList.remove("is-visible", "is-typing-solid");
          continue;
        }

        // Active line
        let totalTyped = 0;
        for (let tIdx = 0; tIdx < tokenSpans.length; tIdx++) {
          const tokenEntry = tokenSpans[tIdx];
          const { el: tokEl, tok } = tokenEntry;
          const count = typeof typedCounts[tIdx] === "number"
            ? typedCounts[tIdx]
            : (tIdx <= cursorT ? tok.text.length : 0);
          totalTyped += count;

          const isCurrentVocalWord = tok.isWord && tok.wordIndex === activeW && !lineFinishedHolding;
          const isSpokenWord = tok.isWord && (tok.wordIndex < activeW || (tok.wordIndex === activeW && lineFinishedHolding));
          const isSungToken = !isCurrentVocalWord && (isSpokenWord || (!tok.isWord && activeW >= 0 && (tok.wordIndex < activeW || lineFinishedHolding)));
          const isUpcomingToken = !isCurrentVocalWord && !isSungToken && (activeW < 0 || tok.wordIndex > activeW || count === 0);

          if (isTypewriter) {
            if (tokenEntry.typedSpan.textContent !== tok.text || tokenEntry.untypedSpan.textContent !== "") {
              tokenEntry.typedSpan.textContent = tok.text;
              tokenEntry.untypedSpan.textContent = "";
            }
            tokenEntry.lastTypedCount = tok.text.length;
            tokenEntry.lastKeepLayout = false;
            tokEl.classList.remove("is-sung", "is-upcoming");
            tokEl.style.display = "inline-block";

            const fullLen = Math.max(1, tok.text.length);
            if (count <= 0) {
              tokEl.classList.add("is-untyped", "is-untyped-token");
              tokEl.classList.remove("is-typing", "is-typing-token", "is-typed-token");
              tokEl.style.removeProperty("--type-pct");
              tokEl.style.visibility = "hidden";
              tokEl.style.opacity = "0";
            } else if (count < fullLen || (isCurrentVocalWord && timeSec < (tok.endTime ?? tok.time))) {
              const pct = Math.min(100, Math.max(0, (count / fullLen) * 100));
              tokEl.classList.remove("is-untyped", "is-untyped-token", "is-typed-token");
              tokEl.classList.add("is-typing", "is-typing-token");
              tokEl.style.setProperty("--type-pct", `${pct.toFixed(1)}%`);
              tokEl.style.visibility = "visible";
              tokEl.style.opacity = "1.0";
              caretAnchorTok = tokEl;
              caretPct = pct;
            } else {
              tokEl.classList.remove("is-untyped", "is-untyped-token", "is-typing", "is-typing-token");
              tokEl.classList.add("is-typed-token");
              tokEl.style.removeProperty("--type-pct");
              tokEl.style.visibility = "visible";
              tokEl.style.opacity = "1.0";
              caretAnchorTok = tokEl;
              caretPct = 100;
            }
          } else {
            tokEl.classList.remove("is-typing", "is-untyped", "is-untyped-token", "is-typing-token", "is-typed-token");
            tokEl.style.removeProperty("--type-pct");
            tokEl.style.visibility = "";
            this.setTokenSplitText(tokenEntry, count, true);
            tokEl.style.opacity = "1.0";
            tokEl.classList.toggle("is-sung", isSungToken);
            tokEl.classList.toggle("is-upcoming", isUpcomingToken);
          }

          const wasActive = tokEl.classList.contains("active-word");
          tokEl.classList.toggle("active-word", isCurrentVocalWord);
          tokEl.classList.toggle("spoken-word", isSpokenWord);

          if (isCurrentVocalWord) {
            this.activeVocalWordEl = tokEl;
            if (!wasActive && this.settings.beatBounce) {
              tokEl.classList.remove("is-word-bounce");
              bounceTokensToRestart.push(tokEl);
              this.audioState.bassPulse = Math.max(this.audioState.bassPulse, 0.75);
            }
          } else {
            tokEl.classList.remove("is-word-bounce");
          }

          if (isChroma) {
            tokEl.style.textShadow = "0 1px 2px rgba(0, 0, 0, 0.85)";
          } else if (isCurrentVocalWord) {
            tokEl.style.textShadow = `0 0 ${actBlur}px ${methodColor}, 0 1px 4px rgba(0, 0, 0, 0.95)`;
          } else if (isSpokenWord) {
            tokEl.style.textShadow = `0 0 ${spkBlur}px ${methodColor}55, 0 1px 3px rgba(0, 0, 0, 0.9)`;
          } else {
            tokEl.style.textShadow = "0 1px 3px rgba(0, 0, 0, 0.9)";
          }

          if (!isTypewriter && tIdx === cursorT && this.cursor && count > 0) {
            tokEl.after(this.cursor);
          }
        }

        for (let c = 0; c < clusters.length; c++) {
          const clusterEl = clusters[c];
          const wIdx = Number(clusterEl.dataset.wordIndex || 0);
          const isClusterVisible = wIdx <= activeW && activeW >= 0;
          clusterEl.classList.toggle("is-untyped-cluster", !isClusterVisible);
          clusterEl.style.display = "inline-flex";
          clusterEl.style.visibility = isClusterVisible ? "visible" : "hidden";
        }

        if (tokenWrap) {
          if (isTypewriter) {
            const anchor = caretAnchorTok || tokenSpans[0]?.el || null;
            const pctForCaret = caretAnchorTok ? caretPct : 0;
            if (anchor) {
              if (!twCaretEl) {
                twCaretEl = document.createElement("span");
                twCaretEl.className = "cider-tw-caret tw-caret";
                twCaretEl.setAttribute("aria-hidden", "true");
                tokenWrap.appendChild(twCaretEl);
                lineNode.twCaretEl = twCaretEl;
              }
              caretBatchTargets.push({
                twCaretEl,
                anchor,
                tokenWrap,
                pctForCaret,
                isRtlLine: row.classList.contains("is-rtl"),
                isCaretSolid: Boolean(isSpeakingNow && activeW >= 0 && !lineFinishedHolding && !explicitlyPaused)
              });
            } else {
              twCaretEl?.classList.remove("is-visible", "is-typing-solid");
            }
          } else {
            twCaretEl?.classList.remove("is-visible", "is-typing-solid");
            if (this.cursor && totalTyped === 0) tokenWrap.prepend(this.cursor);
          }
        }
      }

      if (bounceTokensToRestart.length > 0) {
        void this.codePlane?.offsetWidth;
        bounceTokensToRestart.forEach((el) => el.classList.add("is-word-bounce"));
      }

      if (caretBatchTargets.length > 0) {
        const measurements = caretBatchTargets.map((item) => ({
          item,
          pos: this.getOffsetInContainer(item.anchor, item.tokenWrap),
          anchorW: item.anchor.offsetWidth || 0,
          anchorH: item.anchor.offsetHeight || 24
        }));
        for (const { item, pos, anchorW, anchorH } of measurements) {
          const frac = Math.max(0, Math.min(1, item.pctForCaret / 100));
          const cx = item.isRtlLine ? pos.left + anchorW * (1 - frac) - 2 : pos.left + anchorW * frac + 2;
          item.twCaretEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${(pos.top + 2).toFixed(1)}px, 0)`;
          item.twCaretEl.style.height = `${Math.max(16, anchorH - 4).toFixed(1)}px`;
          item.twCaretEl.classList.add("is-visible");
          item.twCaretEl.classList.toggle("is-typing-solid", item.isCaretSolid);
        }
      }

      this.updateWordTrackingPan(timeSec);
    } catch (err) {
      this.fallbackToNativeLyrics(err);
    }
  }

  getOffsetInPlane(el) {
    let left = 0;
    let top = 0;
    let cur = el;
    while (cur && cur !== this.codePlane) {
      left += cur.offsetLeft || 0;
      top += cur.offsetTop || 0;
      cur = cur.offsetParent;
    }
    return { left, top };
  }

  getOffsetLeftInPlane(el) {
    return this.getOffsetInPlane(el).left;
  }

  getOffsetTopInPlane(el) {
    return this.getOffsetInPlane(el).top;
  }

  getOffsetInContainer(el, container) {
    let left = 0;
    let top = 0;
    let cur = el;
    while (cur && cur !== container) {
      left += cur.offsetLeft || 0;
      top += cur.offsetTop || 0;
      cur = cur.offsetParent;
      if (!cur || cur === document.body) break;
    }
    return { left, top };
  }

  updateWordTrackingPan(timeSec) {
    const activeL = Math.max(0, this.activeLineIndex);
    const activeW = this.activeWordIndex ?? -1;
    const activeLineObj = this.compiledLines[activeL];
    const activeNode = this.cachedLineNodes[activeL];
    const row = activeNode?.row;
    const tokenWrap = activeNode?.tokenWrap;
    const wordEl = this.activeVocalWordEl;

    const clusterEl = wordEl
      ? (wordEl.parentElement?.classList?.contains("cider-word-cluster")
          ? wordEl.parentElement
          : (wordEl.closest(".cider-word-cluster") || wordEl))
      : null;

    let clusterPos = null;
    if (row && this.codePlane && this.codePlane.offsetHeight > 0 && clusterEl && wordEl.offsetHeight > 0) {
      const subH = clusterEl.offsetHeight || wordEl.offsetHeight || 0;
      if (subH > 0) {
        clusterPos = this.getOffsetInPlane(clusterEl);
        this.targetScrollRem = (this.codePlane.offsetHeight / 2) - (clusterPos.top + subH / 2);
      }
    }

    if (!this.settings.dynamicWordZoom || this.settings.wordTracking === false || this.settings.wordTrackingMode === "stable") {
      this.targetPanX = 0;
      return;
    }

    if (!this.isCurrentlySpeaking || !activeLineObj || !row || !tokenWrap || !clusterEl || !this.codePlane || activeW < 0) {
      this.targetPanX = 0;
      return;
    }

    const planeWidth = this.codePlane.clientWidth || this.codePlane.offsetWidth || window.innerWidth || 1200;
    if (planeWidth <= 0) {
      this.targetPanX = 0;
      return;
    }

    const { left: wordLeft, top: wordTop } = clusterPos || this.getOffsetInPlane(clusterEl);
    const wordW = clusterEl.offsetWidth || wordEl.offsetWidth || 0;

    let wordProgress = 0;
    const wt = activeLineObj.wordTimings?.[activeW];
    if (wt && typeof wt.start === "number") {
      const wEnd = wt.end || wt.typeEnd || (wt.start + 0.4);
      wordProgress = Math.max(0, Math.min(1, (timeSec - wt.start) / Math.max(0.12, wEnd - wt.start)));
    } else {
      const lineDur = Math.max(0.5, (activeLineObj.end ?? 1) - (activeLineObj.start ?? 0));
      const lineProg = Math.max(0, Math.min(1, (timeSec - (activeLineObj.start ?? 0)) / lineDur));
      const numWords = Math.max(1, activeLineObj.wordTimings?.length || 1);
      wordProgress = Math.max(0, Math.min(1, lineProg * numWords - activeW));
    }

    const edgeX = this.isRtlSong ? wordLeft + (1 - wordProgress) * wordW : wordLeft + wordProgress * wordW;
    let focusX = edgeX;

    if (this.settings.wordTrackingMode === "anticipate") {
      const clusters = activeNode.clusters?.length ? activeNode.clusters : activeNode.tokenSpans.map((t) => t.el);
      const curIdx = clusters.indexOf(clusterEl);
      if (curIdx >= 0 && curIdx + 1 < clusters.length) {
        const nextEl = clusters[curIdx + 1];
        const nextPos = this.getOffsetInPlane(nextEl);
        if (Math.abs(nextPos.top - wordTop) <= 10) {
          const nextWordCenterX = nextPos.left + (nextEl.offsetWidth || 0) / 2;
          const t = Math.max(0, Math.min(1, (wordProgress - 0.35) / 0.6));
          focusX = edgeX + (nextWordCenterX - edgeX) * (t * t * (3 - 2 * t));
        }
      }
    }

    const zoomScale = typeof this.settings.wordZoomScale === "number" ? this.settings.wordZoomScale : 1.25;
    const panGain = Math.min(0.85, 0.35 + Math.max(0.05, zoomScale - 1.0) * 1.2);
    const maxPan = Math.min(380, (window.innerWidth || 1200) * 0.28);
    let clampedPan = Math.max(-maxPan, Math.min(maxPan, -(focusX - planeWidth / 2) * panGain));

    const wrappedToNewSubLine = this._trackedVisualTop !== undefined && Math.abs(wordTop - this._trackedVisualTop) > 10;
    if (this._trackedLineIdx !== activeL || wrappedToNewSubLine || Math.abs(timeSec - (this._lastTrackTimeSec ?? timeSec)) > 2.0) {
      this._trackedLineIdx = activeL;
      this._trackedVisualTop = wordTop;
      this._lineMinPanX = Infinity;
      this._lineMaxPanX = -Infinity;
    }
    this._lastTrackTimeSec = timeSec;

    if (this.isRtlSong) {
      if (clampedPan < (this._lineMaxPanX ?? -Infinity)) clampedPan = this._lineMaxPanX;
      else this._lineMaxPanX = clampedPan;
    } else {
      if (clampedPan > (this._lineMinPanX ?? Infinity)) clampedPan = this._lineMinPanX;
      else this._lineMinPanX = clampedPan;
    }

    this.targetPanX = clampedPan;
    this.lastSpokenTimestamp = performance.now();
    this.sustainedPanX = this.targetPanX;
  }

  isRenderActive() {
    if (this._destroyed) return false;
    if (typeof document !== "undefined" && document.hidden) return false;
    return Boolean((this.enabled || this.isLockActive) && this.canvas && this.ctx && this.root && this.root.style.display !== "none");
  }

  pauseRenderLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  resumeRenderLoop() {
    if (this._destroyed || this.rafId || !this._renderCallback || !this.isRenderActive()) return;
    this._lastRenderTime = performance.now();
    this.rafId = requestAnimationFrame(this._renderCallback);
  }

  destroy() {
    this._destroyed = true;
    this.pauseRenderLoop();

    this._resizeObserver?.disconnect();
    this._resizeObserver = null;
    this.domObserver?.disconnect();
    this.domObserver = null;

    for (const k of ["pollInterval", "_idleCheckTimer", "_lockClockTimer", "_screensaverClockTimer"]) {
      if (this[k]) { clearInterval(this[k]); this[k] = null; }
    }
    if (this._checkRafId) { cancelAnimationFrame(this._checkRafId); this._checkRafId = null; }
    if (Array.isArray(this._trackPollTimers)) {
      this._trackPollTimers.forEach((id) => clearTimeout(id));
      this._trackPollTimers = [];
    }
    for (const k of ["_mkScrapeTimer", "_attachMkTimeout", "_syncHudTimer", "_settingsToastTimer", "_lyricStatusTimer"]) {
      if (this[k]) { clearTimeout(this[k]); this[k] = null; }
    }

    if (this.canvas) { this.canvas.width = 0; this.canvas.height = 0; }
    if (this.grainCanvas) { this.grainCanvas.width = 0; this.grainCanvas.height = 0; }
    this.cachedGrainPattern = null;
    this._cachedBgGlow = null;
    this._paletteCache?.clear();
    this.cachedLineNodes = [];
    this.compiledLines = [];
    this._activeKineticChunkEl = null;
    this._activeKineticTokEls = [];
    this._dockRefs = null;
    this._showcaseRefs = null;
    this._pillRefs = null;
    this._lockRefs = null;
    this.invalidateStoreCache();
    this.clearCursorIdleState();

    if (this._mkInstance) {
      try {
        if (this._mkNowPlayingHandler) this._mkInstance.removeEventListener?.("nowPlayingItemDidChange", this._mkNowPlayingHandler);
        if (this._mkPlaybackTimeHandler) this._mkInstance.removeEventListener?.("playbackTimeDidChange", this._mkPlaybackTimeHandler);
      } catch {}
      this._mkInstance = null;
      this._mkNowPlayingHandler = null;
      this._mkPlaybackTimeHandler = null;
      this._mkBound = false;
    }

    if (this.resizeHandler) { window.removeEventListener("resize", this.resizeHandler); this.resizeHandler = null; }
    if (this._keydownHandler) { window.removeEventListener("keydown", this._keydownHandler); this._keydownHandler = null; }
    if (this._nowPlayingHandler) { window.removeEventListener("cider:NowPlayingItemDidChange", this._nowPlayingHandler); this._nowPlayingHandler = null; }
    if (this._idleActivityHandler) {
      for (const evt of ["mousemove", "mousedown", "pointerdown", "touchstart", "wheel", "keydown"]) {
        window.removeEventListener(evt, this._idleActivityHandler);
      }
      this._idleActivityHandler = null;
    }
    if (this._visibilityChangeHandler && typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this._visibilityChangeHandler);
      this._visibilityChangeHandler = null;
    }

    if (this.root?.parentElement && this.root.parentElement !== document.body) {
      this.root.parentElement.classList.remove("cider-ide-host-active");
    }
    if (typeof document !== "undefined") {
      document.body.classList.remove("cider-ide-host-active", "cider-ide-lyrics-active", "cider-ide-screensaver-active", "cider-ide-clean-feed");
      document.getElementById("cider-ide-bg-lyric-feeder")?.remove();
    }

    this.root?.remove();
    this.pill?.remove();
    this.settingsBackdrop?.remove();
    this.settingsPanel?.remove();
    this.commandPaletteBackdrop?.remove();
    this.commandPaletteEl?.remove();
    this.lockOverlay?.remove();
    this.screensaverClock?.remove();

    if (typeof window !== "undefined" && window.__CIDER_IDE_LYRICS_ACTIVE__ === this) {
      delete window.__CIDER_IDE_LYRICS_ACTIVE__;
    }
  }

  startRenderLoop() {
    this._lastRenderTime = performance.now();
    let frameCount = 0;
    const render = (now) => {
      if (!this.isRenderActive()) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.1, (now - this._lastRenderTime) / 1000);
      this._lastRenderTime = now;
      frameCount++;

      const am = this.getAppleMusicStore();
      const mk = window.MusicKit?.getInstance?.();
      const np = this.getNowPlayingTrack();
      const trackId = this.getTrackUniqueKey(np);
      if (trackId && trackId !== this.currentTrackId) this.handleTrackChange(trackId, np);

      if (frameCount % 3 === 0) this.syncActiveLineFromCiderDOM();

      let rawAudioTime = null;
      const audioEl = am?.player?.audio;
      if (audioEl && typeof audioEl.currentTime === "number" && audioEl.currentTime > 0) {
        rawAudioTime = audioEl.currentTime;
      } else if (am && typeof am.currentTime === "number") {
        rawAudioTime = am.currentTime;
      } else if (mk && typeof mk.currentPlaybackTime === "number") {
        rawAudioTime = mk.currentPlaybackTime;
      }

      const playingNow = am ? !!am.isPlaying : (mk ? !!mk.isPlaying : true);
      this.isPlaying = playingNow;
      this.root?.classList.toggle("is-playback-paused", !playingNow);

      if (typeof rawAudioTime === "number") {
        const rawChanged = rawAudioTime !== this._lastRawAudioTime;
        this._lastRawAudioTime = rawAudioTime;
        if (!playingNow) {
          this.currentTime = rawAudioTime;
        } else {
          this.currentTime += dt;
          const drift = rawAudioTime - this.currentTime;
          if (Math.abs(drift) > 0.35) this.currentTime = rawAudioTime;
          else if (rawChanged) this.currentTime += drift * 0.45;
        }
      } else if (!am && !mk) {
        this.currentTime += dt * 0.85;
      }

      const hasRealTimes = this.compiledLines[0]?.hasRealTimestamp;
      if (!hasRealTimes && typeof this.domSyncedTime === "number") {
        if (this.isPlaying && typeof this.lastDomActiveIdx === "number") {
          const activeCL = this.compiledLines[this.lastDomActiveIdx];
          if (activeCL) this.domSyncedTime = Math.min(activeCL.end - 0.02, this.domSyncedTime + dt * 0.85);
        }
        this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime));
      } else {
        this.syncWordCursor(this.getSyncAdjustedTime(this.currentTime));
      }

      if (frameCount % 6 === 0) this.updatePlayerDockUI();

      this.currentScrollRem += (this.targetScrollRem - this.currentScrollRem) * (1 - Math.exp(-10.5 * dt));

      if (this.settings.beatBounce && this.isPlaying && this.isCurrentlySpeaking) {
        const beatPhase = (this.currentTime % 0.5) / 0.5;
        if (beatPhase < 0.08 && (!this._lastBeatFired || Math.abs(this.currentTime - this._lastBeatFired) > 0.25)) {
          this._lastBeatFired = this.currentTime;
          this.audioState.bassPulse = Math.max(this.audioState.bassPulse, 0.42);
        }
      }

      if (this.codePlane) {
        const isCompact = this._isCompact ?? this.root.classList.contains("is-compact");
        let nextPlaneTransform;
        if (isCompact) {
          this.currentCameraZoom = 1.0;
          this.currentPanX = 0;
          this.targetPanX = 0;
          nextPlaneTransform = `translateY(${this.currentScrollRem.toFixed(1)}px)`;
        } else {
          const rotX = this.settings.rotX ?? 14;
          const rotY = this.settings.rotY ?? -12;
          const rotZ = this.settings.rotZ ?? -4;
          const targetZoom = (this.settings.dynamicWordZoom && this.isCurrentlySpeaking)
            ? (typeof this.settings.wordZoomScale === "number" ? this.settings.wordZoomScale : 1.25)
            : 1.0;
          const zoomAlpha = 1 - Math.exp(-(this.isCurrentlySpeaking ? 5.3 : 2.8) * dt);
          this.currentCameraZoom = (this.currentCameraZoom ?? 1.0) + (targetZoom - (this.currentCameraZoom ?? 1.0)) * zoomAlpha;
          this.root.classList.toggle("is-vocal-zoomed", this.currentCameraZoom > 1.05);

          let targetX = 0;
          const trackingEnabled = this.settings.dynamicWordZoom && this.settings.wordTracking !== false && this.settings.wordTrackingMode !== "stable";
          if (trackingEnabled) {
            if (this.isCurrentlySpeaking) targetX = this.targetPanX ?? 0;
            else if (now - (this.lastSpokenTimestamp || 0) < 1000) targetX = this.sustainedPanX ?? 0;
          } else {
            this.sustainedPanX = 0;
            this.currentPanX = 0;
          }
          const panAlpha = 1 - Math.exp(-((!this.isCurrentlySpeaking && targetX === 0) ? 1.5 : 4.5) * dt);
          this.currentPanX = (this.currentPanX ?? 0) + (targetX - (this.currentPanX ?? 0)) * panAlpha;
          if (!trackingEnabled) this.currentPanX = 0;
          const maxPan = Math.min(380, (window.innerWidth || 1200) * 0.28);
          this.currentPanX = Math.max(-maxPan, Math.min(maxPan, this.currentPanX));

          const bounceMult = typeof this.settings.bounceIntensity === "number" ? this.settings.bounceIntensity : 1.2;
          const bounceZ = this.settings.beatBounce ? this.audioState.bassPulse * 16 * bounceMult : 0;
          const bounceScale = this.settings.beatBounce ? this.audioState.bassPulse * 0.024 * bounceMult : 0;
          const effectiveRotY = this.isRtlSong ? -rotY : rotY;

          nextPlaneTransform = `translate3d(${this.currentPanX.toFixed(1)}px, ${this.currentScrollRem.toFixed(1)}px, 0px) rotateX(${rotX.toFixed(1)}deg) rotateY(${effectiveRotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) translateZ(${bounceZ.toFixed(1)}px) scale(${(this.currentCameraZoom + bounceScale).toFixed(3)})`;
        }
        if (nextPlaneTransform !== this._lastPlaneTransformStr) {
          this.codePlane.style.transform = nextPlaneTransform;
          this._lastPlaneTransformStr = nextPlaneTransform;
        }
      }

      const isCompactCanvas = this._isCompact ?? this.root?.classList?.contains("is-compact");
      if (isCompactCanvas || this.isLockActive) this.audioState.bassPulse *= 0.92;
      else this.drawVisualizerCanvas(now, dt);

      if (this.isRenderActive()) this.rafId = requestAnimationFrame(render);
      else this.rafId = null;
    };

    this._renderCallback = render;
    if (!this._visibilityChangeHandler && typeof document !== "undefined") {
      this._visibilityChangeHandler = () => {
        if (document.hidden) this.pauseRenderLoop();
        else this.resumeRenderLoop();
      };
      document.addEventListener("visibilitychange", this._visibilityChangeHandler);
    }
    this.resumeRenderLoop();
  }
}

Object.assign(
  CiderIDELyricsEngine.prototype,
  storesMethods,
  paletteMethods,
  lyricsMethods,
  stageMethods,
  controlsMethods
);

let _pluginSetupInvoked = false;
let _autoBootTimerId = null;

const pluginContext = {
  name: "Cider IDE Lyrics",
  identifier: "sh.cider.ide-lyric-visualizer",
  description: "Synchronized lyrics visualizer styled as code syntax with 3D perspective, background waves, and screensaver mode.",
  version: PLUGIN_VERSION,
  pluginKitVersion: "1.0.0",
  author: "Mehdito-2005",
  repo: "https://github.com/Mehdito-2005/cider-ide-lyrics",
  setup() {
    _pluginSetupInvoked = true;
    if (_autoBootTimerId !== null) {
      clearTimeout(_autoBootTimerId);
      _autoBootTimerId = null;
    }
    const engine = new CiderIDELyricsEngine();
    engine.onReady();
    return engine;
  }
};

_autoBootTimerId = setTimeout(() => {
  _autoBootTimerId = null;
  if (!_pluginSetupInvoked && !window.__CIDER_IDE_LYRICS_ACTIVE__ && typeof document !== "undefined") {
    pluginContext.setup();
  }
}, 500);

export default pluginContext;
