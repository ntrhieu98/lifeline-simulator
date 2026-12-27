"""Builds the 23 motion clips from pose functions. No motion capture is used."""

import math

import bpy
from mathutils import Matrix, Quaternion, Vector

FPS = 20
TAU = 2 * math.pi
FINGERS = ("Index", "Middle", "Ring", "Pinky")
WALK_SPEED = 1.45  # advance() in src/game/apartment/navigation.ts


def euler(x=0, y=0, z=0):
    """Degrees. X leans forward, Y rolls towards the character's right, Z turns to the left."""
    return Quaternion((0, 0, 1), math.radians(z)) @ Quaternion((0, 1, 0), math.radians(y)) @ Quaternion(
        (1, 0, 0), math.radians(x)
    )


def frame(direction, pole):
    d = direction.normalized()
    p = (pole - d * pole.dot(d)).normalized()
    return Matrix((d, p, d.cross(p))).transposed()


def swing(rest_dir, rest_pole, new_dir, new_pole):
    return (frame(new_dir, new_pole) @ frame(rest_dir, rest_pole).transposed()).to_quaternion()


def sin(t, cycles=1, shift=0):
    return math.sin(TAU * (t * cycles + shift))


def ease(a, b, t):
    t = min(1, max(0, (t - a) / (b - a)))
    return t * t * (3 - 2 * t)


class Arm:
    """Hand target as a share of arm length from the shoulder: outward, forward, up."""

    def __init__(self, out=0.2, forward=0.08, up=-0.95, pole=(0.25, -1, -0.1), curl=18, **extra):
        self.reach = (out, forward, up)
        self.pole = pole  # outward, forward, up: the side the elbow points to
        self.curl = curl
        self.at = extra.get("at")  # absolute target: outward, forward, up in metres
        self.fingers = extra.get("fingers")  # outward, forward, up
        self.palm = extra.get("palm")
        self.open = extra.get("open", ())  # fingers kept straight
        self.shrug = extra.get("shrug", 0)


class Leg:
    def __init__(self, out=0.1, forward=0.0, up=0.0, pitch=0, yaw=6, toe=0, pole=(0.12, 1, 0)):
        self.at, self.pitch, self.yaw, self.toe, self.pole = (out, forward, up), pitch, yaw, toe, pole


class Pose:
    def __init__(self):
        self.hips = (0, 0, 0)  # left, forward, up in metres from standing
        self.turn = {}
        self.arm = {"L": Arm(), "R": Arm()}
        self.leg = {"L": Leg(), "R": Leg()}


