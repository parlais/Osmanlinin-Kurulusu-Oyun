"""Metre cinsinden plan geometrisi. X sağa, Z aşağıya artar, dönüş Y eksenindedir."""
from math import cos, sin, hypot

EPS = 1e-6


def taban(p, boyut):
    """Yerel X ve Z ölçülerini döndür, merkeze yerleştir."""
    w, d = (n * p["scale"] / 2 for n in boyut)
    c, s = cos(p["yaw"]), sin(p["yaw"])
    return [(p["x"] + c * x + s * z, p["z"] - s * x + c * z)
            for x, z in [(-w, -d), (w, -d), (w, d), (-w, d)]]


def kenar(poly):
    return zip(poly, poly[1:] + poly[:1])


def ayrik(a, b, pay=0):
    """Ayırıcı eksen testi. Yalnızca dışbükey tabanlar içindir."""
    for p in (a, b):
        for (x1, z1), (x2, z2) in kenar(p):
            u, v = z1 - z2, x2 - x1
            esik = hypot(u, v) * pay - EPS
            pa = [x*u + z*v for x, z in a]
            pb = [x*u + z*v for x, z in b]
            if min(pa) - max(pb) >= esik or min(pb) - max(pa) >= esik:
                return True
    return False


def capraz(a, b, p):
    return (b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])


def kesisir(a, b, c, d):
    return (capraz(a, b, c) * capraz(a, b, d) < -EPS and
            capraz(c, d, a) * capraz(c, d, b) < -EPS)


def uzaklik(p, a, b):
    """Bir noktadan sonlu yol parçasına en yakın mesafe."""
    x, z = p[0]-a[0], p[1]-a[1]
    dx, dz = b[0]-a[0], b[1]-a[1]
    t = min(1, max(0, (x*dx+z*dz) / max(EPS, dx*dx+dz*dz)))
    return hypot(x-t*dx, z-t*dz)


def icinde(p, poly):
    x, z = p
    odd = False
    for a, b in kenar(poly):
        if (a[1] > z) != (b[1] > z) and x < a[0] + (z-a[1])*(b[0]-a[0])/(b[1]-a[1]):
            odd = not odd
    return odd


def su_kontrolu(rect, water, gemi=False):
    """Kıyı kıvrımlı olabilir. Kenar kesişimini ve içeride kalan adaları da sına."""
    for poly in water:
        if any(kesisir(a, b, c, d) for a, b in kenar(rect) for c, d in kenar(poly)):
            return False
        if gemi and all(icinde(p, poly) for p in rect):
            return True
        if not gemi and (any(icinde(p, poly) for p in rect) or any(icinde(p, rect) for p in poly)):
            return False
    return not gemi


def yol_acik(rect, road, width):
    for a, b in zip(road, road[1:]):
        if icinde(a, rect) or icinde(b, rect):
            return False
        if any(uzaklik(p, a, b) < width/2 - EPS for p in rect):
            return False
        for c, d in kenar(rect):
            if kesisir(a, b, c, d) or min(uzaklik(a, c, d), uzaklik(b, c, d)) < width/2 - EPS:
                return False
    return True
