// Built from src/ via scripts/build.py — edit files under src/ instead.

const INJECTED_CSS = `:root {
  --bg-core: #06030a;
  --tok-keyword: #ff9922;
  --tok-method: #ff4fa8;
  --tok-property: #ff55b2;
  --tok-variable: #ffe8d6;
  --tok-arg: #d6c9ef;
  --tok-bracket: #9683ec;
  --tok-operator: #a695f5;
  --tok-dot: #72e5ff;
  --tok-comment: #7c699e;
  --cursor-top: #ffaa22;
  --cursor-mid: #ff6a00;
  --cursor-bot: #ff3d00;
  --cursor-glow: #d8dade;
  --neon-glow: #d8dade;
  --neon-glow-alt: #8e939c;
  --contrast-glow: #38e8ff;
  --contrast-glow-alt: #ff4fa8;
  --ide-font-stack: "SF Mono", "JetBrains Mono", "Fira Code", Menlo, Monaco, "Cascadia Code", Consolas, "Ubuntu Mono", "DejaVu Sans Mono", "Vazirmatn", "Segoe UI", "Noto Sans Arabic", "PingFang SC", "Microsoft YaHei", "Meiryo", ui-monospace, monospace;
}

#cider-ide-visualizer-root {
  --ide-dof-mult: 0.55;
  --ide-glow-mult: 1;
  position: absolute;
  inset: 0;
  z-index: 50;
  background-color: var(--bg-core);
  perspective: 950px;
  overflow: hidden;
  font-family: var(--ide-font-stack);
  font-feature-settings: "liga" 1, "calt" 1;
  transition: background-color 0.6s ease, opacity 0.35s ease;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  user-select: none;
}

#cider-ide-visualizer-root.is-fullscreen {
  position: fixed;
  z-index: 9990;
}

body.cider-ide-lyrics-active .lyric-line,
body.cider-ide-lyrics-active .clp-line,
body.cider-ide-lyrics-active .clp-word,
body.cider-ide-lyrics-active .clp-ts,
body.cider-ide-lyrics-active .clp-trans,
body.cider-ide-lyrics-active .clp-roman,
body.cider-ide-lyrics-active .am-lyrics .lyric {
  opacity: 0 !important;
  pointer-events: none !important;
}

#cider-ide-wave-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

#cider-ide-vignette {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: radial-gradient(
    circle at 38% 50%,
    rgba(0, 0, 0, 0) 42%,
    rgba(4, 2, 9, 0.62) 86%,
    rgba(2, 1, 5, 0.90) 100%
  );
}

.cider-ide-stage {
  position: absolute;
  inset: 0;
  z-index: 2;
  perspective: 950px;
  overflow: hidden;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding-bottom: 90px;
}

.cider-ide-plane {
  position: relative;
  width: 96%;
  max-width: 1320px;
  padding-left: var(--ide-plane-padding-left, 4%);
  padding-right: 3%;
  padding-bottom: 110px;
  font-size: 36px;
  transform-style: preserve-3d;
  transform-origin: center center;
  will-change: transform;
  font-family: var(--ide-font-stack);
}

.cider-ide-line {
  position: relative;
  display: flex;
  align-items: baseline;
  width: fit-content;
  max-width: 100%;
  white-space: normal;
  line-height: var(--ide-line-height, 1.48);
  margin-bottom: var(--ide-line-margin, 0.2em);
  padding: 0.08em 0.65em 0.08em 0.5em;
  border-radius: 6px;
  background: rgba(7, 4, 16, 0.56);
  border-left: 3px solid transparent;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
  transform-style: preserve-3d;
  transition: filter 0.25s ease, opacity 0.25s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  pointer-events: auto;
  cursor: pointer;
}

.cider-line-tokens {
  position: relative;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  row-gap: 0.12em;
  column-gap: 0.02em;
  flex: 0 1 auto;
  min-width: 0;
}

.cider-word-cluster {
  display: inline-flex;
  align-items: baseline;
  white-space: nowrap;
  unicode-bidi: isolate;
}

.cider-word-cluster.is-untyped-cluster {
  visibility: hidden;
  pointer-events: none;
}

.cider-ide-line.is-future-line .cider-word-cluster.is-untyped-cluster {
  display: none !important;
}

.cider-ide-line:hover {
  background: rgba(18, 12, 34, 0.82);
  border-left-color: var(--tok-keyword);
  filter: none !important;
}

.cider-ide-line:hover .cider-code-token {
  opacity: 1 !important;
}

.cider-ide-line:hover .cider-tok-untyped {
  opacity: 0.68 !important;
  color: inherit !important;
}

.cider-line-time-badge {
  display: inline-flex;
  align-items: center;
  margin-left: 0.55em;
  padding: 0.06em 0.45em;
  border-radius: 999px;
  font-size: 0.36em;
  font-weight: 700;
  color: #ffffff;
  background: rgba(16, 8, 28, 0.92);
  border: 1px solid var(--tok-keyword);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.18s ease, transform 0.18s ease;
  pointer-events: none;
  z-index: 12;
  align-self: center;
}

.cider-ide-line:hover .cider-line-time-badge {
  opacity: 1;
  transform: translateX(0);
}

.cider-ide-line.is-active-line {
  opacity: 1 !important;
  background: linear-gradient(90deg, rgba(16, 9, 32, 0.95) 0%, rgba(255, 79, 168, 0.26) 45%, rgba(255, 153, 34, 0.16) 85%, rgba(10, 5, 22, 0.72) 100%);
  border-left: 4px solid var(--tok-keyword);
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.65), 0 0 24px rgba(255, 153, 34, 0.16);
}

.cider-ide-line.spacer-line {
  height: 0.55em;
  background: transparent;
  border: none;
  box-shadow: none;
  pointer-events: none;
}

.cider-line-gutter {
  display: inline-block;
  flex-shrink: 0;
  width: 2.0em;
  margin-right: 0.6em;
  font-size: 0.52em;
  color: rgba(255, 255, 255, 0.38);
  text-align: right;
  font-weight: 600;
}

.cider-ide-line.is-active-line .cider-line-gutter {
  color: var(--tok-keyword);
  font-weight: 800;
  text-shadow: 0 0 12px var(--tok-keyword);
}

.cider-code-token {
  display: inline-block;
  position: relative;
  white-space: pre;
  unicode-bidi: isolate;
  transition: color 0.22s ease, opacity 0.2s ease, transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1), text-shadow 0.2s ease;
}

.cider-tok-typed {
  display: inline-block;
  position: relative;
  transition: color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease, text-shadow 0.16s ease;
}

.cider-code-token.is-lyric-word .cider-tok-typed {
  padding: var(--ide-token-padding, 0.02em 0.15em);
  margin: 0 0.025em;
  border-radius: 0.22em;
  background: rgba(255, 255, 255, 0.075);
  border: 1px solid rgba(255, 255, 255, 0.11);
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
}

.cider-tok-untyped {
  display: inline-block;
  visibility: hidden;
  pointer-events: none;
}

.cider-code-token.is-untyped-token {
  visibility: hidden;
}

.cider-ide-line.is-future-line,
.cider-ide-line.is-future-line .cider-line-gutter {
  opacity: 0 !important;
  visibility: hidden !important;
}

.cider-ide-line.is-future-line {
  pointer-events: none !important;
}

.cider-code-token.spoken-word .cider-tok-typed {
  background: rgba(255, 255, 255, 0.11);
  border-color: rgba(255, 255, 255, 0.22);
  border-bottom: 2px solid rgba(255, 255, 255, 0.38);
}

.cider-code-token.active-word {
  transform: translateZ(12px) scale(1.05);
  z-index: 8;
  display: inline-block !important;
}

@keyframes ciderWordBeatBounce {
  0% {
    transform: translateZ(32px) scale(1.24);
    filter: brightness(1.4);
  }
  30% {
    transform: translateZ(20px) scale(1.14);
    filter: brightness(1.2);
  }
  65% {
    transform: translateZ(10px) scale(1.02);
  }
  100% {
    transform: translateZ(14px) scale(1.06);
    filter: brightness(1.0);
  }
}

.cider-code-token.active-word.is-word-bounce {
  animation: ciderWordBeatBounce 0.36s cubic-bezier(0.18, 0.89, 0.32, 1.28) both;
}

#cider-ide-visualizer-root.is-vocal-zoomed .cider-ide-line.is-past-line {
  opacity: 0.52;
  filter: blur(calc(var(--ide-dof-mult, 1) * 2px));
  transition: opacity 0.35s ease, filter 0.35s ease;
}

.cider-code-token.active-word .cider-tok-typed {
  color: #ffffff !important;
  background: linear-gradient(135deg, rgba(255, 153, 34, 0.46) 0%, rgba(255, 79, 168, 0.40) 100%) !important;
  border: 1px solid rgba(255, 235, 195, 0.82) !important;
  border-bottom: 3px solid var(--tok-keyword) !important;
  border-radius: 6px;
  padding: 0.02em 0.2em;
  margin: 0 0.04em;
  box-shadow: 0 0 calc(20px * var(--ide-glow-mult, 1)) rgba(255, 153, 34, 0.48), 0 4px 12px rgba(0, 0, 0, 0.7);
  text-shadow:
    0 0 calc(10px * var(--ide-glow-mult, 1)) #ffffff,
    0 0 calc(20px * var(--ide-glow-mult, 1)) var(--tok-keyword);
}

.cider-tok-keyword  { color: var(--tok-keyword); font-weight: 700; }
.cider-tok-method   { color: var(--tok-method); font-weight: 700; }
.cider-tok-property { color: var(--tok-property); font-weight: 600; }
.cider-tok-variable { color: var(--tok-variable); font-weight: 700; }
.cider-tok-arg      { color: var(--tok-arg); font-weight: 600; }
.cider-tok-bracket  { color: var(--tok-bracket); font-weight: 800; padding: 0 0.03em; text-shadow: 0 2px 8px rgba(0, 0, 0, 0.92); }
.cider-tok-operator { color: var(--tok-operator); font-weight: 800; padding: 0 0.08em; text-shadow: 0 2px 8px rgba(0, 0, 0, 0.92); }
.cider-tok-dot      { color: var(--tok-dot); font-weight: 900; padding: 0 0.015em; text-shadow: 0 2px 8px rgba(0, 0, 0, 0.95); }

.cider-ide-cursor {
  display: inline-block;
  position: relative;
  width: 0.24em;
  height: 1.05em;
  margin-left: 0.07em;
  margin-right: 0.03em;
  vertical-align: -0.15em;
  pointer-events: none;
  z-index: 10;
}

.cider-ide-cursor::after {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  width: 0.22em;
  height: 1.05em;
  background: linear-gradient(180deg, #ffffff 0%, var(--cursor-top) 45%, var(--cursor-mid) 100%);
  border-radius: 2px;
  box-shadow: 0 0 10px #ffffff, 0 0 calc(18px * var(--ide-glow-mult, 1)) var(--cursor-top), 0 0 calc(32px * var(--ide-glow-mult, 1)) var(--cursor-glow);
  animation: ciderIdeCursorPulse 0.5s ease-in-out infinite alternate;
}

@keyframes ciderIdeCursorPulse {
  0%   { opacity: 1; transform: scaleY(1); }
  100% { opacity: 0.72; transform: scaleY(0.95); }
}

#cider-ide-floating-pill {
  position: absolute;
  top: 18px;
  right: 22px;
  bottom: auto;
  z-index: 9995;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(12, 6, 22, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #fff;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 11px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
  box-sizing: border-box;
  max-width: calc(100% - 24px);
  overflow-x: auto;
  scrollbar-width: none;
  opacity: 0;
  transition: opacity 0.22s ease;
}

#cider-ide-floating-pill:hover,
#cider-ide-floating-pill:focus-within,
#cider-ide-floating-pill.is-disabled {
  opacity: 1;
}

#cider-ide-floating-pill.is-fullscreen {
  position: fixed;
  z-index: 9995;
  transition: opacity 0.25s ease;
}

#cider-ide-floating-pill.is-disabled {
  background: rgba(12, 6, 22, 0.92);
  border-color: rgba(255, 79, 168, 0.35);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6);
}

#cider-ide-floating-pill .cider-pill-title,
#cider-ide-floating-pill.is-disabled .cider-pill-title,
#cider-ide-floating-pill.is-disabled button:not([data-act="toggle-enable"]) {
  display: none !important;
}

#cider-ide-floating-pill.is-disabled button[data-act="toggle-enable"] {
  background: rgba(255, 79, 168, 0.16);
  border-color: rgba(255, 79, 168, 0.4);
  color: #ff99cc;
  font-weight: 600;
  cursor: pointer;
}

#cider-ide-floating-pill.is-disabled button[data-act="toggle-enable"]:hover {
  background: rgba(255, 79, 168, 0.38);
  border-color: rgba(255, 120, 190, 0.7);
  color: #ffffff;
}

#cider-ide-floating-pill::-webkit-scrollbar {
  display: none;
}

.pill-short-label {
  display: none;
}

.pill-long-label {
  display: inline;
}

#cider-ide-floating-pill button {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.92);
  padding: 3px 9px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 11px;
  font-family: var(--ide-font-stack);
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

#cider-ide-floating-pill button:hover {
  background: rgba(255, 79, 168, 0.35);
  color: #ffffff;
}

#cider-ide-floating-pill button.is-on {
  background: linear-gradient(135deg, rgba(255, 79, 168, 0.52) 0%, rgba(255, 153, 34, 0.42) 100%);
  border-color: rgba(255, 232, 214, 0.78);
  color: #ffffff !important;
  font-weight: 700;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
}

#cider-ide-player-dock {
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 25;
  width: min(96%, 1120px);
  box-sizing: border-box;
  margin: 0;
  background: rgba(11, 6, 20, 0.88);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 16px;
  padding: 10px 16px;
  box-shadow: 0 14px 38px rgba(0, 0, 0, 0.78), 0 0 24px rgba(255, 79, 168, 0.12);
  color: #f8f4ff;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: opacity 0.25s ease, transform 0.25s ease, padding 0.2s ease;
}

#cider-ide-visualizer-root.is-fullscreen #cider-ide-player-dock {
  bottom: 24px;
}

#cider-ide-player-dock.is-minimized {
  width: min(96%, 1020px);
  padding: 6px 14px;
  border-radius: 999px;
}

#cider-ide-player-dock.is-minimized .cider-dock-scrubber-row,
#cider-ide-player-dock.is-minimized .cider-dock-vol-slider,
#cider-ide-player-dock.is-minimized .cider-dock-btn[data-act="mute"] {
  display: none !important;
}

.cider-dock-scrubber-row {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
}

.cider-dock-time {
  font-family: var(--ide-font-stack);
  font-size: 11px;
  color: rgba(255, 232, 214, 0.85);
  min-width: 36px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.cider-dock-time.is-current {
  color: var(--tok-keyword);
  font-weight: 700;
}

.cider-dock-slider {
  -webkit-appearance: none;
  appearance: none;
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  outline: none;
  cursor: pointer;
  transition: height 0.15s ease;
}

.cider-dock-slider:hover {
  height: 8px;
}

.cider-dock-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--tok-method);
  box-shadow: 0 0 10px var(--tok-method), 0 0 4px var(--tok-keyword);
  cursor: pointer;
}

.cider-dock-main-row {
  display: grid;
  grid-template-columns: minmax(120px, 1fr) auto minmax(120px, 1fr);
  align-items: center;
  gap: 12px;
  width: 100%;
}

.cider-dock-track {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  justify-self: start;
  padding-right: 6px;
}

.cider-dock-art {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

.cider-dock-meta {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.cider-dock-title {
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.cider-dock-artist {
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.68);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.cider-dock-transport {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  justify-self: center;
  flex-shrink: 0;
}

.cider-dock-btn {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.94);
  height: 30px;
  min-width: auto;
  padding: 0 8px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 11px;
  font-family: var(--ide-font-stack);
  cursor: pointer;
  white-space: nowrap !important;
  flex-shrink: 0 !important;
  transition: background 0.18s ease, transform 0.12s ease, border-color 0.18s ease, color 0.18s ease;
}

.cider-dock-btn:hover {
  background: rgba(255, 79, 168, 0.32);
  border-color: rgba(255, 153, 34, 0.65);
  color: #fff;
  transform: translateY(-1px);
}

.cider-dock-btn:active {
  transform: translateY(0) scale(0.96);
}

.cider-dock-btn.is-active {
  background: linear-gradient(135deg, rgba(255, 79, 168, 0.5) 0%, rgba(255, 153, 34, 0.4) 100%);
  border-color: rgba(255, 232, 214, 0.78);
  color: #ffffff !important;
  font-weight: 700;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.75);
}

.cider-dock-btn.is-play {
  height: 34px;
  min-width: 64px;
  padding: 0 12px;
  border-radius: 11px;
  font-weight: 700;
  color: #fff !important;
  background: linear-gradient(135deg, var(--tok-keyword) 0%, var(--tok-method) 100%);
  border: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 4px 16px rgba(255, 79, 168, 0.4);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
}

.cider-dock-btn.is-play:hover {
  filter: brightness(1.1);
}

.cider-dock-extra-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  justify-self: end;
  min-width: 0;
  max-width: 100%;
  white-space: nowrap;
  flex-shrink: 0;
}

.cider-dock-extra-controls .cider-dock-btn {
  height: 28px;
  padding: 0 6px;
  font-size: 11px;
  white-space: nowrap !important;
  flex-shrink: 0 !important;
  min-width: auto !important;
}

.cider-dock-vol-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 48px;
  height: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  outline: none;
  cursor: pointer;
  flex-shrink: 1;
  min-width: 32px;
}

.cider-dock-vol-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--tok-keyword);
  cursor: pointer;
}

#cider-ide-visualizer-root.is-medium-dock .cider-dock-extra-controls .cider-dock-btn[data-act="cycle-style"],
#cider-ide-visualizer-root.is-medium-dock .cider-dock-extra-controls .cider-dock-btn[data-act="toggle-theme"] {
  display: none !important;
}

#cider-ide-visualizer-root.is-fullscreen .cider-dock-extra-controls .cider-dock-btn[data-act="fullscreen"],
#cider-ide-visualizer-root.is-fullscreen .cider-dock-extra-controls .cider-dock-btn[data-act="toggle-cover"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-scrubber-row,
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-track,
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-transport button[data-act="shuffle"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-transport button[data-act="prev-track"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-transport button[data-act="play-pause"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-transport button[data-act="next-track"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-transport button[data-act="repeat"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-extra-controls .cider-dock-btn[data-act="fullscreen"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-extra-controls .cider-dock-btn[data-act="toggle-cover"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-extra-controls .cider-dock-btn[data-act="cycle-style"],
#cider-ide-visualizer-root.has-cover-showcase .cider-dock-extra-controls .cider-dock-btn[data-act="toggle-theme"],
#cider-ide-visualizer-root.has-cover-showcase #cider-ide-player-dock,
#cider-ide-visualizer-root:not(.is-fullscreen):not(.force-dock) #cider-ide-player-dock {
  display: none !important;
}

#cider-ide-visualizer-root:not(.is-fullscreen) .cider-ide-stage {
  padding-bottom: 20px;
}

#cider-ide-visualizer-root:not(.is-fullscreen) .cider-ide-plane {
  padding-bottom: 24px;
}

#cider-ide-cover-showcase {
  position: absolute;
  left: clamp(28px, 4.8vw, 76px);
  top: 50%;
  transform: translateY(-50%);
  z-index: 18;
  width: clamp(240px, 24vw, 360px);
  max-height: 94vh;
  box-sizing: border-box;
  display: none;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  pointer-events: auto;
  animation: ciderCoverFadeIn 0.35s cubic-bezier(0.2, 0.9, 0.3, 1);
  overflow-y: auto;
  scrollbar-width: none;
}

#cider-ide-cover-showcase::-webkit-scrollbar {
  display: none;
}

@keyframes ciderCoverFadeIn {
  from { opacity: 0; transform: translateY(-46%) scale(0.94); }
  to   { opacity: 1; transform: translateY(-50%) scale(1); }
}

#cider-ide-visualizer-root.has-cover-showcase #cider-ide-cover-showcase {
  display: flex;
}

#cider-ide-visualizer-root.has-cover-showcase .cider-ide-stage {
  padding-left: clamp(280px, 28vw, 420px);
}

#cider-ide-visualizer-root.has-cover-showcase .cider-ide-plane {
  width: 98%;
  max-width: 1360px;
  padding-left: 2%;
  padding-right: 3%;
}

.cider-cover-art-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 22px;
  overflow: hidden;
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  background: rgba(15, 8, 28, 0.75);
  box-shadow:
    0 26px 65px rgba(0, 0, 0, 0.85),
    0 0 42px rgba(255, 79, 168, 0.25),
    0 0 18px rgba(255, 153, 34, 0.2);
  cursor: pointer;
  transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;
}

.cider-cover-art-frame:hover {
  transform: translateY(-4px) scale(1.02);
  border-color: var(--tok-keyword);
  box-shadow:
    0 30px 75px rgba(0, 0, 0, 0.9),
    0 0 55px var(--tok-method),
    0 0 24px var(--tok-keyword);
}

.cider-cover-art-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.cider-cover-art-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.15) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
  font-family: var(--ide-font-stack);
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.05em;
}

.cider-cover-art-frame:hover .cider-cover-art-overlay {
  opacity: 1;
}

.cider-cover-showcase-meta {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 4px;
}

.cider-cover-meta-left {
  flex: 1;
  min-width: 0;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cider-cover-meta-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.cider-cover-btn-icon {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cider-cover-btn-icon:hover {
  background: rgba(255, 79, 168, 0.35);
  border-color: var(--tok-keyword);
  transform: scale(1.08);
}

.cider-cover-btn-icon.is-active {
  background: var(--tok-keyword);
  color: #111;
}

.cider-cover-showcase-title {
  font-size: clamp(15px, 1.3vw, 20px);
  font-weight: 800;
  color: #ffffff;
  line-height: 1.25;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.8);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cider-cover-showcase-artist {
  font-size: clamp(12px, 1.05vw, 15px);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.9);
}

.cider-cover-showcase-album {
  font-family: var(--ide-font-stack);
  font-size: 11px;
  color: rgba(255, 255, 255, 0.65);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.85);
}

.cider-cover-controls {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cider-cover-scrubber-wrap {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.cider-cover-scrubber {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  outline: none;
  cursor: pointer;
  transition: height 0.15s ease;
}

.cider-cover-scrubber:hover {
  height: 7px;
}

.cider-cover-scrubber::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.5);
  cursor: pointer;
}

.cider-cover-times {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.65);
  font-family: var(--ide-font-stack);
  font-variant-numeric: tabular-nums;
}

.cider-cover-main-transport {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
  width: 100%;
  padding: 2px 0;
}

.cider-cover-trans-btn {
  background: transparent;
  border: none;
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 50%;
  transition: transform 0.15s ease, opacity 0.15s ease, color 0.15s ease;
  opacity: 0.9;
}

.cider-cover-trans-btn:hover {
  opacity: 1;
  color: var(--tok-keyword);
  transform: scale(1.12);
}

.cider-cover-trans-btn:active {
  transform: scale(0.95);
}

.cider-cover-trans-btn.is-play-main {
  width: 52px;
  height: 52px;
  background: rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.5);
}

.cider-cover-trans-btn.is-play-main:hover {
  background: rgba(255, 255, 255, 0.28);
  border-color: var(--tok-keyword);
  transform: scale(1.08);
}

.cider-cover-sub-transport {
  display: flex;
  align-items: center;
  justify-content: space-around;
  width: 100%;
  padding-top: 6px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.cider-cover-sub-btn {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.85);
  border-radius: 10px;
  padding: 6px 12px;
  font-size: 11px;
  font-family: var(--ide-font-stack);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.18s ease;
}

.cider-cover-sub-btn:hover {
  background: rgba(255, 79, 168, 0.28);
  border-color: var(--tok-keyword);
  color: #fff;
}

.cider-cover-sub-btn.is-active {
  background: linear-gradient(135deg, rgba(255, 79, 168, 0.5) 0%, rgba(255, 153, 34, 0.4) 100%);
  border-color: rgba(255, 232, 214, 0.78);
  color: #fff;
  font-weight: 700;
}

.cider-rep-badge {
  font-size: 9px;
  font-weight: 800;
  background: var(--tok-keyword);
  color: #111;
  padding: 0 4px;
  border-radius: 4px;
  margin-left: 2px;
}

#cider-ide-visualizer-root.is-compact .pill-short-label,
#cider-ide-floating-pill.is-compact .pill-short-label {
  display: inline !important;
}

#cider-ide-visualizer-root.is-compact .pill-long-label,
#cider-ide-floating-pill.is-compact .pill-long-label {
  display: none !important;
}

#cider-ide-visualizer-root.is-compact #cider-ide-floating-pill,
#cider-ide-floating-pill.is-compact {
  top: 8px;
  right: 8px;
  gap: 3px;
  padding: 2px 5px;
  max-width: calc(100% - 16px);
}

#cider-ide-visualizer-root.is-compact #cider-ide-floating-pill .cider-pill-title,
#cider-ide-floating-pill.is-compact .cider-pill-title {
  display: none !important;
}

#cider-ide-visualizer-root.is-compact #cider-ide-floating-pill button,
#cider-ide-floating-pill.is-compact button {
  padding: 2px 4px;
  font-size: 9px;
  white-space: nowrap;
}

#cider-ide-visualizer-root.is-compact #cider-ide-floating-pill button[data-act="toggle-focus"],
#cider-ide-floating-pill.is-compact button[data-act="toggle-focus"],
#cider-ide-visualizer-root.is-compact #cider-ide-floating-pill button[data-act="toggle-lock"],
#cider-ide-floating-pill.is-compact button[data-act="toggle-lock"],
#cider-ide-visualizer-root.is-compact #cider-ide-floating-pill button[data-act="toggle-cover"],
#cider-ide-floating-pill.is-compact button[data-act="toggle-cover"],
#cider-ide-visualizer-root.is-compact #cider-ide-floating-pill button[data-act="toggle-clean-feed"],
#cider-ide-floating-pill.is-compact button[data-act="toggle-clean-feed"] {
  display: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-ide-stage {
  padding-bottom: 20px;
  perspective: none !important;
  transform: none !important;
}

#cider-ide-visualizer-root.is-compact #cider-ide-wave-canvas {
  display: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-ide-plane {
  width: 100% !important;
  max-width: 100% !important;
  padding-left: 10px !important;
  padding-right: 10px !important;
  padding-bottom: 24px;
  transform-style: flat !important;
}

#cider-ide-visualizer-root.is-compact .cider-ide-line {
  display: flex !important;
  align-items: baseline !important;
  width: 100% !important;
  max-width: 100% !important;
  white-space: normal !important;
  padding: 4px 8px !important;
  margin-bottom: 4px !important;
  line-height: 1.42 !important;
  border-radius: 4px !important;
  border-left: 3px solid transparent !important;
  background: transparent !important;
  box-shadow: none !important;
  transform: none !important;
  filter: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-ide-line.is-active-line {
  opacity: 1 !important;
  background: rgba(255, 255, 255, 0.08) !important;
  border-left: 3px solid var(--tok-keyword) !important;
  box-shadow: none !important;
  transform: none !important;
  filter: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-ide-line.is-past-line {
  opacity: 0.42 !important;
  filter: none !important;
  background: transparent !important;
}

#cider-ide-visualizer-root.is-compact:not(.is-active-line-only) .cider-ide-line.is-past-line.is-near-1 {
  opacity: 0.56 !important;
}

#cider-ide-visualizer-root.is-compact:not(.is-active-line-only) .cider-ide-line.is-past-line.is-near-2 {
  opacity: 0.38 !important;
}

#cider-ide-visualizer-root.is-compact:not(.is-active-line-only) .cider-ide-line.is-past-line.is-far-line {
  opacity: 0.24 !important;
}

#cider-ide-visualizer-root.is-compact .cider-line-gutter {
  width: 1.4em !important;
  margin-right: 0.35em !important;
  font-size: 0.6em !important;
  color: rgba(255, 255, 255, 0.35) !important;
  text-shadow: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-ide-line.is-active-line .cider-line-gutter {
  color: var(--tok-keyword) !important;
  font-weight: 700 !important;
  text-shadow: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-line-tokens {
  display: inline-flex !important;
  flex-wrap: wrap !important;
  row-gap: 2px !important;
  column-gap: 1px !important;
  width: 100% !important;
}

#cider-ide-visualizer-root.is-compact .cider-word-cluster {
  display: inline-flex !important;
  flex-wrap: wrap !important;
  white-space: normal !important;
}

#cider-ide-visualizer-root.is-compact .cider-code-token {
  display: inline-block !important;
  transform: none !important;
  animation: none !important;
  box-shadow: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-code-token.is-lyric-word .cider-tok-typed {
  padding: 0 1px !important;
  margin: 0 !important;
  border-radius: 2px !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  text-shadow: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-code-token.spoken-word .cider-tok-typed {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-code-token.active-word,
#cider-ide-visualizer-root.is-compact .cider-code-token.active-word.is-word-bounce {
  transform: none !important;
  animation: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-code-token.active-word .cider-tok-typed {
  color: #ffffff !important;
  background: transparent !important;
  border: none !important;
  border-bottom: 2px solid var(--tok-keyword) !important;
  box-shadow: none !important;
  text-shadow: none !important;
  font-weight: 700 !important;
  padding: 0 1px !important;
}

#cider-ide-visualizer-root.is-compact .cider-tok-operator {
  padding: 0 0.02em !important;
  text-shadow: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-tok-bracket,
#cider-ide-visualizer-root.is-compact .cider-tok-dot {
  padding: 0 0.01em !important;
  text-shadow: none !important;
}

#cider-ide-visualizer-root.is-compact .cider-line-time-badge {
  font-size: 0.32em;
  padding: 0.04em 0.3em;
  margin-left: 0.35em;
}

#cider-ide-visualizer-root.is-compact #cider-ide-cover-showcase {
  display: none !important;
}

#cider-ide-visualizer-root.is-compact.force-dock #cider-ide-player-dock {
  display: flex !important;
  bottom: 56px;
  width: calc(100% - 16px);
  padding: 5px 8px;
  gap: 4px;
  box-sizing: border-box;
}

#cider-ide-visualizer-root.is-compact.force-dock .cider-dock-main-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 5px;
  width: 100%;
}

#cider-ide-visualizer-root.is-compact.force-dock .cider-dock-art,
#cider-ide-visualizer-root.is-compact.force-dock .cider-dock-vol-slider,
#cider-ide-visualizer-root.is-compact.force-dock .cider-dock-btn[data-act="mute"] {
  display: none !important;
}

#cider-ide-lock-overlay {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: 10000;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: clamp(24px, 5vh, 60px) 24px;
  box-sizing: border-box;
  background: radial-gradient(circle at 50% 30%, rgba(15, 10, 25, 0.58) 0%, rgba(5, 5, 10, 0.85) 100%);
  backdrop-filter: blur(28px) saturate(180%);
  -webkit-backdrop-filter: blur(28px) saturate(180%);
  color: #ffffff;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  user-select: none;
  cursor: pointer;
  animation: ciderLockFadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes ciderLockFadeIn {
  from { opacity: 0; transform: scale(1.02); }
  to   { opacity: 1; transform: scale(1); }
}

.cider-lock-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 720px;
  height: 100%;
  text-align: center;
  pointer-events: none;
}

.cider-lock-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: clamp(10px, 3vh, 30px);
}

.cider-lock-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 14px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.85);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.cider-lock-clock {
  font-size: clamp(3.8rem, 9vw, 6.8rem);
  font-weight: 200;
  line-height: 1.05;
  letter-spacing: -2px;
  color: #ffffff;
  text-shadow: 0 4px 28px rgba(0, 0, 0, 0.6);
  font-variant-numeric: tabular-nums;
  margin-top: 6px;
}

.cider-lock-date {
  font-size: clamp(1.1rem, 2.2vw, 1.45rem);
  font-weight: 400;
  color: rgba(255, 255, 255, 0.78);
  letter-spacing: -0.3px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
}

.cider-lock-track-card {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 20px 14px 20px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 20px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  max-width: 460px;
  width: 90%;
  margin: auto 0;
  transition: transform 0.2s ease;
}

.cider-lock-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: rgba(255, 255, 255, 0.12);
}

.cider-lock-progress-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, var(--tok-keyword, #ff9933), var(--tok-method, #ff4fa8));
  transition: width 0.35s linear;
}

.cider-lock-art {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
}

.cider-lock-track-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  overflow: hidden;
  min-width: 0;
  flex: 1;
}

.cider-lock-track-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--tok-keyword, #ff4fa8);
  margin-bottom: 2px;
}

.cider-lock-pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--tok-keyword, #ff4fa8);
  box-shadow: 0 0 8px var(--tok-keyword, #ff4fa8);
  animation: ciderPulseDot 1.4s ease-in-out infinite alternate;
}

.cider-lock-pulse-dot.is-paused {
  animation: none !important;
  opacity: 0.35 !important;
}

@keyframes ciderPulseDot {
  0%   { transform: scale(0.85); opacity: 0.6; }
  100% { transform: scale(1.3); opacity: 1; }
}

.cider-lock-track-title {
  font-size: clamp(14px, 1.4vw, 17px);
  font-weight: 700;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
}

.cider-lock-track-artist {
  font-size: clamp(11.5px, 1.1vw, 13.5px);
  color: rgba(255, 255, 255, 0.7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  margin-top: 2px;
}

.cider-lock-hint {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.62);
  letter-spacing: 0.2px;
  margin-bottom: clamp(10px, 2vh, 20px);
}

.cider-lock-kbd {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  font-family: var(--ide-font-stack, monospace);
  font-size: 10.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

@keyframes ciderLockBounce {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-5px); }
}

#cider-ide-screensaver-clock {
  position: fixed;
  bottom: 24px;
  left: 28px;
  z-index: 9999;
  font-family: var(--ide-font-stack, monospace);
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.45);
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 6px 14px;
  border-radius: 999px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  letter-spacing: 0.5px;
  pointer-events: none;
  animation: ciderLockFadeIn 0.4s ease forwards;
}

body.cider-ide-screensaver-active #cider-ide-floating-pill,
body.cider-ide-screensaver-active #cider-ide-player-dock,
body.cider-ide-screensaver-active #cider-ide-cover-showcase,
body.cider-ide-screensaver-active #cider-ide-settings-panel,
body.cider-ide-screensaver-active #cider-ide-settings-backdrop,
#cider-ide-visualizer-root.is-screensaver-active #cider-ide-floating-pill,
#cider-ide-visualizer-root.is-screensaver-active #cider-ide-player-dock,
#cider-ide-visualizer-root.is-screensaver-active #cider-ide-cover-showcase,
#cider-ide-visualizer-root.is-screensaver-active #cider-ide-settings-panel,
#cider-ide-visualizer-root.is-screensaver-active #cider-ide-settings-backdrop {
  display: none !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

.cider-ide-plane.is-rtl,
.cider-ide-line.is-rtl {
  direction: rtl;
  text-align: right;
}

.cider-ide-line.is-rtl {
  flex-direction: row;
  justify-content: flex-start;
}

.cider-ide-line.is-rtl .cider-line-gutter {
  margin-left: 0.65em;
  margin-right: 0;
  text-align: left;
  border-right: none;
  border-left: 2px solid rgba(255, 255, 255, 0.12);
  padding-right: 0;
  padding-left: 0.35em;
}

.cider-ide-line.is-rtl .cider-line-tokens,
.cider-ide-line.is-rtl .cider-word-cluster {
  direction: rtl;
  text-align: right;
}

.cider-ide-line.is-rtl.is-active-line {
  border-left: none;
  border-right: 4px solid var(--tok-keyword);
}

.cider-ide-line.is-rtl .cider-ide-cursor {
  margin-left: 0.12em;
  margin-right: 0.04em;
}

.cider-ide-line-comment,
.code-comment {
  flex: 1 0 100%;
  width: 100%;
  font-size: 0.62em;
  line-height: 1.35;
  color: var(--tok-comment, #7c699e);
  font-style: italic;
  opacity: 0.78;
  margin-top: 0.14em;
  white-space: normal;
  word-break: break-word;
  pointer-events: none;
  user-select: none;
}

.cider-ide-line.is-active-line .cider-ide-line-comment,
.cider-ide-line.is-active-line .code-comment {
  opacity: 0.92;
}

.cider-ide-line.is-rtl .cider-ide-line-comment,
.cider-ide-line.is-rtl .code-comment {
  direction: rtl;
  text-align: right;
}

.cider-ide-line-adlib {
  flex: 1 0 100%;
  width: 100%;
  font-size: 0.58em;
  line-height: 1.3;
  color: var(--tok-comment, #8c7db0);
  font-style: italic;
  opacity: 0.68;
  margin-top: 0.14em;
  padding-left: 0.85em;
  letter-spacing: 0.02em;
  white-space: normal;
  word-break: break-word;
  pointer-events: none;
  user-select: none;
}

.cider-ide-line.is-active-line .cider-ide-line-adlib {
  opacity: 0.86;
  color: color-mix(in srgb, var(--tok-keyword, #7dcfff) 55%, var(--tok-comment, #8c7db0));
}

.cider-ide-line.is-rtl .cider-ide-line-adlib {
  direction: rtl;
  text-align: right;
  padding-left: 0;
  padding-right: 0.85em;
}

.cider-ide-line.is-adlib-only-line .cider-line-tokens {
  font-size: 0.78em;
  font-style: italic;
  opacity: 0.78;
  color: var(--tok-comment, #8c7db0);
}

.cider-ide-line.is-adlib-only-line .cider-line-tokens::before {
  content: "// ";
  color: var(--tok-comment, #8c7db0);
  margin-right: 0.2em;
}

.cider-ide-line.is-adlib-hidden {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

.cider-ide-interlude {
  position: absolute;
  left: 50%;
  bottom: 112px;
  transform: translateX(-50%) translateY(8px);
  z-index: 6;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(9, 6, 20, 0.78);
  border: 1px solid rgba(125, 207, 255, 0.25);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(8px);
  opacity: 0;
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.cider-ide-interlude.is-visible {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.cider-ide-interlude-label {
  display: none;
}

.cider-ide-interlude-track {
  width: min(460px, 68vw);
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

.cider-ide-interlude-fill {
  width: 0%;
  height: 100%;
  border-radius: 999px;
  background: var(--tok-keyword, #7dcfff);
  transition: width 0.08s linear;
}

#cider-ide-visualizer-root.is-active-line-only .cider-ide-line:not(.is-active-line),
#cider-ide-visualizer-root.is-active-line-only .cider-ide-line:not(.is-active-line):hover,
#cider-ide-visualizer-root.is-compact.is-active-line-only .cider-ide-line:not(.is-active-line),
#cider-ide-visualizer-root.is-compact.is-active-line-only .cider-ide-line:not(.is-active-line):hover {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
  transition: none !important;
}

#cider-ide-visualizer-root.is-fullscreen.is-cursor-idle,
#cider-ide-visualizer-root.is-fullscreen.is-cursor-idle * {
  cursor: none !important;
}

#cider-ide-floating-pill.is-fullscreen.is-cursor-idle {
  opacity: 0 !important;
  pointer-events: none !important;
}

.cider-ide-sync-hud {
  position: absolute;
  top: 22px;
  left: 50%;
  transform: translateX(-50%) translateY(-6px);
  z-index: 9996;
  pointer-events: none;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(12, 8, 24, 0.85);
  border: 1px solid rgba(125, 207, 255, 0.35);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(8px);
  font-family: var(--ide-font-stack, monospace);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--tok-keyword, #7dcfff);
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
  white-space: nowrap;
}

.cider-ide-sync-hud.is-visible {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.cider-ide-progress-hairline {
  position: absolute;
  left: 0;
  bottom: 0;
  height: calc(2px + 1px * var(--song-energy, 0));
  width: 0%;
  z-index: 8;
  pointer-events: none;
  background: linear-gradient(90deg, var(--tok-keyword, #ff4fa8), var(--tok-method, #ff9933));
  opacity: calc(0.65 + 0.30 * var(--song-energy, 0));
  box-shadow: 0 0 calc(4px + 12px * var(--song-energy, 0)) var(--tok-keyword, #ff4fa8);
  transition: width 0.12s linear, opacity 0.25s ease;
}

.cider-ide-lyric-status {
  position: absolute;
  left: 50%;
  top: 22px;
  transform: translateX(-50%) translateY(-4px);
  z-index: 9;
  pointer-events: none;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(10, 8, 20, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-family: var(--ide-font-stack, monospace);
  font-size: 11px;
  color: rgba(255, 255, 255, 0.68);
  opacity: 0;
  transition: opacity 0.24s ease, transform 0.24s ease;
  white-space: nowrap;
}

.cider-ide-lyric-status.is-visible {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

#cider-ide-settings-backdrop {
  position: absolute;
  inset: 0;
  z-index: 9998;
  background: rgba(8, 7, 12, 0.62);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  pointer-events: auto;
  transition: opacity 0.25s cubic-bezier(0.2, 0, 0, 1);
}

#cider-ide-settings-panel,
.cider-ide-command-palette {
  --m3-font: "Segoe UI Variable Text", "Roboto", "Inter", system-ui, -apple-system, sans-serif;
  --m3-primary: color-mix(in srgb, var(--tok-keyword, #d0bcff) 64%, #eaddff);
  --m3-on-primary: #1c1028;
  --m3-primary-container: color-mix(in srgb, var(--tok-keyword, #d0bcff) 28%, #2e283a);
  --m3-on-primary-container: color-mix(in srgb, var(--tok-keyword, #d0bcff) 28%, #f4eeff);
  --m3-secondary-container: color-mix(in srgb, var(--tok-keyword, #d0bcff) 24%, #353042);
  --m3-on-secondary-container: #f3edff;
  --m3-surface: color-mix(in srgb, var(--tok-keyword, #d0bcff) 4%, #141218);
  --m3-surface-low: color-mix(in srgb, var(--tok-keyword, #d0bcff) 6%, #1b1921);
  --m3-surface-container: color-mix(in srgb, var(--tok-keyword, #d0bcff) 8%, #211f29);
  --m3-surface-high: color-mix(in srgb, var(--tok-keyword, #d0bcff) 11%, #2b2934);
  --m3-surface-highest: color-mix(in srgb, var(--tok-keyword, #d0bcff) 14%, #363340);
  --m3-on-surface: #e6e1e9;
  --m3-on-surface-variant: #cac4d0;
  --m3-outline: rgba(147, 143, 153, 0.45);
  --m3-outline-variant: rgba(202, 196, 208, 0.14);
  --m3-error-container: rgba(140, 29, 24, 0.72);
  --m3-on-error-container: #f9dedc;
  --m3-ease: cubic-bezier(0.2, 0, 0, 1);
}

#cider-ide-settings-panel {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 9999;
  width: min(92%, 476px);
  max-height: min(88vh, 640px);
  box-sizing: border-box;
  background: var(--m3-surface);
  border: 1px solid var(--m3-outline-variant);
  border-radius: 28px;
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.56), 0 28px 72px rgba(0, 0, 0, 0.46);
  color: var(--m3-on-surface);
  font-family: var(--m3-font);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  pointer-events: auto;
  user-select: none;
}

.cider-settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 12px 22px;
  background: var(--m3-surface);
}

.cider-settings-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 20px 12px;
  border-bottom: 1px solid var(--m3-outline-variant);
  background: var(--m3-surface);
  flex-shrink: 0;
}

.cider-settings-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.cider-settings-search-input {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 36px 9px 15px;
  border-radius: 999px;
  border: 1.5px solid transparent;
  background: var(--m3-surface-high);
  color: var(--m3-on-surface);
  font-size: 12.5px;
  font-family: var(--m3-font);
  outline: none;
  transition: border-color 0.16s var(--m3-ease), background 0.16s var(--m3-ease);
}

.cider-settings-search-input::placeholder {
  color: rgba(202, 196, 208, 0.56);
}

.cider-settings-search-input:focus {
  border-color: var(--m3-primary);
  background: var(--m3-surface-highest);
}

.cider-settings-search-clear {
  position: absolute;
  right: 8px;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  border: none;
  background: rgba(230, 225, 233, 0.12);
  color: var(--m3-on-surface-variant);
  font-size: 11px;
  cursor: pointer;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.cider-settings-search-clear.is-visible {
  display: inline-flex;
}

.cider-settings-search-clear:hover {
  background: rgba(230, 225, 233, 0.22);
  color: var(--m3-on-surface);
}

.cider-settings-cat-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.cider-settings-cat-pill {
  border: none;
  background: var(--m3-surface-container);
  color: var(--m3-on-surface-variant);
  border-radius: 999px;
  padding: 5px 12px;
  font-family: var(--m3-font);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.16s var(--m3-ease), color 0.16s var(--m3-ease);
}

.cider-settings-cat-pill:hover {
  color: var(--m3-on-surface);
  background: var(--m3-surface-high);
}

.cider-settings-cat-pill.is-active {
  background: var(--m3-secondary-container);
  color: var(--m3-on-secondary-container);
}

.cider-settings-empty-msg {
  display: none;
  padding: 20px 14px;
  text-align: center;
  font-size: 12px;
  color: var(--m3-on-surface-variant);
  border: 1px dashed var(--m3-outline);
  border-radius: 16px;
  background: var(--m3-surface-low);
}

.cider-settings-empty-msg.is-visible {
  display: block;
}

.cider-settings-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cider-settings-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--m3-on-surface);
}

.cider-settings-close-btn {
  background: var(--m3-surface-high);
  border: none;
  color: var(--m3-on-surface-variant);
  width: 34px;
  height: 34px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.16s var(--m3-ease), color 0.16s var(--m3-ease);
}

.cider-settings-close-btn:hover {
  background: var(--m3-surface-highest);
  color: var(--m3-on-surface);
}

.cider-settings-body {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  scrollbar-width: thin;
  scrollbar-color: rgba(202, 196, 208, 0.24) transparent;
}

.cider-settings-body::-webkit-scrollbar {
  width: 6px;
}

.cider-settings-body::-webkit-scrollbar-thumb {
  background: rgba(202, 196, 208, 0.22);
  border-radius: 999px;
}

.cider-settings-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--m3-surface-container);
  border-radius: 20px;
  padding: 13px 14px;
}

.cider-settings-section.is-filtered-out {
  display: none !important;
}

.cider-settings-section-title {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--m3-primary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  cursor: pointer;
  padding: 2px;
  border-radius: 8px;
  user-select: none;
}

.cider-settings-section-title:hover {
  color: var(--m3-on-primary-container);
}

.cider-settings-section-title-left {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.cider-settings-section-chevron {
  display: inline-block;
  font-size: 11px;
  transition: transform 0.2s var(--m3-ease);
  color: var(--m3-on-surface-variant);
}

.cider-settings-section.is-collapsed .cider-settings-section-chevron {
  transform: rotate(-90deg);
}

.cider-settings-section-summary {
  font-size: 10px;
  font-weight: 600;
  color: var(--m3-on-surface-variant);
  background: var(--m3-surface-high);
  padding: 2px 9px;
  border-radius: 999px;
  white-space: nowrap;
}

.cider-settings-section-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cider-settings-section.is-collapsed .cider-settings-section-body {
  display: none;
}

.cider-settings-row {
  display: flex;
  flex-direction: column;
  gap: 7px;
  background: var(--m3-surface-low);
  padding: 10px 12px;
  border-radius: 14px;
  border: none;
  transition: background 0.16s var(--m3-ease), max-height 0.22s var(--m3-ease), opacity 0.18s ease, padding 0.18s ease, margin 0.18s ease;
}

.cider-settings-row.is-filtered-out {
  display: none !important;
}

.cider-settings-row.is-collapsed {
  max-height: 0 !important;
  opacity: 0 !important;
  overflow: hidden !important;
  pointer-events: none !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  margin-top: -6px !important;
}

.cider-settings-row:hover {
  background: color-mix(in srgb, rgba(230, 225, 233, 0.04) 100%, var(--m3-surface-low));
}

.cider-settings-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.cider-settings-label-row label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--m3-on-surface);
}

.cider-settings-badge {
  font-family: var(--m3-font);
  font-size: 11px;
  font-weight: 600;
  color: var(--m3-on-secondary-container);
  background: var(--m3-secondary-container);
  padding: 2px 9px;
  border-radius: 999px;
  min-width: 42px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.cider-settings-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--m3-font);
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px 4px 5px;
  border-radius: 999px;
  cursor: pointer;
  border: 1.5px solid var(--m3-outline);
  background: var(--m3-surface-highest);
  color: var(--m3-on-surface-variant);
  transition: background 0.18s var(--m3-ease), border-color 0.18s var(--m3-ease), color 0.18s var(--m3-ease);
}

.cider-settings-toggle-btn::before {
  content: "";
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: var(--m3-outline);
  transition: transform 0.18s var(--m3-ease), background 0.18s var(--m3-ease);
}

.cider-settings-toggle-btn.is-on {
  background: var(--m3-primary);
  border-color: var(--m3-primary);
  color: var(--m3-on-primary);
  padding: 4px 5px 4px 10px;
}

.cider-settings-toggle-btn.is-on::before {
  width: 16px;
  height: 16px;
  background: var(--m3-on-primary);
  order: 2;
}

.cider-settings-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: var(--m3-surface-highest);
  outline: none;
  cursor: pointer;
  accent-color: var(--m3-primary);
  margin: 4px 0;
}

.cider-settings-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--m3-primary);
  border: 2px solid var(--m3-surface-low);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
  cursor: pointer;
  transition: transform 0.14s var(--m3-ease), box-shadow 0.14s var(--m3-ease);
}

.cider-settings-slider::-webkit-slider-thumb:hover {
  transform: scale(1.1);
  box-shadow: 0 0 0 6px color-mix(in srgb, var(--m3-primary) 20%, transparent);
}

.cider-settings-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--m3-primary);
  border: 2px solid var(--m3-surface-low);
  cursor: pointer;
}

.cider-settings-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px 16px;
  border-top: 1px solid var(--m3-outline-variant);
  background: var(--m3-surface);
  gap: 8px;
  flex-wrap: wrap;
}

.cider-settings-btn {
  font-family: var(--m3-font);
  font-size: 12px;
  font-weight: 600;
  padding: 8px 16px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  transition: background 0.16s var(--m3-ease), transform 0.12s var(--m3-ease);
}

.cider-settings-btn:active {
  transform: scale(0.97);
}

.cider-settings-reset-btn {
  background: rgba(140, 29, 24, 0.28);
  color: var(--m3-on-error-container);
}

.cider-settings-reset-btn:hover {
  background: var(--m3-error-container);
  color: #ffffff;
}

.cider-settings-done-btn {
  background: var(--m3-primary);
  color: var(--m3-on-primary);
}

.cider-settings-done-btn:hover {
  background: color-mix(in srgb, #ffffff 10%, var(--m3-primary));
}

.cider-settings-btn-group {
  display: flex;
  align-items: center;
  gap: 5px;
  background: var(--m3-surface-container);
  padding: 4px;
  border-radius: 16px;
  border: 1px solid var(--m3-outline-variant);
  flex-wrap: wrap;
}

.cider-group-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: none;
  color: var(--m3-on-surface-variant);
  font-family: var(--m3-font);
  font-size: 11.5px;
  font-weight: 500;
  padding: 6px 11px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.16s var(--m3-ease), color 0.16s var(--m3-ease);
  outline: none;
}

.cider-group-btn:hover {
  color: var(--m3-on-surface);
  background: rgba(230, 225, 233, 0.08);
}

.cider-group-btn.is-active {
  background: var(--m3-secondary-container);
  color: var(--m3-on-secondary-container) !important;
  font-weight: 600;
}

.cider-custom-bg-controls {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}

.cider-custom-bg-url-row {
  display: flex;
  gap: 6px;
  align-items: center;
}

.cider-custom-bg-url-input {
  flex: 1;
  min-width: 0;
  background: var(--m3-surface-high);
  border: 1px solid var(--m3-outline-variant);
  color: var(--m3-on-surface);
  border-radius: 12px;
  padding: 8px 11px;
  font-size: 11.5px;
  font-family: var(--m3-font);
  outline: none;
}

.cider-custom-bg-url-input:focus {
  border-color: var(--m3-primary);
}

.cider-custom-bg-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.cider-custom-bg-btn {
  background: var(--m3-surface-high);
  border: none;
  color: var(--m3-on-surface);
  font-family: var(--m3-font);
  font-size: 11.5px;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
}

.cider-custom-bg-btn:hover {
  background: var(--m3-secondary-container);
  color: var(--m3-on-secondary-container);
}

.cider-keybinds-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 4px;
}

.cider-keybind-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: var(--m3-surface-low);
  border-radius: 14px;
  font-size: 12px;
}

.cider-keybind-action {
  color: var(--m3-on-surface);
  font-weight: 500;
}

.cider-keybind-badge {
  background: var(--m3-surface-highest);
  border: 1px solid var(--m3-outline-variant);
  color: var(--m3-primary);
  font-family: var(--ide-font-stack);
  font-size: 11px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 999px;
  cursor: pointer;
  min-width: 68px;
  text-align: center;
  transition: background 0.16s var(--m3-ease), color 0.16s var(--m3-ease);
}

.cider-keybind-badge:hover {
  background: var(--m3-secondary-container);
  color: var(--m3-on-secondary-container);
}

.cider-keybind-badge.is-recording {
  background: var(--m3-primary) !important;
  color: var(--m3-on-primary) !important;
  border-color: transparent !important;
  animation: keybindPulse 0.8s infinite alternate;
  font-weight: 700;
}

@keyframes keybindPulse {
  0% { box-shadow: 0 0 0 2px color-mix(in srgb, var(--m3-primary) 35%, transparent); }
  100% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--m3-primary) 45%, transparent); }
}

.cider-settings-footer-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.cider-settings-preset-btn {
  background: var(--m3-surface-high);
  color: var(--m3-on-surface);
  padding: 7px 13px;
  font-size: 11.5px;
}

.cider-settings-preset-btn:hover {
  background: var(--m3-secondary-container);
  color: var(--m3-on-secondary-container);
}

.cider-preset-import-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid var(--m3-outline-variant);
  background: var(--m3-surface-low);
}

.cider-preset-textarea {
  width: 100%;
  box-sizing: border-box;
  min-height: 70px;
  max-height: 140px;
  resize: vertical;
  background: var(--m3-surface-container);
  border: 1px solid var(--m3-outline-variant);
  border-radius: 14px;
  padding: 8px 11px;
  color: var(--m3-on-surface);
  font-family: var(--ide-font-stack, monospace);
  font-size: 11px;
  line-height: 1.4;
  outline: none;
  user-select: text;
  -webkit-user-select: text;
}

.cider-preset-textarea:focus {
  border-color: var(--m3-primary);
}

.cider-preset-import-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  flex-wrap: wrap;
}

.cider-settings-toast {
  position: absolute;
  left: 50%;
  bottom: 66px;
  transform: translateX(-50%) translateY(8px);
  z-index: 20;
  max-width: calc(100% - 32px);
  padding: 8px 16px;
  border-radius: 999px;
  background: var(--m3-surface-highest);
  border: 1px solid var(--m3-outline-variant);
  color: var(--m3-on-surface);
  font-size: 12px;
  font-weight: 500;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s var(--m3-ease), transform 0.2s var(--m3-ease);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cider-settings-toast.is-visible {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.cider-settings-toast.is-error {
  background: var(--m3-error-container);
  color: var(--m3-on-error-container);
}

.cider-settings-toast.is-success {
  background: rgba(20, 83, 45, 0.92);
  color: #d1fae5;
}

.cider-vibe-preset-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
  width: 100%;
}

.cider-vibe-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 11px;
  border-radius: 14px;
  border: 1px solid transparent;
  background: var(--m3-surface-high);
  color: var(--m3-on-surface);
  font-family: var(--m3-font);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.16s var(--m3-ease), border-color 0.16s var(--m3-ease);
}

.cider-vibe-btn-left {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.cider-vibe-btn:hover {
  background: var(--m3-surface-highest);
}

.cider-vibe-btn.is-active {
  border-color: color-mix(in srgb, var(--m3-primary) 42%, transparent);
  background: var(--m3-secondary-container);
  color: var(--m3-on-secondary-container);
  font-weight: 600;
}

.cider-vibe-dot {
  width: 16px;
  height: 16px;
  border-radius: 999px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.cider-vibe-meta {
  font-size: 9.5px;
  font-weight: 600;
  color: var(--m3-on-surface-variant);
  background: rgba(255, 255, 255, 0.08);
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}

.cider-neon-style-glyph {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
  box-sizing: border-box;
}

.cider-neon-style-glyph[data-glyph="steady"] {
  border: 2px solid var(--neon-glow, #7dcfff);
}

.cider-neon-style-glyph[data-glyph="breathe"] {
  background: radial-gradient(circle, #ffffff 0%, var(--neon-glow, #7dcfff) 55%, transparent 100%);
}

.cider-neon-style-glyph[data-glyph="orbit"] {
  background: conic-gradient(from 0deg, transparent 55%, var(--neon-glow, #7dcfff), #ffffff);
  -webkit-mask: radial-gradient(circle, transparent 2.5px, #000 3px);
  mask: radial-gradient(circle, transparent 2.5px, #000 3px);
}

.cider-neon-style-glyph[data-glyph="dual-orbit"] {
  background: conic-gradient(from 0deg, var(--neon-glow, #7dcfff) 0 65deg, transparent 65deg 180deg, var(--neon-glow-alt, #ff4fa8) 180deg 245deg, transparent 245deg 360deg);
  -webkit-mask: radial-gradient(circle, transparent 2.5px, #000 3px);
  mask: radial-gradient(circle, transparent 2.5px, #000 3px);
}

.cider-neon-style-glyph[data-glyph="pulse"] {
  border: 1.5px solid var(--neon-glow, #7dcfff);
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.55);
}

.cider-neon-style-glyph[data-glyph="sweep"] {
  border-radius: 3px;
  height: 6px;
  background: linear-gradient(90deg, transparent 0%, var(--neon-glow, #7dcfff) 50%, #ffffff 70%, transparent 100%);
}

.cider-neon-style-glyph[data-glyph="corners"] {
  border-radius: 2px;
  background:
    radial-gradient(circle at 18% 18%, var(--neon-glow, #7dcfff) 1.5px, transparent 2px),
    radial-gradient(circle at 82% 18%, var(--neon-glow-alt, #ff4fa8) 1.5px, transparent 2px),
    radial-gradient(circle at 82% 82%, var(--neon-glow, #7dcfff) 1.5px, transparent 2px),
    radial-gradient(circle at 18% 82%, var(--neon-glow-alt, #ff4fa8) 1.5px, transparent 2px);
}

.cider-neon-style-glyph[data-glyph="prism"] {
  background: conic-gradient(#ff4fa8, #fede5d, #38e8ff, #8b5cf6, #ff4fa8);
}

.cider-neon-color-swatch {
  width: 14px;
  height: 9px;
  border-radius: 999px;
  display: inline-block;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.cider-neon-color-swatch[data-swatch="contrast"] {
  background: linear-gradient(135deg, var(--contrast-glow, #38e8ff) 0%, var(--contrast-glow-alt, #ff4fa8) 100%);
}

.cider-neon-color-swatch[data-swatch="theme"] {
  background: linear-gradient(135deg, var(--tok-keyword, #ffb444) 0%, var(--tok-method, #ff6bb5) 100%);
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel {
  width: 95%;
  max-height: 92vh;
  border-radius: 22px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-header {
  padding: 12px 14px 8px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-title {
  font-size: 14px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-body {
  padding: 10px 12px;
  gap: 10px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-row {
  padding: 7px 9px;
  gap: 5px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-label-row label {
  font-size: 11px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-badge {
  font-size: 10px;
  padding: 1px 6px;
  min-width: 36px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-footer {
  padding: 10px 12px 12px;
  gap: 8px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-btn {
  font-size: 11px;
  padding: 6px 12px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-preset-import-box {
  padding: 8px 12px;
}

#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel .cider-settings-preset-btn {
  font-size: 10.5px;
  padding: 5px 10px;
}

@media (max-width: 480px) {
  #cider-ide-settings-panel {
    width: 95%;
    max-height: 92vh;
    border-radius: 22px;
  }
  #cider-ide-settings-panel .cider-settings-header { padding: 12px 14px 8px; }
  #cider-ide-settings-panel .cider-settings-title { font-size: 14px; }
  #cider-ide-settings-panel .cider-settings-body { padding: 10px 12px; gap: 10px; }
  #cider-ide-settings-panel .cider-settings-row { padding: 7px 9px; gap: 5px; }
  #cider-ide-settings-panel .cider-settings-label-row label { font-size: 11px; }
  #cider-ide-settings-panel .cider-settings-badge { font-size: 10px; padding: 1px 6px; min-width: 36px; }
  #cider-ide-settings-panel .cider-settings-footer { padding: 10px 12px 12px; gap: 8px; }
  #cider-ide-settings-panel .cider-settings-btn { font-size: 11px; padding: 6px 12px; }
}

.cider-ide-command-palette-backdrop {
  position: absolute;
  inset: 0;
  z-index: 9997;
  background: rgba(8, 7, 12, 0.62);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: none;
}

.cider-ide-command-palette {
  position: absolute;
  top: clamp(32px, 12vh, 110px);
  left: 50%;
  transform: translateX(-50%);
  width: min(460px, calc(100% - 24px));
  max-height: min(440px, calc(100% - 48px));
  z-index: 9998;
  display: none;
  flex-direction: column;
  border-radius: 28px;
  background: var(--m3-surface);
  border: 1px solid var(--m3-outline-variant);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.56), 0 28px 72px rgba(0, 0, 0, 0.48);
  overflow: hidden;
  font-family: var(--m3-font);
  color: var(--m3-on-surface);
}

.cider-cmd-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--m3-outline-variant);
  background: var(--m3-surface-low);
}

.cider-cmd-search {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--m3-on-surface);
  font-size: 13.5px;
  font-family: inherit;
}

.cider-cmd-search::placeholder {
  color: rgba(202, 196, 208, 0.56);
}

.cider-cmd-esc-chip {
  font-size: 10px;
  font-weight: 600;
  color: var(--m3-on-surface-variant);
  background: var(--m3-surface-highest);
  border-radius: 999px;
  padding: 3px 8px;
}

.cider-cmd-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cider-cmd-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 14px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--m3-on-surface);
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition: background 0.14s var(--m3-ease);
}

.cider-cmd-item:hover,
.cider-cmd-item.is-selected {
  background: var(--m3-secondary-container);
  color: var(--m3-on-secondary-container);
}

.cider-cmd-item-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.cider-cmd-cat {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--m3-on-surface-variant);
  background: var(--m3-surface-high);
  padding: 3px 8px;
  border-radius: 999px;
  flex-shrink: 0;
}

.cider-cmd-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}

.cider-cmd-item-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.cider-cmd-active-badge {
  font-size: 10px;
  font-weight: 600;
  color: #b7f3d0;
  background: rgba(52, 211, 153, 0.18);
  border-radius: 999px;
  padding: 2px 8px;
}

.cider-cmd-key {
  font-family: var(--ide-font-stack, monospace);
  font-size: 10.5px;
  color: var(--m3-on-surface-variant);
  background: var(--m3-surface-highest);
  border-radius: 999px;
  padding: 2px 8px;
}

.cider-cmd-empty {
  padding: 20px;
  text-align: center;
  font-size: 12px;
  color: var(--m3-on-surface-variant);
}

#cider-ide-floating-pill.is-clean-feed {
  display: none !important;
}

#cider-ide-visualizer-root.is-clean-feed #cider-ide-player-dock,
#cider-ide-visualizer-root.is-clean-feed #cider-ide-cover-showcase,
#cider-ide-visualizer-root.is-clean-feed .cider-ide-progress-hairline,
#cider-ide-visualizer-root.is-clean-feed .cider-ide-interlude,
#cider-ide-visualizer-root.is-clean-feed .cider-ide-sync-hud,
#cider-ide-visualizer-root.is-clean-feed .cider-ide-lyric-status,
#cider-ide-visualizer-root.is-clean-feed .cider-ide-command-palette,
#cider-ide-visualizer-root.is-clean-feed .cider-ide-command-palette-backdrop,
#cider-ide-visualizer-root.is-clean-feed .cider-line-time-badge,
#cider-ide-visualizer-root.is-clean-feed #cider-ide-frame-guide {
  display: none !important;
}

#cider-ide-visualizer-root.is-clean-feed .cider-ide-stage {
  padding-left: 0 !important;
  padding-bottom: 0 !important;
  justify-content: center;
}

#cider-ide-visualizer-root.is-clean-feed .cider-ide-plane {
  padding-bottom: 0 !important;
}

#cider-ide-visualizer-root.is-clean-feed,
#cider-ide-visualizer-root.is-clean-feed * {
  cursor: none !important;
}

#cider-ide-visualizer-root.is-clean-feed #cider-ide-settings-panel,
#cider-ide-visualizer-root.is-clean-feed #cider-ide-settings-panel *,
#cider-ide-visualizer-root.is-clean-feed #cider-ide-settings-backdrop {
  cursor: auto !important;
}

#cider-ide-visualizer-root.is-clean-feed #cider-ide-settings-panel button,
#cider-ide-visualizer-root.is-clean-feed #cider-ide-settings-panel input[type="range"] {
  cursor: pointer !important;
}

#cider-ide-visualizer-root.is-clean-feed #cider-ide-settings-panel textarea {
  cursor: text !important;
}

#cider-ide-visualizer-root.is-clean-feed .cider-ide-line {
  pointer-events: none !important;
}

.cider-ide-custom-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  display: none;
  background: #06030a;
}

#cider-ide-visualizer-root[data-backdrop="custom"].has-custom-bg .cider-ide-custom-bg,
#cider-ide-visualizer-root[data-backdrop="artwork"].has-artwork-bg .cider-ide-custom-bg,
#cider-ide-visualizer-root.is-kinetic-mode.has-artwork-bg:not([data-backdrop="custom"]):not(.is-solid-backdrop) .cider-ide-custom-bg,
#cider-ide-visualizer-root.is-immersive-mode.has-artwork-bg:not([data-backdrop="custom"]):not(.is-solid-backdrop) .cider-ide-custom-bg {
  display: block;
}

#cider-ide-visualizer-root.is-kinetic-mode.has-artwork-bg:not([data-backdrop="custom"]):not(.is-solid-backdrop):not(.is-compact) #cider-ide-wave-canvas,
#cider-ide-visualizer-root.is-immersive-mode.has-artwork-bg:not([data-backdrop="custom"]):not(.is-solid-backdrop):not(.is-compact) #cider-ide-wave-canvas {
  display: none !important;
}

#cider-ide-visualizer-root[data-backdrop="artwork"].has-artwork-bg:not(.is-solid-backdrop):not(.is-compact) .cider-ide-custom-bg::after,
#cider-ide-visualizer-root[data-backdrop="custom"].has-custom-bg:not(.is-solid-backdrop):not(.is-compact) .cider-ide-custom-bg::after,
#cider-ide-visualizer-root.is-kinetic-mode.has-artwork-bg:not([data-backdrop="custom"]):not(.is-solid-backdrop):not(.is-compact) .cider-ide-custom-bg::after,
#cider-ide-visualizer-root.is-immersive-mode.has-artwork-bg:not([data-backdrop="custom"]):not(.is-solid-backdrop):not(.is-compact) .cider-ide-custom-bg::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(4, 3, 10, calc(0.42 + var(--art-scrim-center, 0.24) * 0.45)) 0%, rgba(4, 3, 10, var(--art-scrim-center, 0.24)) 34%, rgba(4, 3, 10, calc(var(--art-scrim-center, 0.24) + 0.08)) 68%, rgba(4, 3, 10, var(--art-scrim-edge, 0.68)) 100%),
    radial-gradient(circle at 50% 45%, rgba(6, 4, 14, var(--art-scrim-center, 0.24)) 0%, rgba(4, 3, 10, var(--art-scrim-edge, 0.68)) 100%);
  pointer-events: none;
  z-index: 1;
}

@keyframes ciderKenBurns {
  0% {
    transform: scale(1.03);
  }
  100% {
    transform: scale(1.08);
  }
}

#cider-ide-visualizer-root[data-ken-burns="true"]:not(.is-compact):not(.is-solid-backdrop):not(.is-low-spec)[data-backdrop="artwork"].has-artwork-bg .cider-ide-custom-bg-img,
#cider-ide-visualizer-root[data-ken-burns="true"]:not(.is-compact):not(.is-solid-backdrop):not(.is-low-spec)[data-backdrop="custom"].has-custom-bg .cider-ide-custom-bg-img,
#cider-ide-visualizer-root[data-ken-burns="true"]:not(.is-compact):not(.is-solid-backdrop):not(.is-low-spec).is-kinetic-mode.has-artwork-bg .cider-ide-custom-bg-img,
#cider-ide-visualizer-root[data-ken-burns="true"]:not(.is-compact):not(.is-solid-backdrop):not(.is-low-spec).is-immersive-mode.has-artwork-bg .cider-ide-custom-bg-img {
  animation: ciderKenBurns 34s ease-in-out infinite alternate;
}

#cider-ide-visualizer-root.is-playback-paused .cider-ide-custom-bg-img {
  animation-play-state: paused !important;
}

#cider-ide-visualizer-root.is-kinetic-mode.has-artwork-bg:not([data-backdrop="custom"]):not(.is-solid-backdrop):not(.is-compact):not([data-ken-burns="true"]) .cider-ide-custom-bg-img,
#cider-ide-visualizer-root.is-immersive-mode.has-artwork-bg:not([data-backdrop="custom"]):not(.is-solid-backdrop):not(.is-compact):not([data-ken-burns="true"]) .cider-ide-custom-bg-img {
  transform: scale(1.04) !important;
  transition: opacity 0.4s ease !important;
}

.cider-ide-custom-bg-img,
.cider-ide-custom-bg-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: none;
  will-change: transform, filter, opacity;
}

#cider-ide-visualizer-root[data-backdrop="simple"] {
  background: radial-gradient(circle at 50% 42%, rgba(28, 22, 46, 0.96) 0%, #090612 68%, #040208 100%) !important;
}

#cider-ide-visualizer-root[data-backdrop="simple"] #cider-ide-wave-canvas,
#cider-ide-visualizer-root[data-backdrop="custom"] #cider-ide-wave-canvas {
  display: none !important;
}

#cider-ide-visualizer-root[data-backdrop="custom"] {
  background: #06030a !important;
}

#cider-ide-visualizer-root.is-solid-backdrop {
  transition: none !important;
}

#cider-ide-visualizer-root[data-backdrop="black"] {
  background: #000000 !important;
  background-color: #000000 !important;
}

#cider-ide-visualizer-root[data-backdrop="green"] {
  background: #00ff00 !important;
  background-color: #00ff00 !important;
}

#cider-ide-visualizer-root[data-backdrop="blue"] {
  background: #0000ff !important;
  background-color: #0000ff !important;
}

#cider-ide-visualizer-root.is-solid-backdrop #cider-ide-wave-canvas,
#cider-ide-visualizer-root.is-solid-backdrop #cider-ide-vignette {
  display: none !important;
}

#cider-ide-visualizer-root[data-backdrop="black"] .cider-ide-line,
#cider-ide-visualizer-root[data-backdrop="black"] .cider-ide-line.is-active-line {
  background: transparent !important;
  box-shadow: none !important;
}

#cider-ide-visualizer-root[data-backdrop="green"] .cider-ide-line,
#cider-ide-visualizer-root[data-backdrop="green"] .cider-ide-line.is-active-line,
#cider-ide-visualizer-root[data-backdrop="blue"] .cider-ide-line,
#cider-ide-visualizer-root[data-backdrop="blue"] .cider-ide-line.is-active-line {
  background: transparent !important;
  box-shadow: none !important;
  filter: none !important;
  transition: none !important;
}

#cider-ide-visualizer-root[data-backdrop="green"] .cider-code-token,
#cider-ide-visualizer-root[data-backdrop="blue"] .cider-code-token,
#cider-ide-visualizer-root[data-backdrop="green"] .cider-code-token.active-word .cider-tok-typed,
#cider-ide-visualizer-root[data-backdrop="blue"] .cider-code-token.active-word .cider-tok-typed {
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85) !important;
  box-shadow: none !important;
  filter: none !important;
}

#cider-ide-visualizer-root[data-backdrop="green"] .cider-code-token.active-word .cider-tok-typed,
#cider-ide-visualizer-root[data-backdrop="blue"] .cider-code-token.active-word .cider-tok-typed {
  background: rgba(12, 12, 18, 0.86) !important;
}

#cider-ide-visualizer-root[data-backdrop="vignette"] #cider-ide-wave-canvas {
  opacity: 0.72;
}

#cider-ide-visualizer-root[data-backdrop="vignette"] #cider-ide-vignette {
  background: radial-gradient(
    ellipse at center,
    rgba(0, 0, 0, 0) 24%,
    rgba(2, 1, 6, 0.74) 76%,
    rgba(0, 0, 0, 0.96) 100%
  );
}

#cider-ide-frame-guide {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: var(--edit-frame-w);
  height: var(--edit-frame-h);
  border: 1px dashed rgba(255, 255, 255, 0.28);
  border-radius: 6px;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.32);
  pointer-events: none;
  z-index: 4;
  display: none;
  box-sizing: border-box;
}

#cider-ide-visualizer-root.has-frame-ratio.show-frame-guide:not(.is-clean-feed):not(.is-compact) #cider-ide-frame-guide {
  display: block;
}

#cider-ide-visualizer-root.is-solid-backdrop #cider-ide-frame-guide {
  box-shadow: none !important;
  border-color: rgba(255, 255, 255, 0.65);
}

.cider-frame-guide-label {
  position: absolute;
  top: 8px;
  right: 10px;
  font-family: var(--ide-font-stack);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: rgba(255, 255, 255, 0.72);
  background: rgba(0, 0, 0, 0.5);
  padding: 2px 7px;
  border-radius: 4px;
  white-space: nowrap;
}

#cider-ide-visualizer-root.has-frame-ratio:not(.is-compact) .cider-ide-stage {
  padding-left: 0 !important;
  justify-content: center !important;
}

#cider-ide-visualizer-root.has-frame-ratio:not(.is-compact) .cider-ide-plane {
  width: min(94%, var(--edit-plane-max-w, 1320px)) !important;
  max-width: var(--edit-plane-max-w, 1320px) !important;
  padding-left: 16px !important;
  padding-right: 16px !important;
  box-sizing: border-box;
  margin: 0 auto;
}

#cider-ide-visualizer-root.is-cinematic-fx #cider-ide-vignette {
  transition: opacity 0.14s ease-out;
}

#cider-ide-visualizer-root.is-cinematic-fx .cider-ide-line.is-active-line {
  box-shadow:
    0 10px 32px rgba(0, 0, 0, 0.62),
    0 0 calc((24px + 18px * var(--cinematic-bass, 0)) * var(--ide-glow-mult, 1)) rgba(255, 79, 168, 0.22),
    inset 0 0 18px rgba(255, 255, 255, 0.05);
}

#cider-ide-visualizer-root.is-cinematic-fx .cider-code-token.active-word {
  transform: translate3d(0, calc(-1.5px - 1px * var(--cinematic-bass, 0)), 14px) scale(1.06);
}

#cider-ide-visualizer-root.is-cinematic-fx .cider-code-token.active-word .cider-tok-typed {
  box-shadow:
    0 0 calc((22px + 14px * var(--cinematic-bass, 0)) * var(--ide-glow-mult, 1)) var(--tok-keyword),
    0 0 calc((34px + 16px * var(--cinematic-bass, 0)) * var(--ide-glow-mult, 1)) var(--tok-method),
    0 4px 14px rgba(0, 0, 0, 0.68);
  text-shadow:
    0 0 calc((10px + 6px * var(--cinematic-bass, 0)) * var(--ide-glow-mult, 1)) #ffffff,
    0 0 calc((22px + 12px * var(--cinematic-bass, 0)) * var(--ide-glow-mult, 1)) var(--tok-keyword),
    0 0 calc((36px + 14px * var(--cinematic-bass, 0)) * var(--ide-glow-mult, 1)) var(--tok-method);
}

#cider-ide-visualizer-root:not(.is-active-line-only):not(.is-compact) .cider-ide-line.is-past-line.is-near-1 {
  opacity: 0.62 !important;
}

#cider-ide-visualizer-root:not(.is-active-line-only):not(.is-compact) .cider-ide-line.is-past-line.is-near-2 {
  opacity: 0.38 !important;
}

#cider-ide-visualizer-root:not(.is-active-line-only):not(.is-compact) .cider-ide-line.is-past-line.is-far-line {
  opacity: 0.22 !important;
}

#cider-ide-visualizer-root[data-backdrop="green"]:not(.is-active-line-only) .cider-ide-line.is-past-line.is-near-1,
#cider-ide-visualizer-root[data-backdrop="blue"]:not(.is-active-line-only) .cider-ide-line.is-past-line.is-near-1 {
  opacity: 0.74 !important;
  filter: none !important;
}

#cider-ide-visualizer-root[data-backdrop="green"]:not(.is-active-line-only) .cider-ide-line.is-past-line.is-near-2,
#cider-ide-visualizer-root[data-backdrop="blue"]:not(.is-active-line-only) .cider-ide-line.is-past-line.is-near-2 {
  opacity: 0.52 !important;
  filter: none !important;
}

#cider-ide-visualizer-root[data-backdrop="green"]:not(.is-active-line-only) .cider-ide-line.is-past-line.is-far-line,
#cider-ide-visualizer-root[data-backdrop="blue"]:not(.is-active-line-only) .cider-ide-line.is-past-line.is-far-line {
  opacity: 0.34 !important;
  filter: none !important;
}

#cider-ide-visualizer-root:not(.is-active-line-only) .cider-ide-line.is-past-line:hover {
  opacity: 1 !important;
  filter: none !important;
}

.cider-ide-plane:not(.is-typewriter) .cider-ide-line.is-active-line .cider-code-token.is-sung {
  opacity: 0.92 !important;
}

.cider-ide-plane:not(.is-typewriter) .cider-ide-line.is-active-line .cider-code-token.is-sung .cider-tok-typed {
  filter: brightness(0.95);
}

.cider-ide-plane:not(.is-typewriter) .cider-ide-line.is-active-line .cider-code-token.is-upcoming {
  opacity: 0.56 !important;
}

.cider-ide-plane:not(.is-typewriter) .cider-ide-line.is-active-line .cider-code-token.active-word {
  opacity: 1 !important;
}

.cider-ide-plane.is-typewriter .cider-ide-cursor {
  display: none !important;
}

.cider-ide-plane.is-typewriter .cider-ide-line.is-future-line {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

.cider-ide-plane.is-typewriter .cider-code-token.is-untyped {
  opacity: 0 !important;
  visibility: hidden !important;
}

.cider-ide-plane.is-typewriter .cider-code-token.is-typing {
  clip-path: inset(0 calc(100% - var(--type-pct, 100%)) 0 0);
  will-change: clip-path;
  transform: none !important;
}

.cider-ide-plane.is-typewriter .cider-ide-line.is-rtl .cider-code-token.is-typing {
  clip-path: inset(0 0 0 calc(100% - var(--type-pct, 100%)));
}

.cider-ide-plane.is-typewriter .cider-code-token.is-typing .cider-tok-typed {
  color: #ffffff !important;
  background: transparent !important;
  border-color: transparent !important;
  border-bottom: 2px solid var(--tok-keyword) !important;
  box-shadow: none !important;
  text-shadow:
    0 0 calc(10px * var(--ide-glow-mult, 1)) #ffffff,
    0 0 calc(20px * var(--ide-glow-mult, 1)) var(--tok-keyword);
}

#cider-ide-visualizer-root[data-backdrop="green"] .cider-ide-plane.is-typewriter .cider-code-token.is-typing .cider-tok-typed,
#cider-ide-visualizer-root[data-backdrop="blue"] .cider-ide-plane.is-typewriter .cider-code-token.is-typing .cider-tok-typed {
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85) !important;
}

.cider-tw-caret {
  position: absolute;
  top: 0;
  left: 0;
  width: 3px;
  height: 1.12em;
  border-radius: 2px;
  background: linear-gradient(180deg, #ffffff 0%, var(--cursor-top, #ffaa22) 45%, var(--cursor-mid, #ff6a00) 100%);
  box-shadow:
    0 0 8px #ffffff,
    0 0 calc(14px * var(--ide-glow-mult, 1)) var(--cursor-top, #ffaa22),
    0 0 calc(24px * var(--ide-glow-mult, 1)) var(--cursor-glow, #ff6600);
  pointer-events: none;
  z-index: 11;
  display: none;
  will-change: transform, opacity;
  transition: transform 55ms linear;
  animation: ciderTwCaretBlink 0.85s steps(2, start) infinite;
}

.cider-tw-caret.is-typing-solid {
  animation: none !important;
  opacity: 1 !important;
}

.cider-ide-plane.is-typewriter .cider-ide-line.is-active-line .cider-tw-caret.is-visible {
  display: block;
}

#cider-ide-visualizer-root[data-backdrop="green"] .cider-tw-caret,
#cider-ide-visualizer-root[data-backdrop="blue"] .cider-tw-caret,
#cider-ide-visualizer-root.is-compact .cider-tw-caret {
  box-shadow: none !important;
}

@keyframes ciderTwCaretBlink {
  0%, 49%   { opacity: 1; }
  50%, 100% { opacity: 0.22; }
}

#cider-ide-visualizer-root[data-font="mono"] {
  --ide-font-stack: "SF Mono", "JetBrains Mono", "Fira Code", Menlo, Monaco, "Cascadia Code", Consolas, "Ubuntu Mono", "DejaVu Sans Mono", "Vazirmatn", "Segoe UI", ui-monospace, monospace;
}

#cider-ide-visualizer-root[data-font="sans"] {
  --ide-font-stack: "Inter", "SF Pro Display", "Segoe UI", -apple-system, BlinkMacSystemFont, "Vazirmatn", sans-serif;
}

#cider-ide-visualizer-root[data-font="serif"] {
  --ide-font-stack: "Georgia", "Times New Roman", "Cambria", "Vazirmatn", serif;
}

#cider-ide-visualizer-root[data-font="rounded"] {
  --ide-font-stack: "Segoe UI Variable", "SF Pro Rounded", "Quicksand", "Nunito", "Vazirmatn", system-ui, sans-serif;
}

@property --neon-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes ciderNeonAngleSpin {
  from { --neon-angle: 0deg; }
  to   { --neon-angle: 360deg; }
}

@keyframes ciderNeonBreathe {
  0%, 100% { opacity: 0.42; transform: scale(1); }
  50%      { opacity: 1; transform: scale(1.008); }
}

@keyframes ciderNeonPulse {
  0%, 100% { opacity: 0.45; }
  35%      { opacity: 1; }
}

@keyframes ciderNeonSweep {
  0%   { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}

@keyframes ciderNeonCorners {
  0%, 100% { opacity: 0.48; transform: scale3d(1, 1, 1); }
  50%      { opacity: 0.98; transform: scale3d(1.012, 1.012, 1); }
}

#cider-ide-visualizer-root[data-neon-border="off"]::before,
#cider-ide-visualizer-root[data-neon-border="off"]::after {
  animation: none !important;
  opacity: 0 !important;
}

#cider-ide-visualizer-root.is-low-spec::before,
#cider-ide-visualizer-root.is-solid-backdrop::before {
  display: none !important;
  animation: none !important;
  filter: none !important;
}

#cider-ide-visualizer-root.is-low-spec #cider-ide-settings-panel,
#cider-ide-visualizer-root.is-low-spec #cider-ide-lock-overlay,
#cider-ide-visualizer-root.is-low-spec .cider-lock-track-card,
#cider-ide-visualizer-root.is-low-spec .cider-ide-sync-hud,
#cider-ide-visualizer-root.is-low-spec .cider-ide-command-palette,
#cider-ide-visualizer-root.is-low-spec[data-lyric-contrast="pill"] .cider-ide-line.is-active-line {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

#cider-ide-visualizer-root::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 9993;
  opacity: 0;
  box-sizing: border-box;
  padding: 10px;
  border-radius: 2px;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  filter: blur(8px);
  transition: opacity 0.32s ease;
}

#cider-ide-visualizer-root[data-neon-border="vibrant"]:not(.is-compact)::before {
  padding: 16px;
  filter: blur(12px);
}

#cider-ide-visualizer-root::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 9992;
  opacity: 0;
  transition: opacity 0.32s ease, box-shadow 0.25s ease;
}

#cider-ide-visualizer-root[data-neon-border="subtle"]:not(.is-compact)::after {
  opacity: calc(min(1, (0.68 + 0.22 * var(--cinematic-bass, 0)) * (1 + var(--song-energy, 0) * 0.35)));
  box-shadow:
    inset 0 0 26px var(--neon-glow, var(--cursor-glow)),
    inset 0 0 64px var(--neon-glow-alt, var(--tok-method));
}

#cider-ide-visualizer-root[data-neon-border="vibrant"]:not(.is-compact)::after {
  opacity: calc(min(1, (0.86 + 0.14 * var(--cinematic-bass, 0)) * (1 + var(--song-energy, 0) * 0.35)));
  box-shadow:
    inset 0 0 18px rgba(255, 255, 255, 0.26),
    inset 0 0 48px var(--neon-glow, var(--cursor-glow)),
    inset 0 0 112px var(--neon-glow-alt, var(--tok-method));
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="breathe"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="breathe"]:not(.is-compact)::after {
  animation: ciderNeonBreathe 4.2s ease-in-out infinite;
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="pulse"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="pulse"]:not(.is-compact)::after {
  animation: ciderNeonPulse 1.6s ease-in-out infinite;
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="orbit"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="orbit"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="dual-orbit"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="dual-orbit"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="sweep"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="sweep"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="corners"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="corners"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="prism"]:not(.is-compact)::after,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="prism"]:not(.is-compact)::after {
  opacity: 0.42;
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="orbit"]:not(.is-compact)::before,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="orbit"]:not(.is-compact)::before {
  opacity: 0.94;
  background: conic-gradient(from var(--neon-angle), transparent 0deg, transparent 210deg, var(--neon-glow-alt, var(--tok-method)) 278deg, var(--neon-glow, var(--cursor-glow)) 334deg, #ffffff 354deg, transparent 360deg);
  animation: ciderNeonAngleSpin 4.2s linear infinite;
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="dual-orbit"]:not(.is-compact)::before,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="dual-orbit"]:not(.is-compact)::before {
  opacity: 0.92;
  background: conic-gradient(from var(--neon-angle), transparent 0deg, var(--neon-glow-alt, var(--tok-method)) 35deg, var(--neon-glow, var(--cursor-glow)) 68deg, #ffffff 82deg, transparent 105deg, transparent 180deg, var(--neon-glow-alt, var(--tok-method)) 215deg, var(--neon-glow, var(--cursor-glow)) 248deg, #ffffff 262deg, transparent 285deg, transparent 360deg);
  animation: ciderNeonAngleSpin 4.6s linear infinite;
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="sweep"]:not(.is-compact)::before,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="sweep"]:not(.is-compact)::before {
  opacity: 0.92;
  background: linear-gradient(90deg, transparent 0%, var(--neon-glow-alt, var(--tok-method)) 28%, var(--neon-glow, var(--cursor-glow)) 50%, #ffffff 55%, var(--neon-glow-alt, var(--tok-method)) 74%, transparent 100%);
  background-size: 240% 100%;
  animation: ciderNeonSweep 3.4s ease-in-out infinite alternate;
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="corners"]:not(.is-compact)::before,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="corners"]:not(.is-compact)::before {
  opacity: 0.92;
  background:
    radial-gradient(circle at 0% 0%, var(--neon-glow, var(--cursor-glow)) 0%, transparent 42%),
    radial-gradient(circle at 100% 0%, var(--neon-glow-alt, var(--tok-method)) 0%, transparent 42%),
    radial-gradient(circle at 100% 100%, var(--neon-glow, var(--cursor-glow)) 0%, transparent 42%),
    radial-gradient(circle at 0% 100%, var(--neon-glow-alt, var(--tok-method)) 0%, transparent 42%);
  animation: ciderNeonCorners 3.8s ease-in-out infinite;
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="prism"]:not(.is-compact)::before,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="prism"]:not(.is-compact)::before {
  opacity: 0.92;
  background: conic-gradient(from var(--neon-angle), #ff4fa8, #ff9933, #fede5d, #2dd4bf, #38e8ff, #8b5cf6, #ff4fa8);
  animation: ciderNeonAngleSpin 5.0s linear infinite;
}

#cider-ide-visualizer-root[data-neon-border="subtle"][data-neon-style="pulse"]:not(.is-compact)::before,
#cider-ide-visualizer-root[data-neon-border="vibrant"][data-neon-style="pulse"]:not(.is-compact)::before {
  opacity: calc(0.35 + 0.65 * var(--cinematic-bass, 0.25));
  background: linear-gradient(135deg, var(--neon-glow, var(--cursor-glow)), var(--neon-glow-alt, var(--tok-method)), var(--neon-glow, var(--cursor-glow)));
  animation: ciderNeonPulse 1.6s ease-in-out infinite;
}

#cider-ide-visualizer-root.is-plain-lyrics .cider-tok-operator,
#cider-ide-visualizer-root.is-plain-lyrics .cider-tok-bracket,
#cider-ide-visualizer-root.is-plain-lyrics .cider-tok-dot,
#cider-ide-visualizer-root.is-plain-lyrics .cider-line-gutter {
  display: none !important;
}

#cider-ide-visualizer-root.is-plain-lyrics .cider-line-tokens {
  column-gap: 0.28em;
}

#cider-ide-visualizer-root[data-lyric-contrast="crisp"] .cider-code-token {
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.96), 0 0 14px rgba(0, 0, 0, 0.85) !important;
}

#cider-ide-visualizer-root[data-lyric-contrast="high"] .cider-code-token {
  -webkit-text-stroke: 0.5px rgba(0, 0, 0, 0.85);
  text-shadow:
    0 2px 4px rgba(0, 0, 0, 0.98),
    0 0 18px rgba(0, 0, 0, 0.92),
    0 0 2px #000000 !important;
}

#cider-ide-visualizer-root[data-lyric-contrast="pill"] .cider-ide-line.is-active-line {
  background: rgba(8, 6, 16, 0.84) !important;
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.72), inset 0 0 0 1px rgba(255, 255, 255, 0.12);
}

#cider-ide-visualizer-root[data-lyric-contrast="pill"] .cider-ide-line.is-near-1 {
  background: rgba(8, 6, 16, 0.52) !important;
  border-radius: 10px;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) #cider-ide-cover-showcase {
  display: flex;
  left: auto;
  right: 24px;
  top: auto;
  bottom: 24px;
  transform: none;
  flex-direction: row;
  align-items: center;
  text-align: left;
  width: 290px;
  max-height: 92px;
  padding: 10px 12px;
  gap: 12px;
  border-radius: 16px;
  background: rgba(10, 8, 22, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.58);
  animation: none;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-cover-art-frame {
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  border-radius: 12px;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-cover-showcase-meta {
  padding: 0;
  min-width: 0;
  flex: 1;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-cover-showcase-title {
  font-size: 13px;
  -webkit-line-clamp: 1;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-cover-showcase-artist {
  font-size: 11px;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-cover-showcase-album,
#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-cover-controls {
  display: none !important;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-ide-stage {
  padding-left: 0 !important;
  top: 0;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-ide-plane {
  max-width: min(1040px, 88vw);
  text-align: center;
}

#cider-ide-visualizer-root.is-immersive-mode:not(.is-compact) .cider-ide-line:not(.is-rtl) {
  margin-left: auto;
  margin-right: auto;
}

#cider-ide-kinetic-stage {
  display: none;
  position: absolute;
  inset: 0;
  align-items: center;
  justify-content: center;
  perspective: 760px;
  perspective-origin: 50% 42%;
  transform-style: preserve-3d;
  pointer-events: none;
  overflow: hidden;
  z-index: 4;
}

#cider-ide-kinetic-clock {
  position: absolute;
  top: 32px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  pointer-events: none;
  z-index: 12;
  padding: 6px 24px;
}

#cider-ide-kinetic-clock::before {
  content: "";
  position: absolute;
  inset: -14px -36px;
  background: radial-gradient(ellipse, rgba(4, 3, 12, 0.56) 0%, transparent 72%);
  z-index: -1;
  pointer-events: none;
}

.cider-kinetic-date {
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.82);
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
  margin-bottom: 4px;
}

.cider-kinetic-time {
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  font-size: clamp(44px, 6vw, 74px);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  color: rgba(255, 255, 255, 0.96);
  font-variant-numeric: tabular-nums;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85), 0 8px 30px rgba(0, 0, 0, 0.65);
}

#cider-ide-visualizer-root[data-kinetic-speed="chill"] {
  --kinetic-in-dur: 1450ms;
  --kinetic-glide-dur: 1900ms;
  --kinetic-cam-dur: 2200ms;
  --kinetic-tok-dur: 560ms;
  --kinetic-ease: cubic-bezier(0.16, 0.84, 0.28, 1);
  --kinetic-glide-ease: cubic-bezier(0.24, 0.72, 0.24, 1);
}

#cider-ide-visualizer-root[data-kinetic-speed="normal"] {
  --kinetic-in-dur: 1050ms;
  --kinetic-glide-dur: 1380ms;
  --kinetic-cam-dur: 1650ms;
  --kinetic-tok-dur: 420ms;
  --kinetic-ease: cubic-bezier(0.16, 0.84, 0.28, 1);
  --kinetic-glide-ease: cubic-bezier(0.24, 0.72, 0.24, 1);
}

#cider-ide-visualizer-root[data-kinetic-speed="snappy"] {
  --kinetic-in-dur: 680ms;
  --kinetic-glide-dur: 880ms;
  --kinetic-cam-dur: 1050ms;
  --kinetic-tok-dur: 260ms;
  --kinetic-ease: cubic-bezier(0.18, 0.86, 0.3, 1);
  --kinetic-glide-ease: cubic-bezier(0.22, 0.78, 0.28, 1);
}

@keyframes ciderKineticPunchIn {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) translate3d(calc(var(--kx, 0vw) * 0.45), calc(var(--ky, 0px) - 11vh), -360px) rotateX(18deg) rotateY(calc(var(--kyaw, 0deg) * 1.25)) rotateZ(calc(var(--krot, 0deg) * 0.6)) scale(0.64);
  }
  62% {
    opacity: 0.96;
    transform: translate(-50%, -50%) translate3d(calc(var(--kx, 0vw) * 0.94), calc(var(--ky, 0px) - 1.5vh), -70px) rotateX(8deg) rotateY(calc(var(--kyaw, 0deg) * 1.03)) rotateZ(var(--krot, 0deg)) scale(1.02);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, -50%) translate3d(var(--kx, 0vw), calc(var(--ky, 0px) - 2px * var(--cinematic-bass, 0)), -30px) rotateX(6deg) rotateY(var(--kyaw, 0deg)) rotateZ(var(--krot, 0deg)) scale(calc(1.05 + 0.03 * var(--cinematic-bass, 0)));
  }
}

.cider-kinetic-words {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transform: translate3d(var(--kinetic-cam-x, 0px), var(--kinetic-cam-y, 0px), 0px) rotateY(var(--kinetic-cam-yaw, 0deg)) rotateZ(var(--kinetic-cam-roll, 0deg));
  transition: transform var(--kinetic-cam-dur, 1650ms) var(--kinetic-glide-ease, cubic-bezier(0.24, 0.72, 0.24, 1));
}

.cider-kinetic-word {
  --kx: 0vw;
  --ky: 0px;
  --krot: 0deg;
  --kyaw: 0deg;
  position: absolute;
  left: 50%;
  top: 48%;
  margin: 0;
  padding: 0 28px;
  max-width: min(68vw, 860px);
  text-align: center;
  white-space: normal;
  text-wrap: balance;
  overflow-wrap: break-word;
  line-height: 1.12;
  font-family: "Inter", "SF Pro Display", "Segoe UI", system-ui, sans-serif;
  font-size: clamp(2.1rem, 4.5vw, 4.2rem);
  font-weight: 800;
  letter-spacing: -0.035em;
  color: #ffffff;
  will-change: transform, opacity;
  transition: transform var(--kinetic-glide-dur, 1380ms) cubic-bezier(0.32, 0.08, 0.22, 1), opacity calc(var(--kinetic-glide-dur, 1380ms) * 0.92) cubic-bezier(0.55, 0.05, 0.75, 0.35), filter var(--kinetic-glide-dur, 1380ms) ease-out;
}

#cider-ide-visualizer-root[data-kinetic-mode="line"] .cider-kinetic-word {
  max-width: min(76vw, 980px);
  font-size: clamp(1.7rem, 3.6vw, 3.3rem);
}

.cider-kinetic-tok {
  display: inline-block;
  transition: color var(--kinetic-tok-dur, 420ms) ease, opacity var(--kinetic-tok-dur, 420ms) ease, transform var(--kinetic-tok-dur, 420ms) var(--kinetic-ease, cubic-bezier(0.16, 0.84, 0.28, 1)), text-shadow var(--kinetic-tok-dur, 420ms) ease;
}

.cider-kinetic-word[data-depth="0"] .cider-kinetic-tok.is-sung {
  color: rgba(255, 255, 255, 0.93);
  opacity: 0.94;
  transform: translateY(-0.5px) scale(1);
  text-shadow: 0 3px 16px rgba(0, 0, 0, 0.5);
}

.cider-kinetic-word[data-depth="0"] .cider-kinetic-tok.is-active {
  color: #ffffff;
  opacity: 1;
  transform: translateY(-2.5px) scale(1.045);
  text-shadow:
    0 4px 22px rgba(0, 0, 0, 0.55),
    0 0 calc(20px * var(--ide-glow-mult, 1) * (1 + var(--song-energy, 0) * 0.35)) var(--neon-glow, var(--cursor-glow)),
    0 0 calc(40px * var(--ide-glow-mult, 1) * (1 + var(--song-energy, 0) * 0.35)) var(--neon-glow-alt, var(--tok-method));
}

.cider-kinetic-word[data-depth="0"] .cider-kinetic-tok.is-upcoming {
  color: rgba(255, 255, 255, 0.56);
  opacity: 0.58;
  transform: translateY(1.5px) scale(0.985);
  text-shadow: 0 3px 14px rgba(0, 0, 0, 0.45);
}

.cider-kinetic-word[data-depth="1"] .cider-kinetic-tok,
.cider-kinetic-word[data-depth="2"] .cider-kinetic-tok,
.cider-kinetic-word[data-depth="3"] .cider-kinetic-tok,
.cider-kinetic-word[data-depth="4"] .cider-kinetic-tok {
  color: inherit;
  transform: none;
  text-shadow: none;
}

.cider-kinetic-word[data-depth="0"] {
  opacity: 1;
  z-index: 10;
  filter: none;
  animation: ciderKineticPunchIn var(--kinetic-in-dur, 1050ms) var(--kinetic-ease, cubic-bezier(0.16, 0.84, 0.28, 1)) both;
  transform: translate(-50%, -50%) translate3d(var(--kx, 0vw), calc(var(--ky, 0px) - 2px * var(--cinematic-bass, 0)), -30px) rotateX(6deg) rotateY(var(--kyaw, 0deg)) rotateZ(var(--krot, 0deg)) scale(calc(1.05 + 0.03 * var(--cinematic-bass, 0)));
  text-shadow: 0 6px 26px rgba(0, 0, 0, 0.6), 0 0 calc(22px * var(--ide-glow-mult, 1) * (1 + var(--song-energy, 0) * 0.35)) var(--neon-glow, var(--cursor-glow)), 0 0 calc(44px * var(--ide-glow-mult, 1) * (1 + var(--song-energy, 0) * 0.35)) var(--neon-glow-alt, var(--tok-method));
}

#cider-ide-visualizer-root[data-lyric-contrast="crisp"] .cider-kinetic-word[data-depth="0"],
#cider-ide-visualizer-root[data-lyric-contrast="crisp"] .cider-kinetic-word[data-depth="1"] {
  text-shadow: 0 3px 10px rgba(0, 0, 0, 0.96), 0 0 18px rgba(0, 0, 0, 0.85);
}

#cider-ide-visualizer-root[data-lyric-contrast="high"] .cider-kinetic-word[data-depth="0"],
#cider-ide-visualizer-root[data-lyric-contrast="high"] .cider-kinetic-word[data-depth="1"] {
  -webkit-text-stroke: 0.6px rgba(0, 0, 0, 0.9);
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.98), 0 0 18px rgba(0, 0, 0, 0.92), 0 0 2px #000000;
}

#cider-ide-visualizer-root[data-lyric-contrast="pill"] .cider-kinetic-word[data-depth="0"] {
  background: rgba(6, 8, 16, 0.72);
  border-radius: 16px;
  padding: 8px 26px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65), inset 0 0 0 1px rgba(255, 255, 255, 0.12);
}

.cider-kinetic-word[data-depth="1"] {
  opacity: 0;
  z-index: 12;
  filter: blur(calc(3.4px * var(--ide-dof-mult, 1)));
  transform: translate(-50%, -50%) translate3d(calc(var(--kx, 0vw) * 2.15), calc(var(--ky, 0px) + 44vh), 330px) rotateX(-24deg) rotateY(calc(var(--kyaw, 0deg) * 1.45)) rotateZ(calc(var(--krot, 0deg) * 1.35)) scale(1.26);
  text-shadow: 0 14px 32px rgba(0, 0, 0, 0.45);
}

.cider-kinetic-word[data-depth="2"],
.cider-kinetic-word[data-depth="3"],
.cider-kinetic-word[data-depth="4"] {
  opacity: 0;
  z-index: 2;
  will-change: auto;
  pointer-events: none;
  filter: blur(calc(4.4px * var(--ide-dof-mult, 1)));
  transform: translate(-50%, -50%) translate3d(calc(var(--kx, 0vw) * 2.55), calc(var(--ky, 0px) + 56vh), 395px) rotateX(-28deg) rotateY(calc(var(--kyaw, 0deg) * 1.6)) rotateZ(calc(var(--krot, 0deg) * 1.5)) scale(1.34);
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) .cider-ide-plane {
  opacity: 0 !important;
  pointer-events: none !important;
  visibility: hidden !important;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-kinetic-stage {
  display: flex;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-cover-showcase {
  left: auto;
  right: 24px;
  top: auto;
  bottom: 24px;
  transform: none;
  flex-direction: row;
  align-items: center;
  text-align: left;
  width: 290px;
  max-height: 92px;
  padding: 10px 12px;
  gap: 12px;
  border-radius: 16px;
  background: rgba(10, 8, 22, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.58);
  animation: none;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-cover-showcase .cider-cover-art-frame {
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  border-radius: 12px;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-cover-showcase .cider-cover-art-overlay {
  font-size: 9px;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-cover-showcase .cider-cover-showcase-meta {
  padding: 0;
  min-width: 0;
  flex: 1;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-cover-showcase .cider-cover-showcase-title {
  font-size: 13px;
  -webkit-line-clamp: 1;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-cover-showcase .cider-cover-showcase-artist {
  font-size: 11px;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-cover-showcase .cider-cover-showcase-album,
#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) #cider-ide-cover-showcase .cider-cover-controls {
  display: none !important;
}

#cider-ide-visualizer-root.is-kinetic-mode:not(.is-compact) .cider-ide-stage {
  padding-left: 0 !important;
}
`;