class Solver:
    def __init__(self, builder):
        self.rig = builder.rig
        self.u = builder.u
        self.support = builder.person["support"]
        self.rest = {b.name: b.matrix_local.to_quaternion() for b in self.rig.data.bones}
        self.head = {b.name: b.head_local.copy() for b in self.rig.data.bones}
        self.parent = {b.name: b.parent.name if b.parent else None for b in self.rig.data.bones}
        self.order = [b.name for b in self.rig.data.bones]
        self.order.sort(key=lambda n: self.depth(n))
        self.palm, self.across, self.close = {}, {}, {}
        for s, sign in (("L", 1), ("R", -1)):
            along = (self.head["Middle1" + s] - self.head["Hand" + s]).normalized()
            wide = (self.head["Index1" + s] - self.head["Pinky1" + s]).normalized()
            palm = along.cross(wide).normalized()
            if palm.dot(Vector((-sign, 0, -1))) < 0:
                palm.negate()
            self.close[s] = 1 if palm.cross(along).dot(wide) < 0 else -1
            self.palm[s], self.across[s] = palm, along.cross(palm).normalized()
            setattr(self, "along" + s, along)
        seat = builder.seat
        self.seat = seat - self.head["Hips"].z
        self.back = builder.back
        # Hip height that leaves the knees almost straight with the feet planted.
        leg = (self.head["ShinL"] - self.head["ThighL"]).length + (self.head["FootL"] - self.head["ShinL"]).length
        gap = self.head["FootL"] - self.head["ThighL"]
        gap.x = 0.1 * self.u - self.head["ThighL"].x
        self.stand = math.sqrt((leg * 0.998) ** 2 - gap.x**2 - gap.y**2) + gap.z

    def depth(self, name):
        n = 0
        while self.parent[name]:
            name, n = self.parent[name], n + 1
        return n

    def solve(self, pose):
        """Return armature-space rotations (relative to rest) and joint positions."""
        turn, at = {}, {}
        left, forward, up = pose.hips

        def place(name, value):
            parent = self.parent[name]
            turn[name] = value
            if parent is None:
                at[name] = self.head[name].copy()
            else:
                at[name] = at[parent] + turn[parent] @ (self.head[name] - self.head[parent])
            if name == "Hips":
                at[name] += Vector((left, -forward, up))

        for name in self.order:
            parent = self.parent[name]
            base = turn[parent] if parent else Quaternion()
            stem, side = name[:-1], name[-1]
            limb = side in "LR" and stem in ("UpperArm", "Forearm", "Hand", "Thigh", "Shin", "Foot", "Toe")
            if not limb:
                place(name, base @ euler(*pose.turn.get(name, (0, 0, 0))))
                if stem == "Clavicle":
                    sign = 1 if side == "L" else -1
                    turn[name] = turn[name] @ euler(0, -sign * pose.arm[side].shrug, 0)
                for finger in FINGERS:
                    if stem.startswith(finger):
                        self.curl(name, base, pose, turn)
                if stem.startswith("Thumb"):
                    amount = min(pose.arm[side].curl, 45) * (0.3 if stem.endswith("1") else 0.5)
                    turn[name] = base @ Quaternion(self.across[side], math.radians(amount)) @ self.gather(name, 24)
                continue
            place(name, base)
            if stem == "UpperArm":
                self.arm(side, pose.arm[side], turn, at)
            elif stem == "Thigh":
                self.leg(side, pose.leg[side], turn, at)
            turn[name] = self.limbs[name]
        return turn, at

    limbs = {}

    def curl(self, name, base, pose, turn):
        side = name[-1]
        arm = pose.arm[side]
        amount = 3 if name[:-2] in arm.open else arm.curl
        amount *= {"1": 0.8, "2": 1.1, "3": 0.8}[name[-2]]
        spread = 0 if arm.open else {"Index": 7, "Ring": -6, "Pinky": -13}.get(name[:-2], 0)
        turn[name] = base @ self.gather(name, spread) @ Quaternion(self.across[side], math.radians(amount))

    def gather(self, name, degrees):
        """Turn the first joint towards the middle finger."""
        side = name[-1]
        return Quaternion(self.palm[side], math.radians(degrees * self.close[side] * (name[-2] == "1")))

    def two_bone(self, names, start, target, pole, rest_pole, turn):
        upper, lower, end = names
        a = (self.head[lower] - self.head[upper]).length
        b = (self.head[end] - self.head[lower]).length
        line = target - start
        reach = min(line.length, (a + b) * 0.999)
        line.normalize()
        side = (pole - line * pole.dot(line)).normalized()
        along = (a * a - b * b + reach * reach) / (2 * reach)
        off = math.sqrt(max(0, a * a - along * along))
        elbow = start + line * along + side * off
        finish = start + line * reach
        for bone, child, new in ((upper, lower, elbow - start), (lower, end, finish - elbow)):
            self.limbs[bone] = swing(self.head[child] - self.head[bone], rest_pole, new, side)

    def arm(self, s, arm, turn, at):
        sign = 1 if s == "L" else -1
        chest = turn["Chest"]
        to = lambda v: Vector((sign * v[0], -v[1], v[2]))
        shoulder = at["UpperArm" + s]
        names = ("UpperArm" + s, "Forearm" + s, "Hand" + s)
        size = (self.head[names[1]] - self.head[names[0]]).length + (self.head[names[2]] - self.head[names[1]]).length
        if arm.at:
            target = to(arm.at)
            chest = Quaternion()
        else:
            target = shoulder + chest @ (to(arm.reach) * size)
        self.two_bone(names, shoulder, target, chest @ to(arm.pole), Vector((0, 1, 0)), turn)
        if arm.fingers:
            fingers = chest @ to(arm.fingers)
            palm = chest @ to(arm.palm or (-1, 0, 0))
            self.limbs[names[2]] = swing(getattr(self, "along" + s), self.palm[s], fingers, palm)
        else:
            # A relaxed hand follows the forearm with the palm turned to the body.
            self.limbs[names[2]] = self.limbs[names[1]]

    def leg(self, s, leg, turn, at):
        sign = 1 if s == "L" else -1
        names = ("Thigh" + s, "Shin" + s, "Foot" + s)
        rest = self.head["Foot" + s]
        foot = euler(leg.pitch, 0, sign * leg.yaw)
        target = Vector((sign * leg.at[0] * self.u, rest.y - leg.at[1], rest.z + leg.at[2]))
        self.two_bone(names, at[names[0]], target, Vector((sign * leg.pole[0], -leg.pole[1], leg.pole[2])),
                      Vector((0, -1, 0)), turn)
        self.limbs[names[2]] = foot
        self.limbs["Toe" + s] = foot @ euler(leg.toe)

    def key(self, frame_no, pose, last):
        turn, _ = self.solve(pose)
        for name in self.order:
            parent = self.parent[name]
            local = (turn[parent].inverted() if parent else Quaternion()) @ turn[name]
            q = self.rest[name].inverted() @ local @ self.rest[name]
            if name in last and last[name].dot(q) < 0:
                q.negate()
            last[name] = q
            bone = self.rig.pose.bones[name]
            bone.rotation_mode = "QUATERNION"
            bone.rotation_quaternion = q
            bone.keyframe_insert("rotation_quaternion", frame=frame_no)
        hips = self.rig.pose.bones["Hips"]
        x, y, z = pose.hips
        hips.location = self.rest["Hips"].inverted() @ Vector((x, -y, z))
        hips.keyframe_insert("location", frame=frame_no)


