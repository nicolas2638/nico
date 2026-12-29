"""Model S Plaid body in metres. Blender 4.3.2.
Run blender -b --factory-startup --python-exit-code 1 -P tools/plaid16.py
Optionally append -- /tmp/Plaid.blend to retain the editable body.
Original surfaces. Dimensions from the Model S owner manual, styling
reference https://www.tesla.com/models (no imported geometry or images).
Patch, spline and lathe helpers adapted from dolphin15.py.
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
axles = (-1.56, 1.4)
radius = .355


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
    verts, faces = parts.setdefault(mat, ([], []))
    # Weld coincident points within this patch at the precision of the
    # output stream. This closes poles and collapses the cropped arch rows.
    unique, indices = {}, []
    nu, nv = len(us), len(vs)
    for u in us:
        for v in vs:
            x, y, z = point(u, v)
            pos = (side*x, -z, y)
            key = tuple(round(v*12288) for v in pos)
            if key not in unique:
                unique[key] = len(verts)
                verts.append(pos)
            indices.append(unique[key])
    for i in range(nu-1+loop_u):
        for j in range(nv-1+loop_v):
            a, b = i*nv, (i+1) % nu*nv
            k = (j+1) % nv
            face = tuple(dict.fromkeys(indices[p] for p in (a+j,b+j,b+k,a+k)))
            if len(face) < 3:
                continue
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


# Shoulder, sill and maximum section width at longitudinal stations.
nose, cowl, screen, hatch = -2.046, -.864, 1.839, 2.013
belt = hermite((nose, .819), (-1.77, .883), (-1.51, .914), (-1.23, .926),
               (cowl, .934), (-.34, .954), (.57, .995), (1.25, 1.044),
               (1.52, 1.054), (screen, 1.037), (hatch, 1.010))
width = hermite((nose, .951), (-1.686, .984), (-1.475, .985), (-.89, .954),
                (0, .951), (.659, .971), (1.32, .98982), (1.63, .98582), (hatch, .947))
rocker = hermite((nose, .167), (-1.35, .145), (-1.11, .143), (.904, .142),
                 (1.47, .169), (1.82, .193), (hatch, .22))
arch = .393


def skin(z, y, d=0):
    # Recessed lower pressing with a hard rising character line, widening
    # haunches and a fillet above the door handles blending into the glass.
    h = belt(z)-y
    t = smooth((z+1.467)/.62)*smooth((1.322-z)/.618)
    crease = .31+.095*z+.005*sin(4*z)
    x = width(z)-.034*((y-.568)/.49)**2-.037*smooth((.31-y)/.169)
    x -= .097*(1-sqrt(max(0, 1-(1-clamp(h/.169))**2)))
    x += t*(-.017*exp(-abs((h-.273)/.137))-.014*smooth((h-.172)/.199)
            +.008*exp(-abs((h-.169)/.039))
            +.022*exp(-abs((y-crease)/.068))-.005*exp(-abs((y-crease+.026)/.013)))
    return x+d, y, z


def flank_panel():
    # Adaptive samples at the sharp shoulder and sill of the stamping.
    def strip(z, bottom, t):
        a = min(.312+.095*z+.005*sin(4*z), .48)
        b = belt(z)
        levels = [bottom, a-.102, a-.032, a-.019, a, a+.014, a+.093, b-.286, b-.188,
                  b-.169, b-.145, b-.097, b-.054, b-.027, b-.011, b-.003, b]
        levels = sorted(max(bottom, v) for v in levels)
        i = min(len(levels)-2, int(t))
        return skin(z, mix(levels[i], levels[i+1], t-i))

    for a, b in [(nose, axles[0]-arch), (axles[0]+arch, axles[1]-arch), (axles[1]+arch, hatch)]:
        zs = span(a, b, max(5, int((b-a)*34)))
        grid('paint', zs, span(0, 16, 32), lambda z, t: strip(z, rocker(z), t), flip=True)
        grid('carbon', zs, [(-.006, .047), (.014, .022), (.026, .004), (.019, -.008), (-.06, -.014)],
             lambda z, p: skin(z, rocker(z)+p[1], p[0]))
    for z0 in axles:
        # Satin inner return, rounded painted lip and light-absorbing liner.
        def rim(a, dr=0):
            r = arch+dr
            z = z0+r*cos(clamp(a/pi)*pi)
            return z, mix(radius+r*sin(clamp(a/pi)*pi), rocker(z), max(0, -a, a-pi))
        grid('paint', span(pi, 0, 52), span(0, 16, 32),
             lambda a, t: strip(*rim(a), t), flip=True)
        path = [-1, -.6, -.25]+span(0, pi, 52)+[pi+.25, pi+.6, pi+1]
        grid('paint', path, [(-.003, -.019), (-.004, .003), (.001, .007),
                             (.018, .006), (.026, .004), (.04, -.001)],
             lambda a, p: skin(*rim(a, p[0]), p[1]))
        ribbon('well', path, lambda a, t: (mix(skin(*rim(a))[0], .56, t), rim(a)[1], rim(a)[0]))
        ribbon('well', path, lambda a, t: (.56, mix(rim(a)[1], .13, t), rim(a)[0]))
    for pts in [
        [(.202, -.835), (.315, -.861), (.567, -.87), (.83, -.862), (.934, -.826)],
        [(.207, .397), (.39, .382), (.674, .378), (.884, .359), (.982, .337)],
        [(.234, 1.006), (.35, .985), (.506, 1.002), (.674, 1.105),
         (.815, 1.247), (.94, 1.31), (1.045, 1.308)],
        [(.637, -1.84), (.715, -1.91), (.77, -1.971), (.778, nose)],
        [(.651, 1.674), (.689, 1.827), (.717, hatch)]]:
        seam = hermite(*pts)
        tube('joint', [skin(seam(y), y, .0014) for y in span(pts[0][0], pts[-1][0], 38)], .0022)
    tube('joint', [skin(z, .205+.012*z, .002) for z in span(-1.165, 1, 80)], .002)
    for z0 in [.141, 1.114]:
        # Flush door handles sit on the upper character line.
        for mat, w, h, d in [('joint', .099, .021, .002), ('black', .095, .017, .004)]:
            grid(mat, span(-1, 1, 19), [-1, 0, 1],
                 lambda u, t: skin(z0+w*u+.013*t, belt(z0+w*u)-.122+h*t*sqrt(1-u**8), d))
    # Fender camera and narrow side repeater.
    for mat, coords, d in [
        ('black', [(-1.235,.76,.76),(-1.178,.709,.767),(-1.059,.747,.772),(-.887,.76,.768)], .006),
        ('graphite', [(-1.222,.758,.761),(-1.175,.716,.764),(-1.053,.759,.769)], .011),
        (indicator, [(-1.204,.755,.761),(-1.053,.762,.768)], .014)]:
        ribbon(mat, coords, lambda p, t: skin(p[0], mix(p[1], p[2], t), d))
    oval('black', skin(-1.154, .74, .012), (.012, .016, .029), .82)
    oval('optic', skin(-1.134, .74, .022), (.007, .01, .01))


# Perimeter of each end cap. The lower lip, bumper beam and front storage
# lid have independent curvature. The rear inset is set into the liftgate.
front_z = hermite((.14, -2.476), (.18, -2.486), (.31, -2.465), (.364, -2.498),
                  (.39, -2.512), (.472, -2.51), (.56, -2.489), (.616, -2.459),
                  (.767, -2.323), (.82, -2.208))
back_z = hermite((.16, 2.391), (.28, 2.478), (.37, 2.51), (.47, 2.521), (.557, 2.497),
                 (.63, 2.45), (.771, 2.444), (.812, 2.465), (.842, 2.483),
                 (.929, 2.478), (1.04, 2.427))
cap_height = [hermite((0,.61),(.209,.608),(.329,.603),(.435,.657),(.57,.72),(.72,.76),(.91,.793),(1,.819)),
              hermite((0,1.023),(.32,1.023),(.63,1.024),(.88,1.014),(1,1.01))]


def face(rear, u, y, d=0):
    z0 = hatch if rear else nose
    a = u*pi/2
    z = (back_z if rear else front_z)(y)
    x = skin(z0, min(belt(z0)-.155, y))[0]
    # Let the outer corners turn in to meet the tops of the fenders.
    turn = smooth((u-.731)/.269)
    x = mix(x, skin(z0, y)[0], turn)
    if rear:
        z += .041*smooth((u-.284)/.237)*exp(-((y-.695)/.116)**2)
    else:
        z -= .028*smooth((u-.39)/.17)*exp(-((y-.32)/.12)**2)
    # Match the plan-view tangent of each fender where the flank meets
    # the end cap. The slight tuck under the tail is especially visible
    # under moving reflections, all the way up to the shoulder.
    z = mix(z, z0, (1-cos(a))**1.37)
    x -= abs(z-z0)*turn*(.121 if rear else .092)
    return (x+d)*sin(a), y, z+(1 if rear else -1)*cos(a)*d


def edge(rear, u, d=0):
    return face(rear, u, cap_height[rear](u), d)


def cap(rear):
    end = hatch if rear else nose
    us = span(0, 1, 64)
    def bottom(u):
        return mix(.167 if rear else .158, rocker(end), u*u)
    grid('paint', us, span(0, 1, 40),
         lambda u, t: face(rear, u, mix(bottom(u), cap_height[rear](u), t)), flip=not rear)
    ribbon('well', us, lambda u, t: (face(rear, u, bottom(u))[0], bottom(u), mix(face(rear, u, bottom(u))[2], end, t)))
    grid('carbon', us, [(.001,.043),(.011,.026),(.03,.012),(.04145,.004),(.04045,-.006),(.027,-.011),(-.019,-.012)],
         lambda u, p: face(rear, u, bottom(u)+p[1], p[0]))


rail = hermite((cowl, .934), (-.612, 1.109), (-.33, 1.245), (-.021, 1.337),
               (.333, 1.371), (.758, 1.356), (1.102, 1.304), (1.445, 1.196),
               (1.689, 1.096), (screen, belt(screen)))
rail_x = hermite((cowl, skin(cowl, belt(cowl))[0]), (-.52, .759), (-.052, .7),
                 (.627, .687), (1.17, .705), (1.581, .764), (screen, skin(screen, belt(screen))[0]))
bow = hermite((cowl, -.175), (-.106, -.087), (.692, .017), (1.268, .126), (screen, .22))
camber = hermite((cowl, .019), (-.2, .058), (.493, .05828), (1.2, .067), (screen, .022))


def lid(z, u, d=0):
    return rail_x(z)*u, rail(z)+camber(z)*(.7*(1-u*u)+.3*(1-u**8))+d, z+bow(z)*(1-u*u)


def flank(z, t, d=0):
    x = skin(z, belt(z))[0]
    return (mix(x, rail_x(z), t)+.049*(rail(z)-belt(z))*sin(pi*t)+d,
            mix(belt(z), rail(z), t), z)


def decks():
    # Sweep the creased hood into the A pillars and over each headlight.
    def top(u, t):
        x, y, z = edge(False, u)
        f = sin(pi*.5*u)
        X, Y, Z = lid(cowl, f)
        rib = .012*exp(-abs((f-.62-.18*t)/.038))-.012*exp(-abs((f-.716-.12*t)/.095))
        arch_rise = belt(mix(nose, cowl, t))-mix(belt(nose), belt(cowl), t)
        return (mix(x, X, t)+(skin(mix(nose,cowl,t),belt(mix(nose,cowl,t)))[0]-
                mix(skin(nose,belt(nose))[0],X if u == 1 else rail_x(cowl),t))*f**4,
                mix(y,Y,t)+arch_rise*f**4+(.093*(1-f**4)+rib*(1-f**15))*sin(pi*t),
                mix(z,Z,t))
    us = span(0, 1, 64)
    grid('paint', us, span(0, 1, 43), top, flip=True)
    tube('joint', [top(.497+.352*t**1.33,t) for t in span(0,1,44)], .0023)
    tube('joint', [edge(False,u,.001) for u in span(0,.867,58)], .0024)
    grid('paint', us, span(0,1,12), lambda u, t: tuple(mix(a,b,t) for a,b in
         zip(lid(screen,sin(pi*u/2)),edge(True,u))), flip=True)

    # Concave carbon lip, thinning into the shoulders.
    def wing(u, p):
        x, y, z = edge(True, u)
        taper = 1-(u/.598)**5
        return x, y+.005+taper*p[1], z+taper*p[0]-.008
    section = [(-.121,.008),(-.081,.018),(-.043,.038),(.018,.062),(.043,.061),(.047,.054),
               (.036,.047),(.005,.031),(-.005,.014),(-.009,-.008),(-.12,-.008)]
    grid('carbon', span(0,.598,41), section, wing, loop_v=True)
    for a,b,mat in [(cowl,-.11,'glass'),(-.11,1.116,'roof'),(1.116,screen,'tint')]:
        zs = span(a, b, 25)
        grid(mat, zs, span(0,.894,21), lid)
        grid('black', zs, span(.894,.93,3), lid)
        grid('paint', zs, span(.93,1,6), lid)
        tube('joint', [lid(a,t,.001) for t in span(0,1,36)], .0026)
    for a,b in [(cowl,cowl+.071),(-.167,-.11),(1.116,1.161),(screen-.118,screen)]:
        ribbon('black',span(0,.91,25),lambda f,t: lid(mix(a,b,t),f,.002),5)
    tube('rubber',[lid(cowl+.047+.023*f,f,.008) for f in span(.003,.815,26)],.006)
    ribbon('brake',span(0,.29,15),lambda f,t: lid(screen-.067+t*.024,f,.005))


def greenhouse():
    # Pillars rake in opposite directions. The rear quarter-light sits
    # between the descending C pillar and the upswept belt trim.
    def window(z,t):
        offset = .07*smooth((z-cowl)/.61)-.416*smooth((z-.394)/.962)*smooth((screen-z)/.535)
        return flank(z+t*offset,t)
    for a,b,mat in [(cowl,-.738,'black'),(-.738,.267,'glass'),(.267,.426,'black'),
                    (.426,1.297,'tint'),(1.297,1.32,'black'),(1.32,1.502,'tint'),
                    (1.502,screen,'paint')]:
        grid(mat,span(a,b,max(3,int((b-a)*33))),span(0,1,14),window,flip=True)
    tube('joint',[window(.337,t) for t in span(0,1,16)], .003)
    def trim(z,t,d):
        h = max(.001,rail(z)-belt(z))
        return flank(z,min(1,t/h) if t>=0 else max(0,1+t/h),d)
    zs=span(cowl,screen,97)
    ribbon('paint',zs,lambda z,t:trim(z,-.041*t-.0001,.004),4)
    zs=span(cowl,1.523,89)
    ribbon('black',zs,lambda z,t:trim(z,-.038-.028*t,.0025),4)
    ribbon('black',zs,lambda z,t:trim(z,t*(.025+.047*smooth((z-1.19)/.419)),.0025),4)
    tube('rubber',[flank(z,0,.0025) for z in zs],.004)
    # Interior belt rail. The underside of the painted doors must stay
    # hidden through both layers of transparent glazing in profile.
    grid('seat',zs,[(.00,.001),(-.068,.002),(-.089,-.026),(-.107,-.159)],
         lambda z,p:(flank(z,0)[0]+p[0],belt(z)+p[1],z))
    # Mirror sail, shell, gasket and recessed glass.
    tube('black',[(.823,.957,-.671),(.877,.96,-.668),(.932,.993,-.65)],.026,10)
    oval('black',(.983,1.012,-.654),(.112,.059,.095),.81,.328)
    oval('paint',(.984,1.025,-.659),(.112,.055,.091),.81,.328)
    oval('rubber',(.983,1.014,-.601),(.107,.061,.05),.76,.328)
    oval('mirror',(.983,1.014,-.582),(.098,.052,.043),.78,.328)
    # Visible through glazing, independent of the interactive cockpit.
    for z,h in [(.279,1.249),(1.232,1.159)]:
        oval('seat',(.39,.792,z),(.249,.385,.099),.63,n=14)
        oval('leather',(.39,h-.122,z+.067),(.149,.132,.076),.59,n=14)
        for dx in [-.19,.19]:
            oval('leather',(.39+dx,.883,z-.033),(.061,.235,.112),.83,n=12)
    ribbon('seat',span(cowl,screen,48),lambda z,t:(mix(.858,0,t),belt(z)-.101,z))
    grid('seat',span(0,1,20),[(cowl,.934),(-.631,.932),(-.49,.909),(-.481,.784)],
         lambda t,p:(t*.817,p[1]+.014*(1-t*t),p[0]-.143*(1-t*t)))


def patch(rear, mat, sections, d, rows=2):
    """Sculpt a fascia insert on the bumper's curved surface.
    Each station specifies angle, bottom, top and optional crown depth.
    """
    us = [q[0] for q in sections]
    low, high, depth = [hermite(*zip(us, [q[k] if k < len(q) else 0 for q in sections]))
                        for k in (1, 2, 3)]
    samples = [v for a,b in zip(us,us[1:]) for v in span(a,b,max(2,round((b-a)*96)))[:-1]]
    grid(mat, samples+[us[-1]], span(0,1,rows),
         lambda u,t:face(rear,u,mix(low(u),high(u),t),d+depth(u)), flip=not rear)


def headlamps():
    # Smoked projector housing and the distinctive swept-back running light.
    def insert(mat, sections, d, rows=2):
        patch(False, mat, sections, d, rows)

    insert('black',[(.363,.616,.617),(.414,.587,.648),(.477,.579,.685),
                    (.572,.581,.723),(.628,.573,.741),(.698,.589,.759),
                    (.761,.641,.77),(.885,.79,.79)],.005,9)
    insert('optic',[(.386,.617,.62),(.447,.596,.662),(.516,.594,.697),
                    (.618,.588,.734),(.692,.601,.744),(.757,.664,.756),
                    (.851,.779,.78)],.009,8)
    insert('black',[(.398,.616,.618),(.468,.601,.653),(.572,.607,.689),
                    (.63,.604,.703),(.693,.641,.721),(.76,.736,.74)],.013,5)
    insert('graphite',[(.439,.621,.622),(.46,.606,.615),(.547,.61,.654),
                       (.571,.61,.66),(.623,.614,.69),(.641,.627,.703)],.016,4)
    for u,y,w,h in [(.537,.637,.018,.026),(.657,.691,.022,.03)]:
        for mat,scale,d in [('black',1.33,.019),('head',1,.022),('chrome',.58,.024)]:
            grid(mat,span(-1,1,12),[-1,0,1],
                 lambda p,q:face(False,u+w*p*scale,y+q*h*scale*sqrt(1-p*p),d+.003*(1-q*q)))
    insert('chrome',[(.395,.615,.616),(.446,.594,.599),(.572,.594,.599),
                     (.614,.586,.599),(.638,.59,.595)],.025)
    insert('running',[(.379,.617,.618),(.43,.637,.652),(.525,.685,.705),
                      (.615,.713,.736),(.721,.737,.76),(.837,.775,.778)],.023)
    insert('running',[(.584,.599,.6),(.614,.585,.602),(.681,.599,.623),
                      (.727,.63,.694),(.777,.695,.758),(.81,.758,.766)],.024,6)
    insert('running',[(.45,.65,.651),(.49,.659,.666),(.574,.67,.679),
                      (.602,.685,.686)],.026)
    insert(indicator,[(.731,.628,.629),(.762,.657,.67),(.844,.766,.769)],.021,5)


def nose_details():
    def insert(mat, sections, d, rows=2):
        patch(False,mat,sections,d,rows)

    # Central notch between the hood and bumper, parking camera below it.
    insert('black',[(0,.538,.612),(.04,.579,.612),(.105,.591,.611),
                    (.214,.597,.61),(.328,.602,.603)],.006,5)
    insert('graphite',[(0,.548,.558),(.046,.582,.591),(.204,.599,.6)],.008)
    # Large central opening. The rake of its edges follows the canards.
    insert('well',[(0,.166,.354),(.198,.169,.352),(.311,.175,.343),
                   (.355,.185,.272),(.408,.191,.192)],.005,9)
    for y in [.21,.24,.27,.3,.33]:
        u=.372-(y-.21)*.55
        insert('rubber',[(0,y,y+.008),(.2,y+.001,y+.009),(u,y+.005,y+.012)],.01)
    for u in [.055,.119,.178,.239,.303]:
        insert('black',[(u-.003,.19,.33),(u+.003,.19,.33)],.013,6)
    insert('black',[(0,.339,.36),(.216,.337,.359),(.309,.335,.354),
                    (.366,.351,.353)],.009,3)
    insert('carbon',[(0,.156,.185),(.315,.161,.196),(.38,.159,.186),
                     (.426,.161,.168)],.021)
    # Side intakes. The upper blade and the rounded sill stand proud
    # of each dark air duct, with a bright sliver of paint between them.
    insert('well',[(.318,.34,.341),(.4,.287,.37),(.512,.218,.408),
                   (.591,.212,.43),(.698,.212,.445),(.71,.231,.375),
                   (.739,.218,.218)],.005,10)
    insert('black',[(.319,.341,.343),(.432,.35,.386),(.596,.383,.438),
                    (.701,.401,.447)],.011,4)
    insert('graphite',[(.361,.35,.351),(.568,.373,.404),(.697,.385,.407)],.015)
    insert('black',[(.432,.263,.264),(.52,.213,.231),(.678,.215,.262),
                    (.726,.223,.275)],.017,3)
    insert('carbon',[(.358,.162,.166),(.455,.157,.18),(.613,.16,.185),(.819,.161,.194),
                     (.932,.167,.172)],.029)
    insert('paint',[(.316,.328,.338),(.357,.265,.321),(.443,.18,.264),
                    (.518,.175,.212),(.607,.18,.212),(.734,.189,.214)],.01,5)
    for u in [.269,.731]:
        tube('joint',[face(False,u+.009*cos(a),.451+.012*sin(a),.001)
                      for a in span(0,tau,13)],.0013)


def rear_details():
    def insert(mat, sections, d, rows=2):
        patch(True,mat,sections,d,rows)

    # Black trunk garnish, inset reversing camera and two C-shaped light guides.
    insert('black',[(0,.821,.941),(.192,.82,.941),(.343,.817,.947),
                    (.489,.791,.957),(.587,.786,.964),(.814,.803,.949),
                    (.93,.831,.932),(.975,.871,.903)],.006,8)
    insert('graphite',[(0,.82,.83),(.25,.819,.828),(.422,.803,.806)],.009)
    insert('ruby',[(.234,.902,.904),(.298,.846,.937),(.394,.821,.944),
                   (.546,.804,.949),(.739,.817,.945),(.877,.839,.928),
                   (.95,.873,.901)],.011,6)
    insert('black',[(.279,.891,.899),(.371,.84,.908),(.589,.827,.915),
                    (.757,.838,.913),(.911,.878,.893)],.015,5)
    insert('tail',[(.246,.899,.901),(.294,.914,.934),(.427,.921,.941),
                   (.64,.927,.947),(.795,.918,.94),(.902,.901,.923),
                   (.937,.882,.907)],.02)
    insert('tail',[(.267,.882,.884),(.351,.831,.852),(.554,.808,.827),
                   (.745,.824,.843),(.849,.84,.864),(.889,.852,.885),
                   (.935,.879,.906)],.02)
    insert('brake',[(.403,.887,.889),(.5,.885,.905),(.687,.887,.909),
                    (.813,.88,.898),(.86,.886,.887)],.019)
    insert(indicator,[(.378,.867,.868),(.466,.856,.868),(.686,.859,.875),
                      (.787,.867,.877)],.02)
    insert('optic',[(.294,.888,.889),(.32,.865,.886),(.423,.858,.881)],.018)
    # Hatch shut line, belt pressing, lower reflectors and rear diffuser.
    tube('joint',[face(True,u,.571+.026*u*u,.002) for u in span(0,.438,40)],.0024)
    tube('joint',[face(True,.438+.093*smooth((y-.575)/.439),y,
                       .023 if .79<y<.969 else .003) for y in span(.576,1.016,40)],.0025)
    tube('joint',[face(True,u,.576+.141*smooth((u-.444)/.556),.002)
                  for u in span(.438,1,35)],.0021)
    insert('carbon',[(0,.159,.361),(.246,.161,.367),(.379,.168,.407),
                     (.52,.175,.423),(.704,.185,.423),(.893,.21,.32),
                     (1,.213,.253)],.006,10)
    insert('well',[(0,.159,.305),(.263,.171,.312),(.327,.189,.34),
                   (.432,.233,.385),(.682,.322,.389),(.813,.334,.335)],.012,8)
    insert('black',[(.397,.394,.396),(.477,.37,.449),(.649,.367,.452),
                    (.798,.372,.42),(.838,.38,.385)],.015,4)
    insert('ruby',[(.409,.406,.407),(.479,.394,.427),(.622,.397,.431),
                   (.739,.39,.42),(.794,.391,.397)],.021)
    insert('tail',[(.47,.412,.413),(.556,.407,.418),(.727,.404,.411)],.022)
    for u in [.049,.157,.261,.356,.458]:
        # Winglets are solid mouldings, not flat black planes.
        y0=.127+.103*(u/.458)**3
        y1=.302+.066*(u/.458)**3
        profile=[(-.008,-.036),(-.009,.013),(-.006,.028),(.006,.028),(.009,.013),(.008,-.036)]
        grid('graphite',profile,span(0,1,8),
             lambda p,t:face(True,u+p[0],mix(y0,y1,t),p[1]-.035*t),loop_u=True)


for side in [-1,1]:
    indicator='left' if side<0 else 'right'
    flank_panel()
    greenhouse()
    decks()
    cap(False)
    cap(True)
    headlamps()
    nose_details()
    rear_details()
    ribbon('well',span(nose,hatch,43),lambda z,t:(mix(0,.573,t),.134,z))
    for a,b in [(nose,axles[0]-arch),(axles[0]+arch,axles[1]-arch),(axles[1]+arch,hatch)]:
        ribbon('well',span(a,b,19),lambda z,t:(mix(.56,skin(z,rocker(z))[0],t),
                                                mix(.134,rocker(z),t),z))
oval('black',(0,.333,-2.49),(.026,.017,.017))
oval('optic',(0,.333,-2.506),(.01,.01,.004))
oval('black',(0,.8,2.471),(.032,.016,.018))
oval('optic',(0,.8,2.49),(.01,.01,.004))


def export():
    """Body only, using the same fixed-point streams as dolphin15.mesh."""
    chunks = []
    data = bytearray()
    for name, (points, faces) in parts.items():
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(points, [], faces)
        mesh.validate()
        mesh.update()
        for polygon in mesh.polygons:
            polygon.use_smooth = True
        material = bpy.data.materials.new(name)
        colors = {'paint': (.47,.015,.022), 'chrome': (.6,.69,.81), 'mirror': (.4,.49,.61),
                  'glass': (.046,.101,.153), 'tail': (1,.02,.014), 'running': (.72,.87,1),
                  'head': (.79,.84,.93), 'rubber': (.047,.052,.068), 'ruby': (.19,.003,.012),
                  'brake': (.36,.007,.011), 'graphite': (.08,.091,.11), 'optic': (.04,.08,.115),
                  'tint': (.036,.062,.097), 'well': (.004,.004,.006)}
        material.diffuse_color = (*colors.get(name, (.016,.018,.024)), 1)
        mesh.materials.append(material)
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        mesh.calc_loop_triangles()
        nv = len(mesh.vertices)
        assert nv < 65536
        chunks.append([name, 0, nv, len(mesh.loop_triangles)*3])
        for v in mesh.vertices:
            p, n = v.co, v.normal
            data.extend(struct.pack('<6h', *(round(k*12288) for k in (p.x,p.z,-p.y)),
                                     *(round(k*32760) for k in (n.x,n.z,-n.y))))
        for tri in mesh.loop_triangles:
            data.extend(struct.pack('<3H', *tri.vertices))
    meta = json.dumps(dict(parts=chunks, axles=axles, track=.845, radius=radius),
                      separators=(',', ':')).encode()
    out = Path(__file__).resolve().parents[1]/'web/assets/plaid16.mesh'
    out.write_bytes(zlib.compress(struct.pack('<I', len(meta))+meta+data, 9))
    print('Plaid:', sum(c[3] for c in chunks)//3, 'triangles,', out.stat().st_size, 'bytes')
    if '--' in sys.argv:
        bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+1])


export()
