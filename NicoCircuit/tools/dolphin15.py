"""Original BYD Dolphin EU hatchback study, in metres. Blender 4.3.
Run from NicoCircuit with blender -b --factory-startup --python-exit-code 1 -P tools/dolphin15.py
Append -- /tmp/Dolphin.blend to also retain the editable Blender scene.
Photographic reference only: https://www.byd.com/eu/electric-cars/dolphin
"""
from bisect import bisect_right
from math import sin, cos, sqrt, pi, tau, exp, copysign
from pathlib import Path
import json
import struct
import sys
import zlib

import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
# Work in game space, +Y up, -Z forward. Convert to Blender Z-up at mesh creation.
parts = {}
side = 1
wheel = False
axles = (-1.315, 1.385)
track = .765
radius = .329


def mix(a, b, t):
    return a + (b-a)*t


def clamp(t):
    return max(0, min(1, t))


def smooth(t):
    t = clamp(t)
    return t*t*(3-2*t)


def span(a, b, steps):
    return [mix(a, b, i/steps) for i in range(steps+1)]


def hermite(*points):
    """Cubic interpolation through measured drawing stations."""
    xs, ys = zip(*points)
    d = [(ys[min(i+1, len(xs)-1)]-ys[max(i-1, 0)]) /
         (xs[min(i+1, len(xs)-1)]-xs[max(i-1, 0)]) for i in range(len(xs))]

    def at(x):
        i = min(len(xs)-2, max(0, bisect_right(xs, x)-1))
        length = xs[i+1]-xs[i]
        t = clamp((x-xs[i])/length)
        return mix(ys[i], ys[i+1], smooth(t)) + length*t*(1-t)*(d[i]*(1-t)-d[i+1]*t)
    return at


def grid(mat, us, vs, point, flip=False, loop_u=False, loop_v=False):
    """Each patch has its own smoothing island. Wrapping avoids a visible seam."""
    verts, faces = parts.setdefault((wheel, mat), ([], []))
    start = len(verts)
    nu, nv = len(us), len(vs)
    for u in us:
        for v in vs:
            x, y, z = point(u, v)
            verts.append((side*x, -z, y))
    for i in range(nu-1+loop_u):
        for j in range(nv-1+loop_v):
            a, b = start+i*nv, start+(i+1) % nu*nv
            k = (j+1) % nv
            face = (a+j, b+j, b+k, a+k)
            faces.append(face[::-1] if flip != (side < 0) else face)


def ribbon(mat, stations, point, steps=1):
    grid(mat, stations, span(0, 1, steps), point)


def tube(mat, path, r, steps=6):
    pts = list(map(Vector, path))
    up = Vector((0, 1, 0))
    frames = []
    for i, p in enumerate(pts):
        d = (pts[min(len(pts)-1, i+1)] - pts[max(0, i-1)]).normalized()
        if abs(d.dot(up)) > .99:
            up = Vector((1, 0, 0)) if abs(d.x) < .9 else Vector((0, 0, 1))
        right = d.cross(up).normalized()
        up = right.cross(d).normalized()
        frames.append((up, right))
    grid(mat, range(len(pts)), span(0, tau, steps)[:-1],
         lambda i, a: pts[i]+r*(cos(a)*frames[i][0]+sin(a)*frames[i][1]),
         flip=True, loop_v=True)


def oval(mat, center, size, power=1, slope=0, n=20, tilt=0):
    def curve(t):
        return copysign(abs(t)**power, t)

    def p(a, b):
        x = size[0]*curve(cos(a)*cos(b))
        y = size[1]*curve(sin(b))
        z = size[2]*curve(sin(a)*cos(b))
        return center[0]+x, center[1]+y+tilt*z, center[2]+z+slope*x
    grid(mat, span(0, tau, n)[:-1], span(-pi/2, pi/2, 10), p, flip=True, loop_u=True)


