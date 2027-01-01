"""Fabrique `src/assets/models/human-moves.bin` : les mouvements du jeune homme (ADR 0022), captés sur de vraies personnes.

Source : CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), version BVH de Bruce Hahne (cgspeed), libre d'usage, y compris
commercial ; citation demandée, reprise dans `src/utils/credits.ts`. Fichiers `data/NNN/NNN_MM.bvh` de github.com/una-dinosauria/cmu-mocap.
Usage : python -I bake_moves.py DOSSIER_BVH ARTICULATIONS SORTIE [dossier de numpy]
"""
import json
import struct
import sys

if len(sys.argv) > 4:
    sys.path.append(sys.argv[4])
import numpy as np

BVH, RIG, OUT = sys.argv[1:4]
FPS = 30
# nom : prise, première et dernière image, images par seconde de la prise, puis : boucle (images de raccord), au sol tout du long.
CLIPS = {
    'idle': ('82_08', 160, 1000, 120, 60, True),
    'walk': ('07_01', 40, 190, 120, 16, True),
    'run': ('09_01', 20, 120, 120, 16, False),
    'stop': ('16_57', 45, 250, 120, 0, True),
    'jump': ('16_03', 105, 330, 120, 0, False),
    'leap': ('49_04', 84, 250, 120, 0, False),
    'cartwheel': ('49_06', 110, 440, 120, 0, False),
    'flip': ('88_01', 6, 165, 60, 0, False),
    'spin': ('75_08', 215, 400, 60, 0, False),
    'hang': ('43_02', 270, 560, 120, 24, False),
    'sit': ('14_29', 2150, 2520, 120, 40, False),
    'fall': ('82_02', 1200, 1290, 120, 0, False),
    'land': ('82_02', 1288, 1530, 120, 0, True),
    'rise': ('111_06', 1168, 1390, 120, 0, True),
    'pickup': ('69_70', 236, 512, 120, 0, True),
    'talk': ('19_08', 90, 2060, 120, 60, True),
    'laugh': ('13_14', 120, 900, 120, 60, True),
}
PARENTS = [-1, 0, 1, 2, 3, 2, 5, 6, 0, 8, 9, 10, 2, 12, 13, 0, 15, 16, 17]
SOURCE = ['Hips', 'LowerBack', 'Spine1', 'Neck', 'Head']
for s in ('Left', 'Right'):
    SOURCE += [s + n for n in ('Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase')]
rig = np.array(json.load(open(RIG)))


def load(path):
    head, motion = open(path, encoding='latin1').read().split('MOTION')
    joints, stack, current = [], [], None
    for line in head.splitlines():
        p = line.split()
        if not p:
            continue
        if p[0] in ('ROOT', 'JOINT'):
            joints.append({'name': p[1], 'parent': stack[-1] if stack else -1, 'channels': []})
            current = len(joints) - 1
        elif p[0] == 'End':
            current = None
        elif p[0] == '{':
            stack.append(current)
        elif p[0] == '}':
            stack.pop()
        elif p[0] == 'OFFSET' and stack[-1] is not None:
            joints[stack[-1]]['offset'] = np.array([float(x) for x in p[1:4]])
        elif p[0] == 'CHANNELS':
            joints[stack[-1]]['channels'] = p[2:]
    rows = motion.strip().splitlines()[2:]
    return joints, np.array([[float(x) for x in r.split()] for r in rows if r.strip()])


def about(axis, degrees):
    a = np.radians(degrees)
    c, s, o, i = np.cos(a), np.sin(a), np.zeros_like(a), np.ones_like(a)
    m = {'X': [[i, o, o], [o, c, -s], [o, s, c]], 'Y': [[c, o, s], [o, i, o], [-s, o, c]], 'Z': [[c, -s, o], [s, c, o], [o, o, i]]}
    return np.moveaxis(np.array(m[axis]), (0, 1), (1, 2))


