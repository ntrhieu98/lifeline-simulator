"""Layered clothes for An and Minh, cut from the MakeHuman tights helper."""

import math

import bpy
import numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree

from look import BODY
from parts import Part, smooth, unit

SOLE = 0.016


def weave(name, height, strength):
    """Turn a tiling height field into a normal map."""
    size = len(height)
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength
    normal = unit(np.stack([-dx, -dy, np.ones_like(dx)], -1)) * 0.5 + 0.5
    image = bpy.data.images.new(name, size, size, alpha=False)
    image.colorspace_settings.name = "Non-Color"
    image.pixels.foreach_set(np.dstack([normal, np.ones((size, size))]).astype(np.float32).ravel())
    image.pack()
    return image


def knit():
    v, u = np.mgrid[0:256, 0:256] / 256
    across = (u * 8 % 1) * 2 - 1
    side = np.abs(across)
    # Each wale is a column of V-shaped stitches.
    stitch = 0.5 + 0.5 * np.cos(2 * math.pi * (v * 10 - side * 0.55))
    height = np.sqrt(1 - side**2 * 0.98) * (0.55 + 0.45 * stitch) * (1 - 0.4 * np.exp(-((across / 0.16) ** 2)))
    return weave("Knit", height, 3.2)


def twill():
    v, u = np.mgrid[0:256, 0:256] / 256
    line = 0.5 + 0.5 * np.sin(2 * math.pi * (u * 16 + v * 16))
    thread = 0.5 + 0.5 * np.sin(2 * math.pi * v * 32)
    return weave("Twill", line * 0.7 + line * thread * 0.3, 1.6)


