"""Nico Circuit 1.5, original interactive interiors, measured in metres.
From NicoCircuit: blender -b --factory-startup --python tools/dash15.py
The 3D controls remain separate so their pivots and touch targets still work.
"""
import math
import struct
import zlib
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().parents[1] / 'web' / 'assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
sin, cos, pi = math.sin, math.cos, math.pi
parts = []


def panel(name, count, profile):
    """Loft cross-sections. First axis follows the width of the vehicle."""
    verts, faces, coords = [], [], []
    for i in range(count + 1):
        row = profile(i/count)
        n = len(row)
        for j, p in enumerate(row):
            # A proper rotation from Three's Y-up to Blender's Z-up.
            x, y, z = p
            verts.append((x, -z, y))
            coords.append((i/count, j/(n-1)))
            if i and j:
                k = len(verts)-1
                faces.append((k-n-1, k-n, k, k-1))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    mesh.calc_loop_triangles()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(ob)
    parts.append((name, mesh, coords))


def dashboard(kind):
    dolphin = kind == 'd'
    saloon = kind == 's'

    def section(x):
        z = -.874 + .102*(x-.35)**2
        y = -.192+.016*cos(x*3.67)
        bump = math.exp(-(x/.189)**4)
        if saloon:
            # Wrap the brow over a separate, recessed instrument cluster.
            y += .091*bump - .011
            z += .126*bump - .014
        elif dolphin:
            y += .024*cos(5.1*x+.9) - .015
            z += .03*sin(5*x)
        return y, z

    def cap(u):
        x = -.538 + 1.87*u
        y, z = section(x)
        crown = .038 if saloon else .021
        pts = [(x, -.201+(y+.201)*t+crown*sin(pi*t), -1.438+(z+1.393)*t)
               for t in (0, .125, .25, .375, .5, .625, .75, .875, 1)]
        for dy, dz in [(-.004, -.021), (-.009, -.008), (-.018, .003),
                       (-.029, .007), (-.036, .005), (-.041, 0), (-.043, -.015)]:
            pts.append((x, y+dy, z+dz))
        return pts
    panel('grain', 108, cap)

    def lip(u):
        x = -.538+1.87*u
        y, z = section(x)
        if dolphin:
            # Two offset waves run below the four circular outlets.
            ly = -.323+.038*sin(5*x+.22)-.022*math.exp(-((x-.4)/.19)**2)
            z += .03
        elif saloon:
            ly = -.294+.022*cos(4*x)-.038*math.exp(-((x-.4)/.17)**2)
        else:
            ly = y-.069
        return x, y, z, ly

    def recess(u):
        x, y, z, ly = lip(u)
        depth = .028 if dolphin else .009
        return [(x, y-.032, z-.034), (x, y-.051, z-.022),
                (x, (y-.051+ly)*.5, z+depth), (x, ly, z+.004)]
    panel('marine' if dolphin else 'black', 108, recess)

    def fascia(u):
        x, y, z, ly = lip(u)
        h = .078 if dolphin else .059
        return [(x, ly-h*v, z+dz) for v, dz in [
            (-.042, .002), (0, .012), (.095, .018), (.23, .022),
            (.65, .025), (.89, .024), (.975, .022), (1, .018), (1.04, .009)]]
    panel('mist' if dolphin else 'walnut' if saloon else 'oak', 108, fascia)

    def spline(u):
        x, y, z, ly = lip(u)
        ly -= .078 if dolphin else .059
        return [(x, ly+dy, z+dz) for dy, dz in [
            (.003, .014), (.002, .023), (.001, .025), (-.002, .025), (-.004, .022),
            (-.004, .019), (-.015, .001)]]
    panel('aluminium', 108, spline)

    def lower(u):
        x, y, z, ly = lip(u)
        ly -= .078 if dolphin else .059
        return [(x, ly+dy, z+dz) for dy, dz in [
            (.013, -.004), (-.024, .012), (-.052, .014),
            (-.082, .008), (-.132, -.013), (-.21, -.061), (-.308, -.12)]]
    panel('marine' if dolphin else 'grain', 90, lower)

    # Tapered A-post covers with a recessed channel for the glass seal.
    for d, end in [(-1, -.522), (1, 1.291)]:
        def pillar(u):
            x = end - d*(.014+.079*u*u)
            y = -.261 + .729*u
            z = -1.226 + .941*u - .049*sin(pi*u)
            r = .052 + .038*(1-u)**5 + .017*u**6
            return [(x+d*r*cos(a), y+r*.635*sin(a), z-r*.48*sin(a))
                    for a in [j*pi/12 for j in (range(25) if d < 0 else reversed(range(25)))]]
        panel('pillarD' if dolphin else 'pillarS' if saloon else 'pillar', 28, pillar)
        def seal(u):
            row = pillar(u)
            x, y, z = row[12]
            return [(x+d*dx, y+dy, z+dz) for dx, dy, dz in [
                (.015, .022, -.017), (.004, .018, -.01), (-.002, .011, -.006),
                (-.003, .002, 0), (0, -.006, .004), (.007, -.008, .004)]]
        panel('black', 28, seal)


