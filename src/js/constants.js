export const PLUGIN_VERSION = "1.1.0";

export const STORAGE_KEYS = {
  enabled: "cider_ide_lyrics_enabled",
  visualSettings: "cider_ide_lyrics_visual_settings",
  revealMode: "cider_ide_reveal_mode",
  keybinds: "cider_ide_lyrics_keybinds"
};

export const RTL_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0590-\u05FF]/u;
export const CJK_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;
export const CJK_TOKEN_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]{1,3}|[^\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\s]+|\s+/gu;

export const BLANK_PIXEL_URI = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
export const LOCK_ART_FALLBACK_URI = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23161224'/%3E%3Cpath d='M42 18v21.2a6 6 0 1 1-4-5.66V24.5l-12 3.2v15.5a6 6 0 1 1-4-5.66V22l20-4z' fill='%23ffffff' fill-opacity='0.78'/%3E%3C/svg%3E";

export const SVG_ICONS = {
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

export const DEFAULT_PALETTE = {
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

export const VALID_BACKDROP_MODES = ["ambient", "simple", "artwork", "custom", "vignette", "black", "green", "blue"];
export const VALID_FRAME_RATIOS = ["off", "9:16", "16:9", "1:1"];
export const VALID_STAGE_LAYOUTS = ["classic", "immersive", "kinetic"];
export const VALID_NEON_BORDERS = ["off", "subtle", "vibrant"];
export const VALID_NEON_BORDER_STYLES = ["steady", "breathe", "orbit", "dual-orbit", "pulse", "sweep", "corners", "prism"];
export const VALID_NEON_COLOR_MODES = ["contrast", "theme"];
export const VALID_WAVE_STYLES = ["waves", "bars", "halo"];
export const VALID_LYRIC_CONTRASTS = ["standard", "crisp", "high", "pill"];
export const VALID_FONT_FAMILIES = ["mono", "sans", "serif", "rounded"];
export const VALID_SYNTAX_STYLES = ["mixed", "oop", "control", "pattern", "loops", "python", "javascript", "dict", "chain", "classic"];
export const VALID_KINETIC_MODES = ["phrase", "line"];
export const VALID_KINETIC_SPEEDS = ["chill", "normal", "snappy"];
export const EDIT_FRAME_RATIO_MAP = { "9:16": 9 / 16, "16:9": 16 / 9, "1:1": 1.0 };

export const CURATED_THEMES = {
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

export const THEME_LABELS = {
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

export const VIBE_PRESETS = {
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

export const ENUM_VALIDATORS = {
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

export function normalizeEnum(key, val) {
  const spec = ENUM_VALIDATORS[key];
  return spec && spec.values.includes(val) ? val : spec?.fallback;
}

export const normalizeStageLayout     = (v) => normalizeEnum("stageLayout", v);
export const normalizeKineticMode     = (v) => (v === "line" ? "line" : "phrase");
export const normalizeKineticSpeed    = (v) => normalizeEnum("kineticSpeed", v);
export const normalizeNeonBorder      = (v) => normalizeEnum("neonBorder", v);
export const normalizeNeonBorderStyle = (v) => normalizeEnum("neonBorderStyle", v);
export const normalizeNeonColorMode   = (v) => (v === "theme" ? "theme" : "contrast");
export const normalizeWaveStyle       = (v) => normalizeEnum("waveStyle", v);
export const normalizeLyricContrast   = (v) => normalizeEnum("lyricContrast", v);
export const normalizeFontFamily      = (v) => normalizeEnum("fontFamily", v);
export const normalizeCuratedTheme    = (v) => (v === "song" || Boolean(CURATED_THEMES[v]) ? v : "song");
export const normalizeBackdropMode    = (v) => normalizeEnum("backdropMode", v);
export const normalizeFrameRatio      = (v) => normalizeEnum("frameRatio", v);
export const normalizeRevealMode      = (v) => (v === "typewriter" ? "typewriter" : "highlight");
export const isSolidBackdrop          = (m) => m === "black" || m === "green" || m === "blue";
export const isChromaBackdrop         = (m) => m === "green" || m === "blue";

export const DEFAULT_VISUAL_SETTINGS = {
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

export const DEFAULT_TRUE_TOGGLE_KEYS = new Set([
  "wordTracking",
  "showBackgroundVocals",
  "showFrameGuide",
  "cinematicFx",
  "kenBurnsMotion",
  "adaptiveScrim",
  "energyEmphasis",
  "showHudToasts"
]);

export const DEFAULT_KEYBINDS = {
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

export function isMacPlatform() {
  return typeof navigator !== "undefined" && (
    /Mac|iPod|iPhone|iPad/.test(navigator.platform) ||
    /Macintosh|Mac OS X/.test(navigator.userAgent)
  );
}

export function rgbToHsl(r, g, b) {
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

export function hslToRgb(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const lig = Math.max(0, Math.min(1, l));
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

export function hslToHex(h, s, l) {
  const [r, g, b] = hslToRgb(h, s, l);
  const hex = (v) => v.toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

export function hslToRgba(h, s, l, alpha) {
  const [r, g, b] = hslToRgb(h, s, l);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function resolveArtworkUrls(attrs, am, mk) {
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
