"""Rebuild the registered Tesla exterior upgrades from the packed CC BY meshes.
Run blender -b --factory-startup --python tools/exterior15.py
Source attribution and transformations are documented in LICENCES.txt.
The original vertex order and occlusion samples stay paired, even at hard seams.
"""
import json
import struct
import zlib
from collections import defaultdict
from math import cos, sin, tau
from pathlib import Path

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree

WEB = Path(__file__).resolve().parents[1] / "web"
ASSETS = WEB / "assets"
DATA = json.loads((WEB / "tesla12-data.js").read_text().split("Object.assign(carMeshData11,")[1].strip().rstrip(");"))


def unit(a):
    return a / np.maximum(1e-10, np.linalg.norm(a, axis=1, keepdims=True))


def dot(a, b):
    return (a * b).sum(axis=1)


def total(i, data, count):
    return np.column_stack([np.bincount(i, x, minlength=count) for x in data.T])


def fair_panels(v, normal, tri):
    # Reconnect coincident positions for smoothing, but preserve bevels and seams
    # by limiting normal diffusion to a cone around each authored normal.
    xyz, inv = np.unique(v, axis=0, return_inverse=True)
    inv = inv.ravel()
    f = inv[tri]
    p, q, r = xyz[f].transpose(1, 0, 2)
    raw = np.cross(q - p, r - p)
    area = np.linalg.norm(raw, axis=1)
    fn = unit(raw)
    ids = f.ravel()
    size = len(xyz)
    weights = np.minimum(area, .004)**.74
    weighted = total(ids, np.repeat(fn * weights[:, None], 3, axis=0), size)
    geom = unit(weighted)
    a, b = np.concatenate((ids, np.roll(f, 1, axis=1).ravel())), np.concatenate((np.roll(f, 1, axis=1).ravel(), ids))
    edge = xyz[b] - xyz[a]
    length = np.linalg.norm(edge, axis=1)
    bend = np.maximum(0, dot(geom[a], geom[b]))
    w = bend**40 * np.minimum(1, length / .015) / (1 + (length / .095)**4)
    d = np.bincount(a, w, minlength=size)[:, None].clip(.0001)
    # A bounded movement in the normal direction takes out decimator ripples.
    # Tangential vertices and panel cut lines must not drift into adjacent parts.
    pts = xyz.copy()
    for _ in range(2):
        delta = total(a, (pts[b] - pts[a]) * w[:, None], size) / d
        pts += geom * np.clip(dot(delta, geom), -.0012, .0012)[:, None] * .38
    avg = geom
    for _ in range(3):
        avg = unit(avg + total(a, avg[b] * w[:, None], size) / d)
    mix = np.clip((dot(avg[inv], normal) - .82) * 9, 0, .95)[:, None]
    return pts[inv], unit(normal * (1-mix) + avg[inv] * mix)


def glazing(v, normal, tri, tag, name):
    # A robust quadratic through each outward-facing sheet removes the reflected
    # zig-zag on the steep glass bevels. Fit both sides as one symmetric surface.
    s = np.where(v[:, 0] < 0, -1, 1)
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]
    side = (x > (.49 if tag == 'model-y-2021' else .58)) & (z > -.83) & (z < 1.60)
    if name == 'glass.1':
        side[:] = False
    elif name == 'glass_body':
        side &= (x > .735 - .39 * (y - 1) - .075) & (y < 1.497)
    front = (z < -.18) & ~side
    back = (z > .96) & ~side
    result = normal.copy()
    for sel, u, t, height in ((side, y, z, x), (front, x, z, y), (back, x, z, y),
                              (~(side | front | back), x, z, y)):
        if sel.sum() < 12:
            continue
        m = np.stack([np.ones_like(u), u, t, u*u, u*t, t*t], axis=1)[sel]
        if sel is not side:
            m[:, [1, 4]] = 0
        w = np.ones((len(m), 1))
        for _ in range(4):
            coef = np.linalg.lstsq(m*w, height[sel]*w[:, 0], rcond=None)[0]
            w = 1/(1+((m@coef-height[sel])/.012)**2)[:, None]
        du = -(coef[1] + 2*coef[3]*u[sel] + coef[4]*t[sel])
        dt = -(coef[2] + coef[4]*u[sel] + 2*coef[5]*t[sel])
        n = unit(np.column_stack([s[sel], du, dt] if sel is side else [s[sel]*du, np.ones_like(du), dt]))
        result[sel] = n * np.where(dot(n, normal[sel]) < -.2, -1, 1)[:, None]
    return v, result


