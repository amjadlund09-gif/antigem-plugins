# Blender Forge 5.0.0-beta - generated Blender scene
# Bronze Ladder | 336 triangles | camera: orbit
#
# HOW TO RUN
#   Desktop / Android Blender: Scripting workspace -> Open -> select this file -> Run Script (Alt+P).
#   The script clears the current scene, builds the model, materials, lights and an animated camera.
#   Nothing is saved automatically. Save the .blend yourself when you are happy with it.
#
# Generated from the prompt: 'a low-poly ladder'

import bpy
import math
import json

DATA = json.loads(r"""{"name":"Bronze Ladder","kind":"ladder","style":"default","camera":"orbit","duration":6,"fps":24,"resolution":1080,"triangles":336,"color":"#B07A3E","accent":"#C9A57C","bounds":{"min":[-0.325,0.07,0],"max":[0.325,-0.07,2.6],"size":[0.65,-0.14,2.6],"center":[0,0,1.3]},"groups":[{"name":"wood","color":[0.4784,0.2941,0.1412],"metallic":0,"clearcoat":0,"roughness":0.8,"emissive":0,"alpha":1,"procedural":null,"center":[0,0,1.3],"positions":[-0.31,-0.05,0,-0.24,-0.05,0,-0.24,-0.05,2.6,-0.31,-0.05,0,-0.24,-0.05,2.6,-0.31,-0.05,2.6,-0.24,0.05,0,-0.31,0.05,0,-0.31,0.05,2.6,-0.24,0.05,0,-0.31,0.05,2.6,-0.24,0.05,2.6,-0.31,0.05,0,-0.31,-0.05,0,-0.31,-0.05,2.6,-0.31,0.05,0,-0.31,-0.05,2.6,-0.31,0.05,2.6,-0.24,-0.05,0,-0.24,0.05,0,-0.24,0.05,2.6,-0.24,-0.05,0,-0.24,0.05,2.6,-0.24,-0.05,2.6,-0.31,0.05,2.6,-0.31,-0.05,2.6,-0.24,-0.05,2.6,-0.31,0.05,2.6,-0.24,-0.05,2.6,-0.24,0.05,2.6,-0.31,0.05,0,-0.24,0.05,0,-0.24,-0.05,0,-0.31,0.05,0,-0.24,-0.05,0,-0.31,-0.05,0,0.24,-0.05,0,0.31,-0.05,0,0.31,-0.05,2.6,0.24,-0.05,0,0.31,-0.05,2.6,0.24,-0.05,2.6,0.31,0.05,0,0.24,0.05,0,0.24,0.05,2.6,0.31,0.05,0,0.24,0.05,2.6,0.31,0.05,2.6,0.24,0.05,0,0.24,-0.05,0,0.24,-0.05,2.6,0.24,0.05,0,0.24,-0.05,2.6,0.24,0.05,2.6,0.31,-0.05,0,0.31,0.05,0,0.31,0.05,2.6,0.31,-0.05,0,0.31,0.05,2.6,0.31,-0.05,2.6,0.24,0.05,2.6,0.24,-0.05,2.6,0.31,-0.05,2.6,0.24,0.05,2.6,0.31,-0.05,2.6,0.31,0.05,2.6,0.24,0.05,0,0.31,0.05,0,0.31,-0.05,0,0.24,0.05,0,0.31,-0.05,0,0.24,-0.05,0],"indices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71]},{"name":"woodDark","color":[0.2902,0.1725,0.0784],"metallic":0,"clearcoat":0,"roughness":0.85,"emissive":0,"alpha":1,"procedural":null,"center":[0,0,1.325],"positions":[-0.275,0,0.172,-0.275,-0.0198,0.1802,0.275,-0.0198,0.1802,0.275,0,0.172,-0.275,-0.0198,0.1802,-0.275,-0.028,0.2,0.275,-0.028,0.2,0.275,-0.0198,0.1802,-0.275,-0.028,0.2,-0.275,-0.0198,0.2198,0.275,-0.0198,0.2198,0.275,-0.028,0.2,-0.275,-0.0198,0.2198,-0.275,0,0.228,0.275,0,0.228,0.275,-0.0198,0.2198,-0.275,0,0.228,-0.275,0.0198,0.2198,0.275,0.0198,0.2198,0.275,0,0.228,-0.275,0.0198,0.2198,-0.275,0.028,0.2,0.275,0.028,0.2,0.275,0.0198,0.2198,-0.275,0.028,0.2,-0.275,0.0198,0.1802,0.275,0.0198,0.1802,0.275,0.028,0.2,-0.275,0.0198,0.1802,-0.275,0,0.172,0.275,0,0.172,0.275,0.0198,0.1802,-0.275,0,0.2,-0.275,0,0.172,-0.275,-0.0198,0.1802,0.275,0,0.2,0.275,-0.0198,0.1802,0.275,0,0.172,-0.275,0,0.2,-0.275,-0.0198,0.1802,-0.275,-0.028,0.2,0.275,0,0.2,0.275,-0.028,0.2,0.275,-0.0198,0.1802,-0.275,0,0.2,-0.275,-0.028,0.2,-0.275,-0.0198,0.2198,0.275,0,0.2,0.275,-0.0198,0.2198,0.275,-0.028,0.2,-0.275,0,0.2,-0.275,-0.0198,0.2198,-0.275,0,0.228,0.275,0,0.2,0.275,0,0.228,0.275,-0.0198,0.2198,-0.275,0,0.2,-0.275,0,0.228,-0.275,0.0198,0.2198,0.275,0,0.2,0.275,0.0198,0.2198,0.275,0,0.228,-0.275,0,0.2,-0.275,0.0198,0.2198,-0.275,0.028,0.2,0.275,0,0.2,0.275,0.028,0.2,0.275,0.0198,0.2198,-0.275,0,0.2,-0.275,0.028,0.2,-0.275,0.0198,0.1802,0.275,0,0.2,0.275,0.0198,0.1802,0.275,0.028,0.2,-0.275,0,0.2,-0.275,0.0198,0.1802,-0.275,0,0.172,0.275,0,0.2,0.275,0,0.172,0.275,0.0198,0.1802,-0.275,0,0.4533,-0.275,-0.0198,0.4615,0.275,-0.0198,0.4615,0.275,0,0.4533,-0.275,-0.0198,0.4615,-0.275,-0.028,0.4813,0.275,-0.028,0.4813,0.275,-0.0198,0.4615,-0.275,-0.028,0.4813,-0.275,-0.0198,0.5011,0.275,-0.0198,0.5011,0.275,-0.028,0.4813,-0.275,-0.0198,0.5011,-0.275,0,0.5093,0.275,0,0.5093,0.275,-0.0198,0.5011,-0.275,0,0.5093,-0.275,0.0198,0.5011,0.275,0.0198,0.5011,0.275,0,0.5093,-0.275,0.0198,0.5011,-0.275,0.028,0.4813,0.275,0.028,0.4813,0.275,0.0198,0.5011,-0.275,0.028,0.4813,-0.275,0.0198,0.4615,0.275,0.0198,0.4615,0.275,0.028,0.4813,-0.275,0.0198,0.4615,-0.275,0,0.4533,0.275,0,0.4533,0.275,0.0198,0.4615,-0.275,0,0.4813,-0.275,0,0.4533,-0.275,-0.0198,0.4615,0.275,0,0.4813,0.275,-0.0198,0.4615,0.275,0,0.4533,-0.275,0,0.4813,-0.275,-0.0198,0.4615,-0.275,-0.028,0.4813,0.275,0,0.4813,0.275,-0.028,0.4813,0.275,-0.0198,0.4615,-0.275,0,0.4813,-0.275,-0.028,0.4813,-0.275,-0.0198,0.5011,0.275,0,0.4813,0.275,-0.0198,0.5011,0.275,-0.028,0.4813,-0.275,0,0.4813,-0.275,-0.0198,0.5011,-0.275,0,0.5093,0.275,0,0.4813,0.275,0,0.5093,0.275,-0.0198,0.5011,-0.275,0,0.4813,-0.275,0,0.5093,-0.275,0.0198,0.5011,0.275,0,0.4813,0.275,0.0198,0.5011,0.275,0,0.5093,-0.275,0,0.4813,-0.275,0.0198,0.5011,-0.275,0.028,0.4813,0.275,0,0.4813,0.275,0.028,0.4813,0.275,0.0198,0.5011,-0.275,0,0.4813,-0.275,0.028,0.4813,-0.275,0.0198,0.4615,0.275,0,0.4813,0.275,0.0198,0.4615,0.275,0.028,0.4813,-0.275,0,0.4813,-0.275,0.0198,0.4615,-0.275,0,0.4533,0.275,0,0.4813,0.275,0,0.4533,0.275,0.0198,0.4615,-0.275,0,0.7345,-0.275,-0.0198,0.7427,0.275,-0.0198,0.7427,0.275,0,0.7345,-0.275,-0.0198,0.7427,-0.275,-0.028,0.7625,0.275,-0.028,0.7625,0.275,-0.0198,0.7427,-0.275,-0.028,0.7625,-0.275,-0.0198,0.7823,0.275,-0.0198,0.7823,0.275,-0.028,0.7625,-0.275,-0.0198,0.7823,-0.275,0,0.7905,0.275,0,0.7905,0.275,-0.0198,0.7823,-0.275,0,0.7905,-0.275,0.0198,0.7823,0.275,0.0198,0.7823,0.275,0,0.7905,-0.275,0.0198,0.7823,-0.275,0.028,0.7625,0.275,0.028,0.7625,0.275,0.0198,0.7823,-0.275,0.028,0.7625,-0.275,0.0198,0.7427,0.275,0.0198,0.7427,0.275,0.028,0.7625,-0.275,0.0198,0.7427,-0.275,0,0.7345,0.275,0,0.7345,0.275,0.0198,0.7427,-0.275,0,0.7625,-0.275,0,0.7345,-0.275,-0.0198,0.7427,0.275,0,0.7625,0.275,-0.0198,0.7427,0.275,0,0.7345,-0.275,0,0.7625,-0.275,-0.0198,0.7427,-0.275,-0.028,0.7625,0.275,0,0.7625,0.275,-0.028,0.7625,0.275,-0.0198,0.7427,-0.275,0,0.7625,-0.275,-0.028,0.7625,-0.275,-0.0198,0.7823,0.275,0,0.7625,0.275,-0.0198,0.7823,0.275,-0.028,0.7625,-0.275,0,0.7625,-0.275,-0.0198,0.7823,-0.275,0,0.7905,0.275,0,0.7625,0.275,0,0.7905,0.275,-0.0198,0.7823,-0.275,0,0.7625,-0.275,0,0.7905,-0.275,0.0198,0.7823,0.275,0,0.7625,0.275,0.0198,0.7823,0.275,0,0.7905,-0.275,0,0.7625,-0.275,0.0198,0.7823,-0.275,0.028,0.7625,0.275,0,0.7625,0.275,0.028,0.7625,0.275,0.0198,0.7823,-0.275,0,0.7625,-0.275,0.028,0.7625,-0.275,0.0198,0.7427,0.275,0,0.7625,0.275,0.0198,0.7427,0.275,0.028,0.7625,-0.275,0,0.7625,-0.275,0.0198,0.7427,-0.275,0,0.7345,0.275,0,0.7625,0.275,0,0.7345,0.275,0.0198,0.7427,-0.275,0,1.0158,-0.275,-0.0198,1.024,0.275,-0.0198,1.024,0.275,0,1.0158,-0.275,-0.0198,1.024,-0.275,-0.028,1.0438,0.275,-0.028,1.0438,0.275,-0.0198,1.024,-0.275,-0.028,1.0438,-0.275,-0.0198,1.0636,0.275,-0.0198,1.0636,0.275,-0.028,1.0438,-0.275,-0.0198,1.0636,-0.275,0,1.0718,0.275,0,1.0718,0.275,-0.0198,1.0636,-0.275,0,1.0718,-0.275,0.0198,1.0636,0.275,0.0198,1.0636,0.275,0,1.0718,-0.275,0.0198,1.0636,-0.275,0.028,1.0438,0.275,0.028,1.0438,0.275,0.0198,1.0636,-0.275,0.028,1.0438,-0.275,0.0198,1.024,0.275,0.0198,1.024,0.275,0.028,1.0438,-0.275,0.0198,1.024,-0.275,0,1.0158,0.275,0,1.0158,0.275,0.0198,1.024,-0.275,0,1.0438,-0.275,0,1.0158,-0.275,-0.0198,1.024,0.275,0,1.0438,0.275,-0.0198,1.024,0.275,0,1.0158,-0.275,0,1.0438,-0.275,-0.0198,1.024,-0.275,-0.028,1.0438,0.275,0,1.0438,0.275,-0.028,1.0438,0.275,-0.0198,1.024,-0.275,0,1.0438,-0.275,-0.028,1.0438,-0.275,-0.0198,1.0636,0.275,0,1.0438,0.275,-0.0198,1.0636,0.275,-0.028,1.0438,-0.275,0,1.0438,-0.275,-0.0198,1.0636,-0.275,0,1.0718,0.275,0,1.0438,0.275,0,1.0718,0.275,-0.0198,1.0636,-0.275,0,1.0438,-0.275,0,1.0718,-0.275,0.0198,1.0636,0.275,0,1.0438,0.275,0.0198,1.0636,0.275,0,1.0718,-0.275,0,1.0438,-0.275,0.0198,1.0636,-0.275,0.028,1.0438,0.275,0,1.0438,0.275,0.028,1.0438,0.275,0.0198,1.0636,-0.275,0,1.0438,-0.275,0.028,1.0438,-0.275,0.0198,1.024,0.275,0,1.0438,0.275,0.0198,1.024,0.275,0.028,1.0438,-0.275,0,1.0438,-0.275,0.0198,1.024,-0.275,0,1.0158,0.275,0,1.0438,0.275,0,1.0158,0.275,0.0198,1.024,-0.275,0,1.297,-0.275,-0.0198,1.3052,0.275,-0.0198,1.3052,0.275,0,1.297,-0.275,-0.0198,1.3052,-0.275,-0.028,1.325,0.275,-0.028,1.325,0.275,-0.0198,1.3052,-0.275,-0.028,1.325,-0.275,-0.0198,1.3448,0.275,-0.0198,1.3448,0.275,-0.028,1.325,-0.275,-0.0198,1.3448,-0.275,0,1.353,0.275,0,1.353,0.275,-0.0198,1.3448,-0.275,0,1.353,-0.275,0.0198,1.3448,0.275,0.0198,1.3448,0.275,0,1.353,-0.275,0.0198,1.3448,-0.275,0.028,1.325,0.275,0.028,1.325,0.275,0.0198,1.3448,-0.275,0.028,1.325,-0.275,0.0198,1.3052,0.275,0.0198,1.3052,0.275,0.028,1.325,-0.275,0.0198,1.3052,-0.275,0,1.297,0.275,0,1.297,0.275,0.0198,1.3052,-0.275,0,1.325,-0.275,0,1.297,-0.275,-0.0198,1.3052,0.275,0,1.325,0.275,-0.0198,1.3052,0.275,0,1.297,-0.275,0,1.325,-0.275,-0.0198,1.3052,-0.275,-0.028,1.325,0.275,0,1.325,0.275,-0.028,1.325,0.275,-0.0198,1.3052,-0.275,0,1.325,-0.275,-0.028,1.325,-0.275,-0.0198,1.3448,0.275,0,1.325,0.275,-0.0198,1.3448,0.275,-0.028,1.325,-0.275,0,1.325,-0.275,-0.0198,1.3448,-0.275,0,1.353,0.275,0,1.325,0.275,0,1.353,0.275,-0.0198,1.3448,-0.275,0,1.325,-0.275,0,1.353,-0.275,0.0198,1.3448,0.275,0,1.325,0.275,0.0198,1.3448,0.275,0,1.353,-0.275,0,1.325,-0.275,0.0198,1.3448,-0.275,0.028,1.325,0.275,0,1.325,0.275,0.028,1.325,0.275,0.0198,1.3448,-0.275,0,1.325,-0.275,0.028,1.325,-0.275,0.0198,1.3052,0.275,0,1.325,0.275,0.0198,1.3052,0.275,0.028,1.325,-0.275,0,1.325,-0.275,0.0198,1.3052,-0.275,0,1.297,0.275,0,1.325,0.275,0,1.297,0.275,0.0198,1.3052,-0.275,0,1.5783,-0.275,-0.0198,1.5865,0.275,-0.0198,1.5865,0.275,0,1.5783,-0.275,-0.0198,1.5865,-0.275,-0.028,1.6063,0.275,-0.028,1.6063,0.275,-0.0198,1.5865,-0.275,-0.028,1.6063,-0.275,-0.0198,1.6261,0.275,-0.0198,1.6261,0.275,-0.028,1.6063,-0.275,-0.0198,1.6261,-0.275,0,1.6343,0.275,0,1.6343,0.275,-0.0198,1.6261,-0.275,0,1.6343,-0.275,0.0198,1.6261,0.275,0.0198,1.6261,0.275,0,1.6343,-0.275,0.0198,1.6261,-0.275,0.028,1.6063,0.275,0.028,1.6063,0.275,0.0198,1.6261,-0.275,0.028,1.6063,-0.275,0.0198,1.5865,0.275,0.0198,1.5865,0.275,0.028,1.6063,-0.275,0.0198,1.5865,-0.275,0,1.5783,0.275,0,1.5783,0.275,0.0198,1.5865,-0.275,0,1.6063,-0.275,0,1.5783,-0.275,-0.0198,1.5865,0.275,0,1.6063,0.275,-0.0198,1.5865,0.275,0,1.5783,-0.275,0,1.6063,-0.275,-0.0198,1.5865,-0.275,-0.028,1.6063,0.275,0,1.6063,0.275,-0.028,1.6063,0.275,-0.0198,1.5865,-0.275,0,1.6063,-0.275,-0.028,1.6063,-0.275,-0.0198,1.6261,0.275,0,1.6063,0.275,-0.0198,1.6261,0.275,-0.028,1.6063,-0.275,0,1.6063,-0.275,-0.0198,1.6261,-0.275,0,1.6343,0.275,0,1.6063,0.275,0,1.6343,0.275,-0.0198,1.6261,-0.275,0,1.6063,-0.275,0,1.6343,-0.275,0.0198,1.6261,0.275,0,1.6063,0.275,0.0198,1.6261,0.275,0,1.6343,-0.275,0,1.6063,-0.275,0.0198,1.6261,-0.275,0.028,1.6063,0.275,0,1.6063,0.275,0.028,1.6063,0.275,0.0198,1.6261,-0.275,0,1.6063,-0.275,0.028,1.6063,-0.275,0.0198,1.5865,0.275,0,1.6063,0.275,0.0198,1.5865,0.275,0.028,1.6063,-0.275,0,1.6063,-0.275,0.0198,1.5865,-0.275,0,1.5783,0.275,0,1.6063,0.275,0,1.5783,0.275,0.0198,1.5865,-0.275,0,1.8595,-0.275,-0.0198,1.8677,0.275,-0.0198,1.8677,0.275,0,1.8595,-0.275,-0.0198,1.8677,-0.275,-0.028,1.8875,0.275,-0.028,1.8875,0.275,-0.0198,1.8677,-0.275,-0.028,1.8875,-0.275,-0.0198,1.9073,0.275,-0.0198,1.9073,0.275,-0.028,1.8875,-0.275,-0.0198,1.9073,-0.275,0,1.9155,0.275,0,1.9155,0.275,-0.0198,1.9073,-0.275,0,1.9155,-0.275,0.0198,1.9073,0.275,0.0198,1.9073,0.275,0,1.9155,-0.275,0.0198,1.9073,-0.275,0.028,1.8875,0.275,0.028,1.8875,0.275,0.0198,1.9073,-0.275,0.028,1.8875,-0.275,0.0198,1.8677,0.275,0.0198,1.8677,0.275,0.028,1.8875,-0.275,0.0198,1.8677,-0.275,0,1.8595,0.275,0,1.8595,0.275,0.0198,1.8677,-0.275,0,1.8875,-0.275,0,1.8595,-0.275,-0.0198,1.8677,0.275,0,1.8875,0.275,-0.0198,1.8677,0.275,0,1.8595,-0.275,0,1.8875,-0.275,-0.0198,1.8677,-0.275,-0.028,1.8875,0.275,0,1.8875,0.275,-0.028,1.8875,0.275,-0.0198,1.8677,-0.275,0,1.8875,-0.275,-0.028,1.8875,-0.275,-0.0198,1.9073,0.275,0,1.8875,0.275,-0.0198,1.9073,0.275,-0.028,1.8875,-0.275,0,1.8875,-0.275,-0.0198,1.9073,-0.275,0,1.9155,0.275,0,1.8875,0.275,0,1.9155,0.275,-0.0198,1.9073,-0.275,0,1.8875,-0.275,0,1.9155,-0.275,0.0198,1.9073,0.275,0,1.8875,0.275,0.0198,1.9073,0.275,0,1.9155,-0.275,0,1.8875,-0.275,0.0198,1.9073,-0.275,0.028,1.8875,0.275,0,1.8875,0.275,0.028,1.8875,0.275,0.0198,1.9073,-0.275,0,1.8875,-0.275,0.028,1.8875,-0.275,0.0198,1.8677,0.275,0,1.8875,0.275,0.0198,1.8677,0.275,0.028,1.8875,-0.275,0,1.8875,-0.275,0.0198,1.8677,-0.275,0,1.8595,0.275,0,1.8875,0.275,0,1.8595,0.275,0.0198,1.8677,-0.275,0,2.1408,-0.275,-0.0198,2.149,0.275,-0.0198,2.149,0.275,0,2.1408,-0.275,-0.0198,2.149,-0.275,-0.028,2.1688,0.275,-0.028,2.1688,0.275,-0.0198,2.149,-0.275,-0.028,2.1688,-0.275,-0.0198,2.1886,0.275,-0.0198,2.1886,0.275,-0.028,2.1688,-0.275,-0.0198,2.1886,-0.275,0,2.1968,0.275,0,2.1968,0.275,-0.0198,2.1886,-0.275,0,2.1968,-0.275,0.0198,2.1886,0.275,0.0198,2.1886,0.275,0,2.1968,-0.275,0.0198,2.1886,-0.275,0.028,2.1688,0.275,0.028,2.1688,0.275,0.0198,2.1886,-0.275,0.028,2.1688,-0.275,0.0198,2.149,0.275,0.0198,2.149,0.275,0.028,2.1688,-0.275,0.0198,2.149,-0.275,0,2.1408,0.275,0,2.1408,0.275,0.0198,2.149,-0.275,0,2.1688,-0.275,0,2.1408,-0.275,-0.0198,2.149,0.275,0,2.1688,0.275,-0.0198,2.149,0.275,0,2.1408,-0.275,0,2.1688,-0.275,-0.0198,2.149,-0.275,-0.028,2.1688,0.275,0,2.1688,0.275,-0.028,2.1688,0.275,-0.0198,2.149,-0.275,0,2.1688,-0.275,-0.028,2.1688,-0.275,-0.0198,2.1886,0.275,0,2.1688,0.275,-0.0198,2.1886,0.275,-0.028,2.1688,-0.275,0,2.1688,-0.275,-0.0198,2.1886,-0.275,0,2.1968,0.275,0,2.1688,0.275,0,2.1968,0.275,-0.0198,2.1886,-0.275,0,2.1688,-0.275,0,2.1968,-0.275,0.0198,2.1886,0.275,0,2.1688,0.275,0.0198,2.1886,0.275,0,2.1968,-0.275,0,2.1688,-0.275,0.0198,2.1886,-0.275,0.028,2.1688,0.275,0,2.1688,0.275,0.028,2.1688,0.275,0.0198,2.1886,-0.275,0,2.1688,-0.275,0.028,2.1688,-0.275,0.0198,2.149,0.275,0,2.1688,0.275,0.0198,2.149,0.275,0.028,2.1688,-0.275,0,2.1688,-0.275,0.0198,2.149,-0.275,0,2.1408,0.275,0,2.1688,0.275,0,2.1408,0.275,0.0198,2.149,-0.275,0,2.422,-0.275,-0.0198,2.4302,0.275,-0.0198,2.4302,0.275,0,2.422,-0.275,-0.0198,2.4302,-0.275,-0.028,2.45,0.275,-0.028,2.45,0.275,-0.0198,2.4302,-0.275,-0.028,2.45,-0.275,-0.0198,2.4698,0.275,-0.0198,2.4698,0.275,-0.028,2.45,-0.275,-0.0198,2.4698,-0.275,0,2.478,0.275,0,2.478,0.275,-0.0198,2.4698,-0.275,0,2.478,-0.275,0.0198,2.4698,0.275,0.0198,2.4698,0.275,0,2.478,-0.275,0.0198,2.4698,-0.275,0.028,2.45,0.275,0.028,2.45,0.275,0.0198,2.4698,-0.275,0.028,2.45,-0.275,0.0198,2.4302,0.275,0.0198,2.4302,0.275,0.028,2.45,-0.275,0.0198,2.4302,-0.275,0,2.422,0.275,0,2.422,0.275,0.0198,2.4302,-0.275,0,2.45,-0.275,0,2.422,-0.275,-0.0198,2.4302,0.275,0,2.45,0.275,-0.0198,2.4302,0.275,0,2.422,-0.275,0,2.45,-0.275,-0.0198,2.4302,-0.275,-0.028,2.45,0.275,0,2.45,0.275,-0.028,2.45,0.275,-0.0198,2.4302,-0.275,0,2.45,-0.275,-0.028,2.45,-0.275,-0.0198,2.4698,0.275,0,2.45,0.275,-0.0198,2.4698,0.275,-0.028,2.45,-0.275,0,2.45,-0.275,-0.0198,2.4698,-0.275,0,2.478,0.275,0,2.45,0.275,0,2.478,0.275,-0.0198,2.4698,-0.275,0,2.45,-0.275,0,2.478,-0.275,0.0198,2.4698,0.275,0,2.45,0.275,0.0198,2.4698,0.275,0,2.478,-0.275,0,2.45,-0.275,0.0198,2.4698,-0.275,0.028,2.45,0.275,0,2.45,0.275,0.028,2.45,0.275,0.0198,2.4698,-0.275,0,2.45,-0.275,0.028,2.45,-0.275,0.0198,2.4302,0.275,0,2.45,0.275,0.0198,2.4302,0.275,0.028,2.45,-0.275,0,2.45,-0.275,0.0198,2.4302,-0.275,0,2.422,0.275,0,2.45,0.275,0,2.422,0.275,0.0198,2.4302],"indices":[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,104,106,107,108,109,110,108,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,160,162,163,164,165,166,164,166,167,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,248,250,251,252,253,254,252,254,255,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,320,322,323,324,325,326,324,326,327,328,329,330,328,330,331,332,333,334,332,334,335,336,337,338,336,338,339,340,341,342,340,342,343,344,345,346,344,346,347,348,349,350,348,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,400,402,403,404,405,406,404,406,407,408,409,410,408,410,411,412,413,414,412,414,415,416,417,418,416,418,419,420,421,422,420,422,423,424,425,426,424,426,427,428,429,430,428,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,480,482,483,484,485,486,484,486,487,488,489,490,488,490,491,492,493,494,492,494,495,496,497,498,496,498,499,500,501,502,500,502,503,504,505,506,504,506,507,508,509,510,508,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,560,562,563,564,565,566,564,566,567,568,569,570,568,570,571,572,573,574,572,574,575,576,577,578,576,578,579,580,581,582,580,582,583,584,585,586,584,586,587,588,589,590,588,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,640,642,643,644,645,646,644,646,647,648,649,650,648,650,651,652,653,654,652,654,655,656,657,658,656,658,659,660,661,662,660,662,663,664,665,666,664,666,667,668,669,670,668,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719]},{"name":"rubber","color":[0.0667,0.0706,0.0784],"metallic":0,"clearcoat":0,"roughness":0.95,"emissive":0,"alpha":1,"procedural":null,"center":[0,0,0.03],"positions":[-0.325,-0.07,0,-0.225,-0.07,0,-0.225,-0.07,0.06,-0.325,-0.07,0,-0.225,-0.07,0.06,-0.325,-0.07,0.06,-0.225,0.07,0,-0.325,0.07,0,-0.325,0.07,0.06,-0.225,0.07,0,-0.325,0.07,0.06,-0.225,0.07,0.06,-0.325,0.07,0,-0.325,-0.07,0,-0.325,-0.07,0.06,-0.325,0.07,0,-0.325,-0.07,0.06,-0.325,0.07,0.06,-0.225,-0.07,0,-0.225,0.07,0,-0.225,0.07,0.06,-0.225,-0.07,0,-0.225,0.07,0.06,-0.225,-0.07,0.06,-0.325,0.07,0.06,-0.325,-0.07,0.06,-0.225,-0.07,0.06,-0.325,0.07,0.06,-0.225,-0.07,0.06,-0.225,0.07,0.06,-0.325,0.07,0,-0.225,0.07,0,-0.225,-0.07,0,-0.325,0.07,0,-0.225,-0.07,0,-0.325,-0.07,0,0.225,-0.07,0,0.325,-0.07,0,0.325,-0.07,0.06,0.225,-0.07,0,0.325,-0.07,0.06,0.225,-0.07,0.06,0.325,0.07,0,0.225,0.07,0,0.225,0.07,0.06,0.325,0.07,0,0.225,0.07,0.06,0.325,0.07,0.06,0.225,0.07,0,0.225,-0.07,0,0.225,-0.07,0.06,0.225,0.07,0,0.225,-0.07,0.06,0.225,0.07,0.06,0.325,-0.07,0,0.325,0.07,0,0.325,0.07,0.06,0.325,-0.07,0,0.325,0.07,0.06,0.325,-0.07,0.06,0.225,0.07,0.06,0.225,-0.07,0.06,0.325,-0.07,0.06,0.225,0.07,0.06,0.325,-0.07,0.06,0.325,0.07,0.06,0.225,0.07,0,0.325,0.07,0,0.325,-0.07,0,0.225,0.07,0,0.325,-0.07,0,0.225,-0.07,0],"indices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71]}],"camera_waypoints":[],"sub_animations":[],"animation":null}""")

