import json
def rd(o,n):
    a=o.data.color_attributes[n];c=np.empty(len(a.data)*4,np.float32);a.data.foreach_get('color',c);return c.reshape(-1,4)
def finish(V,na,nb,path,extra=(),doors=()):
    al=np.concatenate([rd(o,na)[:,:3].max(1) for o in V]);bl=np.concatenate([rd(o,nb)[:,:3].mean(1) for o in V]);Ka=float(np.percentile(al,99.3));Kb=float(np.percentile(bl,99.3));print('SCALE',na,Ka,nb,Kb)
    json.dump({'a':Ka,'b':Kb},open(path+'.json','w'))
    for o in V:
        A=np.clip(rd(o,na)[:,:3]/Ka,0,1)**.5;Bq=np.clip(rd(o,nb)[:,:3].mean(1)/Kb,0,1)**.5;c=np.concatenate([A,Bq[:,None]],1).astype(np.float32)
        for a in list(o.data.color_attributes):o.data.color_attributes.remove(a)
        q=o.data.color_attributes.new(name='COL',type='FLOAT_COLOR',domain='POINT');q.data.foreach_set('color',c.ravel());o.data.color_attributes.active_color=q;o.data.color_attributes.render_color_index=0
    keep=set(V)|set(extra)
    for o in list(bpy.data.objects):
        if o not in keep and o.type!='EMPTY':bpy.data.objects.remove(o)
    for o in keep:o.hide_render=False;o.hide_set(False)
    # join what shares a material (doors and props stay apart)
    gr={}
    for o in V:
        if o.parent is None:gr.setdefault(o.data.materials[0].name if o.data.materials[0] else '-',[]).append(o)
    for k,l in gr.items():
        if len(l)>1:
            bpy.ops.object.select_all(action='DESELECT')
            for o in l:
                o.select_set(True)
                for i,u in enumerate(o.data.uv_layers):
                    if u.active_render:u.name='UVMap'
            bpy.context.view_layer.objects.active=l[0];bpy.ops.object.join()
            l[0].name='S_'+k
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_yup=True,export_apply=False,export_animations=False,export_cameras=False,export_lights=False,export_extras=False,export_image_format='AUTO')