# Pose functions. t runs from 0 to 1 over the clip; every clip loops. ---------


def standing(s, t, breaths=1, sway=0.012):
    p = Pose()
    b = sin(t, breaths)
    p.hips = (sway * sin(t), 0, s.stand)
    p.turn = {
        "Hips": (0, 1.4 * sin(t) * (sway > 0), 0),
        "Spine": (1, -1.2 * sin(t) * (sway > 0), 0),
        "Spine1": (-1 - 0.6 * b, 0, 0),
        "Chest": (-1.2 * b, 0, 0),
        "Neck": (2, 0, 0),
        "Head": (-1 + 0.8 * b, 0, 1.5 * sin(t)),
    }
    for side, k in (("L", 1), ("R", -1)):
        p.arm[side] = Arm(0.19 + 0.006 * b, 0.08 + 0.012 * sin(t, 1, 0.1 * k), -0.93, shrug=0.6 * b)
    if sway:
        lean(s, p)
    return p


def lean(s, p):
    """Rest the weight on one leg: that hip rises and the shoulders tilt the other way."""
    side, free = (s.support, "R" if s.support == "L" else "L")
    k = 1 if side == "L" else -1
    x, y, z = p.hips
    p.hips = (x + 0.028 * k * s.u, y, z - 0.004)
    a, b, c = p.turn["Hips"]
    p.turn["Hips"] = (a, b + 3.2 * k, c - 4 * k)
    a, b, c = p.turn["Spine1"]
    p.turn["Spine1"] = (a, b - 5 * k, c + 3 * k)
    p.leg[side] = Leg(0.085, 0, yaw=7)
    p.leg[free] = Leg(0.125, 0.055, yaw=19, pole=(0.3, 1, 0))
    arm = p.arm[free]
    p.arm[free] = Arm(arm.reach[0] + 0.02, arm.reach[1] + 0.1, -0.88, curl=26, shrug=arm.shrug)


def a_pose(s, t):
    p = Pose()
    for side in "LR":
        p.arm[side] = Arm(0.68, 0.02, -0.72, curl=6)
    return p


def idle(s, t):
    return standing(s, t)


def look_around(s, t):
    p = standing(s, t, 2)
    look = 48 * (ease(0.08, 0.22, t) - ease(0.36, 0.5, t)) - 48 * (ease(0.54, 0.66, t) - ease(0.84, 0.97, t))
    p.turn["Chest"] = (0, 0, look * 0.16)
    p.turn["Neck"] = (2, 0, look * 0.34)
    p.turn["Head"] = (-2 + 3 * sin(t, 2), 0, look * 0.5)
    for side in "LR":
        p.turn["Eye" + side] = (0, 0, look * 0.14)
    return p


