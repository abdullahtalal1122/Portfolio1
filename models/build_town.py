"""Models every asset for the portfolio town and exports one GLB.

Run: .venv/bin/python build_town.py town.glb && gzip -9 -n -c town.glb > ../portfolio/public/town.bin
Fronts face -Y here, which becomes +Z in three.js. Colours and soft shading are stored per vertex.
"""
import math, random, sys
import bpy
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
C = dict(red='#d7263d', orange='#ff6b35', yellow='#ffc53d', green='#12805c', teal='#1b9aaa', blue='#2b59c3', plum='#3a1440',
         cream='#fff1d6', white='#fffaf0', dark='#22182b', grey='#8d8796', wood='#8a5a3b', leaf='#3f8f4f', leaf2='#65ab4d',
         stone='#e6cda9', pink='#ff8fa3', glass='#8fd3e8', steel='#c9ced6', brick='#c65d3b', chai='#b06a34')


def rgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v]


class Asset:
    def __init__(self, name):
        self.name, self.bm = name, bmesh.new()
        self.col = self.bm.loops.layers.float_color.new('Col')

    def add(self, make, color, at=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), bevel=0, smooth=False, shape=None):
        t = bmesh.new()
        make(t)
        if shape:
            for v in t.verts:
                v.co = Vector(shape(v.co))
        bmesh.ops.scale(t, vec=scale, verts=t.verts)
        if bevel:
            bmesh.ops.bevel(t, geom=t.edges[:], offset=bevel, segments=2, profile=.6, affect='EDGES', clamp_overlap=True)
        m = Matrix.Translation(at) @ (Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X'))
        bmesh.ops.transform(t, matrix=m, verts=t.verts)
        c = (*rgb(C[color]), 1)
        remap = {v: self.bm.verts.new(v.co) for v in t.verts}
        for f in t.faces:
            n = self.bm.faces.new([remap[v] for v in f.verts])
            n.smooth = smooth
            for l in n.loops:
                l[self.col] = c
        t.free()
        return self

    def box(self, size, color, at, bevel=.05, **k):
        return self.add(lambda t: bmesh.ops.create_cube(t, size=1), color, at, scale=size, bevel=bevel, **k)

    def cyl(self, r, h, color, at, r2=None, seg=16, bevel=0, **k):
        return self.add(lambda t: bmesh.ops.create_cone(t, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h),
                        color, at, bevel=bevel, **k)

    def ball(self, r, color, at, sub=2, **k):
        return self.add(lambda t: bmesh.ops.create_icosphere(t, subdivisions=sub, radius=r), color, at, **k)

    def torus(self, R, r, color, at, a0=0., a1=math.tau, seg=28, sides=10, **k):
        def make(t):
            full = abs(a1 - a0 - math.tau) < 1e-4
            rings = []
            for i in range(seg if full else seg + 1):
                a = a0 + (a1 - a0) * i / seg
                rings.append([t.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
                              for b in (math.tau * j / sides for j in range(sides))])
            for i in range(seg):
                p, q = rings[i], rings[(i + 1) % len(rings)]
                for j in range(sides):
                    t.faces.new((p[j], q[j], q[(j + 1) % sides], p[(j + 1) % sides]))
            if not full:
                t.faces.new(rings[0]); t.faces.new(rings[-1][::-1])
        return self.add(make, color, at, smooth=True, **k)

    def beam(self, a, b, r, color, seg=8):
        a, b = Vector(a), Vector(b)
        d = b - a
        q = d.to_track_quat('Z', 'Y').to_euler()
        m = d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        return self.add(lambda t: (bmesh.ops.create_cone(t, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length),
                                   bmesh.ops.transform(t, matrix=m, verts=t.verts)), color, (a + b) / 2)

    def shade(self, ground, rays=40, reach=3.5):
        """Soft contact shading: darken corners that see less open sky."""
        for _ in range(2):
            long = [e for e in self.bm.edges if e.calc_length() > 1.5]
            if long:
                bmesh.ops.subdivide_edges(self.bm, edges=long, cuts=1, use_grid_fill=True)
        self.bm.normal_update()
        tree = BVHTree.FromBMesh(self.bm)
        cache = {}
        for f in self.bm.faces:
            for l in f.loops:
                n = l.vert.normal if f.smooth else f.normal
                key = (l.vert.index, tuple(round(x, 2) for x in n)) if l.vert.index >= 0 else id(l)
                if key not in cache:
                    o = l.vert.co + n * .03 + (f.calc_center_median() - l.vert.co) * .04
                    hit = 0.
                    for i in range(rays):
                        z = (i + .5) / rays
                        a = i * 2.39996
                        s = math.sqrt(1 - z * z)
                        up = n.to_track_quat('Z', 'Y') @ Vector((s * math.cos(a), s * math.sin(a), z))
                        loc, _, _, dist = tree.ray_cast(o, up, reach)
                        g = (-o.z / up.z) if ground and up.z < -1e-3 else reach
                        d = min(dist if dist is not None else reach, max(g, 0))
                        hit += (1 - d / reach) * z
                    cache[key] = 1 - .72 * min(1, hit / (rays * .5))
                k = cache[key]
                c = l[self.col]
                l[self.col] = (c[0] * k, c[1] * (k * .97 + .0), c[2] * min(1, k * 1.04), 1)

    def done(self, ground=True):
        self.bm.verts.index_update()
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        self.shade(ground)
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        me.color_attributes.active_color = me.color_attributes['Col']
        me.color_attributes.render_color_index = 0
        me.materials.append(MAT)
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        print(f'{self.name:12} {len(me.polygons)} faces')


MAT = bpy.data.materials.new('paint')
MAT.use_nodes = True
nt = MAT.node_tree
vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None) or nt.nodes.new('ShaderNodeBsdfPrincipled')
nt.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = .75
X90 = (math.pi / 2, 0, 0)
Y90 = (0, math.pi / 2, 0)