# Side profile, wheel arches and door pressings.
nose, cowl, screen, hatch = -1.735, -1.148, 1.80, 1.80
belt = hermite((nose, .882), (-1.45, .940), (cowl, .977), (-.5, 1.04),
               (.4, 1.109), (1.20, 1.154), (hatch, 1.163))
width = hermite((nose, .849), (-1.42, .88), (-1.14, .876), (-.73, .848),
                (0, .844), (.72, .858), (1.35, .879), (hatch, .854))
rocker = hermite((nose, .262), (-1.39, .186), (-.91, .185), (.91, .185),
                 (1.5, .215), (hatch, .345))
lower_line = hermite((-.95, .282), (.15, .389), (.51, .38), (1.015, .281))
upper_line = hermite((-1.7, .743), (-.92, .832), (0, .923), (1.06, 1.024), (1.8, 1.06))


def skin(z, y, outset=0):
    h = y/belt(z)
    x = width(z) - .038*((h-.595)*2.02)**2 - .031*smooth((.31-y)/.118)
    # Opposed facets, converging behind the front arch.
    t = smooth((z+1.32)/.72)*smooth((1.36-z)/.76)
    x += t*(.022*exp(-abs((y-upper_line(z))/.119)) -
            .021*exp(-abs((y-.754)/.108)) -
            .011*exp(-abs((y-(.553-.282*z))/.093)) +
            .014*exp(-abs((y-lower_line(z))/.061)))
    x -= .025*smooth((h-.918)/.095)
    return x+outset, y, z


def cut(z):
    d = min(abs(z-a) for a in axles)
    return max(rocker(z), radius+sqrt(.366**2-d*d)) if d <= .366 else rocker(z)


def side_body():
    for a, b in [(nose, axles[0]-.366), (axles[0]+.366, axles[1]-.366), (axles[1]+.366, hatch)]:
        def door(z, t):
            lines = [rocker(z), .255, lower_line(z), .553-.282*z, .754, upper_line(z), belt(z)]
            if a == nose or b == hatch:
                lines = [rocker(z), .48, .71, upper_line(z), belt(z)]
            lines.sort()
            i = min(len(lines)-2, int(t))
            return skin(z, mix(lines[i], lines[i+1], t-i))

        n = 6 if a != nose and b != hatch else 4
        grid('paint', span(a, b, max(4, int((b-a)*29))), span(0, n, 5*n), door, flip=True)
        ribbon('rubber', span(a, b, 25), lambda z, t: skin(z, rocker(z)+.055*t, .004))
        ribbon('rubber', span(a, b, 25), lambda z, t: (skin(z, rocker(z))[0]*(1-t), rocker(z), z))
    for z0 in axles:
        # The arch is a cutout with a return flange and a separate, recessed liner.
        def rim(a, dr=0):
            r = .366+dr
            return z0+r*cos(a), radius+r*sin(a)
        grid('paint', span(pi, 0, 36), span(0, 1, 16),
             lambda a, t: skin(rim(a)[0], mix(rim(a)[1], belt(rim(a)[0]), t)), flip=True)
        def contour(a, dr=0):
            if a < 0 or a > pi:
                z = z0+(.366+dr)*(1 if a < 0 else -1)
                return z, mix(radius, rocker(z), max(-a, a-pi))
            return rim(a, dr)
        path = [-1, -.5]+span(0, pi, 40)+[pi+.5, pi+1]
        grid('rubber', path, [(-.006, -.018), (-.006, .004), (0, .009), (.018, .008), (.049, .004), (.055, -.001)],
             lambda a, r: skin(*contour(a, r[0]), r[1]))
        grid('well', path, [0, .4, 1],
             lambda a, t: (mix(skin(*contour(a))[0], .56, t), contour(a)[1], contour(a)[0]))
        ribbon('well', path, lambda a, t: (.56, mix(contour(a)[1], .23, t), contour(a)[0]))
        tube('paint', [skin(*rim(a, .059), .001) for a in span(.08, pi-.08, 32)], .003)
    ribbon('black', span(-.951, 1.015, 49), lambda z, t: skin(z, lower_line(z)+t*.017, .004), 2)
    for pts in [
        [(-.811, 1.012), (-.834, .873), (-.824, .667), (-.805, .298), (-.791, .235)],
        [(.188, 1.088), (.181, .937), (.17, .736), (.172, .244)],
        [(1.372, 1.15), (1.399, 1.079), (1.381, .991), (1.295, .789), (1.202, .689)],
        [(1.713, 1.042), (1.587, .724), (1.551, .698)],
        [(-1.715, .882), (-1.554, .695), (-1.528, .659)]]:
        seam = hermite(*[(y, z) for z, y in pts[::-1]])
        tube('joint', [skin(seam(y), y, .001) for y in span(pts[0][1], pts[-1][1], 29)], .0026)
    for z in [.004, 1.062]:
        y = upper_line(z)+.039
        x = skin(z, y)[0]
        oval('joint', (x, y, z), (.012, .04, .113), .67, tilt=.083)
        oval('paint', (x+.006, y+.005, z), (.015, .035, .110), .67, tilt=.083)
        oval('black', (x+.02, y-.018, z), (.005, .012, .098), .68, tilt=.083)
        oval('chrome', (x+.023, y-.006, z), (.004, .004, .098), .72, tilt=.083)
    if side == 1:  # charging hatch, right front wing
        def p(a):
            z = -1.093+.112*copysign(abs(cos(a))**.61, cos(a))
            y = .827+.095*copysign(abs(sin(a))**.61, sin(a))
            return skin(z+.42*(y-.827), y, .001)
        tube('joint', [p(a) for a in span(0, tau, 44)], .0022)