class Outfit:
    """Clothing half of Builder: needs its mesh, joints, weights and body helpers."""

    def fore(self, part):
        left = part.co[:, 0] > 0
        return np.where(left, self.along(part, "ForearmL", "HandL"), self.along(part, "ForearmR", "HandR"))

    def spine(self, z):
        chain = [self.joint[b] for b in ("Hips", "Spine", "Spine1", "Chest", "Neck")]
        return np.interp(z, [p[2] for p in chain], [p[1] for p in chain])

    def front(self, co):
        return co[:, 1] < self.spine(co[:, 2])

    def top(self, hem, gap, slope, loose, sleeve, neck=0.0):
        """A garment for the upper body, hanging from the chest and the arms."""
        u = self.u
        part = self.group("helper-tights", BODY)
        part = part.clip(part.co[:, 2] - hem)
        arm = self.weight(part, "UpperArm", "Forearm", "Hand", "Index", "Middle", "Ring", "Pinky", "Thumb")
        # Hands hang near the hem line, so arms are cut by their own axis.
        part = part.clip(np.where((arm > 0.35) | (np.abs(part.co[:, 0]) > 0.24 * u), sleeve - self.fore(part), 1))
        part = part.clip(self.collar(part.co) - neck * u)
        part.co += part.normals() * gap * 0.8
        arm = self.weight(part, "UpperArm", "Forearm")

        def axis(z):
            return np.stack([np.zeros_like(z), self.spine(z), z], 1)

        torso = (arm < 0.3) & (part.co[:, 2] < self.joint["UpperArmL"][2] - 0.05 * u)
        self.drape(part, axis, torso, gap * 0.4, slope)
        for s in "LR":
            for bone, end in (("UpperArm", "Forearm"), ("Forearm", "Hand")):
                a, b = self.joint[bone + s], self.joint[end + s]
                t = np.clip(self.along(part, bone + s, end + s), 0, 1)
                away = part.co - (a + (b - a) * t[:, None])
                full = smooth(0, 0.5, t) if bone == "UpperArm" else 1 - 0.9 * smooth(0.45, 0.95, t)
                part.co += unit(away) * (self.weight(part, bone + s) * full * loose * u)[:, None]
        part.relax(4)
        self.clear_of_body(part, gap)
        elbow = np.exp(-((self.fore(part) / 0.3) ** 2)) * (arm > 0.5)
        # Gather the cloth a little at the bottom edge.
        low = (1 - smooth(hem, hem + 0.05 * u, part.co[:, 2])) * (arm < 0.3)
        part.co -= unit((part.co - axis(part.co[:, 2])) * [1, 1, 0]) * (low * gap * 0.35)[:, None]
        self.creases(part, 0.004 * u, np.maximum(0.7 * (arm < 0.3), 0.35 * arm + elbow))
        return part

    def patch(self, base, field, lift, shade=1.0):
        """A second layer over part of the cloth, with a visible edge."""
        part = base
        # One cut after another keeps strips that are narrower than the mesh.
        for cut in field if isinstance(field, list) else [field]:
            part = part.clip(cut(part) if callable(cut) else cut)
        out = part.normals()
        lift = lift(part) if callable(lift) else np.full(len(part.co), lift)
        part.co += out * lift[:, None]
        part.color *= shade
        part.hem(-out * (lift[:, None] + 0.001), 0.62)
        return part

    def neckband(self, start, width, lift, shade=1.0, keep=None):
        """A band around the neck. The tights helper is too low at the nape, the body is not."""
        body = self.group("body", BODY)
        # Around the skull the same distance would also match parts of the face.
        near = (np.abs(self.collar(body.co)) < 0.12 * self.u) & (self.weight(body, "Head") < 0.2)
        body = body.select(lambda f: all(near[i] for i in f))
        field = [lambda p: self.collar(p.co) - start, lambda p: start + width - self.collar(p.co)]
        return self.patch(body, field + ([keep] if keep else []), lift, shade)

    def button(self, base, tree, x, z, radius, shade):
        hit, normal, face, _ = tree.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))
        n = np.array(normal)
        side = unit(np.cross(n, [0, 0, 1]))
        up = np.cross(side, n)
        co = [np.array(hit) + n * 0.0042]
        for r, h in ((0.75, 0.0042), (1, 0.0)):
            for k in range(8):
                a = 2 * math.pi * k / 8
                co.append(np.array(hit) + n * h + (side * math.cos(a) + up * math.sin(a)) * radius * r)
        faces = [[0, 1 + k, 1 + (k + 1) % 8] for k in range(8)]
        faces += [[1 + k, 9 + k, 9 + (k + 1) % 8, 1 + (k + 1) % 8] for k in range(8)]
        weights = np.repeat(base.weights[base.faces[face]].mean(0)[None], len(co), 0)
        part = Part(co, faces, weights, None, np.full((len(co), 3), shade))
        if part.normals()[0] @ n < 0:
            part.faces = [f[::-1] for f in part.faces]
        return part.follow(base)

    def edges(self, part, depth=0.008):
        """Fold every open border inward so the cloth looks thick."""
        out = part.normals()
        part.hem(-out * depth * self.u, 0.55)
        return part

    def inner(self, waist):
        """The visible part of a tee worn under an open top and tucked into the trousers."""
        u = self.u
        part = self.top(waist - 0.024 * u, 0.0055 * u, 0.5, 0, 0.2)
        gap = self.collar(part.co)
        shown = np.where(self.front(part.co), 0.12 * u - np.abs(part.co[:, 0]), -1)
        part = part.clip(np.maximum(shown, 0.05 * u - gap))
        band = self.neckband(0, 0.017 * u, 0.0075 * u, 0.94)
        tuck = 1 - smooth(waist - 0.01 * u, waist + 0.03 * u, part.co[:, 2])
        part.co -= part.normals() * (tuck * 0.011 * u)[:, None]
        return part.join(band)

    def cardigan(self, trim):
        u = self.u
        hem, sleeve = self.joint["Spine"][2] + 0.012 * u, 0.97
        base = self.top(hem, 0.0105 * u, 0.3, 0.007, sleeve, 0.004)

        def opening(z):
            return np.interp(z, [hem, self.joint["Neck"][2] - 0.03 * u], [0.052 * u, 0.02 * u])

        gap = lambda p: np.where(self.front(p.co), np.abs(p.co[:, 0]) - opening(p.co[:, 2]), 1)
        base = base.clip(gap(base))
        arm = self.weight(base, "UpperArm", "Forearm", "Hand") > 0.5
        rib = np.max([
            np.where(arm, -1, hem + 0.045 * u - base.co[:, 2]),
            np.where(arm, (self.fore(base) - sleeve + 0.2) * 0.2 * u, -1),
            0.022 * u - gap(base),
        ], 0)
        ribs = self.patch(base, rib, 0.003 * u, 0.9).join(self.neckband(0.004 * u, 0.022 * u, 0.0145 * u, 0.9, gap))
        tree = base.bvh()
        for k in range(6):
            z = hem + (0.025 + 0.066 * k) * u
            button = self.button(base, tree, opening(z) + 0.011 * u, z, 0.0068 * u, 0.98)
            button.co += [0, -0.003 * u, 0]
            trim.append(button)
        return self.edges(base).join(ribs)

    def jacket(self, trim):
        u = self.u
        hem, sleeve = self.joint["ThighL"][2] + 0.014 * u, 0.98
        base = self.top(hem, 0.0145 * u, 0.1, 0.011, sleeve, 0.006)
        neck, close = self.joint["Neck"][2], self.joint["Chest"][2] - 0.02 * u

        def opening(z):
            return np.interp(z, [hem, close, neck - 0.04 * u], [0.06 * u, 0.034 * u, 0.05 * u])

        gap = lambda p: np.where(self.front(p.co), np.abs(p.co[:, 0]) - opening(p.co[:, 2]), 1)
        base = base.clip(gap(base))
        co = base.co
        x, z = np.abs(co[:, 0]), co[:, 2]
        front = self.front(co)
        arm = self.weight(base, "UpperArm", "Forearm", "Hand") > 0.5
        ring = self.collar(co)
        # A notch separates the collar from the lapel.
        lapel = np.interp(z, [close, neck - 0.07 * u, neck], [0, 0.062 * u, 0.05 * u]) - gap(base)
        lapel = np.where(front & (z > close), np.minimum(lapel, np.maximum(ring - 0.056 * u, 0.066 * u - x)), -1)
        stand = lambda p: u * (0.007 + 0.011 * np.exp(-((self.collar(p.co) / (0.022 * u)) ** 2)))
        rise = lambda p: 0.018 * u + stand(p)
        layers = [self.patch(base, lapel, stand, 1.12), self.neckband(0.004 * u, 0.041 * u, rise, 1.12, gap)]
        low, high = hem + 0.028 * u, hem + 0.142 * u
        wide = 0.056 * u - np.abs(x - 0.138 * u)
        pocket = np.where(front & ~arm, np.min([wide, z - low, high - z], 0), -1)
        flap = np.where(front & ~arm, np.min([wide + 0.003 * u, z - high + 0.038 * u, high + 0.006 * u - z], 0), -1)
        yoke = np.where(~front & ~arm, np.minimum(z - neck + 0.13 * u, 0.15 * u - x), -1)
        cuff = np.where(arm, (self.fore(base) - sleeve + 0.16) * 0.2 * u, -1)
        layers += [
            self.patch(base, pocket, 0.003 * u, 0.97),
            self.patch(base, flap, 0.0055 * u),
            self.patch(base, yoke, 0.0025 * u),
            self.patch(base, cuff, 0.003 * u),
        ]
        tree = base.bvh()
        for level in np.linspace(close - 0.02 * u, hem + 0.03 * u, 3):
            trim.append(self.button(base, tree, opening(level) + 0.018 * u, level, 0.0085 * u, 0.12))
        whole = self.edges(base)
        for layer in layers:
            whole = whole.join(layer)
        return whole

    def trousers(self):
        u = self.u
        flared = self.person["trousers"] == "flared"
        part = self.group("helper-tights", BODY)
        part = part.clip(self.weight(part, "Hips", "Spine", "Chest", "Neck", "Thigh", "Shin", "Foot", "Toe") - 0.5)
        waist = self.waist
        part = part.clip(waist - part.co[:, 2])
        ankle = SOLE + 0.105 * u
        part = part.clip(part.co[:, 2] - ankle)
        part.co += part.normals() * 0.005 * u
        shin = self.joint["ShinL"][2]
        crotch = self.joint["ThighL"][2] - 0.1 * u
        for s, sign in (("L", 1), ("R", -1)):
            chain = [self.joint[b + s] for b in ("Foot", "Shin", "Thigh")]
            heights = [p[2] for p in chain]

            def axis(z):
                return np.stack([np.interp(z, heights, [p[k] for p in chain]) for k in (0, 1)] + [z], 1)

            mine = (part.co[:, 0] * sign > 0) & (part.co[:, 2] < crotch)
            rel = part.co - axis(part.co[:, 2])
            inward = np.clip(-unit(rel * [1, 1, 0])[:, 0] * sign, 0, 1)
            slope = 0.16 + 0 * inward if flared else 0.012 + 0.06 * inward
            self.drape(part, axis, mine, 0.003 * u, slope)
            if flared:
                rel = unit((part.co - axis(part.co[:, 2])) * [1, 1, 0])
                open_ = smooth(shin + 0.02 * u, ankle, part.co[:, 2]) * 0.034 * u * (1 - 0.5 * inward)
                part.co[mine] += (rel * open_[:, None])[mine]
        part.relax(3)
        self.clear_of_body(part, 0.0065 * u)
        knee = np.exp(-(((part.co[:, 2] - shin) / (0.09 * u)) ** 2))
        stack = smooth(0.22 * u, 0.1 * u, part.co[:, 2])
        self.creases(part, 0.004 * u, 0.3 + 0.7 * np.maximum(knee, stack))
        # Two more rings carry the hem over the shoe without following the foot.
        low = lambda c: c[2] < ankle + 0.03 * u
        spread = 0.007 if flared else 0.001

        def down(c):
            foot = self.joint["FootL"] * np.where(c[:, :1] > 0, [1, 1, 1], [-1, 1, 1])
            return unit((c - foot) * [1, 1, 0]) * spread * u - [0, 0, 0.034 * u]

        for _ in range(2):
            part.hem(down, 1, low)
        for s, sign in (("L", 1), ("R", -1)):
            under = (part.co[:, 2] < ankle + 0.03 * u) & (part.co[:, 0] * sign > 0)
            part.weights[under] = self.only(("Shin" + s, 1))
        self.fade(part, shin)

        x, z = np.abs(part.co[:, 0]), part.co[:, 2]
        front = self.front(np.where(z[:, None] > crotch, part.co, part.co * [1, 1, 0] + [0, 0, crotch]))
        layers = [self.patch(part, z - waist + 0.036 * u, 0.003 * u, 0.94)]
        if flared:
            seat = self.joint["ThighL"][2]
            wide = 0.05 * u - np.abs(x - 0.078 * u)
            pocket = np.min([wide, z - seat + 0.075 * u + 0.25 * np.abs(x - 0.078 * u) * -1, seat + 0.035 * u - z], 0)
            layers.append(self.patch(part, np.where(front, -1, pocket), 0.0025 * u, 0.93))
            # Front pocket openings and the fly.
            half = 0.0024 * u
            above = lambda p: np.where(self.front(p.co), p.co[:, 2] - seat + 0.02 * u, -1)
            below = lambda p: waist - 0.034 * u - p.co[:, 2]
            bow = lambda p: np.hypot(np.abs(p.co[:, 0]) - 0.17 * u, p.co[:, 2] - waist + 0.02 * u) - 0.095 * u
            fly = lambda p: p.co[:, 0] - 0.022 * u
            for line in (bow, fly):
                strip = [above, below, lambda p, f=line: half + f(p), lambda p, f=line: half - f(p)]
                layers.append(self.patch(part, strip, 0.0016 * u, 0.72))
        else:
            # Pressed creases run down the front of each leg.
            def off(p):
                at = np.interp(p.co[:, 2], [0, shin, seat_z(self)], [self.joint[b][0] for b in ("FootL", "ShinL", "ThighL")])
                return np.abs(p.co[:, 0]) - at

            facing = lambda p: np.where(p.co[:, 1] < self.leg_axis(p.co[:, 2]), waist - 0.034 * u - p.co[:, 2], -1)
            strip = [facing, lambda p: 0.006 * u + off(p), lambda p: 0.006 * u - off(p)]
            layers.append(self.patch(part, strip, lambda p: 0.0035 * u * (1 - np.abs(off(p)) / (0.006 * u)) + 0.0006 * u, 1.08))
        part = self.edges(part, 0.006)
        for layer in layers:
            part = part.join(layer)
        return part

    def leg_axis(self, z):
        chain = [self.joint[b + "L"] for b in ("Foot", "Shin", "Thigh")]
        return np.interp(z, [p[2] for p in chain], [p[1] for p in chain])

    def fade(self, part, shin):
        """Worn denim is lighter on the thighs and knees."""
        if self.person["trousers"] != "flared":
            return
        x = np.abs(part.co[:, 0])
        front = smooth(0.0, -0.09 * self.u, part.co[:, 1])
        mid = np.exp(-(((x - 0.12 * self.u) / (0.05 * self.u)) ** 2))
        up = np.exp(-(((part.co[:, 2] - shin - 0.13 * self.u) / (0.2 * self.u)) ** 2))
        part.color *= (1 + 0.38 * front * mid * up)[:, None]

    def wrap(self, part, tile):
        """Cylindrical texture coordinates per face corner, seamless around the body."""
        tile *= self.u
        limbs = [("UpperArm", "Forearm", 0.055), ("Forearm", "Hand", 0.045), ("Thigh", "Shin", 0.085), ("Shin", "Foot", 0.075)]
        frames = [(np.array([0, self.spine(1.1 * self.u), 0.0]), np.array([0, 0, 1.0]), 0.15)]
        score = [np.full(len(part.co), 0.5)]
        for s in "LR":
            for bone, end, radius in limbs:
                a, b = self.joint[bone + s], self.joint[end + s]
                frames.append((a, unit(b - a), radius))
                mine = self.weight(part, bone + s, *(["Hand" + s] if bone == "Forearm" else ["Foot" + s] if bone == "Shin" else []))
                score.append(np.where(part.co[:, 2] < self.joint["ThighL"][2] - 0.1 * self.u, mine * 2, mine)
                             if bone in ("Thigh", "Shin") else mine)
        score = np.array(score)
        # Above the crotch trousers are one tube, so the torso frame wins there.
        torso = part.co[:, 2] >= self.joint["ThighL"][2] - 0.1 * self.u
        for i, name in enumerate(["torso"] + [b for _ in "LR" for b, _, _ in limbs]):
            if name in ("Thigh", "Shin"):
                score[i, torso] = 0
        out = []
        for face in part.faces:
            origin, d, radius = frames[int(score[:, face].sum(1).argmax())]
            first = unit(np.array([0, -1.0, 0]) - d * -d[1])
            second = np.cross(d, first)
            rel = part.co[face] - origin
            angle = np.arctan2(rel @ second, rel @ first)
            angle = angle[0] + (angle - angle[0] + math.pi) % (2 * math.pi) - math.pi
            turns = round(2 * math.pi * radius * self.u / tile)
            out.append(np.stack([angle / (2 * math.pi) * turns, rel @ d / tile], 1))
        return np.vstack(out)


def seat_z(builder):
    return builder.joint["ThighL"][2]