# ---------------------------------------------------------------- rickshaw
a = Asset('rickshaw')
a.box((1.5, 3.1, .2), 'dark', (0, .05, .5))
a.box((1.66, 1.5, .78), 'green', (0, .85, .95), .12)
a.box((1.7, 1.54, .1), 'yellow', (0, .85, 1.33), .03)
a.box((1.3, .42, .28), 'red', (0, .75, 1.32), .08)
a.box((1.36, .2, .75), 'red', (0, 1.28, 1.6), .08)
a.box((.8, .5, .26), 'red', (0, -.42, 1.02), .08)
a.box((1.24, .8, .84), 'green', (0, -1.18, .98), .18, shape=lambda v: (v.x * (1 if v.y > 0 else .72), v.y, v.z))
a.box((.95, .06, .1), 'yellow', (0, -1.6, 1.12), .02)
a.cyl(.21, .16, 'steel', (0, -1.62, .93), rot=X90, bevel=.03)
a.cyl(.16, .18, 'cream', (0, -1.64, .93), rot=X90)
for x in (-1, 1):
    a.cyl(.07, .1, 'orange', (x * .36, -1.58, 1.0), rot=X90, seg=10)
    a.beam((x * .56, -1.05, 1.36), (x * .7, -.72, 2.28), .045, 'yellow')
    a.beam((x * .78, .16, 1.3), (x * .78, .16, 2.28), .045, 'yellow')
    a.beam((x * .78, 1.52, 1.3), (x * .78, 1.52, 2.28), .045, 'yellow')
    a.beam((x * .1, -.86, 1.42), (x * .4, -.78, 1.5), .035, 'dark')
    a.box((.32, .8, .12), 'yellow', (x * .8, 1.0, .74), .04)
    a.beam((x * .58, -1.2, 1.4), (x * .8, -1.22, 1.62), .02, 'steel')
    a.box((.2, .04, .15), 'steel', (x * .84, -1.22, 1.66), .02)
    for i in range(9):
        y = -.85 + i * .3
        a.cyl(.055, .16, ('red', 'cream', 'teal')[i % 3], (x * .88, y, 2.16), r2=.015, seg=8, rot=(math.pi, 0, 0))