class Parts:
    def __init__(self):
        self.data = defaultdict(lambda: ([], []))

    def patch(self, key, rows, flip=False, wrap=False):
        verts, faces = self.data[key]
        start, steps = len(verts), len(rows[0])
        verts.extend(tuple(p) for row in rows for p in row)
        for i in range(len(rows)-1+int(wrap)):
            for j in range(steps-1):
                a, b = start + i*steps+j, start + ((i+1) % len(rows))*steps+j
                f = (a, b, b+1, a+1)
                faces.append(f[::-1] if flip else f)

    def mesh(self, name):
        # Blender computes split loop normals before triangulation. Preserve the
        # polished faces of machined spokes and the curved shoulder of the tyre.
        v, f = self.data[name]
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(v, [], f)
        mesh.update()
        mesh.set_sharp_from_angle(angle=.64)
        mesh.calc_loop_triangles()
        corners = np.empty((len(mesh.loops), 3), dtype=np.float32)
        mesh.corner_normals.foreach_get("vector", corners.ravel())
        indices = np.empty(len(mesh.loops), np.int32)
        mesh.loops.foreach_get("vertex_index", indices)
        loops = np.empty((len(mesh.loop_triangles), 3), np.int32)
        mesh.loop_triangles.foreach_get("loops", loops.ravel())
        coords = np.array(v)[indices]
        rows = np.column_stack([coords * 12000, corners * 32760])
        attrs, remap = np.unique(np.rint(rows).astype('<i2'), axis=0, return_inverse=True)
        idx = remap.ravel()[loops]
        assert len(attrs) < 65536 and np.isfinite(rows).all() and np.abs(rows).max() < 32768
        bpy.data.meshes.remove(mesh)
        return attrs, idx.astype('<u2')


def wheel(parts, tag):
    # Metres. Local axle +X points outwards. All four hubs share one mesh.
    R, rim, width, count, sweep = {
        'model-y-2021': (.370, .259, .131, 10, .145),
        'model3': (.339, .246, .123, 10, .073),
        'models': (.366, .272, .129, 10, .015)
    }[tag]

    def revolve(key, profile, segments=80, y=0, z=0):
        rows = [[(x, y+r*cos(a), z+r*sin(a)) for x, r in profile]
                for a in np.arange(segments)*tau/segments]
        parts.patch(key, rows, flip=True, wrap=True)

    # Tyre cross-section with raised bead, shoulder, tread channels and inner wall.
    shoulder = [(width-.011, rim-.006), (width-.003, rim+.006),
                (width-.001, rim+.012), (width, rim+.014), (width-.001, rim+.016),
                (width+.002, rim+.028), (width+.003, R-.043),
                (width, R-.027), (width-.007, R-.014), (width-.018, R-.005),
                (width-.032, R-.001)]
    tread = [(c+x, R-h) for c in (.068, .024, -.024, -.068)
             for x, h in ((.004, 0), (.002, .005), (-.002, .005), (-.004, 0))]
    revolve('rubber', shoulder + tread + [(-x, r) for x, r in shoulder[::-1]])
    revolve('alloy', [(-width+.008, rim), (-width+.008, rim-.011),
                      (width-.018, rim-.011), (width-.007, rim-.015),
                      (width-.003, rim-.014), (width-.002, rim-.006),
                      (width-.005, rim), (width-.013, rim+.002)])
    # Diamond cut lip, dished barrel and a recessed centre boss.
    revolve('bright', [(width-.002, rim-.009), (width-.001, rim-.007), (width-.002, rim-.004)])
    revolve('alloy', [(width-.046, .003), (width-.045, .032), (width-.042, .037),
                      (width-.043, .071), (width-.048, .078), (width-.088, .078)], 48)
    revolve('alloy', [(width-.039, .0001), (width-.040, .028), (width-.042, .032),
                      (width-.05, .033)], 32)
    for i in range(count):
        # Swept turbine blades on the Y, narrower paired spokes on the sedans.
        a = i*tau/count
        base = .057
        if tag == 'models':
            a += (-1)**i * .106
        rows = []
        for t, depth, half in [(0, .046, .018), (.18, .026, .016), (.51, .014, .016),
                               (.86, .008, .019), (1, .007, .027)]:
            if tag == 'model-y-2021':
                half *= 1 + .83*t
            r = base + (rim-.006-base)*t
            angle = a + sweep*(1-(1-t)**2)
            profile = [(-.050, -half), (-.005, -half), (0, -half+.004),
                       (-.001, half*.20), (-.007, half-.003), (-.013, half),
                       (-.050, half), (-.050, -half)]
            rows.append([(width-depth+x, r*cos(angle)-z*sin(angle), r*sin(angle)+z*cos(angle))
                         for x, z in profile])
        parts.patch('alloy', rows)
    for i in range(5):
        a = tau*(i+.48)/5
        revolve('bright', [(width-.038, .001), (width-.038, .008),
                           (width-.04, .010), (width-.05, .010)], 6, .054*cos(a), .054*sin(a))
    # Small centre cap T with a curved crown.
    x = width-.038
    parts.patch('bright', [[(x, .015-.004*u*u, .022*u), (x, .019-.004*u*u, .022*u)]
                           for u in np.linspace(-1, 1, 9)], flip=True)
    parts.patch('bright', [[(x, y, -z), (x, y, z)] for y, z in
                           ((-.022, .0004), (.005, .004), (.009, .014), (.012, .016))])
    if tag == 'models':
        revolve('bright', [(.05, .001), (.05, .185), (.047, .189), (.022, .189)])


