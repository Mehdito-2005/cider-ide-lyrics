export const storesMethods = {
  invalidateStoreCache() {
    this._piniaStoreMap = null;
    this._piniaAppEl = null;
    this._cachedPiniaAmStore = null;
    this._cachedPfStore = null;
    this._cachedLyricStore = null;
    this._cachedAppStateStore = null;
  },

  getPiniaStoreMap() {
    const amDirect = window.__PLUGINSYS__?.Stores?.appleMusicStore;
    if (amDirect?._p?._s) return amDirect._p._s;

    if (this._piniaStoreMap && this._piniaStoreMap.size > 0 && (!this._piniaAppEl || this._piniaAppEl.isConnected)) {
      return this._piniaStoreMap;
    }

    const appEl = document.querySelector("#app") || document.body?.firstElementChild;
    const vueApp = window.CiderApp?.app || appEl?.__vue_app__ || window.__VUE_APP__;
    const directPinia =
      vueApp?.config?.globalProperties?.$pinia ||
      vueApp?._context?.provides?.pinia;

    let found = directPinia?._s || null;
    if (!found) {
      const provides = vueApp?._context?.provides;
      if (provides) {
        for (const s of Object.getOwnPropertySymbols(provides)) {
          if (provides[s]?._s instanceof Map) {
            found = provides[s]._s;
            break;
          }
        }
        if (!found) {
          for (const k of Object.keys(provides)) {
            if (provides[k]?._s instanceof Map) {
              found = provides[k]._s;
              break;
            }
          }
        }
      }
    }

    if (found) {
      if (found !== this._piniaStoreMap) {
        this._cachedPiniaAmStore = null;
        this._cachedPfStore = null;
        this._cachedLyricStore = null;
        this._cachedAppStateStore = null;
      }
      this._piniaStoreMap = found;
      this._piniaAppEl = appEl || null;
    }
    return found;
  },

  getAppleMusicStore() {
    const direct = window.__PLUGINSYS__?.Stores?.appleMusicStore;
    if (direct) return direct;
    const storeMap = this.getPiniaStoreMap();
    if (!storeMap) return null;
    if (!this._cachedPiniaAmStore) {
      this._cachedPiniaAmStore =
        storeMap.get("apple-music-store") ||
        storeMap.get("apple-music") ||
        storeMap.get("appleMusicStore") ||
        storeMap.get("playback-facade") ||
        storeMap.get("player") ||
        null;
    }
    return this._cachedPiniaAmStore;
  },

  getPlaybackFacadeStore() {
    const storeMap = this.getPiniaStoreMap();
    if (!storeMap) return null;
    if (!this._cachedPfStore) {
      this._cachedPfStore = storeMap.get("playback-facade") || null;
    }
    return this._cachedPfStore;
  },

  getLyricStore() {
    const storeMap = this.getPiniaStoreMap();
    if (storeMap) {
      if (!this._cachedLyricStore) {
        this._cachedLyricStore = storeMap.get("lyric-store") || storeMap.get("lyrics") || null;
      }
      if (this._cachedLyricStore) return this._cachedLyricStore;
    }
    return window.__PLUGINSYS__?.Stores?.lyricStore || null;
  },

  getAppStateStore() {
    const storeMap = this.getPiniaStoreMap();
    if (!storeMap) return null;
    if (!this._cachedAppStateStore) {
      this._cachedAppStateStore = storeMap.get("app-state") || null;
    }
    return this._cachedAppStateStore;
  },

  getNowPlayingTrack() {
    const am = this.getAppleMusicStore();
    const pf = this.getPlaybackFacadeStore();
    const mk = window.MusicKit?.getInstance?.();
    return (
      am?.nowPlayingItem ||
      pf?.nowPlayingItem ||
      mk?.nowPlayingItem ||
      am?.settledNowPlaying ||
      am?.nowPlayingExtended ||
      null
    );
  },

  getTrackUniqueKey(trackOverride = null) {
    const am = this.getAppleMusicStore();
    const pf = this.getPlaybackFacadeStore();
    const mk = window.MusicKit?.getInstance?.();
    const liveItem =
      trackOverride ||
      am?.nowPlayingItem ||
      pf?.nowPlayingItem ||
      mk?.nowPlayingItem ||
      am?.nowPlayingExtended ||
      null;
    if (!liveItem) return null;

    const name = String(liveItem?.attributes?.name || liveItem?.name || liveItem?.title || "")
      .trim()
      .toLowerCase();
    const artist = String(liveItem?.attributes?.artistName || liveItem?.artistName || "")
      .trim()
      .toLowerCase();
    const album = String(liveItem?.attributes?.albumName || liveItem?.albumName || "")
      .trim()
      .toLowerCase();

    // Metadata key stays stable when Cider resolves a library ID ("i.xxx") to a catalog ID mid-song
    if (name) return `track::${name}::${artist}::${album}`;

    const id =
      liveItem?.id ||
      liveItem?.songId ||
      liveItem?.attributes?.playParams?.catalogId ||
      liveItem?.attributes?.playParams?.id ||
      pf?.nowPlayingId ||
      "";
    return id ? `id::${id}` : null;
  },

  formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  },

  togglePlayPause() {
    const am = this.getAppleMusicStore();
    if (am) {
      if (typeof am.playpause === "function") am.playpause();
      else if (am.isPlaying && typeof am.pause === "function") am.pause();
      else if (typeof am.play === "function") am.play();
    } else {
      const mk = window.MusicKit?.getInstance?.();
      if (mk) {
        if (mk.isPlaying) mk.pause?.();
        else mk.play?.();
      }
    }
    this.audioState.bassPulse = Math.max(this.audioState.bassPulse, 0.7);
    setTimeout(() => this.updatePlayerDockUI(), 60);
  },

  skipPrevTrack() {
    const am = this.getAppleMusicStore();
    if (am && typeof am.skipToPrevious === "function") {
      if ((am.currentTime || 0) > 3.5 && typeof am.seekTo === "function") {
        am.seekTo(0);
      } else {
        am.skipToPrevious();
      }
    } else {
      window.MusicKit?.getInstance?.()?.skipToPreviousItem?.();
    }
    setTimeout(() => this.updatePlayerDockUI(), 120);
  },

  skipNextTrack() {
    const am = this.getAppleMusicStore();
    if (am && typeof am.skipToNext === "function") {
      am.skipToNext();
    } else {
      window.MusicKit?.getInstance?.()?.skipToNextItem?.();
    }
    setTimeout(() => this.updatePlayerDockUI(), 120);
  },

  seekToTime(sec) {
    const target = Math.max(0, Number(sec) || 0);
    const am = this.getAppleMusicStore();
    if (am && typeof am.seekTo === "function") {
      try {
        am.seekTo(target);
        if (!am.isPlaying && typeof am.play === "function") am.play();
      } catch (err) {
        console.warn("[Cider IDE Lyrics] seekTo error:", err);
      }
    } else {
      window.MusicKit?.getInstance?.()?.seekToTime?.(target);
    }
    this.currentTime = target + 0.05;
    this._lastRawAudioTime = this.currentTime;
    this.domSyncedTime = this.currentTime;
    this.audioState.bassPulse = Math.max(this.audioState.bassPulse, 0.85);
    this.syncWordCursor(this.getSyncAdjustedTime(this.currentTime), true);
    this.updatePlayerDockUI();
  },

  jumpRelativeLine(delta) {
    if (!this.compiledLines.length) return;
    const baseIdx = this.activeLineIndex >= 0 ? this.activeLineIndex : 0;
    const targetIdx = Math.max(0, Math.min(this.compiledLines.length - 1, baseIdx + delta));
    const targetLine = this.compiledLines[targetIdx];
    const domNodes = this.getValidLyricLineNodes();
    if (domNodes && domNodes[targetIdx] && (domNodes.length === this.compiledLines.length || !targetLine?.hasRealTimestamp)) {
      try {
        domNodes[targetIdx].click();
        this.lastDomActiveIdx = targetIdx;
        if (targetLine) {
          this.currentTime = targetLine.start + 0.05;
          this._lastRawAudioTime = this.currentTime;
          this.domSyncedTime = this.currentTime;
          this.syncWordCursor(this.getSyncAdjustedTime(this.currentTime), true);
        }
        return;
      } catch {}
    }
    if (targetLine) this.seekToTime(targetLine.start);
  },

  setVolume(val) {
    const clamped = Math.max(0, Math.min(1, Number(val)));
    const am = this.getAppleMusicStore();
    if (am && "volume" in am) {
      am.volume = clamped;
    } else {
      const mk = window.MusicKit?.getInstance?.();
      if (mk) mk.volume = clamped;
    }
    if (clamped > 0.01) this.lastMutedVolume = clamped;
    this.updatePlayerDockUI();
  },

  toggleMute() {
    const am = this.getAppleMusicStore();
    const cur = am?.volume ?? 1;
    if (cur > 0.01) {
      this.lastMutedVolume = cur;
      this.setVolume(0);
    } else {
      this.setVolume(this.lastMutedVolume || 0.8);
    }
  },

  toggleShuffle() {
    const am = this.getAppleMusicStore();
    if (am && typeof am.toggleQueueShuffle === "function") {
      am.toggleQueueShuffle();
      setTimeout(() => this.updatePlayerDockUI(), 80);
    }
  },

  toggleRepeat() {
    const am = this.getAppleMusicStore();
    if (am && typeof am.toggleRepeatMode === "function") {
      am.toggleRepeatMode();
      setTimeout(() => this.updatePlayerDockUI(), 80);
    }
  }
};