# ---------------------------------------------------------------- cleanup
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.curves, bpy.data.images):
    for block in list(coll):
        try:
            if block.users == 0:
                coll.remove(block)
        except Exception:
            pass

scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0
scene.frame_start = 1
scene.frame_end = max(2, int(round(DATA["duration"] * DATA["fps"])))
scene.render.fps = DATA["fps"]
scene.render.resolution_x = DATA["resolution"]
scene.render.resolution_y = DATA["resolution"]
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = '//blender-forge-render/frame_'
scene.render.film_transparent = False
try:
    scene.render.engine = 'BLENDER_EEVEE_NEXT'
except Exception:
    try:
        scene.render.engine = 'BLENDER_EEVEE'
    except Exception:
        pass
try:
    scene.eevee.taa_render_samples = 64
except Exception:
    pass

# ---------------------------------------------------------------- materials
def set_input(bsdf, name, value):
    if bsdf is None:
        return
    if name in bsdf.inputs:
        try:
            bsdf.inputs[name].default_value = value
        except Exception:
            pass

def set_input_any(bsdf, names, value):
    for name in names:
        if name in bsdf.inputs:
            try:
                bsdf.inputs[name].default_value = value
                return True
            except Exception:
                pass
    return False

def add_procedural(mat, bsdf, kind, rgb):
    """Add a small procedural node network for Material Lab presets."""
    if bsdf is None or not kind:
        return
    nt = mat.node_tree
    if nt is None:
        return
    nodes = nt.nodes
    links = nt.links

    def clamp01(v):
        return max(0.0, min(1.0, v))

    def tint(k):
        return (clamp01(rgb[0] * k), clamp01(rgb[1] * k), clamp01(rgb[2] * k))

    def make_ramp(colors):
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.location = (-420, 240)
        ramp.color_ramp.interpolation = 'EASE'
        elements = ramp.color_ramp.elements
        for i, (pos, color) in enumerate(colors):
            if i == 0:
                el = elements[0]
            elif i == 1:
                el = elements[1]
            else:
                el = elements.new(pos)
            el.position = pos
            el.color = (clamp01(color[0]), clamp01(color[1]), clamp01(color[2]), 1.0)
        return ramp

    tex = None
    ramp = None
    if kind == 'wood':
        tex = nodes.new("ShaderNodeTexWave")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 2.4)
        set_input(tex, "Distortion", 9.0)
        set_input(tex, "Detail", 3.0)
        set_input(tex, "Detail Scale", 1.4)
        try:
            tex.bands_direction = 'X'
        except Exception:
            pass
        ramp = make_ramp([(0.12, tint(0.42)), (0.55, tint(1.05)), (0.88, tint(0.62))])
    elif kind == 'marble':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 3.6)
        set_input(tex, "Detail", 7.0)
        set_input(tex, "Roughness", 0.55)
        ramp = make_ramp([(0.18, tint(0.55)), (0.48, (0.96, 0.95, 0.92)), (0.76, tint(0.72))])
    elif kind == 'rust':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 12.0)
        set_input(tex, "Detail", 6.0)
        set_input(tex, "Roughness", 0.75)
        ramp = make_ramp([(0.16, tint(0.32)), (0.50, tint(1.15)), (0.82, (0.86, 0.36, 0.12))])
    elif kind == 'concrete':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 16.0)
        set_input(tex, "Detail", 4.0)
        set_input(tex, "Roughness", 0.8)
        ramp = make_ramp([(0.20, tint(0.55)), (0.55, tint(1.05)), (0.85, tint(0.78))])
    elif kind == 'carbon':
        tex = nodes.new("ShaderNodeTexChecker")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 48.0)
        try:
            tex.inputs["Color1"].default_value = (0.035, 0.038, 0.045, 1.0)
            tex.inputs["Color2"].default_value = (0.12, 0.13, 0.15, 1.0)
        except Exception:
            pass
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.location = (-420, 240)
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (0.035, 0.038, 0.045, 1.0)
        ramp.color_ramp.elements[1].position = 1.0
        ramp.color_ramp.elements[1].color = (0.12, 0.13, 0.15, 1.0)
    elif kind == 'holo':
        tex = nodes.new("ShaderNodeLayerWeight")
        tex.location = (-780, 240)
        set_input(tex, "Blend", 0.35)
        ramp = make_ramp([
            (0.05, (0.12, 0.02, 0.32)),
            (0.30, (0.62, 0.10, 0.85)),
            (0.52, (0.08, 0.72, 0.95)),
            (0.72, (0.30, 0.95, 0.45)),
            (0.90, (1.00, 0.72, 0.18)),
            (0.98, (1.00, 0.25, 0.55))
        ])
    elif kind == 'ice':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 5.0)
        set_input(tex, "Detail", 5.0)
        ramp = make_ramp([(0.10, (0.18, 0.48, 0.72)), (0.55, (0.62, 0.88, 1.0)), (0.90, (0.94, 0.99, 1.0))])
        set_input_any(bsdf, ["Transmission Weight", "Transmission"], 0.35)
    elif kind == 'lava':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 8.0)
        set_input(tex, "Detail", 6.0)
        set_input(tex, "Roughness", 0.7)
        ramp = make_ramp([
            (0.10, (0.015, 0.010, 0.010)),
            (0.42, (0.18, 0.025, 0.010)),
            (0.66, (0.95, 0.22, 0.02)),
            (0.86, (1.0, 0.62, 0.05))
        ])
    elif kind == 'glass':
        set_input_any(bsdf, ["Transmission Weight", "Transmission"], 0.92)
        set_input(bsdf, "Roughness", 0.04)
        set_input(bsdf, "IOR", 1.45)

    if tex is not None and ramp is not None:
        out_name = "Fac"
        if kind == 'holo':
            out_name = "Facing"
        elif kind == 'carbon':
            out_name = "Fac"
        try:
            links.new(tex.outputs[out_name], ramp.inputs["Fac"])
        except Exception:
            pass
        try:
            links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        except Exception:
            pass
        if kind in ('wood', 'marble', 'rust', 'concrete', 'lava'):
            bump = nodes.new("ShaderNodeBump")
            bump.location = (-160, -120)
            set_input(bump, "Strength", 0.28 if kind != 'marble' else 0.12)
            set_input(bump, "Distance", 0.02)
            try:
                links.new(tex.outputs[out_name], bump.inputs["Height"])
                links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
            except Exception:
                pass
        if kind == 'lava':
            try:
                if "Emission Color" in bsdf.inputs:
                    links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
                elif "Emission" in bsdf.inputs:
                    links.new(ramp.outputs["Color"], bsdf.inputs["Emission"])
            except Exception:
                pass

