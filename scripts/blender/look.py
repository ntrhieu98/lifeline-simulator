"""Maps the saved appearance parameters to MakeHuman targets."""

BOTH = lambda name: [f"{name[0]}/{side}-{name[1]}" for side in "lr"]

# parameter: (targets for +100, targets for -100). Names match FaceParams and BodyParams.
SHAPES = {
    "faceWidth": (["head/head-scale-horiz-incr"], ["head/head-scale-horiz-decr"]),
    "faceLength": (["head/head-scale-vert-incr"], ["head/head-scale-vert-decr"]),
    "forehead": (["forehead/forehead-trans-forward"], ["forehead/forehead-trans-backward"]),
    "temples": (["forehead/forehead-temple-incr"], ["forehead/forehead-temple-decr"]),
    "cheekbones": (BOTH(("cheek", "cheek-bones-incr")), BOTH(("cheek", "cheek-bones-decr"))),
    "cheeks": (BOTH(("cheek", "cheek-volume-incr")), BOTH(("cheek", "cheek-volume-decr"))),
    "jawWidth": (["chin/chin-bones-incr"], ["chin/chin-bones-decr"]),
    "jawAngle": (["chin/chin-jaw-drop-decr"], ["chin/chin-jaw-drop-incr"]),
    "chinLength": (["chin/chin-height-incr"], ["chin/chin-height-decr"]),
    "chinWidth": (["chin/chin-width-incr"], ["chin/chin-width-decr"]),
    "chinForward": (["chin/chin-prominent-incr"], ["chin/chin-prominent-decr"]),
    "eyeSize": (BOTH(("eyes", "eye-scale-incr")), BOTH(("eyes", "eye-scale-decr"))),
    "eyeSpacing": (BOTH(("eyes", "eye-trans-out")), BOTH(("eyes", "eye-trans-in"))),
    "eyeHeight": (BOTH(("eyes", "eye-trans-up")), BOTH(("eyes", "eye-trans-down"))),
    "eyeSlant": (
        BOTH(("eyes", "eye-corner2-up")) + BOTH(("eyes", "eye-corner1-down")),
        BOTH(("eyes", "eye-corner2-down")) + BOTH(("eyes", "eye-corner1-up")),
    ),
    "eyelid": (BOTH(("eyes", "eye-eyefold-up")), BOTH(("eyes", "eye-eyefold-down"))),
    "eyeDepth": (
        BOTH(("eyes", "eye-push1-in")) + BOTH(("eyes", "eye-push2-in")),
        BOTH(("eyes", "eye-push1-out")) + BOTH(("eyes", "eye-push2-out")),
    ),
    "browHeight": (["eyebrows/eyebrows-trans-up"], ["eyebrows/eyebrows-trans-down"]),
    "browArch": (["eyebrows/eyebrows-angle-up"], ["eyebrows/eyebrows-angle-down"]),
    "noseBridge": (["nose/nose-greek-incr"], ["nose/nose-greek-decr"]),
    "noseWidth": (["nose/nose-scale-horiz-incr"], ["nose/nose-scale-horiz-decr"]),
    "noseTip": (["nose/nose-point-up"], ["nose/nose-point-down"]),
    "noseLength": (["nose/nose-scale-vert-incr"], ["nose/nose-scale-vert-decr"]),
    "nostrils": (["nose/nose-flaring-incr"], ["nose/nose-flaring-decr"]),
    "lipFullness": (
        ["mouth/mouth-upperlip-volume-incr", "mouth/mouth-lowerlip-volume-incr"],
        ["mouth/mouth-upperlip-volume-decr", "mouth/mouth-lowerlip-volume-decr"],
    ),
    "lipWidth": (["mouth/mouth-scale-horiz-incr"], ["mouth/mouth-scale-horiz-decr"]),
    "mouthHeight": (["mouth/mouth-trans-up"], ["mouth/mouth-trans-down"]),
    "mouthCorner": (["mouth/mouth-angles-up"], ["mouth/mouth-angles-down"]),
    "philtrum": (["mouth/mouth-philtrum-volume-incr"], ["mouth/mouth-philtrum-volume-decr"]),
    "ears": (BOTH(("ears", "ear-wing-incr")), BOTH(("ears", "ear-wing-decr"))),
    "neckLength": (["neck/neck-scale-vert-incr"], ["neck/neck-scale-vert-decr"]),
    "neckWidth": (["neck/neck-scale-horiz-incr"], ["neck/neck-scale-horiz-decr"]),
    "shoulders": (["torso/measure-shoulder-dist-incr"], ["torso/measure-shoulder-dist-decr"]),
    "chest": (["torso/measure-bust-circ-incr"], ["torso/measure-bust-circ-decr"]),
    "waist": (["torso/measure-waist-circ-incr"], ["torso/measure-waist-circ-decr"]),
    "hips": (["torso/measure-hips-circ-incr"], ["torso/measure-hips-circ-decr"]),
    "limbs": tuple(
        [
            f"{group}/{side}-{part}-scale-{axis}-{way}"
            for side in "lr"
            for group, part in (
                ("arms", "upperarm"),
                ("arms", "lowerarm"),
                ("legs", "upperleg"),
                ("legs", "lowerleg"),
            )
            for axis in ("horiz", "depth")
        ]
        for way in ("incr", "decr")
    ),
}
# Full-strength targets that would deform the head or drift from the skeleton.
SOFTEN = {"neckLength": 0.35, "chinLength": 0.5, "faceLength": 0.6, "noseTip": 0.4, "noseWidth": 0.65, "browArch": 0.6}
BODY = ["shoulders", "chest", "waist", "hips", "limbs", "neckLength", "neckWidth"]