// Shared pure algorithms for IDE Lyrics Studio, Cider IDE Lyrics, and Spicetify IDE Lyrics.
// Bundled into each target by its build.py script.

const IDE_KINETIC_CLAUSE_RE = /[,;:.!?…—–]["'”’\)\]]*$/;
const IDE_KINETIC_HARD_BREAK_RE = /[.!?…]["'”’\)\]]*$/;

function sharedClamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return { h: (h + 360) % 360, s, l };
}

function hslToRgb(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = sharedClamp(s, 0, 1);
  const lig = sharedClamp(l, 0, 1);
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (hue < 60)       { r1 = c; g1 = x; }
  else if (hue < 120) { r1 = x; g1 = c; }
  else if (hue < 180) { g1 = c; b1 = x; }
  else if (hue < 240) { g1 = x; b1 = c; }
  else if (hue < 300) { r1 = x; b1 = c; }
  else                { r1 = c; b1 = x; }
  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255)
  ];
}

function hslToHex(h, s, l) {
  const [r, g, b] = hslToRgb(h, s, l);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function hslToRgba(h, s, l, alpha) {
  const [r, g, b] = hslToRgb(h, s, l);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function computeComplementaryGlowPair(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return { primary: "#38e8ff", secondary: "#ff4fa8" };
  const n = parseInt(m[1], 16);
  const { h } = rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255);
  return {
    primary: hslToHex((h + 180) % 360, 0.96, 0.64),
    secondary: hslToHex((h + 214) % 360, 0.94, 0.56)
  };
}

function computeAdaptiveScrimCurve(avgL, enabled = true, highTailRange = 0.32) {
  const l = Number.isFinite(Number(avgL)) ? sharedClamp(Number(avgL), 0, 1) : 0.35;
  if (!enabled) return { center: 0.24, edge: 0.64, brightness: 0.85 };
  if (l <= 0.35) {
    return { center: 0.18, edge: 0.56, brightness: 0.95 };
  }
  if (l < 0.62) {
    const t = (l - 0.35) / 0.27;
    return {
      center: 0.18 + t * 0.14,
      edge: 0.56 + t * 0.12,
      brightness: 0.95 - t * 0.07
    };
  }
  const t = Math.min(1, (l - 0.62) / Math.max(0.1, highTailRange));
  return {
    center: 0.32 + t * 0.26,
    edge: 0.68 + t * 0.18,
    brightness: 0.88 - t * 0.10
  };
}

function chunkKineticWords(words, mode = "phrase", opts = {}) {
  if (!Array.isArray(words) || words.length === 0) return [];
  const idxField = opts.indexField || "idx";
  const startKey = opts.startKey || "startIdx";
  const endKey = opts.endKey || "endIdx";

  const makeChunk = (slice) => {
    const text = slice.map((item) => item.text).join(" ");
    return {
      [startKey]: slice[0][idxField],
      [endKey]: slice[slice.length - 1][idxField],
      charLen: text.length,
      text,
      words: slice
    };
  };

  if (opts.allowWordMode && mode === "word") {
    return words.map((w) => makeChunk([w]));
  }

  if (mode === "line") {
    const fullText = words.map((w) => w.text).join(" ");
    if (fullText.length > 44 && words.length >= 4) {
      const mid = Math.floor(words.length / 2);
      let splitAt = mid - 1;
      for (let j = Math.max(1, mid - 2); j <= Math.min(words.length - 2, mid + 1); j++) {
        if (IDE_KINETIC_CLAUSE_RE.test(words[j].text)) {
          splitAt = j;
          break;
        }
      }
      return [makeChunk(words.slice(0, splitAt + 1)), makeChunk(words.slice(splitAt + 1))];
    }
    return [makeChunk(words)];
  }

  const chunks = [];
  let curWords = [];
  let curLen = 0;
  const flush = () => {
    if (!curWords.length) return;
    chunks.push({
      [startKey]: curWords[0][idxField],
      [endKey]: curWords[curWords.length - 1][idxField],
      charLen: curLen,
      text: curWords.map((w) => w.text).join(" "),
      words: curWords
    });
    curWords = [];
    curLen = 0;
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = i + 1 < words.length ? words[i + 1] : null;
    curLen = curWords.length === 0 ? w.text.length : curLen + 1 + w.text.length;
    curWords.push(w);
    if (!next) {
      flush();
      continue;
    }
    const gap = next.start - w.end;
    const nextLen = curLen + 1 + next.text.length;
    if (
      IDE_KINETIC_CLAUSE_RE.test(w.text) ||
      gap >= 0.38 ||
      curWords.length >= 4 ||
      (nextLen > 22 && curWords.length >= 2) ||
      nextLen > 26
    ) {
      flush();
    }
  }

  if (chunks.length >= 2) {
    const last = chunks[chunks.length - 1];
    const prev = chunks[chunks.length - 2];
    if (last.words.length === 1 && prev.words.length <= 3) {
      const prevLast = prev.words[prev.words.length - 1];
      const mergedLen = prev.charLen + 1 + last.charLen;
      const hardStop = IDE_KINETIC_HARD_BREAK_RE.test(prevLast.text) || (last.words[0].start - prevLast.end) >= 0.55;
      if (!hardStop && mergedLen <= 24) {
        prev.words = prev.words.concat(last.words);
        prev[endKey] = last[endKey];
        prev.charLen = mergedLen;
        prev.text = prev.words.map((w) => w.text).join(" ");
        chunks.pop();
      }
    }
  }

  return chunks;
}

const PLUGIN_VERSION = "1.4.2";

const STORAGE_KEYS = {
  enabled: "cider_ide_lyrics_enabled",
  visualSettings: "cider_ide_lyrics_visual_settings",
  revealMode: "cider_ide_reveal_mode",
  keybinds: "cider_ide_lyrics_keybinds"
};

const RTL_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0590-\u05FF]/u;
const CJK_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;
const CJK_TOKEN_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]{1,3}|[^\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\s]+|\s+/gu;