a.box((1.2, .05, .82), 'glass', (0, -.9, 1.82), .015, rot=(-.36, 0, 0))
a.box((1.78, 2.72, .2), 'red', (0, .36, 2.34), .09)
a.box((1.5, 2.3, .12), 'orange', (0, .4, 2.48), .05)
for i in range(7):
    a.cyl(.05, .15, ('cream', 'yellow')[i % 2], (-.66 + i * .22, 1.74, 2.16), r2=.015, seg=8, rot=(math.pi, 0, 0))
a.box((1.56, .1, .5), 'blue', (0, -1.0, 2.62), .04, rot=(-.16, 0, 0))
a.cyl(.3, .1, 'yellow', (0, -1.05, 2.86), rot=(math.pi / 2 - .16, 0, 0), seg=18, bevel=.02)
a.cyl(.19, .13, 'red', (0, -1.06, 2.86), rot=(math.pi / 2 - .16, 0, 0), seg=18)
for x in (-.6, .6):
    a.cyl(.13, .12, 'pink', (x, -1.04, 2.76), rot=(math.pi / 2 - .16, 0, 0), seg=12)
a.box((1.3, .08, .12), 'steel', (0, 1.64, .62), .03)
a.done()

a = Asset('wheel')
a.cyl(.36, .2, 'dark', (0, 0, 0), rot=Y90, seg=20, bevel=.05)
a.cyl(.2, .23, 'yellow', (0, 0, 0), rot=Y90, seg=14)
a.cyl(.08, .27, 'red', (0, 0, 0), rot=Y90, seg=8)
a.done(False)

# ---------------------------------------------------------------- landmarks
def shop(a, w, d, h, wall, trim, door='dark'):
    a.box((w + .8, d + .8, .3), 'stone', (0, 0, .15), .06)
    a.box((w, d, h), wall, (0, 0, .3 + h / 2), .08)
    a.box((w + .35, d + .35, .35), trim, (0, 0, .3 + h), .08)
    a.box((1.7, .16, 2.4), trim, (0, -d / 2 - .02, 1.5), .04)
    a.box((1.35, .2, 2.15), door, (0, -d / 2 - .05, 1.4), .03)
    for x in (-1, 1):
        a.box((w * .24, .16, 1.35), 'white', (x * w * .32, -d / 2 - .02, 1.95), .04)
        a.box((w * .24 - .25, .2, 1.1), 'glass', (x * w * .32, -d / 2 - .04, 1.95), .02)
        a.box((w * .27, .3, .12), trim, (x * w * .32, -d / 2 - .08, 1.2), .03)


a = Asset('ghl')
shop(a, 9, 5, 3.6, 'cream', 'red')
a.box((5.4, 2.9, .7), 'red', (0, .2, 4.6), .2)
a.torus(2.5, .55, 'orange', (0, .2, 4.9), a0=.35, a1=math.pi - .35, rot=(math.pi / 2, 0, 0), sides=14)
for x in (-1, 1):
    a.cyl(1.0, .9, 'orange', (x * 2.35, .2, 5.55), seg=20, bevel=.18, rot=(0, x * -.25, 0))
    a.cyl(.72, .1, 'dark', (x * 2.45, .2, 5.07), seg=20, rot=(0, x * -.25, 0))
a.cyl(1.0, .3, 'white', (0, -1.3, 4.65), seg=24, rot=X90, bevel=.05)
for i in range(9):
    t = i * math.tau / 9
    a.cyl(.15, .36, 'dark', (.7 * math.cos(t), -1.32, 4.65 + .7 * math.sin(t)), seg=10, rot=X90)
a.done()

a = Asset('ai')
shop(a, 6, 4.6, 3.1, 'teal', 'yellow')
base, top = 1.7, .35
for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
    a.beam((sx * base, sy * base * .8, 3.4), (sx * top, sy * top, 11.2), .11, 'red')