def stride(s, phase, period):
    """Foot path in place: the ground slides back at WALK_SPEED during stance."""
    stance = 0.61
    travel = WALK_SPEED * period * stance
    ankle = s.head["FootL"]
    ball = s.head["ToeL"]
    heel_len, heel_up = 0.055 * s.u, ankle.z
    ball_len, ball_up = abs(ball.y - ankle.y), ankle.z - 0.012

    def grounded(q):
        base = travel * (0.5 - q) + 0.02
        if q < 0.16:
            a = math.radians(-20 * (1 - ease(0, 0.16, q)))
            # Roll over the heel.
            f = -heel_len + math.cos(a) * heel_len + math.sin(a) * heel_up
            z = math.cos(a) * heel_up - heel_up - math.sin(a) * heel_len
            return base + f, z, math.degrees(a), 0
        lift = 38 * ease(0.52, 1.0, q)
        a = math.radians(lift)
        f = ball_len - math.cos(a) * ball_len + math.sin(a) * ball_up
        z = math.cos(a) * ball_up - ball_up + math.sin(a) * ball_len
        return base + f, max(z, 0), lift, -lift * 0.85

    if phase < stance:
        return grounded(phase / stance)
    q = (phase - stance) / (1 - stance)
    f0, z0, a0, toe0 = grounded(1)
    f1, z1, a1, _ = grounded(0)
    v = -WALK_SPEED * period * (1 - stance)
    h = (2 * q**3 - 3 * q**2 + 1, q**3 - 2 * q**2 + q, -2 * q**3 + 3 * q**2, q**3 - q**2)
    f = h[0] * f0 + h[1] * v + h[2] * f1 + h[3] * v
    k = ease(0, 1, q)
    return f, z0 * (1 - k) + z1 * k + 0.035 * math.sin(math.pi * q), a0 + (a1 - a0) * k, toe0 * (1 - ease(0, 0.4, q))


def walk(s, t):
    p = Pose()
    c = math.cos(TAU * t)
    p.hips = (0.018 * sin(t, 1, 0.04), 0, s.stand - 0.028 - 0.016 * math.cos(2 * TAU * (t - 0.04)))
    p.turn = {
        "Hips": (3, 3 * sin(t), -6 * c),
        "Spine": (1.5, -2.5 * sin(t), 5 * c),
        "Chest": (0, 0, 8 * c),
        "Neck": (-1, 0, -4 * c),
        "Head": (-2 + 1 * math.cos(2 * TAU * t), 0, -3 * c),
    }
    for side, k, shift in (("L", 1, 0), ("R", -1, 0.5)):
        f, z, pitch, toe = stride(s, (t + shift) % 1, walk.seconds)
        p.leg[side] = Leg(0.062, f, z, pitch, 5, toe)
        g = -k * c
        p.arm[side] = Arm(0.2, 0.1 + 0.42 * g, -0.9 + 0.1 * max(0, g), curl=26)
    return p


def talk(s, t):
    p = standing(s, t, 2)
    p.turn["Head"] = (2 * sin(t, 3), 3 * sin(t, 2), 6 * sin(t))
    p.turn["Chest"] = (0, 0, 3 * sin(t))
    a, b = 0.5 + 0.5 * sin(t, 2), 0.5 + 0.5 * sin(t, 3, 0.3)
    p.arm["R"] = Arm(0.2 + 0.16 * a, 0.52 + 0.05 * b, -0.3 + 0.14 * b, (0.5, -0.6, -1), 22,
                     fingers=(0.1 + 0.4 * a, 1, 0.45), palm=(-0.7, -0.1, 0.8))
    p.arm["L"] = Arm(0.16 + 0.14 * b, 0.5, -0.4 + 0.12 * a, (0.5, -0.6, -1), 26,
                     fingers=(0.1 + 0.3 * b, 1, 0.3), palm=(-0.8, -0.1, 0.7))
    return p


def clasp(p, up=-0.62, forward=0.42):
    p.arm["L"] = Arm(-0.24, forward, up, (0.8, -0.7, -0.3), 34, fingers=(-1, 0.25, -0.35), palm=(0, -1, 0))
    p.arm["R"] = Arm(-0.24, forward + 0.07, up - 0.01, (0.8, -0.7, -0.3), 34, fingers=(-1, 0.2, -0.35), palm=(0, -1, 0))


def listen(s, t):
    p = standing(s, t)
    nod = max(0, sin(t, 3)) * (t < 0.67)
    p.turn["Spine"] = (4, 0, 0)
    p.turn["Head"] = (3 + 9 * nod, 7, 0)
    clasp(p)
    return p


