"""Geometry helpers: every part keeps its weights, colours and shape keys in step."""

import gzip
import math

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree


def smooth(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0, 1)
    return t * t * (3 - 2 * t)


def unit(v):
    v = np.asarray(v, float)
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


class Part:
    """Vertices plus per-vertex colour, bone weights and shape key offsets."""

    def __init__(self, co, faces, weights, keys=None, color=None):
        self.co = np.asarray(co, float)
        self.faces = [list(f) for f in faces]
        self.weights = np.asarray(weights, float)
        self.keys = {k: np.asarray(v, float) for k, v in (keys or {}).items()}
        self.color = np.ones((len(self.co), 3)) if color is None else np.asarray(color, float)

    def _packed(self):
        return np.hstack([self.co, self.color, self.weights, *self.keys.values()])

    def _unpacked(self, data, faces):
        w = self.weights.shape[1]
        start = 6 + w
        keys = {k: data[:, start + 3 * i : start + 3 * i + 3] for i, k in enumerate(self.keys)}
        return Part(data[:, :3], faces, data[:, 6:start], keys, data[:, 3:6])

    def select(self, keep_face):
        """Keep the faces accepted by keep_face(indices) and drop unused vertices."""
        faces = [f for f in self.faces if keep_face(f)]
        used = sorted({i for f in faces for i in f})
        remap = {old: new for new, old in enumerate(used)}
        return self._unpacked(self._packed()[used], [[remap[i] for i in f] for f in faces])

    def clip(self, field):
        """Cut along field = 0 and keep the positive side, interpolating every attribute."""
        field = np.where(np.abs(field) < 1e-7, 1e-7, field)
        data = self._packed()
        extra = []
        cuts = {}

        def cut(a, b):
            key = (min(a, b), max(a, b))
            if key not in cuts:
                a, b = key
                t = field[a] / (field[a] - field[b])
                cuts[key] = len(data) + len(extra)
                extra.append(data[a] * (1 - t) + data[b] * t)
            return cuts[key]

        faces = []
        for face in self.faces:
            out = []
            for a, b in zip(face, face[1:] + face[:1]):
                if field[a] > 0:
                    out.append(a)
                if (field[a] > 0) != (field[b] > 0):
                    out.append(cut(a, b))
            if len(out) >= 3:
                faces.append(out)
        whole = self._unpacked(np.vstack([data, *extra]) if extra else data, faces)
        return whole.select(lambda f: True)

    def normals(self):
        n = np.zeros_like(self.co)
        for f in self.faces:
            p = self.co[f]
            c = p.mean(0)
            area = sum(np.cross(p[i] - c, p[(i + 1) % len(f)] - c) for i in range(len(f)))
            n[f] += area
        return unit(n)

    def neighbours(self):
        ring = [set() for _ in self.co]
        for f in self.faces:
            for a, b in zip(f, f[1:] + f[:1]):
                ring[a].add(b)
                ring[b].add(a)
        return [np.array(sorted(r)) for r in ring]

    def border(self):
        """Directed boundary edges, in the winding of the face that owns them."""
        edges = {(a, b) for f in self.faces for a, b in zip(f, f[1:] + f[:1])}
        return [(a, b) for a, b in edges if (b, a) not in edges]

    def relax(self, steps, amount=0.5):
        ring = self.neighbours()
        fixed = {i for e in self.border() for i in e}
        free = [i for i in range(len(self.co)) if i not in fixed]
        for _ in range(steps):
            mean = np.array([self.co[ring[i]].mean(0) for i in free])
            self.co[free] += (mean - self.co[free]) * amount

    def hem(self, inside, shade=1.0, pick=None):
        """Fold the border inward so cloth has a visible thickness."""
        edges = [e for e in self.border() if pick is None or (pick(self.co[e[0]]) and pick(self.co[e[1]]))]
        ids = sorted({i for e in edges for i in e})
        if not ids:
            return
        data = self._packed()[ids]
        data[:, :3] += inside(self.co[ids]) if callable(inside) else inside[ids]
        data[:, 3:6] *= shade
        remap = {old: len(self.co) + n for n, old in enumerate(ids)}
        faces = self.faces + [[b, a, remap[a], remap[b]] for a, b in edges]
        merged = self._unpacked(np.vstack([self._packed(), data]), faces)
        self.__dict__.update(merged.__dict__)

    def join(self, other):
        offset = len(self.co)
        names = list(dict.fromkeys([*self.keys, *other.keys]))
        zero = lambda p: np.zeros_like(p.co)
        keys = {k: np.vstack([self.keys.get(k, zero(self)), other.keys.get(k, zero(other))]) for k in names}
        return Part(
            np.vstack([self.co, other.co]),
            self.faces + [[i + offset for i in f] for f in other.faces],
            np.vstack([self.weights, other.weights]),
            keys,
            np.vstack([self.color, other.color]),
        )

    def tris(self):
        return sum(len(f) - 2 for f in self.faces)

    def bvh(self):
        return BVHTree.FromPolygons([Vector(c) for c in self.co], self.faces)

    def follow(self, source, count=6):
        """Copy shape key offsets from the closest source vertices."""
        tree = KDTree(len(source.co))
        for i, c in enumerate(source.co):
            tree.insert(c, i)
        tree.balance()
        near = [tree.find_n(c, count) for c in self.co]
        ids = np.array([[n[1] for n in row] for row in near])
        w = 1 / (np.array([[n[2] for n in row] for row in near]) + 0.004) ** 2
        w = (w / w.sum(1, keepdims=True))[..., None]
        self.keys = {k: (d[ids] * w).sum(1) for k, d in source.keys.items()}
        return self


