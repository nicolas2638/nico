"""Steering wheel common to the first-generation Y and 3, dimensions in mm.
Run from NicoCircuit with blender -b --factory-startup --python tools/cabin15.py
The local Z axis points toward the driver. Model in this frame so that rotation
and the 1.3 leather shader both follow the wheel. No external files required.
"""
from pathlib import Path
from math import sin, cos, pi, sqrt, exp, radians
from collections import defaultdict
import struct
import zlib

import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().parents[1] / 'web/assets/cabin15-wheel.mesh'
bpy.ops.wm.read_factory_settings(use_empty=True)
# One draw per finish. Tint and contact shading are packed in the vertex colour.
LEATHER, GRAPHITE, METAL = range(3)
surfaces = defaultdict(list)


def part(name, finish, color, verts, faces):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    mesh.calc_loop_triangles()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(ob)
    surfaces[finish].append((mesh, color))


def loft(name, finish, tint, rows, closed=False):
    """Sweep closed sections, either in a loop or between two solid ends."""
    n = len(rows[0])
    faces = []
    for i in range(len(rows) if closed else len(rows)-1):
        a, b = i*n, (i+1) % len(rows)*n
        for j in range(n):
            k = (j+1) % n
            faces.append((a+j, a+k, b+k, b+j))
    if not closed:
        start = (len(rows)-1)*n
        faces += [list(reversed(range(n))), list(range(start, start+n))]
    part(name, finish, tint, [v for row in rows for v in row], faces)


def smooth(points, count=3):
    """Closed Catmull-Rom outline for the moulded covers."""
    p = list(map(Vector, points))
    for j in range(len(p)):
        a, b, c, d = (p[(j+k) % len(p)] for k in (-1, 0, 1, 2))
        for i in range(count):
            t = i/count
            yield .5*(2*b + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3)


def pad(name, finish, tint, points, profile, side=1, slope=0, count=3):
    # Profile specifies the offsets of the layered bevels from the contour.
    cx = sum(p[0] for p in points)/len(points)
    cy = sum(p[1] for p in points)/len(points)
    contour = list(smooth(points, count)) if count else points
    rows = []
    for sx, sy, height in profile:
        rows.append([(side*(cx+(x-cx)*sx), cy+(y-cy)*sy, height+slope*(x-cx)*sx) for x,y in contour])
    loft(name, finish, tint, rows)


def grip(a, t, offset=0):
    # Oval rim with thumb rests at 10 and 2, modest finger scallops behind.
    c, s = cos(t), sin(t)
    bump = exp(-((sin(a)-.36)/.155)**2)
    inner = max(0, -c)
    radius = 164 + c*(17.5+offset) - inner**2*(10*bump+3*exp(-(sin(a)/.24)**2))
    z = 10 + (20+offset)*s + inner*bump*3 - max(0, -s)**2 * cos(40*a) * .75
    return (radius*cos(a), radius*sin(a), z)


def rim():
    rows = [[grip(2*pi*i/128, 2*pi*j/20) for j in range(20)] for i in range(128)]
    loft('Hand grip', LEATHER, 0x33363a, rows, True)
    # Contrasting lock stitches along the inside seam. Stop at each spoke.
    verts, faces = [], []
    for i in range(180):
        a = i*2*pi/180
        if abs(sin(a)) < .215 or (sin(a)<0 and abs(cos(a))<.17):
            continue
        for sign in (-1, 1):
            first = len(verts)
            for u, t, d in ((-.014, -.013, .12), (.014, -.013, .12), (.014, .013, .12), (-.014, .013, .12), (0, 0, .56)):
                verts.append(grip(a+u, 2.46 + sign*(.064 + 2.4*u + t), d))
            for j in range(4):
                faces.append((first+j, first+(j+1)%4, first+4))
            faces.append((first+3, first+2, first+1, first))
    part('Double stitching', GRAPHITE, 0x777a7b, verts, faces)
    for a in map(radians, (48, 132, 227, 313)):
        loft('Grip seam', LEATHER, 0x1b1b1c,
             [[grip(a+da, 2*pi*j/20, d) for j in range(20)]
              for da,d in ((-.004,-.4), (-.003,.25), (.003,.25), (.004,-.4))])


def spokes():
    # Paired swept struts under the horn pad leave an open lower spoke.
    for side in (-1, 1):
        outer = [(9,-56),(56,-46),(49,-65),(34,-95),(23,-128),(20,-154),(3,-159),
                 (5,-140),(14,-99),(18,-82)]
        pad('Lower strut', GRAPHITE, 0x25272a, outer,
            [(.86,.95,-10), (1,1,-6), (1,1,16), (.97,.99,20), (.79,.93,21)], side)
        inset = [(45,-60),(52,-58),(47,-72),(33,-101),(22,-134),(19,-151),
                 (14,-149),(16,-129),(26,-94)]
        pad('Lower fillet', METAL, 0x868988, inset,
            [(.95,.97,15), (1,1,20), (.97,.99,22), (.86,.96,22.7)], side)
        spoke = [(46,27),(117,26),(139,37),(154,48),(162,37),(165,-21),(151,-46),
                 (132,-38),(109,-30),(62,-44),(43,-40)]
        pad('Leather spoke', LEATHER, 0x303235, spoke,
            [(.86,.81,-24), (.98,.94,-17), (1,1,5), (.98,.98,17), (.89,.78,25), (.64,.53,27)],
            side, -.12)
        trim = [(48,22),(93,22),(132,23),(144,29),(147,25),(138,-12),(135,-26),
                (106,-29),(68,-41),(49,-53)]
        pad('Spoke surround', METAL, 0x828687, trim,
            [(.94,.92,18), (1,1,23), (1,1,27), (.98,.96,28.5), (.91,.89,29)], side, -.13)
        plate = [(49,22),(92,22),(131,23),(141,27),(144,25),(136,-10),(131,-22),
                 (103,-25),(65,-39),(50,-48)]
        pad('Scroll wheel fascia', GRAPHITE, 0x23262a, plate,
            [(.95,.92,25), (1,1,29), (.98,.96,31), (.82,.81,32)], side, -.13)
        controls(side)


