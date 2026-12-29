"""Original Charger R/T 1970 and Skyline GT-R R34 exterior meshes.
Run from NicoCircuit with Blender 4.3:
  blender -b --factory-startup --python-exit-code 1 -P tools/heroes17.py
Optionally add -- /path/to/folder to inspect the two editable Blender files.
All dimensions are in metres. -Z is forward, Y up. The visual interpretations
share spline and tessellation helpers with Nico Circuit's Plaid and Dolphin.
The rims are instanced by buildCoach15, the calipers stay on the knuckles.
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


side = 1
wheel = False
parts = {}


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
    verts, faces = parts.setdefault((mat,wheel), ([], []))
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


def tube(mat, path, r, steps=5):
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


def setup(is_sky):
    global sky, axles, radius, track, arch, sill, nose, cowl, start, end, screen, hatch
    global belt, width, rail, rail_x, camber, bow, front_z, rear_z
    sky = is_sky
    if sky:
        # Compact two-door. Front axle behind the long intake overhang.
        axles, radius, track = (-1.36, 1.305), .326, .749
        arch, sill = .355, .133
        nose, cowl, start, end, screen, hatch = -1.986, -.791, -.077, .849, 1.573, 2.013
        width = hermite((nose,.846),(-1.704,.883),(-1.39,.891),(-1.01,.881),
                        (-.763,.866),(-.28,.858),(.51,.862),(.91,.884),
                        (1.36,.891),(1.72,.89),(hatch,.868))
        belt = hermite((nose,.719),(-1.725,.758),(-1.343,.815),(cowl,.861),
                       (.47,.893),(1.152,.924),(1.594,.963),(1.854,.96),(hatch,.952))
        rail = hermite((cowl,belt(cowl)),(-.591,1.016),(-.192,1.268),(start,1.307),
                       (.157,1.332),(.46,1.336),(.703,1.318),(end,1.284),
                       (1.113,1.187),(1.362,1.072),(screen,belt(screen)))
        rail_x = hermite((cowl,skin(cowl,belt(cowl))[0]),(-.51,.722),(-.1,.658),
                         (.331,.651),(.761,.663),(1.25,.737),(screen,skin(screen,belt(screen))[0]))
        camber = hermite((cowl,.015),(start,.043),(.49,.026),(end,.041),(screen,.026))
        bow = hermite((cowl,-.121),(start,-.051),(.503,.009),(end,.055),(screen,.144))
        front_z = hermite((.085,-2.269),(.126,-2.274),(.165,-2.256),(.303,-2.237),
                          (.425,-2.257),(.461,-2.267),(.498,-2.264),(.566,-2.239),
                          (.623,-2.227),(.687,-2.189),(.724,-2.131))
        rear_z = hermite((.117,2.185),(.206,2.222),(.281,2.272),(.448,2.293),
                         (.528,2.279),(.552,2.249),(.58,2.234),(.759,2.226),
                         (.893,2.214),(.952,2.182),(.99,2.167))
    else:
        # Coke-bottle waist, raised rear fenders and recessed fastback glass.
        axles, radius, track = (-1.534, 1.387), .348, .817
        arch, sill = .392, .173
        nose, cowl, start, end, screen, hatch = -2.332, -.683, -.024, .97, 1.947, 2.39
        width = hermite((nose,.941),(-1.989,.964),(-1.489,.969),
                        (-.952,.947),(-.317,.929),(.265,.928),(.819,.946),
                        (1.31,.971),(1.724,.97),(hatch,.927))
        belt = hermite((nose,.805),(-1.834,.861),(-1.39,.886),(-1.115,.88),
                       (cowl,.872),(.146,.866),(.57,.888),(.929,.946),
                       (1.305,.97),(1.712,.967),(screen,.944),(hatch,.881))
        rail = hermite((cowl,belt(cowl)),(-.425,1.079),(-.113,1.274),(start,1.3),
                       (.41,1.323),(.791,1.308),(end,1.278),
                       (1.245,1.205),(1.651,1.047),(screen,belt(screen)))
        rail_x = hermite((cowl,skin(cowl,belt(cowl))[0]),(-.412,.752),(-.125,.681),
                         (.401,.669),(.851,.681),(1.31,.734),(screen,skin(screen,belt(screen))[0]))
        camber = hermite((cowl,.022),(start,.045),(.454,.031),(end,.042),(screen,-.013))
        bow = hermite((cowl,-.139),(start,-.094),(.492,0),(end,.045),(screen,.046))
        front_z = hermite((.195,-2.454),(.264,-2.516),(.337,-2.559),(.389,-2.571),
                          (.428,-2.563),(.489,-2.532),(.598,-2.521),(.735,-2.535),
                          (.78,-2.557),(.805,-2.568),(.84,-2.572))
        rear_z = hermite((.186,2.489),(.278,2.53),(.366,2.562),(.425,2.57),(.49,2.54),
                         (.538,2.524),(.58,2.522),(.673,2.529),(.784,2.534),
                         (.866,2.546),(.92,2.541))


def skin(z, y, d=0):
    """A waist pressing, its shoulder fillet, bottom return and sill."""
    h = max(0, belt(z)-y)
    x = width(z)
    if sky:
        alpha = smooth((z+1.24)/.373)*smooth((1.17-z)/.362)
        x -= .016*((y-.532)/.426)**2 + .05*smooth((.284-y)/.164)
        x -= .055*(1-sqrt(1-(1-clamp(h/.117))**2))
        x += .007*exp(-abs((h-.119)/.023))-.0029*exp(-abs((h-.132)/.017))
        x += alpha*(-.014*smooth((h-.226)/.19)+.009*exp(-abs((y-.35)/.035)))
        x += .013*exp(-((h-.188)/.132)**2 -((z-1.304)/.496)**2)
    else:
        x -= .041*((y-.58)/.49)**2+.057*smooth((.429-y)/.265)
        x -= .065*(1-sqrt(1-(1-clamp(h/.085))**2))
        # Two long side scoops with a sharp forward lip, tapering to the rear.
        for center,end_z in [(.655,.52),(.475,.55)]:
            alpha=clamp((z+.65)/1.44)
            distance=(y-center-.035*alpha)/(.057-.036*alpha)
            x -= .027*exp(-abs(distance)**4)*smooth((z+.69)/.12)*smooth((end_z-z)/1.37)
        x += .012*exp(-abs((h-.081)/.027))+.007*exp(-abs((y-.585)/.022))
    return x+d, y, z


def flanks():
    def section(z,base,t):
        b=belt(z)
        levels = [sill,.191,.214,.256,.287,.311,.336,.352,.384,.42,.45,.48,
                  .51,.536,.563,.589,.626,.661,.695,.726,.747]
        levels += [b-v for v in [.22,.162,.133,.122,.115,.091,.081,.075,.052,.025,.012,.003,0]]
        return skin(z,max(base,min(b,sorted(levels)[t])))

    for a,b in [(nose,axles[0]-arch),(axles[0]+arch,axles[1]-arch),(axles[1]+arch,hatch)]:
        zs=span(a,b,max(9,int((b-a)*32)))
        grid('paint',zs,range(34),lambda z,t:section(z,sill,t),flip=True)
        grid('well',zs,[0,1],lambda z,t:(mix(.512,skin(z,sill)[0],t),sill,z))
        if sky:
            # Sill overhang and lip, plus a separate black gasket.
            grid('paint',zs,[(.109,.002),(.09,.044),(.018,.064),(-.013,.079),(-.028,.07),(-.031,-.04)],
                 lambda z,p:skin(z,sill+p[0],p[1]))
            tube('joint',[skin(z,.242,.004) for z in zs],.0025)
        else:
            tube('chrome',[skin(z,.203,.002) for z in zs],.006)
    ribbon('well',span(nose,hatch,32),lambda z,t:(.516*t,sill,z))
    for z0 in axles:
        def arch_edge(a,dr=0):
            r=arch+dr
            angle=clamp(a/pi)*pi
            z=z0+r*cos(angle)
            y=mix(radius+r*sin(angle),sill,max(0,-a,a-pi))
            return z,y
        grid('paint',span(pi,0,42),range(34),lambda a,t:section(*arch_edge(a),t),flip=True)
        aa=[-1,-.68,-.31]+span(0,pi,42)+[pi+.31,pi+.68,pi+1]
        lip=[(-.004,-.03),(-.004,.003),(.0,.009),(.014,.008),(.023,.003),(.029,-.001)]
        grid('paint',aa,lip,lambda a,p:skin(*arch_edge(a,p[0]),p[1]))
        if not sky:
            tube('chrome',[skin(*arch_edge(a),.008) for a in aa],.0042)
        ribbon('well',aa,lambda a,t:(mix(skin(*arch_edge(a))[0],.512,t),arch_edge(a)[1],arch_edge(a)[0]))
        ribbon('well',aa[3:-3],lambda a,t:(.512,mix(sill,arch_edge(a)[1],t),arch_edge(a)[0]))
    door_a,door_b=(-.73,.611) if sky else (-.618,.831)
    for z0,k in [(door_a,-1),(door_b,1)]:
        tube('joint',[skin(z0+k*.059*(t-.427)+k*.014*t*t,mix(.24,belt(z0),t),.0025)
                      for t in span(0,1,31)],.0024)
    for a,b in [(nose,axles[0]-arch),(axles[1]+arch,hatch)]:
        tube('joint',[skin(z,.518 if sky else .424,.002) for z in span(a,b,24)],.002)
    tube('joint',[skin(z,.24,.002) for z in span(door_a,door_b,34)],.002)
    # Handle recess and polished lever; exterior lock barrel.
    z0=door_b-.145
    y0=belt(z0)-.138
    oval('joint',skin(z0,y0,.003),(.007,.032,.102),.62,n=14)
    oval('paint' if sky else 'chrome',skin(z0,y0+.007,.012),(.011,.013,.087),.54,n=16)
    oval('chrome',skin(z0+.105,y0-.017,.003),(.005,.011,.011))
    oval('joint',skin(z0+.105,y0-.017,.008),(.002,.006,.003))
    if sky:
        # On the silver coupe the lower graphic folds round the aperture
        # lip. The stripe follows the original sheet, not a straight decal.
        for y1,y2 in [(.311,.428),(.278,.298)]:
            grid('blue',span(-1.0,.946,88),span(y1,y2,8),
                 lambda z,y:skin(z,y+.041*(z+.96),.004))
        oval(indicator,skin(-1.862,.571,.003),(.009,.021,.063),.79,n=16)
        # Recessed vents at the front of the side skirt.
        for m,dd,w in [('joint',.005,.074),('graphite',.009,.055)]:
            grid(m,span(0,1,8),[0,1],lambda t,q:skin(-.935+.067*t+w*q,.254+.205*t,dd))
        oval('paint',skin(1.288,.811,.005),(.008,.066,.094),.46,n=16)
        tube('joint',[skin(1.288+.094*cos(a),.811+.069*sin(a),.006) for a in span(0,tau,28)],.002)
    else:
        for z,m in [(-2.187,indicator),(2.177,'ruby')]:
            for color,d,h,w in [('chrome',.006,.023,.082),(m,.014,.017,.074)]:
                oval(color,skin(z,.547,d),(.007,h,w),.45,n=14)
        # Brushed aluminium pop-up gas cap on the left quarter.
        if side<0:
            for m,dd,r in [('joint',.001,.083),('chrome',.008,.078),('graphite',.018,.066),('silver',.02,.054)]:
                oval(m,skin(1.929,.759,dd),(.014,r,r),.82,n=24)
            oval('chrome',skin(1.929,.754,.033),(.014,.012,.074),.56,n=12)


def face(back,t,y,d=0):
    """Convex cap. Its horizontal parameter is a fraction of the width."""
    z0=hatch if back else nose
    fn=rear_z if back else front_z
    sign=1 if back else -1
    t=clamp(t)
    crown=(1-t**(4 if sky else 6))**(.5 if sky else .418)
    # A bumper shoulder and slight pocket under the boot lock.
    recess=.04*smooth((.37-t)/.106)*smooth((y-.246)/.055)*smooth((.533-y)/.038) if sky and back else 0
    z=mix(z0,fn(y)-sign*recess,crown)-sign*(.103 if sky else .069)*t*t*crown
    corner=smooth((t-.805)/.195)
    x=mix(skin(z0,min(y,belt(z0)-.14))[0],skin(z0,y)[0],corner)
    return t*(x+d*corner),y,z+sign*d*(1-corner*.74)


def cap_y(back,t):
    y=belt(hatch if back else nose)
    if back:
        return y+(.024 if sky else .016)*(1-t**3)
    return y+(-.042 if sky else .008)*(1-t*t)+(.016 if sky else .005)*exp(-((t-.787)/.123)**2)*(1-t**18)


def cap(back):
    ts=[sin(f) for f in span(0,pi/2,51)]
    def floor(t):
        return sill+(0 if sky else .086*(1-t**5))
    def point(t,s):
        return face(back,t,mix(floor(t),cap_y(back,t),s))
    grid('paint',ts,span(0,1,31),point,flip=not back)
    ribbon('well',ts,lambda t,k:(point(t,0)[0],floor(t),mix(point(t,0)[2],hatch if back else nose,k)))
    tube('joint',[face(back,t,cap_y(back,t)-.003,.003) for t in ts],.0025)
    y=.518 if sky else .424
    tube('joint',[face(back,t,y,.002) for t in ts],.002)
    if sky:
        # Rounded two-stage air dam at the front, wrapped sill at the rear.
        profile=[(.194,.003),(.158,.021),(.137,.028),(.129,.03),(.111,.029),(.109,-.052)]
        grid('paint',ts,profile,lambda t,p:face(back,t,p[0],p[1]))
        profile=[(.122,.032),(.112,.037),(.107,.036),(.103,-.021)]
        grid('black',ts,profile,lambda t,p:face(back,t,p[0],p[1]))


def lid(z,t,d=0):
    # The Charger backlight sits in a channel well below the sail fins.
    recess=(0 if sky else .061*smooth((z-end)/.36)*smooth((screen-z)/.344)*smooth((.946-t)/.126))
    return rail_x(z)*t,rail(z)+camber(z)*(.77*(1-t*t)+.23*(1-t**8))+d-recess,z+bow(z)*(1-t*t)


def deck(back,t,s,d=0):
    edge=hatch if back else nose
    glass=screen if back else cowl
    x1,y1,z1=face(back,t,cap_y(back,t))
    x2,y2,z2=lid(glass,t)
    z=mix(edge,glass,s)
    shoulder=mix(belt(edge),belt(glass),s)
    # At t=1 the hood and boot always land on the side pressing. All other
    # stations follow the bowed cowl and the paired die lines on the hood.
    taper=t**5
    x=mix(x1,x2,s)+taper*(skin(z,belt(z))[0]-mix(skin(edge,belt(edge))[0],rail_x(glass),s))
    if back:
        dome=.017 if sky else .026
    elif sky:
        dome=.042+.009*exp(-abs((t-.432-.174*s)/.045))-.007*exp(-abs((t-.482-.161*s)/.074))
    else:
        ridge=exp(-abs((t-.486-.14*s)/.063))
        notch=exp(-abs((t-.576-.124*s)/.055))
        dome=.017+.028*ridge-.009*notch+.012*exp(-abs(t/.037))
    y=mix(y1,y2,s)+taper*(belt(z)-shoulder)+(1-taper)*dome*sin(pi*s)
    return x,y+d,mix(z1,z2,s)


def decks():
    ts=[sin(f) for f in span(0,pi/2,54)]
    for back in [False,True]:
        ss=span(0,1,14 if back else 35)
        grid('paint',ts,ss,lambda t,s:deck(back,t,s),flip=not back)
        tube('joint',[deck(back,.747+.141*s,s,.002) for s in ss],.0022)
        ribbon('joint',ts,lambda t,s:deck(back,t,.981+.019*s,.001))
        if sky:
            # Twin racing stripes with pinstripes, built as curved overlays.
            for lo,hi in [(.056,.178),(.19,.203)]:
                grid('blue',span(lo,hi,4),ss,lambda t,s:deck(back,t,s,.0014))
    # Roof and individually framed windshields.
    for a,b,m in [(cowl,start,'glass'),(start,end,'paint'),(end,screen,'tint')]:
        zs=span(a,b,24)
        edge=.891 if sky else (.87 if a==cowl else .787)
        if m=='paint':
            grid('paint',zs,span(0,1,25),lid)
            if sky:
                for lo,hi in [(.069,.217),(.23,.246)]:
                    grid('blue',zs,span(lo,hi,5),lambda z,t:lid(z,t,.0018))
        else:
            grid(m,zs,span(0,edge,24),lid)
            grid('black',zs,span(edge,edge+.028,3),lid)
            grid('paint',zs,span(edge+.028,1,6),lid)
            tube('joint' if sky else 'chrome',[lid(z,edge+.016,.001) for z in zs],.0053)
            for z,k in [(a,1),(b,-1)]:
                ribbon('black',ts,lambda t,j:lid(z+k*j*.031,t*(edge+.017),.001),3)
                tube('joint' if sky else 'chrome',[lid(z,t*(edge+.026),.003) for t in ts],.0052)
    if sky:
        for i in range(13):
            z=mix(end,screen,.118+i*.058)
            tube('heater',[lid(z,t,-.001) for t in span(0,.873,11)],.00058,4)
        ribbon('brake',span(0,.276,10),lambda t,s:lid(screen-.079+s*.021,t,.004))
    # Wiper blades and the arched arms beneath them.
    tube('rubber',[lid(cowl+.057+.026*t,t,.007) for t in span(.021,.836,25)],.0055)
    tube('graphite',[lid(cowl+.057*t,.739-.28*t,.009) for t in span(0,1,7)],.006)


def sideglass(z,t,d=0):
    h=rail(z)-belt(z)
    return (mix(skin(z,belt(z))[0],rail_x(z),t)+.043*h*sin(pi*t)+d,belt(z)+h*t,z)


def greenhouse():
    # Separating post rakes rearward while the quarter window ends in a
    # tapered point. The Charger is a pillarless hardtop.
    a,b,p,q,r=(-.641,-.574,.618,.716,1.244) if sky else (-.578,-.457,.84,.859,1.262)
    def window(z,t):
        slope=smooth((z-cowl)/.226)*smooth((screen-z)/.43)
        offset=slope*((.086 if sky else .12)*smooth((p-z)/.566)-.22*smooth((z-.451)/.714))
        return sideglass(z+t*offset,t)
    for begin,finish,m in [(cowl,a,'paint'),(a,b,'black' if sky else 'glass'),(b,p,'glass'),
                            (p,q,'black' if sky else 'chrome'),(q,r,'tint'),(r,screen,'paint')]:
        grid(m,span(begin,finish,max(3,int((finish-begin)*37))),span(0,1,11),window,flip=True)
    if not sky:
        tube('chrome',[window(b,t) for t in span(0,1,10)],.0078)
    for z in [a,r]:
        tube('black' if sky else 'chrome',[window(z,t) for t in span(0,1,23)],.011)
    zs=span(cowl,screen,73)
    def flange(z,f,d):
        h=max(.001,rail(z)-belt(z))
        return sideglass(z,clamp(f/h if f>=0 else 1+f/h),d)
    ribbon('paint',zs,lambda z,t:flange(z,-.0001-.031*t,.005),5)
    zs=span(cowl,r,56)
    ribbon('black',zs,lambda z,t:flange(z,t*.023,.005),4)
    ribbon('black',zs,lambda z,t:flange(z,-.055+.025*t,.003),4)
    tube('black' if sky else 'chrome',[flange(z,-.029,.006) for z in zs],.006)
    tube('joint' if sky else 'chrome',[flange(z,.014,.006) for z in zs],.006)
    # Mirror sail and die cast stalk. Charger uses the smaller chrome head.
    if sky:
        tube('black',[(.787,.911,-.611),(.847,.91,-.584),(.892,.928,-.56)],.024,12)
        oval('black',(.946,.958,-.541),(.106,.066,.094),.706,.338)
        oval('paint',(.946,.969,-.551),(.106,.064,.086),.72,.338)
        oval('joint',(.947,.963,-.498),(.103,.061,.053),.72,.331)
        oval('mirror',(.947,.964,-.479),(.092,.051,.041),.704,.331)
    else:
        oval('chrome',(.865,.867,-.406),(.032,.014,.072),.76)
        tube('chrome',[(.867,.856,-.397),(.924,.925,-.392),(.973,.943,-.37)],.017,12)
        oval('chrome',(.992,.973,-.367),(.086,.069,.056),.742,.34)
        oval('joint',(.992,.973,-.337),(.085,.069,.036),.74,.34)
        oval('mirror',(.992,.973,-.329),(.081,.064,.031),.74,.34)
    # Cabin lining, A/C plenum, seats and rear parcel shelf seen through glass.
    zs=span(cowl,screen,57)
    grid('seat',zs,[(0,.0),(-.057,.001),(-.104,-.041),(-.126,-.341)],
         lambda z,p:(sideglass(z,0)[0]+p[0],belt(z)+p[1],z))
    for z,h in [(.417,1.21),(1.158,1.074)]:
        oval('seat',(.394,.752,z),(.234,.322,.087),.58,tilt=.288)
        oval('leather',(.394,h-.119,z+.053),(.126,.106,.066),.627,n=16)
        for dx in [-.176,.176]:
            oval('leather',(.394+dx,.821,z-.048),(.054,.227,.096),.72,n=12)
    ribbon('seat',zs,lambda z,t:(t*.797,belt(z)-.224,z))
    grid('seat',span(0,1,19),[(cowl,belt(cowl)),(cowl+.188,belt(cowl)-.006),
                                  (cowl+.251,belt(cowl)-.017),(cowl+.279,belt(cowl)-.114)],
         lambda t,p:(t*.8,p[1]+.01*(1-t*t),p[0]-.115*(1-t*t)))
    grid('seat',span(1.037,screen,20),span(0,1,10),
         lambda z,t:(mix(.775,0,t),belt(z)-.071,z+.083*t*t))
    if side==(1 if sky else -1):
        tube('black',[(.387+.171*cos(a),.807+.159*sin(a),-.286-.053*sin(a))
                      for a in span(0,tau,42)],.018,8)
        oval('seat',(.387,.807,-.287),(.121,.042,.063),.72)
        tube('seat',[(.387,.807,-.314),(.378,.743,-.531)],.035,10)


def patch(back,mat,sections,d,rows=2):
    """Inset on an end cap. Width fractions, heights and optional depth."""
    us=[q[0] for q in sections]
    low,high,depth=[hermite(*zip(us,[q[k] if k<len(q) else 0 for q in sections])) for k in (1,2,3)]
    samples=[u for a,b in zip(us,us[1:]) for u in span(a,b,max(2,round((b-a)*56)))[:-1]]
    grid(mat,samples+[us[-1]],span(0,1,rows),
         lambda u,t:face(back,u,mix(low(u),high(u),t),d+depth(u)),flip=not back)


def lamp(back,u,y,r,profile,res=40):
    """Turned lens steps, each projecting along the local bumper normal."""
    z0=hatch if back else nose
    for m,cross in profile:
        def point(a,p):
            return face(back,u+r*p[0]*cos(a)/skin(z0,y)[0],y+r*p[0]*sin(a),p[1])
        grid(m,span(0,tau,res)[:-1],cross,point,flip=back,loop_u=True)


def exhaust(x,y,z,r):
    for mat,profile in [('chrome',[(1.02,-.26),(1,.006),(.962,.011),(.902,.01),(.899,-.01)]),
                        ('well',[(.903,-.007),(.903,-.098),(0,-.099)])]:
        grid(mat,span(0,tau,28)[:-1],profile,
             lambda a,p:(x+r*p[0]*cos(a),y+r*p[0]*sin(a),z+p[1]),loop_u=True)


def charger():
    # The 1970 grille is a single deep aperture in a bright wraparound frame.
    # Ridged vanes in two planes cast highlights between the paired lamps.
    def insert(m,sections,d,rows=2):
        patch(False,m,sections,d,rows)

    surround=[(0,.388,.79),(.62,.39,.787),(.836,.406,.779),
              (.896,.433,.761),(.933,.488,.702),(.949,.554,.611)]
    insert('chrome',surround,.041,12)
    insert('well',[(0,.457,.762),(.674,.457,.76),(.833,.462,.752),
                   (.886,.496,.717),(.914,.56,.653),(.919,.6,.607)],.047,10)
    insert('graphite',[(0,.731,.747),(.742,.728,.744),(.848,.71,.727),
                       (.894,.682,.688)],.052)
    for i in range(13):
        y=.469+i*.021
        u=.866-.025*abs((y-.608)/.14)**4
        insert('rim',[(0,y,y+.005,.002),(.33,y+.002,y+.007),(u,y,y+.005)],.054)
    for i in range(25):
        t=.022+.021*i
        insert('graphite',[(t,.474,.722),(t+.004,.474,.722)],.0544)
    insert('chrome',[(0,.475,.733),(.005,.475,.733)],.055)
    # Open concealed light doors. Each reflector has a glass lens, centre
    # cap and dark bezel. The lens prisms follow the curvature of the face.
    for u in [.609,.786]:
        lamp(False,u,.603,.081,[
            ('joint',[(1.109,.057),(1.054,.064),(.982,.07),(.849,.07)]),
            ('chrome',[(.963,.069),(.952,.074),(.877,.075),(.851,.07),(.812,.063)]),
            ('head',[(.843,.067),(.708,.073),(.527,.079),(.309,.083),(0,.084)])])
        for i in [-2,-1,0,1,2]:
            t=u+i*.021
            tube('optic',[face(False,t,.603+.064*j,
                                .085-.017*j*j-.00137*i*i)
                          for j in span(-.748,.748,8)],.0014,5)
    # Bumper returns and recessed signal lamps.
    insert('chrome',[(0,.38,.454),(.818,.387,.463),
                     (.928,.395,.473),(.982,.416,.453),(1,.429,.435)],.067,6)
    insert('black',[(0,.313,.376),(.365,.318,.378),(.496,.338,.37),
                    (.511,.351,.353)],.009,5)
    insert('graphite',[(0,.324,.333),(.373,.331,.337),(.496,.349,.352)],.013)
    insert('joint',[(.595,.29,.343),(.609,.281,.352),(.826,.287,.353),(.841,.296,.341)],.015)
    insert('chrome',[(.602,.299,.338),(.626,.292,.344),(.811,.294,.344),(.829,.302,.338)],.019)
    insert(indicator,[(.614,.304,.334),(.655,.302,.336),(.821,.305,.338)],.021)
    insert('running',[(.626,.329,.333),(.817,.329,.333)],.023)
    for i in range(8):
        t=.628+.023*i
        insert('optic',[(t,.302,.332),(t+.0018,.302,.332)],.022)
    insert('black',[(0,.23,.269),(.578,.231,.265),(.87,.211,.251),(.981,.193,.223)],.007)
    # Front lip with a gently dropped outer corner.
    grid('black',span(0,.957,52),[(.262,.013),(.232,.044),(.221,.047),(.214,.046),(.216,-.04)],
         lambda t,p:face(False,t,p[0]-.048*t**3,p[1]))
    # Recessed rear tail panel runs across both quarters. Each housing has
    # three independent half-lens sections and a slim polished surround.
    def rear(m,sections,d,rows=2):
        patch(True,m,sections,d,rows)
    rear('joint',[(0,.509,.833),(.598,.506,.83),(.864,.513,.808),(.916,.579,.753),
                  (.95,.68,.682)],.006,9)
    rear('chrome',[(0,.809,.821),(.714,.803,.815),(.864,.785,.799),(.906,.753,.754)],.012)
    rear('chrome',[(0,.366,.508),(.62,.363,.509),(.903,.371,.507),
                   (.978,.384,.473),(1,.403,.442)],.061,7)
    rear('graphite',[(0,.354,.373),(.795,.358,.375),(.966,.378,.39)],.048)
    rear('chrome',[(.106,.596,.706),(.123,.582,.724),(.762,.586,.729),
                   (.817,.594,.716),(.852,.638,.675)],.021,5)
    rear('ruby',[(.118,.606,.703),(.142,.592,.715),(.764,.596,.72),
                 (.804,.608,.703),(.832,.641,.676)],.026,5)
    for i in range(3):
        a,b=.137+i*.222,.343+i*.222
        rear('tail',[(a,.662,.69),(a+.014,.659,.704),(b-.009,.659,.704),(b,.667,.694)],.031)
        rear('brake',[(a,.625,.644),(a+.012,.607,.653),(b-.011,.606,.652),(b,.62,.646)],.032)
        if i:
            rear('graphite',[(a-.014,.588,.715),(a-.006,.588,.715)],.035)
    rear('chrome',[(.123,.654,.661),(.789,.654,.661),(.838,.655,.661)],.035)
    rear(indicator,[(.817,.637,.681),(.823,.643,.672)],.031)
    rear('joint',[(0,.243,.403),(.181,.245,.402),(.202,.265,.381)],.083,4)
    rear('reverseLens',[(.277,.296,.348),(.319,.297,.348)],.01)
    exhaust(.589,.197,2.573,.054)
    # Twin hood reliefs on either side of the supercharger.
    for m,d in [('black',.003),('graphite',.005)]:
        k=.057 if m=='black' else .045
        grid(m,span(0,1,24),[-1,0,1],lambda t,b:
             deck(False,.461+.124*t+k*b*sqrt(1-(2*t-1)**6),.26+.541*t,d))
    for i in range(7):
        tube('black',[deck(False,.543+.041*j,.681+i*.016,.008)
                      for j in span(-1,1,6)],.003)
    # Bright tapered fender markers.
    tube('chrome',[deck(False,.798+.017*t,.071+.101*t,.006+.008*t)
                   for t in span(0,1,8)],.006)


def supercharger():
    """Blower manifold, finned case, toothed belt and three butterfly valves."""
    # The feet blend into the crown of the bonnet. A reveal round the
    # aperture hides any slight overlap of the induction casting.
    oval('joint',(0,.893,-1.455),(.252,.039,.434),.255,n=36)
    oval('graphite',(0,.917,-1.455),(.228,.041,.403),.28,n=36)
    oval('alloy',(0,.982,-1.436),(.186,.079,.273),.36,n=34)
    for j in range(9):
        z=-1.674+.058*j
        oval('chrome',(0,.982,z),(.197,.078,.01),.439,n=22)
        for k in [-1,1]:
            oval('graphite',(k*.153,1.043,z),(.009,.009,.009),.58,n=8)
    oval('graphite',(0,1.051,-1.435),(.184,.009,.252),.34,n=28)
    oval('chrome',(0,1.077,-1.451),(.186,.025,.218),.32,n=28)
    # Front pulley faces and annular belt.
    def ring(x,y,z,mat,profile,n=36):
        grid(mat,span(0,tau,n)[:-1],profile,
             lambda a,p:(x+p[0]*cos(a),y+p[0]*sin(a),z+p[1]),loop_u=True)
    for y,r in [(.927,.074),(1.036,.051)]:
        ring(0,y,-1.794,'graphite',[(r,.102),(r,-.017),(.83*r,-.026),(0,-.026)])
        ring(0,y,-1.794,'chrome',[(r,.003),(r,-.024),(.94*r,-.027),(.82*r,-.027),(.79*r,-.019)])
        ring(0,y,-1.794,'chrome',[(.39*r,-.019),(.31*r,-.034),(0,-.034)])
    for k in [-1,1]:
        tube('joint',[(.075*k,.924,-1.785),(.051*k,1.039,-1.785)],.008)
        tube('alloy',[(.194*k,.966,-1.641),(.211*k,.96,-1.714),(.091*k,.926,-1.79)],.0052)
    oval('alloy',(0,1.146,-1.46),(.241,.083,.237),.36,n=36)
    oval('chrome',(0,1.148,-1.614),(.254,.088,.107),.398,n=34)
    oval('graphite',(0,1.149,-1.697),(.236,.079,.032),.379,n=34)
    for i in [-1,0,1]:
        x=i*.154
        ring(x,1.149,-1.728,'chrome',[(.074,.039),(.074,-.021),(.071,-.027),
                                      (.066,-.028),(.063,-.021),(.062,.014)])
        ring(x,1.149,-1.728,'well',[(.063,-.02),(.063,.036),(0,.036)])
        ring(x,1.149,-1.728,'valve',[(.054,.014),(.052,-.007),(.046,-.009),(0,-.009)])
        tube('chrome',[(x-.065,1.149,-1.742),(x+.065,1.149,-1.742)],.0046)
        for k in [-1,1]:
            oval('graphite',(x+k*.031,1.149,-1.746),(.004,.004,.004),n=8)


def skyline():
    def insert(m,sections,d,rows=2):
        patch(False,m,sections,d,rows)
    # Black mesh under the leading edge, discrete lower eyelids and a
    # pair of projectors recessed inside each rectangular housing.
    insert('black',[(0,.514,.675),(.27,.517,.681),(.407,.53,.682),(.433,.558,.674)],.006,6)
    insert('well',[(0,.543,.661),(.333,.546,.665),(.405,.565,.658)],.009,4)
    for i in range(6):
        y=.549+i*.019
        insert('rim',[(0,y,y+.003),(.337,y+.001,y+.005),(.4,y+.005,y+.009)],.013)
    for i in range(19):
        u=(i+1)*.02
        insert('graphite',[(u,.549,.661),(u+.002,.551,.661)],.016)
    insert('black',[(.42,.545,.672),(.454,.524,.684),(.733,.505,.703),
                    (.897,.524,.701),(.96,.597,.704),(.989,.683,.704)],.006,8)
    insert('optic',[(.43,.555,.666),(.47,.531,.675),(.735,.519,.695),
                    (.883,.532,.694),(.951,.607,.696),(.985,.689,.697)],.009,7)
    insert('graphite',[(.473,.572,.643),(.496,.549,.657),(.739,.538,.676),
                       (.861,.551,.668),(.897,.581,.67)],.014,6)
    for u,y,r in [(.539,.606,.058),(.733,.607,.068)]:
        lamp(False,u,y,r,[
            ('chrome',[(1,.017),(.92,.022),(.78,.021),(.67,.015)]),
            ('joint',[(.778,.019),(.683,.026),(.536,.025)]),
            ('head',[(.603,.024),(.473,.029),(.317,.032),(0,.033)])],28)
    insert('running',[(.434,.546,.555),(.524,.536,.544),(.741,.525,.535),
                      (.846,.534,.542),(.917,.569,.573)],.021)
    insert(indicator,[(.86,.556,.641),(.897,.554,.663),(.941,.605,.688),(.961,.651,.684)],.022)
    for i in range(5):
        u=.864+i*.016
        insert('chrome',[(u,.564+i*.009,.653), (u+.003,.569+i*.009,.657)],.024)
    # Angular three-part apron, central inset intercooler and side intakes.
    insert('black',[(0,.163,.407),(.364,.165,.413),(.487,.165,.405),
                    (.546,.191,.39),(.564,.243,.365)],.007,9)
    insert('well',[(0,.172,.389),(.416,.176,.389),(.525,.209,.367),(.535,.232,.341)],.012,8)
    insert('disc',[(0,.197,.366),(.423,.197,.366),(.461,.207,.346)],.016,6)
    for i in range(11):
        y=.203+i*.015
        insert('alloy',[(0,y,y+.006),(.451,y,y+.006)],.021)
    for i in range(14):
        u=.031*i+.024
        insert('graphite',[(u,.19,.367),(u+.003,.19,.367)],.023)
    insert('graphite',[(.454,.194,.366),(.486,.204,.365),(.501,.224,.348)],.024)
    insert('black',[(.581,.177,.368),(.621,.167,.387),(.788,.177,.39),
                    (.911,.192,.351),(.944,.251,.298)],.008,9)
    insert('well',[(.61,.192,.353),(.671,.179,.369),(.823,.201,.361),
                   (.914,.234,.301)],.012,7)
    insert('graphite',[(.616,.258,.278),(.787,.263,.282),(.927,.262,.275)],.017)
    insert('black',[(.417,.431,.466),(.464,.426,.47),(.685,.426,.465),
                    (.712,.448,.451)],.007,3)
    insert('graphite',[(.416,.447,.451),(.684,.447,.451)],.012)
    insert(indicator,[(.778,.432,.472),(.844,.428,.475),(.928,.439,.469)],.01)
    for lo,hi in [(.056,.178),(.19,.203)]:
        for bot,top in [(.412,.514),(.125,.162)]:
            grid('blue',span(lo,hi,4),span(bot,top,9),lambda t,y:face(False,t,y,.0028))
    # Splitter, integrated moulding and a black lower edge.
    grid('carbon',span(0,.956,50),[(.135,.038),(.126,.052),(.118,.06),(.111,.058),(.108,.0)],
         lambda t,p:face(False,t,p[0],p[1]))
    # Rear panel. Larger outboard circles and the smaller lamp rings sit
    # on polished reflectors with stepped concentric lens surfaces.
    def rear(m,sections,d,rows=2):
        patch(True,m,sections,d,rows)
    rear('joint',[(.277,.755,.898),(.337,.671,.926),(.624,.643,.916),
                  (.866,.65,.891),(.941,.697,.853),(.963,.758,.803)],.006,9)
    rear('paint',[(.29,.757,.888),(.351,.679,.917),(.623,.652,.909),
                  (.847,.657,.886),(.933,.7,.851),(.957,.756,.799)],.012,9)
    for u,y,r in [(.465,.793,.086),(.759,.784,.112)]:
        lamp(True,u,y,r,[
            ('joint',[(1.1,.014),(1.068,.022),(.989,.028),(.929,.027)]),
            ('ruby',[(1,.026),(.964,.033),(.913,.038),(.822,.038)]),
            ('tail',[(.86,.038),(.819,.041),(.697,.045),(.654,.045)]),
            ('ruby',[(.665,.046),(.634,.045),(.576,.042)]),
            ('brake',[(.597,.042),(.543,.046),(.472,.048),(.385,.048)]),
            ('ruby',[(.404,.049),(.383,.048),(.219,.048),(0,.048)])],52)
        if u<.6:
            lamp(True,u,y,r,[('reverseLens',[(.309,.048),(.265,.05),(0,.053)])],28)
    rear('joint',[(0,.574,.584),(.495,.573,.582),(.884,.577,.583),(.99,.597,.604)],.005)
    rear('black',[(.508,.584,.636),(.614,.581,.644),(.831,.59,.643),
                  (.871,.603,.631)],.01)
    rear(indicator,[(.522,.594,.628),(.601,.589,.636),(.814,.598,.637),(.854,.61,.624)],.016)
    for i in range(10):
        u=.534+.028*i
        rear('chrome',[(u,.598,.632),(u+.004,.598,.632)],.017)
    rear('graphite',[(0,.25,.494),(.226,.254,.486),(.27,.278,.456)],.012,7)
    for lo,hi in [(.056,.178),(.19,.203)]:
        grid('blue',span(lo,hi,4),span(.551,.975,14),lambda t,y:face(True,t,y,.003))
    rear('carbon',[(0,.101,.239),(.268,.105,.232),(.545,.129,.277),
                   (.727,.133,.261),(.817,.132,.222),(.933,.129,.133)],.038,6)
    rear('joint',[(.418,.356,.41),(.496,.355,.418),(.583,.365,.405)],.009)
    rear('ruby',[(.43,.364,.404),(.562,.371,.404)],.014)
    for t in [.148,.291,.417]:
        grid('black',[(t-.007,.0),(t-.006,.061),(t+.006,.061),(t+.007,.0)],span(.095,.217,4),
             lambda p,y:face(True,p[0],y,p[1]+.044))
    if side<0:
        rear('well',[(.531,.141,.233),(.596,.128,.3),(.688,.131,.307),(.751,.131,.216)],.052,7)
        exhaust(.543,.19,2.294,.078)
    # A thin, lightly cambered aerofoil and two deep mounting blades.
    def upright(t,p):
        return .615+.038*t+p[0],.952+.256*t+p[1],1.912+.171*t+p[2]
    grid('paint',span(0,1,11),
         [(-.019,0,-.114),(-.014,0,-.131),(.015,0,-.13),(.023,0,-.108),
          (.024,0,.052),(.015,0,.091),(-.012,0,.09),(-.02,0,.074)],
         upright,loop_v=True)
    oval('joint',(.619,.983,1.902),(.061,.009,.176),.474,n=18)
    oval('paint',(.62,.99,1.902),(.052,.017,.154),.475,n=18)
    foil=[(-.166,.0),(-.151,.011),(-.069,.029),(.019,.032),(.121,.025),
          (.155,.026),(.157,.018),(.097,.006),(-.042,-.008),(-.142,-.006)]
    grid('paint',span(0,.849,34),foil,lambda t,p:(t,1.204+p[1]+.017*t*t,2.103+p[0]-.058*t*t),loop_v=True)
    oval('paint',(.848,1.222,2.063),(.012,.065,.187),.415,tilt=.102,n=18)
    oval('joint',(.86,1.218,2.14),(.004,.012,.014),.78,n=12)


def rolling_stock():
    """A linked wheel revolved about its own local X axis. Lugs, spokes
    and brake rotors remain proper geometry even at inspection distance.
    """
    half=.126 if sky else .137
    rim=.235 if sky else .193
    outer=half-.005

    def turn(m,profile,n=56):
        grid(m,span(0,tau,n)[:-1],profile,
             lambda a,p:(p[0],p[1]*cos(a),p[1]*sin(a)),loop_u=True)

    shoulder=[(half-.022,rim-.005),(half-.007,rim+.004),(half-.005,rim+.011),
              (half-.007,rim+.014),(half-.001,rim+.03),(half,radius-.043),
              (half-.004,radius-.027),(half-.011,radius-.014),
              (half-.021,radius-.005),(half-.034,radius-.001)]
    tread=[]
    for t in [.71,.25,-.25,-.71]:
        mid=t*(half-.034)
        tread.extend((mid+u,radius-v) for u,v in [(.005,0),(.003,.007),(-.003,.007),(-.005,0)])
    turn('tyre',shoulder+tread+[(-x,y) for x,y in reversed(shoulder)],64)
    for x,y in [(half-.003,radius-.03),(half,radius-.045),(half-.001,rim+.03)]:
        turn('rubber',[(x-.002,y-.002),(x+.0008,y-.001),(x+.0008,y+.001),(x-.002,y+.002)])
    turn('rim',[(-outer,rim),(-outer,rim-.014),(-.036,rim-.017),(.016,rim-.018),
                (.056,rim-.009),(.079,rim-.006)])
    turn('chrome',[(.047,rim-.021),(.069,rim-.02),(outer-.009,rim-.009),
                   (outer-.002,rim-.006),(outer,rim-.002),(outer,rim+.004),
                   (outer-.003,rim+.006),(outer-.01,rim+.005)])
    rotor=.173 if sky else .137
    turn('disc',[(.021,0),(.023,rotor-.003),(.019,rotor),(-.001,rotor),(-.002,0)])
    turn('graphite',[(.047,0),(.047,.075),(.043,.079),(.021,.08)])
    for i in range(24):
        a=tau*i/24
        for j in [0,1]:
            r=rotor-.013-.024*j
            # Shallow slots rather than cylinders hidden inside the rotor.
            grid('joint',span(0,tau,7)[:-1],[.0,.0036],
                 lambda b,k:(.0235,r*cos(a+j*.06)+k*cos(b),r*sin(a+j*.06)+k*sin(b)),loop_u=True)
    turn('alloy' if sky else 'chrome',[(.089,0),(.088,.032),(.079,.039),(.075,.06),
                                      (.071,.071),(.062,.075),(.034,.074)])
    # Forged six-spoke rim versus the five rounded, deeply dished spokes
    # and polished outer lip of the muscle car.
    n=6 if sky else 5
    for i in range(n):
        def spoke(u,p):
            r,half_w,x=u
            a=(i+.1)*tau/n
            k=half_w*p[0]
            return x+p[1],r*cos(a)-k*sin(a),r*sin(a)+k*cos(a)
        if sky:
            profile=[(.056,.026,.076),(.067,.029,.078),(.091,.022,.091),
                     (.147,.017,.106),(.188,.018,.111),(.216,.022,.111),(.234,.032,.114)]
        else:
            profile=[(.045,.024,.081),(.068,.034,.084),(.089,.035,.086),(.116,.029,.084),
                     (.151,.023,.079),(.164,.022,.076),(.184,.029,.075)]
        grid('alloy' if sky else 'chrome',profile,[
            (-1,-.027),(-1,-.005),(-.91,-.002),(-.79,0),(-.16,.002),(.16,.002),
            (.79,0),(.91,-.002),(1,-.005),(1,-.027),(.8,-.028),(-.8,-.028)],spoke,loop_v=True)
        if not sky:
            grid('graphite',profile[1:-1],[(-.44,.0014),(-.33,.0023),(.33,.0023),(.44,.0014)],spoke)
    turn('joint',[(.083,.032),(.088,.034),(.091,.03),(.091,0)],32)
    turn('chrome',[(.089,.027),(.094,.026),(.095,.023),(.095,.021)],32)
    for i in range(5):
        a=tau*i/5
        oval('rim',(.08,.053*cos(a),.053*sin(a)),(.005,.011,.011),.82,n=8)
        grid('chrome',span(0,tau,6)[:-1],[(.081,.008),(.09,.008),(.091,.007),(.091,0)],
             lambda b,p:(p[0],.053*cos(a)+p[1]*cos(b),.053*sin(a)+p[1]*sin(b)),loop_u=True)


def export():
    chunks=[]
    data=bytearray()
    for (name,moving),(points,faces) in parts.items():
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(points,[],faces)
        mesh.validate()
        mesh.update()
        for polygon in mesh.polygons:
            polygon.use_smooth=True
        material=bpy.data.materials.get(name) or bpy.data.materials.new(name)
        colors={'paint':(.464,.502,.59) if sky else (.013,.014,.017),'chrome':(.61,.676,.752),
                'mirror':(.402,.48,.643),'glass':(.042,.083,.125),'tail':(.57,.011,.02),
                'running':(.727,.827,.91),'head':(.657,.721,.796),'ruby':(.22,.005,.012),
                'brake':(.36,.009,.017),'graphite':(.08,.096,.117),'optic':(.093,.127,.177),
                'tint':(.027,.059,.089),'well':(.004,.004,.006),'blue':(.012,.087,.58),
                'alloy':(.294,.357,.436),'disc':(.109,.13,.16),'valve':(.45,.014,.012)}
        material.diffuse_color=(*colors.get(name,(.016,.018,.024)),1)
        mesh.materials.append(material)
        if moving:
            for z in axles:
                for s in [-1,1]:
                    obj=bpy.data.objects.new('wheel-'+name,mesh)
                    obj.location=(s*track,-z,radius)
                    obj.scale.x=s
                    bpy.context.collection.objects.link(obj)
        else:
            obj=bpy.data.objects.new(name,mesh)
            bpy.context.collection.objects.link(obj)
        mesh.calc_loop_triangles()
        nv=len(mesh.vertices)
        assert nv<65536,(name,nv)
        chunks.append([name,int(moving),nv,len(mesh.loop_triangles)*3])
        for v in mesh.vertices:
            p,n=v.co,v.normal
            data.extend(struct.pack('<6h',*(round(k*12288) for k in (p.x,p.z,-p.y)),
                                     *(round(k*32760) for k in (n.x,n.z,-n.y))))
        for tri in mesh.loop_triangles:
            data.extend(struct.pack('<3H',*tri.vertices))
    meta=json.dumps(dict(parts=chunks,axles=axles,track=track,radius=radius),
                    separators=(',',':')).encode()
    name='skyline17' if sky else 'charger17'
    out=Path(__file__).resolve().parents[1]/'web/assets'/(name+'.mesh')
    out.write_bytes(zlib.compress(struct.pack('<I',len(meta))+meta+data,9))
    print(name,sum(c[3]*(4 if c[1] else 1) for c in chunks)//3,'triangles,',out.stat().st_size,'bytes')
    if '--' in sys.argv:
        folder=Path(sys.argv[sys.argv.index('--')+1])
        bpy.ops.wm.save_as_mainfile(filepath=str(folder/(name+'.blend')),compress=True)


for is_sky in [False,True]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    parts.clear()
    setup(is_sky)
    for side in [-1,1]:
        indicator='left' if side<0 else 'right'
        flanks()
        greenhouse()
        decks()
        cap(False)
        cap(True)
        if sky:
            skyline()
        else:
            charger()
    if not sky:
        supercharger()
    wheel=True
    rolling_stock()
    wheel=False
    export()
