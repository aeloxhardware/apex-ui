"""Fabrique `src/assets/models/human-points.bin` : le jeune homme en points que devient l'Assistant (ADR 0022),
et `src/utils/explorer/human/rig.json`, ses articulations dans l'ordre de `BONES`.

Sources, toutes sous CC0 1.0 (MakeHuman) :
  BASE  dossier contenant base.obj, default.mhskel, default_weights.mhw et les cibles `*.target` citées plus bas
        (github.com/makehumancommunity/makehuman, makehuman/data) ;
  PACK  makehuman_system_assets_cc0.zip (files.makehumancommunity.org/asset_packs).
Usage : python -I bake_human.py BASE PACK SORTIE ARTICULATIONS [dossier de numpy, scipy et PIL]
"""
import io
import json
import struct
import sys
import zipfile

if len(sys.argv) > 5:
    sys.path.append(sys.argv[5])
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

BASE, PACK, OUT, RIG = sys.argv[1:5]
pack = zipfile.ZipFile(PACK)
rng = np.random.default_rng(7)
TARGETS = {
    'caucasian-male-young': 1.0,
    'universal-male-young-averagemuscle-averageweight': 1.0,
    'universal-male-young-maxmuscle-averageweight': 0.22,
    'male-young-averagemuscle-averageweight-idealproportions': 0.6,
}
# Os gardés à l'exécution ; les autres sont fondus dans leur plus proche parent gardé.
BONES = ['root', 'spine03', 'spine01', 'neck01', 'head']
for s in 'LR':
    BONES += [f'upperarm01.{s}', f'lowerarm01.{s}', f'wrist.{s}', f'upperleg01.{s}', f'lowerleg01.{s}', f'foot.{s}', f'toe1-1.{s}']
SPACING = 0.0094  # écart entre deux points, en part de sa taille ; réduit sur la tête et les mains
FACE, HANDS = 0.5, 0.66


def parse_obj(text):
    v, vt, groups, group = [], [], {}, 'body'
    for line in text.splitlines():
        part = line.split()
        if not part:
            continue
        if part[0] == 'v':
            v.append([float(x) for x in part[1:4]])
        elif part[0] == 'vt':
            vt.append([float(x) for x in part[1:3]])
        elif part[0] == 'g':
            group = part[1]
        elif part[0] == 'f':
            corner = [(int(c.split('/')[0]) - 1, int(c.split('/')[1]) - 1 if '/' in c and c.split('/')[1] else 0) for c in part[1:]]
            groups.setdefault(group, []).extend((corner[0], corner[i], corner[i + 1]) for i in range(1, len(corner) - 1))
    return np.array(v), np.array(vt or [[0, 0]]), {k: np.array(f) for k, f in groups.items()}


def normals_of(v, tri):
    n = np.zeros_like(v)
    face = np.cross(v[tri[:, 1]] - v[tri[:, 0]], v[tri[:, 2]] - v[tri[:, 0]])
    for k in range(3):
        np.add.at(n, tri[:, k], face)
    return n / np.maximum(1e-9, np.linalg.norm(n, axis=1, keepdims=True))


base_v, base_vt, base_f = parse_obj(open(f'{BASE}/base.obj').read())
for name, share in TARGETS.items():
    for line in open(f'{BASE}/{name}.target', encoding='utf8'):
        part = line.split()
        if part and not line.startswith('#'):
            base_v[int(part[0])] += share * np.array([float(x) for x in part[1:4]])

rig = json.load(open(f'{BASE}/default.mhskel'))
raw = json.load(open(f'{BASE}/default_weights.mhw'))['weights']
joint = lambda name: base_v[rig['joints'][name]].mean(axis=0)
head_of = lambda bone: joint(rig['bones'][bone]['head'])
tail_of = lambda bone: joint(rig['bones'][bone]['tail'])


def turn(axis, angle):
    x, y, z = axis / np.linalg.norm(axis)
    k = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + np.sin(angle) * k + (1 - np.cos(angle)) * k @ k


