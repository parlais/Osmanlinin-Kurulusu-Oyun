"""Blender 4.3 ile gerçek GLB iskeletlerini, hareketleri ve renk atlaslarını sına.

blender -b --factory-startup --python-exit-code 1 -P blender_dogrula.py -- GLB [ayse ali ...]
Kimlik verilmezse dizindeki tüm GLB dosyaları sınanır. Varsa GLB'nin yanındaki
dizin.json ile de karşılaştırılır. Hiçbir dosya kaydedilmez.
"""
import argparse
import gc
import json
import math
from pathlib import Path
import struct
import sys

import bpy
import numpy as np


def check(ok, message):
    if not ok:
        raise ValueError(message)


def expected(path, index):
    # Bağımsız GLB klasöründe de eylem adlarını ve süreleri kaynaktan oku.
    with path.open('rb') as source:
        magic, version, _, size, kind = struct.unpack('<4sIII4s', source.read(20))
        check((magic, version, kind) == (b'glTF', 2, b'JSON'), 'GLB 2.0 başlığı bozuk')
        doc = json.loads(source.read(size))
    clips = {a['name']: max(doc['accessors'][s['input']]['max'][0] for s in a['samplers'])
             for a in doc['animations']}
    check(len(clips) == len(doc['animations']) == 4 and {'idle', 'walk', 'run'} <= clips.keys(),
          'Dört farklı hareket bekleniyor')
    color_size = 1024 if path.stem == 'ali' else 2048
    if index is not None:
        meta = index[path.stem]
        check(meta['joints'] == 78 and meta['colorSize'] == color_size, 'Dizin ve model farklı')
        declared = {c['id']: c['duration'] for c in meta['clips']}
        check(len(meta['clips']) == 4 and declared.keys() == clips.keys() and
              all(abs(v - declared[k]) < 1e-5 for k, v in clips.items()), 'Dizin süreleri farklı')
    return clips, color_size


def color_texture(mesh, side):
    check(mesh.data.uv_layers.active and len(mesh.data.materials) == 1, 'UV veya malzeme eksik')
    mat = mesh.data.materials[0]
    check(mat and mat.use_nodes, 'Düğüm malzemesi eksik')
    output, = [n for n in mat.node_tree.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output]
    shader = output.inputs['Surface'].links[0].from_node
    check(shader.type == 'BSDF_PRINCIPLED', 'PBR yüzeyi bağlı değil')
    tex = shader.inputs['Base Color'].links[0].from_node
    check(tex.type == 'TEX_IMAGE', 'Temel renk resmi bağlı değil')
    img = tex.image
    check(img and tuple(img.size) == (side, side) and img.has_data and img.packed_file
          and img.colorspace_settings.name == 'sRGB', f'Gömülü {side} × {side} sRGB atlası okunamadı')


def positions(scene, mesh, frame):
    # Kaynak köşeleri değil, kemiklerin o anda değiştirdiği ağı ölç.
    scene.frame_set(math.floor(frame), subframe=frame % 1)
    data = mesh.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    xyz = np.empty(len(data.vertices) * 3, dtype=np.float32)
    data.vertices.foreach_get('co', xyz)
    check(np.isfinite(xyz).all(), 'Geçersiz köşe koordinatı')
    return xyz.reshape(-1, 3)


def measure(scene, mesh, rig, action, clip, duration):
    start, end = action.frame_range
    seconds = (end - start) * scene.render.fps_base / scene.render.fps
    check(seconds > 0 and abs(seconds - duration) < 1e-4, f'{clip} süresi hatalı ({seconds} sn)')
    check(any(f.data_path.startswith('pose.bones[') and len(f.keyframe_points) > 1
              for f in action.fcurves), f'{clip} kemik anahtarları eksik')
    rig.animation_data.action = action
    samples = np.stack([positions(scene, mesh, start + (end - start) * phase)
                        for phase in (0, .17, .36, .55, .74, .93)])
    delta = samples[1:] - samples[0]
    peak = np.linalg.norm(delta, axis=2).max()
    check(peak > .0005, f'{clip} ağı hareket ettirmiyor')
    return samples, f'{clip} {seconds:.3f} sn / {peak * 1000:.1f} mm'


def validate(path, index):
    clips, side = expected(path, index)
    scene = bpy.context.scene
    scene.render.fps, scene.render.fps_base = 30, 1.0
    result = bpy.ops.import_scene.gltf(filepath=str(path), disable_bone_shape=True,
                                       import_pack_images=True)
    check('FINISHED' in result, 'Blender içe aktaramadı')
    rigs = [o for o in scene.objects if o.type == 'ARMATURE']
    meshes = [o for o in scene.objects if o.type == 'MESH']
    check(len(rigs) == len(meshes) == 1, 'Tek iskelet ve tek ağ bekleniyor')
    rig, mesh = rigs[0], meshes[0]
    check(len(rig.data.bones) == len(rig.pose.bones) == 78, '78 kemik bekleniyor')
    check(mesh.find_armature() == rig and any(m.type == 'ARMATURE' and m.object == rig
          and m.show_viewport for m in mesh.modifiers), 'İskelet ağa bağlanmamış')
    color_texture(mesh, side)

    anim = rig.animation_data
    anim.use_nla = False
    actions = {track.name: strip.action for track in anim.nla_tracks for strip in track.strips}
    check(actions.keys() == clips.keys() and len(bpy.data.actions) == len(set(actions.values())) == 4,
          'İskeletin dört ayrı Blender eylemi bulunamadı')
    poses, details = [], []
    for clip, duration in clips.items():
        samples, summary = measure(scene, mesh, rig, actions[clip], clip, duration)
        check(all(not np.allclose(samples, old, atol=1e-5, rtol=0) for old in poses),
              f'{clip} başka bir eylemle aynı pozları üretiyor')
        poses.append(samples)
        details.append(summary)
    print(f'OK {path.stem} · 78 kemik · {side} px · ' + ' · '.join(details), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, help='GLB dizini')
    parser.add_argument('ids', nargs='*', help='İsteğe bağlı kişi kimlikleri')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
    folder = args.folder.resolve()
    paths = {p.stem: p for p in sorted(folder.glob('*.glb'))}
    ids = args.ids or list(paths)
    check(ids and len(set(ids)) == len(ids) and set(ids) <= paths.keys(),
          'GLB bulunamadı veya kimlikler eksik / yinelenmiş')
    catalog = folder.parent / 'dizin.json'
    index = json.loads(catalog.read_bytes()) if catalog.exists() else None
    if index is not None and not args.ids:
        check(paths.keys() == index.keys(), 'GLB ve dizin.json kapsamı farklı')
    print(f'Blender {bpy.app.version_string} · {len(ids)} model · Klip süresi / en büyük köşe hareketi')
    failed = []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for key in ids:
        try:
            validate(paths[key], index)
        except Exception as exc:
            print(f'HATA {key} · {type(exc).__name__} · {exc}', flush=True)
            failed.append(key)
        finally:
            # Görüntüler, ağlar ve eylemler sonraki kişiye taşınmasın.
            bpy.ops.wm.read_factory_settings(use_empty=True)
            gc.collect()
    check(not failed, 'Başarısız modeller ' + ', '.join(failed))
    print(f'Geçti · {len(ids)} model · {len(ids) * 4} eylem · {len(ids) * 24} poz', flush=True)


if __name__ == '__main__':
    main()
