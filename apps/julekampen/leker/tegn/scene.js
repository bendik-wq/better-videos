// En svær isflate i utskåret ramme midt på torget. Tegningen risses inn i isen og gløder, med en kjempeblyant i spissen.
import { Maler, BX, BY, FARGER } from './strek.js';
const PB = 12.8, PH = 9.6, PY = 6.35, PZ = -3;
export default (k, S) => {
  const { T, V3 } = k, liten = k.kvalitet >= 2, lerret = document.createElement('canvas'); lerret.width = liten ? 1024 : k.kvalitet ? 1536 : 2048; lerret.height = lerret.width * .75;
  const maler = new Maler(lerret), kart = new T.CanvasTexture(lerret); kart.premultiplyAlpha = true; kart.colorSpace = T.NoColorSpace; kart.anisotropy = liten ? 2 : 8; kart.generateMipmaps = true; kart.minFilter = T.LinearMipmapLinearFilter;
  const mork = document.createElement('canvas'), mc = mork.getContext('2d'); mork.width = 1024; mork.height = 768; // «?» mens tegneren velger
  const spm = new T.CanvasTexture(mork); spm.premultiplyAlpha = true; spm.colorSpace = T.NoColorSpace; mc.fillStyle = FARGER[2]; mc.font = "400 470px 'Titan One',sans-serif"; mc.textAlign = 'center'; mc.fillText('?', 512, 545);
  const u = { kart: { value: kart }, spm: { value: spm }, t: k.vannTid, puls: { value: 0 }, vent: { value: 0 }, nivaa: { value: Math.log2(lerret.width / 1024) } };
  const is = new T.Mesh(new T.PlaneGeometry(PB, PH), new T.ShaderMaterial({ fog: false, uniforms: u, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: k.ut(`varying vec2 u;varying vec3 w;uniform sampler2D kart,spm;uniform float t,puls,vent,nivaa;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+7.)*.15+n(p*9.+1.)*.07;}
    vec3 lin(vec4 c){return pow(c.rgb/max(c.a,.004),vec3(2.2));}
    void main(){vec2 p=u*vec2(4.,3.);float s=fb(p*1.2+2.);
      vec3 c=mix(vec3(.006,.026,.085),vec3(.018,.105,.27),s*.75+u.y*.28);
      vec2 q=p+vec2(fb(p*1.7),fb(p*1.7+9.))*.55;float r=min(abs(n(q*.95)-.5),abs(n(q*.8+5.3)-.47));c+=vec3(.10,.24,.42)*smoothstep(.010,.0,r)*.3+vec3(.02,.07,.14)*smoothstep(.07,.0,r)*.3;
      vec3 v=normalize(cameraPosition-w);float g=dot(u,vec2(.8,.6))+v.x*.35;c+=vec3(.05,.12,.2)*(smoothstep(.09,.0,abs(fract(g*1.1+t*.012)-.5)-.05)*.28);
      vec2 e=min(u,1.-u)*vec2(4.,3.);float kt=min(e.x,e.y),fr=smoothstep(.34,.0,kt+(fb(p*5.)-.45)*.42);c=mix(c,vec3(.42,.6,.88),fr*.85);c+=step(.996,h(floor(p*90.)))*vec3(.25,.35,.5)*(.5+.5*sin(t*2.+p.x*40.));
      vec2 d=vec2(1.,1.333)*.0016;vec4 m=texture2D(kart,u);float a=m.a,lx=texture2D(kart,u+vec2(-d.x,d.y)).a,ly=texture2D(kart,u+vec2(d.x,-d.y)).a;
      vec4 g1=texture2D(kart,u,3.4+nivaa),g2=texture2D(kart,u,5.+nivaa);vec3 gl=pow(g1.rgb,vec3(2.))*.34+pow(g2.rgb,vec3(1.8))*.42;c+=gl*(.8+puls*.9);
      float kant=lx-ly;c*=1.-.75*clamp(-kant,0.,1.)*(1.-a);c+=vec3(.5,.7,1.)*clamp(kant,0.,1.)*(1.-a)*.35;
      vec3 f=lin(m);f=max(mix(vec3(dot(f,vec3(.33))),f,1.35),0.)*(.80+puls*.35);f*=1.-.45*clamp(1.-lx,0.,1.);f*=1.+.9*clamp(1.-ly,0.,1.);
      c=mix(c,f,a);
      vec4 z=texture2D(spm,u);float zg=texture2D(spm,u,4.5).a;c+=vec3(1.,.55,.05)*zg*vent*.35*(.7+.3*sin(t*4.));c=mix(c,lin(z)*1.25,z.a*vent);
      gl_FragColor=vec4(c,1.);}`) }));
  is.position.set(0, PY, PZ); k.gruppe.add(is);
  const del = (n, p, s = 1) => { const m = new T.Mesh(k.deler[n], k.mat); m.position.set(...p); m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; k.gruppe.add(m); return m; };
  del('tegn_ramme', [0, PY, PZ]); const DX = 10.4, DZ = -1.4; del('tegn_pall', [DX, 0, DZ], 1.05);
  const bly = new T.Group(), bm = new T.Mesh(k.deler.tegn_blyant, k.mat); bm.castShadow = true; const spiss = new T.Mesh(new T.ConeGeometry(.17, .42, 16).rotateX(Math.PI).translate(0, .2, 0), new T.MeshBasicMaterial({ color: '#fff' })); bly.add(bm, spiss); bly.scale.setScalar(.82); k.gruppe.add(bly);
  const farger = FARGER.map(f => new T.Color(f)), bp = V3(PB * .5, PY + 1, PZ + 2), opp = V3(0, 1, 0), ret = V3(0, 0, 0), qv = new T.Quaternion();
  // Trinnene til venstre, der de som har sett det får stå og juble
  const bobler = [], rett = new Map(); let puls = 0, hel = false, slutt = false, stov = 0, tegner = S.spor.lek.tegner, velger = true;
  const kam = (naer = 0) => k.kamera([0, 5.75, 20.5 - naer * 1.4], [0, 5.42 + naer * .15, PZ], 36.5, 2.2);
  const punkt = (x, y, z = 0) => V3((x / BX - .5) * PB, PY + (.5 - y / BY) * PH, PZ + z);
  function boble(tekst, slag) { // snakkeboble på et lite lerret
    const c = document.createElement('canvas'), x = c.getContext('2d'), f = `800 50px Figtree,sans-serif`; x.font = f; c.width = Math.ceil(x.measureText(tekst).width) + 60; c.height = 112; x.font = f; x.fillStyle = slag === 'feil' ? '#ffffff' : '#ffc928'; x.beginPath(); x.roundRect(3, 3, c.width - 6, 82, 38); x.fill(); x.beginPath(); x.moveTo(c.width / 2 - 16, 80); x.lineTo(c.width / 2, 109); x.lineTo(c.width / 2 + 16, 80); x.fill(); x.fillStyle = '#1c1430'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tekst, c.width / 2, 46);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); s.renderOrder = 9; s.userData.m = [c.width / 112, 1]; k.gruppe.add(s); return s;
  }
  const kast = b => { k.gruppe.remove(b.s); b.s.material.map.dispose(); b.s.material.dispose(); };
  function plasser() {
    const alle = k.liste(), n = alle.length, ute = [...rett.keys()].map(p => k.spillere.get(p)).filter(a => a && a.p.pid !== tegner), inn = alle.filter(a => a.p.pid !== tegner && !rett.has(a.p.pid) && (!slutt || !ute.push(a))), mange = n > 10;
    const s1 = mange ? (n > 26 ? .62 : .72) : .92, per = mange ? Math.ceil(inn.length / (inn.length > 13 ? 2 : 1)) : inn.length;
    inn.forEach((a, i) => { const rad = Math.floor(i / per), m = Math.min(per, inn.length - rad * per), b = Math.min(mange ? 1.5 : 2.5, 15.5 / Math.max(1, m)); a.sk.mal.set((i % per - (m - 1) / 2) * b + (rad ? b / 2 : 0), 0, 3.05 - rad * 1.4); a.sk.vend = 0; a.skala = s1; a.sk.modus = 'ro'; a.sk.fart = 7; a.visSkilt = !mange; });
    const br = ute.length > 8 ? 4 : ute.length > 3 ? 3 : 2, s2 = ute.length > 12 ? .66 : ute.length > 6 ? .8 : 1; // vinnerhaugen: bakerste rad står høyest
    ute.forEach((a, i) => { const rad = Math.floor(i / br); a.sk.mal.set((br > 3 ? -9.4 : -9.6) + (i % br - (br - 1) / 2) * (br > 3 ? 1.05 : br > 2 ? 1.45 : 1.75) + (rad % 2 ? .4 : 0), 0, 1.1 - rad * 1.35); a.sk.vend = slutt ? 0 : .5; a.skala = s2; a.sk.modus = rett.has(a.p.pid) ? 'jubel' : 'trist'; a.sk.fart = 11; a.visSkilt = ute.length <= 2 && !slutt; });
    const a = k.spillere.get(tegner); if (a) { a.sk.mal.set(DX, 1.62, DZ); if (Math.hypot(a.sk.pos.x - DX, a.sk.pos.z - DZ) < 1.8) a.sk.pos.y = Math.max(a.sk.pos.y, 1.62); a.skala = 1.75; a.sk.fart = 14; a.visSkilt = true; a.sk.vend = slutt ? 0 : -.55; }
  }
  const nyTegner = p => { if (p === tegner) return; tegner = p; rett.clear(); plasser(); const a = k.spillere.get(p); if (a) { a.sk.hoppOpp(7); k.sprut(V3(DX, 2.6, DZ), 60, { farger: ['#ffffff', '#cfe6ff', '#ffc928'], fart: 5, opp: 5, liv: 1.3 }); } };
  return {
    spor(S, skifte) { nyTegner(S.spor.lek.tegner); kam(); if (skifte) { k.liste().forEach(a => { a.sk.fart = 14; }); } plasser(); },
    ramme(m) {
      nyTegner(m.p); maler.m.ta(m); if (velger !== (m.f === 'velg')) velger = m.f === 'velg'; let ny = false;
      for (const p of m.r) if (!rett.has(p)) { rett.set(p, k.tid); ny = true; } for (const p of rett.keys()) if (!m.r.includes(p)) { rett.delete(p); ny = true; }
      if (ny || m.t % 1000 < 100) plasser();
      for (const h of m.h) {
        const a = h.p && k.spillere.get(h.p), hode = a && V3(a.sk.pos.x, a.sk.pos.y + 2.2 * (a.skala || 1), a.sk.pos.z);
        if (h.t === 'rett' && a) { a.sk.hoppOpp(9); k.sprut(hode, 80, { farger: ['#ffc928', '#fff2c0', '#3fe08c', '#ffffff'], fart: 5, opp: 7, liv: 1.7, glod: 1.8 }); k.slag(.45); k.rist(.25); puls = 1; const t = k.spillere.get(tegner); t?.sk.hoppOpp(5); }
        if (h.t === 'jubel' && a) { a.sk.hoppOpp(7); k.sprut(hode, 22, { opp: 7, fart: 3, liv: 1.5 }); }
        if (h.t === 'nesten' && a) a.sk.hoppOpp(5);
        if (h.t === 'visk') for (let i = 0; i < 6; i++) k.sprut(punkt((i + .5) / 6 * BX, 200 + i % 2 * 300, .3), 24, { farger: ['#ffffff', '#cfe6ff'], fart: 3, opp: 1, liv: 1, spre: 3, glod: 1 });
        if (h.t === 'hint') puls = Math.max(puls, .4); if (h.t === 'start') { k.slag(.6); k.sprut(punkt(512, 384, .4), 90, { farger: ['#ffd02e', '#fff2c0'], fart: 7, opp: 2, liv: 1.1, glod: 1.8 }); }
        if (a && ['feil', 'nesten', 'rett'].includes(h.t)) { if (h.t === 'rett' && k.spillere.size > 10) continue; const gml = bobler.findIndex(b => b.a === a); if (gml >= 0) kast(bobler.splice(gml, 1)[0]); if (bobler.length >= 6) kast(bobler.shift()); bobler.push({ a, u: 0, s: boble(h.t === 'feil' ? h.x : h.t === 'nesten' ? 'Nesten!' : 'Ja!', h.t) }); }
      }
    },
    fasit(S) {
      const F = S.fasit; slutt = true; velger = false; tegner = F.tegner; F.rekke.forEach(p => rett.set(p, rett.get(p) || 0)); if (JSON.stringify(maler.m.strek.map(s => [s.id, s.p.length])) !== JSON.stringify(F.d.map(s => [s[0], s[3].length]))) { maler.m.alt(F.d); hel = true; }
      kam(1); plasser(); const a = k.spillere.get(tegner), n = F.rekke.length; if (a) a.sk.modus = n ? 'jubel' : 'trist'; puls = 1.5; for (const b of bobler.splice(0)) kast(b);
      if (n) { k.fest(1); k.slag(.8); for (const x of [-7.6, 7.6]) k.konfetti(V3(x, 1, PZ + 1.5), 60 + 90 * n / Math.max(1, F.n)); }
    },
    steg(dt, naa) {
      if (maler.steg(dt, hel)) kart.needsUpdate = true; hel = false; puls = Math.max(slutt ? .28 + .2 * Math.sin(naa * 3) : 0, puls - dt * 1.4); u.puls.value = puls; u.vent.value = k.mot(u.vent.value, velger ? 1 : 0, dt, velger ? 6 : 9);
      // Blyanten følger streken, løftes når det er stille og svever ved siden av når ingen tegner
      const tip = maler.tip, tegner_ = tip && !velger && !slutt, aktiv = tegner_ && maler.stille < .25, mal = slutt ? V3(PB * .5 + 1.4, PY + 2.4 + Math.sin(naa * 2) * .2, PZ + 1.6) : tegner_ && maler.stille < 6 ? punkt(Math.max(-20, Math.min(BX + 20, tip.x)), Math.max(-20, Math.min(BY + 20, tip.y)), aktiv ? .05 : .75) : V3(PB * .5 - .8, PY - 1.8 + Math.sin(naa * 2.2) * .18, PZ + 1.7);
      const f = aktiv ? 26 : 6; bp.x = k.mot(bp.x, mal.x, dt, f); bp.y = k.mot(bp.y, mal.y, dt, f); bp.z = k.mot(bp.z, mal.z, dt, 14); bly.position.copy(bp);
      const skjelv = aktiv ? Math.sin(naa * 31) * .035 : 0; ret.set(.62 + skjelv, .42 + skjelv * .7 + (slutt ? .6 : 0), .62).normalize(); qv.setFromUnitVectors(opp, ret); bly.quaternion.slerp(qv, Math.min(1, dt * 9)); bm.rotation.y = slutt ? naa * 2 : 0;
      const c = farger[tip?.f || 0]; spiss.material.color.copy(c).multiplyScalar(aktiv ? 1.7 : 1.1);
      if (aktiv && (stov -= dt) < 0) { stov = .05; k.sprut(bp, 2, { farger: ['#ffffff', FARGER[tip.f]], fart: 1.5, opp: 1.6, liv: .7, tyngde: 7, str: .13, glod: 1.4, spre: .1 }); }
      const a = k.spillere.get(tegner); if (a) { a.sk.pos.y = k.mot(a.sk.pos.y, Math.hypot(a.sk.pos.x - DX, a.sk.pos.z - DZ) < 1.9 ? 1.62 : a.sk.pos.y, dt, 12); if (!slutt) a.sk.modus = velger ? 'ro' : aktiv ? 'prat' : 'ro'; }
      for (let i = bobler.length - 1; i >= 0; i--) { const b = bobler[i], sk = b.a.sk; b.u += dt; if (b.u > 2.1 || !k.spillere.has(b.a.p.pid)) { kast(b); bobler.splice(i, 1); continue; } const s = .76 * k.sprett(k.klem(b.u / .35)) * (b.u > 1.9 ? (2.1 - b.u) * 5 : 1), sm = b.a.skala || 1; b.s.scale.set(b.s.userData.m[0] * s, s, 1); b.s.position.set(sk.pos.x, sk.pos.y + (b.a.visSkilt === false ? 2.45 : 2.95) * sm + (sk.hoyde || 0) + .12 + b.u * .06, sk.pos.z + .3); }
    },
    rydd() { kart.dispose(); spm.dispose(); for (const b of bobler) kast(b); },
    lys: { himmel: .8, mane: 1.2, front: 1.35, varm: 150, varmPos: [0, 8.5, 5] },
  };
};