def relax_fingers():
    """Mains détendues : chaque phalange se plie un peu, davantage vers l'auriculaire."""
    moves = {}
    for side in 'LR':
        index, little = head_of(f'finger2-1.{side}'), head_of(f'finger5-1.{side}')
        reach = tail_of(f'finger3-3.{side}') - head_of(f'finger3-1.{side}')
        palm = np.cross(reach, little - index) * (1 if side == 'L' else -1)
        for finger in range(2, 6):
            chain = np.eye(4)
            for phalanx in range(1, 4):
                bone = f'finger{finger}-{phalanx}.{side}'
                axis = np.cross(tail_of(bone) - head_of(bone), palm)
                m = np.eye(4)
                m[:3, :3] = turn(axis, CURL * (0.2 + 0.07 * finger + 0.07 * phalanx))
                m[:3, 3] = head_of(bone) - m[:3, :3] @ head_of(bone)
                chain = chain @ m
                moves[bone] = chain
    out = base_v.copy()
    for bone, m in moves.items():
        for index, weight in raw.get(bone, []):
            index = int(index)
            out[index] += weight * (m[:3, :3] @ base_v[index] + m[:3, 3] - base_v[index])
    return out


CURL = -0.8


def kept(bone):
    if bone.startswith('toe'):
        return f'toe1-1.{bone[-1]}'
    while bone not in BONES:
        bone = rig['bones'][bone]['parent'] or 'root'
    return bone


weights = np.zeros((len(base_v), len(BONES)))
for bone, list_ in raw.items():
    at = BONES.index(kept(bone))
    for index, weight in list_:
        weights[int(index), at] += weight
joints = [head_of(b).copy() for b in BONES]
base_v = relax_fingers()


def texture(name):
    return np.asarray(Image.open(io.BytesIO(pack.read(name))).convert('RGBA'), dtype=np.float32) / 255


def fit(folder):
    """Un vêtement (.mhclo) posé sur ce corps : chaque sommet suit trois sommets du corps."""
    stem = folder.split('/')[-1]
    lines = pack.read(f'{folder}/{stem}.mhclo').decode('latin1').splitlines()
    scale, refs, hidden, mode = np.ones(3), [], set(), ''
    for line in lines:
        part = line.split()
        if not part or part[0].startswith('#'):
            continue
        if part[0] in ('x_scale', 'y_scale', 'z_scale'):
            axis = 'xyz'.index(part[0][0])
            scale[axis] = abs(base_v[int(part[1])][axis] - base_v[int(part[2])][axis]) / float(part[3])
        elif part[0] in ('verts', 'delete_verts'):
            mode = part[0]
        elif mode == 'verts' and part[0].lstrip('-').isdigit():
            row = [float(x) for x in part]
            refs.append(row[:9] if len(row) >= 9 else [row[0], 0, 0, 1, 0, 0, 0, 0, 0])
        elif mode == 'delete_verts':
            words, i = part, 0
            while i < len(words):
                if i + 2 < len(words) and words[i + 1] == '-':
                    hidden.update(range(int(words[i]), int(words[i + 2]) + 1))
                    i += 3
                else:
                    hidden.add(int(words[i]))
                    i += 1
    refs = np.array(refs)
    index, w = refs[:, :3].astype(int), refs[:, 3:6]
    v = (base_v[index] * w[..., None]).sum(axis=1) + refs[:, 6:9] * scale
    _, vt, groups = parse_obj(pack.read(f'{folder}/{stem}.obj').decode('latin1'))
    skin = (weights[index] * np.clip(w, 0, None)[..., None]).sum(axis=1)
    return v, vt, np.concatenate(list(groups.values())), skin, hidden


def grade(rgb, tint, contrast=1.0):
    grey = rgb.mean(axis=1, keepdims=True)
    return np.clip(np.array(tint) * (grey / max(1e-3, float(np.median(grey)))) ** contrast, 0, 1)


suit = fit('clothes/male_casualsuit06')
shoes = fit('clothes/shoes06')
hair = fit('hair/short02')
hidden = suit[4] | shoes[4]
skin_tri = np.array([t for t in base_f['body'] if not any(c[0] in hidden for c in t)])
height = base_v[:13380, 1].max() - base_v[:13380, 1].min()
suit_waist = joints[BONES.index('root')][1]


def suit_paint(rgb, at):
    """Le t-shirt blanc devient bleu nuit, sans son inscription ; le jean garde sa toile."""
    shirt = (rgb.min(axis=1) > 0.42) & (at[:, 1] > suit_waist - 0.02 * height)
    shirt |= at[:, 1] > suit_waist + 0.1 * height
    out = np.clip(rgb * 1.08, 0, 1)
    grey = np.clip(rgb.mean(axis=1, keepdims=True), 0.72, 1)
    out[shirt] = (np.array([0.34, 0.47, 0.78]) * (grey / 0.9) ** 1.5)[shirt]
    return out


