/* 모든 영상은 640x360 캔버스에 시간 t(초)만으로 그려진다 */
const W = 640, H = 360;
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = p => { p = clamp(p); return p * p * (3 - 2 * p); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const FONT = '"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif';

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function disc(c, x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); }
function oval(c, x, y, a, b, f, rot = 0) { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fillStyle = f; c.fill(); }
function limb(c, pts, w, col) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  else for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
  c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke();
}
function poly(c, pts, f) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = f; c.fill(); }
function grad(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function hill(c, y, amp, k, ph, f) {
  c.beginPath(); c.moveTo(-60, H + 60);
  for (let x = -60; x <= W + 60; x += 16) c.lineTo(x, y + Math.sin(x * k + ph) * amp);
  c.lineTo(W + 60, H + 60); c.closePath(); c.fillStyle = f; c.fill();
}
function caption(c, lines, a, o = {}) {
  if (a <= 0) return;
  const size = o.size || 28, lh = size * 1.32, y0 = o.y || (H - 78 - (lines.length - 1) * lh);
  c.save(); c.globalAlpha = a; c.font = `700 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(20,16,14,.78)'; c.fillStyle = '#fff';
  lines.forEach((l, i) => { c.strokeText(l, W / 2, y0 + i * lh); c.fillText(l, W / 2, y0 + i * lh); });
  c.restore();
}

/* ───────── 자와디 ───────── */
const SKIN = '#8a5637', SKIN_D = '#754629', HAIR = '#241a18', SHIRT = '#f2b233', SHORTS = '#2f5d8a';
function head(c, x, y, r, o = {}) {
  const skin = o.skin || SKIN, look = o.look || 0, down = o.down || 0;
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0);
  if (o.hair !== 'short') { disc(c, -r * .82, -r * .78, r * .46, HAIR); disc(c, r * .82, -r * .78, r * .46, HAIR); }
  disc(c, 0, -r * .14, r * 1.06, HAIR);
  if (o.scarf) { disc(c, 0, -r * .2, r * 1.12, o.scarf); }
  disc(c, -r * .97, r * .12, r * .2, skin); disc(c, r * .97, r * .12, r * .2, skin);
  c.beginPath(); c.ellipse(0, r * .1, r * .93, r * .9, 0, 0, TAU); c.fillStyle = skin; c.fill();
  c.beginPath(); c.ellipse(0, -r * .62, r * .78, r * .36, 0, Math.PI, TAU); c.fillStyle = o.scarf || HAIR; c.fill();
  const ex = r * .36, ey = r * .14 + down * r * .14, lx = look * r * .12;
  for (const s of [-1, 1]) {
    if (o.closed || o.blink) { c.beginPath(); c.arc(s * ex + lx, ey, r * .15, .15 * Math.PI, .85 * Math.PI); c.lineWidth = r * .075; c.strokeStyle = '#1d1412'; c.lineCap = 'round'; c.stroke(); }
    else if (o.happyEyes) { c.beginPath(); c.arc(s * ex + lx, ey + r * .06, r * .16, 1.12 * Math.PI, 1.88 * Math.PI); c.lineWidth = r * .085; c.strokeStyle = '#1d1412'; c.lineCap = 'round'; c.stroke(); }
    else { oval(c, s * ex + lx, ey, r * .125, r * .165, '#1d1412'); disc(c, s * ex + lx + r * .045, ey - r * .06, r * .045, '#fff'); }
    c.beginPath(); const by = ey - r * .33, sad = o.sad ? .1 : 0;
    c.moveTo(s * (ex - r * .17) + lx, by - r * sad); c.lineTo(s * (ex + r * .17) + lx, by + r * sad);
    c.lineWidth = r * .075; c.strokeStyle = HAIR; c.lineCap = 'round'; c.stroke();
  }
  c.beginPath(); c.arc(lx, r * .33 + down * r * .1, r * .07, .1 * Math.PI, .9 * Math.PI); c.lineWidth = r * .05; c.strokeStyle = SKIN_D; c.stroke();
  const my = r * .56 + down * r * .08;
  if (o.smile) { c.beginPath(); c.arc(lx, my - r * .1, r * .26, .08 * Math.PI, .92 * Math.PI); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = r * .05; c.strokeStyle = '#4d2317'; c.stroke(); }
  else if (o.sad) { c.beginPath(); c.arc(lx, my + r * .16, r * .17, 1.2 * Math.PI, 1.8 * Math.PI); c.lineWidth = r * .065; c.strokeStyle = '#4d2317'; c.lineCap = 'round'; c.stroke(); }
  else { c.beginPath(); c.arc(lx, my - r * .1, r * .18, .2 * Math.PI, .8 * Math.PI); c.lineWidth = r * .065; c.strokeStyle = '#4d2317'; c.lineCap = 'round'; c.stroke(); }
  if (o.tear != null) { const p = o.tear; oval(c, -ex + lx, ey + r * .2 + p * r * .5, r * .05, r * .085, 'rgba(205,232,255,.95)'); }
  c.restore();
}
function walker(c, x, y, s, t, o = {}) {        // 옆/앞 걷는 사람. y=발
  const sw = Math.sin(t * 5) * 11, bob = Math.abs(Math.cos(t * 5)) * 2.5;
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.translate(0, -bob);
  oval(c, 0, bob + 2, 26, 5, 'rgba(0,0,0,.2)');
  const skin = o.skin || SKIN;
  limb(c, [[-5, -34], [-5 - sw * .4, -17], [-5 - sw, 0]], 9, skin); limb(c, [[5, -34], [5 + sw * .4, -17], [5 + sw, 0]], 9, skin);
  rr(c, -15, -50, 30, 23, 7); c.fillStyle = o.shorts || SHORTS; c.fill();
  limb(c, [[-14, -76], [-22, -62], [-20 + sw * .5, -47]], 8, skin);
  rr(c, -17, -86, 34, 41, 11); c.fillStyle = o.shirt || SHIRT; c.fill();
  if (o.bucket) {
    limb(c, [[14, -77], [23, -62], [24, -45]], 8, skin);
    c.beginPath(); c.arc(24, -40, 9, Math.PI, TAU); c.lineWidth = 2; c.strokeStyle = '#555'; c.stroke();
    poly(c, [[13, -40], [35, -40], [32, -18], [16, -18]], o.bucket);
  } else if (o.wave) limb(c, [[14, -78], [28, -88], [27 + Math.sin(t * 8) * 4, -108]], 8, skin);
  else limb(c, [[14, -76], [22, -62], [20 - sw * .5, -47]], 8, skin);
  if (o.back) { disc(c, 0, -106, 21, HAIR); disc(c, -15, -120, 9, HAIR); disc(c, 15, -120, 9, HAIR); }
  else head(c, 0, -105, 20, o.face || {});
  c.restore();
}
function acacia(c, x, y, s, trunk, leaf) {
  limb(c, [[x, y], [x + 4 * s, y - 34 * s], [x, y - 62 * s]], 7 * s, trunk); limb(c, [[x + 2 * s, y - 38 * s], [x + 24 * s, y - 60 * s]], 4 * s, trunk); limb(c, [[x + 2 * s, y - 42 * s], [x - 22 * s, y - 62 * s]], 4 * s, trunk);
  oval(c, x, y - 70 * s, 54 * s, 13 * s, leaf); oval(c, x - 18 * s, y - 78 * s, 30 * s, 10 * s, leaf); oval(c, x + 22 * s, y - 77 * s, 28 * s, 9 * s, leaf);
}
function house(c, x, y, s, wall, roof, door) {
  rr(c, x - 34 * s, y - 44 * s, 68 * s, 44 * s, 3); c.fillStyle = wall; c.fill();
  poly(c, [[x - 44 * s, y - 42 * s], [x - 30 * s, y - 66 * s], [x + 30 * s, y - 66 * s], [x + 44 * s, y - 42 * s]], roof);
  rr(c, x - 9 * s, y - 28 * s, 18 * s, 28 * s, 2); c.fillStyle = door; c.fill(); rr(c, x + 15 * s, y - 31 * s, 12 * s, 11 * s, 2); c.fill();
}
function crossfade(c, t, cuts, fns) {
  let i = 0; while (i < cuts.length - 1 && t >= cuts[i + 1]) i++;
  c.save(); fns[i](t - cuts[i]); c.restore();
  const d = .45, into = t - cuts[i];
  if (i > 0 && into < d) { c.save(); c.globalAlpha = 1 - into / d; c.fillStyle = fns.fade; c.fillRect(0, 0, W, H); c.restore(); }
}
const cap = (u, len) => Math.min(seg(u, .35, .85), 1 - seg(u, len - .3, len));

/* ───────── 광고 A : 불쌍함 ───────── */
function gloom(c, k = .5) {
  c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,.55)'; c.fillRect(-60, -60, W + 120, H + 120);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(122,110,116,${k})`; c.fillRect(-60, -60, W + 120, H + 120);
  c.globalCompositeOperation = 'source-over';
  const g = c.createRadialGradient(W / 2, H * .46, 130, W / 2, H * .5, 390); g.addColorStop(0, 'rgba(12,8,10,0)'); g.addColorStop(1, 'rgba(12,8,10,.72)'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120); c.restore();
}
function zoom(c, k, x = W / 2, y = H / 2) { c.translate(x, y); c.scale(k, k); c.translate(-x, -y); }
function adA(c, t) {
  const s1 = u => {
    c.save(); zoom(c, 1 + u * .025, 320, 200);
    c.fillStyle = '#6d5746'; c.fillRect(-60, -60, W + 120, H + 120);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#65503f' : '#735c4a'; c.fillRect(-60, -20 + i * 44, W + 120, 40); }
    rr(c, 470, 76, 90, 84, 2); c.fillStyle = '#a99c8c'; c.fill(); c.fillStyle = '#4c3c30'; c.fillRect(512, 76, 6, 84); c.fillRect(470, 115, 90, 6);
    c.fillStyle = '#54402f'; c.fillRect(-60, 236, W + 120, 200);
    // 웅크린 자와디
    const b = Math.sin(u * 1.6) * 1.4;
    oval(c, 320, 292, 92, 13, 'rgba(0,0,0,.35)');
    rr(c, 281, 178 + b, 78, 100, 30); c.fillStyle = SHIRT; c.fill();
    limb(c, [[292, 278], [276, 208], [300, 284]], 23, SKIN); limb(c, [[348, 278], [364, 208], [340, 284]], 23, SKIN);
    limb(c, [[284, 206 + b], [262, 248], [322, 246]], 17, SKIN_D); limb(c, [[356, 206 + b], [378, 248], [318, 248]], 17, SKIN_D);
    head(c, 320, 150 + b * 1.4, 45, { sad: 1, down: 1, tilt: -.07, blink: (u % 3.1) > 2.9 });
    poly(c, [[436, 250], [488, 250], [481, 296], [443, 296]], '#7a828a'); oval(c, 462, 250, 26, 6, '#3c4146');
    c.restore(); gloom(c, .55);
    tag(c, u); caption(c, ['오늘도 마실 물이 없습니다'], cap(u, 5));
  };
  const s2 = u => {
    c.fillStyle = grad(c, 0, 220, '#8f8579', '#b9a58c'); c.fillRect(0, 0, W, H);
    hill(c, 200, 10, .012, 1, '#8a7259'); hill(c, 224, 5, .02, 3, '#77604a');
    poly(c, [[306, 206], [334, 206], [520, 380], [120, 380]], '#957b60');
    limb(c, [[96, 262], [100, 200], [92, 168]], 7, '#3d2f26'); limb(c, [[98, 206], [122, 176]], 4, '#3d2f26'); limb(c, [[98, 214], [72, 186]], 4, '#3d2f26');
    walker(c, 320 + Math.sin(u) * 2, lerp(262, 236, u / 5), lerp(1.12, .8, u / 5), u * .8, { back: 1, bucket: '#7a828a' });
    gloom(c, .42); caption(c, ['매일 두 시간, 혼자 물을 찾아 걷습니다'], cap(u, 5));
  };
  const s3 = u => {
    c.save(); zoom(c, 1.06 - u * .012);
    c.fillStyle = '#85745f'; c.fillRect(-60, -60, W + 120, H + 120); c.fillStyle = '#5f4f3f'; c.fillRect(-60, 232, W + 120, 200);
    rr(c, 170, 44, 300, 116, 4); c.fillStyle = '#4b3a2c'; c.fill(); rr(c, 178, 52, 284, 100, 2); c.fillStyle = '#34423c'; c.fill();
    c.strokeStyle = 'rgba(230,230,220,.35)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(200, 78 + i * 24); c.lineTo(330 - i * 26, 78 + i * 24); c.stroke(); }
    for (const [x, k] of [[150, .8], [490, .8], [320, 1.15]]) { const y = 216 + k * 34; c.fillStyle = k > 1 ? '#8f6b47' : '#6d5238'; c.fillRect(x - 58 * k, y, 116 * k, 11 * k); c.fillRect(x - 50 * k, y, 7 * k, 58 * k); c.fillRect(x + 43 * k, y, 7 * k, 58 * k); }
    rr(c, 290, 246, 60, 9, 2); c.fillStyle = '#c8bda5'; c.fill();
    c.restore(); gloom(c, .5); caption(c, ['학교에는 오늘도 늦었습니다'], cap(u, 4.5));
  };
  const s4 = u => {
    c.save(); zoom(c, 1 + u * .03, 320, 150);
    c.fillStyle = '#4d3f36'; c.fillRect(-60, -60, W + 120, H + 120);
    rr(c, 232, 224, 176, 200, 54); c.fillStyle = SHIRT; c.fill(); rr(c, 299, 196, 42, 46, 16); c.fillStyle = SKIN_D; c.fill();
    head(c, 320, 134, 82, { sad: 1, tilt: .04, tear: (u % 2.6) / 2.6, blink: (u % 2.6) > 2.45 });
    c.restore(); gloom(c, .42);
    caption(c, ['이 아이를 구해 주세요'], Math.min(seg(u, .35, .85), 1 - seg(u, 2.4, 2.7)), { size: 34 });
    endcard(c, seg(u, 2.8, 3.3), '이 아이를 구해 주세요');
  };
  const fns = [s1, s2, s3, s4]; fns.fade = '#0d0a0b';
  crossfade(c, t, [0, 5, 10, 14.5], fns); sponsor(c);
}
function tag(c, u) {
  c.save(); c.globalAlpha = seg(u, .1, .5); c.font = `600 19px ${FONT}`; const s = '자와디 · 12세 · 탄자니아', w = c.measureText(s).width;
  rr(c, 20, 20, w + 24, 32, 6); c.fillStyle = 'rgba(20,16,14,.72)'; c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, 32, 37); c.restore();
}
function drop(c, x, y, r, f) { c.beginPath(); c.moveTo(x, y - r * 1.5); c.bezierCurveTo(x + r * .5, y - r * .7, x + r, y - r * .25, x + r, y + r * .2); c.arc(x, y + r * .2, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * .25, x - r * .5, y - r * .7, x, y - r * 1.5); c.fillStyle = f; c.fill(); }
function mark(c, x, y, r) { disc(c, x, y, r, '#1f7fbf'); drop(c, x, y + r * .12, r * .46, '#fff'); c.beginPath(); c.arc(x, y + r * .2, r * .24, .15 * Math.PI, .85 * Math.PI); c.lineWidth = r * .11; c.lineCap = 'round'; c.strokeStyle = '#1f7fbf'; c.stroke(); }
function sponsor(c) {
  c.save(); rr(c, 494, 16, 130, 38, 8); c.fillStyle = 'rgba(255,255,255,.94)'; c.fill(); mark(c, 514, 35, 13);
  c.font = `800 20px ${FONT}`; c.fillStyle = '#15588a'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('온샘나눔', 534, 36); c.restore();
}
function endcard(c, a, line) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(20,16,14,.8)'; c.fillRect(0, 196, W, 164);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `700 32px ${FONT}`; c.fillText(line, W / 2, 242);
  c.font = `500 22px ${FONT}`; c.fillText('만 원이면 마을 우물에 보탤 수 있습니다', W / 2, 278); c.restore();
}