def roof(parts, body):
    # The previous rectangular samples clipped the window corners and left
    # daylight above the roof rails. Intersect the actual rails at each station.
    v, _, tri = body
    p = v[tri]
    p = p[(p.mean(1)[:, 1] > 1.31) & (p.mean(1)[:, 0] > .4)]
    rows = []
    for z in np.linspace(-.32, 1.401, 61):
        section = p[(p[:, :, 2].min(1) <= z) & (p[:, :, 2].max(1) >= z)]
        a, b = section.reshape(-1, 3), np.roll(section, 1, axis=1).reshape(-1, 3)
        mask = (a[:, 2] < z) & (b[:, 2] >= z)
        a, b = a[mask], b[mask]
        q = a + (b-a)*((z-a[:, 2])/(b[:, 2]-a[:, 2]))[:, None]
        x, y, _ = q[np.argmax(q[:, 1])]
        crown = .030 + .004*(z-.3)**2
        rows.append([((x+.005)*u, y + crown*(1-u*u)+.001, z) for u in np.linspace(-1, 1, 37)])
    parts.patch('roof', rows)
    # Concealed dark seal below both transverse joints.
    for index in (0, -1):
        parts.patch('seal', [[(x, y-.001, z), (x, y-.048, z)] for x, y, z in rows[index]])


