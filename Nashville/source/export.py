"""Bake the parcel models for the optional offline WebGL preview.
Coordinates are stored in Blender Z-up space at 1/800 unit precision."""
import numpy as np, gzip, struct
def export_scene():
    begin('Car')
    car(0,0,c=red)
    begin('Van')
    car(0,0,c=cream,kind='van')
    begin('Coach')
    car(0,0,c=teal,kind='bus')
    begin('Truck')
    car(0,0,c=ochre,kind='truck')
    begin('Patron')
    person(0,0,hat=cream)
    begin('Guest')
    person(0,0)
    finish()
    b.context.view_layer.update()
    deps=b.context.evaluated_depsgraph_get()
    colors={}
    def palette(m):
        if m in colors:return colors[m][0]
        code=0
        if m.name.startswith('Neon'):code=3
        if m.name in ('Incandescent','Shade','Occupied','Fluorescent'):code=2 if m.name!='Incandescent' else 3
        if m.name in foliage:code=4
        if m.name=='River':code=5
        if m.name=='Asphalt':code=6
        if m.name=='Black lacquer':code=1
        colors[m]=[len(colors),code,*[round(min(q,1)*65535) for q in m.diffuse_color[:3]]]
        return colors[m][0]
    meta=[];chunks=[]
    for key,col in collections.items():
        coords=[];indices=[];sz=0
        for orig in col.objects:
            if orig.type not in ('FONT','MESH'):continue
            obj=orig.evaluated_get(deps)
            me=obj.to_mesh()
            me.calc_loop_triangles()
            n=len(me.loop_triangles)
            if n:
                points=np.empty(len(me.vertices)*3,np.float32)
                me.vertices.foreach_get('co',points)
                m=np.array(obj.matrix_world)
                v=points.reshape((-1,3))@m[:3,:3].T+m[:3,3]
                q=np.empty(n*3,np.int32)
                me.loop_triangles.foreach_get('vertices',q)
                codes=np.empty(n,np.int32)
                me.loop_triangles.foreach_get('material_index',codes)
                pal=np.array([palette(mat) for mat in me.materials])
                coords.append((v,q,np.repeat(pal[codes],3)))
            obj.to_mesh_clear()
        if not coords: continue
        vv=np.vstack([np.column_stack((np.rint(v[q]*800),p)) for v,q,p in coords]).astype('<i2')
        # Keep the first-use order to preserve cache locality on the GPU.
        _,i,inv=np.unique(vv.view('V8').reshape(-1),return_index=True,return_inverse=True)
        order=np.argsort(i)
        remap=np.empty(len(order),np.uint32)
        remap[order]=np.arange(len(order))
        vertices=vv[i[order]]
        faces=remap[inv.flatten()]
        meta.append([key,len(vertices),len(faces)])
        chunks.extend([vertices.tobytes(),faces.tobytes()])
    lookup={k:[list(p) for p in corners] for k,(corners,_,_) in sites.items()}
    lights=[[*(round(k,3) for k in ob.location),round(ob.data.energy,2),*(round(k,4) for k in ob.data.color)] for ob in s.objects if ob.type=='LIGHT' and ob.data.type=='POINT']
    header=json.dumps(dict(groups=meta,palette=list(colors.values()),sites=lookup,lights=lights),ensure_ascii=True).encode()
    header+=b' '*((-len(header))%4)
    body=struct.pack('<I',len(header))+header+b''.join(chunks)
    print('World:',len(body),'bytes,',sum(g[2]//3 for g in meta),'triangles')
    with gzip.open(art/('model-'+str(year)+'.gz'),'wb',compresslevel=6) as out:out.write(body)
export_scene()