def make_material(key, m):
    mat = bpy.data.materials.new(name="BF_" + key)
    mat.use_nodes = True
    mat.use_backface_culling = False
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF") if nt else None
    if bsdf is None and nt:
        for n in nt.nodes:
            if n.type == 'BSDF_PRINCIPLED':
                bsdf = n
                break
    if bsdf is not None:
        r, g, b = m["color"]
        set_input(bsdf, "Base Color", (r, g, b, 1.0))
        set_input(bsdf, "Metallic", m["metallic"])
        set_input(bsdf, "Roughness", m["roughness"])
        if m.get("clearcoat"):
            set_input_any(bsdf, ["Clearcoat", "Coat Weight"], m["clearcoat"])
            set_input_any(bsdf, ["Clearcoat Roughness", "Coat Roughness"], 0.12)
        if m["alpha"] < 1.0:
            set_input(bsdf, "Alpha", m["alpha"])
            try:
                mat.blend_method = 'BLEND'
            except Exception:
                pass
            try:
                mat.surface_render_method = 'DITHERED'
            except Exception:
                pass
        if m["emissive"]:
            if "Emission Color" in bsdf.inputs:
                set_input(bsdf, "Emission Color", (r, g, b, 1.0))
            elif "Emission" in bsdf.inputs:
                set_input(bsdf, "Emission", (r, g, b, 1.0))
            set_input(bsdf, "Emission Strength", m["emissive"])
        add_procedural(mat, bsdf, m.get("procedural"), (r, g, b))
    return mat

