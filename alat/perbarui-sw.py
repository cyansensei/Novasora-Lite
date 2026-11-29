#!/usr/bin/env python3
"""Perbarui daftar FILES dan versi cache di sw.js.

Jalankan setiap kali selesai mengubah game:  python3 alat/perbarui-sw.py
"""
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SW = ROOT / "sw.js"

paths = [ROOT / "index.html", ROOT / "manifest.json"]
for folder in ("assets", "css", "js", "game"):
    paths += [p for p in (ROOT / folder).rglob("*") if p.is_file() and not p.name.startswith(".")]
paths = sorted(paths, key=lambda p: p.relative_to(ROOT).as_posix())

digest = hashlib.sha256()
for p in paths:
    digest.update(p.relative_to(ROOT).as_posix().encode())
    data = p.read_bytes()
    if p.suffix in (".html", ".json", ".css", ".js"):
        data = data.replace(b"\r\n", b"\n")  # hasil sama di Windows maupun Linux
    digest.update(data)

names = ["./", "./index.html"] + ["./" + p.relative_to(ROOT).as_posix() for p in paths if p.name != "index.html"]
files = "\n".join("  '%s'," % n for n in names)

text = SW.read_text(encoding="utf-8")
text, a = re.subn(r"var CACHE = '[^']*';", "var CACHE = 'novasora-%s';" % digest.hexdigest()[:10], text)
text, b = re.subn(r"var FILES = \[.*?\];", lambda _: "var FILES = [\n%s\n];" % files, text, flags=re.S)
if a != 1 or b != 1:
    raise SystemExit("Format sw.js tidak dikenali, tidak diubah.")
with open(SW, "w", encoding="utf-8", newline="\n") as f:
    f.write(text)
print("sw.js diperbarui: %d file" % len(names))