def controls(side):
    # A ribbed roller with machined edge rings inside a bevelled dark socket.
    outline = [(89,10),(108,10),(111,7),(111,-7),(108,-10),(89,-10),(86,-7),(86,7)]
    pad('Roller socket', GRAPHITE, 0x101112, outline,
        [(.94,.94,29), (1,1,32.2), (.88,.85,33.2)], side, -.13)
    for xsign in (-1,1):
        x = 98.5 + xsign*17.6
        arrow = [(x-1*xsign,2.4),(x+1.6*xsign,0),(x-1*xsign,-2.4)]
        h = 33-(x-98.5)*.13
        pad('Switch legend', GRAPHITE, 0xc3c4c0, arrow, [(1,1,h-2),(1,1,h)], side, -.13, 0)

    def roll(x, r, a):
        return (side*(98.5+x), sin(a)*r, 30.3+cos(a)*r-.13*x)
    for sign in (-1,1):
        loft('Edge ring', METAL, 0xa2a3a2, [[roll(sign*x,r,j*pi/16) for j in range(32)]
            for x,r in ((7.6,7.7),(7.7,8.35),(8.85,8.35),(9.25,7.7))])
    loft('Knurled encoder', GRAPHITE, 0x424449,
         [[roll(x, 8.3 if j%2 else 7.7, j*pi/32) for j in range(64)] for x in (-7.7,7.7)])


def airbag():
    rows = [[(r*cos(t*pi/20), r*sin(t*pi/20)-8, z) for t in range(40)]
            for r,z in ((38,-80), (41,-78), (41,-42), (46,-39), (58,-21), (58,0))]
    loft('Hub', GRAPHITE, 0x191b1d, rows)
    right = [(0,47),(42,44),(64,37),(72,22),(71,-4),(59,-40),(38,-68),(20,-75)]
    outline = right + [(0,-76)] + [(-x,y) for x,y in right[1:][::-1]]
    pad('Horn pad return', GRAPHITE, 0x141619, outline,
        [(.78,.78,-31), (.94,.94,-22), (1,1,-6), (1.016,1.016,22), (1.01,1.01,30), (.96,.96,32)])
    pad('Airbag cover', LEATHER, 0x343638, outline,
        [(.94,.94,29), (.99,.99,33), (1,1,36), (.99,.99,41), (.95,.95,45),
         (.86,.86,48), (.66,.66,50), (.46,.46,51.25), (.24,.24,51.8)])
    # Curved two-piece badge in relief, sized to the centre cover.
    arch = [(x,19-4*(x/27)**2) for x in range(-27,28,3)]
    arch += [(x*.96,15.9-4*(x/27)**2) for x in range(27,-28,-3)]
    right = [(0,10.5),(3,14),(11,13.7),(18,13),(25,11),(22,7),(17,5),(16,7),(12,8.5),
             (8,8.7),(6,7.5),(5,5),(0,-31)]
    tee = right + [(-x,y) for x,y in right[-2:0:-1]]
    for shape in (arch, tee):
        pad('Badge', METAL, 0xd4d8da, shape, [(1,1,49.5),(1,1,52),(.955,.96,52.7)], count=0)


def pack():
    # Signed 16-bit positions in 1/100 mm, signed byte normals, linear RGB8,
    # then 16-bit indices. Bake deterministic short-range AO with Blender BVH.
    verts, normals, colors, groups = [], [], [], []
    for material, parts in sorted(surfaces.items()):
        indices = []
        for mesh, tint in parts:
            base = len(verts)
            for v in mesh.vertices:
                verts.append(v.co.copy())
                normals.append(v.normal.copy())
                colors.append([((tint>>shift & 255)/255)**2.1 for shift in (16,8,0)])
            indices.extend(tuple(base+i for i in f.vertices) for f in mesh.loop_triangles)
        groups.append(indices)
    tree = BVHTree.FromPolygons(verts, sum(groups, []), all_triangles=True)
    data = bytearray(struct.pack('<4H', len(verts), *(len(g) for g in groups)))
    samples = 24
    for p,n,col in zip(verts,normals,colors):
        a = n.orthogonal().normalized()
        b = n.cross(a)
        occlusion = 0
        for j in range(samples):
            t = j*2.39996323
            r = sqrt((j+.5)/samples)
            direction = n*sqrt(1-r*r) + r*(cos(t)*a + sin(t)*b)
            hit, _, _, distance = tree.ray_cast(p+.08*n,direction,38)
            if hit is not None:
                occlusion += 1-distance/38
        shade = 1-.86*occlusion/samples
        data.extend(struct.pack('<3h3b3B', *(round(v*100) for v in p), *(round(v*127) for v in n),
                                *(round(255*v*shade) for v in col)))
    for group in groups:
        for tri in group:
            data.extend(struct.pack('<3H', *tri))
    OUT.write_bytes(zlib.compress(data, 9))
    print(OUT, len(verts), 'vertices,', sum(map(len,groups)), 'triangles')


rim()
spokes()
airbag()
pack()
