// Et postkort på en flate: hvit ramme, fotografiet, stedsnavnet nederst og et frimerke. Brukes både i 3D og i 2D-utgaven.
export function lagKort(nr) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), im = new Image(), W = 1100, B = 34; let klar = false, tekst = '', venter = []; c.width = W; c.height = 880; im.src = `/bilde-kart-${nr}.webp`;
  const tegn = () => { const h = c.height - B - 128; x.clearRect(0, 0, W, c.height); x.fillStyle = '#fffdf6'; x.beginPath(); x.roundRect(0, 0, W, c.height, 26); x.fill(); const s = Math.max((W - 2 * B) / im.width, h / im.height), w = (W - 2 * B) / s, k = h / s; x.save(); x.beginPath(); x.roundRect(B, B, W - 2 * B, h, 12); x.clip(); x.drawImage(im, (im.width - w) / 2, (im.height - k) / 2, w, k, B, B, W - 2 * B, h); x.restore();
    x.fillStyle = '#a5122a'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 78; do x.font = `400 ${f}px 'Titan One',sans-serif`; while (x.measureText(tekst).width > W - 2 * B - 40 && (f -= 4) > 30); x.fillText(tekst, W / 2, c.height - 60); };
  im.onload = () => { klar = true; tegn(); venter.forEach(f => f(c)); venter = []; };
  return { klar: f => klar ? f(c) : venter.push(f), tekst: (t, etter) => { tekst = t; if (klar) { tegn(); etter?.(); } else venter.push(() => { tegn(); etter?.(); }); }, get flate() { return klar ? c : null; } };
}