const BLANK_PIXEL_URI = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const LOCK_ART_FALLBACK_URI = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23161224'/%3E%3Cpath d='M42 18v21.2a6 6 0 1 1-4-5.66V24.5l-12 3.2v15.5a6 6 0 1 1-4-5.66V22l20-4z' fill='%23ffffff' fill-opacity='0.78'/%3E%3C/svg%3E";

const SVG_ICONS = {
  prev: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>',
  next: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>',
  play: '<svg class="cider-icon-play" viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg class="cider-icon-pause" viewBox="0 0 24 24" width="34" height="34" fill="currentColor" style="display:none;"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18.6 6.62c-1.44 0-2.8.56-3.77 1.58L12 11.08 9.17 8.2c-.97-1.02-2.33-1.58-3.77-1.58-2.98 0-5.4 2.42-5.4 5.38 0 2.98 2.42 5.4 5.4 5.4 1.44 0 2.8-.56 3.77-1.58L12 12.92l2.83 2.88c.97 1.02 2.33 1.58 3.77 1.58 2.98 0 5.4-2.42 5.4-5.4 0-2.96-2.42-5.36-5.4-5.36zm0 8.78c-1.88 0-3.4-1.52-3.4-3.4s1.52-3.4 3.4-3.4 3.4 1.52 3.4 3.4-1.52 3.4-3.4 3.4zM5.4 15.4c-1.88 0-3.4-1.52-3.4-3.4s1.52-3.4 3.4-3.4 3.4 1.52 3.4 3.4-1.52 3.4-3.4 3.4z"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>',
  volume: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>',
  muted: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>',
  chevronUp: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="animation: ciderLockBounce 2s infinite ease-in-out;"><path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>'
};