# The front and rear fascias share edge loops with the wings and the bonnet.
front_z = hermite((.22, -2.098), (.269, -2.115), (.393, -2.113), (.536, -2.137),
                  (.625, -2.13), (.696, -2.085), (.85, -2.017), (.91, -1.96))
back_z = hermite((.26, 2.084), (.347, 2.12), (.536, 2.142), (.652, 2.13),
                 (.724, 2.085), (.958, 2.097), (1.071, 2.061), (1.18, 1.968))


def face(rear, u, y, lift=0):
    z0 = hatch if rear else nose
    z = (back_z if rear else front_z)(y)
    x = skin(z0, y)[0]
    a = u*pi/2
    return (x+lift)*sin(a), y, mix(z+(lift if rear else -lift), z0, (1-cos(a))**1.25)


def crown(rear, u):
    return belt(hatch if rear else nose) - (.009 if rear else .031)*cos(u*pi/2)**2


def bumper(rear):
    z = hatch if rear else nose
    us = span(0, 1, 40)
    def bottom(u):
        return mix(.245 if rear else .209, rocker(z), u*u)
    grid('paint', us, span(0, 1, 33),
         lambda u, t: face(rear, u, mix(bottom(u), crown(rear, u), t)), flip=not rear)
    ribbon('rubber', us, lambda u, t: face(rear, u, bottom(u)+t*.057, .005), 3)
    ribbon('well', us, lambda u, t: (face(rear, u, bottom(u))[0], bottom(u), mix(face(rear, u, bottom(u))[2], z, t)))
    tube('joint', [face(rear, u, crown(rear, u), .001) for u in us], .003)

# Glasshouse. The upper rail and the windscreen bow independently of the belt.
rail = hermite((cowl, .977), (-.903, 1.135), (-.41, 1.368), (-.182, 1.456),
               (.12, 1.49), (.59, 1.493), (1.123, 1.467), (1.42, 1.431),
               (1.59, 1.331), (hatch, belt(hatch)))
rail_x = hermite((cowl, skin(cowl, belt(cowl))[0]), (-.823, .766), (-.35, .717),
                 (-.118, .694), (.52, .695), (1.3, .705), (1.51, .734),
                 (hatch, skin(hatch, belt(hatch))[0]))