def optics(parts, source, tag, tail):
    # Trace the curved shields in a local oblique projection. Each light pipe
    # follows the actual lens, including the wrap around the front fender.
    v, _, f = source
    x, y, z = v[f].mean(axis=1).T
    selected = ((x > (.49 if tag == 'models' else .26)) & (z > 1.60) & (y > .70) & (y < 1.08)
                if tail else (z < -1.6) & (x > .4) & (y > .55))
    f = f[selected]
    tree = BVHTree.FromPolygons(v.tolist(), f.tolist(), all_triangles=True)
    ref = 2.25 if tail else -2.25
    axis = np.array([.55, .07, 1] if tail else [.45, .65, -1])
    points = v[np.unique(f)]
    proj = points[:, :2] - ((points[:, 2]-ref)/axis[2])[:, None]*axis[:2]
    u0, h0 = proj.min(axis=0)
    u1, h1 = proj.max(axis=0)
    if tag == 'models' and tail:
        u0 = .51

    def trace(u, h):
        origin = np.array([u, h, ref]) + axis*.9
        hit = tree.ray_cast(origin, -axis)[0]
        return np.asarray(hit) if hit is not None else None

    samples = []
    for u in np.linspace(u0+.014, u1-.014, 61):
        valid = [h for h in np.arange(h0, h1, .003) if trace(u, h) is not None]
        if len(valid) >= 10:
            samples.append((u, valid[0], valid[-1]))

    def strip(name, start, end, height, width, lift):
        rows = []
        last = None
        for u, low, high in samples:
            t = (u-u0)/(u1-u0)
            if not start < t < end:
                continue
            h = low + (high-low)*height(t)
            radius = min(width, (high-low)*.12) * min(1, .45+min(t-start, end-t)*14)
            row = []
            for offset, depth in ((-1, 0), (-.66, .002), (.66, .002), (1, 0)):
                hit = trace(u, h+radius*offset)
                if hit is None:
                    break
                row.append(hit + axis*(lift+depth))
            if len(row) == 4:
                if last is not None and np.linalg.norm(row[1]-last) > .052:
                    if len(rows) > 1:
                        parts.patch(name, rows, flip=not tail)
                    rows = []
                rows.append(row)
                last = row[1]
        if len(rows) > 1:
            parts.patch(name, rows, flip=not tail)

    if tail:
        strip('stop', .035, .96, lambda t: .79-.29*np.exp(-((t-.05)/.11)**2), .010, .0035)
        strip('stop', .13, .80, lambda t: .20+.14*np.exp(-((t-.22)/.13)**2), .008, .003)
        strip('reverse', .16, .64, lambda t: .51, .004, .003)
    else:
        strip('drl', .045, .965, lambda t: .68+.16*t, .010, .0035)
        strip('edge', .075, .76, lambda t: .19+.08*t, .005, .003)
        # Recessed appearance from concentric curved reflector and lens rings.
        u, low, high = samples[len(samples)//2]
        h = low + .455*(high-low)
        for key, rings in [('edge', ((.032, .004), (.036, .008), (.043, .003))),
                           ('projector', ((.0002, .014), (.021, .011), (.033, .005)))]:
            rows = []
            for a in np.arange(32)*tau/32:
                row = []
                for r, d in rings:
                    hit = trace(u+r*cos(a), h+r*(sin(a)+.46*cos(a)))
                    if hit is not None:
                        row.append(hit+axis*d)
                if len(row) == len(rings):
                    rows.append(row)
            if len(rows) == 32:
                parts.patch(key, rows, wrap=True)


def intake_s(parts):
    # Pair of recessed cooling ducts in the empty lower bumper openings.
    def band(key, lower, upper, depth):
        rows = []
        for u in np.linspace(0, 1, 18):
            x = .512+.383*u
            z = -2.407+.205*u*u
            rows.append([(x, h + u*.033, z+depth) for h in (lower, upper)])
        parts.patch(key, rows, flip=True)
    band('duct', .194, .359, .035)
    for i in range(4):
        band('edge' if i == 2 else 'duct', .218+i*.03, .226+i*.03, .014)


def build(tag, meta):
    raw = zlib.decompress((ASSETS / f'car11-{tag}.mesh').read_bytes())
    meshes = {}
    for entry in meta['parts']:
        if entry['wheel']:
            continue
        off, nv, ni = entry['off'], entry['nv'], entry['ni']
        q = np.frombuffer(raw, '<i2', count=nv*8, offset=off).reshape(-1, 8)
        f = np.frombuffer(raw, '<u4', count=ni, offset=off+nv*16).reshape(-1, 3)
        meshes[entry['mat']] = (q[:, :3]/4096, q[:, 3:6]/32760, f)
    parts = Parts()
    wheel(parts, tag)
    if tag == 'model-y-2021':
        roof(parts, meshes['body'])
    if tag == 'models':
        intake_s(parts)
    optical = {'model-y-2021': 'glass_lights', 'model3': 'tembus_red.0', 'models': 'Box001__0'}
    for rear in [False, True]:
        optics(parts, meshes[optical[tag]], tag, rear)
    # Each entry: name length, name, vertex and index counts, then packed data.
    # ni == 0 denotes an in-place correction to a specific original object.
    out = bytearray()

    def header(name, nv, ni):
        out.extend(struct.pack('<B', len(name)) + name.encode('ascii') + struct.pack('<II', nv, ni))

    for name, (v, n, f) in meshes.items():
        if name in ('glass_body', 'glass.0', 'glass.1', 'vidre'):
            v2, n2 = glazing(v, n, f, tag, name)
        elif name in ('body', 'primary', 'metalic', 'metalic_2', 'metalic_3'):
            v2, n2 = fair_panels(v, n, f)
        else:
            continue
        header(name, len(v), 0)
        out.extend(np.rint(n2*32760).astype('<i2').tobytes())
        out.extend(np.rint((v2-v)*65536).clip(-127, 127).astype('i1').tobytes())
    for name in parts.data:
        attrs, idx = parts.mesh(name)
        header(name, len(attrs), idx.size)
        out.extend(attrs.tobytes())
        out.extend(idx.tobytes())
        print(name, len(attrs), len(idx))
    packed = zlib.compress(out, 9)
    (ASSETS / f'exterior15-{tag}.mesh').write_bytes(packed)
    print(tag, len(packed), 'bytes', flush=True)


for tag, meta in DATA.items():
    build(tag, meta)