const DEFAULT_PALETTE = {
  bgCore: "#06030a",
  keyword: "#ffb444",
  method: "#ff6bb5",
  property: "#8ef0b8",
  variable: "#fff8f2",
  arg: "#d8cfff",
  bracket: "#ffd166",
  operator: "#72e5ff",
  dot: "#72e5ff",
  cursorTop: "#ffbe44",
  cursorMid: "#ff6a00",
  cursorBot: "#ff3d00",
  cursorGlow: "#ff7700",
  waves: [
    "rgba(255, 136, 34, 0.25)",
    "rgba(180, 38, 145, 0.28)",
    "rgba(28, 175, 200, 0.22)",
    "rgba(110, 32, 140, 0.24)",
    "rgba(235, 65, 130, 0.26)"
  ]
};

const VALID_BACKDROP_MODES = ["ambient", "simple", "artwork", "custom", "vignette", "black", "green", "blue"];
const VALID_FRAME_RATIOS = ["off", "9:16", "16:9", "1:1"];
const VALID_STAGE_LAYOUTS = ["classic", "immersive", "kinetic"];
const VALID_NEON_BORDERS = ["off", "subtle", "vibrant"];
const VALID_NEON_BORDER_STYLES = ["steady", "breathe", "orbit", "dual-orbit", "pulse", "sweep", "corners", "prism"];
const VALID_NEON_COLOR_MODES = ["contrast", "theme"];
const VALID_WAVE_STYLES = ["waves", "bars", "halo"];
const VALID_LYRIC_CONTRASTS = ["standard", "crisp", "high", "pill"];
const VALID_FONT_FAMILIES = ["mono", "sans", "serif", "rounded"];
const VALID_SYNTAX_STYLES = ["mixed", "oop", "control", "pattern", "loops", "python", "javascript", "dict", "chain", "classic"];
const VALID_KINETIC_MODES = ["phrase", "line"];
const VALID_KINETIC_SPEEDS = ["chill", "normal", "snappy"];
const EDIT_FRAME_RATIO_MAP = { "9:16": 9 / 16, "16:9": 16 / 9, "1:1": 1.0 };

