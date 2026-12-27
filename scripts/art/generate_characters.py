#!/usr/bin/env python3
"""Draw the game's own 2D characters on this computer.

People, outfits and the prompt are written for this project. The style is a
fashion lookbook with invented people: never prompt for, or upload, a real person.

  python3 scripts/art/generate_characters.py --dry-run --ids nu-ao-dai
  python3 scripts/art/generate_characters.py --ids nu-ao-dai
  python3 scripts/art/generate_characters.py

Needs `ollama pull x/flux2-klein`. Ollama 0.32.6 and later dropped image generation,
so serve 0.32.5 on its own port and pass it as --host.
Existing pictures are skipped, never overwritten. Next: cutout.swift, then to_webp.py.
"""

import argparse
import base64
import json
import sys
import urllib.error
import urllib.request
import zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "src/assets/generated"


SLIM_FIGURE = ("Tall slim fashion-model figure: small head, slender neck and arms, high waist, very long legs, "
               "over eight heads tall.")
FULL_FIGURE = "Tall figure with a small head and long legs, over seven and a half heads tall; keep the described build."


OLDER_FIGURE = ("Natural everyday figure of that age, about seven and a half heads tall, posture slightly relaxed, "
                "real fine wrinkles and age lines, dignified and warm.")
VERY_OLD_FIGURE = ("Clearly a very old person, not a fit sixty-year-old: deep wrinkles, sagging cheeks and eyelids, "
                   "thin neck, white eyebrows, thin arms, narrow slightly stooped shoulders, about seven heads tall. "
                   "Dignified and warm.")
# without features of their own, everybody from one region gets the same face
FACES = (
    "round face with full cheeks and a short soft nose",
    "long narrow face with a straight slim nose",
    "square face with a broad jaw and straight thick eyebrows",
    "heart-shaped face with high cheekbones and a small pointed chin",
    "oval face with large round eyes and a wide mouth",
    "broad face with a wide nose, full lips and gently hooded eyes",
    "angular face with deep-set eyes and a slightly curved nose",
    "soft oval face with small eyes and thin eyebrows",
    "diamond-shaped face with arched eyebrows and thin lips",
    "wide forehead, close-set eyes, dimples and a rounded chin",
    "long oval face with wide-set eyes and a soft straight nose",
)


def child_prompt_for(person: dict) -> str:
    """Children never get the fashion wording: an ordinary, fully dressed family picture."""
    age = person["age"]
    pose = ("Sitting upright on the floor, facing the camera, the whole baby in the picture." if age < 2 else
            "Standing upright, front view from the top of the head to the soles of the shoes, arms loose at the sides, "
            "both hands visible with five fingers each, nothing in the hands.")
    # without a stated stage the model draws everyone under 18 as a five-year-old
    who, stage = (("baby", "") if age < 2 else
                  ("small child", " Round face, about five heads tall.") if age < 6 else
                  ("primary-school child", " About six heads tall, slimmer face without toddler cheeks.") if age < 10 else
                  ("pre-teen", " Tall for a child, nearly seven heads tall, long limbs, longer slim face "
                   "without baby cheeks, about to start secondary school.") if age < 13 else
                  ("teenager", " Nearly adult height, about seven heads tall, longer face, "
                   "slim cheeks and a defined jaw, clearly a secondary-school student and not a small child."))
    # "cheerful" and "the child's chest height" pull a teenager's face back to about ten
    mood, camera = (("relaxed, with a slight closed-mouth smile", "chest height") if age > 12 else
                    ("friendly and cheerful", "the child's chest height"))
    return f"""Natural full-body family portrait photograph of one invented {who} for a gentle family life game. \
Soft diffused daylight, true-to-life colours, natural skin and hair, real fabric, no make-up. \
The proportions, height and face of a real {age}-year-old.{stage} Not a cartoon, not a doll, not a 3D render, not a fashion picture.

Exactly one {person["people"]} {"baby " if age < 2 else "teenage " if age > 12 else ""}{person["gender"]}, {age} year{"" if age == 1 else "s"} old, {mood}. {person["look"]}.
Fully dressed in ordinary, comfortable {"everyday" if age > 12 else "children's"} clothes: {person["outfit"]}.

{pose} A little empty space above and below. Camera at {camera}, no distortion. \
Plain seamless warm light grey studio backdrop. No text, logo, watermark or second person. Does not resemble any real {'person' if age > 12 else 'child'}."""


