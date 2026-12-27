"""Write the face boxes printed by faces.swift into FACE_BOX in src/art/avatarLib.ts."""

import re
import sys
from pathlib import Path

LIB = Path(__file__).resolve().parents[2] / "src/art/avatarLib.ts"
code = LIB.read_text(encoding="utf-8")
missing = []
for line in sys.stdin:
    name, _, box = line.strip().partition(" ")
    name = name.replace("-cut.png", "")
    key = re.search(rf'import (p\d+) from "@/assets/painted/{re.escape(name)}\.webp"', code)
    face = re.fullmatch(r"1 (\[[\d., -]+\])", box)
    if not key or not face:
        missing.append(line.strip())
        continue
    code, changed = re.subn(rf"\[{key[1]},\[[\d.,]+\]\]", f"[{key[1]},{face[1].replace(' ', '')}]", code)
    if changed != 1:
        missing.append(line.strip())
LIB.write_text(code, encoding="utf-8")
if missing:
    sys.exit("face box not set, check these pictures:\n" + "\n".join(missing))