const CURATED_THEMES = {
  cyber: {
    bgCore: "#060919", keyword: "#00f0ff", method: "#ff0055", property: "#ff4488",
    variable: "#e0f7ff", arg: "#ffe600", bracket: "#7000ff", operator: "#00f0ff", dot: "#ffe600",
    cursorTop: "#00f0ff", cursorMid: "#ff0055", cursorBot: "#7000ff", cursorGlow: "#00f0ff",
    waves: ["rgba(0, 240, 255, 0.25)", "rgba(255, 0, 85, 0.24)", "rgba(255, 230, 0, 0.20)", "rgba(112, 0, 255, 0.22)", "rgba(0, 200, 255, 0.22)"]
  },
  matrix: {
    bgCore: "#041008", keyword: "#00ff66", method: "#22dd55", property: "#55ff88",
    variable: "#d4ffe2", arg: "#88ff99", bracket: "#00cc44", operator: "#22dd55", dot: "#88ff99",
    cursorTop: "#00ff66", cursorMid: "#22dd55", cursorBot: "#118833", cursorGlow: "#00ff66",
    waves: ["rgba(0, 255, 102, 0.25)", "rgba(34, 221, 85, 0.22)", "rgba(136, 255, 153, 0.18)", "rgba(0, 204, 68, 0.20)", "rgba(17, 136, 51, 0.22)"]
  },
  monokai: {
    bgCore: "#161714", keyword: "#f92672", method: "#a6e22e", property: "#fd971f",
    variable: "#f8f8f2", arg: "#e6db74", bracket: "#ae81ff", operator: "#66d9ef", dot: "#a6e22e",
    cursorTop: "#f92672", cursorMid: "#a6e22e", cursorBot: "#66d9ef", cursorGlow: "#f92672",
    waves: ["rgba(249, 38, 114, 0.25)", "rgba(166, 226, 46, 0.22)", "rgba(102, 217, 239, 0.20)", "rgba(230, 219, 116, 0.18)", "rgba(174, 129, 255, 0.20)"]
  },
  tokyoNight: {
    bgCore: "#1a1b26", keyword: "#bb9af7", method: "#7aa2f7", property: "#7dcfff",
    variable: "#c0caf5", arg: "#9ece6a", bracket: "#e0af68", operator: "#89ddff", dot: "#7dcfff",
    cursorTop: "#bb9af7", cursorMid: "#7aa2f7", cursorBot: "#7dcfff", cursorGlow: "#7aa2f7",
    waves: ["rgba(187, 154, 247, 0.26)", "rgba(122, 162, 247, 0.24)", "rgba(125, 207, 255, 0.20)", "rgba(158, 206, 106, 0.18)", "rgba(224, 175, 104, 0.18)"]
  },
  dracula: {
    bgCore: "#1e1f29", keyword: "#ff79c6", method: "#50fa7b", property: "#bd93f9",
    variable: "#f8f8f2", arg: "#f1fa8c", bracket: "#8be9fd", operator: "#ff79c6", dot: "#50fa7b",
    cursorTop: "#ff79c6", cursorMid: "#50fa7b", cursorBot: "#bd93f9", cursorGlow: "#ff79c6",
    waves: ["rgba(255, 121, 198, 0.25)", "rgba(189, 147, 249, 0.24)", "rgba(80, 250, 123, 0.20)", "rgba(139, 233, 253, 0.20)", "rgba(241, 250, 140, 0.18)"]
  },
  nord: {
    bgCore: "#1b202b", keyword: "#81a1c1", method: "#88c0d0", property: "#8fbcbb",
    variable: "#eceff4", arg: "#a3be8c", bracket: "#ebcb8b", operator: "#88c0d0", dot: "#81a1c1",
    cursorTop: "#88c0d0", cursorMid: "#81a1c1", cursorBot: "#a3be8c", cursorGlow: "#88c0d0",
    waves: ["rgba(136, 192, 208, 0.25)", "rgba(129, 161, 193, 0.24)", "rgba(163, 190, 140, 0.20)", "rgba(143, 188, 187, 0.20)", "rgba(235, 203, 139, 0.18)"]
  },
  catppuccin: {
    bgCore: "#181825", keyword: "#cba6f7", method: "#f5c2e7", property: "#89dceb",
    variable: "#cdd6f4", arg: "#a6e3a1", bracket: "#fab387", operator: "#89dceb", dot: "#cba6f7",
    cursorTop: "#cba6f7", cursorMid: "#f5c2e7", cursorBot: "#89dceb", cursorGlow: "#cba6f7",
    waves: ["rgba(203, 166, 247, 0.26)", "rgba(245, 194, 231, 0.22)", "rgba(137, 220, 235, 0.22)", "rgba(166, 227, 161, 0.18)", "rgba(250, 179, 135, 0.18)"]
  },
  synthwave: {
    bgCore: "#170718", keyword: "#ff2a85", method: "#ff9e2c", property: "#36f9f6",
    variable: "#fff5f9", arg: "#fede5d", bracket: "#b893ce", operator: "#ff2a85", dot: "#36f9f6",
    cursorTop: "#ff2a85", cursorMid: "#ff9e2c", cursorBot: "#72f1b8", cursorGlow: "#ff2a85",
    waves: ["rgba(255, 42, 133, 0.28)", "rgba(255, 158, 44, 0.24)", "rgba(114, 241, 184, 0.20)", "rgba(54, 249, 246, 0.20)", "rgba(254, 222, 93, 0.18)"]
  }
};

