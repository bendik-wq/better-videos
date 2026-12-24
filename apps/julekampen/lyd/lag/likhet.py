"""Er det som ble hørt, det samme som teksten? Skrivemåter som låter likt, regnes som like."""
import re

TALL = {'1': 'en', '2': 'to', '3': 'tre', '4': 'fire', '10': 'ti', '5': 'fem', '100': 'hundre'}
def ren(s):
    s = re.sub(r'\d+', lambda m: TALL.get(m[0], m[0]), s.lower().replace('é', 'e')); s = re.sub(r'\bdet\b', 'de', re.sub(r'\bog\b', 'å', s)); s = re.sub(r'[^a-zæøå]', '', s)
    for a, b in (('quiz', 'kviss'), ('kvizz', 'kviss'), ('ett', 'et'), ('jøss', 'jøs'), ('vinder', 'vinner'), ('scroll', 'skroll'), ('dyret', 'dyre'), ('hv', 'v')): s = s.replace(a, b)  # to skrivemåter av samme lyd
    return re.sub('m{3,}', 'mm', s)  # «mmm» er like godt om det er langt eller kort
def avstand(a, b):
    r = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        n = [i]
        for j, y in enumerate(b, 1): n.append(min(r[j] + 1, n[-1] + 1, r[j - 1] + (x != y)))
        r = n
    return r[-1]
