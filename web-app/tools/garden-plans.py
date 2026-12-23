"""Draws the Burle Marx garden plans used on the site and writes src/components/garden/plans.ts.

    pip install shapely && python3 tools/garden-plans.py

A plan works like one of his gouache garden plans: an outline is cut by winding paths, so every bed fits its neighbour
and the path between them keeps the same width everywhere. Each bed is found by a point inside it and is either a photo
("ph") or a flat colour ("teal", "guava", "mango", "leaf", "linen").
Move the points of a cut and run this again; never edit plans.ts by hand.
"""
import json, os
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union


def spline(pts, closed=False, n=24):
    """Smooth curve through the points (centripetal enough for hand-placed points)."""
    p = [pts[-1], *pts, pts[0], pts[1]] if closed else [pts[0], *pts, pts[-1]]
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
        for k in range(n):
            t = k / n
            out.append(tuple(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t
                                    + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    if not closed:
        out.append(pts[-1])
    return out


def path(poly):
    pts = list(poly.simplify(0.35).exterior.coords)[:-1]
    f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts) + 'Z'


def plan(w, h, outline, cuts, beds, gap=16, r=26, islands=()):
    base = Polygon(spline(outline, True)).buffer(0).intersection(box(-50, -50, w + 50, h + 50))
    holes = [Polygon(spline(i, True)).buffer(0) for i in islands]
    lines = unary_union([LineString(spline(c)).buffer(gap / 2) for c in cuts] + [i.exterior.buffer(gap / 2) for i in holes])
    parts = base.difference(lines)
    parts = [g.buffer(14).buffer(-14 - r).buffer(r) for g in getattr(parts, 'geoms', [parts])]
    parts = [q for g in parts for q in getattr(g, 'geoms', [g]) if not q.is_empty]
    out = []
    for kind, x, y in beds:
        hit = [q for q in parts if q.contains(Point(x, y))]
        if not hit:
            raise SystemExit(f'no bed at {kind} {x},{y}')
        q = Polygon(hit[0].exterior)
        a, b, c, d = q.bounds
        out.append({'k': kind, 'd': path(q), 'b': [round(v, 1) for v in (a, b, c - a, d - b)]})
    return {'w': w, 'h': h, 'beds': out}


PLANS = {
    # Desktop hero: bleeds off the right edge.
    'heroDesk': plan(1000, 900,
        [(230, -60), (120, 90), (40, 260), (110, 420), (60, 590), (130, 760), (290, 850), (420, 960), (1080, 960), (1080, -60)],
        [[(640, -90), (600, 120), (520, 260), (575, 400), (640, 520), (560, 660), (500, 800), (560, 990)],
         [(-20, 520), (110, 455), (260, 420), (420, 470), (590, 440), (760, 370), (900, 420), (1040, 350), (1300, 330)],
         [(290, -90), (210, 60), (150, 240), (215, 400), (180, 520), (225, 680), (400, 790), (530, 780)],
         [(880, -90), (850, 60), (915, 210), (890, 330), (900, 420)],
         [(540, 700), (680, 800), (860, 760), (930, 610), (1040, 560), (1300, 540)]],
        [('ph', 370, 200), ('ph', 740, 200), ('ph', 390, 600), ('ph', 760, 580),
         ('teal', 130, 250), ('mango', 125, 600), ('leaf', 990, 150), ('guava', 900, 860), ('teal', 350, 850)]),
    # Phone hero: the four treats meet in the middle, where the pineapple seal lands.
    'heroPhone': plan(780, 640,
        [(-40, 51), (120, -34), (400, -42), (660, -34), (820, 59), (830, 321), (810, 549), (640, 630), (430, 604), (210, 634), (30, 583), (-50, 355)],
        [[(420, -68), (370, 76), (425, 194), (385, 313), (340, 422), (410, 524), (370, 676)],
         [(-80, 279), (90, 330), (240, 283), (390, 313), (540, 346), (690, 283), (860, 330)],
         [(-80, 182), (40, 152), (95, 59), (210, 8), (240, -68)],
         [(860, 461), (735, 473), (690, 558), (560, 592), (540, 676)]],
        [('ph', 230, 169), ('ph', 600, 152), ('ph', 180, 473), ('ph', 560, 456), ('teal', 30, 68), ('guava', 750, 558)], gap=14, r=22),
    'boxesDesk': plan(1200, 640,
        [(30, 90), (190, 10), (430, 40), (680, 5), (930, 35), (1140, 20), (1190, 170), (1165, 340), (1195, 520), (1060, 625), (800, 600), (560, 635), (300, 605), (100, 625), (10, 470), (45, 280)],
        [[(560, -60), (520, 120), (590, 300), (520, 470), (570, 700)],
         [(575, 330), (720, 290), (870, 350), (1020, 300), (1260, 345)],
         [(850, -60), (890, 90), (840, 220), (870, 350), (920, 480), (870, 700)],
         [(-40, 420), (70, 440), (130, 540), (260, 580), (300, 700)],
         [(1040, -40), (1080, 60), (1150, 110), (1260, 120)]],
        [('ph', 300, 280), ('ph', 710, 160), ('ph', 1000, 200), ('ph', 710, 470), ('ph', 1040, 470), ('mango', 60, 540), ('guava', 1150, 50)], r=22),
    'boxesPhone': plan(780, 980,
        [(40, 80), (230, 15), (470, 45), (700, 20), (765, 180), (740, 420), (770, 660), (735, 900), (560, 965), (330, 940), (110, 965), (15, 830), (45, 600), (10, 330)],
        [[(-60, 440), (120, 400), (320, 450), (540, 395), (840, 440)],
         [(400, 420), (360, 560), (420, 700), (370, 840), (400, 1040)],
         [(-60, 680), (120, 720), (290, 670), (420, 700), (590, 735), (840, 670)],
         [(560, -40), (610, 70), (700, 130), (840, 130)]],
        [('ph', 350, 230), ('ph', 200, 570), ('ph', 580, 560), ('ph', 200, 820), ('ph', 580, 840), ('guava', 710, 60)], gap=14, r=22),
    # The tasting row: a winding border of eight beds. Phones swipe along it, desktop sees it whole.
    'treats': plan(2400, 760,
        [(-20, 120), (240, 40), (560, 110), (880, 30), (1200, 100), (1540, 25), (1860, 95), (2160, 30), (2420, 110),
         (2425, 600), (2160, 725), (1850, 650), (1540, 730), (1220, 660), (900, 735), (580, 655), (260, 730), (-20, 640)],
        [[(330, -60), (270, 170), (345, 380), (290, 580), (350, 840)],
         [(600, -60), (665, 180), (590, 380), (650, 590), (590, 840)],
         [(930, -60), (870, 180), (945, 390), (885, 590), (940, 840)],
         [(1190, -60), (1250, 180), (1180, 390), (1240, 590), (1190, 840)],
         [(1520, -60), (1465, 180), (1540, 390), (1480, 590), (1530, 840)],
         [(1790, -60), (1850, 180), (1780, 390), (1840, 590), (1790, 840)],
         [(2110, -60), (2060, 180), (2130, 390), (2070, 590), (2120, 840)]],
        [('ph', 140, 380), ('ph', 460, 380), ('ph', 770, 380), ('ph', 1060, 380), ('ph', 1360, 380), ('ph', 1660, 380), ('ph', 1950, 380), ('ph', 2260, 380)], r=30),
    'dolly': plan(800, 860,
        [(-60, 40), (180, 20), (400, 60), (620, 20), (770, 150), (740, 380), (785, 600), (690, 810), (470, 840), (240, 815), (-60, 850)],
        [[(270, -60), (160, 110), (190, 300), (120, 480), (170, 640), (330, 745), (560, 735), (690, 640), (840, 640)],
         [(560, -60), (640, 110), (600, 280), (660, 460), (690, 640)],
         [(-120, 470), (0, 440), (120, 480)]],
        [('ph', 400, 380), ('teal', 40, 220), ('guava', 50, 660), ('mango', 710, 300)]),
}

here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, '../src/components/garden/plans.ts'), 'w') as f:
    f.write('// Made by tools/garden-plans.py. Do not edit by hand: change the plan there and run it again.\n'
            "export type BedKind = 'ph' | 'teal' | 'guava' | 'mango' | 'leaf' | 'linen';\n"
            'export type Plan = { w: number; h: number; beds: { k: BedKind; d: string; b: number[] }[] };\n'
            'export type PlanName = ' + ' | '.join(f"'{k}'" for k in PLANS) + ';\n'
            'export const PLANS: Record<PlanName, Plan> = ' + json.dumps(PLANS, separators=(',', ':')) + ' as Record<PlanName, Plan>;\n')