bow = hermite((cowl, -.125), (-.21, -.098), (.48, .002), (1.41, .123), (hatch, .168))
camber = hermite((cowl, .089), (-.22, .074), (.54, .073), (1.38, .069), (hatch, .016))


def lid(z, f, height=0):
    return rail_x(z)*f, rail(z)+camber(z)*(.73*(1-f*f)+.27*(1-f**10))+height, z+bow(z)*(1-f*f)


def flank(z, t, shift=0):
    x = skin(z, belt(z))[0]
    return (mix(x, rail_x(z), t)+.082*(rail(z)-belt(z))*sin(pi*t)+shift,
            mix(belt(z), rail(z), t), z)


def cab():
    us = span(0, 1, 40)
    def hood(u, t):
        x, y, z = face(False, u, crown(False, u))
        f = sin(pi*.5*u)
        X, Y, Z = lid(cowl, f)
        rib = .012*exp(-abs((f-.72)/.061))-.009*exp(-abs((f-.61)/.094))
        h = (belt(mix(nose, cowl, t))-mix(belt(nose), belt(cowl), t))*f**4
        return mix(x, X, t), mix(y, Y, t)+h+(.048*(1-f**6)+rib)*sin(pi*t), mix(z, Z, t)
    grid('paint', us, span(0, 1, 15), hood, flip=True)
    tube('joint', [hood(1, t) for t in span(0, 1, 29)], .003)
    ribbon('paint', us, lambda u, t: tuple(mix(a, b, t) for a, b in
           zip(lid(hatch, sin(pi*u/2)), face(True, u, crown(True, u)))), 3)

    for a, b, material, limit in [(cowl, -.226, 'glass', .917), (-.226, 1.431, 'roof', .817),
                                   (1.431, hatch, 'tint', .925)]:
        zs = span(a, b, 25)
        grid(material, zs, span(0, limit, 19), lid)
        grid('black', zs, span(limit, limit+.031, 3), lid)
        grid('paint', zs, span(limit+.031, 1, 6), lid)
        tube('joint', [lid(a, t, .002) for t in span(0, 1, 36)], .003)
    for a, b in [(cowl, cowl+.067), (-.281, -.226), (-.226, -.113), (1.271, 1.431),
                 (1.431, 1.519), (1.762, hatch)]:
        ribbon('black', span(0, .939 if b < 0 or a >= 1.431 else .84, 26),
               lambda f, t: lid(mix(a, b, t), f, .0024), 4)
    for dz, material in [(.053, 'joint'), (.096, 'rubber')]:
        tube(material, [lid(cowl+dz+.027*f, f, .009) for f in span(.003, .815, 26)], .006)
    # Quarter lights, door glass, satin pillars and under-window moulding.
    for a, b, m in [(cowl, -.683, 'glass'), (-.683, -.643, 'black'), (-.643, .097, 'glass'),
                    (.097, .285, 'black'), (.285, .989, 'tint'), (.989, 1.034, 'black'),
                    (1.034, 1.196, 'tint'), (1.196, hatch, 'black')]:
        def column(z, t):
            return flank(z+.139*t*smooth((z-cowl)/.45)-.311*t*smooth((z-.58)/.755)*smooth((hatch-z)/.41), t)
        grid(m, span(a, b, max(3, int((b-a)*23))), span(0, 1, 10), column, flip=True)
    zs = span(cowl, hatch, 65)
    ribbon('black', zs, lambda z, t: flank(z, t*min(1, .028/max(.001, rail(z)-belt(z))), .0028), 3)
    tube('chrome', [flank(z, 0, .003) for z in zs], .0033)
    ribbon('black', zs, lambda z, t: flank(z, 1-t*min(1, .095/max(.001, rail(z)-belt(z))), .0031), 4)
    ribbon('paint', zs, lambda z, t: flank(z, 1-t*min(1, .055/max(.001, rail(z)-belt(z))), .0052), 3)
    tube('joint', [column(.183, t) for t in span(0, 1, 16)], .004)
    tube('joint', [flank(1.372-.305*t, t, .0045) for t in span(0, 1, 16)], .004)
    for i in range(13):
        tube('graphite', [flank(1.406-.22*t+i*.023, t, .0016) for t in span(.015, .727, 6)], .0013, 4)
    # Mirrors, repeater and mirror glass.
    tube('rubber', [(.777, 1.044, -.736), (.855, 1.038, -.749), (.913, 1.087, -.749)], .031, 10)
    oval('black', (.916, 1.112, -.73), (.109, .068, .093), .86, .36)
    oval('rubber', (.919, 1.107, -.676), (.103, .061, .041), .77, .36)
    oval('mirror', (.921, 1.108, -.667), (.097, .055, .056), .78, .36)
    tube('right' if side > 0 else 'left',
         [(.919+.109*sin(a), 1.097, -.732-.092*cos(a)+.039*sin(a)) for a in span(.29, 1.53, 14)], .0045)
    # Spoiler, integrating the centre stop lamp below the trailing edge.
    grid('paint', span(0, 1, 24),
         [(1.295, 1.478), (1.49, 1.451), (1.65, 1.433), (1.72, 1.434),
          (1.729, 1.424), (1.719, 1.396), (1.571, 1.381), (1.401, 1.392)],
         lambda t, p: (.708*t, p[1]+.052*(1-t*t), p[0]+.094*(1-t*t)), loop_v=True)
    ribbon('brake', span(0, .181, 9), lambda x, t: (x, 1.444+t*.021-.1*x*x, 1.819-.21*x*x))
    # Separate opaque cabin surfaces behind the transparent panes.
    for z, h in [(.188, 1.314), (1.209, 1.289)]:
        oval('seat', (.397, .825, z), (.248, .42, .098), .63, n=14)
        oval('leather', (.397, h-.137, z+.038), (.153, .15, .076), .62, n=14)
        oval('seat', (.397, h-.137, z+.056), (.129, .13, .069), .68, n=14)
        for dx in [-.19, .19]:
            oval('leather', (.397+dx, .94, z-.03), (.066, .265, .112), .83, n=12)
    ribbon('seat', zs, lambda z, t: (mix(.748, 0, t), belt(z)-.098, z))