def hair_paint(rgb, _):
    return np.clip(grade(rgb, [0.4, 0.27, 0.17], 1.2), 0.08, 1)


# nom, sommets, uv, triangles, poids, texture, peinture, opacité minimale, écart relatif, bouche-t-il la vue
PARTS = [
    ('skin', base_v, base_vt, skin_tri, weights, texture('skins/young_caucasian_male2/young_lightskinned_male_diffuse2.png'), None, 0, 1, True),
    ('eyes', *fit('eyes/low-poly')[:4], texture('eyes/materials/brown_eye.png'), lambda rgb, _: np.clip(rgb * 1.35, 0.16, 1), 0.5, 0.36, True),
    ('suit', *suit[:4], texture('clothes/male_casualsuit06/male_casualsuit06_diffuse.png'), suit_paint, 0, 1, True),
    ('shoes', *shoes[:4], texture('clothes/shoes06/shoes06_diffuse.png'), None, 0, 0.8, True),
    ('hair', *hair[:4], texture('hair/short02/short02_diffuse.png'), hair_paint, 0.45, 0.55, False),
    ('brows', *fit('eyebrows/eyebrow001')[:4], texture('eyebrows/eyebrow001/eyebrow001.png'), lambda rgb, _: np.full_like(rgb, 1) * [0.42, 0.29, 0.19], 0.4, 0.42, False),
]


