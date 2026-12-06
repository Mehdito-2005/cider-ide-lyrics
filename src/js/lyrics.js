import { RTL_REGEX, CJK_REGEX, CJK_TOKEN_REGEX } from "./constants.js";

const SYNTAX_PATTERN_MAP = {
  classic: 0,
  oop: 1,
  control: 2,
  pattern: 3,
  loops: 4,
  python: 5,
  javascript: 6,
  dict: 7,
  chain: 8
};

function normalizeMatchKey(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\u200c\u200d]/gu, "");
}

function readDomAnnotations(node) {
  const roman = (node.querySelector?.(".clp-roman, .lyric-text-romanized")?.textContent || "").trim();
  const trans = (node.querySelector?.(".clp-trans, .lyric-text-translated")?.textContent || "").trim();
  const bg = Array.from(node.querySelectorAll?.(".background-vocal, .clp-word-bg") || [])
    .map((el) => (el.textContent || "").trim())
    .filter(Boolean)
    .join(" ")
    .trim();
  return { roman, trans, bg };
}

export const lyricsMethods = {
  updateTextDirection(applyToDom = false, lines = this.compiledLines) {
    const dir = this.settings.textDirection || "auto";
    if (dir === "rtl") this.isRtlSong = true;
    else if (dir === "ltr") this.isRtlSong = false;
    else {
      this.isRtlSong = (lines || []).some((l) => {
        if (typeof l === "string") return RTL_REGEX.test(l);
        if (l?.isRtl) return true;
        const txt = l?.text || (Array.isArray(l?.words)
          ? l.words.map((w) => (typeof w === "string" ? w : (w?.text || ""))).join(" ")
          : "");
        return RTL_REGEX.test(txt);
      });
    }

    if (applyToDom) {
      if (this.codePlane) this.codePlane.classList.toggle("is-rtl", !!this.isRtlSong);
      (this.cachedLineNodes || []).forEach((node, idx) => {
        const el = node?.row || node;
        const lineObj = this.compiledLines?.[idx];
        const rowRtl = dir === "ltr" ? false : (dir === "rtl" ? true : Boolean(this.isRtlSong || lineObj?.isRtl));
        if (el?.classList) el.classList.toggle("is-rtl", rowRtl);
      });
    }
  },

  getValidLyricLineNodes() {
    const primary = document.querySelectorAll(
      ".lyric-line:not([aria-hidden='true']):not(.collapsable):not(.lyric-background-vocal)"
    );
    if (primary.length > 0) return primary;
    const clp = document.querySelectorAll(".clp-line:not(.clp-line-bg):not(.clp-line-credit)");
    if (clp.length > 0) {
      const nonInterlude = Array.from(clp).filter((el) => !el.querySelector(".clp-dots"));
      if (nonInterlude.length > 0) return nonInterlude;
    }
    return document.querySelectorAll(".am-lyrics .lyric, [data-lyric-line]");
  },

  extractStructuredWordsFromStoreLine(l) {
    const rawWordEntries = Array.isArray(l?.words)
      ? l.words.filter((w) => w && !w.isBackground && !w.empty)
      : [];

    if (rawWordEntries.length > 0) {
      const hasSubWords = rawWordEntries.some((w) => Array.isArray(w.words) && w.words.length > 0);
      const hasTrailingSpaces = !hasSubWords && rawWordEntries.some((w) => /\s$/.test(String(w.text || "")));

      const groupedWords = [];
      if (hasTrailingSpaces) {
        let cur = null;
        for (const w of rawWordEntries) {
          const rawStr = String(w.text || "");
          const piece = rawStr.trim();
          const endsWord = /\s$/.test(rawStr);
          if (!piece) {
            if (cur) {
              groupedWords.push(cur);
              cur = null;
            }
            continue;
          }
          const wStart = typeof w.start === "number" ? w.start : undefined;
          const wEnd = typeof w.end === "number" ? w.end : undefined;
          if (!cur) {
            cur = { text: piece, start: wStart, end: wEnd, syllables: [{ text: piece, start: wStart, end: wEnd }] };
          } else {
            cur.text += piece;
            if (typeof wEnd === "number") cur.end = wEnd;
            cur.syllables.push({ text: piece, start: wStart, end: wEnd });
          }
          if (endsWord) {
            groupedWords.push(cur);
            cur = null;
          }
        }
        if (cur) groupedWords.push(cur);
      } else {
        for (const w of rawWordEntries) {
          const subList = Array.isArray(w.words) && w.words.length > 0
            ? w.words.filter((sw) => sw && !sw.isBackground)
            : null;
          const rawText = subList
            ? subList.map((sw) => String(sw.text || "")).join("")
            : String(w.text || "");
          const trimmed = rawText.trim();
          if (!trimmed) continue;

          const wStart =
            typeof w.start === "number"
              ? w.start
              : (typeof subList?.[0]?.start === "number" ? subList[0].start : undefined);
          const wEnd =
            typeof w.end === "number"
              ? w.end
              : (typeof subList?.[subList.length - 1]?.end === "number" ? subList[subList.length - 1].end : undefined);

          const parts = trimmed.split(/\s+/).filter(Boolean);
          if (parts.length > 1) {
            const totalChars = parts.reduce((acc, p) => acc + Math.max(1, p.length), 0);
            const span =
              typeof wStart === "number" && typeof wEnd === "number" && wEnd > wStart
                ? wEnd - wStart
                : parts.length * 0.28;
            let accChars = 0;
            for (const part of parts) {
              const pStart = typeof wStart === "number" ? wStart + (span * accChars) / totalChars : undefined;
              accChars += Math.max(1, part.length);
              const pEnd = typeof wStart === "number" ? wStart + (span * accChars) / totalChars : undefined;
              groupedWords.push({ text: part, start: pStart, end: pEnd });
            }
          } else {
            groupedWords.push({
              text: trimmed,
              start: wStart,
              end: wEnd,
              syllables: subList && subList.length > 1
                ? subList.map((sw) => ({ text: String(sw.text || "").trim(), start: sw.start, end: sw.end }))
                : undefined
            });
          }
        }
      }

      if (groupedWords.length > 0) return groupedWords;
    }

    const fallbackText = String(l?.text || "").trim();
    if (!fallbackText) return [];
    return fallbackText.split(/\s+/).filter(Boolean).map((w) => ({ text: w, start: undefined, end: undefined }));
  },

  getLyricsFromCiderStore() {
    const lStore = this.getLyricStore();
    if (!lStore) return null;

    const rawList = lStore?.lyricStore;
    const list = Array.isArray(rawList) ? rawList : (Array.isArray(rawList?.value) ? rawList.value : []);

    const am = this.getAppleMusicStore();
    const pf = this.getPlaybackFacadeStore();
    const mk = window.MusicKit?.getInstance?.();
    const liveNp = am?.nowPlayingItem || pf?.nowPlayingItem || mk?.nowPlayingItem || null;
    const extNp = am?.nowPlayingExtended || null;
    const settledNp = am?.settledNowPlaying || null;

    const liveName = String(liveNp?.attributes?.name || liveNp?.name || liveNp?.title || "").trim();
    const extName = String(extNp?.attributes?.name || extNp?.name || extNp?.title || "").trim();
    const useExt = !liveNp || !liveName || !extName || liveName.toLowerCase() === extName.toLowerCase();

    const sources = [liveNp, useExt ? extNp : null, settledNp].filter(Boolean);
    const candidates = [];
    if (pf?.nowPlayingId) candidates.push(String(pf.nowPlayingId));
    for (const src of sources) {
      for (const v of [
        src?.id,
        src?.songId,
        src?._songId,
        src?.attributes?.playParams?.catalogId,
        src?.attributes?.playParams?.id,
        src?.attributes?.playParams?.reportingId,
        src?.playParams?.catalogId,
        src?.playParams?.id,
        src?.relationships?.catalog?.data?.[0]?.id
      ]) {
        if (v) candidates.push(String(v));
      }
    }

    const allCids = new Set();
    for (const c of candidates) {
      allCids.add(c);
      allCids.add(c.replace(/^i\./, ""));
      allCids.add(`i.${c}`);
    }

    const hasWordLevel = (entry) =>
      Array.isArray(entry?.lyrics) &&
      entry.lyrics.some((l) => Array.isArray(l?.words) && l.words.length > 0);

    let matched = null;
    let isCidVerified = false;

    if (allCids.size > 0 && typeof lStore?.getAnswer === "function") {
      for (const cid of allCids) {
        try {
          const ans = lStore.getAnswer(cid, "Word") || lStore.getAnswer(cid, "Line") || lStore.getAnswer(cid);
          if (ans?.lyrics?.length) {
            matched = ans;
            isCidVerified = true;
            if (hasWordLevel(ans)) break;
          }
        } catch {}
      }
    }
    if ((!matched || !hasWordLevel(matched)) && allCids.size > 0 && typeof lStore?.getDecidedLyrics === "function") {
      for (const cid of allCids) {
        try {
          const decided = lStore.getDecidedLyrics(cid, "Word") || lStore.getDecidedLyrics(cid, "Line");
          if (decided?.lyrics?.length) {
            matched = decided;
            isCidVerified = true;
            if (hasWordLevel(decided)) break;
          }
        } catch {}
      }
    }
    if ((!matched || !hasWordLevel(matched)) && allCids.size > 0 && list.length > 0) {
      let fallbackEntry = matched;
      for (let i = list.length - 1; i >= 0; i--) {
        const entry = list[i];
        const entryCids = [
          entry?.songId, entry?.cid, entry?.id, entry?.trackId,
          entry?.catalogId, entry?.playParams?.id, entry?.playParams?.catalogId
        ].filter(Boolean).map(String);

        if (entry?.lyrics?.length && entryCids.some((c) => allCids.has(c) || allCids.has(c.replace(/^i\./, "")))) {
          isCidVerified = true;
          if (hasWordLevel(entry)) {
            matched = entry;
            break;
          }
          if (!fallbackEntry) fallbackEntry = entry;
        }
      }
      if (!matched && fallbackEntry) matched = fallbackEntry;
    }

    if (!matched) {
      const directLyrics = Array.isArray(lStore?.lyrics)
        ? lStore.lyrics
        : (Array.isArray(lStore?.currentLyrics) ? lStore.currentLyrics : null);
      if (directLyrics && directLyrics.length > 0) {
        matched = { lyrics: directLyrics };
        isCidVerified = false;
      }
    }

    if (!matched?.lyrics?.length) return null;

    const items = [];
    let pendingEmptyMarker = false;
    matched.lyrics.forEach((l, idx) => {
      if (l?.empty) {
        pendingEmptyMarker = true;
        return;
      }
      if (l?.isCredit) return;
      if (l?.isBackground) {
        const bgWords = Array.isArray(l.words)
          ? l.words.map((w) => (typeof w === "string" ? w : w?.text || "")).filter(Boolean).join(" ").trim()
          : String(l?.text || "").trim();
        if (bgWords && items.length > 0) {
          const prev = items[items.length - 1];
          prev.bgText = prev.bgText ? `${prev.bgText} / ${bgWords}` : bgWords;
        }
        return;
      }

      const structuredWords = this.extractStructuredWordsFromStoreLine(l);
      if (!structuredWords.length) return;
      const words = structuredWords.map((w) => w.text);
      const text = words.join(" ").trim();
      if (!text) return;

      const hasWordTimes = structuredWords.some((w) => typeof w.start === "number");
      const roman = String(l.roman || l.romanized || l.romanization || l.transliteration || l.textRomanized || "").trim();
      const trans = String(l.trans || l.translation || l.translated || l.textTranslated || "").trim();
      const inlineBg = Array.isArray(l.words)
        ? l.words.filter((w) => w && w.isBackground && !w.empty).map((w) => w.text || "").filter(Boolean).join(" ").trim()
        : "";
      const bgText = String(l.bgText || l.backgroundText || inlineBg || "").trim();

      items.push({
        startTime: typeof l.start === "number" ? l.start : idx * 2.6,
        endTime: typeof l.end === "number" ? l.end : undefined,
        words,
        wordTimings: hasWordTimes ? structuredWords : undefined,
        wordTimes: hasWordTimes ? structuredWords.map((w) => w.start) : undefined,
        wordEndTimes: hasWordTimes ? structuredWords.map((w) => w.end) : undefined,
        hasRealTimestamp: typeof l.start === "number",
        afterEmptyMarker: pendingEmptyMarker,
        roman,
        trans,
        bgText,
        text
      });
      pendingEmptyMarker = false;
    });

    if (items.length === 0) return null;
    const textSig = items.map((it) => it.text.toLowerCase()).join("|");
    if (isCidVerified) {
      if (this.staleLyricsTextSig === textSig) this.staleLyricsTextSig = "";
      return items;
    }
    const isStaleActive = Date.now() < (this.staleLyricsExpireAt || 0);
    if (isStaleActive && this.staleLyricsTextSig && textSig === this.staleLyricsTextSig) {
      return null;
    }
    return items;
  },

  extractWordsFromLyricNode(node) {
    const clpMain = node.querySelector?.(".clp-main");
    if (clpMain) {
      const clpWords = clpMain.querySelectorAll(".clp-word:not(.clp-word-bg)");
      if (clpWords.length > 0) {
        const words = [];
        let buf = "";
        clpWords.forEach((wEl) => {
          const piece = (wEl.textContent || "").trim();
          const hasGap = wEl.classList.contains("clp-gap") || wEl.parentElement?.classList?.contains("clp-gap");
          if (piece) buf += piece;
          if (hasGap && buf) {
            for (const p of buf.split(/\s+/)) if (p) words.push(p);
            buf = "";
          }
        });
        if (buf) {
          for (const p of buf.split(/\s+/)) if (p) words.push(p);
        }
        if (words.length > 0) return words;
      }
      const mainText = (clpMain.textContent || "").trim();
      if (mainText) return mainText.split(/\s+/).filter(Boolean);
    }

    const textEl = node.querySelector?.(".lyric-text") || node;
    const directWordNodes = textEl.querySelectorAll?.(
      ":scope > .plain-word, :scope > .one-word:not(.background-word), :scope > .lyric-word:not(.background-vocal):not(.background-word), :scope > ruby"
    );
    if (directWordNodes && directWordNodes.length > 0) {
      const words = [];
      directWordNodes.forEach((el) => {
        let w = "";
        if (el.classList.contains("lyric-word")) {
          w = el.getAttribute("data-text") || el.textContent || "";
        } else if (el.classList.contains("one-word")) {
          const subWords = el.querySelectorAll(".lyric-word");
          w = subWords.length > 0
            ? Array.from(subWords).map((sw) => sw.getAttribute("data-text") || sw.textContent || "").join("")
            : (el.textContent || "");
        } else if (el.tagName.toLowerCase() === "ruby") {
          const base = el.querySelector(".lyric-ruby-base, .plain-word, .lyric-word");
          w = base ? (base.getAttribute?.("data-text") || base.textContent || "") : (el.textContent || "");
        } else {
          w = el.textContent || "";
        }
        w = w.trim();
        if (w) {
          for (const part of w.split(/\s+/)) if (part) words.push(part);
        }
      });
      if (words.length > 0) return words;
    }

    const plainWords = textEl.querySelectorAll?.(".plain-word");
    if (plainWords && plainWords.length > 0) {
      const words = Array.from(plainWords).map((el) => (el.textContent || "").trim()).filter(Boolean);
      if (words.length > 0) return words;
    }

    if (textEl.cloneNode) {
      const clone = textEl.cloneNode(true);
      clone.querySelectorAll?.(
        ".clp-ts, .clp-trans, .clp-roman, .lyric-text-translated, .lyric-text-romanized, .background-vocal, .clp-word-bg"
      )?.forEach((n) => n.remove());
      const cleaned = (clone.textContent || "").trim();
      return cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
    }

    const raw = (textEl.innerText || textEl.textContent || "").trim();
    return raw ? raw.split(/\s+/).filter(Boolean) : [];
  },

  extractTimingFromDomNode(node) {
    try {
      const clpStart = parseFloat(node.dataset?.clpStart);
      const clpEnd = parseFloat(node.dataset?.clpEnd);
      const attrStart = !isNaN(clpStart)
        ? clpStart
        : parseFloat(node.dataset?.startTime ?? node.dataset?.time ?? node.dataset?.start);
      const attrEnd = !isNaN(clpEnd)
        ? clpEnd
        : parseFloat(node.dataset?.endTime ?? node.dataset?.end);

      const vueComp = node.__vueParentComponent;
      const candidates = [
        node.__vnode?.props?.line,
        node.__vnode?.props?.lyric,
        node.__vnode?.props?.item,
        node.__vnode?.props,
        vueComp?.props?.line,
        vueComp?.props?.lyric,
        vueComp?.props?.item,
        vueComp?.props,
        vueComp?.setupState?.line,
        vueComp?.setupState?.lyric,
        vueComp?.ctx?.line
      ];

      for (const cand of candidates) {
        if (!cand) continue;
        const s = typeof cand.start === "number" ? cand.start : (typeof cand.startTime === "number" ? cand.startTime : (typeof cand.begin === "number" ? cand.begin : undefined));
        const e = typeof cand.end === "number" ? cand.end : (typeof cand.endTime === "number" ? cand.endTime : undefined);
        if (typeof s === "number") {
          const structuredWords = Array.isArray(cand.words) ? this.extractStructuredWordsFromStoreLine(cand) : null;
          return {
            startTime: s,
            endTime: e,
            hasRealTimestamp: true,
            wordTimings: structuredWords?.some((w) => typeof w.start === "number") ? structuredWords : undefined
          };
        }
      }

      if (!isNaN(attrStart)) {
        return {
          startTime: attrStart,
          endTime: !isNaN(attrEnd) ? attrEnd : undefined,
          hasRealTimestamp: true
        };
      }
    } catch {}
    return null;
  },

  getDomLyricsTextSignature(lineNodes = null) {
    const nodes = lineNodes || this.getValidLyricLineNodes();
    if (!nodes || !nodes.length) return "";
    const parts = [];
    nodes.forEach((node) => {
      const words = this.extractWordsFromLyricNode(node);
      if (words.length > 0) parts.push(words.join(" ").toLowerCase().trim());
    });
    return parts.join("|");
  },

  scrapeVisibleCiderLyrics(forceRebuild = false) {
    try {
      const lineNodes = this.getValidLyricLineNodes();
      const storeItems = this.getLyricsFromCiderStore();
      const isStaleActive = Date.now() < (this.staleLyricsExpireAt || 0);
      const knownCurrentTrackSig = this.currentTrackId
        ? this.confirmedLyricsByTrack.get(this.currentTrackId)
        : null;
      const domTextSig = isStaleActive ? this.getDomLyricsTextSignature(lineNodes) : "";

      const isDomStale = Boolean(
        isStaleActive &&
          domTextSig &&
          domTextSig !== knownCurrentTrackSig &&
          (domTextSig === this.staleDomLyricsSig || domTextSig === this.staleLyricsTextSig)
      );

      let rawItems = [];

      if (storeItems && storeItems.length > 0) {
        let domMatchesStore = false;
        if (lineNodes && lineNodes.length > 0 && !isDomStale) {
          let matchCount = 0;
          const sampleCount = Math.min(lineNodes.length, 8);
          for (let i = 0; i < sampleCount; i++) {
            const dn = normalizeMatchKey(this.extractWordsFromLyricNode(lineNodes[i]).join(" "));
            if (dn && storeItems.some((st) => normalizeMatchKey(st.text) === dn)) matchCount++;
          }
          domMatchesStore = matchCount >= Math.max(1, Math.floor(sampleCount * 0.4));
        }

        if (domMatchesStore && lineNodes && lineNodes.length > 0) {
          let storeCursor = 0;
          lineNodes.forEach((node, idx) => {
            const extractedWords = this.extractWordsFromLyricNode(node);
            const domText = extractedWords.join(" ").trim();
            if (!domText) return;

            const domNorm = normalizeMatchKey(domText);
            let matchedStore = null;
            const searchEnd = Math.min(storeItems.length, storeCursor + 6);
            for (let k = Math.max(0, storeCursor - 1); k < searchEnd; k++) {
              if (normalizeMatchKey(storeItems[k].text) === domNorm) {
                matchedStore = storeItems[k];
                storeCursor = k + 1;
                break;
              }
            }
            if (!matchedStore && idx < storeItems.length) matchedStore = storeItems[idx];

            if (matchedStore) {
              const ann = readDomAnnotations(node);
              const words = matchedStore.words?.length > 0 ? matchedStore.words : extractedWords;
              rawItems.push({
                startTime: matchedStore.startTime,
                endTime: matchedStore.endTime,
                words,
                wordTimings: matchedStore.wordTimings,
                wordTimes: matchedStore.wordTimes,
                wordEndTimes: matchedStore.wordEndTimes,
                hasRealTimestamp: matchedStore.hasRealTimestamp,
                afterEmptyMarker: !!matchedStore.afterEmptyMarker,
                roman: matchedStore.roman || ann.roman,
                trans: matchedStore.trans || ann.trans,
                bgText: matchedStore.bgText || ann.bg,
                text: words.join(" ").trim()
              });
            }
          });
        }

        if (rawItems.length === 0) rawItems = storeItems;
      } else if (lineNodes && lineNodes.length > 0 && !isDomStale) {
        const estSpan = Math.max(60, (this.duration || 180) * 0.88);
        const stepDur = Math.max(2.0, Math.min(4.5, estSpan / Math.max(1, lineNodes.length)));
        lineNodes.forEach((node, idx) => {
          const extractedWords = this.extractWordsFromLyricNode(node);
          const domText = extractedWords.join(" ").trim();
          if (!domText) return;

          const domTiming = this.extractTimingFromDomNode(node);
          const startTime = domTiming ? domTiming.startTime : idx * stepDur;
          const endTime = domTiming && typeof domTiming.endTime === "number" ? domTiming.endTime : startTime + stepDur;
          const ann = readDomAnnotations(node);
          rawItems.push({
            startTime,
            endTime,
            words: extractedWords,
            wordTimings: domTiming?.wordTimings,
            hasRealTimestamp: !!domTiming?.hasRealTimestamp,
            roman: ann.roman,
            trans: ann.trans,
            bgText: ann.bg,
            text: domText
          });
        });
      }

      if (rawItems.length === 0) {
        const np = this.getNowPlayingTrack();
        this.setTrackFallbackState(
          np?.attributes?.name || np?.name || "Track",
          np?.attributes?.artistName || np?.artistName || "Playing in Cider",
          np?.attributes?.albumName || np?.albumName || ""
        );
        return;
      }

      const sig = rawItems
        .map((r) => `${r.text}@${r.hasRealTimestamp ? r.startTime.toFixed(2) : "dom"}:${r.wordTimings ? r.wordTimings.length : 0}`)
        .join("|");
      if (sig && (forceRebuild || sig !== this.lastScrapedSignature)) {
        this.lastScrapedSignature = sig;
        const confirmedSig = rawItems.map((r) => r.text.toLowerCase()).join("|");
        this.lastConfirmedLyricsTextSig = confirmedSig;
        if (this.currentTrackId) {
          this.confirmedLyricsByTrack.set(this.currentTrackId, confirmedSig);
        }
        if (this._lyricStatusTimer) {
          clearTimeout(this._lyricStatusTimer);
          this._lyricStatusTimer = null;
        }
        if (this.lyricStatusEl) {
          this.lyricStatusEl.classList.remove("is-visible");
          this.lyricStatusEl.textContent = "";
        }
        this.compiledLines = this.compileLyricsArray(rawItems);
        this.buildCodeDOM();
        this.refreshCurrentTrackArtwork(true);
      }
    } catch (err) {
      this.fallbackToNativeLyrics(err);
    }
  },

  setTrackFallbackState(title, artist, album) {
    try {
      const cleanT = String(title || "Track").replace(/[^\p{L}\p{N}\p{M}\u200c\u200d\s-]/gu, "").trim() || "Track";
      const cleanA = String(artist || "Artist").replace(/[^\p{L}\p{N}\p{M}\u200c\u200d\s-]/gu, "").trim() || "Artist";
      const fallbackSig = `fallback:${cleanT}:${cleanA}`;
      if (this.lyricStatusEl) {
        this.lyricStatusEl.textContent = "// fetching synced lyrics...";
        this.lyricStatusEl.classList.add("is-visible");
        if (this._lyricStatusTimer) clearTimeout(this._lyricStatusTimer);
        this._lyricStatusTimer = setTimeout(() => {
          this._lyricStatusTimer = null;
          if (!this._destroyed && this.lyricStatusEl && String(this.lastScrapedSignature || "").startsWith("fallback:")) {
            this.lyricStatusEl.textContent = "/* instrumental or no synced lyrics */";
          }
        }, 4000);
      }
      if (this.lastScrapedSignature === fallbackSig && this.compiledLines.length > 0) return;
      this.lastScrapedSignature = fallbackSig;
      this.compiledLines = this.compileLyricsArray([
        { startTime: 0.0, text: `${cleanT} ${cleanA}` },
        { startTime: 0.8, text: `cider audio stream ${album || "single"}` },
        { startTime: 1.6, text: "syncing live track lyrics" }
      ]);
      this.buildCodeDOM();
    } catch (err) {
      this.fallbackToNativeLyrics(err);
    }
  },

  handleTrackChange(trackId, np) {
    const isDifferentTrack = Boolean(
      (this.currentTrackId && this.currentTrackId !== trackId) ||
      (!this.currentTrackId && this.lastConfirmedLyricsTextSig)
    );
    const knownSigForTarget = trackId ? this.confirmedLyricsByTrack.get(trackId) : null;

    if (isDifferentTrack) {
      const curDomSig = this.getDomLyricsTextSignature();
      if (curDomSig && curDomSig !== knownSigForTarget) {
        this.staleDomLyricsSig = curDomSig;
      } else if (this.lastConfirmedLyricsTextSig && this.lastConfirmedLyricsTextSig !== knownSigForTarget) {
        this.staleDomLyricsSig = this.lastConfirmedLyricsTextSig;
      } else {
        this.staleDomLyricsSig = "";
      }

      this.staleLyricsTextSig =
        this.lastConfirmedLyricsTextSig && this.lastConfirmedLyricsTextSig !== knownSigForTarget
          ? this.lastConfirmedLyricsTextSig
          : "";
      this.staleLyricsExpireAt = Date.now() + 4500;
    }

    this.currentTrackId = trackId;
    this.lastScrapedSignature = "";
    this.activeLineIndex = -1;
    this.activeWordIndex = -1;
    this.activeTokenIndex = -1;
    this.targetScrollRem = 0;
    this.currentScrollRem = 0;
    this.domSyncedTime = null;
    this._lastRawAudioTime = 0;
    this.cachedLineNodes = [];
    this.lastDomActiveIdx = -1;

    if (this.isFullscreen) this.ensureBackgroundLyricFeeder();

    const trackObj = np || this.getNowPlayingTrack();
    const title = trackObj?.attributes?.name || trackObj?.name || "Track";
    const artist = trackObj?.attributes?.artistName || trackObj?.artistName || "Artist";
    const album = trackObj?.attributes?.albumName || trackObj?.albumName || "";

    this.setTrackFallbackState(title, artist, album);
    this.refreshCurrentTrackArtwork(true);

    try {
      const lStore = this.getLyricStore();
      const songId =
        trackObj?.attributes?.playParams?.catalogId ||
        trackObj?.attributes?.playParams?.id ||
        trackObj?.id;
      if (lStore && songId) {
        if (typeof lStore.getLyrics === "function") lStore.getLyrics(songId);
        else if (typeof lStore.fetchLyrics === "function") lStore.fetchLyrics(songId);
      }
    } catch {}

    this.scrapeVisibleCiderLyrics(true);
    if (Array.isArray(this._trackPollTimers)) {
      this._trackPollTimers.forEach((id) => clearTimeout(id));
    }
    this._trackPollTimers = [200, 500, 1000, 1800, 3000, 4500].map((delay) =>
      setTimeout(() => {
        if (!this._destroyed && this.currentTrackId === trackId) {
          this.scrapeVisibleCiderLyrics(false);
        }
      }, delay)
    );
  },

  syncActiveLineFromCiderDOM() {
    try {
      if (!this.compiledLines.length || this.compiledLines[0]?.hasRealTimestamp) return;
      const lineNodes = this.getValidLyricLineNodes();
      if (!lineNodes.length) return;

      const isStaleActive = Date.now() < (this.staleLyricsExpireAt || 0);
      if (isStaleActive) {
        const domSig = this.getDomLyricsTextSignature(lineNodes);
        const knownSig = this.currentTrackId ? this.confirmedLyricsByTrack.get(this.currentTrackId) : null;
        if (domSig && domSig !== knownSig && (domSig === this.staleDomLyricsSig || domSig === this.staleLyricsTextSig)) {
          return;
        }
      }

      let activeDomIdx = -1;
      let passedCount = 0;
      lineNodes.forEach((node, i) => {
        const cl = node.classList;
        if (
          cl.contains("active") || cl.contains("is-active") || cl.contains("current") ||
          cl.contains("clp-live") || cl.contains("clp-active") || cl.contains("clp-line-active") ||
          node.dataset?.active === "true" || node.getAttribute?.("aria-current") === "true"
        ) {
          activeDomIdx = i;
        } else if (cl.contains("finished") || cl.contains("clp-finished") || cl.contains("clp-past")) {
          passedCount = i + 1;
        }
      });

      if (activeDomIdx < 0 && passedCount > 0) {
        activeDomIdx = Math.min(this.compiledLines.length - 1, passedCount - 1);
      }

      if (activeDomIdx >= 0 && activeDomIdx < this.compiledLines.length) {
        const lineObj = this.compiledLines[activeDomIdx];
        const activeNode = lineNodes[activeDomIdx];
        const textEl = activeNode?.querySelector?.(".lyric-text") || activeNode;
        const wordEls = textEl?.querySelectorAll?.(
          ":scope > .one-word:not(.background-word), :scope > .lyric-word:not(.background-vocal):not(.background-word), :scope > .plain-word"
        );

        let resolvedWordIdx = -1;
        if (wordEls && wordEls.length > 0) {
          let activeW = -1;
          let finishedW = 0;
          wordEls.forEach((wEl, wIdx) => {
            const subs = wEl.classList.contains("one-word") ? Array.from(wEl.querySelectorAll(".lyric-word")) : [wEl];
            const isDone = subs.length > 0 && subs.every((sw) => sw.classList.contains("finished-word"));
            const isCurrent = !isDone && subs.some((sw) => sw.classList.contains("active") || sw.classList.contains("current-word"));
            if (isCurrent) activeW = wIdx;
            else if (isDone) finishedW = wIdx + 1;
          });
          resolvedWordIdx = activeW >= 0 ? activeW : (finishedW > 0 ? finishedW - 1 : -1);
        }

        if (this.lastDomActiveIdx !== activeDomIdx) {
          this.lastDomActiveIdx = activeDomIdx;
          this.audioState.bassPulse = Math.max(this.audioState.bassPulse, 0.85);
          this.domSyncedTime = lineObj.start + 0.04;
        }

        if (resolvedWordIdx >= 0 && lineObj.wordTimings?.[resolvedWordIdx]) {
          const wt = lineObj.wordTimings[resolvedWordIdx];
          if (typeof this.domSyncedTime !== "number" || this.domSyncedTime < wt.start || this.domSyncedTime > wt.end) {
            this.domSyncedTime = wt.start + 0.02;
          }
        } else if (resolvedWordIdx >= 0 && wordEls) {
          const wordProgressRatio = (resolvedWordIdx + 0.25) / Math.max(1, wordEls.length);
          const lineDur = Math.max(0.4, lineObj.end - lineObj.start);
          this.domSyncedTime = lineObj.start + wordProgressRatio * lineDur * 0.92;
        } else if (typeof this.domSyncedTime !== "number" || this.domSyncedTime < lineObj.start || this.domSyncedTime > lineObj.end) {
          this.domSyncedTime = lineObj.start + 0.05;
        }
      }
    } catch (err) {
      this.fallbackToNativeLyrics(err);
    }
  },

  cleanIdent(raw, fallback = "_") {
    if (!raw) return fallback;
    const str = String(raw).trim();
    if (!str) return fallback;
    try {
      const stripped = str
        .replace(/^[^\p{L}\p{N}\p{M}\u200c\u200d*]+|[^\p{L}\p{N}\p{M}\u200c\u200d*]+$/gu, "")
        .replace(/['’‘ʻʼ`"“”«»]/gu, "")
        .replace(/[^\p{L}\p{N}\p{M}\u200c\u200d*]/gu, "_");
      if (!stripped) {
        return (fallback && !/^w\d+$/i.test(fallback)) ? fallback : str;
      }
      if (/^\*+$/.test(stripped)) return "_".repeat(Math.min(4, stripped.length));
      return stripped.replace(/\*/g, "_").toLowerCase();
    } catch {
      return (fallback && !/^w\d+$/i.test(fallback)) ? fallback : str;
    }
  },

  extractInlineAdlibs(rawWords, wordTimings, wordTimes, wordEndTimes) {
    const mainWords = [];
    const mainTimings = [];
    const mainWordTimes = [];
    const mainWordEndTimes = [];
    const adlibParts = [];
    let depth = 0;

    const pushMain = (word, i) => {
      mainWords.push(word);
      if (Array.isArray(wordTimings)) mainTimings.push(wordTimings[i]);
      if (Array.isArray(wordTimes)) mainWordTimes.push(wordTimes[i]);
      if (Array.isArray(wordEndTimes)) mainWordEndTimes.push(wordEndTimes[i]);
    };

    for (let i = 0; i < rawWords.length; i++) {
      const w = rawWords[i];
      const str = typeof w === "string" ? w : (w?.text || String(w || ""));
      const opens = (str.match(/[(\uFF08]/g) || []).length;
      const closes = (str.match(/[)\uFF09]/g) || []).length;

      if (depth > 0) {
        const cleaned = str.replace(/[()\uFF08\uFF09]/g, "").trim();
        if (cleaned) adlibParts.push(cleaned);
        depth = Math.max(0, depth + opens - closes);
        continue;
      }

      if (opens > 0) {
        if (/^[(\uFF08]/.test(str.trim())) {
          const cleaned = str.replace(/[()\uFF08\uFF09]/g, "").trim();
          if (cleaned) adlibParts.push(cleaned);
          depth = Math.max(0, opens - closes);
          continue;
        }
        let stripped = str;
        const inlineMatches = str.match(/[(\uFF08][^)\uFF09]*[)\uFF09]/g);
        if (inlineMatches) {
          for (const m of inlineMatches) {
            const inner = m.replace(/[()\uFF08\uFF09]/g, "").trim();
            if (inner) adlibParts.push(inner);
          }
          stripped = str.replace(/[(\uFF08][^)\uFF09]*[)\uFF09]/g, "").trim();
        }
        const remOpens = (stripped.match(/[(\uFF08]/g) || []).length;
        const remCloses = (stripped.match(/[)\uFF09]/g) || []).length;
        if (remOpens > remCloses) {
          const idxOpen = stripped.search(/[(\uFF08]/);
          const tail = stripped.slice(idxOpen).replace(/[()\uFF08\uFF09]/g, "").trim();
          if (tail) adlibParts.push(tail);
          stripped = stripped.slice(0, idxOpen).trim();
          depth = Math.max(0, remOpens - remCloses);
        }
        if (stripped) {
          pushMain(typeof w === "string" ? stripped : { ...w, text: stripped }, i);
        }
        continue;
      }

      pushMain(w, i);
    }

    return {
      mainWords,
      mainTimings: Array.isArray(wordTimings) ? mainTimings : undefined,
      mainWordTimes: Array.isArray(wordTimes) ? mainWordTimes : undefined,
      mainWordEndTimes: Array.isArray(wordEndTimes) ? mainWordEndTimes : undefined,
      adlibText: adlibParts.join(" ").trim()
    };
  },

  compileLyricsArray(rawLines) {
    try {
      if (!Array.isArray(rawLines) || rawLines.length === 0) return [];
      this._lastRawLyrics = rawLines;
      const adlibMode = ["separate", "hide", "inline"].includes(this.settings.adlibMode) ? this.settings.adlibMode : "separate";
      const styleMode = this.settings.syntaxStyle || "mixed";
      this.updateTextDirection(false, rawLines);

      const argCycle = ["arg", "variable", "property", "keyword"];

      return rawLines.map((item, idx) => {
        const lineStart = typeof item.startTime === "number" ? item.startTime : idx * 2.6;
        const nextItem = rawLines[idx + 1];
        const fallbackDur =
          nextItem && typeof nextItem.startTime === "number" && nextItem.startTime > lineStart
            ? Math.min(6.0, Math.max(0.8, nextItem.startTime - lineStart))
            : 2.6;
        const rawDur =
          typeof item.endTime === "number" && item.endTime > lineStart
            ? Math.max(0.4, item.endTime - lineStart)
            : fallbackDur;
        const lineEnd = lineStart + rawDur;

        let rawWords =
          Array.isArray(item.words) && item.words.length > 0
            ? item.words
            : (item.text || "").split(/\s+/).filter(Boolean);
        let itemWordTimings = item.wordTimings;
        let itemWordTimes = item.wordTimes;
        let itemWordEndTimes = item.wordEndTimes;
        let extractedAdlib = "";
        let isAdlibOnlyLine = false;
        let isHiddenAdlibLine = false;

        if (adlibMode !== "inline" && rawWords.length > 0) {
          const splitRes = this.extractInlineAdlibs(rawWords, itemWordTimings, itemWordTimes, itemWordEndTimes);
          if (splitRes.adlibText) {
            extractedAdlib = splitRes.adlibText;
            if (splitRes.mainWords.length === 0) {
              isAdlibOnlyLine = true;
              if (adlibMode === "hide") isHiddenAdlibLine = true;
            } else {
              rawWords = splitRes.mainWords;
              itemWordTimings = splitRes.mainTimings;
              itemWordTimes = splitRes.mainWordTimes;
              itemWordEndTimes = splitRes.mainWordEndTimes;
            }
          }
        }

        if (rawWords.length <= 1 && item.text && CJK_REGEX.test(item.text)) {
          const cjkTokens = item.text.match(CJK_TOKEN_REGEX);
          if (cjkTokens && cjkTokens.length > 1) {
            rawWords = cjkTokens.map((s) => s.trim()).filter(Boolean);
          }
        }

        const words = rawWords.length > 0
          ? rawWords.map((w, i) => {
              const wordStr = typeof w === "string" ? w : (w?.text || String(w || ""));
              return this.cleanIdent(wordStr, wordStr || `w${i}`) || wordStr || `w${i}`;
            })
          : ["sync"];
        const n = words.length;

        const weights = words.map((w) => Math.max(2, w.length));
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        const vocalSpan = rawDur * 0.92;
        let accWeight = 0;

        const wordTimings = words.map((w, i) => {
          const propStart = lineStart + (vocalSpan * accWeight) / totalWeight;
          accWeight += weights[i];
          const propEnd = lineStart + (vocalSpan * accWeight) / totalWeight;

          const explicitStart =
            typeof itemWordTimings?.[i]?.start === "number"
              ? itemWordTimings[i].start
              : (typeof itemWordTimes?.[i] === "number" ? itemWordTimes[i] : undefined);
          const explicitEnd =
            typeof itemWordTimings?.[i]?.end === "number"
              ? itemWordTimings[i].end
              : (typeof itemWordEndTimes?.[i] === "number" ? itemWordEndTimes[i] : undefined);
          const start = typeof explicitStart === "number" ? explicitStart : propStart;
          const nextExplicitStart = i + 1 < n
            ? (typeof itemWordTimings?.[i + 1]?.start === "number"
                ? itemWordTimings[i + 1].start
                : (typeof itemWordTimes?.[i + 1] === "number" ? itemWordTimes[i + 1] : undefined))
            : undefined;
          const end =
            typeof explicitEnd === "number" && explicitEnd > start
              ? explicitEnd
              : (typeof nextExplicitStart === "number" && nextExplicitStart > start
                  ? nextExplicitStart
                  : Math.max(start + 0.08, propEnd));

          const vocalDur = Math.max(0.06, end - start);
          const typeDur = Math.min(vocalDur * 0.82, Math.max(0.08, w.length * 0.048));
          const rawEntry = rawWords[i];
          const rawDisplay = String(typeof rawEntry === "string" ? rawEntry : (rawEntry?.text || w || "")).trim();
          return {
            wordIndex: i,
            text: w,
            displayText: rawDisplay || w,
            start,
            end,
            typeEnd: start + typeDur,
            syllables: itemWordTimings?.[i]?.syllables
          };
        });

        const wStart = (i) => wordTimings[Math.min(n - 1, Math.max(0, i))].start;
        const wTypeEnd = (i) => wordTimings[Math.min(n - 1, Math.max(0, i))].typeEnd;
        const tokens = [];

        const pushWord = (wordIdx, type) => {
          const wt = wordTimings[wordIdx];
          tokens.push({
            text: words[wordIdx],
            type,
            isWord: true,
            wordIndex: wordIdx,
            time: wt.start,
            endTime: wt.typeEnd,
            holdEndTime: wt.end,
            syllables: wt.syllables
          });
        };

        const pushInfix = (text, type, afterWordIdx) => {
          const prevTypeEnd = wTypeEnd(afterWordIdx);
          const nextStart = afterWordIdx + 1 < n ? wStart(afterWordIdx + 1) : prevTypeEnd + 0.05;
          const sepStart = Math.min(nextStart - 0.01, Math.max(prevTypeEnd, nextStart - 0.06));
          tokens.push({
            text,
            type,
            isWord: false,
            wordIndex: afterWordIdx,
            time: sepStart,
            endTime: Math.max(sepStart + 0.015, nextStart)
          });
        };

        const pushTrail = (text, type) => {
          const lastEnd = wTypeEnd(n - 1);
          tokens.push({ text, type, isWord: false, wordIndex: n - 1, time: lastEnd, endTime: lastEnd + 0.05 });
        };

        const pushCommaArgs = (startIdx, endIdx) => {
          pushInfix("(", "bracket", Math.max(0, startIdx - 1));
          for (let i = startIdx; i < endIdx; i++) {
            if (i > startIdx) pushInfix(", ", "operator", i - 1);
            pushWord(i, argCycle[(i - startIdx) % argCycle.length]);
          }
          if (endIdx < n) pushInfix(")", "bracket", endIdx - 1);
          else pushTrail(")", "bracket");
        };

        const patternIndex = Object.prototype.hasOwnProperty.call(SYNTAX_PATTERN_MAP, styleMode)
          ? SYNTAX_PATTERN_MAP[styleMode]
          : idx % 4;

        if (patternIndex === 0) {
          if (n === 1) {
            pushWord(0, "method"); pushTrail("()", "bracket");
          } else if (n === 2) {
            pushWord(0, "variable"); pushInfix(" = ", "operator", 0); pushWord(1, "keyword");
          } else if (n === 3) {
            pushWord(0, "variable"); pushInfix(".", "dot", 0); pushWord(1, "property");
            pushInfix(" = ", "operator", 1); pushWord(2, "keyword");
          } else if (n <= 5) {
            pushWord(0, "variable"); pushInfix(".", "dot", 0); pushWord(1, "property");
            pushInfix(" = ", "operator", 1); pushWord(2, "method"); pushCommaArgs(3, n);
          } else {
            pushWord(0, "variable"); pushInfix(".", "dot", 0); pushWord(1, "property");
            pushInfix(" = ", "operator", 1); pushWord(2, "keyword"); pushInfix(".", "dot", 2);
            pushWord(3, "method"); pushCommaArgs(4, n);
          }
        } else if (patternIndex === 1) {
          if (n === 1) {
            pushWord(0, "method"); pushTrail("()", "bracket");
          } else if (n === 2) {
            pushWord(0, "variable"); pushInfix(".", "dot", 0); pushWord(1, "method"); pushTrail("()", "bracket");
          } else if (n <= 4) {
            pushWord(0, "variable"); pushInfix(".", "dot", 0); pushWord(1, "method"); pushCommaArgs(2, n);
          } else {
            const midSplit = Math.min(4, Math.max(3, Math.ceil(n / 2)));
            pushWord(0, "variable"); pushInfix(".", "dot", 0); pushWord(1, "method");
            pushCommaArgs(2, midSplit); pushInfix(".", "dot", midSplit - 1); pushWord(midSplit, "method");
            if (midSplit + 1 < n) pushCommaArgs(midSplit + 1, n);
            else pushTrail("()", "bracket");
          }
        } else if (patternIndex === 2) {
          if (n === 1) {
            pushWord(0, "method"); pushTrail("()", "bracket");
          } else if (n === 2) {
            pushWord(0, "variable"); pushInfix(" = ", "operator", 0); pushWord(1, "arg");
          } else if (n === 3) {
            pushWord(0, "variable"); pushInfix(" = ", "operator", 0); pushWord(1, "method"); pushCommaArgs(2, 3);
          } else {
            pushWord(0, "variable"); pushInfix(" = ", "operator", 0); pushWord(1, "property");
            pushInfix(".", "dot", 1); pushWord(2, "method"); pushCommaArgs(3, n);
          }
        } else if (patternIndex === 3) {
          if (n === 1) {
            pushWord(0, "variable"); pushTrail("()", "bracket");
          } else if (n === 2) {
            pushWord(0, "variable"); pushInfix(" => ", "operator", 0); pushWord(1, "method"); pushTrail("()", "bracket");
          } else if (n <= 4) {
            pushWord(0, "variable"); pushInfix(".", "dot", 0); pushWord(1, "property");
            pushInfix(" => ", "operator", 1); pushWord(2, "method");
            if (n === 3) pushTrail("()", "bracket");
            else pushCommaArgs(3, 4);
          } else {
            pushWord(0, "variable"); pushInfix(".", "dot", 0); pushWord(1, "property");
            pushInfix(" => ", "operator", 1); pushWord(2, "keyword"); pushInfix(".", "dot", 2);
            pushWord(3, "method"); pushCommaArgs(4, n);
          }
        } else if (patternIndex === 4 || patternIndex === 5) {
          if (n === 1) {
            pushWord(0, "method"); pushTrail(":", "operator");
          } else if (n === 2) {
            pushWord(0, "keyword"); pushInfix(": ", "operator", 0); pushWord(1, "method");
          } else {
            pushWord(0, "keyword"); pushInfix("(", "bracket", 0);
            for (let i = 1; i < n; i++) {
              if (i > 1) pushInfix(patternIndex === 5 ? ", " : " -> ", "operator", i - 1);
              pushWord(i, argCycle[i % argCycle.length]);
            }
            pushTrail("):", "bracket");
          }
        } else if (patternIndex === 6 || patternIndex === 7) {
          if (n <= 2) {
            pushWord(0, "property");
            if (n === 2) { pushInfix(": ", "operator", 0); pushWord(1, "arg"); }
          } else {
            pushWord(0, "variable"); pushInfix(" = { ", "bracket", 0); pushWord(1, "property");
            pushInfix(": ", "operator", 1); pushCommaArgs(2, n); pushTrail(" }", "bracket");
          }
        } else {
          pushWord(0, "variable");
          for (let i = 1; i < n; i++) {
            pushInfix(".", "dot", i - 1);
            pushWord(i, "method");
          }
          pushTrail("()", "bracket");
        }

        const fullLineText = item.text || words.join(" ");
        const isLineRtl = RTL_REGEX.test(fullLineText);
        const rawBgText = (item.bgText || "").trim();
        const adlibCombined = isAdlibOnlyLine
          ? rawBgText
          : [rawBgText, extractedAdlib].filter((v, i, arr) => v && arr.indexOf(v) === i).join(" · ").trim();

        return {
          start: lineStart,
          end: lineEnd,
          hasRealTimestamp: !!item.hasRealTimestamp,
          spacerAfter: idx % 3 === 2,
          wordCount: n,
          wordTimings,
          tokens,
          isRtl: isLineRtl,
          afterEmptyMarker: !!item.afterEmptyMarker,
          roman: (item.roman || "").trim(),
          trans: (item.trans || "").trim(),
          bgText: rawBgText,
          adlibText: adlibCombined,
          isAdlibOnlyLine,
          isHiddenAdlibLine,
          text: fullLineText
        };
      });
    } catch (err) {
      this.fallbackToNativeLyrics(err);
      return [];
    }
  },

  buildCodeDOM() {
    try {
      if (!this.codePlane) return;
      this.codePlane.innerHTML = "";
      this.cachedLineNodes = [];
      this.codePlane.classList.toggle("is-rtl", !!this.isRtlSong);

      const annoMode = this.settings.annotationMode || "both";
      const adlibMode = ["separate", "hide", "inline"].includes(this.settings.adlibMode) ? this.settings.adlibMode : "separate";
      const showBg = this.settings.showBackgroundVocals !== false;
      const frag = document.createDocumentFragment();

      this.compiledLines.forEach((line, lIdx) => {
        const row = document.createElement("div");
        const rowIsRtl = this.settings.textDirection === "ltr"
          ? false
          : (this.settings.textDirection === "rtl" ? true : Boolean(this.isRtlSong || line.isRtl));
        row.className = `cider-ide-line${rowIsRtl ? " is-rtl" : ""}${line.isAdlibOnlyLine ? " is-adlib-only-line" : ""}${line.isHiddenAdlibLine ? " is-adlib-hidden" : ""}${lIdx > 0 ? " is-future-line" : ""}`;
        if (lIdx > 0) {
          row.style.opacity = "0";
          row.style.visibility = "hidden";
          row.style.pointerEvents = "none";
        }
        row.dataset.lineIndex = lIdx;
        row.title = line.hasRealTimestamp
          ? `Jump song to ${this.formatTime(line.start)}`
          : `Click to jump song to line ${lIdx + 1}`;

        row.addEventListener("click", (e) => {
          e.stopPropagation();
          const domNodes = this.getValidLyricLineNodes();
          if (domNodes && domNodes[lIdx] && (domNodes.length === this.compiledLines.length || !line.hasRealTimestamp)) {
            try {
              domNodes[lIdx].click();
              this.lastDomActiveIdx = lIdx;
              this.currentTime = line.start + 0.05;
              this._lastRawAudioTime = this.currentTime;
              this.domSyncedTime = this.currentTime;
              this.audioState.bassPulse = Math.max(this.audioState.bassPulse, 0.85);
              this.syncWordCursor(this.getSyncAdjustedTime(this.currentTime), true);
              return;
            } catch {}
          }
          this.seekToTime(line.start);
        });

        const gutter = document.createElement("span");
        gutter.className = "cider-line-gutter";
        gutter.textContent = String(lIdx + 1).padStart(2, "0");
        row.appendChild(gutter);

        const tokenWrap = document.createElement("span");
        tokenWrap.className = "cider-line-tokens";

        const tokenSpans = [];
        const clustersByWord = new Map();

        line.tokens.forEach((tok, tIdx) => {
          const wIdx = typeof tok.wordIndex === "number" ? tok.wordIndex : 0;
          let cluster = clustersByWord.get(wIdx);
          if (!cluster) {
            cluster = document.createElement("span");
            cluster.className = "cider-word-cluster";
            cluster.dataset.wordIndex = wIdx;
            clustersByWord.set(wIdx, cluster);
            tokenWrap.appendChild(cluster);
          }

          const span = document.createElement("span");
          span.className = `cider-code-token cider-tok-${tok.type}${tok.isWord ? " is-lyric-word" : " is-syntax-punct"}`;
          span.dataset.tokenIndex = tIdx;

          const typedSpan = document.createElement("span");
          typedSpan.className = "cider-tok-typed";
          typedSpan.textContent = tok.text;

          const untypedSpan = document.createElement("span");
          untypedSpan.className = "cider-tok-untyped";
          untypedSpan.textContent = "";

          span.appendChild(typedSpan);
          span.appendChild(untypedSpan);
          cluster.appendChild(span);

          tokenSpans.push({
            el: span,
            clusterEl: cluster,
            typedSpan,
            untypedSpan,
            tok,
            lastTypedCount: tok.text.length
          });
        });

        if (line.hasRealTimestamp) {
          const timeBadge = document.createElement("span");
          timeBadge.className = "cider-line-time-badge";
          timeBadge.textContent = `▶ ${this.formatTime(line.start)}`;
          tokenWrap.appendChild(timeBadge);
        }

        const commentParts = [];
        if ((annoMode === "roman" || annoMode === "both") && line.roman) commentParts.push(line.roman);
        if ((annoMode === "trans" || annoMode === "both") && line.trans) commentParts.push(line.trans);
        const mainComment = commentParts.length ? `// ${commentParts.join(" · ")}` : "";
        const bgComment = (adlibMode === "inline" && showBg && line.bgText) ? `/* bg: ${line.bgText} */` : "";
        const fullComment = [mainComment, bgComment].filter(Boolean).join("  ");
        if (fullComment) {
          const commentEl = document.createElement("div");
          commentEl.className = "cider-ide-line-comment code-comment";
          commentEl.textContent = fullComment;
          tokenWrap.appendChild(commentEl);
        }
        if (adlibMode === "separate" && showBg && line.adlibText) {
          const adlibEl = document.createElement("div");
          adlibEl.className = "cider-ide-line-adlib code-comment";
          adlibEl.textContent = `// ${line.adlibText}`;
          tokenWrap.appendChild(adlibEl);
        }

        row.appendChild(tokenWrap);
        frag.appendChild(row);
        this.cachedLineNodes.push({
          row,
          tokenWrap,
          twCaretEl: null,
          tokenSpans,
          clusters: Array.from(clustersByWord.values()),
          lastRole: "",
          lastStyleKey: "",
          lastBlurStr: "",
          lastHideState: null
        });

        if (line.spacerAfter) {
          const spacer = document.createElement("div");
          spacer.className = "cider-ide-line spacer-line";
          frag.appendChild(spacer);
        }
      });

      this.cursor = document.createElement("span");
      this.cursor.className = "cider-ide-cursor";
      frag.appendChild(this.cursor);
      this.codePlane.appendChild(frag);

      this.activeLineIndex = -1;
      this.activeTokenIndex = -1;
      this.activeWordIndex = -1;
      this._lastTypingSig = "";
      this.syncWordCursor(this.getSyncAdjustedTime(this.domSyncedTime ?? this.currentTime), true);
    } catch (err) {
      this.fallbackToNativeLyrics(err);
    }
  },

  computeTokenTypedChars(tok, timeSec) {
    const fullLen = tok.text.length;
    if (fullLen <= 0 || timeSec < tok.time) return 0;
    if (timeSec >= tok.endTime) return fullLen;

    if (Array.isArray(tok.syllables) && tok.syllables.length > 1) {
      let accChars = 0;
      for (const syl of tok.syllables) {
        const sylLen = Math.max(1, (syl.text || "").length);
        const sStart = typeof syl.start === "number" ? syl.start : tok.time;
        const sEnd = typeof syl.end === "number" && syl.end > sStart ? syl.end : sStart + 0.12;
        if (timeSec >= sEnd) {
          accChars += sylLen;
        } else if (timeSec >= sStart) {
          const frac = (timeSec - sStart) / Math.max(0.02, sEnd - sStart);
          accChars += Math.max(1, Math.ceil(frac * sylLen));
          break;
        } else {
          break;
        }
      }
      return Math.max(1, Math.min(fullLen, accChars));
    }

    const dur = Math.max(0.015, tok.endTime - tok.time);
    const ratio = Math.max(0, Math.min(1, (timeSec - tok.time) / dur));
    return Math.max(1, Math.min(fullLen, Math.ceil(ratio * fullLen)));
  },

  setTokenSplitText(tokenEntry, typedCount, keepLayout = false) {
    const fullText = tokenEntry.tok.text;
    const clamped = Math.max(0, Math.min(fullText.length, typedCount));
    if (tokenEntry.lastTypedCount !== clamped || tokenEntry.lastKeepLayout !== keepLayout) {
      tokenEntry.typedSpan.textContent = clamped > 0 ? fullText.slice(0, clamped) : "";
      tokenEntry.untypedSpan.textContent = keepLayout && clamped < fullText.length ? fullText.slice(clamped) : "";
      tokenEntry.lastTypedCount = clamped;
      tokenEntry.lastKeepLayout = keepLayout;
    }
    const isUntyped = clamped === 0;
    const isTyping = clamped > 0 && clamped < fullText.length;
    const isTyped = clamped === fullText.length;
    tokenEntry.el.classList.toggle("is-untyped-token", isUntyped);
    tokenEntry.el.classList.toggle("is-typing-token", isTyping);
    tokenEntry.el.classList.toggle("is-typed-token", isTyped);
    if (keepLayout) {
      tokenEntry.el.style.display = "inline-block";
      tokenEntry.el.style.visibility = isUntyped ? "hidden" : "visible";
    } else {
      tokenEntry.el.style.display = isUntyped ? "none" : "inline-block";
      tokenEntry.el.style.visibility = "";
    }
  },

  updateInterludeIndicator(timeSec, activeL) {
    if (!this.interludeEl || !this.interludeLabelEl || !this.interludeFillEl) return;
    const lines = this.compiledLines;
    let show = false;
    let remaining = 0;
    let progress = 0;

    if (lines?.length) {
      const firstLine = lines[0];
      const thresholdSec = Math.max(1.0, Math.min(15.0, Number(this.settings.interludeThresholdSec) || 3.5));
      const emptyThresholdSec = Math.min(thresholdSec, Math.max(1.0, thresholdSec * 0.45));
      if (activeL === 0 && timeSec < firstLine.start - 0.15) {
        const introDur = firstLine.start;
        if (introDur >= thresholdSec || (firstLine.afterEmptyMarker && introDur >= emptyThresholdSec)) {
          show = true;
          remaining = Math.max(0, firstLine.start - timeSec);
          progress = Math.max(0, Math.min(1, timeSec / Math.max(0.1, introDur)));
        }
      } else if (activeL >= 0 && activeL < lines.length - 1) {
        const curLine = lines[activeL];
        const nextLine = lines[activeL + 1];
        const gapStart = curLine.end;
        const gapEnd = nextLine.start;
        const gapDur = gapEnd - gapStart;
        if (
          (gapDur >= thresholdSec || (nextLine.afterEmptyMarker && gapDur >= emptyThresholdSec)) &&
          timeSec >= gapStart + 0.15 &&
          timeSec < gapEnd - 0.05
        ) {
          show = true;
          remaining = Math.max(0, gapEnd - timeSec);
          progress = Math.max(0, Math.min(1, (timeSec - gapStart) / Math.max(0.1, gapDur)));
        }
      }
    }

    if (this._lastInterludeVisible !== show) {
      this._lastInterludeVisible = show;
      this.interludeEl.classList.toggle("is-visible", show);
    }
    if (show) {
      const label = `// await vocals(${remaining.toFixed(1)}s)`;
      const width = `${(progress * 100).toFixed(1)}%`;
      if (this._lastInterludeLabel !== label) {
        this._lastInterludeLabel = label;
        this.interludeLabelEl.textContent = label;
      }
      if (this._lastInterludeWidth !== width) {
        this._lastInterludeWidth = width;
        this.interludeFillEl.style.width = width;
      }
    }
  }
};