def cabin_details():
    oval('black', (0, 1.016, -.954), (.768, .063, .302), .56)
    oval('seat', (0, 1.062, -.564), (.159, .103, .022), .2)
    tube('rubber', [(-.389+.177*cos(a), .992+.171*sin(a), -.383-.061*sin(a)) for a in span(0, tau, 34)], .021)
    oval('black', (0, 1.376, -.376), (.125, .039, .017), .4)
    oval('black', (0, 1.457, -.395), (.062, .07, .099), .59)
    oval('paint', (0, 1.531, 1.134), (.034, .064, .093), tilt=.235)
    oval('rubber', (.034, 1.224, 1.899), (.065, .018, .043), .67)
    tube('rubber', [(x, 1.223-.046*x*x, 1.914-.24*x*x) for x in span(0, .464, 19)], .012)

# Optical assemblies and bumper details follow the curvature of the fascia.
def lamps(rear):
    indicator = 'right' if side > 0 else 'left'
    def at(u, y, d=.006):
        return face(rear, u, y, d)

    def stripe(m, points, r, d=.015):
        tube(m, [at(u, y, d) for u, y in points], r)

    def lens(m, points, d=.009):
        # Section triples give the bottom and top outlines of a moulded lens.
        ribbon(m, points, lambda p, t: at(p[0], mix(p[1], p[2], t), d), 4)

    if not rear:
        panel = hermite((0, .675), (.313, .674), (.506, .679), (.622, .693),
                        (.712, .738), (.794, .836), (.842, .869))
        lens('black', [(u, panel(u), crown(False, u)-.004) for u in span(0, .842, 42)])
        # Fine plated diagonal ribs in the closed EV grille.
        for u in span(.004, .357, 33):
            stripe('graphite', [(u, .705), (u+.025, .759), (u+.043, .84)], .00135, .012)
        us = span(0, .347, 20)
        stripe('chrome', [(u, .698) for u in us]+[(.364, .703), (.38, .716), (.398, .756), (.431, .853)], .012)
        stripe('running', [(u, .69) for u in us]+[(.368, .697), (.391, .721), (.433, .85)], .005, .029)
        lens('graphite', [(.416, .716, .722), (.467, .709, .846), (.584, .717, .853),
                          (.699, .757, .861), (.774, .833, .861)])
        lens('chrome', [(.441, .72, .723), (.497, .72, .819), (.576, .728, .835),
                        (.645, .748, .841), (.711, .798, .845)])
        # Projector and segmented secondary reflector.
        for u0, half, h in [(.591, .053, .059), (.489, .028, .048)]:
            center = .787
            def optic(a, r):
                return at(u0+half*r*cos(a), center+h*r*sin(a), .022+.018*(1-r*r))
            grid('optic', span(0, tau, 26)[:-1], [0, .34, .68, 1], optic, loop_u=True)
            stripe('head', [(u0+half*.76*cos(a), center+h*.76*sin(a)) for a in span(0, tau, 28)], .006, .032)
            stripe('head', [(u0+half*t, center+.011) for t in span(-.54, .54, 6)], .0065, .042)
        stripe('running', [(u, panel(u)+.016) for u in span(.402, .798, 27)], .011, .023)
        stripe(indicator, [(u, crown(False, u)-.024) for u in span(.61, .796, 14)], .007, .022)
        stripe('chrome', [(u, crown(False, u)-.012) for u in span(0, .792, 35)], .003, .017)
    else:
        # Continuous black backing with two interleaved red light guides.
        lo = hermite((0, .968), (.275, .957), (.49, .908), (.604, .899),
                     (.693, .944), (.797, 1.012), (.877, 1.052))
        top = hermite((0, 1.064), (.49, 1.067), (.877, 1.058))
        lens('black', [(u, lo(u), top(u)) for u in span(0, .877, 49)])
        lens('ruby', [(u, lo(u)+.014, top(u)-.013) for u in span(0, .842, 44)], .012)
        lens('black', [(u, lo(u)+.029, top(u)-.029) for u in span(0, .787, 38)], .016)
        lens(indicator, [(.517, .978, 1.011), (.602, .961, 1.013), (.725, 1.006, 1.015)], .022)
        path = [(u, 1.043) for u in span(0, .229, 12)]
        path += [(.255, 1.038), (.339, .994), (.407, .951), (.426, .952),
                 (.533, 1.038), (.558, 1.044), (.665, 1.043), (.798, 1.04),
                 (.73, 1.015), (.635, .951), (.606, .94), (.563, .943),
                 (.518, .965), (.397, 1.037), (.377, 1.039), (.276, .984)]
        stripe('tail', path, .0093, .027)
        stripe('brake', [(u, lo(u)+.016) for u in span(.265, .696, 25)], .0071, .019)
        stripe('joint', [(.605, 1.164), (.575, 1.098), (.549, 1.048), (.502, .924),
                         (.478, .866), (.438, .771), (.416, .734), (.399, .713)]+
               [(u, .71) for u in span(.37, 0, 23)], .0043, .031)
    # Lower valance and the hooked trim pieces framing it.
    base = .318 if rear else .286
    high = .561 if rear else .409
    lens('well', [(u, base, high-.018*(u/.345)**8) for u in span(0, .345, 23)])
    lens('black', [(.271, high-.015, high), (.321, base, high-.006),
                   (.361, base, high-.024), (.419, base, mix(high, base, .58)), (.482, base, base+.006)])
    lens('graphite', [(.283, high-.014, high-.011), (.343, base+.016, high-.045),
                      (.42, base+.009, base+.025)], .017)
    if rear:
        lens('chrome', [(0, .246, .311), (.17, .251, .315), (.292, .264, .316), (.349, .279, .287)])
    else:
        for i in range(3):
            y = base+.025+i*.042
            stripe('graphite', [(u, y) for u in span(0, .329, 15)], .006)
        for u in span(.057, .294, 6):
            stripe('black', [(u+.009*t, base+t*.116) for t in span(0, 1, 7)], .009)
        lens('rubber', [(0, .286, .389), (.073, .286, .389)], .022)
    y0 = .616 if rear else .533
    stripe('black', [(.337, y0+.004), (.393, y0+.009), (.512, y0+.024), (.568, y0+.023),
                     (.601, y0+.005), (.635, y0-.052), (.655, y0-.118),
                     (.674, y0-.168), (.694, base+.019)], .022, .019)
    stripe('graphite', [(.346, y0+.016), (.504, y0+.032), (.57, y0+.03), (.615, y0+.002),
                        (.65, y0-.067), (.691, base+.02)], .004, .042)
    if rear:
        lens('ruby', [(.576, .609, .628), (.607, .554, .613), (.672, .393, .448)], .039)
    for u in [.31, .534]:
        stripe('joint', [(u+.008*cos(a), high+.049+.009*sin(a)) for a in span(0, tau, 12)], .0014, .005)