# ---------------------------------------------------------------- model
anim_root = bpy.data.objects.new("BlenderForge_AnimRoot", None)
bpy.context.collection.objects.link(anim_root)
root = bpy.data.objects.new("BlenderForge_Root", None)
bpy.context.collection.objects.link(root)
root.parent = anim_root
for g in DATA["groups"]:
    verts = [(g["positions"][i], g["positions"][i + 1], g["positions"][i + 2]) for i in range(0, len(g["positions"]), 3)]
    faces = [(g["indices"][i], g["indices"][i + 1], g["indices"][i + 2]) for i in range(0, len(g["indices"]), 3)]
    mesh = bpy.data.meshes.new("BF_" + g["name"])
    mesh.from_pydata(verts, [], faces)
    mesh.validate(verbose=False)
    mesh.update()
    obj = bpy.data.objects.new("BF_" + g["name"], mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = root
    obj.data.materials.append(make_material(g["name"], g))

b = DATA["bounds"]
minz = b["min"][2] - 0.002
ground_mesh = bpy.data.meshes.new("BF_Ground")
ground_mesh.from_pydata([(-14, -14, minz), (14, -14, minz), (14, 14, minz), (-14, 14, minz)], [], [(0, 1, 2, 3)])
ground_mesh.validate(verbose=False)
ground_mesh.update()
ground = bpy.data.objects.new("BF_Ground", ground_mesh)
bpy.context.collection.objects.link(ground)
ground.data.materials.append(make_material("ground", {"color": [0.035, 0.045, 0.065], "metallic": 0.0, "roughness": 0.92, "emissive": 0.0, "alpha": 1.0}))

# ---------------------------------------------------------------- world + lights
world = bpy.data.worlds.get("World") or bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background") if world.node_tree else None
if bg:
    bg.inputs[0].default_value = (0.012, 0.018, 0.032, 1.0)
    bg.inputs[1].default_value = 0.45
# Gradient sky world (BF_SkyRamp): ground -> horizon -> zenith so chrome/glass reflect a sky.
try:
    wn = world.node_tree.nodes
    wl = world.node_tree.links
    tc = wn.new("ShaderNodeTexCoord"); tc.name = "BF_SkyCoord"; tc.location = (-820, 0)
    sep = wn.new("ShaderNodeSeparateXYZ"); sep.name = "BF_SkySep"; sep.location = (-640, 0)
    mr = wn.new("ShaderNodeMapRange"); mr.name = "BF_SkyRange"; mr.location = (-460, 0)
    mr.inputs["From Min"].default_value = -1.0
    mr.inputs["From Max"].default_value = 1.0
    mr.inputs["To Min"].default_value = 0.0
    mr.inputs["To Max"].default_value = 1.0
    ramp = wn.new("ShaderNodeValToRGB"); ramp.name = "BF_SkyRamp"; ramp.location = (-260, 0)
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.030, 0.026, 0.022, 1.0)
    ramp.color_ramp.elements[1].position = 1.0
    ramp.color_ramp.elements[1].color = (0.045, 0.085, 0.180, 1.0)
    mid = ramp.color_ramp.elements.new(0.5)
    mid.color = (0.110, 0.150, 0.210, 1.0)
    wl.new(tc.outputs["Normal"], sep.inputs["Vector"])
    wl.new(sep.outputs["Z"], mr.inputs["Value"])
    wl.new(mr.outputs["Result"], ramp.inputs["Fac"])
    wl.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs[1].default_value = 0.85
