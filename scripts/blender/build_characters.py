"""Builds An and Minh and exports them as GLB. See docs/design/blender-handoff.md."""

import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)

from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

import clips
from look import BODY, BONES, EXPRESSIONS, PEOPLE, SHAPES, SOFTEN, UNIT
from outfits import SOLE, Outfit, knit, twill
from parts import Part, emit, linear, material, read_target, ribbon, smooth, thin, unit


# Size in metres of one repeat of each fabric.
TILE = {"Knit": 0.06, "Twill": 0.045}


def target(name, count, scale):
    return read_target(os.path.join(LocationService.get_mpfb_data("targets"), name + ".target.gz"), count) * scale


def base_human(person):
    macro = TargetService.get_default_macro_info_dict()
    macro.update(
        gender=person["gender"],
        age=person["age"],
        muscle=person["muscle"],
        weight=person["weight"],
        height=person["macro"],
        race={"asian": 1.0, "african": 0.0, "caucasian": 0.0},
    )
    mesh = HumanService.create_human(macro_detail_dict=macro)
    TargetService.bake_targets(mesh)
    count = len(mesh.data.vertices)
    co = np.empty(count * 3)
    mesh.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    groups = {g.index: g.name for g in mesh.vertex_groups}
    member = {name: np.zeros(count, bool) for name in groups.values()}
    for v in mesh.data.vertices:
        for g in v.groups:
            member[groups[g.group]][v.index] = True
    floor = co[member["body"], 2].min()
    scale = person["height"] / (co[member["body"], 2].max() - floor)
    co = (co - [0, 0, floor]) * scale + [0, 0, SOLE]
    for name, amount in person["tune"].items():
        for item in SHAPES[name][amount < 0]:
            co += target(item, count, scale) * abs(amount)
    mesh.data.vertices.foreach_set("co", co.ravel())
    mesh.data.update()
    return mesh, co, member, scale


def rename_rig(mesh):
    rig = HumanService.add_builtin_rig(mesh, "game_engine")
    rig.name = "Rig"
    for bone in rig.data.bones:
        bone.name = BONES.get(bone.name, bone.name)
    return rig


def add_eye_bones(rig, eyes):
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for side, centre in eyes.items():
        bone = rig.data.edit_bones.new("Eye" + side)
        bone.head = centre
        bone.tail = Vector(centre) + Vector((0, -0.02, 0))
        bone.parent = rig.data.edit_bones["Head"]
    bpy.ops.object.mode_set(mode="OBJECT")


