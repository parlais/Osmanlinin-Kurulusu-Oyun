import bpy,sys,numpy as np
bpy.context.preferences.filepaths.use_scripts_auto_execute=False
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],use_scripts=False)
want={'bas':(['GEO-head_animation_realistic','GEO-head_animation_realistic.iris.L','GEO-head_animation_realistic.iris.R','GEO-head_animation_realistic.sclera.L','GEO-head_animation_realistic.sclera.R'],2),
 'beden':(['GEO-body_male_realistic','GEO-body_male_realistic.eye.L','GEO-body_male_realistic.eye.R'],1)}
sc=bpy.context.scene
out={}
for k,(names,lv) in want.items():
    for n in names:
        o=bpy.data.objects[n]
        for m in o.modifiers:
            if m.type=='MULTIRES': print(n,'multires',m.total_levels); m.levels=min(lv,m.total_levels); m.show_viewport=True
            else: print(n,m.type,m.show_viewport)
        if o.name not in sc.collection.all_objects: sc.collection.objects.link(o)
        o.hide_viewport=False;o.hide_set(False)
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    for n in names:
        o=bpy.data.objects[n];e=o.evaluated_get(dg);me=e.to_mesh();me.calc_loop_triangles()
        v=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
        M=np.array(o.matrix_world);v=v@M[:3,:3].T+M[:3,3]
        t=np.empty(len(me.loop_triangles)*3,'i');me.loop_triangles.foreach_get('vertices',t)
        tl=np.empty(len(me.loop_triangles)*3,'i');me.loop_triangles.foreach_get('loops',tl)
        uv=np.empty(len(me.loops)*2,'f')
        if me.uv_layers: me.uv_layers[0].data.foreach_get('uv',uv)
        ls=np.empty(len(me.polygons),'i');me.polygons.foreach_get('loop_start',ls);lt=np.empty(len(me.polygons),'i');me.polygons.foreach_get('loop_total',lt);lv_=np.empty(len(me.loops),'i');me.loops.foreach_get('vertex_index',lv_)
        fs=me.attributes.get('.sculpt_face_set'); f=np.zeros(len(me.polygons),'i')
        if fs: fs.data.foreach_get('value',f)
        print(k,n,v.shape,'poly',len(me.polygons),v.min(0).round(3),v.max(0).round(3),'uv',uv.reshape(-1,2).min(0),uv.reshape(-1,2).max(0),'fs',np.unique(f)[:40],[m.name for m in me.materials if m])
        out[k+'|'+n.replace('GEO-','')]=dict(v=v,t=t.reshape(-1,3),tl=tl.reshape(-1,3),uv=uv.reshape(-1,2),ls=ls,lt=lt,lv=lv_,fs=f)
        e.to_mesh_clear()
np.savez('taban.npz',**{f'{a}|{b}':c for a,d in out.items() for b,c in d.items()})