def wave(s, t):
    p = standing(s, t)
    k = sin(t, 4)
    p.turn["Spine"] = (0, 3, 0)
    p.turn["Head"] = (-2, -5, 0)
    p.arm["L"] = Arm(0.5 + 0.1 * k, 0.22, 0.42, (0.9, -0.2, -1), 5, fingers=(0.42 * k + 0.1, 0.05, 1), palm=(0, 1, 0), shrug=5)
    return p


def workout(s, t):
    p = standing(s, t, 1, 0)
    d = 0.5 - 0.5 * math.cos(TAU * t)
    p.hips = (0, -0.2 * d, s.stand - 0.36 * d)
    p.turn.update({"Hips": (26 * d, 0, 0), "Spine": (8 * d, 0, 0), "Neck": (-12 * d, 0, 0), "Head": (-14 * d, 0, 0)})
    for side in "LR":
        p.leg[side] = Leg(0.15, 0, 0, 0, 16, pole=(0.42, 1, 0))
        p.arm[side] = Arm(0.2 - 0.12 * d, 0.07 + 0.88 * d, -0.93 + 1.05 * d, (0.5, -0.8, -0.8), 14 - 8 * d)
    return p


def dance(s, t):
    p = standing(s, t, 1, 0)
    beat = abs(sin(t, 2))
    side = sin(t, 2)
    p.hips = (0.07 * side, 0, s.stand - 0.03 - 0.035 * (1 - beat))
    p.turn = {
        "Hips": (2, -9 * side, 10 * sin(t)),
        "Spine": (0, 8 * side, -5 * sin(t)),
        "Chest": (0, 6 * side, 10 * sin(t)),
        "Neck": (0, -3 * side, 0),
        "Head": (4 * sin(t, 4), -5 * side, -8 * sin(t)),
    }
    for name, k in (("L", 1), ("R", -1)):
        up = 0.5 + 0.5 * k * side
        p.leg[name] = Leg(0.14, 0, 0.03 * max(0, -k * side), 14 * max(0, -k * side), 12, -10 * max(0, -k * side))
        p.arm[name] = Arm(0.42 + 0.12 * up, 0.42, -0.25 + 0.65 * up, (0.9, -0.5, -0.8), 48)
    return p


def shy(s, t):
    p = standing(s, t)
    p.turn.update({"Hips": (0, 2, 6 * sin(t)), "Spine": (5, 0, 4 * sin(t)), "Neck": (8, 0, 6), "Head": (14, 8, 12 + 4 * sin(t))})
    p.leg["L"] = Leg(0.075, 0.03, 0.0, 0, -8)
    p.leg["R"] = Leg(0.08, 0, 0, 0, -4)
    clasp(p, -0.8, 0.3)
    return p


def happy(s, t):
    p = standing(s, t, 1, 0)
    q = (t * 2) % 1
    air = max(0, math.sin(TAU * q - 0.9)) if q > 0.14 else 0
    dip = max(0, math.cos(TAU * q)) ** 2 * (q < 0.25 or q > 0.75)
    p.hips = (0, 0, s.stand - 0.09 * dip + 0.12 * air)
    p.turn.update({"Spine": (6 * dip - 4 * air, 0, 0), "Head": (-6, 6 * sin(t), 0)})
    for side in "LR":
        p.leg[side] = Leg(0.1, 0, 0.12 * air - 0.0, 26 * air, 8, -8 * air)
        p.arm[side] = Arm(0.5, 0.2, 0.42 + 0.2 * air - 0.12 * dip, (1, -0.1, -0.7), 72, shrug=8)
    return p


def sad(s, t):
    p = standing(s, t)
    p.turn.update({"Spine": (8, 0, 0), "Chest": (9 - 2 * sin(t), 0, 0), "Neck": (12, 0, 0), "Head": (16, 0, 5 * sin(t))})
    for side in "LR":
        p.arm[side] = Arm(0.1, 0.0, -0.96, curl=22, shrug=-3)
    return p


def angry(s, t):
    p = standing(s, t, 3)
    shake = sin(t, 4) * (0.3 < t < 0.8)
    p.turn.update({"Spine": (5, 0, 0), "Neck": (4, 0, 0), "Head": (5, 0, 8 * shake)})
    for side in "LR":
        p.leg[side] = Leg(0.13, 0, 0, 0, 14)
        p.arm[side] = Arm(0.22, 0.12, -0.62, (1, -0.35, 0), 62, fingers=(-0.75, 0.2, -0.6), palm=(-0.4, -1, 0.2), shrug=3)
    return p