const THEME_LABELS = {
  song: "Song Art",
  cyber: "Cyber",
  matrix: "Matrix",
  monokai: "Monokai",
  tokyoNight: "Tokyo Night",
  dracula: "Dracula",
  nord: "Nord",
  catppuccin: "Catppuccin",
  synthwave: "Synthwave"
};

const VIBE_PRESETS = {
  "cyberpunk-neon": {
    label: "Cyberpunk Neon", meta: "Classic", swatch: "linear-gradient(135deg,#00f0ff,#ff0055)",
    stageLayout: "classic", neonBorder: "off", curatedTheme: "cyber",
    lyricRevealMode: "highlight", backdropMode: "ambient", waveStyle: "waves", rotX: 16, rotY: -14, cinematicFx: true
  },
  "minimal-studio": {
    label: "Minimal Studio", meta: "Flat", swatch: "linear-gradient(135deg,#a6e22e,#66d9ef)",
    stageLayout: "classic", neonBorder: "off", curatedTheme: "monokai",
    lyricRevealMode: "highlight", backdropMode: "simple", waveStyle: "waves", rotX: 0, rotY: 0, cinematicFx: false
  },
  "lofi-typewriter": {
    label: "Lo-Fi Typewriter", meta: "Typewriter", swatch: "linear-gradient(135deg,#ff9933,#ffd166)",
    stageLayout: "classic", neonBorder: "off", curatedTheme: "song",
    lyricRevealMode: "typewriter", backdropMode: "vignette", waveStyle: "waves", rotX: 8, rotY: -6, cinematicFx: true
  },
  "cinematic-clean": {
    label: "Cinematic Clean", meta: "Vignette", swatch: "linear-gradient(135deg,#ff4fa8,#72e5ff)",
    stageLayout: "classic", neonBorder: "off", curatedTheme: "song",
    lyricRevealMode: "highlight", backdropMode: "vignette", waveStyle: "waves", rotX: 14, rotY: -12, cinematicFx: true
  },
  "kinetic-neon": {
    label: "Kinetic Neon", meta: "Kinetic · Neon", swatch: "linear-gradient(135deg,#ff2a85,#36f9f6)",
    stageLayout: "kinetic", kineticMode: "phrase", kineticSpeed: "normal",
    neonBorder: "vibrant", neonBorderStyle: "orbit", neonColorMode: "contrast",
    curatedTheme: "synthwave", lyricRevealMode: "highlight", backdropMode: "artwork",
    waveStyle: "halo", rotX: 0, rotY: 0, cinematicFx: true,
    beatBounce: true, fontFamily: "sans", ideMode: false
  }
};