def world(joints, data):
    """Rotation et place de chaque articulation, dans le repère du plateau de capture."""
    n, k, turns, places = len(data), 0, [], []
    for j in joints:
        turn = np.broadcast_to(np.eye(3), (n, 3, 3))
        place = np.broadcast_to(j['offset'], (n, 3)).copy()
        for channel in j['channels']:
            value, k = data[:, k], k + 1
            if channel.endswith('position'):
                place[:, 'XYZ'.index(channel[0])] = value
            else:
                turn = turn @ about(channel[0], value)
        if j['parent'] >= 0:
            q = j['parent']
            place = places[q] + np.einsum('nij,nj->ni', turns[q], place)
            turn = turns[q] @ turn
        turns.append(turn)
        places.append(place)
    return np.stack(turns, 1), np.stack(places, 1)


def align(a, b):
    """La plus petite rotation qui mène `a` sur `b`."""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v, c = np.cross(a, b), a @ b
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


def quaternions(m):
    """Matrices (…, 3, 3) en quaternions x, y, z, w."""
    flat = m.reshape(-1, 3, 3)
    out = np.empty((len(flat), 4))
    t = np.stack([flat[:, 0, 0], flat[:, 1, 1], flat[:, 2, 2], np.trace(flat, axis1=1, axis2=2)], 1)
    for n, (r, best) in enumerate(zip(flat, t.argmax(1))):
        if best == 3:
            q = [r[2, 1] - r[1, 2], r[0, 2] - r[2, 0], r[1, 0] - r[0, 1], 1 + t[n, 3]]
        else:
            i, j, k = best, (best + 1) % 3, (best + 2) % 3
            q = [0.0] * 4
            q[i], q[j], q[k], q[3] = 1 + r[i, i] - r[j, j] - r[k, k], r[j, i] + r[i, j], r[k, i] + r[i, k], r[k, j] - r[j, k]
        out[n] = q / np.linalg.norm(q)
    return out.reshape(*m.shape[:-2], 4)


def slerp(a, b, k):
    d = (a * b).sum(-1, keepdims=True)
    b = np.where(d < 0, -b, b)
    q = a + (b - a) * k
    return q / np.linalg.norm(q, axis=-1, keepdims=True)


def fit_rig(turns, places, names):
    """Rotation de chaque os du jeune homme : celle de l'os capté depuis sa posture en T, après avoir mis le jeune homme en T."""
    at = [names.index(n) for n in SOURCE]
    rest, tee = [np.eye(3)] * len(rig), places[0]
    for first, child in [(a, a + 1) for a in (5, 6, 8, 9, 12, 13, 15, 16)]:
        rest[first] = align(rig[child] - rig[first], tee[at[child]] - tee[at[first]])
    rest[7], rest[14] = rest[6], rest[13]
    return np.stack([turns[:, s] @ turns[0, s].T @ r for s, r in zip(at, rest)], 1)


def soles(turns):
    """Hauteur du point le plus bas des semelles, bassin à sa hauteur debout."""
    place = [np.broadcast_to(rig[0], (len(turns), 3))]
    for i in range(1, len(rig)):
        p = PARENTS[i]
        place.append(place[p] + np.einsum('nij,j->ni', turns[:, p], rig[i] - rig[p]))
    low = []
    for ankle in (10, 17):
        a, b = rig[ankle], rig[ankle + 1]
        for bone, point in ((ankle, [a[0], 0, a[2] - 0.035]), (ankle, [b[0], 0, b[2]]), (ankle + 1, [b[0], 0, b[2] + 0.04])):
            low.append((place[bone] + np.einsum('nij,j->ni', turns[:, bone], np.array(point) - rig[bone]))[:, 1])
    return np.min(low, 0)


def heading(turns, places, names, travels):
    """Angle dont il faut le tourner pour qu'il parte vers +z."""
    if travels:
        d = places[-1, 0] - places[0, 0]
    else:
        side = (places[:12, names.index('LeftUpLeg')] - places[:12, names.index('RightUpLeg')]).mean(0)
        d = np.cross(side, [0, 1, 0])
    return -np.degrees(np.arctan2(d[0], d[2]))


