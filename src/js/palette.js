import {
  DEFAULT_PALETTE,
  isSolidBackdrop,
  normalizeCuratedTheme,
  normalizeNeonColorMode,
  rgbToHsl,
  hslToHex,
  hslToRgba,
  resolveArtworkUrls
} from "./constants.js";

const PALETTE_CACHE_MAX = 16;

export const paletteMethods = {
  rgbToHsl,
  hslToHex,
  hslToRgba,

  refreshCurrentTrackArtwork(force = false) {
    const am = this.getAppleMusicStore();
    const mk = window.MusicKit?.getInstance?.();
    const liveTrack = this.getNowPlayingTrack();
    const attrs = liveTrack?.attributes || liveTrack || {};
    const artUrl = resolveArtworkUrls(attrs, am, mk).thumb;
    if (artUrl && (force || artUrl !== this.lastArtworkTrackUrl)) {
      this.lastArtworkTrackUrl = artUrl;
      this.extractAndApplyArtworkUrl(artUrl);
    }
  },

  computeComplementaryGlowPair(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!m) return { primary: "#38e8ff", secondary: "#ff4fa8" };
    const n = parseInt(m[1], 16);
    const { h } = rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return {
      primary: hslToHex((h + 180) % 360, 0.96, 0.64),
      secondary: hslToHex((h + 214) % 360, 0.94, 0.56)
    };
  },

  applyContrastGlowToCSS(pair) {
    const p = pair || { primary: "#38e8ff", secondary: "#ff4fa8" };
    for (const el of [document.documentElement, this.root]) {
      if (!el) continue;
      el.style.setProperty("--contrast-glow", p.primary);
      el.style.setProperty("--contrast-glow-alt", p.secondary);
    }
  },

  syncActiveNeonGlowVars(p = this.palette) {
    const pal = p || DEFAULT_PALETTE;
    const mode = normalizeNeonColorMode(this.settings?.neonColorMode);
    const contrastPair = this._albumContrastGlow || this.computeComplementaryGlowPair(pal.keyword);
    this.applyContrastGlowToCSS(contrastPair);
    const activePair = mode === "theme"
      ? { primary: pal.keyword, secondary: pal.method || pal.keyword }
      : contrastPair;
    for (const el of [document.documentElement, this.root]) {
      if (!el) continue;
      el.style.setProperty("--neon-glow", activePair.primary);
      el.style.setProperty("--neon-glow-alt", activePair.secondary);
      el.style.setProperty("--cursor-glow", activePair.primary);
    }
  },

  applyAdaptiveScrimVars(avgL) {
    if (!this.root) return;
    const solid = isSolidBackdrop(this.settings?.backdropMode);
    if (solid || this.settings?.adaptiveScrim === false || typeof avgL !== "number" || !Number.isFinite(avgL)) {
      this.root.style.removeProperty("--art-scrim-center");
      this.root.style.removeProperty("--art-scrim-edge");
      this.root.style.removeProperty("--art-img-brightness");
      return;
    }
    const L = Math.max(0, Math.min(1, avgL));
    let center, edge, brightness;
    if (L <= 0.35) {
      center = 0.18;
      edge = 0.56;
      brightness = 0.95;
    } else if (L < 0.62) {
      const t = (L - 0.35) / 0.27;
      center = 0.18 + t * 0.14;
      edge = 0.56 + t * 0.12;
      brightness = 0.95 - t * 0.07;
    } else {
      const t = Math.min(1, (L - 0.62) / 0.38);
      center = 0.32 + t * 0.26;
      edge = 0.68 + t * 0.18;
      brightness = 0.88 - t * 0.10;
    }
    this.root.style.setProperty("--art-scrim-center", center.toFixed(3));
    this.root.style.setProperty("--art-scrim-edge", edge.toFixed(3));
    this.root.style.setProperty("--art-img-brightness", brightness.toFixed(3));
  },

  extractAndApplyArtworkUrl(url) {
    if (!url) return;
    const reqId = (this._artworkReqId = (this._artworkReqId || 0) + 1);
    if (this._paletteCache && this._paletteCache.has(url)) {
      const cached = this._paletteCache.get(url);
      this._paletteCache.delete(url);
      this._paletteCache.set(url, cached);
      this._lastAvgLuminance = cached.avgL;
      this.applyAdaptiveScrimVars(cached.avgL);
      this._albumContrastGlow = { ...cached.albumContrastGlow };
      if (this.settings.matchSongTheme && normalizeCuratedTheme(this.settings.curatedTheme) === "song" && cached.palette) {
        this.palette = { ...cached.palette, waves: [...cached.palette.waves] };
        this.applyPaletteToCSS(this.palette);
      } else {
        this.syncActiveNeonGlowVars(this.palette);
      }
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (this._destroyed || reqId !== this._artworkReqId) return;
      try {
        const off = document.createElement("canvas");
        off.width = 64;
        off.height = 64;
        const octx = off.getContext("2d");
        if (!octx) return;
        octx.drawImage(img, 0, 0, 64, 64);
        const data = octx.getImageData(0, 0, 64, 64).data;

        const buckets = [];
        let sumX = 0, sumY = 0, weightSum = 0, totalL = 0, totalS = 0, pixelCount = 0;
        for (let i = 0; i < data.length; i += 16) {
          const { h, s, l } = rgbToHsl(data[i], data[i + 1], data[i + 2]);
          totalL += l;
          totalS += s;
          pixelCount++;
          if (s > 0.14 && l > 0.08 && l < 0.92) {
            buckets.push({ h, s, l, score: s * (1 - Math.abs(l - 0.5) * 0.8) });
          }
          if (s > 0.10 && l > 0.05 && l < 0.95) {
            const rad = (h * Math.PI) / 180;
            const w = (0.25 + s * 1.4) * (1 - Math.abs(l - 0.5) * 0.7);
            sumX += Math.cos(rad) * w;
            sumY += Math.sin(rad) * w;
            weightSum += w;
          }
        }

        let h1 = 36, h2 = 205, baseSat = 0.78;
        if (buckets.length >= 5) {
          baseSat = 0.88;
          buckets.sort((a, b) => b.score - a.score);
          h1 = buckets[Math.floor(buckets.length * 0.05)].h;
          const distinct = buckets.find((b) => {
            const diff = Math.abs(b.h - h1);
            return Math.min(diff, 360 - diff) >= 48;
          });
          h2 = distinct ? distinct.h : (h1 + 305) % 360;
        }

        const avgL = pixelCount ? totalL / pixelCount : 0.35;
        const avgS = pixelCount ? totalS / pixelCount : 0;
        this._lastAvgLuminance = avgL;
        this.applyAdaptiveScrimVars(avgL);

        let contrastH1, contrastH2, glowL1, glowL2;
        if (weightSum > 0.25 && avgS >= 0.12) {
          const domH = ((Math.atan2(sumY, sumX) * 180) / Math.PI + 360) % 360;
          contrastH1 = (domH + 180) % 360;
          contrastH2 = (contrastH1 + 34) % 360;
          glowL1 = avgL > 0.56 ? 0.56 : 0.66;
          glowL2 = avgL > 0.56 ? 0.48 : 0.56;
        } else if (avgL >= 0.48) {
          contrastH1 = 330;
          contrastH2 = 262;
          glowL1 = 0.54;
          glowL2 = 0.48;
        } else {
          contrastH1 = 190;
          contrastH2 = 318;
          glowL1 = 0.66;
          glowL2 = 0.58;
        }
        const contrastGlow = hslToHex(contrastH1, 0.98, glowL1);
        const contrastGlowAlt = hslToHex(contrastH2, 0.95, glowL2);
        this._albumContrastGlow = { primary: contrastGlow, secondary: contrastGlowAlt };

        const h3 = (h1 + 115) % 360;
        const hOp = (h1 + 175) % 360;
        const hArg = (h2 + 190) % 360;
        const computedPalette = {
          bgCore: hslToHex(h1, 0.38, 0.035),
          keyword: hslToHex(h1, Math.min(0.96, baseSat + 0.08), 0.76),
          method: hslToHex(h2, Math.min(0.95, baseSat + 0.06), 0.78),
          property: hslToHex(h3, Math.min(0.90, baseSat + 0.04), 0.81),
          variable: "#fff8f2",
          arg: hslToHex(hArg, Math.min(0.88, baseSat), 0.86),
          bracket: hslToHex((h1 + 48) % 360, 0.92, 0.80),
          operator: hslToHex(hOp, 0.94, 0.80),
          dot: hslToHex(hOp, 0.96, 0.82),
          cursorTop: hslToHex(h1, 0.98, 0.76),
          cursorMid: hslToHex(h2, 0.95, 0.65),
          cursorBot: hslToHex(h3, 0.92, 0.58),
          cursorGlow: contrastGlow,
          waves: [
            hslToRgba(h1, 0.75, 0.46, 0.24),
            hslToRgba(h2, 0.72, 0.44, 0.26),
            hslToRgba(hOp, 0.68, 0.45, 0.20),
            hslToRgba(h3, 0.70, 0.42, 0.22),
            hslToRgba(hArg, 0.65, 0.46, 0.22)
          ]
        };

        if (this._paletteCache) {
          if (this._paletteCache.size >= PALETTE_CACHE_MAX) {
            this._paletteCache.delete(this._paletteCache.keys().next().value);
          }
          this._paletteCache.set(url, {
            palette: { ...computedPalette, waves: [...computedPalette.waves] },
            albumContrastGlow: { ...this._albumContrastGlow },
            avgL
          });
        }

        this.syncActiveNeonGlowVars(this.palette);
        if (!this.settings.matchSongTheme) return;

        this.palette = computedPalette;
        this.applyPaletteToCSS(this.palette);
      } catch {}
    };
    img.onerror = () => {};
    img.src = url;
  },

  applyPaletteToCSS(p) {
    const style = document.documentElement.style;
    style.setProperty("--bg-core", p.bgCore);
    style.setProperty("--tok-keyword", p.keyword);
    style.setProperty("--tok-method", p.method);
    style.setProperty("--tok-property", p.property);
    style.setProperty("--tok-variable", p.variable);
    style.setProperty("--tok-arg", p.arg);
    style.setProperty("--tok-bracket", p.bracket);
    style.setProperty("--tok-operator", p.operator);
    style.setProperty("--tok-dot", p.dot);
    style.setProperty("--cursor-top", p.cursorTop);
    style.setProperty("--cursor-mid", p.cursorMid);
    style.setProperty("--cursor-bot", p.cursorBot);
    this.syncActiveNeonGlowVars(p);
    this._lastTypingSig = "";
    this.updateCachedBgGlow();
    this.updateTokenVisuals(this.getSyncAdjustedTime(this.currentTime));
  }
};
