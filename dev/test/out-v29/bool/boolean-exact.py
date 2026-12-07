import bpy
# Exact boolean in Blender: select target object, then run this.
obj = bpy.context.active_object
mod = obj.modifiers.new("ForgeBoolean", "BOOLEAN")
mod.operation = "DIFFERENCE"
mod.solver = "EXACT"
# mod.object = bpy.data.objects["Cutter"]