def best_loop(q, a, b, span):
    """Début et fin les plus semblables, pose et vitesse, près de `a` et `b` ; la longueur est un multiple du pas de sortie."""
    def gap(i, j):
        near = [(1 - np.abs((q[i + o] * q[j + o]).sum(-1))).sum() for o in (-4, 0, 4)]
        return sum(near)
    pairs = [(i, j) for i in range(a, a + span, 2) for j in range(b - span, b + 1) if (j - i) % 4 == 0 and i >= 20 and j + 5 < len(q)]
    return min(pairs, key=lambda ij: gap(*ij))


def bake(name, take, a, b, rate, seam, grounded):
    joints, data = load(f'{BVH}/{take}.bvh')
    names = [j['name'] for j in joints]
    data = data[: b + 24]
    turns, places = world(joints, data)
    size = rig[0, 1] / (places[0, 0, 1] - places[0, [names.index('LeftFoot'), names.index('RightFoot')], 1].mean() + 0.05 * np.ptp(places[0, :, 1]))
    ours = fit_rig(turns, places, names)
    travels = name in ('walk', 'run', 'leap', 'stop')
    straight = about('Y', np.array([heading(turns[a:b], places[a:b], names, travels)]))[0]
    ours, root = straight @ ours, places[:, 0] @ straight.T * size
    local = np.stack([ours[:, i] if p < 0 else np.swapaxes(ours[:, p], 1, 2) @ ours[:, i] for i, p in enumerate(PARENTS)], 1)
    q = quaternions(local)
    ground = np.percentile(root[a:b, 1] - rig[0, 1] + soles(ours[a:b]), 8 if name not in ('fall', 'hang', 'sit') else 0)
    lift = np.zeros(len(root)) if grounded else np.maximum(0, root[:, 1] - rig[0, 1] + soles(ours) - ground - 0.012)
    if seam:
        if name in ('walk', 'run'):
            a, b = best_loop(q, a, b, 30 if name == 'run' else 40)
        elif name in ('hang',):
            a, b = best_loop(q, a, b, 60)
        b -= (b - a) % 4
        k = ((np.arange(seam) + 1) / (seam + 1))[:, None]
        k = k * k * (3 - 2 * k)
        shift = root[b] - root[a]
        q[b - seam : b] = slerp(q[b - seam : b], q[a - seam : a], k[:, None])
        root[b - seam : b] = root[b - seam : b] * (1 - k) + (root[a - seam : a] + shift) * k
        lift[b - seam : b] = lift[b - seam : b] * (1 - k[:, 0]) + lift[a - seam : a] * k[:, 0]
    step = rate // FPS
    keep = np.arange(a, b + (0 if seam else 1), step)
    q, moves, lift = q[keep], root[keep][:, [0, 2]] - root[a, [0, 2]], lift[keep]
    # Ce dont il avance d'un tour de boucle à l'autre ; rien pour une boucle sur place.
    turn = (root[b] - root[a])[[0, 2]] if seam and travels else np.zeros(2)
    if seam and not travels:
        moves = moves - np.linspace(0, 1, len(moves))[:, None] * (root[b] - root[a])[[0, 2]]
    air = np.flatnonzero(lift > 0.03)
    info = {'name': name, 'frames': len(q), 'loop': bool(seam), 'turn': [round(float(v), 4) for v in turn], 'takeoff': int(air[0]) if len(air) else 0}
    print(f"{name:10} {take} {a}-{b} {len(q) / FPS:.2f}s avance {moves[-1].round(2)} tour {turn.round(2)} saut {lift.max():.2f} envol {info['takeoff']}")
    sheet = np.concatenate([q.reshape(len(q), -1) * 32767, moves * 8000, lift[:, None] * 8000], 1)
    return info, np.round(sheet).astype('<i2')


baked = [bake(name, *how) for name, how in CLIPS.items()]
header = json.dumps({'fps': FPS, 'clips': [info for info, _ in baked]}, separators=(',', ':')).encode()
header += b' ' * (-(len(header) + 4) % 4)
with open(OUT, 'wb') as f:
    f.write(struct.pack('<I', len(header)) + header + b''.join(sheet.tobytes() for _, sheet in baked))
