"""Bygger modellene til én lek i Blender: python modeller/lek.py <id>. Leken har leker/<id>/modell.py med bygg(L), der L er verktøyene i lag.py."""
import sys, os, importlib.util
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import lag as L
navn = sys.argv[1]; s = importlib.util.spec_from_file_location('modell', f'leker/{navn}/modell.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
L.nullstill(); obs = m.bygg(L)
for o in obs: assert o.name.startswith(navn + '_'), f'{o.name} må begynne med {navn}_'
L.ut(f'lek-{navn}', obs)
