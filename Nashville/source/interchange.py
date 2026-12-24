"""Build exchange models from the saved Blender studies. Does not alter .blend files."""
import bpy as b, sys, os, json, struct, gzip
from pathlib import Path
from mathutils import Vector, Matrix
root=Path(__file__).resolve().parent.parent
output=root/'exchange'
output.mkdir(exist_ok=True)
args=sys.argv[sys.argv.index('--')+1:]
def export(study):
    city=study[0].isdigit()
    scale=2.7 if city else 1.0
    b.ops.wm.open_mainfile(filepath=str(root/'studies'/(study+'.blend')),load_ui=False)
    s=b.context.scene
    s.unit_settings.system='METRIC'
    groups=list(s.collection.children)
    for ob in list(s.objects):
        if ob.type not in {'MESH','FONT'}:b.data.objects.remove(ob,do_unlink=True)
    for col in groups:
        children=list(col.objects)
        if not children:continue
        parent=b.data.objects.new(col.name,None)
        s.collection.objects.link(parent)
        parent.empty_display_type='PLAIN_AXES'
        parent['section']=col.name
        for ob in children:ob.parent=parent
        parent.scale=(scale,scale,scale)
    # Portable PBR versions of the paint colors use flat tints.
    for mat in b.data.materials:
        if not mat.node_tree:continue
        node=mat.node_tree.nodes.get('Principled BSDF')
        if not node:continue
        for link in list(node.inputs['Normal'].links):mat.node_tree.links.remove(link)
    if city:
        with gzip.open(root/'art'/('model-'+study[:4]+'.gz'),'rb') as archive:
            h=json.loads(archive.read(int.from_bytes(archive.read(4),'little')))
        for name,points in h['sites'].items():
            lo=Vector([min(p[j] for p in points) for j in range(3)])
            hi=Vector([max(p[j] for p in points) for j in range(3)])
            obj=b.data.objects.new('Visit_'+name,None)
            obj.empty_display_type='CUBE'
            s.collection.objects.link(obj)
            obj.location=(lo+hi)*(.5*scale)
            obj.scale=(hi-lo)*(.5*scale)
            obj['location_id']=name
            obj['half_extent_meters']=list(obj.scale)
    path=output/(study+'.glb')
    b.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_apply=True,export_yup=True,
        export_extras=True,export_cameras=False,export_lights=False,export_animations=False,export_texcoords=False)
    raw=path.read_bytes()
    assert raw[:4]==b'glTF' and len(raw)==int.from_bytes(raw[8:12],'little')
    report=json.loads(raw[20:20+int.from_bytes(raw[12:16],'little')])
    print('EXPORT',study,len(report['meshes']),len(report['materials']),len(raw))
    if city:
        markers=[n for n in report['nodes'] if n.get('name','').startswith('Visit_')]
        assert len(markers)==19,len(markers)
def validate(file):
    b.ops.wm.read_factory_settings(use_empty=True)
    b.ops.import_scene.gltf(filepath=str(file))
    meshes=[o for o in b.context.scene.objects if o.type=='MESH']
    xyz=[o.matrix_world@Vector(q) for o in meshes for q in o.bound_box]
    size=[round(max(v[i] for v in xyz)-min(v[i] for v in xyz),2) for i in range(3)]
    n=sum(len(o.data.polygons) for o in meshes)
    print('CHECKED',file.stem,size,n,'triangles')
    if file.stem[0].isdigit():assert 160<size[0]<170 and n>200000
    else:assert 6<size[0]<9 and n>500
for name in args:
    export(name)
    validate(output/(name+'.glb'))

