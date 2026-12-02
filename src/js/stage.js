import {
  EDIT_FRAME_RATIO_MAP,
  LOCK_ART_FALLBACK_URI,
  SVG_ICONS,
  isSolidBackdrop,
  normalizeBackdropMode,
  normalizeFontFamily,
  normalizeFrameRatio,
  normalizeKineticMode,
  normalizeKineticSpeed,
  normalizeLyricContrast,
  normalizeNeonBorder,
  normalizeNeonBorderStyle,
  normalizeNeonColorMode,
  normalizeStageLayout,
  normalizeWaveStyle,
  resolveArtworkUrls
} from "./constants.js";

const WAVE_WIDTHS = [1.3, 1.6, 1.2, 1.5, 1.3];

export const stageMethods = {
  initGrainPattern() {
    this.grainCanvas = document.createElement("canvas");
    this.grainCanvas.width = 180;
    this.grainCanvas.height = 180;
    const gctx = this.grainCanvas.getContext("2d");
    const imgData = gctx.createImageData(180, 180);
    const buf = imgData.data;
    for (let i = 0; i < buf.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      buf[i] = v;
      buf[i + 1] = (v * 0.85) | 0;
      buf[i + 2] = v;
      buf[i + 3] = 255;
    }
    gctx.putImageData(imgData, 0, 0);
  },

  ensureBackgroundLyricFeeder() {
    if (this._bgLyricFeederMounted) return;
    if (document.querySelector(".lyric-view-wrapper, .lyric-view, .clp-line, .lyric-line")) return;

    const renderComp = window.__PLUGINSYS__?.App?.RenderComponent;
    if (typeof renderComp === "function") {
      try {
        const holder = document.createElement("div");
        holder.id = "cider-ide-bg-lyric-feeder";
        holder.style.cssText =
          "position:fixed;left:-9999px;top:0;width:320px;height:320px;opacity:0;pointer-events:none;overflow:hidden;z-index:-1;";
        document.body.appendChild(holder);
        this._bgLyricFeederMounted = true;
        renderComp({ component: "LyricView", element: holder, props: {} });
      } catch {}
    }
  },

  mountStage(hostContainer = null) {
    if (!this.root) {
      this.root = document.createElement("div");
      this.root.id = "cider-ide-visualizer-root";

      this.customBgEl = document.createElement("div");
      this.customBgEl.className = "cider-ide-custom-bg";
      this.customBgEl.setAttribute("aria-hidden", "true");
      this.customBgImg = document.createElement("img");
      this.customBgImg.className = "cider-ide-custom-bg-img";
      this.customBgImg.alt = "";
      this.customBgVideo = document.createElement("video");
      this.customBgVideo.className = "cider-ide-custom-bg-video";
      this.customBgVideo.autoplay = true;
      this.customBgVideo.loop = true;
      this.customBgVideo.muted = true;
      this.customBgVideo.playsInline = true;
      this.customBgEl.append(this.customBgImg, this.customBgVideo);
      this.root.appendChild(this.customBgEl);

      this.canvas = document.createElement("canvas");
      this.canvas.id = "cider-ide-wave-canvas";
      this.ctx = this.canvas.getContext("2d");

      this.stage = document.createElement("div");
      this.stage.className = "cider-ide-stage";

      this.codePlane = document.createElement("div");
      this.codePlane.className = "cider-ide-plane";

      this.interludeEl = document.createElement("div");
      this.interludeEl.className = "cider-ide-interlude";
      this.interludeEl.setAttribute("aria-hidden", "true");
      this.interludeEl.innerHTML =
        '<span class="cider-ide-interlude-label"></span><div class="cider-ide-interlude-track"><div class="cider-ide-interlude-fill"></div></div>';
      this.interludeLabelEl = this.interludeEl.querySelector(".cider-ide-interlude-label");
      this.interludeFillEl = this.interludeEl.querySelector(".cider-ide-interlude-fill");

      this.kineticStageEl = document.createElement("div");
      this.kineticStageEl.id = "cider-ide-kinetic-stage";
      this.kineticStageEl.setAttribute("aria-hidden", "true");
      this.kineticStageEl.innerHTML =
        '<div id="cider-ide-kinetic-clock"><span class="cider-kinetic-date"></span><span class="cider-kinetic-time"></span></div><div class="cider-kinetic-words"></div>';
      this.kineticDateEl = this.kineticStageEl.querySelector(".cider-kinetic-date");
      this.kineticTimeEl = this.kineticStageEl.querySelector(".cider-kinetic-time");
      this.kineticWordsEl = this.kineticStageEl.querySelector(".cider-kinetic-words");

      this.lyricStatusEl = document.createElement("div");
      this.lyricStatusEl.className = "cider-ide-lyric-status";
      this.lyricStatusEl.setAttribute("aria-hidden", "true");

      this.progressHairlineEl = document.createElement("div");
      this.progressHairlineEl.className = "cider-ide-progress-hairline";
      this.progressHairlineEl.setAttribute("aria-hidden", "true");

      this.stage.append(
        this.codePlane,
        this.interludeEl,
        this.kineticStageEl,
        this.lyricStatusEl,
        this.progressHairlineEl
      );

      this.syncHudEl = document.createElement("div");
      this.syncHudEl.className = "cider-ide-sync-hud";
      this.syncHudEl.setAttribute("aria-hidden", "true");

      this.vignette = document.createElement("div");
      this.vignette.id = "cider-ide-vignette";

      this.frameGuideEl = document.createElement("div");
      this.frameGuideEl.id = "cider-ide-frame-guide";
      this.frameGuideEl.className = "cider-ide-frame-guide";
      this.frameGuideEl.setAttribute("aria-hidden", "true");
      this.frameGuideLabelEl = document.createElement("span");
      this.frameGuideLabelEl.className = "cider-frame-guide-label";
      this.frameGuideEl.appendChild(this.frameGuideLabelEl);

      this.root.append(this.canvas, this.stage, this.vignette, this.frameGuideEl, this.syncHudEl);
      this.mountCoverShowcase();
      this.mountPlayerDock();
      this.mountSettingsPanel();
      this.mountCommandPalette();

      this.resizeHandler = () => this.resizeCanvas();
      window.addEventListener("resize", this.resizeHandler);
      if (typeof ResizeObserver !== "undefined" && !this._resizeObserver) {
        this._resizeObserver = new ResizeObserver(() => this.resizeCanvas());
        this._resizeObserver.observe(this.root);
      }
    }

    const targetHost = hostContainer || (this.isFullscreen ? document.body : this.findLyricHost());
    if (targetHost) {
      if (this.root.parentElement && this.root.parentElement !== targetHost && this.root.parentElement !== document.body) {
        this.root.parentElement.classList.remove("cider-ide-host-active");
      }
      if (targetHost !== document.body) {
        if (window.getComputedStyle(targetHost).position === "static") {
          targetHost.style.position = "relative";
        }
        targetHost.classList.toggle("cider-ide-host-active", this.enabled);
      }
      if (this.root.parentElement !== targetHost) targetHost.appendChild(this.root);
      this.root.classList.toggle("is-fullscreen", this.isFullscreen);
      this.root.style.display = (this.enabled || this.isLockActive) ? "flex" : "none";
      if (this.pill) {
        if (this.pill.parentElement !== targetHost) targetHost.appendChild(this.pill);
        this.pill.classList.toggle("is-fullscreen", this.isFullscreen);
        this.pill.style.display = "flex";
      }
    } else {
      if (this.root.parentElement && this.root.parentElement !== document.body) {
        this.root.parentElement.classList.remove("cider-ide-host-active");
      }
      this.root.classList.remove("is-fullscreen");
      this.root.style.display = "none";
      if (this.pill) this.pill.style.display = "none";
      this.closeSettingsPanel();
    }

    if (!this.enabled || this.root.style.display === "none") {
      document.body.classList.remove("cider-ide-host-active", "cider-ide-lyrics-active", "cider-ide-clean-feed");
      if (targetHost && targetHost !== document.body) {
        targetHost.classList.remove("cider-ide-host-active");
      }
      this.closeSettingsPanel();
    }

    this.applyEditStudioState();
    this.resizeCanvas();
    this.updatePlayerDockUI();
    if (this.isRenderActive()) this.resumeRenderLoop();
    else this.pauseRenderLoop();
  },

  toggleFullscreenMode() {
    this.isFullscreen = !this.isFullscreen;
    if (this.root) {
      if (this.isFullscreen) {
        this.ensureBackgroundLyricFeeder();
        this.mountStage(document.body);
        if (this.compiledLines.length > 0) this.buildCodeDOM();
        document.body.classList.toggle("cider-ide-lyrics-active", this.enabled);
      } else {
        const lyricHost = this.findLyricHost();
        if (lyricHost) {
          this.mountStage(lyricHost);
          if (this.compiledLines.length > 0) this.buildCodeDOM();
          document.body.classList.toggle("cider-ide-lyrics-active", this.enabled);
        } else {
          this.mountStage(null);
        }
      }
    }
    const pillFsBtn = this._pillRefs?.fsBtn || this.pill?.querySelector('button[data-act="toggle-fs"]');
    if (pillFsBtn) pillFsBtn.classList.toggle("is-on", this.isFullscreen);
    if (this.pill) this.pill.classList.toggle("is-fullscreen", this.isFullscreen);
    this.resizeCanvas();
    this.updatePlayerDockUI();
  },

  isLyricsActive(cachedHost) {
    if (this.isFullscreen) return true;
    const appState = this.getAppStateStore();
    if (appState?.appMode === "immersive") return true;
    if (appState?.browserRightDrawerOpen && appState?.browserRightDrawerView === "lyrics") return true;
    return Boolean(cachedHost !== undefined ? cachedHost : this.findLyricHost());
  },

  findLyricHost() {
    const directLine = document.querySelector(".lyric-line, .clp-line, .clp-word, [data-lyric-line]");
    if (directLine) {
      const container = directLine.closest(
        ".lyric-view-wrapper, .lyric-view, .split-pane--lyrics, .right-drawer-content, .drawer-view, .app-immersive-view, .immersive-lyric-view"
      );
      if (container && (container.offsetParent !== null || window.getComputedStyle(container).display !== "none")) {
        return container;
      }
    }

    const explicitSelectors = [
      ".right-drawer-content .drawer-view[key='lyrics']",
      ".drawer-view[key='lyrics']",
      ".split-pane--lyrics",
      ".lyric-view-wrapper",
      ".lyric-view",
      ".app-immersive-view",
      ".immersive-lyric-view",
      ".clp-mount",
      ".clp-container"
    ];
    for (const sel of explicitSelectors) {
      const el = document.querySelector(sel);
      if (el && (el.offsetParent !== null || window.getComputedStyle(el).display !== "none")) {
        return el;
      }
    }

    const appState = this.getAppStateStore();
    if (appState?.browserRightDrawerOpen && appState?.browserRightDrawerView === "lyrics") {
      const drawerView = document.querySelector(".right-drawer-content .drawer-view, .right-drawer-content, .drawer-view");
      if (drawerView) return drawerView;
    }
    return null;
  },

  syncStageMetrics(skipEditStudio = false) {
    if (!this.canvas || !this.root) return;
    const rect = this.root.getBoundingClientRect();
    const container = this.root.parentElement || (this.isFullscreen ? document.body : this.findLyricHost());
    const parentRect = container ? container.getBoundingClientRect() : null;
    const w = (this.root.style.display !== "none" && rect.width) ? rect.width : (parentRect?.width || window.innerWidth);
    const h = (this.root.style.display !== "none" && rect.height) ? rect.height : (parentRect?.height || window.innerHeight);

    const isCompact = w > 0 && w < 560 && !this.isFullscreen;
    const showCover = !this.settings.cleanFeed && this.showCoverShowcase && (this.isFullscreen || w >= 760);
    const solidBackdrop = isSolidBackdrop(this.settings.backdropMode);

    this._isCompact = isCompact;
    this.root.classList.toggle("is-compact", isCompact);
    if (this.pill) this.pill.classList.toggle("is-compact", isCompact);
    this.canvas.style.display = (isCompact || solidBackdrop) ? "none" : "";
    this.root.classList.toggle("is-medium-dock", w > 0 && w < 960);
    this.root.classList.toggle("has-cover-showcase", showCover);

    const editFrameMetrics = this.updateEditFrameMetrics(w, h);
    if (!skipEditStudio) this.applyEditStudioState();

    if (this.codePlane) {
      const rawAvailW = showCover ? w * 0.68 : w;
      const availW = (!isCompact && editFrameMetrics) ? Math.min(rawAvailW, editFrameMetrics.frameW * 0.92) : rawAvailW;
      const fontScale = (this.settings.fontSize || 40) / 40;
      let effectiveFontSize;
      if (this.isFullscreen || w >= 760) {
        effectiveFontSize = Math.round(this.settings.fontSize * Math.min(1.0, Math.max(0.65, availW / 1100)));
      } else if (w < 360) {
        effectiveFontSize = Math.min(13, Math.max(11.5, Math.floor(w * 0.038))) * fontScale;
      } else if (w < 520) {
        effectiveFontSize = Math.min(15, Math.max(13, Math.floor(w * 0.034))) * fontScale;
      } else {
        effectiveFontSize = Math.min(22, Math.max(16, Math.floor(availW * 0.032))) * fontScale;
      }
      const nextFontStr = `${effectiveFontSize}px`;
      if (this.codePlane.style.fontSize !== nextFontStr) {
        this.codePlane.style.fontSize = nextFontStr;
      }
    }

    const dpr = this.settings.linuxLowSpecMode ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const targetCW = Math.round(w * dpr);
    const targetCH = Math.round(h * dpr);
    const needsCanvasAlloc =
      w !== this._cachedW ||
      h !== this._cachedH ||
      dpr !== this._cachedDpr ||
      this.canvas.width !== targetCW ||
      this.canvas.height !== targetCH ||
      !this._cachedBgGlow;

    if (needsCanvasAlloc) {
      this._cachedW = w;
      this._cachedH = h;
      this._cachedDpr = dpr;
      this.canvas.width = targetCW;
      this.canvas.height = targetCH;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (this.grainCanvas) {
        this.cachedGrainPattern = this.ctx.createPattern(this.grainCanvas, "repeat");
      }
      this.updateCachedBgGlow();
    }
  },

  resizeCanvas() {
    this.syncStageMetrics(false);
  },

  updateCachedBgGlow() {
    if (!this.ctx) {
      this._cachedBgGlow = null;
      return;
    }
    const w = this._cachedW || window.innerWidth;
    const h = this._cachedH || window.innerHeight;
    if (!w || !h) {
      this._cachedBgGlow = null;
      return;
    }
    const bgGlow = this.ctx.createRadialGradient(w * 0.38, h * 0.5, 20, w * 0.45, h * 0.5, Math.max(w, h) * 0.65);
    bgGlow.addColorStop(0, this.palette?.waves?.[1] || "rgba(195, 45, 140, 0.16)");
    bgGlow.addColorStop(0.5, "rgba(60, 20, 90, 0.06)");
    bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    this._cachedBgGlow = bgGlow;
  },

  buildKineticChunks(lineObj, mode = "phrase") {
    if (!lineObj) return [];
    const safeMode = mode === "word" ? "word" : normalizeKineticMode(mode);
    if (lineObj._kineticChunksCache?.[safeMode]) return lineObj._kineticChunksCache[safeMode];

    const rawWords = Array.isArray(lineObj.wordTimings) && lineObj.wordTimings.length
      ? lineObj.wordTimings
      : (Array.isArray(lineObj.lyricWords) ? lineObj.lyricWords : []);
    const words = rawWords.map((w, idx) => {
      const text = String(typeof w === "string" ? w : (w?.displayText || w?.text || "")).trim();
      const start = typeof w?.start === "number" ? w.start : (lineObj.start || 0) + idx * 0.35;
      const end = typeof w?.end === "number" ? w.end : start + 0.3;
      return { text, start, end, wordIndex: idx };
    }).filter((w) => w.text.length > 0);
    if (!words.length) return [];

    const makeChunk = (startIdx, endIdx, slice) => {
      const text = slice.map((item) => item.text).join(" ");
      return { startIdx, endIdx, charLen: text.length, text, words: slice };
    };

    const punctRe = /[,;:.!?…—–]["'”’\)\]]*$/;
    let chunks = [];

    if (safeMode === "word") {
      chunks = words.map((w, i) => makeChunk(i, i, [w]));
    } else if (safeMode === "line") {
      const fullText = words.map((w) => w.text).join(" ");
      if (fullText.length > 44 && words.length >= 4) {
        const mid = Math.ceil(words.length / 2);
        let splitIdx = mid;
        for (let offset = 0; offset <= 2; offset++) {
          if (mid - offset >= 1 && punctRe.test(words[mid - offset - 1].text)) {
            splitIdx = mid - offset;
            break;
          }
          if (mid + offset < words.length && punctRe.test(words[mid + offset - 1].text)) {
            splitIdx = mid + offset;
            break;
          }
        }
        chunks.push(makeChunk(0, splitIdx - 1, words.slice(0, splitIdx)));
        if (splitIdx < words.length) chunks.push(makeChunk(splitIdx, words.length - 1, words.slice(splitIdx)));
      } else {
        chunks.push(makeChunk(0, words.length - 1, words));
      }
    } else {
      let cur = null;
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        if (!cur) {
          cur = { startIdx: i, endIdx: i, count: 1, charLen: w.text.length, words: [w] };
        } else {
          cur.endIdx = i;
          cur.count += 1;
          cur.charLen += 1 + w.text.length;
          cur.words.push(w);
        }
        const nextW = i + 1 < words.length ? words[i + 1] : null;
        const hasPunctBreak = punctRe.test(w.text);
        const hasGapBreak = nextW ? (nextW.start - w.end) >= 0.38 : false;
        const hitCountCap = cur.count >= 4;
        const nextLen = nextW ? cur.charLen + 1 + nextW.text.length : 0;
        const hitCharBudget = nextW ? ((nextLen > 22 && cur.count >= 2) || nextLen > 26) : false;
        if (!nextW || hasPunctBreak || hasGapBreak || hitCountCap || hitCharBudget) {
          chunks.push(makeChunk(cur.startIdx, cur.endIdx, cur.words));
          cur = null;
        }
      }
      if (chunks.length >= 2) {
        const last = chunks[chunks.length - 1];
        const prev = chunks[chunks.length - 2];
        if (last.words.length === 1 && prev.words.length <= 3) {
          const prevLast = prev.words[prev.words.length - 1];
          const lastFirst = last.words[0];
          const combinedLen = prev.charLen + 1 + last.charLen;
          const hardPunct = /[.!?…]["'”’\)\]]*$/.test(prevLast.text);
          const bigGap = (lastFirst.start - prevLast.end) >= 0.55;
          if (combinedLen <= 24 && !hardPunct && !bigGap) {
            prev.endIdx = last.endIdx;
            prev.words = prev.words.concat(last.words);
            prev.charLen = combinedLen;
            prev.text = prev.words.map((item) => item.text).join(" ");
            chunks.pop();
          }
        }
      }
    }

    if (!lineObj._kineticChunksCache) lineObj._kineticChunksCache = {};
    lineObj._kineticChunksCache[safeMode] = chunks;
    return chunks;
  },

  updateKineticClock() {
    if (!this.kineticStageEl) return;
    const now = new Date();
    const minKey = `${now.getHours()}:${now.getMinutes()}:${now.getDate()}`;
    if (minKey === this._lastKineticClockStr) return;
    this._lastKineticClockStr = minKey;
    if (this.kineticDateEl) {
      this.kineticDateEl.textContent = now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
    }
    if (this.kineticTimeEl) {
      this.kineticTimeEl.textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    }
  },

  updateKineticWordStage(lineObj = null, activeL = this.activeLineIndex, activeWordIdx = this.activeWordIndex, forceSpawn = false, timeSec = this.currentTime) {
    if (!this.kineticWordsEl) return;
    if (normalizeStageLayout(this.settings.stageLayout) !== "kinetic") {
      if (this.kineticWordsEl.childNodes.length) this.kineticWordsEl.innerHTML = "";
      this._lastKineticSignature = "";
      this._lastKineticChunkSig = "";
      this._activeKineticChunkEl = null;
      this._activeKineticTokEls = [];
      this._kineticWordHistory = [];
      if (this.root) {
        this.root.style.removeProperty("--kinetic-cam-x");
        this.root.style.removeProperty("--kinetic-cam-y");
        this.root.style.removeProperty("--kinetic-cam-yaw");
        this.root.style.removeProperty("--kinetic-cam-roll");
      }
      return;
    }
    this.updateKineticClock();
    const targetLine = lineObj || (Array.isArray(this.compiledLines) && activeL >= 0 ? this.compiledLines[activeL] : null);
    const kineticMode = normalizeKineticMode(this.settings.kineticMode);
    const kineticSpeed = normalizeKineticSpeed(this.settings.kineticSpeed);
    const chunks = this.buildKineticChunks(targetLine, kineticMode);
    if (!chunks.length) return;

    const totalWords = chunks[chunks.length - 1].endIdx + 1;
    const safeIdx = Math.max(0, Math.min(totalWords - 1, Number(activeWordIdx) || 0));
    let chunkIdx = chunks.findIndex((c) => safeIdx >= c.startIdx && safeIdx <= c.endIdx);
    if (chunkIdx < 0) chunkIdx = 0;
    const chunk = chunks[chunkIdx];
    const localWordIdx = Math.max(0, Math.min(chunk.words.length - 1, safeIdx - chunk.startIdx));
    const chunkSig = `${this.currentTrackId || "track"}:${activeL}:${chunkIdx}:${chunk.text}`;

    const syncInnerTokens = () => {
      if (!Array.isArray(this._activeKineticTokEls)) return;
      for (let i = 0; i < this._activeKineticTokEls.length; i++) {
        const tokSpan = this._activeKineticTokEls[i];
        if (!tokSpan) continue;
        tokSpan.classList.toggle("is-sung", i < localWordIdx);
        tokSpan.classList.toggle("is-active", i === localWordIdx);
        tokSpan.classList.toggle("is-upcoming", i > localWordIdx);
      }
    };

    if (chunkSig === this._lastKineticChunkSig && this._activeKineticChunkEl?.parentNode === this.kineticWordsEl) {
      syncInnerTokens();
      this._lastKineticSignature = `${activeL}:${safeIdx}:${chunk.text}`;
      return;
    }

    const minHoldMs = kineticSpeed === "chill" ? 360 : (kineticSpeed === "snappy" ? 70 : 180);
    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    const isLineChange = activeL !== this._lastKineticLineIdx;
    const isTimeJump = Math.abs((Number(timeSec) || 0) - (this._lastKineticTimeSec ?? (Number(timeSec) || 0))) >= 0.35;
    if (!forceSpawn && this._activeKineticChunkEl && !isLineChange && !isTimeJump && minHoldMs > 0 && (nowMs - (this._lastKineticSpawnMs || 0)) < minHoldMs) {
      return;
    }

    this._lastKineticChunkSig = chunkSig;
    this._lastKineticSignature = `${activeL}:${safeIdx}:${chunk.text}`;
    this._lastKineticLineIdx = activeL;
    this._lastKineticTimeSec = Number(timeSec) || 0;
    this._lastKineticSpawnMs = nowMs;
    this._kineticWordSeq = (this._kineticWordSeq || 0) + 1;

    const seq = this._kineticWordSeq;
    const side = seq % 2 === 1 ? -1 : 1;
    const lenFactor = Math.max(0.32, 1 - Math.max(0, chunk.text.length - 8) / 28);
    const maxVw = kineticMode === "line" ? 3.0 : 8.5;
    const rawVw = (5.2 + ((seq * 2) % 3) * 1.4) * lenFactor;
    const kx = `${(side * Math.min(maxVw, rawVw)).toFixed(2)}vw`;
    const ky = `${((seq % 3) - 1) * 5}px`;
    const krot = `${(side * (0.6 + (seq % 3) * 0.25)).toFixed(2)}deg`;
    const kyaw = `${(-side * (8.5 + (seq % 3) * 2.0) * (kineticMode === "line" ? 0.55 : 1.0)).toFixed(2)}deg`;

    for (const node of Array.from(this.kineticWordsEl.children)) {
      const nextDepth = (Number(node.getAttribute("data-depth")) || 0) + 1;
      if (nextDepth > 4) node.remove();
      else node.setAttribute("data-depth", String(nextDepth));
    }

    const p = document.createElement("p");
    p.className = "cider-kinetic-word";
    p.setAttribute("data-depth", "0");
    p.setAttribute("data-side", side < 0 ? "left" : "right");
    const rowRtl = this.settings.textDirection === "ltr"
      ? false
      : (this.settings.textDirection === "rtl" ? true : Boolean(this.isRtlSong || targetLine?.isRtl));
    if (rowRtl) p.setAttribute("dir", "rtl");
    p.style.setProperty("--kx", kx);
    p.style.setProperty("--ky", ky);
    p.style.setProperty("--krot", krot);
    p.style.setProperty("--kyaw", kyaw);

    const tokEls = [];
    chunk.words.forEach((w, idx) => {
      if (idx > 0) p.appendChild(document.createTextNode(" "));
      const tokSpan = document.createElement("span");
      tokSpan.className = "cider-kinetic-tok";
      tokSpan.textContent = w.text;
      p.appendChild(tokSpan);
      tokEls.push(tokSpan);
    });
    this._activeKineticChunkEl = p;
    this._activeKineticTokEls = tokEls;
    syncInnerTokens();

    this.kineticWordsEl.prepend(p);
    this._kineticWordHistory.unshift({ key: chunkSig, text: chunk.text, side: side < 0 ? "left" : "right" });
    if (this._kineticWordHistory.length > 5) this._kineticWordHistory.length = 5;

    if (this.root) {
      const vpW = typeof window !== "undefined" ? (window.innerWidth || 1280) : 1280;
      const camShift = kineticSpeed === "chill" ? 9.0 : 14.0;
      const camBob = ((seq % 3) - 1) * (kineticSpeed === "chill" ? 3.5 : 5.0);
      const camYaw = kineticSpeed === "chill" ? 1.8 : 2.6;
      const camRoll = kineticSpeed === "chill" ? 0.65 : 0.95;
      this.root.style.setProperty("--kinetic-cam-x", `${(-side * camShift).toFixed(1)}px`);
      this.root.style.setProperty("--kinetic-cam-y", `${camBob.toFixed(1)}px`);
      this.root.style.setProperty("--kinetic-cam-yaw", `${(vpW < 900 ? 0 : -side * camYaw).toFixed(2)}deg`);
      this.root.style.setProperty("--kinetic-cam-roll", `${(vpW < 900 ? 0 : side * camRoll).toFixed(2)}deg`);
    }
  },

  isCinematicActive() {
    const isCompact = this._isCompact ?? Boolean(this.root?.classList?.contains("is-compact"));
    return this.settings.cinematicFx !== false && !isCompact && !isSolidBackdrop(this.settings.backdropMode);
  },

  setCleanFeed(val) {
    const next = Boolean(val);
    this.settings.cleanFeed = next;
    if (next) {
      if (this.settingsPanelOpen) this.closeSettingsPanel();
      if (this.isLockActive) this.deactivateLockOrScreensaver();
    }
    this.applyEditStudioState();
    this.syncSettingsPanelInputs();
    this.resizeCanvas();
    this.updatePlayerDockUI();
  },

  updateEditFrameMetrics(w, h) {
    const ratioKey = normalizeFrameRatio(this.settings.frameRatio);
    const R = EDIT_FRAME_RATIO_MAP[ratioKey];
    if (!this.root) return null;
    if (!R || !w || !h) {
      this.root.style.removeProperty("--edit-frame-w");
      this.root.style.removeProperty("--edit-frame-h");
      this.root.style.removeProperty("--edit-plane-max-w");
      if (this.frameGuideLabelEl) this.frameGuideLabelEl.textContent = "";
      return null;
    }
    let frameW, frameH;
    if (w / Math.max(1, h) > R) {
      frameH = Math.round(h * 0.94);
      frameW = Math.round(frameH * R);
    } else {
      frameW = Math.round(w * 0.94);
      frameH = Math.round(frameW / R);
    }
    frameW = Math.min(Math.round(w), Math.max(160, frameW));
    frameH = Math.min(Math.round(h), Math.max(160, frameH));
    const planeMaxW = Math.max(200, Math.round(frameW * 0.88));
    this.root.style.setProperty("--edit-frame-w", `${frameW}px`);
    this.root.style.setProperty("--edit-frame-h", `${frameH}px`);
    this.root.style.setProperty("--edit-plane-max-w", `${planeMaxW}px`);
    if (this.frameGuideLabelEl) this.frameGuideLabelEl.textContent = `${ratioKey} SAFE FRAME`;
    return { frameW, frameH, planeMaxW };
  },

  applyEditStudioState() {
    const mode = normalizeBackdropMode(this.settings.backdropMode);
    const ratio = normalizeFrameRatio(this.settings.frameRatio);
    const solid = isSolidBackdrop(mode);
    const cleanOn = Boolean(this.settings.cleanFeed);
    const showGuide = this.settings.showFrameGuide !== false;
    const cinematicOn = this.isCinematicActive();

    const stageLayout = normalizeStageLayout(this.settings.stageLayout);
    const kineticMode = normalizeKineticMode(this.settings.kineticMode);
    const kineticSpeed = normalizeKineticSpeed(this.settings.kineticSpeed);
    const neonBorder = normalizeNeonBorder(this.settings.neonBorder);
    const neonBorderStyle = normalizeNeonBorderStyle(this.settings.neonBorderStyle);
    const neonColorMode = normalizeNeonColorMode(this.settings.neonColorMode);
    const waveStyle = normalizeWaveStyle(this.settings.waveStyle);
    const lyricContrast = normalizeLyricContrast(this.settings.lyricContrast);
    const fontFamily = normalizeFontFamily(this.settings.fontFamily);
    const ideOn = this.settings.ideMode !== false;
    const kenBurnsOn = this.settings.kenBurnsMotion !== false && !solid;

    if (this.root) {
      const cl = this.root.classList;
      cl.toggle("is-clean-feed", cleanOn);
      cl.toggle("is-immersive-mode", stageLayout === "immersive");
      cl.toggle("is-kinetic-mode", stageLayout === "kinetic");
      cl.toggle("is-plain-lyrics", !ideOn);
      cl.toggle("is-low-spec", Boolean(this.settings.linuxLowSpecMode));
      cl.toggle("is-playback-paused", !this.isPlaying);
      cl.toggle("is-solid-backdrop", solid);
      cl.toggle("has-frame-ratio", ratio !== "off");
      cl.toggle("show-frame-guide", showGuide);
      cl.toggle("is-cinematic-fx", cinematicOn);

      this.root.setAttribute("data-stage-layout", stageLayout);
      this.root.setAttribute("data-kinetic-mode", kineticMode);
      this.root.setAttribute("data-kinetic-speed", kineticSpeed);
      this.root.setAttribute("data-ken-burns", kenBurnsOn ? "true" : "false");
      this.root.setAttribute("data-neon-border", neonBorder);
      this.root.setAttribute("data-neon-style", neonBorderStyle);
      this.root.setAttribute("data-neon-color-mode", neonColorMode);
      this.root.setAttribute("data-wave-style", waveStyle);
      this.root.setAttribute("data-lyric-contrast", lyricContrast);
      this.root.setAttribute("data-font", fontFamily);
      this.root.setAttribute("data-backdrop", mode);
      this.root.setAttribute("data-frame-ratio", ratio);

      if (!cinematicOn) {
        if (this._lastCinematicBassStr !== "0") {
          this.root.style.setProperty("--cinematic-bass", "0");
          this._lastCinematicBassStr = "0";
        }
        if (this._lastSongEnergyStr !== "0") {
          this._songEnergy = 0;
          this.root.style.setProperty("--song-energy", "0");
          this._lastSongEnergyStr = "0";
        }
        if (this.vignette && this._lastVignetteOpacityStr !== "") {
          this.vignette.style.opacity = "";
          this._lastVignetteOpacityStr = "";
        }
      }
      if (solid) {
        this.root.style.removeProperty("--art-scrim-center");
        this.root.style.removeProperty("--art-scrim-edge");
        this.root.style.removeProperty("--art-img-brightness");
      } else if (typeof this._lastAvgLuminance === "number") {
        this.applyAdaptiveScrimVars(this._lastAvgLuminance);
      }
    }

    if (this.pill) {
      this.pill.classList.toggle("is-clean-feed", cleanOn);
      const cleanBtn = this._pillRefs?.cleanBtn || this.pill.querySelector('button[data-act="toggle-clean-feed"]');
      if (cleanBtn) {
        cleanBtn.classList.toggle("is-on", cleanOn);
        cleanBtn.setAttribute("aria-pressed", cleanOn ? "true" : "false");
      }
    }

    if (typeof document !== "undefined" && document.body) {
      const rootVisible = Boolean(this.enabled && this.root && this.root.style.display !== "none");
      document.body.classList.toggle("cider-ide-clean-feed", cleanOn && rootVisible);
    }

    if (this.canvas) {
      const isCompact = this._isCompact ?? Boolean(this.root?.classList?.contains("is-compact"));
      this.canvas.style.display = (isCompact || solid || mode === "simple" || mode === "custom") ? "none" : "";
    }
    this.applyCustomBackground();
  },

  setCustomBackground(url, type = "image") {
    if (this._customBgObjectUrl && this._customBgObjectUrl !== url) {
      try { URL.revokeObjectURL(this._customBgObjectUrl); } catch {}
      this._customBgObjectUrl = null;
    }
    this.settings.customBgUrl = String(url || "").trim();
    this.settings.customBgType = type === "video" ? "video" : "image";
    this.settings.backdropMode = "custom";
    this.saveVisualSettings();
    this.applyVisualSettings();
    if (this.settingsPanel) this.syncSettingsPanelInputs();
  },

  clearCustomBackground() {
    if (this._customBgObjectUrl) {
      try { URL.revokeObjectURL(this._customBgObjectUrl); } catch {}
      this._customBgObjectUrl = null;
    }
    this.settings.customBgUrl = "";
    this.settings.customBgType = "image";
    this.saveVisualSettings();
    this.applyCustomBackground();
  },

  handleCustomBgFile(file) {
    if (!file) return;
    const isVideo = Boolean(file.type?.startsWith("video/")) || /\.(mp4|webm|ogg|mov)$/i.test(file.name || "");
    if (!isVideo && file.size <= 2500000 && typeof FileReader !== "undefined") {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") this.setCustomBackground(reader.result, "image");
      };
      reader.readAsDataURL(file);
    } else if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
      const objUrl = URL.createObjectURL(file);
      this.setCustomBackground(objUrl, isVideo ? "video" : "image");
      this._customBgObjectUrl = objUrl;
    }
  },

  applyCustomBackground() {
    if (!this.root || !this.customBgEl) return;
    const mode = normalizeBackdropMode(this.settings.backdropMode);
    const stageLayout = normalizeStageLayout(this.settings.stageLayout);
    const stageNeedsArt = (stageLayout === "kinetic" || stageLayout === "immersive") && !isSolidBackdrop(mode) && mode !== "custom";
    const dockArt = this._dockRefs?.art?.getAttribute("src") || "";
    const showcaseArt = this._showcaseRefs?.art?.getAttribute("src") || "";
    const artUrl = this.lastArtworkTrackUrl || showcaseArt || dockArt || "";
    const hasArt = Boolean(artUrl && !artUrl.startsWith("data:image/svg+xml"));
    this.root.classList.toggle("has-artwork-bg", (mode === "artwork" || stageNeedsArt) && hasArt);

    if (mode === "artwork" || stageNeedsArt) {
      this.root.classList.toggle("has-custom-bg", hasArt);
      const artOp = Math.max(0.20, Math.min(1, Number(this.settings.artworkBgOpacity) || 0.82));
      const artBlur = stageNeedsArt && mode !== "artwork"
        ? Math.max(0, Math.min(48, Number(this.settings.artworkBgBlur) || 0))
        : Math.max(0, Math.min(48, Number(this.settings.artworkBgBlur) || 0));
      if (this.customBgVideo) {
        try { this.customBgVideo.pause(); } catch {}
        this.customBgVideo.style.display = "none";
      }
      if (hasArt && this.customBgImg) {
        if (this.customBgImg.getAttribute("src") !== artUrl) this.customBgImg.src = artUrl;
        this.customBgImg.style.display = "block";
        this.customBgImg.style.opacity = String(artOp);
        const brightCss = this.settings.adaptiveScrim !== false ? " brightness(var(--art-img-brightness, 1))" : "";
        this.customBgImg.style.filter = artBlur > 0 ? `blur(${artBlur}px)${brightCss}` : (brightCss ? brightCss.trim() : "none");
        this.customBgImg.style.transform = stageNeedsArt && mode !== "artwork"
          ? "scale(1.04)"
          : (artBlur > 0 ? "scale(1.08)" : "none");
      } else if (this.customBgImg) {
        this.customBgImg.style.display = "none";
      }
      return;
    }

    const url = typeof this.settings.customBgUrl === "string" ? this.settings.customBgUrl.trim() : "";
    const isVideo = this.settings.customBgType === "video";
    const active = mode === "custom" && url.length > 0;
    this.root.classList.toggle("has-custom-bg", active);
    const op = Math.max(0.1, Math.min(1, typeof this.settings.customBgOpacity === "number" ? this.settings.customBgOpacity : 0.6));
    const blurPx = Math.max(0, Math.min(24, typeof this.settings.customBgBlur === "number" ? this.settings.customBgBlur : 0));
    const filterCss = blurPx > 0 ? `blur(${blurPx}px)` : "none";
    const scaleCss = blurPx > 0 ? "scale(1.05)" : "none";

    if (active && isVideo && this.customBgVideo) {
      if (this.customBgImg) this.customBgImg.style.display = "none";
      if (this.customBgVideo.getAttribute("src") !== url) this.customBgVideo.src = url;
      this.customBgVideo.style.display = "block";
      this.customBgVideo.style.opacity = String(op);
      this.customBgVideo.style.filter = filterCss;
      this.customBgVideo.style.transform = scaleCss;
      try { this.customBgVideo.play()?.catch?.(() => {}); } catch {}
    } else if (active && this.customBgImg) {
      if (this.customBgVideo) {
        this.customBgVideo.style.display = "none";
        try { this.customBgVideo.pause(); } catch {}
      }
      if (this.customBgImg.getAttribute("src") !== url) this.customBgImg.src = url;
      this.customBgImg.style.display = "block";
      this.customBgImg.style.opacity = String(op);
      this.customBgImg.style.filter = filterCss;
      this.customBgImg.style.transform = scaleCss;
    } else {
      if (this.customBgImg) this.customBgImg.style.display = "none";
      if (this.customBgVideo) {
        this.customBgVideo.style.display = "none";
        try { this.customBgVideo.pause(); } catch {}
      }
    }
  },

  updateCinematicVignette(bass, dt = 0.016) {
    if (!this.root) return;
    if (!this.isCinematicActive()) {
      if (this._lastCinematicBassStr !== "0") {
        this.root.style.setProperty("--cinematic-bass", "0");
        this._lastCinematicBassStr = "0";
      }
      if (this._lastSongEnergyStr !== "0") {
        this._songEnergy = 0;
        this.root.style.setProperty("--song-energy", "0");
        this._lastSongEnergyStr = "0";
      }
      if (this.vignette && this._lastVignetteOpacityStr !== "") {
        this.vignette.style.opacity = "";
        this._lastVignetteOpacityStr = "";
      }
      return;
    }

    const clamped = Math.max(0, Math.min(1, Number(bass) || 0));
    const bassStr = clamped.toFixed(2);
    if (bassStr !== this._lastCinematicBassStr) {
      this.root.style.setProperty("--cinematic-bass", bassStr);
      this._lastCinematicBassStr = bassStr;
    }

    if (this.settings.energyEmphasis !== false) {
      let lowMid = 0;
      if (this._spectrumBands && this._spectrumBands.length >= 8) {
        for (let i = 0; i < 8; i++) lowMid += this._spectrumBands[i] || 0;
        lowMid = Math.min(1, lowMid / 8);
      }
      const lineObj = Array.isArray(this.compiledLines) && this.activeLineIndex >= 0
        ? this.compiledLines[this.activeLineIndex]
        : null;
      let density = 0;
      if (lineObj && this.isCurrentlySpeaking) {
        const lineDur = Math.max(0.6, (lineObj.end || 0) - (lineObj.start || 0));
        const wps = (lineObj.wordTimings?.length || 1) / lineDur;
        const chorusHint = /[!?]/.test(lineObj.text || "") ? 0.14 : 0;
        density = Math.min(0.45, Math.max(0, (wps / 2.5) * 0.25 + chorusHint));
      }
      const dur = Number(this.duration) || 0;
      const arc = (dur > 0 && (this.currentTime / dur) >= 0.65 && this.isCurrentlySpeaking) ? 0.12 : 0;
      const targetEnergy = this.isPlaying
        ? Math.max(0, Math.min(1, clamped * 0.45 + lowMid * 0.35 + density + arc))
        : 0;
      const safeDt = Math.max(0.001, Math.min(0.2, Number(dt) || 0.016));
      const emaAlpha = 1 - Math.exp(-safeDt / 3.5);
      this._songEnergy = (this._songEnergy || 0) + (targetEnergy - (this._songEnergy || 0)) * emaAlpha;
      const energyStr = Math.max(0, Math.min(1, this._songEnergy)).toFixed(2);
      if (energyStr !== this._lastSongEnergyStr) {
        this.root.style.setProperty("--song-energy", energyStr);
        this._lastSongEnergyStr = energyStr;
      }
    } else if (this._lastSongEnergyStr !== "0") {
      this._songEnergy = 0;
      this.root.style.setProperty("--song-energy", "0");
      this._lastSongEnergyStr = "0";
    }

    if (this.vignette) {
      const mode = normalizeBackdropMode(this.settings.backdropMode);
      const op = (mode === "vignette" ? (0.90 + clamped * 0.10) : (0.84 + clamped * 0.16)).toFixed(2);
      if (op !== this._lastVignetteOpacityStr) {
        this.vignette.style.opacity = op;
        this._lastVignetteOpacityStr = op;
      }
    }
  },

  initAmbientMotes() {
    const count = this.settings.linuxLowSpecMode ? 12 : 24;
    if (Array.isArray(this._ambientMotes) && this._ambientMotes.length === count) return;
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.014,
        vy: -(0.008 + Math.random() * 0.018),
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.1,
        alpha: 0.16 + Math.random() * 0.24,
        colorIdx: i % 3
      });
    }
    this._ambientMotes = motes;
  },

  drawAmbientMotes(ctx, w, h, dt = 0.016, bass = 0) {
    if (!ctx || !w || !h || !this.isCinematicActive()) return;
    this.initAmbientMotes();
    const colors = [this.palette?.keyword || "#ff9922", this.palette?.method || "#ff4fa8", "#ffffff"];
    const safeDt = Math.max(0.001, Math.min(0.1, Number(dt) || 0.016));
    const b = Math.max(0, Math.min(1, Number(bass) || 0));
    const energy = this.settings.energyEmphasis !== false ? Math.max(0, Math.min(1, this._songEnergy || 0)) : 0;
    const speedScale = 1 + energy * 0.45;
    const step = safeDt * speedScale;
    const haloScale = 3.2 + b * 1.2;
    const coreScale = 0.95 + b * 0.25;
    const alphaBoost = 0.75 + b * 0.65 + energy * 0.25;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < this._ambientMotes.length; i++) {
      const m = this._ambientMotes[i];
      m.x = (m.x + m.vx * step + 1) % 1;
      m.y += m.vy * step;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      m.phase += m.speed * step;
      const alpha = Math.min(0.90, m.alpha * (0.65 + 0.35 * Math.sin(m.phase)) * alphaBoost);
      const px = m.x * w;
      const py = m.y * h;
      ctx.fillStyle = colors[m.colorIdx];

      ctx.beginPath();
      ctx.globalAlpha = alpha * 0.28;
      ctx.arc(px, py, m.r * haloScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.globalAlpha = alpha;
      ctx.arc(px, py, m.r * coreScale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  drawVisualizerCanvas(timestamp, dt = 0.016) {
    const w = this._cachedW || window.innerWidth;
    const h = this._cachedH || window.innerHeight;
    const ctx = this.ctx;
    if (!ctx) return;

    const backdrop = this.settings.backdropMode;
    const activeStageLayout = normalizeStageLayout(this.settings.stageLayout);
    const stageArtworkActive =
      (activeStageLayout === "kinetic" || activeStageLayout === "immersive") &&
      this.root?.classList.contains("has-artwork-bg") &&
      !isSolidBackdrop(backdrop) &&
      backdrop !== "custom";

    this.audioState.bassPulse *= 0.92;
    const bass = this.audioState.bassPulse;
    this.updateCinematicVignette(bass, dt);

    if (stageArtworkActive || isSolidBackdrop(backdrop) || backdrop === "simple" || backdrop === "custom") {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    if (backdrop === "artwork") {
      ctx.clearRect(0, 0, w, h);
    } else {
      ctx.fillStyle = this.palette.bgCore || "#06030a";
      ctx.fillRect(0, 0, w, h);
      if (!this._cachedBgGlow) this.updateCachedBgGlow();
      if (this._cachedBgGlow) {
        ctx.fillStyle = this._cachedBgGlow;
        ctx.fillRect(0, 0, w, h);
      }

      const phase = timestamp * 0.0012;
      const activeWaveStyle = normalizeWaveStyle(this.settings.waveStyle);
      const waveColors = this.palette.waves || [this.palette.keyword, this.palette.method, this.palette.operator];
      const numColors = waveColors.length;
      const amp = (this.settings.waveAmplitude ?? 1.25) * (1 + bass * 0.65);

      if (activeWaveStyle === "bars") {
        const bands = 32;
        const barW = Math.max(4, Math.floor((w * 0.72) / bands) - 4);
        const startX = (w - bands * (barW + 4)) * 0.5;
        const baseLineY = h * 0.86;
        const maxH = h * 0.28;
        const lerp = Math.min(1, dt * 12);
        const baseLevel = this.isPlaying ? 0.32 : 0.08;
        const ampScale = 0.65 + amp * 0.28;
        for (let i = 0; i < bands; i++) {
          const target = baseLevel + bass * 0.55 * (0.5 + 0.5 * Math.sin(i * 0.45 + phase * 3.1));
          this._spectrumBands[i] += (Math.min(1.2, target * ampScale) - this._spectrumBands[i]) * lerp;
          const bh = Math.max(4, this._spectrumBands[i] * maxH);
          ctx.fillStyle = waveColors[i % numColors];
          ctx.fillRect(startX + i * (barW + 4), baseLineY - bh, barW, bh);
        }
      } else if (activeWaveStyle === "halo") {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const baseR = Math.min(w, h) * 0.24;
        const clampedAmp = Math.min(2, amp);
        const modAmp = (12 + bass * 22) * clampedAmp;
        for (let ring = 0; ring < 3; ring++) {
          ctx.beginPath();
          ctx.strokeStyle = waveColors[ring % numColors];
          ctx.lineWidth = 2.0 + ring * 0.6 + bass * 1.4;
          const freq = 3 + ring * 2;
          const ringPhase = phase * (1.8 + ring * 0.4);
          const ringR = baseR + ring * 26;
          for (let p = 0; p <= 64; p++) {
            const ang = (p / 64) * Math.PI * 2;
            const r = ringR + Math.sin(ang * freq + ringPhase) * modAmp;
            const x = cx + Math.cos(ang) * r;
            const y = cy + Math.sin(ang) * r;
            if (p === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
      } else {
        // Batch wave polylines by color/width bucket (5 strokes/frame instead of ~135)
        const spacing = this.settings.linuxLowSpecMode ? 11.0 : 8.5;
        const numLines = Math.ceil(h / spacing) + 8;
        const xStep = this.settings.linuxLowSpecMode ? 20 : 14;
        const p1 = phase * 1.35;
        const p2 = phase * 0.88;
        const p3 = phase * 0.6;
        const maxX = w + xStep;

        for (let pIdx = 0; pIdx < numColors; pIdx++) {
          ctx.beginPath();
          ctx.strokeStyle = waveColors[pIdx];
          ctx.lineWidth = WAVE_WIDTHS[pIdx % WAVE_WIDTHS.length] + bass * 0.45;

          const startOffset = ((pIdx - ((-4 % numColors) + numColors) % numColors) + numColors) % numColors;
          for (let i = -4 + startOffset; i < numLines; i += numColors) {
            const baseY = i * spacing;
            const i1 = i * 0.21 + p1;
            const i2 = -i * 0.32 + p2;
            const i3 = i * 0.55 - p3;

            for (let x = 0; x <= maxX; x += xStep) {
              const y = baseY + (
                Math.sin(x * 0.014 + i1) * 3.1 +
                Math.cos(x * 0.036 + i2) * 1.9 +
                Math.sin(x * 0.075 + i3) * 1.1
              ) * amp;
              if (x === 0) ctx.moveTo(0, y);
              else ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
        }
      }
    }

    if (this.isCinematicActive()) {
      this.drawAmbientMotes(ctx, w, h, dt, bass);
    }

    if (this.settings.grainAmount > 0 && !this.settings.linuxLowSpecMode && this.cachedGrainPattern) {
      ctx.save();
      const ox = (Math.random() * 180) | 0;
      const oy = (Math.random() * 180) | 0;
      ctx.translate(ox, oy);
      ctx.globalAlpha = this.settings.grainAmount / 250;
      ctx.globalCompositeOperation = "overlay";
      ctx.fillStyle = this.cachedGrainPattern;
      ctx.fillRect(-ox, -oy, w + 180, h + 180);
      ctx.restore();
    }
  },

  updateStageProgress(curTime, dur) {
    if (!this.progressHairlineEl) return;
    let nextWidth = "0%";
    if (dur && dur > 0 && Number.isFinite(dur)) {
      const pct = Math.min(100, Math.max(0, ((Number(curTime) || 0) / dur) * 100));
      nextWidth = `${pct.toFixed(2)}%`;
    }
    if (nextWidth !== this._lastProgressPctStr) {
      this.progressHairlineEl.style.width = nextWidth;
      this._lastProgressPctStr = nextWidth;
    }
  },

  clearCursorIdleState() {
    if (this._cursorIdleTimer) {
      clearTimeout(this._cursorIdleTimer);
      this._cursorIdleTimer = null;
    }
    this.root?.classList.remove("is-cursor-idle");
    this.pill?.classList.remove("is-cursor-idle");
  },

  resetCursorIdleTimer() {
    this.clearCursorIdleState();
    if (!this.isFullscreen || !this.enabled || this.settingsPanelOpen || this.isLockActive) return;
    this._cursorIdleTimer = setTimeout(() => {
      if (this.isFullscreen && this.enabled && !this.settingsPanelOpen && !this.isLockActive) {
        this.root?.classList.add("is-cursor-idle");
        this.pill?.classList.add("is-cursor-idle");
      }
      this._cursorIdleTimer = null;
    }, 3000);
  },

  initIdleWatcher() {
    if (this._idleWatcherInitialized) return;
    this._idleWatcherInitialized = true;
    this._lastActivityTime = Date.now();

    const onUserActivity = (e) => {
      const now = Date.now();
      if (this.isLockActive) {
        if (now - (this._lockActivatedAt || 0) < 400) {
          if (e.type === "mousemove") {
            this._lockInitialMouse = { x: e.clientX ?? 0, y: e.clientY ?? 0 };
          }
          return;
        }
        if (e.type === "keydown" || e.type === "mousedown" || e.type === "pointerdown" || e.type === "touchstart") {
          this.deactivateLockOrScreensaver();
        } else if (e.type === "mousemove") {
          const curX = e.clientX ?? 0;
          const curY = e.clientY ?? 0;
          if (!this._lockInitialMouse) {
            this._lockInitialMouse = { x: curX, y: curY };
          } else if (Math.hypot(curX - this._lockInitialMouse.x, curY - this._lockInitialMouse.y) > 20) {
            this.deactivateLockOrScreensaver();
          }
        }
      } else {
        this._lastActivityTime = now;
        this.resetCursorIdleTimer();
      }
    };

    this._idleActivityHandler = onUserActivity;
    for (const evt of ["mousemove", "mousedown", "pointerdown", "touchstart", "wheel", "keydown"]) {
      window.addEventListener(evt, this._idleActivityHandler, { passive: true });
    }

    if (this._idleCheckTimer) clearInterval(this._idleCheckTimer);
    this._idleCheckTimer = setInterval(() => {
      if (this.isLockActive || this.settings.cleanFeed || !this.enabled) return;
      const mode = this.settings.idleMode;
      const timeout = Number(this.settings.idleTimeout);
      if (mode === "off" || !timeout || timeout <= 0) return;

      const am = this.getAppleMusicStore();
      const mk = window.MusicKit?.getInstance?.();
      const isPlaying = am ? Boolean(am.isPlaying) : (mk ? Boolean(mk.isPlaying) : Boolean(this.isPlaying));
      if (!isPlaying) return;

      const idleSec = (Date.now() - (this._lastActivityTime || Date.now())) / 1000;
      if (idleSec >= timeout) this.activateLockOrScreensaver(false);
    }, 1000);
  },

  activateLockOrScreensaver(manual = false) {
    if (this.isLockActive) return;
    const modeSetting = this.settings.idleMode;
    const timeout = Number(this.settings.idleTimeout);
    if (!manual && (modeSetting === "off" || !timeout || timeout <= 0)) return;

    const targetMode = modeSetting === "screensaver" ? "screensaver" : "lock";
    this.currentLockMode = targetMode;
    this.isLockActive = true;
    this._lockActivatedAt = Date.now();
    this._lockInitialMouse = null;
    this._preLockFullscreen = this.isFullscreen;
    this._preLockRootHidden = !this.enabled;

    if (!this.isFullscreen) this.toggleFullscreenMode();
    if (this.root) this.root.style.display = "flex";

    if (targetMode === "lock") this.mountLockOverlay();
    else this.mountScreensaverClock();
    if (this.isRenderActive()) this.resumeRenderLoop();
  },

  deactivateLockOrScreensaver() {
    if (!this.isLockActive) return;
    this.isLockActive = false;
    this._lastActivityTime = Date.now();

    if (this._lockClockTimer) {
      clearInterval(this._lockClockTimer);
      this._lockClockTimer = null;
    }
    if (this._screensaverClockTimer) {
      clearInterval(this._screensaverClockTimer);
      this._screensaverClockTimer = null;
    }

    if (this.lockOverlay) this.lockOverlay.style.display = "none";
    if (this.screensaverClock) this.screensaverClock.style.display = "none";
    this.root?.classList.remove("is-screensaver-active");
    document.body.classList.remove("cider-ide-screensaver-active");
    if (this.pill) this.pill.style.display = "flex";

    const preLockRootHidden = this._preLockRootHidden;
    this._preLockRootHidden = false;
    if (!this._preLockFullscreen && this.isFullscreen) this.toggleFullscreenMode();
    if (preLockRootHidden && !this.enabled && this.root) this.root.style.display = "none";
    if (!this.isRenderActive()) this.pauseRenderLoop();
  },

  mountLockOverlay() {
    if (!this.lockOverlay) {
      this.lockOverlay = document.createElement("div");
      this.lockOverlay.id = "cider-ide-lock-overlay";
      this.lockOverlay.innerHTML = `
        <div class="cider-lock-content">
          <div class="cider-lock-header">
            <div class="cider-lock-badge">${SVG_ICONS.lock}<span>Lock Screen</span></div>
            <div class="cider-lock-clock" id="cider-lock-clock">--:--</div>
            <div class="cider-lock-date" id="cider-lock-date">---</div>
          </div>
          <div class="cider-lock-track-card" id="cider-lock-track-card">
            <img class="cider-lock-art" id="cider-lock-art" src="${LOCK_ART_FALLBACK_URI}" alt="" />
            <div class="cider-lock-track-info">
              <div class="cider-lock-track-status">
                <span class="cider-lock-pulse-dot"></span>
                <span class="cider-lock-status-label">Now Playing</span>
              </div>
              <div class="cider-lock-track-title" id="cider-lock-track-title">Cider IDE Lyrics</div>
              <div class="cider-lock-track-artist" id="cider-lock-track-artist">Playing in Cider</div>
            </div>
            <div class="cider-lock-progress"><div class="cider-lock-progress-fill" id="cider-lock-progress-fill"></div></div>
          </div>
          <div class="cider-lock-hint">
            ${SVG_ICONS.chevronUp}
            <kbd class="cider-lock-kbd">Click</kbd>
            <kbd class="cider-lock-kbd">Move</kbd>
            <kbd class="cider-lock-kbd">Any Key</kbd>
            <span>to unlock</span>
          </div>
        </div>
      `;
      this._lockRefs = {
        clock: this.lockOverlay.querySelector("#cider-lock-clock"),
        date: this.lockOverlay.querySelector("#cider-lock-date"),
        title: this.lockOverlay.querySelector("#cider-lock-track-title"),
        artist: this.lockOverlay.querySelector("#cider-lock-track-artist"),
        art: this.lockOverlay.querySelector("#cider-lock-art"),
        statusLabel: this.lockOverlay.querySelector(".cider-lock-status-label"),
        pulseDot: this.lockOverlay.querySelector(".cider-lock-pulse-dot"),
        progressFill: this.lockOverlay.querySelector("#cider-lock-progress-fill")
      };
      this.lockOverlay.addEventListener("click", () => this.deactivateLockOrScreensaver());
    }

    const host = this.root || document.body;
    if (this.lockOverlay.parentElement !== host) host.appendChild(this.lockOverlay);
    this.lockOverlay.style.display = "flex";
    this.root?.classList.remove("is-screensaver-active");
    if (this.pill) this.pill.style.display = "none";

    this.updateLockClockAndTrack();
    if (this._lockClockTimer) clearInterval(this._lockClockTimer);
    this._lockClockTimer = setInterval(() => this.updateLockClockAndTrack(), 1000);
  },

  mountScreensaverClock() {
    if (!this.screensaverClock) {
      this.screensaverClock = document.createElement("div");
      this.screensaverClock.id = "cider-ide-screensaver-clock";
    }
    const host = this.root || document.body;
    if (this.screensaverClock.parentElement !== host) host.appendChild(this.screensaverClock);
    this.screensaverClock.style.display = "flex";
    this.root?.classList.add("is-screensaver-active");
    document.body.classList.add("cider-ide-screensaver-active");
    if (this.pill) this.pill.style.display = "none";
    if (this.lockOverlay) this.lockOverlay.style.display = "none";

    this.updateScreensaverClock();
    if (this._screensaverClockTimer) clearInterval(this._screensaverClockTimer);
    this._screensaverClockTimer = setInterval(() => this.updateScreensaverClock(), 1000);
  },

  updateLockClockAndTrack() {
    if (!this.lockOverlay) return;
    const r = this._lockRefs || {};
    const now = new Date();
    if (r.clock) r.clock.textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (r.date) r.date.textContent = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

    const am = this.getAppleMusicStore();
    const mk = window.MusicKit?.getInstance?.();
    const isPlaying = am ? Boolean(am.isPlaying) : (mk ? Boolean(mk.isPlaying) : Boolean(this.isPlaying));
    const attrs = am?.nowPlayingItem?.attributes || mk?.nowPlayingItem?.attributes || mk?.nowPlayingItem || {};
    const title = attrs.name || attrs.title || "Listening in Cider";
    const artist = attrs.artistName || attrs.albumName || "3D IDE Lyric Visualizer";

    if (r.statusLabel) r.statusLabel.textContent = isPlaying ? "Now Playing" : "Paused";
    if (r.pulseDot) {
      r.pulseDot.classList.toggle("is-paused", !isPlaying);
      r.pulseDot.style.animationPlayState = isPlaying ? "running" : "paused";
      r.pulseDot.style.opacity = isPlaying ? "1" : "0.35";
    }
    if (r.title && r.title.textContent !== title) r.title.textContent = title;
    if (r.artist && r.artist.textContent !== artist) r.artist.textContent = artist;

    if (r.art) {
      const nextLockArt = resolveArtworkUrls(attrs, am, mk).thumb || LOCK_ART_FALLBACK_URI;
      if (r.art.getAttribute("src") !== nextLockArt) r.art.src = nextLockArt;
      r.art.style.display = "block";
    }
    if (r.progressFill) {
      const curTime = am && typeof am.currentTime === "number" ? am.currentTime : (mk?.currentPlaybackTime ?? this.currentTime ?? 0);
      const dur = am && typeof am.duration === "number" && am.duration > 0 ? am.duration : (mk?.currentPlaybackDuration ?? this.duration ?? 0);
      const pct = dur > 0 ? Math.min(100, Math.max(0, (curTime / dur) * 100)) : 0;
      r.progressFill.style.width = `${pct.toFixed(1)}%`;
    }
  },

  updateScreensaverClock() {
    if (!this.screensaverClock) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const dateStr = now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
    this.screensaverClock.textContent = `${timeStr}  •  ${dateStr}`;
  }
};
