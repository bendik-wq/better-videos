// Spillerens egen figur i 3D på mobilen. Én liten tegneflate som flyttes med mellom skjermene.
import * as T from 'three';
import { Skikkelse, hent } from './figurer.js';
const hentet = {};
let r, scene, cam, sk, nr = -1, forrige = 0;
const klokke = new T.Clock();
export async function vis(el, fig, modus) {
  await (hentet[fig] ||= hent(`/fig${fig}.glb`)); if (!el.isConnected) return;
  if (!r) {
    r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(190, 210); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.25;
    r.domElement.setAttribute('aria-hidden', 'true');
    scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 190 / 210, .1, 30); cam.position.set(0, 1.5, 5.4); cam.lookAt(0, 1.08, 0);
    scene.add(new T.HemisphereLight('#dfe8ff', '#7a2030', 2.2)); const l = new T.DirectionalLight('#fff0d0', 2.6); l.position.set(-2, 4, 4); scene.add(l);
    const skygge = new T.Mesh(new T.CircleGeometry(.6, 32), new T.MeshBasicMaterial({ color: '#4a0410', transparent: true, opacity: .45 })); skygge.rotation.x = -Math.PI / 2; skygge.scale.y = .6; scene.add(skygge);
  }
  if (nr !== fig) { if (sk) scene.remove(sk.rot); sk = new Skikkelse(fig); scene.add(sk.rot); nr = fig; }
  if (modus === 'dans') { sk.fall = 4; } sk.modus = modus;
  el.classList.add('tre'); el.replaceChildren(r.domElement);
  if (!forrige) { klokke.getDelta(); forrige = requestAnimationFrame(tegn); }
}
function tegn() {
  if (!r.domElement.isConnected) { forrige = 0; return; } // sparer strøm når figuren ikke vises
  const dt = Math.min(.05, klokke.getDelta()); sk.vend = Math.sin(klokke.elapsedTime * .8) * .5; sk.steg(klokke.elapsedTime, dt);
  r.render(scene, cam); forrige = requestAnimationFrame(tegn);
}