for i in range(5):
    k0, k1 = i / 5, (i + 1) / 5
    z0, z1 = 3.4 + 7.8 * k0, 3.4 + 7.8 * k1
    r0, r1 = base + (top - base) * k0, base + (top - base) * k1
    pts = ((-1, -1), (1, -1), (1, 1), (-1, 1))
    for j in range(4):
        p, q = pts[j], pts[(j + 1) % 4]
        ky0, ky1 = .8 + .2 * k0, .8 + .2 * k1
        a.beam((p[0] * r1, p[1] * r1 * ky1, z1), (q[0] * r1, q[1] * r1 * ky1, z1), .06, 'white')
        a.beam((p[0] * r0, p[1] * r0 * ky0, z0), (q[0] * r1, q[1] * r1 * ky1, z1), .05, 'white')
a.cyl(.09, 1.6, 'steel', (0, 0, 12), seg=8)
a.ball(.45, 'yellow', (0, 0, 12.9), smooth=True)
a.done()

a = Asset('signal')
a.torus(1.0, .09, 'yellow', (0, 0, 0), sides=8, seg=36)
a.done(False)

a = Asset('text')
shop(a, 7.6, 4.8, 3.2, 'pink', 'plum')
a.box((5.4, .7, 3.5), 'white', (0, -.4, 5.6), .12, rot=(-.1, 0, 0))
f = -.84
a.beam((-2.55, f - .14, 7.15), (0, f + .06, 5.3), .1, 'red'); a.beam((2.55, f - .14, 7.15), (0, f + .06, 5.3), .1, 'red')
a.beam((-2.5, f + .16, 4.05), (-.75, f + .06, 5.72), .07, 'red'); a.beam((2.5, f + .16, 4.05), (.75, f + .06, 5.72), .07, 'red')
a.cyl(.62, 2.1, 'red', (5.1, -2.6, 1.35), seg=20, bevel=.05)
a.cyl(.72, .3, 'dark', (5.1, -2.6, .2), seg=20)
a.ball(.66, 'red', (5.1, -2.6, 2.4), scale=(1, 1, .5), smooth=True)
a.box((.72, .16, .12), 'dark', (5.1, -3.18, 1.95), .02)
a.box((.6, .1, .5), 'white', (5.1, -3.18, 1.45), .02)
a.done()

a = Asset('auto')
shop(a, 9, 5, 3.0, 'yellow', 'dark')
for i in range(3):
    x = -3 + i * 3
    a.add(lambda t: bmesh.ops.create_cube(t, size=1), 'blue', (x, 0, 4.2), scale=(2.9, 4.9, 1.5), bevel=.05,
          shape=lambda v: (v.x if v.z < 0 else -.42 + (v.x + .5) * .12, v.y, v.z))
a.cyl(.45, 3.2, 'brick', (4.0, 1.6, 5.2), seg=14, bevel=.05)
a.cyl(.56, .35, 'cream', (4.0, 1.6, 6.8), seg=14, bevel=.04)
a.done()

a = Asset('gear')
a.cyl(1.35, .5, 'orange', (0, 0, 0), rot=X90, seg=28, bevel=.06)
for i in range(10):
    t = i * math.tau / 10
    a.box((.52, .46, .62), 'orange', (1.52 * math.cos(t), 0, 1.52 * math.sin(t)), .07, rot=(0, math.pi / 2 - t, 0))
a.cyl(.8, .56, 'cream', (0, 0, 0), rot=X90, seg=24, bevel=.04)
a.cyl(.36, .64, 'dark', (0, 0, 0), rot=X90, seg=16)
a.done(False)

a = Asset('code')
a.box((9.6, 5.6, .3), 'stone', (0, 0, .15), .06)
a.box((8.6, 2.6, 3.2), 'brick', (0, 1.2, 1.9), .08)
a.box((8.2, .8, 1.15), 'wood', (0, -1.0, .88), .06)
a.box((8.6, 1.1, .14), 'cream', (0, -1.05, 1.5), .04)
for i in range(9):
    a.box((.98, 2.5, .1), ('red', 'white')[i % 2], (-3.92 + i * .98, -1.1, 3.2), .02, rot=(.3, 0, 0))
for x in (-4.2, 4.2):
    a.beam((x, -2.2, .3), (x, -2.2, 2.9), .07, 'dark')
