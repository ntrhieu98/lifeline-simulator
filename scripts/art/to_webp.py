"""Turn the cut-out PNG pictures into the WebP files the game loads.

  blender --background --factory-startup --python scripts/art/to_webp.py [-- FOLDER [OUT]]
"""

import sys
from pathlib import Path

import bpy

args = [Path(arg) for arg in sys.argv[sys.argv.index("--") + 1:]] if "--" in sys.argv else []
FOLDER = args[0] if args else Path(__file__).resolve().parents[2] / "src/assets/generated"
OUT = args[1] if len(args) > 1 else FOLDER

scene = bpy.context.scene
scene.view_settings.view_transform = "Standard"  # keep the picture's own colours
settings = scene.render.image_settings
settings.file_format = "WEBP"
settings.color_mode = "RGBA"
settings.quality = 86

for source in sorted(FOLDER.glob("*-cut.png")):
    image = bpy.data.images.load(str(source))
    target = OUT / source.name.replace("-cut.png", ".webp")
    image.save_render(str(target), scene=scene)
    print("wrote", target.name, target.stat().st_size // 1024, "KB")
