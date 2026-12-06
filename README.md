# Cider IDE Lyrics

[![Release](https://img.shields.io/github/v/release/Mehdito-2005/cider-ide-lyrics)](https://github.com/Mehdito-2005/cider-ide-lyrics/releases)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

3D IDE-style synchronized lyrics visualizer plugin for Cider on Windows, macOS, and Linux.

## What it does

- **Stage layouts**: Classic 3D code stage, Immersive Album view (`I`), and Kinetic 3D phrase stage (`G` / `Shift+G`) with phrase/line pacing and Chill/Normal/Snappy speeds.
- **Syntax & typography**: Toggle between IDE code syntax (10 styles) and clean minimal lyrics, Live Typewriter reveal, adlib comments, automatic RTL support, and 4 contrast levels.
- **Visuals**: Album-art palette extraction (with LRU cache) or 8 built-in themes, Waves/Spectrum/Halo canvas visualizers, animated screen edge glow (8 styles, Contrast or Theme color), custom image/video backdrops, Clean Feed (`E`), and 9:16 / 16:9 / 1:1 framing guides.
- **Controls**: Command Palette (`Ctrl+K`), searchable Settings panel (`S`), quick cyclers (`V` vibe preset, `T` theme, `Shift+G` layout), customizable keybinds, and JSON preset export/import.

> You can also install this plugin from the GUI setup wizard inside [IDE Lyrics Studio](https://github.com/Mehdito-2005/ide-lyrics-studio).

## Install

### Windows (PowerShell)
```powershell
irm https://raw.githubusercontent.com/Mehdito-2005/cider-ide-lyrics/main/install-remote.ps1 | iex
```

### macOS & Linux
```bash
curl -fsSL https://raw.githubusercontent.com/Mehdito-2005/cider-ide-lyrics/main/install-remote.sh | bash
```

Or download `sh.cider.ide-lyric-visualizer.zip` from [Releases](https://github.com/Mehdito-2005/cider-ide-lyrics/releases) and extract it into Cider's `plugins/` folder.

### From a local clone
- Windows: `powershell -ExecutionPolicy Bypass -File .\install-windows.ps1` (`-DryRun`, `-Verify`)
- macOS: `chmod +x ./install-mac.sh && ./install-mac.sh`
- Linux: `chmod +x ./install-linux.sh && ./install-linux.sh`

Restart Cider and open the Lyrics view.

## Shortcuts

All shortcuts can be changed in **Settings → Keyboard Shortcuts**:

| Key | Action |
| --- | --- |
| `Ctrl + K` | Command Palette |
| `S` | Settings panel |
| `G` / `Shift + G` | Toggle Kinetic 3D / Cycle Stage Layout |
| `I` | Toggle Immersive Album view |
| `V` / `T` | Cycle Vibe Preset / Cycle Theme |
| `E` | Clean Feed (hide UI chrome) |
| `F` | Toggle Fullscreen |
| `Space` / `K` | Play / Pause |
| `Left` / `Right` | Seek ±5s |
| `Up` / `Down` | Jump previous / next line |
| `[` / `]` / `\` | Nudge lyric sync (`-50ms` / `+50ms` / reset) |
| `Esc` | Close modal or exit fullscreen |

## Uninstall

- Windows: `powershell -ExecutionPolicy Bypass -File .\uninstall-windows.ps1`
- macOS: `./uninstall-mac.sh`
- Linux: `./uninstall-linux.sh`

## Development

Source modules live in `src/styles/` and `src/js/`. Build `styles.css`, `index.js`, and `plugin.js` with Python 3 (no Node required):

```bash
python scripts/build.py
python scripts/build.py --check
```

Run the verification suite on Windows:

```powershell
powershell -ExecutionPolicy Bypass -File .\run_test.ps1
```

## License

MIT — see [LICENSE](LICENSE).