const ENUM_VALIDATORS = {
  backdropMode:    { values: VALID_BACKDROP_MODES,     fallback: "ambient" },
  frameRatio:      { values: VALID_FRAME_RATIOS,       fallback: "off" },
  stageLayout:     { values: VALID_STAGE_LAYOUTS,      fallback: "classic" },
  kineticSpeed:    { values: VALID_KINETIC_SPEEDS,     fallback: "normal" },
  neonBorder:      { values: VALID_NEON_BORDERS,       fallback: "off" },
  neonBorderStyle: { values: VALID_NEON_BORDER_STYLES, fallback: "breathe" },
  waveStyle:       { values: VALID_WAVE_STYLES,        fallback: "waves" },
  lyricContrast:   { values: VALID_LYRIC_CONTRASTS,    fallback: "standard" },
  fontFamily:      { values: VALID_FONT_FAMILIES,      fallback: "mono" },
  syntaxStyle:     { values: VALID_SYNTAX_STYLES,      fallback: "mixed" }
};

function normalizeEnum(key, val) {
  const spec = ENUM_VALIDATORS[key];
  return spec && spec.values.includes(val) ? val : spec?.fallback;
}

const normalizeStageLayout     = (v) => normalizeEnum("stageLayout", v);
const normalizeKineticMode     = (v) => (v === "line" ? "line" : "phrase");
const normalizeKineticSpeed    = (v) => normalizeEnum("kineticSpeed", v);
const normalizeNeonBorder      = (v) => normalizeEnum("neonBorder", v);
const normalizeNeonBorderStyle = (v) => normalizeEnum("neonBorderStyle", v);
const normalizeNeonColorMode   = (v) => (v === "theme" ? "theme" : "contrast");
const normalizeWaveStyle       = (v) => normalizeEnum("waveStyle", v);
const normalizeLyricContrast   = (v) => normalizeEnum("lyricContrast", v);
const normalizeFontFamily      = (v) => normalizeEnum("fontFamily", v);
const normalizeCuratedTheme    = (v) => (v === "song" || Boolean(CURATED_THEMES[v]) ? v : "song");
const normalizeBackdropMode    = (v) => normalizeEnum("backdropMode", v);
const normalizeFrameRatio      = (v) => normalizeEnum("frameRatio", v);
const normalizeRevealMode      = (v) => (v === "typewriter" ? "typewriter" : "highlight");
const isSolidBackdrop          = (m) => m === "black" || m === "green" || m === "blue";
const isChromaBackdrop         = (m) => m === "green" || m === "blue";