def badge():
    # Physical chrome strokes on the nose.
    paths = [[(0, 0), (1.63, 0), (1.85, .11), (1.85, .37), (1.63, .49), (0, .49)],
             [(1.63, .49), (1.85, .61), (1.85, .86), (1.63, 1), (0, 1)],
             [(2.14, 1), (2.14, .63), (2.32, .48), (3.79, .48), (3.99, .61), (3.99, 1)],
             [(3.07, .48), (3.07, 0)], [(4.28, 1), (5.82, 1), (6.13, .78), (6.13, .23),
                                      (5.82, 0), (4.28, 0), (4.28, .54)]]
    for path in paths:
        tube('chrome', [((3.064-x)*.04, .752+y*.04, -2.083) for x, y in path], .0044)
    oval('black', (0, .599, -2.138), (.017, .017, .009))
    oval('chrome', (0, .599, -2.146), (.008, .008, .003))

def alloy():
    # 205/55 R17, turned on the local X axis. Export one linked wheel.
    def lathe(mat, profile, segments=64):
        grid(mat, profile, span(0, tau, segments)[:-1],
             lambda p, a: (p[0], p[1]*cos(a), p[1]*sin(a)), loop_v=True, flip=True)
    tread = [(-.094, .225), (-.102, .254), (-.103, .278), (-.096, .306),
             (-.087, .322), (-.078, .327)]
    for x in [-.058, -.019, .019, .058]:
        tread += [(x-.005, .329), (x-.004, .323), (x+.004, .323), (x+.005, .329)]
    tread += [(.077, .327), (.089, .321), (.097, .305), (.102, .284), (.102, .263),
              (.101, .244), (.096, .226), (.086, .221), (-.094, .225)]
    lathe('tyre', tread)
    lathe('rubber', [(.101, .25), (.103, .248), (.103, .246), (.101, .245)])
    lathe('rubber', [(.098, .302), (.102, .298), (.101, .296)])
    lathe('rim', [(-.096, .227), (.088, .228), (.096, .222), (.096, .209),
                  (.081, .201), (-.088, .201), (-.096, .227)])
    lathe('silver', [(.094, .224), (.098, .221), (.097, .217)])
    lathe('disc', [(.049, 0), (.049, .149), (.035, .149), (.036, 0)])
    lathe('rim', [(.026, .071), (.081, .075), (.086, .067), (.088, .036), (.091, .032), (.089, 0)])
    lathe('silver', [(.09, .034), (.092, .032), (.091, .029)], 36)

    for i in range(5):
        a = i*tau/5
        def spoke(x, y, z):
            return x, y*cos(a)-z*sin(a), y*sin(a)+z*cos(a)
        # Chamfered, hollow, five-sided spokes. Inner and outer contours have
        # independent radii so that each arm sweeps back towards the barrel.
        outline = [(.061, -.029), (.088, -.069), (.136, -.103), (.198, -.085),
                   (.218, .008), (.162, .086), (.119, .073), (.059, .019)]
        def profile(p, q):
            x, t = q
            return spoke(x+.095*p[0], mix(.142, p[0], t), mix(-.003, p[1], t))
        grid('rim', outline, [(.051, 1), (.078, 1), (.083, .96), (.082, .64),
                              (.078, .58), (.052, .57), (.051, 1)], profile, loop_u=True)
        grid('silver', outline, [(.082, .905), (.089, .882), (.089, .741), (.082, .71)], profile, loop_u=True)
        grid('rim', outline, [(.06, .62), (.051, .14)], profile, loop_u=True)
        tube('rim', [spoke(.059, .044, 0), spoke(.086, .104, -.017)], .020)
        for mat, end, r in [('rim', .092, .015), ('silver', .095, .009)]:
            grid(mat, [(end-.012, r), (end, r), (end+.001, .72*r), (end+.001, 0)],
                 span(0, tau, 6)[:-1], lambda p, k: spoke(p[0], .052+p[1]*cos(k), p[1]*sin(k)), loop_v=True)
    for i in range(56):
        a = tau*i/56
        grid('well', [0, 1], [0, 1], lambda t, h: (.069+t*.023,
             (.329-t*.009)*cos(a+t*.055+h*.011), (.329-t*.009)*sin(a+t*.055+h*.011)))