def prompt_for(person: dict) -> str:
    if person["age"] < 18:
        return child_prompt_for(person)
    very_old = person["age"] >= 75
    # retouched skin and a straight back make an eighty-year-old look sixty-five
    skin = "natural unretouched aged skin" if very_old else "clean lightly retouched skin"
    figure = (VERY_OLD_FIGURE if very_old else
              OLDER_FIGURE if person["age"] >= 55 else
              FULL_FIGURE if "full-figured" in person["look"] or "build" in person["look"] else SLIM_FIGURE)
    face = "" if person["age"] >= 55 else f" Distinctive face: {FACES[zlib.crc32(person['id'].encode()) % len(FACES)]}."
    if 35 <= person["age"] < 45:
        face += " A mature adult face in the late thirties with light lines around the eyes, not a twenty-year-old."
    elif 45 <= person["age"] < 55:
        face += " Early fifties: fine lines, smooth even-toned skin, still vigorous, not elderly."
        # fully grey hair makes a fifty-year-old look sixty
        if "greying" in person["look"].lower():
            face += " Mostly dark hair with grey at the temples."
    if person["age"] < 23:
        face += (f" Fresh, soft, youthful skin and cheeks of a first-year university student, clearly {person['age']} "
                 "and not a man or woman in their late twenties.")
        if person["gender"] == "man" and not any(w in person["look"] for w in ("beard", "stubble", "moustache")):
            face += " Completely smooth clean-shaven face without any beard shadow."
    return f"""Full-body studio lookbook picture of one original fictional character for a life simulation game. \
High-end fashion catalogue look: soft diffused daylight, gentle natural shadows, muted true-to-life colours, \
crisp fabric weave, seams and buttons, {skin}, delicate natural features, individual hair strands. \
{figure} Not a cartoon, not a 3D render, no plastic shine.

Exactly one adult {person.get("people", "Vietnamese")} {person["gender"]}, {person["age"]} years old{"" if "people" in person else ", natural soft brown-black hair with fine loose strands"}. {person["look"]}.{face}
Wearing {person["outfit"]}.

Front view from the top of the head to the soles of the shoes, {"slightly stooped" if very_old else "straight relaxed"} posture, {"kind eyes and a gentle warm smile" if person["age"] >= 55 else "calm soft expression"}, \
arms loose at the sides, both hands visible with five fingers each, a little empty space above and below. \
Camera far away at waist height, long lens, no distortion. Plain seamless warm light grey studio backdrop. \
Nothing in the hands. Plain unbranded clothes and shoes. No text, logo, badge, watermark or second person. Does not resemble any real or famous person."""


def generate(host: str, model: str, prompt: str, size: str) -> bytes:
    body = {"model": model, "prompt": prompt, "size": size, "response_format": "b64_json"}
    request = urllib.request.Request(
        f"{host}/v1/images/generations", json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=3600) as response:
        return base64.b64decode(json.load(response)["data"][0]["b64_json"])


def main() -> int:
    parser = argparse.ArgumentParser(description="Draw the game's own 2D characters.")
    parser.add_argument("--host", default="http://localhost:11435")
    parser.add_argument("--model", default="x/flux2-klein")
    parser.add_argument("--size", default="832x1248", help="640x960 takes about half the time")
    parser.add_argument("--people", type=Path, default=HERE / "people.json",
                        help="redraws.json redraws the old pictures, one entry per old file name")
    parser.add_argument("--out", type=Path, default=OUT)
    parser.add_argument("--ids", help="comma-separated ids; everyone when omitted")
    parser.add_argument("--dry-run", action="store_true", help="print the prompts only")
    args = parser.parse_args()

    people = json.loads(args.people.read_text(encoding="utf-8"))
    if args.ids:
        people = [person for person in people if person["id"] in args.ids.split(",")]
    if not people:
        parser.error("nobody has that id")
    for person in people:
        prompt = prompt_for(person)
        if args.dry_run:
            print(prompt, end="\n\n")
            continue
        target = args.out / f"{person['id']}-solo.png"
        if target.exists():
            print("skip", target.name)
            continue
        try:
            picture = generate(args.host, args.model, prompt, args.size)
        except urllib.error.HTTPError as error:
            print(f"{person['id']}: HTTP {error.code} {error.read().decode(errors='replace')[:500]}", file=sys.stderr)
            return 1
        args.out.mkdir(parents=True, exist_ok=True)
        target.write_bytes(picture)
        print("wrote", target.name, flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