def thin(part, pick, ratio):
    """Collapse edges where pick is true; every other vertex keeps its exact data."""
    mesh = bpy.data.meshes.new("thin")
    mesh.from_pydata([tuple(c) for c in part.co], [], part.faces)
    obj = bpy.data.objects.new("thin", mesh)
    bpy.context.scene.collection.objects.link(obj)
    group = obj.vertex_groups.new(name="pick")
    group.add([int(i) for i in np.nonzero(pick)[0]], 1, "REPLACE")
    mod = obj.modifiers.new("Decimate", "DECIMATE")
    mod.ratio = ratio
    mod.vertex_group = "pick"
    mod.use_collapse_triangulate = True
    done = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    co = np.array([v.co[:] for v in done.vertices])
    faces = [list(f.vertices) for f in done.polygons]
    bpy.data.objects.remove(obj)
    tree = KDTree(len(part.co))
    for i, c in enumerate(part.co):
        tree.insert(c, i)
    tree.balance()
    data = part._packed()
    rows = []
    for c in co:
        near = tree.find_n(c, 3)
        w = np.array([1 / (n[2] + 1e-6) for n in near]) ** 2
        rows.append((data[[n[1] for n in near]] * (w / w.sum())[:, None]).sum(0))
    rows = np.array(rows)
    # Decimate sometimes throws a merged vertex off the surface; keep those on it.
    off = np.linalg.norm(rows[:, :3] - co, axis=1) > 0.006
    rows[~off, :3] = co[~off]
    return part._unpacked(rows, faces)


def read_target(path, count):
    """MakeHuman targets list `vertex x y z` in decimetres with Y up and Z forward."""
    delta = np.zeros((count, 3))
    with gzip.open(path, "rt") as lines:
        for line in lines:
            cells = line.split()
            if len(cells) == 4 and not line.startswith("#"):
                x, y, z = map(float, cells[1:])
                delta[int(cells[0])] = (x * 0.1, -z * 0.1, y * 0.1)
    return delta


def material(name, color, roughness, double=False, bump=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = not double
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    shader = nodes["Principled BSDF"]
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = 0
    paint = nodes.new("ShaderNodeVertexColor")
    paint.layer_name = "Color"
    mix = nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 1
    mix.inputs[7].default_value = (*color, 1)
    links.new(paint.outputs[0], mix.inputs[6])
    links.new(mix.outputs[2], shader.inputs["Base Color"])
    if bump:
        image = nodes.new("ShaderNodeTexImage")
        image.image = bump
        normal = nodes.new("ShaderNodeNormalMap")
        links.new(image.outputs[0], normal.inputs["Color"])
        links.new(normal.outputs[0], shader.inputs["Normal"])
    return mat


def linear(value):
    value = value.lstrip("#")
    srgb = [int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb)


def emit(part, name, mat, rig, bones, uv=None, threshold=0.00012):
    """Create a skinned Blender object, skipping shape keys that do not move it."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(c) for c in part.co], [], part.faces)
    mesh.materials.append(mat)
    if uv is not None:
        mesh.uv_layers.new(name="Fabric").data.foreach_set("uv", uv.ravel())
    mesh.shade_smooth()
    paint = mesh.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    paint.data.foreach_set("color", np.hstack([part.color, np.ones((len(part.co), 1))]).ravel())
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    weights = part.weights.copy()
    # glTF allows four influences per vertex.
    if weights.shape[1] > 4:
        weights[weights < np.sort(weights, axis=1)[:, -4][:, None]] = 0
    weights /= np.maximum(weights.sum(1, keepdims=True), 1e-9)
    for b, bone in enumerate(bones):
        ids = np.nonzero(weights[:, b] > 1e-4)[0]
        if len(ids):
            group = obj.vertex_groups.new(name=bone)
            for i in ids:
                group.add([int(i)], float(weights[i, b]), "REPLACE")
    used = {k: d for k, d in part.keys.items() if np.abs(d).max(initial=0) > threshold}
    if used:
        obj.shape_key_add(name="Basis")
        for key, delta in used.items():
            block = obj.shape_key_add(name=key)
            block.data.foreach_set("co", (part.co + delta).ravel())
            block.value = 0
    obj.parent = rig
    obj.modifiers.new("Armature", "ARMATURE").object = rig
    return obj


def ribbon(points, normals, widths, height, color, weights):
    """A tapered lock of hair with a raised ridge."""
    co, col, faces = [], [], []
    points = np.asarray(points)
    tangent = unit(np.gradient(points, axis=0))
    side = unit(np.cross(tangent, normals))
    for i, p in enumerate(points):
        w = widths[i]
        co += [p - side[i] * w, p + normals[i] * height * w, p + side[i] * w]
        edge = 0.72 + 0.1 * math.sin(i)
        col += [[color * edge] * 3, [color] * 3, [color * edge] * 3]
    for i in range(len(points) - 1):
        a, b = i * 3, i * 3 + 3
        faces += [[a, a + 1, b + 1, b], [a + 1, a + 2, b + 2, b + 1]]
    return Part(co, faces, np.repeat(weights[None], len(co), 0), None, col)
