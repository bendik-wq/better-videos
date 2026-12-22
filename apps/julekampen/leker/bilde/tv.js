import { kvissTv } from '../felles/tv.js'; export default kvissTv({ tegn2d(c, W, H) { c.fillStyle = '#ffc928'; c.beginPath(); c.arc(W / 2, H / 2, Math.min(W, H) * .4, 0, 7); c.fill(); } });