def rim(kind):
    """Soft flattened thumb rests with a continuous oval cross section."""
    def shape(u):
        a = 2*pi*u
        grip = math.exp(-((abs(sin(a))-.35)/.183)**2)
        r = .179 - .004*grip
        def point(b):
            radial = r+(.0198+.004*grip)*cos(b)
            y = radial*sin(a)
            if kind == 'd':
                # Flat lower rim with tangent transitions at its corners.
                y = radial*(.5*(sin(a)-.86+math.sqrt((sin(a)+.86)**2+.0016)))
            return (radial*cos(a), y, .005+.009*cos(2*a)+(.021+.003*grip)*sin(b))
        return [point(j*pi/10) for j in reversed(range(21))]
    panel('rim', 144, shape)


def export(kind):
    verts, triangles = [], []
    for _, m, _ in parts:
        offset = len(verts)
        verts.extend(v.co.copy() for v in m.vertices)
        triangles.extend(tuple(i+offset for i in t.vertices) for t in m.loop_triangles)
    tree = BVHTree.FromPolygons(verts, triangles, all_triangles=True)
    rays = []
    for i in range(24):
        phi = i*2.39996323
        r = math.sqrt((i+.5)/24)
        rays.append(Vector((r*cos(phi), r*sin(phi), math.sqrt(1-r*r))))

    data = bytearray()
    for name, mesh, tex in parts:
        data.extend(struct.pack('<12sHH', name.encode(), len(mesh.vertices), len(mesh.loop_triangles)))
        ao = mesh.color_attributes.new(name='Occlusion', type='BYTE_COLOR', domain='POINT')
        for v, uv in zip(mesh.vertices, tex):
            p, n = v.co, v.normal
            q = n.to_track_quat('Z', 'Y')
            power = 0
            origin = p+n*.00055
            for ray in rays:
                dist = tree.ray_cast(origin, q @ ray, .18)[3]
                if dist is not None:
                    power += 1-dist/.18
            light = max(.22, 1-power*.036)
            ao.data[v.index].color = (light, light, light, 1)
            data.extend(struct.pack('<3h3b3B', *[round(k*16000) for k in (p.x,p.z,-p.y)],
                *[round(k*127) for k in (n.x,n.z,-n.y)], *[round(t*255) for t in uv], round(255*light)))
        for tri in mesh.loop_triangles:
            data.extend(struct.pack('<3H', *tri.vertices))
    dest = OUT / f'dash15-{kind}.mesh'
    dest.write_bytes(zlib.compress(data, 9))
    print(dest, len(triangles), 'triangles,', dest.stat().st_size, 'bytes')
    parts.clear()


for key in ('y', 's', 'd'):
    dashboard(key)
    export(key)
for key in ('s', 'd'):
    rim(key)
    export('rim-'+key)
