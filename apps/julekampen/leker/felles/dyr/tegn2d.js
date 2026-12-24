// Dyrene i 2D-utgaven: hodene fra /dyr.webp på en liten kropp, så de kan gå, angripe og løfte på beinet.
import { DYR } from './dyr.js';
let ark = null, flate = null; const TAU = Math.PI * 2;
// x, y er der føttene står, h er høyden i bildepunkter. mot: 1 ser mot høyre, -1 mot venstre. gaa: 0-1 hvor mye det går. bein: 0-1 løftet bakbein. fin og vaat som i flokk.js
export function tegnDyr(c, d, x, y, h, { mot = 1, gaa = 0, bein = 0, fin = 0, vaat = 0, t = 0, vinkel = 0, halsband = '', sp = 0 } = {}) {
  if (sp) { // et spøkelse: tegnes på en egen flate, bleikes og legges på halvt gjennomsiktig, med glorie
    flate ||= Object.assign(document.createElement('canvas'), { width: 360, height: 360 }); const q = flate.getContext('2d'), z = h / 200, gx = h * .26 * mot, gy = -h * (1.27 + .03 * Math.sin(t * 3)); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 360, 360); tegnDyr(q, d, 180, 310, 200, { mot, gaa, bein, t }); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(206,224,255,.66)'; q.fillRect(0, 0, 360, 360);
    c.save(); c.translate(x, y); c.rotate(vinkel); c.globalAlpha *= .7; c.drawImage(flate, -180 * z, -310 * z, 360 * z, 360 * z); c.lineWidth = h * .04; c.strokeStyle = '#ffe98a'; c.beginPath(); c.ellipse(gx, gy, h * .21, h * .063, 0, 0, TAU); c.stroke(); c.restore(); return;
  }
  ark ||= Object.assign(new Image(), { src: '/dyr.webp' }); const D = DYR[d]; if (!D) return; const s = h / 100, hopp = Math.abs(Math.sin(t * 9)) * 5 * gaa;
  c.save(); c.translate(x, y - hopp * s); c.scale(mot * s, s); c.rotate(vinkel); c.lineCap = 'round';
  c.fillStyle = 'rgba(8,4,24,.28)'; c.beginPath(); c.ellipse(0, hopp + 2, 44, 7, 0, 0, TAU); c.fill();
  const ben = (bx, a, m) => { c.strokeStyle = m ? D.mork : D.farge; c.lineWidth = 12; c.beginPath(); c.moveTo(bx, -34); c.lineTo(bx + Math.sin(a) * 28, -34 + Math.cos(a) * 28); c.stroke(); }, u = t * 9;
  ben(-24, .5 * Math.sin(u) * gaa, 1); ben(20, -.5 * Math.sin(u) * gaa, 1);
  c.strokeStyle = D.mork; c.lineWidth = 11; c.beginPath(); c.moveTo(-34, -52); c.quadraticCurveTo(-62, -58 - 10 * Math.sin(t * 7), -58, -84); c.stroke();
  c.fillStyle = D.farge; c.beginPath(); c.ellipse(-4, -46, 38, 24, -.08, 0, TAU); c.fill(); c.fillStyle = D.lys; c.beginPath(); c.ellipse(2, -38, 24, 13, 0, 0, TAU); c.fill();
  ben(-18, -.5 * Math.sin(u) * gaa - 1.5 * bein, 0); ben(26, .5 * Math.sin(u) * gaa, 0);
  if (halsband) { c.strokeStyle = halsband; c.lineWidth = 8; c.beginPath(); c.moveTo(16, -66); c.lineTo(36, -50); c.stroke(); }
  if (ark.complete && ark.naturalWidth) { const b = ark.naturalWidth / 4; c.save(); c.translate(26, -72); c.rotate(.05 * Math.sin(t * 3)); c.drawImage(ark, d % 4 * b, (d / 4 | 0) * b, b, b, -36, -42, 72, 72); c.restore(); }
  if (fin < -.2) { c.globalAlpha = Math.min(.55, -fin * .6); c.fillStyle = '#5b4326'; for (const [a, b2, r] of [[-20, -52, 9], [4, -40, 7], [22, -78, 8], [-6, -58, 6], [34, -60, 6]]) { c.beginPath(); c.arc(a, b2, r, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  if (vaat > .05) { c.globalAlpha = vaat; c.fillStyle = '#ffe45c'; for (let i = 0; i < 5; i++) { const q = (t * 1.4 + i / 5) % 1; c.beginPath(); c.ellipse(-26 + i * 14, -50 + q * 48, 3.4, 5.4, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  if (fin > .4) { c.fillStyle = '#fff3c4'; for (let i = 0; i < 4; i++) { const q = (t * .8 + i * .27) % 1, r = 6 * Math.sin(q * Math.PI); c.save(); c.translate(-40 + i * 27, -96 + (i * 37 % 60)); c.rotate(t); c.fillRect(-r, -1.4, r * 2, 2.8); c.fillRect(-1.4, -r, 2.8, r * 2); c.restore(); } }
  c.restore();
}
