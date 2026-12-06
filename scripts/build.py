#!/usr/bin/env python3
r"""Zero-dependency bundler for the Cider IDE Lyrics plugin.

Concatenates src/styles/*.css into styles.css, embeds the CSS into
`const INJECTED_CSS = \`...\`;`, and bundles src/js/*.js into index.js
and byte-identical plugin.js. Pass --check to verify artifacts are current.
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

CSS_MODULES = [
    "src/styles/base.css",
    "src/styles/stage.css",
    "src/styles/controls.css",
    "src/styles/modes.css",
]

JS_MODULES = [
    "shared/ide-core.js",
    "src/js/constants.js",
    "src/js/stores.js",
    "src/js/palette.js",
    "src/js/lyrics.js",
    "src/js/stage.js",
    "src/js/controls.js",
    "src/js/engine.js",
]

LOCAL_IMPORT_RE = re.compile(
    r'^\s*import\s+(?:[\s\S]*?\s+from\s+)?["\']\./[^"\']+["\'];?\s*$',
    re.MULTILINE,
)
GLOBAL_DIRECTIVE_RE = re.compile(r"^\s*/\*\s*global\s+INJECTED_CSS\s*\*/\s*\n?", re.MULTILINE)
TOP_LEVEL_EXPORT_RE = re.compile(
    r"^export\s+(?=(?:const|let|var|async\s+function|function|class)\b)",
    re.MULTILINE,
)


def read_text(rel_path: str) -> str:
    path = ROOT / rel_path
    if not path.is_file():
        raise FileNotFoundError(f"Missing source module: {path}")
    return path.read_text(encoding="utf-8").replace("\r\n", "\n").replace("\r", "\n")


def escape_template_literal(text: str) -> str:
    return text.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")


def build_css() -> str:
    chunks = [read_text(rel).strip() for rel in CSS_MODULES]
    return "\n\n".join(chunks) + "\n"


def transform_js_module(source: str, is_entry: bool) -> str:
    out = GLOBAL_DIRECTIVE_RE.sub("", source)
    out = LOCAL_IMPORT_RE.sub("", out)
    if not is_entry:
        out = TOP_LEVEL_EXPORT_RE.sub("", out)
    return out.strip()


def build_js(css_text: str) -> str:
    escaped_css = escape_template_literal(css_text)
    parts = [
        "// Built from src/ via scripts/build.py — edit files under src/ instead.",
        f"const INJECTED_CSS = `{escaped_css}`;",
    ]
    last_idx = len(JS_MODULES) - 1
    for idx, rel in enumerate(JS_MODULES):
        parts.append(transform_js_module(read_text(rel), is_entry=(idx == last_idx)))
    return "\n\n".join(parts) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Build or check Cider IDE Lyrics plugin bundles.")
    parser.add_argument("--check", action="store_true", help="Verify built files match src/ without writing.")
    args = parser.parse_args()

    css_out = build_css()
    js_out = build_js(css_out)

    targets = {
        ROOT / "styles.css": css_out.encode("utf-8"),
        ROOT / "index.js": js_out.encode("utf-8"),
        ROOT / "plugin.js": js_out.encode("utf-8"),
    }

    if args.check:
        stale = []
        for path, expected in targets.items():
            if not path.is_file():
                stale.append(f"{path.name} (missing)")
            elif path.read_bytes() != expected:
                stale.append(f"{path.name} (out of date)")
        if stale:
            print("Build check failed: " + ", ".join(stale), file=sys.stderr)
            print("Run `python scripts/build.py` to regenerate bundles.", file=sys.stderr)
            return 1
        print("Build check passed: styles.css, index.js, and plugin.js are up to date.")
        return 0

    for path, data in targets.items():
        path.write_bytes(data)
        line_count = data.count(b"\n")
        print(f"Built {path.name} ({line_count} lines, {len(data):,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
