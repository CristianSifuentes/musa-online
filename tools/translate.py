#!/usr/bin/env python3
"""Keeps the Spanish texts in step with the source (English) ones.

  npm run extract-i18n && python3 tools/translate.py [new.json]

Rebuilds src/locale/messages.es-419.xlf from messages.xlf: keeps the translation of every text that didn't change, takes
the new ones from new.json ({"id": "texto"}, with <x id="…"/> where the source has it) and exits with 1 listing any missing.
"""
import json, pathlib, re, sys

LOCALE = pathlib.Path(__file__).resolve().parents[1] / "src/locale"
UNIT = re.compile(r'(<trans-unit id="([^"]+)"[^>]*>\s*<source>)([\s\S]*?)(</source>)(\s*<target[^>]*>([\s\S]*?)</target>)?')
bare = lambda text: re.sub(r"\s+", " ", re.sub(r' equiv-text="[^"]*"', "", text)).replace(" />", "/>").replace("&apos;", "'").replace("&quot;", '"').strip()
names = lambda text: sorted(set(re.findall(r'<x id="([^"]+)"', text)))

source = (LOCALE / "messages.xlf").read_text()
spanish = LOCALE / "messages.es-419.xlf"
old = {m[2]: (bare(m[3]), m[6]) for m in UNIT.finditer(spanish.read_text())} if spanish.exists() else {}
new = json.loads(pathlib.Path(sys.argv[1]).read_text()) if len(sys.argv) > 1 else {}
missing = []


def translate(m):
    known = old.get(m[2])
    target = new.get(m[2]) or (known[1] if known and known[1] and known[0] == bare(m[3]) else None)
    if target is None:
        missing.append(f"{m[2]}: {bare(m[3])}")
        return m[0]
    if names(target) != names(m[3]) and "plural," not in m[3]:
        sys.exit(f"{m[2]}: the translation needs {names(m[3])} and has {names(target)}")
    return f"{m[1]}{m[3]}{m[4]}\n        <target>{target}</target>"


text = UNIT.sub(translate, source).replace('source-language="en-US"', 'source-language="en-US" target-language="es-419"')
if missing:
    print("Without translation:", *missing, sep="\n  ")
    sys.exit(1)
spanish.write_text(text)
print(f"{len(UNIT.findall(text))} texts in Spanish")