def photo(s, t):
    p = standing(s, t)
    p.turn.update({"Hips": (0, 3, 0), "Spine": (0, 4, 0), "Head": (-2, 10 + 2 * sin(t), 0)})
    p.arm["R"] = Arm(0.12, 0.42, 0.24, (0.8, -0.2, -1), 78, fingers=(0.12, 0.1, 1), palm=(0, 1, 0), open=("Index", "Middle"))
    p.arm["L"] = Arm(0.22, 0.12, -0.6, (1, -0.3, 0), 50, fingers=(-0.75, 0.2, -0.6), palm=(-0.4, -1, 0.2))
    return p


def seated(s, t, floor):
    p = standing(s, t, 1, 0)
    p.hips = (0, -0.02, s.seat)
    p.turn.update({"Hips": (-7, 0, 0), "Spine": (4, 0, 0), "Chest": (3 - 1.2 * sin(t), 0, 0)})
    for side in "LR":
        p.leg[side] = Leg(0.1, 0.43 * s.u, -floor, 0, 5, pole=(0.12, 0.5, 1))
    return p


def sit(s, t):
    p = seated(s, t, 0.5)
    p.turn["Head"] = (0, 0, 5 * sin(t))
    for side in "LR":
        p.arm[side] = Arm(0.04, 0.56, -0.64, (0.7, -1, -0.1), 20, fingers=(-0.25, 1, -0.12), palm=(-0.1, -0.1, -1))
    return p


def type_(s, t):
    p = seated(s, t, 0.5)
    p.turn["Spine"] = (8, 0, 0)
    p.turn["Head"] = (6 + sin(t), 0, 3 * sin(t))
    for side, k in (("L", 1), ("R", -1)):
        tap = sin(t, 14, 0.25 * k)
        # The desk top is 0.28 m above the chair seat.
        p.arm[side] = Arm(at=(0.11, 0.37 * s.u, 0.345 + 0.006 * tap), pole=(0.6, -1, -0.5), curl=26 + 9 * tap,
                          fingers=(-0.12, 1, -0.12), palm=(0, -0.1, -1))
    return p


def rest(s, t):
    # Resident turns this standing pose onto its back, 0.15 m above the mattress.
    p = standing(s, t, 1, 0)
    p.hips = (0, -(0.13 - s.back), -s.head["Hips"].z + 0.002 * sin(t))
    p.turn = {"Chest": (-1.5 * sin(t), 0, 0), "Neck": (7, 0, 0), "Head": (6, 0, 8)}
    drop = -s.head["Hips"].z
    for side in "LR":
        p.leg[side] = Leg(0.11, 0.0 if side == "L" else 0.03, drop + 0.012, 34, 14)
    p.arm["L"] = Arm(0.3, 0.06, -0.92, curl=26)
    p.arm["R"] = Arm(-0.12, 0.42, -0.52, (1, -0.5, -0.1), 20, fingers=(-1, 0.1, -0.3), palm=(0, -1, 0))
    return p


def cook(s, t):
    p = standing(s, t, 1, 0)
    a = TAU * 3 * t
    p.turn.update({"Spine": (6, 0, 0), "Neck": (10, 0, 0), "Head": (12, 0, -5)})
    p.arm["R"] = Arm(at=(0.12 + 0.04 * math.cos(a), 0.36 + 0.04 * math.sin(a), 1.12), pole=(0.8, -0.8, -0.6), curl=62,
                     fingers=(-0.35, 1, -0.35), palm=(-1, 0, -0.3))
    p.arm["L"] = Arm(at=(0.17, 0.33, 1.04), pole=(0.8, -0.8, -0.6), curl=62, fingers=(-0.2, 1, -0.1), palm=(-0.6, 0, -1))
    return p


def wash(s, t):
    p = standing(s, t, 1, 0)
    a = TAU * 4 * t
    p.turn.update({"Spine": (9, 0, 0), "Chest": (4, 0, 0), "Neck": (10, 0, 0), "Head": (12, 0, 0)})
    for side, k in (("L", 1), ("R", -1)):
        p.arm[side] = Arm(at=(0.05, 0.38 + 0.025 * k * math.sin(a), 1.02 + 0.014 * k), pole=(1, -0.7, -0.6), curl=24,
                          fingers=(-0.45, 1, -0.25), palm=(-0.8, 0, -0.5 * k))
    return p