/* ───────── 광고 B : 존엄 ───────── */
function adB(c, t) {
  const sky = () => { c.fillStyle = grad(c, 0, 230, '#7fc4e6', '#e9f3e2'); c.fillRect(-60, -60, W + 120, H + 120); };
  const s1 = u => {
    c.save(); zoom(c, 1 + u * .025, 320, 200);
    c.fillStyle = '#e8b887'; c.fillRect(-60, -60, W + 120, H + 120);
    c.save(); c.translate(26, 46); rr(c, 440, 26, 130, 100, 4); c.fillStyle = '#93d0ea'; c.fill(); c.save(); rr(c, 440, 26, 130, 100, 4); c.clip(); hill(c, 104, 6, .04, 0, '#86b55f'); acacia(c, 528, 112, .62, '#6b4a2e', '#5b9148'); c.restore(); c.lineWidth = 7; c.strokeStyle = '#a4683c'; rr(c, 440, 26, 130, 100, 4); c.stroke(); c.restore();
    c.fillStyle = '#c98a58'; c.fillRect(-60, 236, W + 120, 200);
    const b = Math.sin(u * 2) * 1.2;
    rr(c, 281, 158 + b, 78, 100, 28); c.fillStyle = SHIRT; c.fill();
    limb(c, [[287, 184 + b], [250, 214], [268, 246]], 17, SKIN);
    head(c, 320, 130 + b, 45, { down: 1, tilt: .05, look: Math.sin(u * 1.5) * .5, blink: (u % 3.1) > 2.95 });
    c.fillStyle = '#8f5a34'; c.fillRect(150, 246, 340, 15); c.fillRect(166, 260, 13, 110); c.fillRect(461, 260, 13, 110);
    // 지도
    poly(c, [[222, 248], [418, 248], [404, 208], [236, 208]], '#fffaf0');
    c.save(); c.beginPath(); c.moveTo(222, 248); c.lineTo(418, 248); c.lineTo(404, 208); c.lineTo(236, 208); c.clip();
    c.lineWidth = 5; c.strokeStyle = '#3d8fc4'; c.lineCap = 'round'; c.beginPath(); const p = seg(u, .3, 3.6); for (let i = 0; i <= 40 * p; i++) { const x = 244 + i * 3.1, y = 230 + Math.sin(i * .28) * 9; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    disc(c, 262, 217, 4, '#d9503f'); disc(c, 384, 239, 5, '#d9503f'); c.restore();
    const px = 244 + 40 * p * 3.1, py = 230 + Math.sin(40 * p * .28) * 9;
    limb(c, [[353, 184 + b], [398, 206], [px + 14, py - 8]], 16, SKIN); limb(c, [[px + 18, py - 24], [px + 1, py]], 5, '#d9503f');
    c.restore(); tag(c, u); caption(c, ['마실 물을 찾아 지도를 그립니다'], cap(u, 5));
  };
  const s2 = u => {
    sky(); disc(c, 540, 62, 28, '#ffe08a'); hill(c, 196, 12, .012, 1, '#a9cf86'); hill(c, 224, 6, .018, 3, '#dcae6e');
    acacia(c, 110, 236, 1, '#6b4a2e', '#5b9148'); acacia(c, 560, 226, .6, '#6b4a2e', '#6ba355'); hill(c, 262, 3, .02, u, '#d09a59');
    walker(c, lerp(250, 300, u / 5), 250, 1.12, u, { bucket: '#4aa3d1', face: { smile: 1, look: .5 } });
    walker(c, lerp(340, 392, u / 5), 250, 1.0, u + .5, { shirt: '#e0604c', shorts: '#4a4a68', skin: '#6f432a', face: { hair: 'short', happyEyes: 1, smile: 1, look: -.4 }, flip: 0 });
    caption(c, ['매일 두 시간, 걸으며 물길을 적습니다'], cap(u, 5));
  };
  const s3 = u => {
    c.save(); zoom(c, 1.06 - u * .012);
    c.fillStyle = '#f0d9ac'; c.fillRect(-60, -60, W + 120, H + 120); c.fillStyle = '#c98a58'; c.fillRect(-60, 232, W + 120, 200);
    rr(c, 250, 18, 300, 136, 4); c.fillStyle = '#a4683c'; c.fill(); rr(c, 258, 26, 284, 120, 2); c.fillStyle = '#2f6b57'; c.fill();
    c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#9ddcf5'; c.beginPath(); for (let i = 0; i <= 50; i++) { const x = 286 + i * 4.4, y = 88 + Math.sin(i * .22) * 24; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    const pulse = 9 + Math.sin(u * 5) * 2; c.beginPath(); c.arc(324, 80, pulse, 0, TAU); c.lineWidth = 4; c.strokeStyle = '#ffd75e'; c.stroke(); disc(c, 324, 80, 4, '#ffd75e');
    walker(c, 176, 262, 1.25, 0, { face: { smile: 1, look: .5 }, wave: 1 });
    for (const [x, sh, sk, h] of [[330, '#e0604c', '#6f432a', 'short'], [420, '#5a8f4e', '#8a5637', ''], [510, '#7a62a8', '#7b4a2f', 'short']]) { rr(c, x - 27, 236, 54, 130, 20); c.fillStyle = sh; c.fill(); disc(c, x, 210 + Math.sin(u * 3 + x) * 1.5, 26, HAIR); if (!h) { disc(c, x - 19, 192, 11, HAIR); disc(c, x + 19, 192, 11, HAIR); } }
    c.restore(); caption(c, ['학교에 늦지 않으려 우물 자리를 찾습니다'], cap(u, 4.5));
  };
  const s4 = u => {
    c.translate(0, -52); sky(); c.fillStyle = '#dcae6e'; c.fillRect(0, 300, W, 200); hill(c, 178, 10, .012, 1, '#a9cf86'); house(c, 96, 206, 1, '#e9c08d', '#b5533c', '#7d4a2c'); house(c, 560, 200, .85, '#f0d3a2', '#4f86a6', '#7d4a2c'); hill(c, 206, 4, .02, 2, '#dcae6e');
    oval(c, 320, 250, 78, 19, '#8d6038'); oval(c, 320, 253, 62, 13, '#4e3320');
    walker(c, 214, 262, 1.02, 0, { face: { smile: 1, look: .5, hair: 'short', skin: '#6f432a' }, skin: '#6f432a', shirt: '#5a8f4e', shorts: '#40405a' });
    walker(c, 428, 262, 1.05, 0, { face: { smile: 1, look: -.5, scarf: '#d9503f', hair: 'short', skin: '#7b4a2f' }, skin: '#7b4a2f', shirt: '#7a62a8', shorts: '#7a62a8' });
    const d = Math.sin(u * 4) * 9; limb(c, [[240, 196 + d], [292, 250 + d * .6]], 5, '#8b5a34'); poly(c, [[286, 242 + d * .6], [302, 250 + d * .6], [294, 268 + d * .6], [280, 256 + d * .6]], '#78838c');
    const e = Math.sin(u * 4 + 2) * 9; limb(c, [[402, 196 + e], [350, 250 + e * .6]], 5, '#8b5a34'); poly(c, [[356, 242 + e * .6], [340, 250 + e * .6], [348, 268 + e * .6], [362, 256 + e * .6]], '#78838c');
    walker(c, 320, 222, .92, u, { face: { smile: 1, happyEyes: 1 }, wave: 1 });
    c.translate(0, 52); caption(c, ['마을이 우물을 절반까지 팠습니다'], Math.min(seg(u, .35, .85), 1 - seg(u, 2.4, 2.7)));
    endcard(c, seg(u, 2.8, 3.3), '우물이 완성되도록 함께해 주세요');
  };
  const fns = [s1, s2, s3, s4]; fns.fade = '#fff6e0';
  crossfade(c, t, [0, 5, 10, 14.5], fns); sponsor(c);
}

/* ───────── 고양이 영상 (0~14초, 광고, 14~21초) ───────── */
const FUR = '#f29a4a', FUR_D = '#d97b2c';
function cat(c, x, y, s, o = {}) {              // y=발바닥
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * (o.flip ? -1 : 1), s);
  const wag = Math.sin((o.t || 0) * 6) * 8;
  c.beginPath(); c.moveTo(-26, -18); c.quadraticCurveTo(-60, -20 + wag, -52, -58 + wag); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = FUR_D; c.stroke();
  oval(c, 0, -28, 33, 29, FUR); oval(c, 4, -22, 18, 19, '#fff1dc');
  for (const px of [-16, 16]) oval(c, px, -3, 12, 7, '#fff1dc');
  if (o.reach) { limb(c, [[-14, -42], [-20, -66], [-10, -96]], 12, FUR); limb(c, [[14, -42], [32, -62], [o.rx ?? 44, o.ry ?? -88]], 12, FUR); disc(c, o.rx ?? 44, o.ry ?? -88, 8, '#fff1dc'); disc(c, -10, -96, 8, '#fff1dc'); }
  c.save(); c.translate(0, -66);
  poly(c, [[-30, -10], [-27, -42], [-6, -25]], FUR); poly(c, [[30, -10], [27, -42], [6, -25]], FUR); poly(c, [[-25, -18], [-24, -34], [-12, -25]], '#ffb9a8'); poly(c, [[25, -18], [24, -34], [12, -25]], '#ffb9a8');
  oval(c, 0, -4, 34, 29, FUR);
  for (const k of [-9, 0, 9]) limb(c, [[k, -30], [k * .8, -20]], 4, FUR_D);
  oval(c, 0, 8, 17, 12, '#fff1dc');
  const lx = (o.lx || 0) * 4, ly = (o.ly || 0) * 4;
  if (o.eyes === 'x') for (const e of [-14, 14]) { limb(c, [[e - 5, -11], [e + 5, -1]], 3.5, '#2b1c14'); limb(c, [[e + 5, -11], [e - 5, -1]], 3.5, '#2b1c14'); }
  else if (o.eyes === 'happy') for (const e of [-14, 14]) { c.beginPath(); c.arc(e, -3, 6, 1.1 * Math.PI, 1.9 * Math.PI); c.lineWidth = 3.5; c.strokeStyle = '#2b1c14'; c.stroke(); }
  else for (const e of [-14, 14]) { disc(c, e, -6, 9, '#fff'); disc(c, e + lx, -6 + ly, o.eyes === 'wide' ? 4 : 6, '#2b1c14'); disc(c, e + lx + 2, -8 + ly, 2, '#fff'); }
  poly(c, [[-4, 3], [4, 3], [0, 7]], '#d9607a');
  if (o.mouth === 'open') oval(c, 0, 13, 6, 7, '#a63b4b'); else { c.beginPath(); c.arc(-4, 8, 4, 0, Math.PI); c.arc(4, 8, 4, Math.PI, 0, true); c.lineWidth = 2; c.strokeStyle = '#2b1c14'; c.stroke(); }
  c.lineWidth = 1.5; c.strokeStyle = 'rgba(60,40,30,.55)'; for (const s2 of [-1, 1]) for (const k of [-3, 3]) { c.beginPath(); c.moveTo(s2 * 18, 6 + k * .4); c.lineTo(s2 * 38, 4 + k * 1.6); c.stroke(); }
  c.restore(); c.restore();
}
function snack(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); oval(c, 0, 0, 21, 11, '#6fb7d6'); poly(c, [[16, 0], [33, -11], [33, 11]], '#4f9cbd'); disc(c, -11, -2, 2.6, '#1f3b48'); c.restore(); }
function box(c, x, y, w, h, rot = 0) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.fillStyle = '#d3a673'; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = '#b98852'; c.fillRect(-w / 2, -h / 2, w, 6); c.fillStyle = '#eadcb8'; c.fillRect(-7, -h / 2, 14, h); c.restore(); }
function balloon(c, x, y, tx, ty) { c.beginPath(); c.moveTo(x, y + 36); c.quadraticCurveTo(x + 8, (y + ty) / 2 + 10, tx, ty); c.lineWidth = 2; c.strokeStyle = '#775'; c.stroke(); oval(c, x, y, 31, 37, '#e8505b'); oval(c, x - 11, y - 13, 6, 10, 'rgba(255,255,255,.55)', .4); poly(c, [[x - 5, y + 41], [x + 5, y + 41], [x, y + 34]], '#c93b47'); }
function sfx(c, s, x, y, a, rot = -.12) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); c.font = `900 38px ${FONT}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#fff'; c.strokeText(s, 0, 0); c.fillStyle = '#e8505b'; c.fillText(s, 0, 0); c.restore(); }
function catClip(c, t) {
  catScene(c, t);
  c.save(); if (t % 1 < .6) disc(c, 26, 338, 6, '#e33'); c.font = `700 16px ui-monospace,Menlo,monospace`; c.fillStyle = 'rgba(30,40,40,.75)'; c.textBaseline = 'middle'; c.fillText('CAM 02  14:03:' + String(Math.floor(t) + 11).padStart(2, '0'), 40, 339); c.restore();
}
function catScene(c, t) {
  c.fillStyle = '#bfe3dc'; c.fillRect(0, 0, W, H); c.fillStyle = '#b2dad2'; for (let x = 0; x < W; x += 64) c.fillRect(x, 0, 32, 286);
  c.fillStyle = '#e6c193'; c.fillRect(0, 286, W, 80); c.fillStyle = '#fff'; c.fillRect(0, 278, W, 9);
  rr(c, 40, 40, 130, 104, 6); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#9fd4f0'; c.fillRect(50, 50, 52, 84); c.fillRect(108, 50, 52, 84); oval(c, 78, 86, 18, 8, '#fff');
  // 선반과 접시
  const got = t > 15.1;
  c.fillStyle = '#a86f3d'; c.fillRect(430, 118, 170, 12); poly(c, [[456, 130], [470, 130], [456, 152]], '#8a5629'); poly(c, [[574, 130], [574, 152], [560, 130]], '#8a5629');
  oval(c, 500, 115, 42, 7, '#fff'); if (!got) snack(c, 498, 104);
  rr(c, 556, 82, 26, 36, 5); c.fillStyle = '#e8505b'; c.fill(); limb(c, [[569, 82], [566, 62]], 4, '#4f8f4a'); oval(c, 574, 58, 13, 6, '#5fa758', -.5); oval(c, 559, 62, 12, 6, '#5fa758', .5);
  const F = 318;
  if (t < 4.5) {                                             // 1: 점프
    const p = seg(t, 1.5, 2.5), slide = ease(seg(t, 2.7, 3.7));
    if (t < 1.5) cat(c, 330, F + Math.max(0, Math.sin(t * 9)) * 2, 1, { t, lx: 1, ly: -1 });
    else if (t < 2.5) cat(c, lerp(330, 405, p), F - Math.sin(p * Math.PI / 2) * 130, 1, { t, reach: 1, lx: 1, ly: -1, mouth: 'open' });
    else if (t < 3.7) cat(c, 405, F - 130 + slide * 130, 1, { t, reach: 1, rx: 26, ry: -92, eyes: 'wide', mouth: 'open' });
    else cat(c, 405, F, 1, { t: 0, eyes: 'x' });
    sfx(c, '끼이익', 330, 176, seg(t, 2.7, 2.9) * (1 - seg(t, 3.6, 3.9)));
  } else if (t < 9) {                                        // 2: 상자 탑
    const u = t - 4.5, wob = u > 1.6 ? Math.sin(u * 13) * .05 * seg(u, 1.6, 2.7) : 0, fall = ease(seg(u, 2.8, 3.5));
    if (u < 2.8) { c.save(); c.translate(410, F); c.rotate(wob); box(c, -44, -46, 88, 46); if (u > .4) box(c, -37, -90, 74, 44); if (u > .8) box(c, -30, -130, 60, 40); if (u > 1.2) cat(c, 0, -130, .92, { t, reach: u > 1.7, rx: 46, ry: -84, lx: 1, ly: -.3, eyes: u > 2.2 ? 'wide' : '' }); c.restore(); if (u <= 1.2) cat(c, 290, F, 1, { t, lx: 1 }); }
    else { box(c, lerp(366, 300, fall), F - 46, 88, 46, 0); box(c, lerp(373, 470, fall), lerp(F - 90, F - 44, fall), 74, 44, fall * 1.6); cat(c, lerp(410, 392, fall), lerp(F - 130, F, fall), .95, { eyes: fall > .9 ? 'x' : 'wide', mouth: 'open' }); box(c, lerp(380, 362, fall), lerp(F - 130, F - 128, fall), 60, 40, fall * .25); }
    sfx(c, '와르르', 250, 170, seg(u, 3, 3.2) * (1 - seg(u, 4.1, 4.4)));
  } else if (t < 14.6) {                                     // 3: 풍선
    const u = t - 9, up = ease(seg(u, .9, 4.6)), x = lerp(300, 424, up) + Math.sin(u * 2) * 4, y = F - up * 128;
    balloon(c, x - 12 + Math.sin(u * 2.4) * 5, y - 176, x - 10, y - 96);
    cat(c, x, y, 1, { t, reach: 1, rx: lerp(26, 52, seg(u, 3.4, 5)), ry: lerp(-60, -86, seg(u, 3.4, 5)), lx: 1, ly: -.4, eyes: 'wide' });
    sfx(c, '조금만 더', 205, 150, seg(u, 3.3, 3.6) * (1 - seg(u, 5.3, 5.6)), -.08);
  } else {                                                   // 결말
    const u = t - 14.6, pop = u < .5;
    if (pop) { balloon(c, 414, 14, 414, F - 224); cat(c, 424, F - 128, 1, { t, reach: 1, rx: 60, ry: -82, lx: 1, eyes: 'wide', mouth: 'open' }); }
    else { const f = seg(u, .7, 1.4), y = lerp(F - 128, F, f * f); 
      if (u > 1.4) oval(c, 424, F + 2, 60, 9, '#8d7ac0');
      const s = seg(u, 1.6, 2.5), sx = lerp(498, 424, s), sy = lerp(104, F - 92, s * s);
      cat(c, 424, y, 1, u < 1.5 ? { reach: 1, rx: 30, ry: -92, eyes: 'wide', mouth: 'open' } : { t, eyes: u > 2.5 ? 'happy' : 'wide', mouth: u < 2.5 || Math.sin(u * 16) > 0 ? 'open' : '', ly: -1, lx: .6 });
      if (u < 2.5) snack(c, sx, sy, 1, s * 7);
      sfx(c, '펑', 410, 70, seg(u, .5, .58) * (1 - seg(u, 1.1, 1.4)));
      sfx(c, '냠', 520, 214, seg(u, 2.7, 2.9), .1);
      if (u > 3) for (let i = 0; i < 3; i++) { const q = ((u * .5 + i / 3) % 1); c.save(); c.globalAlpha = 1 - q; c.translate(360 + i * 60, F - 120 - q * 70); c.scale(.8, .8); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-22, -8, -10, -24, 0, -11); c.bezierCurveTo(10, -24, 22, -8, 0, 8); c.fillStyle = '#e8505b'; c.fill(); c.restore(); }
    }
  }
}
function heroArt(c, w, h, t) {                  // 손전등에 걸린 도둑
  c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); c.fillStyle = '#19203d'; for (let x = 0; x < w; x += 56) c.fillRect(x, 0, 28, h);
  const x = w / 2 + Math.sin(t * .9) * 5, y = h - 84; c.fillStyle = '#0f1428'; c.fillRect(0, h - 58, w, 58);
  disc(c, x, y - 10, 122, '#f7d774'); disc(c, x, y - 10, 108, '#ffe9a3');
  oval(c, w / 2, h - 34, 64, 9, 'rgba(60,40,20,.35)');
  cat(c, w / 2, h - 36, 1.28, { t, eyes: 'wide', lx: Math.sin(t * .9) });
  const cy = h - 36 - 72 * 1.28; c.save(); c.beginPath(); c.rect(w / 2 - 41, cy - 12, 82, 25); for (const e of [-18, 18]) { c.moveTo(w / 2 + e + 11.5, cy); c.arc(w / 2 + e, cy, 11.5, 0, TAU, true); } c.fillStyle = '#22253a'; c.fill('evenodd'); c.restore();
  snack(c, w / 2 + 2, h - 74, 1.35, -.08); disc(c, w / 2 - 25, h - 66, 9, '#fff1dc'); disc(c, w / 2 + 25, h - 66, 9, '#fff1dc');
}
function thanksArt(c, w, h, t) {
  c.fillStyle = '#bfe3dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#b2dad2'; for (let x = 0; x < w; x += 56) c.fillRect(x, 0, 28, h); c.fillStyle = '#e6c193'; c.fillRect(0, h - 64, w, 64); c.fillStyle = '#fff'; c.fillRect(0, h - 70, w, 7);
  oval(c, w / 2, h - 28, 84, 13, '#8d7ac0'); cat(c, w / 2, h - 34, 1.35, { t, eyes: 'happy', mouth: Math.sin(t * 5) > .3 ? 'open' : '' });
  snack(c, w / 2 + 92, h - 34, 1, -.1); snack(c, w / 2 - 98, h - 32, .9, 3.2);
  for (let i = 0; i < 4; i++) { const q = (t * .28 + i / 4) % 1; c.save(); c.globalAlpha = Math.sin(q * Math.PI); c.translate(w / 2 - 105 + i * 70, h - 120 - q * 80); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-22, -8, -10, -24, 0, -11); c.bezierCurveTo(10, -24, 22, -8, 0, 8); c.fillStyle = '#e8505b'; c.fill(); c.restore(); }
}
const CLIPS = { cat: catClip, A: adA, B: adB };

/* ───────── 음악 : [시작초, 음(MIDI), 길이] ───────── */
const SONGS = (() => {
  const cat = []; const mel = [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 77, 81, 0, 77, 74, 0, 71, 0, 74, 79, 0, 74, 71, 0, 72, 76, 79, 84, 0, 79, 0, 0];
  for (let i = 0; i < 21 / .22; i++) { const n = mel[i % 32]; if (n) cat.push([i * .22, n, .16, .5]); if (i % 4 === 0) cat.push([i * .22, [48, 50, 43, 48][Math.floor(i / 8) % 4], .2, .7]); }
  const A = []; const ch = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]];
  for (let k = 0; k < 5; k++) { const h = ch[k % 4], s = k * 4; A.push([s, h[0] - 12, 4.2, .6]); [0, 1, 2, 1].forEach((j, i) => A.push([s + i, h[j] + 12, 2.2, .45])); A.push([s + .5, h[2] + 12, 2.6, .3]); A.push([s + 2.5, h[2] + 24 - (k % 2 ? 3 : 0), 2.4, .3]); }
  const B = []; const cb = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]];
  for (let k = 0; k < 10; k++) { const h = cb[k % 4], s = k * 2; B.push([s, h[0] - 24, .5, .8], [s + 1, h[0] - 24, .5, .7]); [0, 2, 1, 2, 0, 1, 2, 1].forEach((j, i) => B.push([s + i * .25, h[j] + 12, .35, i % 2 ? .3 : .45])); if (k % 2) B.push([s + .5, h[2] + 24, .5, .3], [s + 1.25, h[1] + 24, .6, .3]); }
  return { cat: { n: cat, w: 'triangle' }, A: { n: A.filter(x => x[0] < 19.5), w: 'sine' }, B: { n: B, w: 'triangle' } };
})();