class Builder(Outfit):
    def __init__(self, name):
        self.name = name
        self.person = PEOPLE[name]
        self.mesh, self.co, self.member, self.scale = base_human(self.person)
        self.u = self.person["height"] / 1.65
        self.rig = rename_rig(self.mesh)
        self.eyes = {
            side: self.co[self.member[f"helper-{side.lower()}-eye"]].mean(0) for side in "LR"
        }
        add_eye_bones(self.rig, self.eyes)
        self.bones = [b.name for b in self.rig.data.bones]
        self.joint = {b.name: np.array(b.head_local) for b in self.rig.data.bones}
        self.tail = {b.name: np.array(b.tail_local) for b in self.rig.data.bones}
        print("JOINT", {n: np.round(self.joint[n], 3).tolist() for n in ("Neck", "Head", "ClavicleL", "Hips", "ThighL")})
        self.read_weights()
        self.read_keys()
        self.faces = [list(p.vertices) for p in self.mesh.data.polygons]
        self.full = Part(self.co, self.faces, self.weights, self.keys)
        hip = self.joint["ThighL"]
        body = self.co[self.member["body"]]
        near = body[(np.abs(body[:, 2] - self.joint["Hips"][2]) < 0.13 * self.u) & (np.abs(body[:, 0]) < 0.16 * self.u)]
        self.back = near[:, 1].max() - self.joint["Hips"][1] + self.person["padding"]
        # Height of the hip joints above a seat when the thighs are level.
        self.waist = self.joint["Spine"][2] + 0.075 * self.u
        self.seat = self.joint["Hips"][2] - hip[2] + 0.082 * self.u

    def read_weights(self):
        names = {g.index: g.name for g in self.mesh.vertex_groups}
        column = {b: i for i, b in enumerate(self.bones)}
        self.weights = np.zeros((len(self.co), len(self.bones)))
        for v in self.mesh.data.vertices:
            for g in v.groups:
                bone = BONES.get(names[g.group], names[g.group])
                if bone in column:
                    self.weights[v.index, column[bone]] = g.weight
        self.column = column

    def weight(self, part, *prefixes):
        ids = [i for b, i in self.column.items() if b.startswith(prefixes)]
        return part.weights[:, ids].sum(1) / np.maximum(part.weights.sum(1), 1e-9)

    def only(self, *mix):
        row = np.zeros(len(self.bones))
        for bone, value in mix:
            row[self.column[bone]] = value
        return row

    def read_keys(self):
        load = lambda name: target(name, len(self.co), self.scale)
        self.keys = {}
        for name, ways in SHAPES.items():
            for sign, targets in zip("+-", ways):
                self.keys[name + sign] = sum(load(t) for t in targets) * SOFTEN.get(name, 1)
        head = self.weights[:, self.column["Head"]][:, None]
        pivot = self.joint["Head"]
        for sign, amount in (("+", 0.1), ("-", -0.1)):
            self.keys["headSize" + sign] = (self.co - pivot) * amount * head
        for name, mix in EXPRESSIONS.items():
            self.keys[name] = sum(load(UNIT + t) * w for t, w in mix.items())

    def group(self, name, keys=None):
        inside = self.member[name]
        part = self.full.select(lambda f: all(inside[i] for i in f))
        if keys is not None:
            part.keys = {k: v for k, v in part.keys.items() if k.rstrip("+-") in keys}
        return part

    # Body ---------------------------------------------------------------

    def along(self, part, bone, end):
        a, b = self.joint[bone], self.joint[end]
        return (part.co - a) @ (b - a) / ((b - a) @ (b - a))

    def collar(self, co):
        """Distance outside a round neck opening that is lower at the front."""
        u = self.u
        low = self.joint["Neck"] + np.array([0, -0.022, 0.0]) * u
        high = self.joint["Head"] + np.array([0, 0.03, 0.05]) * u
        t = np.clip((co - low) @ (high - low) / ((high - low) @ (high - low)), 0, 1)
        gap = co - (low + (high - low) * t[:, None])
        # Without this the opening dips to a V between the shoulder muscles at the nape.
        nape = np.exp(-((co[:, 0] / (0.055 * u)) ** 2)) * smooth(0, 0.05 * u, co[:, 1] - low[1])
        return np.linalg.norm(gap * [0.92, 1, 1], axis=1) - 0.078 * u + self.person["nape"] * u * nape

    def skin(self):
        u = self.u
        part = self.group("body")
        arm = self.weight(part, "UpperArm", "Forearm", "Hand", "Index", "Middle", "Ring", "Pinky", "Thumb")
        side = np.where(part.co[:, 0] > 0, 1, 0)
        t = np.where(side, self.along(part, "ForearmL", "HandL"), self.along(part, "ForearmR", "HandR"))
        # Skin ends a little inside the cuffs.
        sleeve = np.where(arm > 0.5, t - 0.8, -1)
        head = self.weight(part, "Head")
        neck = np.maximum(0.028 * u - self.collar(part.co), head - 0.3)
        part = part.clip(np.maximum(sleeve, neck))
        self.paint_skin(part)
        hand = self.weight(part, "Hand", "Index", "Middle", "Ring", "Pinky", "Thumb") > 0.5
        # Hands hold a third of the triangles but are small on screen.
        part = thin(part, hand, 0.62)
        # Both hair styles hide the scalp.
        rel = unit(part.co - self.skull)
        rim = np.array([self.edge(math.atan2(d[0], -d[1])) for d in rel])
        covered = (self.weight(part, "Head") > 0.9) & (np.arcsin(rel[:, 2]) > rim + 0.22)
        # Coarse triangles would poke through the hair at the original radius.
        part.co[covered] -= rel[covered] * 0.009 * u
        return thin(part, covered, 0.3)

    def paint_skin(self, part):
        u = self.u
        lookup = {tuple(np.round(c, 6)): i for i, c in enumerate(self.co)}
        source = np.array([lookup.get(tuple(np.round(c, 6)), -1) for c in part.co])
        inside = lambda name: (source >= 0) & self.member[name][source]
        color = part.color

        def tint(amount, rgb):
            color[:] = color * (1 - amount[:, None]) + color * np.array(rgb) * amount[:, None]

        mouth = self.co[self.member["lips"]].mean(0)
        eye = self.eyes["L"]
        co = part.co.copy()
        co[:, 0] = np.abs(co[:, 0])
        near = lambda p, r: np.exp(-(((co - p) / (np.array(r) * u)) ** 2).sum(1))
        cheek = np.array([eye[0] * 1.35, mouth[1] + 0.02 * u, (eye[2] + mouth[2]) / 2 - 0.002 * u])
        tint(near(cheek, (0.024, 0.04, 0.02)) * 0.55, (1, 0.74, 0.7))
        nose = np.array([0, co[:, 1].min(), (eye[2] * 0.45 + mouth[2] * 0.55)])
        tint(near(nose, (0.012, 0.02, 0.012)) * 0.3, (1, 0.78, 0.74))
        tint(near(np.array([eye[0], eye[1] - 0.012 * u, eye[2]]), (0.022, 0.02, 0.012)) * 0.35, (0.82, 0.68, 0.66))
        tint(inside("ears") * 0.25, (1, 0.76, 0.72))
        full = 0.6 if self.person["gender"] < 0.5 else 0.35
        tint(inside("lips") * full, (0.82, 0.42, 0.42))
        tint(inside("fingernails") * 0.6, (1, 0.86, 0.84))
        under = smooth(0.0, 0.05 * u, (mouth[2] - 0.035 * u) - co[:, 2]) * (co[:, 2] > self.joint["Neck"][2] - 0.05 * u)
        tint(under * 0.35, (0.8, 0.68, 0.64))
        # Skin with more skin right in front of it is the inside of the mouth.
        tree = part.bvh()
        close = (np.abs(co[:, 2] - mouth[2]) < 0.02 * u) & (co[:, 0] < 0.03 * u) & (co[:, 1] > mouth[1] + 0.004 * u) & (co[:, 1] < mouth[1] + 0.06 * u)
        cavity = np.array([
            near and tree.ray_cast(Vector(c) + Vector((0, -0.001, 0)), Vector((0, -1, 0)), 0.08)[0] is not None
            for near, c in zip(close, part.co)
        ])
        tint(cavity * 1.0, (0.42, 0.16, 0.16))

    # Clothing -----------------------------------------------------------

    def drape(self, part, axis, mask, gap, slope):
        """Let cloth hang from the widest point above it instead of hugging the body."""
        rel = part.co - axis(part.co[:, 2])
        rel[:, 2] = 0
        radius = np.linalg.norm(rel, axis=1)
        angle = np.arctan2(rel[:, 0], -rel[:, 1])
        new = radius.copy()
        lean = np.broadcast_to(slope, radius.shape)
        for i in np.nonzero(mask)[0]:
            turn = np.abs((angle - angle[i] + math.pi) % (2 * math.pi) - math.pi)
            above = mask & (turn < 0.3) & (part.co[:, 2] >= part.co[i, 2])
            drop = part.co[above, 2] - part.co[i, 2]
            new[i] = max(radius[i], (radius[above] - lean[i] * drop).max())
        grow = (new - radius + gap) / np.maximum(radius, 1e-6)
        part.co[mask] += (rel * grow[:, None])[mask]

    def clear_of_body(self, part, gap):
        body = self.group("body", [])
        tree = body.bvh()
        normals = body.normals()
        for i, c in enumerate(part.co):
            hit, _, face, _ = tree.find_nearest(Vector(c))
            n = unit(normals[body.faces[face]].mean(0))
            depth = (c - np.array(hit)) @ n
            if depth < gap:
                part.co[i] += n * (gap - depth)

    def creases(self, part, size, where):
        z = part.co[:, 2] / self.u
        x = part.co[:, 0] / self.u
        y = part.co[:, 1] / self.u
        wave = np.sin(z * 47 + x * 21 + 2 * np.sin(y * 17)) * np.sin(x * 19 - z * 13 + 1.3)
        part.co += part.normals() * (wave * size * where)[:, None]
        part.color *= (1 + 0.07 * wave * where)[:, None]

    def shoes(self):
        """Lofted ankle boots fitted to the feet."""
        u = self.u
        upper, sole = (linear(c) for c in self.person["boots"])
        both = None
        body = self.group("body", [])
        for s, sign in (("L", 1), ("R", -1)):
            foot = body.co[self.weight(body, "Foot" + s, "Toe" + s) > 0.6]
            heel, toe = foot[:, 1].max() + 0.008 * u, foot[:, 1].min() - 0.012 * u
            length = heel - toe
            sections, around = 15, 14
            co, col = [], []
            for i in range(sections):
                t = i / (sections - 1)
                y = heel - length * t
                near = foot[np.abs(foot[:, 1] - np.clip(y, toe + 0.03 * u, heel - 0.02 * u)) < 0.018 * u]
                low = near[near[:, 2] < SOLE + 0.06 * u]
                mid = (low[:, 0].max() + low[:, 0].min()) / 2
                half = (low[:, 0].max() - low[:, 0].min()) / 2 + 0.006 * u
                cap = math.sqrt(max(0, 1 - max(0, (0.12 - t) / 0.12) ** 2)) * math.sqrt(
                    max(0, 1 - max(0, (t - 0.78) / 0.22) ** 3.2)
                )
                half *= max(cap, 0.3)
                tongue = np.interp(t, [0, 0.08, 0.3, 0.5, 0.72, 0.9, 1], [0.104, 0.112, 0.108, 0.078, 0.056, 0.046, 0.03])
                for k in range(around):
                    a = k / around * 2 * math.pi
                    cx, sz = math.cos(a), math.sin(a)
                    if sz < 0.12:
                        # The sole: straight sides and a flat base.
                        z = 0.0 if sz < -0.3 else SOLE * 1.35
                        x = math.copysign(abs(cx) ** 0.45, cx) * half * 1.05
                        shade = sole
                    else:
                        z = SOLE * 1.35 + (tongue * u - SOLE * 1.35) * sz**0.8
                        x = math.copysign(abs(cx) ** 0.8, cx) * half * (0.98 - 0.2 * sz)
                        shade = upper
                    co.append((mid + x, y, z))
                    col.append(shade)
            faces = []
            for i in range(sections - 1):
                for k in range(around):
                    a, b = i * around + k, i * around + (k + 1) % around
                    faces.append([a, b, b + around, a + around])
            faces.append(list(range(around))[::-1])
            faces.append([(sections - 1) * around + k for k in range(around)])
            co = np.array(co)
            ball = smooth(self.joint["Toe" + s][1] + 0.02 * u, self.joint["Toe" + s][1] - 0.02 * u, co[:, 1])
            weights = np.outer(1 - ball, self.only(("Foot" + s, 1))) + np.outer(ball, self.only(("Toe" + s, 1)))
            shoe = Part(co, faces, weights, None, col)
            if np.einsum("ij,ij->i", shoe.normals(), co - co.mean(0)).mean() < 0:
                shoe.faces = [f[::-1] for f in shoe.faces]
            both = shoe if both is None else both.join(shoe)
        return both

    # Face and hair ------------------------------------------------------

    def eyeballs(self):
        both = None
        for s, centre in self.eyes.items():
            source = self.group(f"helper-{s.lower()}-eye")
            radius = np.linalg.norm(source.co - centre, axis=1).max() * 0.985
            # Rings from the pupil outward: polar angle, colour.
            iris = (0.115, 0.05, 0.03)
            white = (0.86, 0.84, 0.82)
            rings = [(0, (0.006,) * 3), (0.17, (0.006,) * 3), (0.171, iris), (0.33, (0.2, 0.09, 0.045)),
                     (0.4, (0.05, 0.022, 0.016)), (0.46, (0.03, 0.015, 0.012)), (0.47, white), (0.9, white), (1.6, (0.6, 0.5, 0.48))]
            sides = 18
            co, col, faces = [], [], []
            for angle, shade in rings:
                for k in range(sides):
                    a = 2 * math.pi * k / sides
                    d = (math.sin(angle) * math.cos(a), -math.cos(angle), math.sin(angle) * math.sin(a))
                    co.append(centre + radius * np.array(d))
                    col.append(shade)
            for i in range(len(rings) - 1):
                for k in range(sides):
                    a, b = i * sides + k, i * sides + (k + 1) % sides
                    faces.append([a, b, b + sides, a + sides] if i else [a, b + sides, a + sides])
            # A catch light keeps the gaze alive under flat lighting.
            start = len(co)
            for k in range(6):
                a = 2 * math.pi * k / 6
                d = unit([0.16 + 0.07 * math.cos(a), -1, 0.17 + 0.07 * math.sin(a)])
                co.append(centre + (radius + 0.0003) * d)
                col.append((1, 1, 1))
            faces.append([start + k for k in range(6)])
            # The web draws only the outer side of each face.
            for face in faces:
                a, b, c = (co[i] for i in face[:3])
                if np.cross(b - a, c - a) @ (np.mean([co[i] for i in face], 0) - centre) < 0:
                    face.reverse()
            weights = np.repeat(self.only(("Eye" + s, 1))[None], len(co), 0)
            ball = Part(co, faces, weights, None, col).follow(source)
            for name in EXPRESSIONS:
                ball.keys[name] = np.zeros_like(ball.co)
            both = ball if both is None else both.join(ball)
        return both

    def lashes(self):
        rows = [self.group(f"helper-{side}-eyelashes-{n}") for side in "lr" for n in (1, 2)]
        middle = np.mean([row.co[:, 2].mean() for row in rows])
        left, right = [row for row in rows if row.co[:, 2].mean() > middle]
        part = left.join(right)
        part.weights[:] = self.only(("Head", 1))
        return part

    def teeth(self):
        part = self.group("helper-upper-teeth")
        part.weights[:] = self.only(("Head", 1))
        return part

    def brows(self, skin):
        u = self.u
        tree = skin.bvh()
        thick = 0.0036 if self.person["gender"] < 0.5 else 0.0052
        both = None
        for s, sign in (("L", 1), ("R", -1)):
            eye = self.eyes[s]
            co, col, faces = [], [], []
            moved = {"+": [], "-": []}
            steps = 11
            for i in range(steps):
                t = i / (steps - 1)
                x = sign * (abs(eye[0]) * 0.42 + 0.041 * u * t)
                rise = 0.0195 + 0.0052 * math.sin(min(t / 0.68, 1) * math.pi / 2) - 0.0075 * max(0, (t - 0.62) / 0.38) ** 1.4
                half = thick * (0.75 + 0.45 * math.sin(math.pi * min(1, t * 1.25 + 0.15))) * (1 - 0.8 * max(0, t - 0.55) / 0.45) * min(1, 0.45 + 4 * t)
                for v in (-1, 0, 1):
                    z = eye[2] + (rise + v * half) * u
                    lift = 0.0016 if v == 0 else 0.0004

                    def on_skin(x):
                        hit, normal, _, _ = tree.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))
                        return np.array(hit) + np.array(normal) * lift * u

                    co.append(on_skin(x))
                    for way, amount in (("+", 0.005), ("-", -0.005)):
                        moved[way].append(on_skin(x + sign * amount * u) - co[-1])
                    col.append((0.85,) * 3 if v == 0 else (1.15,) * 3)
            for i in range(steps - 1):
                for k in (0, 1):
                    a = i * 3 + k
                    quad = [a, a + 1, a + 4, a + 3]
                    faces.append(quad[::-1] if sign > 0 else quad)
            brow = Part(co, faces, np.repeat(self.only(("Head", 1))[None], len(co), 0), None, col)
            brow.follow(skin)
            for way, delta in moved.items():
                brow.keys["browSpacing" + way] = np.array(delta)
            both = brow if both is None else both.join(brow)
        return both

    def scalp_map(self):
        """Radius of the head and height of the hairline for a direction around the skull."""
        u = self.u
        scalp = self.co[self.member["scalp"]]
        self.skull = np.array([0, (scalp[:, 1].min() + scalp[:, 1].max()) / 2, self.eyes["L"][2] + 0.035 * u])
        body = self.group("body", [])
        on_head = self.weight(body, "Head") > 0.5
        tree = body.select(lambda f: all(on_head[i] for i in f)).bvh()
        rel = scalp - self.skull
        az = np.arctan2(rel[:, 0], -rel[:, 1])
        el = np.arctan2(rel[:, 2], np.hypot(rel[:, 0], rel[:, 1]))
        self.az_grid = np.linspace(-math.pi, math.pi, 73)
        line = []
        for a in self.az_grid:
            near = np.abs((az - a + math.pi) % (2 * math.pi) - math.pi) < 0.16
            line.append(el[near].min() if near.any() else 0.5)
        line = np.array(line)
        line = np.array([line[np.arange(i - 1, i + 2) % 72].mean() for i in range(73)])
        self.hairline = line

        def radius(a, e):
            d = self.direction(a, e)
            hit = tree.ray_cast(Vector(self.skull + d * 0.4), Vector(-d))[0]
            return np.linalg.norm(np.array(hit) - self.skull) if hit else 0.1 * u

        self.el_grid = np.linspace(-0.9, math.pi / 2, 40)
        table = np.array([[radius(a, e) for e in self.el_grid] for a in self.az_grid])
        print("HAIRLINE", np.round(line[::6], 2), "RADIUS", np.round(table[::12, ::8], 3).tolist())
        # Ears would push hair outward, so cap the sides with the radius just above them.
        for i, a in enumerate(self.az_grid):
            if 0.9 < abs(a) < 2.3:
                above = np.interp(0.45, self.el_grid, table[i])
                table[i] = np.minimum(table[i], above * 1.0)
        self.table = table

    def direction(self, a, e):
        return np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)])

    def edge(self, a):
        a = (a + math.pi) % (2 * math.pi) - math.pi
        return float(np.interp(a, self.az_grid, self.hairline))

    def on_head(self, d, lift):
        """Point `lift` metres above the scalp in direction d."""
        d = unit(d)
        a = math.atan2(d[0], -d[1])
        e = math.asin(np.clip(d[2], -1, 1))
        fa = (a + math.pi) / (2 * math.pi) * 72
        i = min(int(fa), 71)
        lo, hi = (np.interp(e, self.el_grid, self.table[j]) for j in (i, i + 1))
        return self.skull + d * (lo + (hi - lo) * (fa - i) + lift)

    def cap(self, thin, thick, shade):
        around, rings = 40, 9
        co, col, faces = [], [], []
        for r in range(rings):
            t = r / (rings - 1)
            for k in range(around):
                a = -math.pi + 2 * math.pi * k / around
                e = self.edge(a) + (math.pi / 2 - self.edge(a)) * t
                co.append(self.on_head(self.direction(a, e), (thin + (thick - thin) * smooth(0, 0.3, t)) * self.u))
                col.append([shade * (0.85 + 0.1 * math.sin(k * 2.4))] * 3)
        for r in range(rings - 1):
            for k in range(around):
                a, b = r * around + k, r * around + (k + 1) % around
                faces.append([a, b, b + around, a + around])
        return Part(co, faces, np.repeat(self.only(("Head", 1))[None], len(co), 0), None, col)

    def lock(self, start, end, lift, width, steps=6, shade=1.0, sway=0.0):
        """Hair lock across the skull between two directions."""
        start, end = unit(start), unit(end)
        side = unit(np.cross(start, end))
        pts, nrm = [], []
        for i in range(steps):
            t = i / (steps - 1)
            d = unit(start * (1 - t) + end * t + side * sway * math.sin(math.pi * t))
            pts.append(self.on_head(d, lift(t) * self.u))
            nrm.append(d)
        widths = [width * self.u * w for w in np.interp(np.linspace(0, 1, steps), [0, 0.35, 0.75, 1], [0.55, 1, 0.8, 0.08])]
        return ribbon(pts, np.array(nrm), widths, 0.3, shade, self.only(("Head", 1)))

    def short_hair(self):
        rng = np.random.default_rng(7)
        hair = self.cap(0.0015, 0.0135, 0.8)
        rows = [(0.25, 26, 0.5), (0.6, 26, 0.75), (0.95, 20, 0.95), (1.3, 12, 1.05)]
        for row, (el, count, fall) in enumerate(rows):
            for k in range(count):
                a = -math.pi + 2 * math.pi * (k + 0.5 * (row % 2)) / count + rng.uniform(-0.07, 0.07)
                low = self.edge(a)
                if el < low + 0.12:
                    continue
                front = math.exp(-((a / 0.95) ** 2))
                back = abs(a) > 2.2
                end = max(el - fall * rng.uniform(0.85, 1.15), low - 0.24 * front - (0.05 if back else 0.02))
                # The fringe sweeps towards the left temple.
                turn = 0.42 * front + rng.uniform(-0.09, 0.09)
                rise = 0.002 + 0.0035 * front
                tip = 0.0085 * (1 - 0.75 * front)
                lift = lambda t, r=rise, d=tip: 0.0105 + r * math.sin(math.pi * min(1, t + 0.1)) - d * t * t
                hair = hair.join(
                    self.lock(self.direction(a, el), self.direction(a + turn, end), lift,
                              rng.uniform(0.0105, 0.014), 6, rng.uniform(0.86, 1.15), rng.uniform(-0.1, 0.1))
                )
        return hair

    def bun_hair(self):
        u = self.u
        rng = np.random.default_rng(3)
        hair = self.cap(0.001, 0.007, 0.8)
        knot = self.direction(math.pi, 0.72)
        for row, offset in enumerate((0.0, 0.32)):
            count = 40 if row == 0 else 24
            for k in range(count):
                a = -math.pi + 2 * math.pi * (k + 0.5 * row) / count
                start = self.direction(a, self.edge(a) + offset - 0.03 * (row == 0))
                if start @ knot > 0.93:
                    continue
                lift = lambda t: 0.0012 + 0.0095 * math.sin(math.pi * min(1, t * 0.9)) ** 0.7
                sway = 0.1 * math.sin(a)
                hair = hair.join(self.lock(start, knot, lift, 0.0125, 7, rng.uniform(0.86, 1.14), sway))
        centre = self.on_head(knot, 0.02 * u)
        out = knot
        across = unit(np.cross(out, [1, 0, 0]))
        along = np.cross(out, across)
        size = 0.041 * u
        head = self.only(("Head", 1))
        # Coiled ribbons wrapped around the knot.
        for k in range(9):
            tilt = 0.35 + 1.15 * k / 8
            pts, nrm = [], []
            for i in range(11):
                b = 2 * math.pi * (i / 10 + k * 0.37)
                polar = tilt + 0.16 * math.sin(b + k)
                d = out * math.cos(polar) + (across * math.cos(b) + along * math.sin(b)) * math.sin(polar)
                pts.append(centre + d * size * np.array([1, 0.92, 1]))
                nrm.append(d)
            hair = hair.join(ribbon(pts, np.array(nrm), [0.0115 * u] * 11, 0.45, rng.uniform(0.86, 1.12), head))
        core = []
        for r in range(6):
            for k in range(10):
                p, b = 0.05 + (math.pi - 0.1) * r / 5, 2 * math.pi * k / 10
                core.append(centre + size * 0.95 * (out * math.cos(p) + (across * math.cos(b) + along * math.sin(b)) * math.sin(p)))
        faces = [[r * 10 + k, r * 10 + (k + 1) % 10, r * 10 + 10 + (k + 1) % 10, r * 10 + 10 + k] for r in range(5) for k in range(10)]
        ball = Part(core, faces, np.repeat(head[None], 60, 0), None, np.full((60, 3), 0.6))
        if np.einsum("ij,ij->i", ball.normals(), ball.co - centre).mean() < 0:
            ball.faces = [f[::-1] for f in ball.faces]
        hair = hair.join(ball)
        for sign in (1, -1):
            # Loose strands framing the face.
            for k, (a, drop, width) in enumerate(((0.72, 0.105, 0.0062), (0.95, 0.075, 0.005))):
                top = self.on_head(self.direction(sign * a, self.edge(sign * a) + 0.1), 0.007 * u)
                pts = [
                    top + np.array([sign * 0.012 * math.sin(t * 2.6), -0.004 * math.sin(3 * t), -drop * t]) * u
                    for t in np.linspace(0, 1, 7)
                ]
                nrm = np.repeat(unit([[sign * 0.8, -0.6, 0]]), 7, 0)
                widths = [width * u * w for w in (0.5, 0.9, 1, 1, 0.85, 0.5, 0.08)]
                hair = hair.join(ribbon(pts, nrm, widths, 0.4, 1.02, head))
        return hair

    # Assembly -----------------------------------------------------------

    def build(self):
        p = self.person
        whole = self.group("body")
        self.scalp_map()
        skin = self.skin()
        brows = self.brows(whole)
        hair = {"HairShort": self.short_hair().follow(whole), "HairBun": self.bun_hair().follow(whole)}
        for part in hair.values():
            for name in EXPRESSIONS:
                part.keys[name] = np.zeros_like(part.co)
        trim = []
        outer = getattr(self, p["top"])(trim)
        inner = self.inner(self.waist)
        for part in trim:
            inner = inner.join(part)
        cloth = dict(roughness=0.86, double=True)
        weaves = {"Knit": knit(), "Twill": twill()}
        top = "Knit" if p["top"] == "cardigan" else "Twill"
        paint = {
            "Skin": material("Skin", linear(p["skin"]), 0.56),
            "Hair": material("Hair", linear(p["hair"]), 0.5, True),
            "Shirt": material("Shirt", linear(p["shirt"]), bump=weaves[top], **cloth),
            "Trousers": material("Trousers", linear(p["cloth"]), bump=weaves["Twill"], **cloth),
            "Inner": material("Inner", linear("#efe6d4"), **cloth),
            "Shoes": material("Shoes", (1, 1, 1), 0.7),
            "Eyes": material("Eyes", (1, 1, 1), 0.22),
            "Lashes": material("Lashes", linear("#1d1412"), 0.8, True),
            "Teeth": material("Teeth", linear("#f4efe6"), 0.4),
        }
        parts = [
            ("Skin", skin, "Skin"),
            ("Brows", brows, "Hair"),
            ("HairShort", hair["HairShort"], "Hair"),
            ("HairBun", hair["HairBun"], "Hair"),
            ("Shirt", outer, "Shirt"),
            ("Inner", inner, "Inner"),
            ("Trousers", self.trousers(), "Trousers"),
            ("Shoes", self.shoes(), "Shoes"),
            ("Eyes", self.eyeballs(), "Eyes"),
            ("Lashes", self.lashes(), "Lashes"),
            ("Teeth", self.teeth(), "Teeth"),
        ]
        bpy.data.objects.remove(self.mesh)
        self.objects = {}
        for name, part, mat in parts:
            wrap = {"Shirt": TILE[top], "Trousers": TILE["Twill"]}.get(name)
            uv = self.wrap(part, wrap) if wrap else None
            self.objects[name] = emit(part, name, paint[mat], self.rig, self.bones, uv)
            print("PART", self.name, name, part.tris(), len(self.objects[name].data.shape_keys.key_blocks) - 1
                  if self.objects[name].data.shape_keys else 0)
        hidden = "HairShort" if p["style"] == "bun" else "HairBun"
        self.objects[hidden].hide_render = True
        self.objects[hidden].hide_set(True)


def export(builder):
    folder = os.path.join(ROOT, "src", "assets", "models")
    os.makedirs(folder, exist_ok=True)
    for obj in builder.objects.values():
        obj.hide_set(False)
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(folder, builder.name + ".glb"),
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_texcoords=True,
        export_vertex_color="ACTIVE",
        export_animation_mode="NLA_TRACKS",
        export_optimize_animation_size=True,
        export_morph_normal=False,
        export_morph_animation=False,
        export_try_sparse_sk=True,
        export_def_bones=False,
        export_rest_position_armature=True,
    )


def main():
    names = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else list(PEOPLE)
    for name in names or PEOPLE:
        bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=False)
        bpy.context.scene.render.fps = clips.FPS
        builder = Builder(name)
        builder.build()
        clips.bake(builder)
        out = os.path.join(ROOT, "art-source", name + ".blend")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=out, compress=True)
        export(builder)
        print("DONE", name)


main()