except Exception:
    pass

center = b["center"]
S = max(b["size"]) if max(b["size"]) > 0.01 else 1.0
light_target = bpy.data.objects.new("BF_LightTarget", None)
bpy.context.collection.objects.link(light_target)
light_target.location = center

def add_area(name, loc, energy, size, color):
    data = bpy.data.lights.new(name, type='AREA')
    data.energy = energy
    data.shape = 'DISK'
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    con = obj.constraints.new(type='TRACK_TO')
    con.target = light_target
    con.track_axis = 'TRACK_NEGATIVE_Z'
    con.up_axis = 'UP_Y'
    return obj

add_area("BF_Key", (center[0] + S * 1.8, center[1] - S * 2.0, center[2] + S * 1.9), 900.0, S * 4.0, (1.0, 0.92, 0.82))
add_area("BF_Fill", (center[0] - S * 2.3, center[1] - S * 1.4, center[2] + S * 1.2), 420.0, S * 5.0, (0.65, 0.78, 1.0))
add_area("BF_Rim", (center[0] + S * 0.4, center[1] + S * 2.6, center[2] + S * 2.2), 650.0, S * 4.0, (1.0, 0.72, 0.45))

sun_data = bpy.data.lights.new("BF_Sun", type='SUN')
sun_data.energy = 2.4
sun_data.angle = math.radians(8)
sun = bpy.data.objects.new("BF_Sun", sun_data)
bpy.context.collection.objects.link(sun)
sun.rotation_euler = (math.radians(52), 0, math.radians(38))

