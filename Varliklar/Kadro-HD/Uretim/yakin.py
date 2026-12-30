"""Gerçek modelin başını ve diğer vücut parçalarından ayrılmış iki elini çiz."""
from copy import copy
from pathlib import Path
import argparse
import numpy as np
from cep import path
from sahne import Actor, Camera, show
from PIL import Image


def isolate(actor, xyz, center, h):
    # Bağ pozundaki el, bilek ve manşete küçük bir pay bırak.
    # Dönen kamera eli yandan görürken arkadaki uzuvları ele.
    # Fiziksel model, ana aktör ve asıl üçgen dizisi değişmeden kalır.
    local = np.abs(xyz - center) < h * np.array([.108, .135, .11])
    near = local.all(axis=1) & (xyz[:, 0] * center[0] > 0)
    if actor.skinned:
        # Yandan bakışta geniş etekler de aynı kutuya girebilir.
        tag = 'L_' if center[0] > 0 else 'R_'
        pick = np.array([actor.d.nodes[n].get('name','').startswith(tag)
                         and actor.d.nodes[n]['name'][2:].startswith(
                            ('Hand','Forearm','Thumb','Index','Mid','Ring','Pinky'))
                         for n in actor.d.joints])
        ii = np.flatnonzero(near)
        near[ii] = (actor.weights[ii]*pick[actor.indices[ii]]).sum(1) > .1
    selected = near[actor.idx].any(axis=1)
    if not selected.any():
        raise ValueError('Bilek ve parmaklar çevresinde üçgen bulunamadı.')
    hand = copy(actor)
    hand.idx = np.ascontiguousarray(actor.idx[selected], dtype=np.int32)
    return hand


def dorsal(sign, markers):
    # Ekranın yatay ekseni serçe ve işaret parmağı doğrultusuna paralel.
    # Böylece aynı eli ters taraftan gördüğümüzde uçlar üst üste binmez.
    across = [markers['Index'+n] - markers['Pinky'+n] for n in ('1','2','3')
              if 'Index'+n in markers and 'Pinky'+n in markers]
    if not across:
        return 0.
    x, _, z = np.mean(across, axis=0) * (1 if sign=='R' else -1)
    return float(np.degrees(np.arctan2(-z, x)))


def draw(code, out, side=330, actor=None):
    a = Actor(path(code)) if actor is None else actor
    pose = a.rest
    h = np.ptp(a.base[:, 1])
    eye = np.mean([a.world(pose, s+'_Eye') for s in ('L', 'R')], axis=0)
    head = eye - h * np.array([0., .012, .043])
    sheet = Image.new('RGB', (4*side, 2*side), '#e2dccf')
    mesh = a.skin(pose).copy()
    still = copy(a)
    still.skin = lambda _: mesh
    for k, yaw in enumerate((-68, 0, 40, 82)):
        pic = show(still, pose, Camera(side, side, head, h*.22, yaw, 2, 3.), 2)
        sheet.paste(pic, (side*k, 0))
    for k, sign in enumerate(('R', 'L')):
        wrist = a.world(pose, sign+'_Hand')
        tips = {n[2:]:a.world(pose, n) for n in a.ids if n.startswith(sign+'_')
                and n[2:].startswith(('Index', 'Mid', 'Pinky', 'Ring'))}
        if not tips:
            raise ValueError(code+' için parmak eklemleri bulunamadı.')
        center = wrist + .92*(np.mean(list(tips.values()), axis=0) - wrist)
        hand = isolate(a, mesh[:, :3], center, h)
        keep, idx = np.unique(hand.idx, return_inverse=True)
        compact = np.ascontiguousarray(mesh[keep], dtype=np.float32)
        hand.idx = np.ascontiguousarray(idx.reshape(-1, 3), dtype=np.int32)
        hand.skin = lambda _: compact
        angle = dorsal(sign, tips)
        print(code, sign, 'açı', round(angle, 1), 'üçgen', len(hand.idx), '/', len(a.idx))
        for j, yaw in enumerate((angle, angle + 180)):
            pic = show(hand, pose, Camera(side, side, center, h*.158, yaw, 0, 5), 2)
            sheet.paste(pic, (side*(k+2*j), side))
    sheet.save(out, quality=93)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('tmp', type=Path)
    ap.add_argument('kod', nargs='+')
    args = ap.parse_args()
    for code in args.kod:
        out = args.tmp / code / 'yakin.jpg'
        out.parent.mkdir(exist_ok=True, parents=True)
        draw(code, out)


if __name__ == '__main__':
    main()
