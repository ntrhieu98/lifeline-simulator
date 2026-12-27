# Simulate locations independently of the active view

To let players switch views without interrupting an activity, the simulation owns movement, object interactions, NPC decisions and the action queue alongside the existing life rules. Load one 3D location at a time and simplify off-site NPC activity to limit browser workload. Build a new Three.js renderer with React Three Fiber v9 and Drei around modular glTF characters with a shared humanoid rig, preserving useful appearance, housing and camera data without tying new assets to the legacy Bip01 skeleton.