# headSize and browSpacing have no single target and are computed in build_characters.py.
UNIT = "expression/units/asian/"
EXPRESSIONS = {
    "blink": {"eye-left-closure": 1, "eye-right-closure": 1},
    "mouthOpen": {"mouth-open": 0.55},
    "smile": {"mouth-corner-puller": 0.75, "eye-left-slit": 0.25, "eye-right-slit": 0.25, "mouth-part-later": 0.15},
    "sad": {"mouth-depression": 0.7, "eyebrows-left-inner-up": 0.9, "eyebrows-right-inner-up": 0.9},
    "angry": {"eyebrows-left-down": 0.9, "eyebrows-right-down": 0.9, "mouth-compression": 0.6, "nose-compression": 0.4},
}

BONES = {
    "pelvis": "Hips",
    "spine_01": "Spine",
    "spine_02": "Spine1",
    "spine_03": "Chest",
    "neck_01": "Neck",
    "head": "Head",
}
for _side in "lr":
    for _old, _new in {
        "clavicle": "Clavicle",
        "upperarm": "UpperArm",
        "lowerarm": "Forearm",
        "hand": "Hand",
        "thigh": "Thigh",
        "calf": "Shin",
        "foot": "Foot",
        "ball": "Toe",
    }.items():
        BONES[f"{_old}_{_side}"] = _new + _side.upper()
    for _finger in ("index", "middle", "ring", "pinky", "thumb"):
        for _n in (1, 2, 3):
            BONES[f"{_finger}_0{_n}_{_side}"] = f"{_finger.capitalize()}{_n}{_side.upper()}"

PEOPLE = {
    # macro shapes the proportions; the mesh is then scaled to the exact height.
    # tune sets the neutral face in the same units as the sliders (1 = 100).
    "an": dict(gender=0.0, age=0.5, muscle=0.45, weight=0.45, macro=0.62, height=1.65,
               skin="#e4a87b", hair="#402323", shirt="#b64c38", style="bun",
               top="cardigan", trousers="flared", cloth="#5b7896", boots=("#e6dccb", "#b9a88f"), padding=0.008, nape=0.026, support="L",
               tune={"lipFullness": -0.6, "eyeSize": 0.4, "noseWidth": -0.35, "jawWidth": -0.3, "chinWidth": -0.2}),
    "minh": dict(gender=1.0, age=0.5, muscle=0.58, weight=0.5, macro=0.6, height=1.75,
                 skin="#bc8059", hair="#211d26", shirt="#226c79", style="short",
                 top="jacket", trousers="pleated", cloth="#8c7250", boots=("#5a3d2b", "#2a1d16"), padding=0.014, nape=0.01, support="R",
                 tune={"lipFullness": -0.55, "eyeSize": 0.15, "noseWidth": -0.3}),
}
