"""Consolidate Blender objects by parcel, preserving the original paint and lamp data."""
import bpy as b
from pathlib import Path
import json,sys
base=Path(__file__).resolve().parents[1]
for stem in ['2025-summer-night','1990-summer-sun']:
 year=stem[:4]
 b.ops.wm.open_mainfile(filepath=str(base.parent/'Nashville'/'studies'/(stem+'.blend')),load_ui=False)
 scene=b.context.scene
 mats={}
 lights=[]
 parcels={}
 for i,m in enumerate(list(b.data.materials)):
    if not m.use_nodes:continue
    shader=m.node_tree.nodes.get('Principled BSDF')
    if not shader:continue
    key='Paint%03d'%i
    inputs=shader.inputs
    mats[key]=[m.name,list(inputs['Base Color'].default_value)[:3],inputs['Roughness'].default_value,inputs['Metallic'].default_value,inputs['Emission Strength'].default_value]
    m.name=key
 seen={}
 for key,props in list(mats.items()):
    flat=str(props[1:])
    if flat in seen:
        b.data.materials[key].user_remap(b.data.materials[seen[flat]])
        del mats[key]
    else:seen[flat]=key
 for ob in scene.objects:
    if ob.type=='LIGHT' and ob.data.type=='POINT':lights.append([list(ob.location),list(ob.data.color),ob.data.energy])
 for index,col in enumerate(list(scene.collection.children)):
    children=[ob for ob in col.objects if ob.type in ('MESH','FONT')]
    if not children:continue
    b.ops.object.select_all(action='DESELECT')
    for ob in children:ob.select_set(True)
    b.context.view_layer.objects.active=children[0]
    b.ops.object.convert(target='MESH')
    if len(children)>1:b.ops.object.join()
    ob=b.context.object
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    ob.name='Lot%02d'%index
    ob.data.name=ob.name
    parcels[ob.name]=col.name
    for polygon in ob.data.polygons:polygon.use_smooth=False
    b.ops.object.material_slot_remove_unused()
    ob.scale=(2.7,2.7,2.7)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 b.ops.object.select_all(action='DESELECT')
 for ob in scene.objects:
    if ob.type=='MESH':ob.select_set(True)
 b.ops.export_scene.fbx(filepath=str(base/'SourceArt'/('City'+year+'.fbx')),use_selection=True,object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
 (base/'SourceArt'/(year+'.json')).write_text(json.dumps(dict(lights=lights,materials=mats,parcels=parcels)))
 print('READY',year,len(parcels),len(mats),len(lights))
