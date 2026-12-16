#!/usr/bin/env python3
"""Genera assets/vendor/bootstrap/bootstrap.custom.min.css a partir de bootstrap.min.css,
conservando solo las reglas cuyas clases se usan en las páginas o las agrega main.js.

Uso (desde la raíz del proyecto):  python3 tools/purge-bootstrap.py

Volver a ejecutarlo cada vez que se agreguen clases de Bootstrap al HTML.
Si una clase solo la agrega JavaScript, añadirla a JS_CLASSES.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets/vendor/bootstrap/bootstrap.min.css"
OUT = ROOT / "assets/vendor/bootstrap/bootstrap.custom.min.css"
PAGES = ["index.html"]

# Clases que agrega o quita main.js (no aparecen en el HTML)
JS_CLASSES = {"collapse", "collapsing", "show", "collapsed", "active", "is-scrolled",
              "menu-open", "js", "is-visible"}


def used_classes():
    used = set(JS_CLASSES)
    for page in PAGES:
        html = (ROOT / page).read_text(encoding="utf-8")
        for value in re.findall(r'class="([^"]*)"', html):
            used.update(value.split())
    return used


def split_top(text, sep):
    """Divide por `sep` solo fuera de paréntesis y corchetes."""
    parts, depth, cur = [], 0, ""
    for ch in text:
        if ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        if ch == sep and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += ch
    parts.append(cur)
    return parts


def selector_kept(selector, used):
    # Las clases dentro de :not(...) no son requisito para que el selector aplique
    core = re.sub(r":not\([^()]*(\([^()]*\)[^()]*)*\)", "", selector)
    classes = re.findall(r"\.(-?[_a-zA-Z][\w-]*)", core)
    return all(c in used for c in classes)


def parse_blocks(css):
    """Devuelve una lista de (prelude, body) del nivel superior."""
    blocks, i, n = [], 0, len(css)
    while i < n:
        start = css.find("{", i)
        if start == -1:
            break
        prelude = css[i:start].strip()
        depth, j = 1, start + 1
        while depth and j < n:
            if css[j] == "{":
                depth += 1
            elif css[j] == "}":
                depth -= 1
            j += 1
        blocks.append((prelude, css[start + 1:j - 1]))
        i = j
    return blocks


def purge(css, used):
    out = []
    for prelude, body in parse_blocks(css):
        if prelude.startswith("@keyframes") or prelude.startswith("@-webkit-keyframes"):
            continue  # se agregan al final solo si alguna regla conservada las usa
        if prelude.startswith("@media") or prelude.startswith("@supports") or prelude.startswith("@container"):
            inner = purge(body, used)
            if inner:
                out.append(f"{prelude}{{{inner}}}")
            continue
        if prelude.startswith("@"):
            out.append(f"{prelude}{{{body}}}")
            continue
        kept = [s for s in split_top(prelude, ",") if selector_kept(s.strip(), used)]
        if kept:
            out.append(f"{','.join(kept)}{{{body}}}")
    return "".join(out)


def main():
    css = SRC.read_text(encoding="utf-8")
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    used = used_classes()
    result = purge(css, used)
    for prelude, body in parse_blocks(css):
        if "keyframes" in prelude:
            name = prelude.split()[-1]
            if re.search(r"animation(-name)?:[^;}]*\b" + re.escape(name) + r"\b", result):
                result += f"{prelude}{{{body}}}"
    header = "/*! Bootstrap v5.3 (MIT) · recortado con tools/purge-bootstrap.py: solo las reglas que usa el sitio */\n"
    OUT.write_text(header + result, encoding="utf-8")
    print(f"{SRC.name}: {len(css):,} B  ->  {OUT.name}: {len(result):,} B")


if __name__ == "__main__":
    main()
