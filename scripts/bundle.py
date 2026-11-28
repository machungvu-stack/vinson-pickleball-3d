#!/usr/bin/env python3
"""Bundles src/*.js + src/style.css into a single standalone index.html."""

from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
OUT = ROOT / "index.html"

MODULE_ORDER = [
    "config",
    "courts",
    "architecture",
    "environment",
    "livingWorld",
    "atmosphere",
    "vrTour",
    "ui",
    "main",
]

HTML_SHELL = """<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Vinson Sports Club — 3D Pickleball Diorama</title>
  <meta name="description" content="Mô hình 3D tương tác toàn bộ không gian Vinson Pickleball Club: 10 sân thi đấu (gồm 2 sân VIP), Café vòm cong, Office Restaurant và Clubhouse 2 tầng.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
    }
  }
  </script>
  <style>
{CSS_CONTENT}
  </style>
</head>
<body>
  <div id="canvas-container"></div>
  <div id="ui-root"></div>

  <script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Conditional Popover API polyfill (only loaded if native Popover is missing)
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}

const __mods = {};
{JS_CONTENT}
  </script>
</body>
</html>
"""


def transform_module(name: str, code: str) -> str:
    # Remove external three / OrbitControls imports (hoisted to top of module script)
    code = re.sub(
        r"^\s*import\s+\*\s+as\s+THREE\s+from\s+['\"]three['\"];?\s*$",
        "",
        code,
        flags=re.MULTILINE,
    )
    code = re.sub(
        r"^\s*import\s*\{[^}]*\}\s*from\s*['\"]three/addons/controls/OrbitControls\.js['\"];?\s*$",
        "",
        code,
        flags=re.MULTILINE,
    )

    # Rewrite relative imports: import { a, b as c } from './mod.js';
    def repl_named_import(m: re.Match) -> str:
        items = m.group(1).replace(" as ", ": ")
        mod = m.group(2)
        return f"const {{ {items} }} = __mods['{mod}'];"

    code = re.sub(
        r"^\s*import\s*\{([\s\S]*?)\}\s*from\s*['\"]\./(\w+)\.js['\"];?",
        repl_named_import,
        code,
        flags=re.MULTILINE,
    )

    def repl_star_import(m: re.Match) -> str:
        alias, mod = m.group(1), m.group(2)
        return f"const {alias} = __mods['{mod}'];"

    code = re.sub(
        r"^\s*import\s+\*\s+as\s+(\w+)\s+from\s+['\"]\./(\w+)\.js['\"];?",
        repl_star_import,
        code,
        flags=re.MULTILINE,
    )

    exports = []

    def repl_export_fn(m: re.Match) -> str:
        async_kw = m.group(1) or ""
        fn_name = m.group(2)
        exports.append(fn_name)
        return f"{async_kw}function {fn_name}"

    code = re.sub(
        r"^\s*export\s+(async\s+)?function\s+(\w+)",
        repl_export_fn,
        code,
        flags=re.MULTILINE,
    )

    def repl_export_var(m: re.Match) -> str:
        kw, var_name = m.group(1), m.group(2)
        exports.append(var_name)
        return f"{kw} {var_name}"

    code = re.sub(
        r"^\s*export\s+(const|let|var|class)\s+(\w+)",
        repl_export_var,
        code,
        flags=re.MULTILINE,
    )

    def repl_export_list(m: re.Match) -> str:
        items = [s.strip() for s in m.group(1).split(",") if s.strip()]
        for item in items:
            if " as " in item:
                orig, alias = [p.strip() for p in item.split(" as ", 1)]
                exports.append(f"{alias}: {orig}")
            else:
                exports.append(item)
        return ""

    code = re.sub(
        r"^\s*export\s*\{([^}]*)\};?",
        repl_export_list,
        code,
        flags=re.MULTILINE,
    )

    export_obj = ", ".join(dict.fromkeys(exports))
    return f"__mods['{name}'] = (() => {{\n{code}\nreturn {{ {export_obj} }};\n}})();\n"


def main() -> int:
    css_path = SRC / "style.css"
    if not css_path.exists():
        print(f"Missing {css_path}", file=sys.stderr)
        return 1

    css_content = css_path.read_text(encoding="utf-8")
    js_blocks = []
    for mod in MODULE_ORDER:
        p = SRC / f"{mod}.js"
        if not p.exists():
            print(f"Missing module {p}", file=sys.stderr)
            return 1
        js_blocks.append(f"// === {mod}.js ===\n" + transform_module(mod, p.read_text(encoding="utf-8")))

    bundled_js = "\n".join(js_blocks)

    # Syntax-check the bundled module JS using node --check
    with tempfile.NamedTemporaryFile("w", suffix=".mjs", delete=False, encoding="utf-8") as tmp:
        tmp.write("import * as THREE from 'three';\n")
        tmp.write("import { OrbitControls } from 'three/addons/controls/OrbitControls.js';\n")
        tmp.write("const __mods = {};\n")
        tmp.write(bundled_js)
        tmp_path = Path(tmp.name)

    try:
        res = subprocess.run(["node", "--check", str(tmp_path)], capture_output=True, text=True)
        if res.returncode != 0:
            print("Syntax check failed:", res.stderr, file=sys.stderr)
            return res.returncode
    finally:
        tmp_path.unlink(missing_ok=True)

    html = HTML_SHELL.replace("{CSS_CONTENT}", css_content).replace("{JS_CONTENT}", bundled_js)
    OUT.write_text(html, encoding="utf-8")
    print(f"Bundled {OUT} ({OUT.stat().st_size // 1024} KB) — node --check passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