for side in [-1, 1]:
    side_body()
    cab()
    for rear in [False, True]:
        bumper(rear)
        lamps(rear)
badge()
cabin_details()
wheel = True
alloy()

# Editable Blender objects, with linked wheels and per-finish smoothing islands.
# The distributable keeps just one wheel in local coordinates.
def export():
    chunks = []
    data = bytearray()
    for (is_wheel, name), (points, faces) in parts.items():
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(points, [], faces)
        mesh.validate()
        mesh.update()
        for polygon in mesh.polygons:
            polygon.use_smooth = True
        material = bpy.data.materials.get(name) or bpy.data.materials.new(name)
        colors = {'paint': (.26, .64, .69), 'silver': (.7, .74, .81), 'chrome': (.6, .69, .81),
                  'glass': (.046, .101, .153), 'tail': (1, .02, .014), 'running': (.72, .87, 1),
                  'head': (.79, .84, .93), 'rubber': (.047, .052, .068)}
        material.diffuse_color = (*colors.get(name, (.016, .018, .024)), 1)
        mesh.materials.append(material)
        for k, s in ([(a, s) for a in axles for s in [-1, 1]] if is_wheel else [(0, 1)]):
            obj = bpy.data.objects.new(name, mesh)
            if is_wheel:
                obj.scale.x = s
                obj.location = (s*track, -k, radius)
            bpy.context.collection.objects.link(obj)
        mesh.calc_loop_triangles()
        nv = len(mesh.vertices)
        assert nv < 65536
        chunks.append([name, int(is_wheel), nv, len(mesh.loop_triangles)*3])
        for v in mesh.vertices:
            p, n = v.co, v.normal
            data.extend(struct.pack('<6h', *(round(k*12288) for k in (p.x, p.z, -p.y)),
                                     *(round(k*32760) for k in (n.x, n.z, -n.y))))
        for tri in mesh.loop_triangles:
            data.extend(struct.pack('<3H', *tri.vertices))
    meta = json.dumps(dict(parts=chunks, axles=axles, track=track, radius=radius),
                      separators=(',', ':')).encode()
    out = Path(__file__).resolve().parents[1]/'web/assets/dolphin15.mesh'
    out.write_bytes(zlib.compress(struct.pack('<I', len(meta))+meta+data, 9))
    print('Dolphin:', sum(c[3]*(4 if c[1] else 1) for c in chunks)//3, 'triangles,', out.stat().st_size, 'bytes')
    if '--' in sys.argv:
        bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+1])


export()