def tend(s, t):
    p = standing(s, t, 1, 0)
    p.hips = (0, -0.05, s.stand - 0.03)
    p.turn.update({"Hips": (12, 0, 0), "Spine": (12, 0, 0), "Neck": (6, 0, 0), "Head": (8, 0, 6 * sin(t))})
    p.arm["R"] = Arm(at=(0.12 + 0.07 * sin(t), 0.44, 0.96 + 0.03 * sin(t, 2)), pole=(0.7, -0.8, -0.7), curl=40,
                     fingers=(-0.2, 1, 0.05), palm=(-1, 0, 0))
    p.arm["L"] = Arm(at=(0.12, 0.4, 0.88 + 0.03 * sin(t, 2, 0.4)), pole=(0.7, -0.8, -0.7), curl=26,
                     fingers=(-0.3, 1, 0.1), palm=(-0.4, 0, 1))
    return p


def reach(s, t):
    p = standing(s, t, 1, 0)
    k = 0.5 - 0.5 * math.cos(TAU * t)
    p.turn.update({"Spine": (2, 4 * k, 6 * k), "Chest": (0, 3 * k, 6 * k), "Neck": (0, 0, -6 * k), "Head": (-10 * k, 0, -4 * k)})
    p.arm["R"] = Arm(0.12, 0.35 + 0.42 * k, -0.42 + 0.76 * k, (0.7, -0.4, -1), 48 - 30 * k,
                     fingers=(0, 1, 0.2), palm=(-1, 0, -0.2), shrug=7 * k)
    return p


def eat(s, t):
    p = standing(s, t, 1, 0)
    k = ease(0.1, 0.38, t) - ease(0.56, 0.84, t)
    p.turn.update({"Spine": (3, 0, 0), "Neck": (6, 0, 0), "Head": (12 - 8 * k, 0, 0)})
    p.arm["L"] = Arm(-0.12, 0.52, -0.36, (0.8, -0.6, -1), 34, fingers=(-0.7, 0.7, 0.1), palm=(0, -0.1, 1))
    p.arm["R"] = Arm(-0.16 - 0.1 * k, 0.52 - 0.1 * k, -0.22 + 0.38 * k, (0.9, -0.2, -0.8), 55,
                     fingers=(-1, 0.25 - 0.55 * k, 0.2 + 0.1 * k), palm=(0, -0.7, -0.6))
    return p


def groom(s, t):
    p = standing(s, t, 2, 0)
    k = 0.5 - 0.5 * math.cos(TAU * 2 * t)
    p.turn["Head"] = (2, -6 + 2 * sin(t), 8 * sin(t))
    p.arm["R"] = Arm(-0.02 + 0.05 * k, 0.28 - 0.3 * k, 0.54 - 0.1 * k, (1, 0.35, -0.5), 24,
                     fingers=(-0.75, -0.55, 0.5 - 0.4 * k), palm=(-0.6, -0.4, -0.7), shrug=7)
    return p


CLIPS = [
    ("a-pose", a_pose, 0.5),
    ("idle", idle, 4),
    ("idle_look_around", look_around, 8),
    ("walk", walk, 0.95),
    ("talk", talk, 5),
    ("listen", listen, 5),
    ("wave", wave, 2.4),
    ("workout", workout, 2.4),
    ("dance", dance, 2),
    ("shy", shy, 4),
    ("happy", happy, 1.4),
    ("sad", sad, 5),
    ("angry", angry, 4),
    ("photo", photo, 4),
    ("sit", sit, 5),
    ("type", type_, 4),
    ("rest", rest, 5),
    ("cook", cook, 4),
    ("wash", wash, 3),
    ("tend", tend, 4),
    ("reach", reach, 3),
    ("eat", eat, 4),
    ("groom", groom, 4),
]
walk.seconds = 0.95


def bake(builder):
    rig = builder.rig
    solver = Solver(builder)
    rig.animation_data_create()
    for name, pose, seconds in CLIPS:
        action = bpy.data.actions.new(name)
        rig.animation_data.action = action
        frames = round(seconds * FPS)
        last = {}
        for i in range(frames + 1):
            solver.key(i, pose(solver, (i % frames) / frames), last)
        rig.animation_data.action = None
        track = rig.animation_data.nla_tracks.new()
        track.name = name
        strip = track.strips.new(name, 0, action)
        strip.name = name
        track.mute = name != "idle"