const DEFAULT_VISUAL_SETTINGS = {
  rotX: 14,
  rotY: -12,
  rotZ: -4,
  fontSize: 40,
  lineSpacing: 1.0,
  tokenPadding: 4,
  lineGutter: 4,
  waveAmplitude: 1.15,
  dofStrength: 0.55,
  glowIntensity: 1.0,
  dynamicWordZoom: true,
  wordZoomScale: 1.25,
  wordTracking: true,
  wordTrackingMode: "stable",
  beatBounce: true,
  bounceIntensity: 1.2,
  idleMode: "lock",
  idleTimeout: 60,
  textDirection: "auto",
  annotationMode: "both",
  showBackgroundVocals: true,
  adlibMode: "separate",
  activeLineOnly: false,
  lyricRevealMode: "highlight",
  syncOffsetMs: 0,
  cleanFeed: false,
  backdropMode: "ambient",
  customBgUrl: "",
  customBgType: "image",
  customBgOpacity: 0.6,
  customBgBlur: 0,
  artworkBgOpacity: 0.82,
  artworkBgBlur: 0,
  frameRatio: "off",
  showFrameGuide: true,
  cinematicFx: true,
  stageLayout: "classic",
  kineticMode: "phrase",
  kineticSpeed: "normal",
  neonBorder: "off",
  neonBorderStyle: "breathe",
  neonColorMode: "contrast",
  waveStyle: "waves",
  lyricContrast: "standard",
  ideMode: true,
  fontFamily: "mono",
  curatedTheme: "song",
  interludeThresholdSec: 3.5,
  showHudToasts: true,
  kenBurnsMotion: true,
  adaptiveScrim: true,
  energyEmphasis: true
};

const DEFAULT_TRUE_TOGGLE_KEYS = new Set([
  "wordTracking",
  "showBackgroundVocals",
  "showFrameGuide",
  "cinematicFx",
  "kenBurnsMotion",
  "adaptiveScrim",
  "energyEmphasis",
  "showHudToasts"
]);

const DEFAULT_KEYBINDS = {
  toggleVisualizer: { name: "Toggle Lyrics Visualizer", label: "Ctrl + Alt + L", key: "l", code: "KeyL", ctrl: true, alt: true, shift: false, meta: false },
  toggleFullscreen: { name: "Toggle Fullscreen Mode", label: "Ctrl + Shift + L", key: "l", code: "KeyL", ctrl: true, alt: false, shift: true, meta: false },
  screensaverLock:  { name: "Lock Screen / Screensaver", label: "Ctrl + Alt + S", key: "s", code: "KeyS", ctrl: true, alt: true, shift: false, meta: false },
  commandPalette:   { name: "Command Palette", label: "Ctrl + K", key: "k", code: "KeyK", ctrl: true, alt: false, shift: false, meta: false },
  toggleSettings:   { name: "Open / Close Settings", label: "S", key: "s", code: "KeyS", ctrl: false, alt: false, shift: false, meta: false },
  toggleCleanFeed:  { name: "Toggle Clean Feed (Edit Mode)", label: "E", key: "e", code: "KeyE", ctrl: false, alt: false, shift: false, meta: false },
  toggleImmersive:  { name: "Immersive Album Mode", label: "I", key: "i", code: "KeyI", ctrl: false, alt: false, shift: false, meta: false },
  toggleKinetic:    { name: "Kinetic 3D Stage", label: "G", key: "g", code: "KeyG", ctrl: false, alt: false, shift: false, meta: false },
  cycleStage:       { name: "Cycle Stage Layout", label: "Shift + G", key: "g", code: "KeyG", ctrl: false, alt: false, shift: true, meta: false },
  cycleVibe:        { name: "Cycle Vibe Preset", label: "V", key: "v", code: "KeyV", ctrl: false, alt: false, shift: false, meta: false },
  cycleTheme:       { name: "Cycle Theme", label: "T", key: "t", code: "KeyT", ctrl: false, alt: false, shift: false, meta: false },
  playPause:        { name: "Play / Pause", label: "Space", key: " ", code: "Space", ctrl: false, alt: false, shift: false, meta: false },
  nextTrack:        { name: "Next Track", label: "Shift + →", key: "arrowright", code: "ArrowRight", ctrl: false, alt: false, shift: true, meta: false },
  prevTrack:        { name: "Previous Track", label: "Shift + ←", key: "arrowleft", code: "ArrowLeft", ctrl: false, alt: false, shift: true, meta: false }
};

function isMacPlatform() {
  return typeof navigator !== "undefined" && (
    /Mac|iPod|iPhone|iPad/.test(navigator.platform) ||
    /Macintosh|Mac OS X/.test(navigator.userAgent)
  );
}

function resolveArtworkUrls(attrs, am, mk) {
  const raw =
    attrs?.artwork?.url ||
    am?.nowPlayingItem?.attributes?.artwork?.url ||
    mk?.nowPlayingItem?.artwork?.url ||
    am?.currentArtworkUrlHiRes ||
    am?.currentArtworkUrl ||
    "";
  if (raw) {
    return {
      thumb: raw.replace("{w}", "128").replace("{h}", "128").replace("{f}", "webp"),
      hiRes: raw.replace("{w}", "600").replace("{h}", "600").replace("{f}", "webp")
    };
  }
  const domImg = document.querySelector("img.artwork, .now-playing-artwork img, [class*='artwork'] img");
  if (domImg?.src) {
    return {
      thumb: domImg.src,
      hiRes: domImg.src.replace(/\/\d+x\d+/, "/600x600")
    };
  }
  return { thumb: "", hiRes: "" };
}

const storesMethods = {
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

const PALETTE_CACHE_MAX = 16;

const paletteMethods = {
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
    return computeComplementaryGlowPair(hex);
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
    const { center, edge, brightness } = computeAdaptiveScrimCurve(avgL, true, 0.38);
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

const lyricsMethods = {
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

const WAVE_WIDTHS = [1.3, 1.6, 1.2, 1.5, 1.3];

const stageMethods = {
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

    const chunks = chunkKineticWords(words, safeMode, {
      indexField: "wordIndex",
      startKey: "startIdx",
      endKey: "endIdx",
      allowWordMode: true
    });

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

const controlsMethods = {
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
  pluginKitVersion: "1.4.2",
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
