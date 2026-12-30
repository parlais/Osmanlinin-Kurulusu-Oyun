"""Birim, işaret ve üçgen sınırı kontrolleri."""
import unittest
import numpy as np
from denetle import dist,cKDTree
from rapor import matches


def distances(tri,points):
    t=np.asarray(tri,dtype=float)
    return dist(np.asarray(points,dtype=float),t,cKDTree(t.mean(1)))


class SurfaceTests(unittest.TestCase):
    def test_inside_edges_and_outside(self):
        tri=[[0,0,0],[1,0,0],[0,1,0]]
        samples=[[.25,.25,.003],[0,.2,-.001],[-.003,0,-.004],[.75,.75,0]]
        for triangle in (tri,tri[::-1]):
            np.testing.assert_allclose(distances([triangle],samples),[3,1,5,250*np.sqrt(2)])

    def test_degenerate_triangle(self):
        tri=[[0,0,0],[0,0,0],[0,.1,0]]
        np.testing.assert_allclose(distances([tri],[[.004,.04,0]]),[4])

    def test_closest_surface(self):
        flat=np.asarray([[0,0,0],[1,0,0],[0,1,0]])
        triangles=[flat+np.array([0,0,i*.01]) for i in range(25)]
        np.testing.assert_allclose(distances(triangles,[[.1,.1,.154]]),[4])

    def test_source_check(self):
        row=dict(hdSha256='a',sha256='b',ucgen=32000)
        entry=dict(hd=dict(sha256='a'),hafif=dict(sha256='b',ucgen=32000))
        self.assertTrue(matches(row,entry))
        self.assertFalse(matches(row,None))
        for k,v in [('hdSha256','b'),('sha256','c'),('ucgen',32001)]:
            self.assertFalse(matches({**row,k:v},entry))


if __name__=='__main__':
    unittest.main()