a.box((5.2, 2.8, .24), 'steel', (-.7, .9, 3.75), .08)
a.box((4.4, 1.3, .06), 'dark', (-.7, .7, 3.89), .02)
a.box((5.2, .2, 3.3), 'steel', (-.7, 2.35, 5.45), .08, rot=(-.16, 0, 0))
a.box((4.75, .1, 2.85), 'plum', (-.7, 2.22, 5.45), .02, rot=(-.16, 0, 0))
for i, (x, w, c) in enumerate([(-2.3, 1.2, 'orange'), (-1.5, 2.0, 'yellow'), (-1.7, 1.5, 'pink'), (-1.0, 1.6, 'teal'), (-2.4, 1.0, 'orange')]):
    z = 6.35 - i * .43
    a.box((w, .06, .17), c, (x, 2.14 + (z - 5.45) * .16, z), .01, rot=(-.16, 0, 0))
a.cyl(.62, 1.15, 'white', (3.3, .8, 4.3), r2=.82, seg=20, bevel=.05)
a.cyl(.72, .06, 'chai', (3.3, .8, 4.88), seg=20)
a.torus(.36, .1, 'white', (4.12, .8, 4.35), rot=X90, seg=16, sides=8)
for x in (-3, -1, 1, 3):
    a.cyl(.32, .12, 'teal', (x, -2.35, .95), seg=12, bevel=.02)
    a.cyl(.06, .6, 'dark', (x, -2.35, .6), seg=6)
a.done()

a = Asset('data')
a.cyl(4.0, .3, 'stone', (0, 0, .15), seg=28, bevel=.06)
for i in range(6):
    t = math.tau * (i + .5) / 6
    x, y = 2.35 * math.cos(t), 2.35 * math.sin(t)
    x2, y2 = 2.35 * math.cos(t + math.tau / 6), 2.35 * math.sin(t + math.tau / 6)
    a.beam((x * 1.18, y * 1.18, .3), (x, y, 4.6), .17, 'steel')
    a.beam((x * 1.1, y * 1.1, 2.3), (x2 * 1.1, y2 * 1.1, 2.3), .08, 'steel')
    a.beam((x * 1.1, y * 1.1, 2.3), (x2, y2, 4.4), .06, 'steel')
a.cyl(.35, 4.4, 'blue', (0, 0, 2.4), seg=12)
for i, c in enumerate(('blue', 'teal', 'blue')):
    a.cyl(3.0, 1.55, c, (0, 0, 5.5 + i * 1.72), seg=32, bevel=.14)
    a.cyl(2.86, .3, 'cream', (0, 0, 6.36 + i * 1.72), seg=32)
    for j in range(3):
        a.ball(.13, 'yellow', (-.45 + j * .45, -2.98, 5.5 + i * 1.72), sub=1)
a.cyl(3.15, .9, 'red', (0, 0, 10.15), r2=.5, seg=32, bevel=.04)
a.ball(.32, 'yellow', (0, 0, 10.85), smooth=True)
a.done()

a = Asset('chowk')
for i, (r, c) in enumerate(((5.2, 'stone'), (4.4, 'cream'), (3.6, 'stone'))):
    a.cyl(r, .35, c, (0, 0, .18 + i * .35), seg=40, bevel=.05)
a.cyl(1.7, 2.6, 'white', (0, 0, 2.3), r2=1.35, seg=8, bevel=.05)
a.cyl(1.75, .35, 'green', (0, 0, 3.7), seg=8, bevel=.06)
a.cyl(1.15, 4.4, 'cream', (0, 0, 6.0), r2=.8, seg=8, bevel=.04)
for z in (4.9, 6.2, 7.5):
    a.cyl(1.2 - (z - 4) * .08, .16, 'orange', (0, 0, z), seg=8, bevel=.03)
a.cyl(1.35, .3, 'green', (0, 0, 8.3), seg=8, bevel=.06)
for i in range(8):
    t = (i + .5) * math.tau / 8
    a.beam((.85 * math.cos(t), .85 * math.sin(t), 8.4), (.85 * math.cos(t), .85 * math.sin(t), 9.7), .09, 'white')