def look_up(image, uv):
    h, w = image.shape[:2]
    x = np.clip((uv[:, 0] % 1) * w, 0, w - 1).astype(int)
    y = np.clip((1 - uv[:, 1] % 1) * h, 0, h - 1).astype(int)
    # Moyenne sur l'étendue d'un point, pas un seul pixel.
    r = max(1, w // 700)
    taps = [image[np.clip(y + dy, 0, h - 1), np.clip(x + dx, 0, w - 1)] for dy in (-r, 0, r) for dx in (-r, 0, r)]
    return np.mean(taps, axis=0)


def spread(points, gap):
    """Points à au moins `gap` l'un de l'autre, tirés dans un ordre au hasard."""
    order = rng.permutation(len(points))
    tree = cKDTree(points)
    free = np.ones(len(points), bool)
    keep = []
    for i in order:
        if not free[i]:
            continue
        keep.append(i)
        free[tree.query_ball_point(points[i], gap[i])] = False
    return np.array(keep)


head_at = BONES.index('head')
hands_at = [BONES.index(f'wrist.{s}') for s in 'LR']
rows, solids = [], []
for name, v, vt, tri, skin, image, paint, clear, closeness, blocks in PARTS:
    corner, uv = tri[..., 0], tri[..., 1]
    n = normals_of(v, corner)
    area = np.linalg.norm(np.cross(v[corner[:, 1]] - v[corner[:, 0]], v[corner[:, 2]] - v[corner[:, 0]]), axis=1) / 2
    finest = SPACING * height * closeness * (FACE if name == 'skin' else 1)
    count = min(400000, int(area.sum() / finest**2 * 7))
    pick = rng.choice(len(tri), count, p=area / area.sum())
    a, b = rng.random(count), rng.random(count)
    flip = a + b > 1
    a[flip], b[flip] = 1 - a[flip], 1 - b[flip]
    bary = np.stack([1 - a - b, a, b], axis=1)
    mix = lambda data, index: (data[index[pick]] * bary[..., None]).sum(axis=1)
    at, normal, w = mix(v, corner), mix(n, corner), mix(skin, corner)
    colour = look_up(image, mix(vt, uv))
    solid = colour[:, 3] >= clear
    at, normal, w, colour = at[solid], normal[solid], w[solid], colour[solid]
    tone = colour[:, :3] if paint is None else paint(colour[:, :3], at)
    fine = np.full(len(at), closeness, float)
    if name == 'skin':
        fine = np.where(w[:, head_at] > 0.5, FACE, np.where(w[:, hands_at].sum(axis=1) > 0.4, HANDS, 0.85))
    keep = spread(at, SPACING * height * fine)
    # Les plus serrés sont dessinés un peu plus gros que leur écart ne le voudrait : le visage se lit mieux.
    rows.append((at[keep], normal[keep], tone[keep], w[keep], np.maximum(fine[keep], 0.62)))
    print(name, len(keep), 'points')
    if blocks:
        used, index = np.unique(corner, return_inverse=True)
        solids.append((v[used] - n[used] * 0.0035 * height, skin[used], index.reshape(-1, 3)))

part = np.concatenate([np.full(len(row[0]), i) for i, row in enumerate(rows)])
at, normal, tone, w, fine = [np.concatenate(k) for k in zip(*rows)]
offsets = np.cumsum([0] + [len(s[0]) for s in solids])
solid_v = np.concatenate([s[0] for s in solids])
solid_w = np.concatenate([s[1] for s in solids])
solid_i = np.concatenate([s[2] + o for s, o in zip(solids, offsets)])

# Repère : pieds à 0, taille 1, face vers +z.
floor = min(at[:, 1].min(), solid_v[:, 1].min())
tall = at[:, 1].max() - floor
place = lambda p: (np.asarray(p) - [0, floor, 0]) / tall


def two_bones(w):
    order = np.argsort(-w, axis=1)[:, :2]
    top = np.take_along_axis(w, order, axis=1)
    return order.astype(np.uint8), np.round(255 * top[:, 0] / np.maximum(1e-6, top.sum(axis=1))).astype(np.uint8)


def covered(p, n, reaches):
    """Points qu'une surface recouvre de près (peau sous un vêtement, intérieur de la bouche) : on ne les verrait jamais."""
    tri = solid_v[solid_i]
    centre, e1, e2 = tri.mean(axis=1), tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    out = np.zeros(len(p), bool)
    near = cKDTree(centre).query_ball_point(p + n * reaches[:, None] / 2, reaches * 1.1)
    for i, some in enumerate(near):
        reach = reaches[i]
        if not some:
            continue
        d, start = n[i], p[i] + 0.0012 * height * n[i]
        h = np.cross(d, e2[some])
        det = (e1[some] * h).sum(axis=1)
        det = np.where(np.abs(det) < 1e-12, 1e-12, det)
        s = start - tri[some, 0]
        u, q = (s * h).sum(axis=1) / det, np.cross(s, e1[some])
        v, t = (q @ d) / det, (q * e2[some]).sum(axis=1) / det
        out[i] = np.any((u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0) & (t < reach))
    return out


# La bouche est creuse : on y regarde plus loin.
seen = ~covered(at, normal, height * np.where(w[:, head_at] > 0.5, 0.06, 0.035))
at, normal, tone, w, fine, part = [k[seen] for k in (at, normal, tone, w, fine, part)]
# Le cuir chevelu prend la couleur des cheveux qui le couvrent.
names = [p[0] for p in PARTS]
strands = at[part == names.index('hair')]
far, which = cKDTree(strands).query(at)
scalp = (part == names.index('skin')) & (far < 0.016 * height) & (((strands[which] - at) * normal).sum(axis=1) > 0.35 * far)
tone[scalp] = tone[part == names.index('hair')][which[scalp]] * 0.8
print(int((~seen).sum()), 'points cachés retirés')

shorts = lambda p: np.round(place(p) * 30000).astype('<i2')
points = np.zeros(len(at), dtype=[('at', '<i2', 3), ('bones', 'u1', 2), ('normal', 'i1', 3), ('share', 'u1'), ('tone', 'u1', 3), ('fine', 'u1')])
points['at'], points['normal'] = shorts(at), np.round(normal / np.linalg.norm(normal, axis=1, keepdims=True) * 127)
points['bones'], points['share'] = two_bones(w)
points['tone'], points['fine'] = np.round(tone * 255), np.round(fine * 255)
# Mélangés : on peut n'en dessiner qu'une partie sans trou.
points = points[rng.permutation(len(points))]
solid = np.zeros(len(solid_v), dtype=[('at', '<i2', 3), ('bones', 'u1', 2), ('share', 'u1'), ('pad', 'u1', 3)])
solid['at'] = shorts(solid_v)
solid['bones'], solid['share'] = two_bones(solid_w)
header = json.dumps({
    'points': len(points),
    'solid': len(solid),
    'faces': len(solid_i),
}).encode()
header += b' ' * (-(len(header) + 4) % 4)
assert len(solid) < 65536
with open(OUT, 'wb') as f:
    f.write(struct.pack('<I', len(header)) + header + points.tobytes() + solid.tobytes() + solid_i.astype('<u2').tobytes())
print(len(points), 'points,', len(solid), 'sommets,', len(solid_i), 'triangles,', f.name)
json.dump([np.round(place(j), 5).tolist() for j in joints], open(RIG, 'w'))
