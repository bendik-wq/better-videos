"""Skrotdelene til byggelekene. Del 1 til 17 ligger i deler_a.py, resten og haugen, setet og rampa i deler_b.py."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try: from deler_a import deler_a
except ImportError as e: print('uten deler_a:', e, flush=True); deler_a = lambda L: []
from deler_b import deler_b
def bygg(L): return deler_a(L) + deler_b(L)
