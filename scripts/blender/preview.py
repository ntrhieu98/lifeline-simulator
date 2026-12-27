"""Renders exported GLB files from a clean scene and prints what they contain.

blender --background --python scripts/blender/preview.py -- OUT_DIR an.glb view|clips|morphs [names...]
"""

import math
import os
import sys

import bpy
from mathutils import Vector

out, path, mode, *names = sys.argv[sys.argv.index("--") + 1 :]
who = os.path.splitext(os.path.basename(path))[0]
bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(path))
scene = bpy.context.scene
rig = next(o for o in scene.objects if o.type == "ARMATURE")
meshes = {o.name.split(".")[0]: o for o in scene.objects if o.type == "MESH" and o.parent == rig}
for o in scene.objects:
    if o.type == "MESH" and o.parent != rig:
        o.hide_render = True
meshes["HairShort" if who == "an" else "HairBun"].hide_render = True

# Cycles on the CPU also works on machines and sandboxes without a GPU.
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.use_persistent_data = True
scene.view_settings.view_transform = "AgX"
world = bpy.data.worlds.new("w")
scene.world = world
world.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.8, 0.9, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.7
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(35))
scene.collection.objects.link(sun)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
scene.collection.objects.link(cam)
scene.camera = cam


# Cycles shows both sides of a face, the web does not: make hidden sides transparent here too.
for mat in bpy.data.materials:
    if mat.node_tree and mat.use_backface_culling:
        nodes, links = mat.node_tree.nodes, mat.node_tree.links
        end = next(n for n in nodes if n.type == "OUTPUT_MATERIAL")
        mix, clear, side = (nodes.new(k) for k in ("ShaderNodeMixShader", "ShaderNodeBsdfTransparent", "ShaderNodeNewGeometry"))
        links.new(side.outputs["Backfacing"], mix.inputs[0])
        links.new(end.inputs[0].links[0].from_socket, mix.inputs[1])
        links.new(clear.outputs[0], mix.inputs[2])
        links.new(mix.outputs[0], end.inputs[0])


def shoot(name, focus, angle, distance, size, lens=50, rise=0.12):
    a = math.radians(angle)
    focus = Vector(focus)
    cam.location = focus + Vector((math.sin(a), -math.cos(a), rise)) * distance
    cam.rotation_euler = (focus - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = os.path.join(out, name + ".png")
    bpy.ops.render.render(write_still=True)


def act(clip, share=0.0):
    action = next(a for a in bpy.data.actions if a.name.split("_Rig")[0] == clip)
    for track in rig.animation_data.nla_tracks:
        track.mute = True
    rig.animation_data.action = action
    if action.slots:
        rig.animation_data.action_slot = action.slots[0]
    start, end = action.frame_range
    frame = start + (end - start) * share
    scene.frame_set(int(frame), subframe=frame % 1)


tris = {n: sum(len(p.vertices) - 2 for p in o.data.polygons) for n, o in meshes.items()}
keys = sorted({k.name for o in meshes.values() if o.data.shape_keys for k in o.data.shape_keys.key_blocks[1:]})
eye = rig.data.bones["EyeL"].head_local.z
top = max((o.matrix_world @ v.co).z for n, o in meshes.items() if n == "Skin" for v in o.data.vertices)
print("REPORT", who, "tris", sum(tris.values()), tris, "bones", len(rig.data.bones), "morphs", len(keys),
      "clips", len(bpy.data.actions), "top", round(top, 3), "bytes", os.path.getsize(path))
if mode == "view":
    act("idle")
    face, hand = (0, 0, eye - 0.01), (0.2, 0, 0.78)
    shots = {
        "front": ((0, 0, 0.88), 0, 4.4, (560, 1000), 72),
        "side": ((0, 0, 0.88), 90, 4.4, (560, 1000), 72),
        "back": ((0, 0, 0.88), 180, 4.4, (560, 1000), 72),
        "face": (face, 0, 1.0, (720, 800), 85, 0.03),
        "face34": (face, 38, 1.0, (720, 800), 85, 0.05),
        "hand": (hand, 50, 1.4, (720, 800), 85, 0.05),
        "chest": ((0, 0, eye - 0.36), 20, 1.9, (720, 800), 85, 0.05),
        "legs": ((0, 0, 0.45), 30, 2.6, (720, 800), 85, 0.05),
    }
    for label in names or shots:
        shoot(f"{who}-{label}", *shots[label])
elif mode == "clips":
    chosen = names or [a.name.split("_Rig")[0] for a in bpy.data.actions]
    for clip in chosen:
        low = clip in ("sit", "type")
        middle = 0.1 if low else 0.0 if clip == "rest" else 0.85
        for i, share in enumerate((0.0, 0.25, 0.5, 0.75)):
            act(clip, share)
            shoot(f"{who}-clip-{clip}-{i}", (0, -0.1, middle), 40, 4.4, (300, 400), 60)
elif mode == "morphs":
    act("idle")
    for key in names or keys:
        for o in meshes.values():
            if o.data.shape_keys:
                for k in o.data.shape_keys.key_blocks[1:]:
                    k.value = 1.0 if k.name == key else 0.0
        # Body shapes also move the clothes, so frame the torso for them.
        body = key[:-1] in ("shoulders", "chest", "waist", "hips", "limbs", "neckLength", "neckWidth")
        focus, distance = ((0, 0, eye - 0.5), 3.4) if body else ((0, 0, eye - 0.03), 1.0)
        shoot(f"{who}-morph-{key}", focus, 22, distance, (260, 300), 75, 0.04)