# ---------------------------------------------------------------- camera + animation
cam_data = bpy.data.cameras.new("BF_Camera")
cam = bpy.data.objects.new("BF_Camera", cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam
cam.data.lens = 50
cam.data.sensor_width = 36
if DATA["camera"] == 'isometric':
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = S * 2.3

cam_target = bpy.data.objects.new("BF_CameraTarget", None)
bpy.context.collection.objects.link(cam_target)
con = cam.constraints.new(type='TRACK_TO')
con.target = cam_target
con.track_axis = 'TRACK_NEGATIVE_Z'
con.up_axis = 'UP_Y'

cx, cy, cz = center[0], center[1], center[2]
preset = DATA["camera"]

def camera_path(t):
    t = max(0.0, min(1.0, t))
    if preset == 'turntable':
        return (cx + S * 1.15, cy - S * 1.45, cz + S * 0.70), (cx, cy, cz + S * 0.08)
    if preset == 'dolly':
        k = 1.0 + 0.72 * (1.0 - math.sin(t * math.pi * 0.5))
        return (cx + S * 1.10 * k, cy - S * 1.55 * k, cz + S * 0.55 * k), (cx, cy, cz)
    if preset == 'crane':
        h = 0.25 + 1.15 * (0.5 - 0.5 * math.cos(t * math.pi))
        return (cx + S * 1.35, cy - S * 1.70, cz + S * h), (cx, cy, cz)
    if preset == 'flythrough':
        x = cx - S * 1.55 + t * S * 3.10
        return (x, cy - S * 1.25, cz + S * 0.16), (cx, cy, cz + S * 0.08)
    if preset == 'tracking':
        x = cx - S * 1.25 + t * S * 2.50
        return (x, cy - S * 1.75, cz + S * 0.48), (cx, cy, cz)
    if preset == 'top':
        return (cx, cy - 0.001, cz + S * 2.45), (cx, cy, cz)
    if preset == 'isometric':
        return (cx + S * 1.85, cy - S * 1.85, cz + S * 1.85), (cx, cy, cz)
    if preset == 'static':
        return (cx + S * 1.30, cy - S * 1.65, cz + S * 0.72), (cx, cy, cz)
    # orbit
    a = t * math.tau
    return (cx + math.cos(a) * S * 1.70, cy + math.sin(a) * S * 1.70, cz + S * 0.36), (cx, cy, cz)

n = scene.frame_end
frames = list(range(1, n + 1, max(1, n // 24)))
if frames[-1] != n:
    frames.append(n)

if preset == 'turntable':
    for f in frames:
        t = (f - 1) / max(1, n - 1)
        root.rotation_euler[2] = t * math.tau
        root.keyframe_insert(data_path="rotation_euler", index=2, frame=f)
else:
    first_p, first_look = camera_path(0.0)
    cam.location = first_p
    cam_target.location = first_look
    if preset not in ('static', 'top', 'isometric'):
        for f in frames:
            t = (f - 1) / max(1, n - 1)
            p, look = camera_path(t)
            cam.location = p
            cam_target.location = look
            cam.keyframe_insert(data_path="location", frame=f)
            cam_target.keyframe_insert(data_path="location", frame=f)

try:
    for obj in (cam, cam_target, root):
        ad = obj.animation_data
        if not ad or not ad.action:
            continue
        for fc in ad.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR' if preset in ('flythrough', 'tracking') else 'BEZIER'
except Exception:
    pass

# ---------------------------------------------------------------- camera waypoints
waypoints = DATA.get("camera_waypoints") or []
if len(waypoints) >= 2:
    if cam.animation_data:
        cam.animation_data_clear()
    if cam_target.animation_data:
        cam_target.animation_data_clear()
    for i, wp in enumerate(waypoints):
        f = 1 + int(round(wp["t"] * max(1, scene.frame_end - 1)))
        cam.location = wp["pos"]
        cam_target.location = wp["target"]
        cam.keyframe_insert(data_path="location", frame=f)
        cam_target.keyframe_insert(data_path="location", frame=f)
    if cam.animation_data and cam.animation_data.action:
        cam.animation_data.action.name = "BF_CameraWaypoints"

# ---------------------------------------------------------------- model animation
anim = DATA.get("animation")
if anim and anim.get("keys"):
    for key in anim["keys"]:
        f = 1 + int(round(key["t"] * max(1, scene.frame_end - 1)))
        anim_root.location = key["translation"]
        anim_root.rotation_euler = key["rotation"]
        anim_root.scale = key["scale"]
        anim_root.keyframe_insert(data_path="location", frame=f)
        anim_root.keyframe_insert(data_path="rotation_euler", frame=f)
        anim_root.keyframe_insert(data_path="scale", frame=f)
    if anim_root.animation_data and anim_root.animation_data.action:
        anim_root.animation_data.action.name = "BF_" + anim["name"]
        interp = anim.get("interpolation", "BEZIER")
        for fc in anim_root.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR' if interp == 'LINEAR' else 'BEZIER'

# ---------------------------------------------------------------- sub animations
sub_anims = DATA.get("sub_animations") or []
for sa in sub_anims:
    target_name = "BF_" + sa["target"]
    obj = bpy.data.objects.get(target_name)
    if obj is None:
        for cand in bpy.data.objects:
            if cand.name.lower() == target_name.lower():
                obj = cand
                break
    if obj is None:
        continue
    center = None
    for g in DATA["groups"]:
        if g["name"] == sa["target"]:
            center = g.get("center")
            break
    pivot = bpy.data.objects.new("BF_Sub_" + sa["target"], None)
    bpy.context.collection.objects.link(pivot)
    pivot.parent = root
    if center:
        pivot.location = center
    obj.parent = pivot
    obj.matrix_parent_inverse = pivot.matrix_world.inverted()
    motion = sa.get("motion", "spin")
    speed = float(sa.get("speed") or 1.0)
    amp = float(sa.get("amplitude") or 0.3)
    for f in frames:
        t = (f - 1) / max(1, n - 1)
        if motion in ("spin", "rotate"):
            pivot.rotation_euler[2] = t * math.tau * speed
            pivot.keyframe_insert(data_path="rotation_euler", index=2, frame=f)
        elif motion == "wave":
            pivot.rotation_euler[0] = math.sin(t * math.tau * 2 * speed) * amp
            pivot.keyframe_insert(data_path="rotation_euler", index=0, frame=f)
        elif motion == "pulse":
            s = 1.0 + amp * math.sin(t * math.tau * 2 * speed)
            pivot.scale = (s, s, s)
            pivot.keyframe_insert(data_path="scale", frame=f)
        elif motion == "bob" and center:
            pivot.location = (center[0], center[1], center[2] + math.sin(t * math.tau * 2 * speed) * amp)
            pivot.keyframe_insert(data_path="location", frame=f)
    if pivot.animation_data and pivot.animation_data.action:
        pivot.animation_data.action.name = "BF_Sub_" + sa["target"]

# ---------------------------------------------------------------- notes
notes = bpy.data.texts.new("README_BlenderForge")
notes.write("Blender Forge 5.0.0-beta\n")
notes.write("Model: " + DATA["name"] + "\n")
notes.write("Triangles: " + str(DATA.get("triangles", 0)) + "\n")
notes.write("Camera: " + preset + " (" + str(DATA["duration"]) + "s @ " + str(DATA["fps"]) + " fps)\n")
if anim:
    notes.write("Animation: " + anim["name"] + " (" + str(anim["duration"]) + "s, " + str(len(anim["keys"])) + " keys, " + ("loop" if anim.get("loop") else "one-shot") + ")\n")
if len(waypoints) >= 2:
    notes.write("Camera waypoints: " + str(len(waypoints)) + " custom keys (BF_CameraWaypoints)\n")
if sub_anims:
    notes.write("Sub animations: " + ", ".join([sa["target"] + ":" + sa["motion"] for sa in sub_anims]) + "\n")
notes.write("\n")
notes.write("Play the timeline to see the camera move.\n")
notes.write("Render > Render Animation writes PNG frames to //blender-forge-render/.\n")
notes.write("Switch the camera preset by regenerating from the Blender Forge plugin.\n")

scene.frame_set(1)
bpy.context.view_layer.update()
print("Blender Forge: built " + DATA["name"] + " with " + str(DATA.get("triangles", 0)) + " triangles")