a.cyl(1.2, .22, 'green', (0, 0, 9.8), seg=8, bevel=.04)
a.ball(1.0, 'orange', (0, 0, 9.95), sub=3, scale=(1, 1, 1.25), smooth=True)
a.cyl(.06, 1.0, 'yellow', (0, 0, 11.6), seg=8)
a.ball(.17, 'yellow', (0, 0, 12.0), smooth=True)
a.done()

# ---------------------------------------------------------------- town filler
a = Asset('house')
a.box((3.8, 3.4, 3.2), 'white', (0, 0, 1.6), .06)
a.box((4.0, 3.6, .24), 'cream', (0, 0, 3.25), .04)
a.box((2.2, 2.0, 1.9), 'white', (-.6, .4, 4.2), .06)
a.box((2.4, 2.2, .2), 'cream', (-.6, .4, 5.2), .04)
a.cyl(.42, .8, 'grey', (1.2, .8, 3.8), seg=12, bevel=.05)
a.box((.85, .14, 1.8), 'wood', (.9, -1.7, .95), .03)
for x, z in ((-.9, 1.9), (-1.0, 4.2), (0, 4.2)):
    y = -1.7 if z < 3 else -.6
    a.box((.95 if z < 3 else .6, .14, .95 if z < 3 else .7), 'teal', (x, y, z), .03)
a.done()

a = Asset('tree')
a.cyl(.2, 1.7, 'wood', (0, 0, .85), r2=.13, seg=8)
for p, r, c in (((0, 0, 2.5), 1.15, 'leaf'), ((.6, .25, 3.0), .8, 'leaf2'), ((-.5, -.3, 3.2), .75, 'leaf2'), ((.05, 0, 3.7), .65, 'leaf')):
    a.ball(r, c, p, sub=2, shape=lambda v: v * random.uniform(.93, 1.07))
a.done()

a = Asset('palm')
pts = [Vector((.55 * (i / 6) ** 2, 0, i * .85)) for i in range(7)]
for i in range(6):
    a.cyl(.21 - i * .015, .95, ('wood', 'chai')[i % 2], (pts[i] + pts[i + 1]) / 2, r2=.17 - i * .015, seg=8, rot=(0, .06 * i, 0))
for i in range(8):
    t = i * math.tau / 8
    for k in range(3):
        r = .55 + k * .75
        a.box((.95, .42 - k * .1, .08), ('leaf', 'leaf2')[i % 2], (pts[-1].x + r * math.cos(t), r * math.sin(t), 5.15 + .12 - k * k * .24), .02, rot=(0, .15 + k * .42, t))
a.ball(.2, 'chai', (pts[-1].x + .2, .15, 4.95)); a.ball(.2, 'chai', (pts[-1].x - .15, -.15, 4.95))
a.done()

a = Asset('lamp')
a.cyl(.2, .3, 'dark', (0, 0, .15), seg=10)
a.cyl(.07, 3.4, 'dark', (0, 0, 1.8), seg=8)
a.beam((0, 0, 3.4), (0, -.75, 3.65), .05, 'dark')
a.cyl(.26, .2, 'dark', (0, -.78, 3.6), r2=.1, seg=10)
a.ball(.17, 'yellow', (0, -.78, 3.46), sub=1)
a.done()

a = Asset('boat')
a.box((1.5, 4.4, .8), 'blue', (0, 0, .3), .1, shape=lambda v: (v.x * (1 if v.z > 0 else .6) * (1 if v.y > 0 else .35), v.y, v.z))
a.box((1.1, 2.6, .1), 'cream', (0, .5, .66), .02)
a.beam((0, .3, .6), (0, .3, 4), .06, 'wood')
a.add(lambda t: bmesh.ops.create_cube(t, size=1), 'orange', (0, 1.05, 2.4), scale=(.06, 1.5, 2.8), shape=lambda v: (v.x, v.y if v.z < 0 or v.y < 0 else -.45, v.z))
a.done(False)

out = sys.argv[1]
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_apply=True, export_animations=False,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_texcoords=False)
bpy.ops.wm.save_as_mainfile(filepath='town.blend')
