const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const TEST = params.has('test');
const AD_AT = 14, CAT_END = 21, AD_LEN = 20, SKIP_AT = 5;
const R = { id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), test: TEST ? 1 : 0, group: '', skipped: '', watch: '', cta: 0 };
let who = {}, group = TEST && ['A', 'B'].includes(params.get('g')) ? params.get('g') : '';

async function call(body, tries = 1) {
  for (let i = 0; i < tries; i++) {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000);
    try { const r = await fetch(SHEET_URL, { method: 'POST', body: JSON.stringify(body), signal: ctl.signal }); return await r.json(); } catch {} finally { clearTimeout(tm); }
  }
  return null;
}
let art = null;
function paint(id, fn) {                          // 첫 화면·마지막 화면 그림
  const v = $(id), c = v.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), still = matchMedia('(prefers-reduced-motion: reduce)').matches; art = id;
  (function f(now) { if (art !== id) return; const w = v.clientWidth, h = v.clientHeight; if (v.width !== Math.round(w * d) || v.height !== Math.round(h * d)) { v.width = Math.round(w * d); v.height = Math.round(h * d); } c.setTransform(d, 0, 0, d, 0, 0); fn(c, w, h, still ? 0 : now / 1000); if (!still) requestAnimationFrame(f); })(performance.now());
}
function show(id) {
  document.querySelectorAll('main>section').forEach(s => s.hidden = s.id !== id); if (id !== 's-start') art = null;
  scrollTo(0, 0); const h = $(id).querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true });
}
function done(h) { $('done-h').textContent = h; show('s-done'); paint('thx', thanksArt); }
$('testbar').hidden = !TEST;
paint('hero', heroArt);
/* 캔버스 */
function prep(cv) { const d = Math.min(3, devicePixelRatio || 1), w = Math.min(1280, Math.round((cv.clientWidth || 390) * d)); cv.width = w; cv.height = Math.round(w * 9 / 16); }
function draw(cv, clip, t) { const c = cv.getContext('2d'); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.globalAlpha = 1; CLIPS[clip](c, t); }

/* 소리 */
let ac, out;
function audioInit() { try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { ac = null; } }
function music(name, from) {
  if (!ac) return; if (out) { const g = out; g.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => g.disconnect(), 250); out = null; }
  if (!name) return;
  const g = out = ac.createGain(); g.gain.value = .2; g.connect(ac.destination);
  const s = SONGS[name], t0 = ac.currentTime + .06 - from;
  for (const [st, m, len, v] of s.n) {
    if (st < from) continue; if (name === 'cat' && from < AD_AT && st >= AD_AT) continue;
    const o = ac.createOscillator(), e = ac.createGain(), a = t0 + st; o.type = s.w; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    e.gain.setValueAtTime(0, a); e.gain.linearRampToValueAtTime(v, a + (name === 'A' ? .05 : .008)); e.gain.exponentialRampToValueAtTime(.001, a + len); o.connect(e).connect(g); o.start(a); o.stop(a + len + .05);
  }
}

/* 재생: 화면이 가려지면 시계와 소리를 함께 멈춘다 */
let phase = '', t = 0, last = 0;
const cv = $('cv'), skip = $('skip');
const mmss = s => '0:' + String(Math.max(0, Math.ceil(s))).padStart(2, '0');
function setPhase(p, t0, song) { phase = p; t = t0; music(song, t0); $('player').classList.toggle('ad', p === 'ad'); const ad = p === 'ad'; skip.hidden = !ad; skip.disabled = true; $('spon').hidden = !ad; $('vinfo').hidden = ad; $('lab').classList.toggle('time', !ad); }
function tick(now) {
  if (!phase) return;
  const dt = Math.min(.1, (now - last) / 1000); last = now; if (!document.hidden) t += dt;
  if (phase === 'pre' && t >= AD_AT) { if (!group) group = Math.random() < .5 ? 'A' : 'B'; R.group = group; setPhase('ad', 0, group); }
  if (phase === 'ad' && t >= AD_LEN) endAd(false);
  if (phase === 'post' && t >= CAT_END) { phase = ''; music(null); buildQ(); show('s-q'); return; }
  if (phase === 'ad') {
    draw(cv, group, t); $('lab').textContent = '스폰서 · ' + mmss(AD_LEN - t); $('prog').style.width = t / AD_LEN * 100 + '%';
    const left = Math.ceil(SKIP_AT - t), txt = left > 0 ? `${left}` : '건너뛰기 ▸|'; if (skip.textContent !== txt) { skip.textContent = txt; skip.disabled = left > 0; }
  } else { draw(cv, 'cat', t); $('lab').textContent = mmss(t) + ' / ' + mmss(CAT_END); $('prog').style.width = t / CAT_END * 100 + '%'; }
  requestAnimationFrame(tick);
}
function endAd(byUser) { R.skipped = byUser ? 1 : 0; R.watch = byUser ? Math.round(t * 100) / 100 : AD_LEN; setPhase('post', AD_AT, 'cat'); }
skip.onclick = () => { if (phase === 'ad' && t >= SKIP_AT) endAd(true); };
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); last = performance.now(); });
function begin() {
  show('s-play'); prep(cv); let c = $('av1').getContext('2d'); c.fillStyle = '#ffe3b8'; c.fillRect(0, 0, 126, 126); cat(c, 63, 172, 1.5, {}); mark($('av2').getContext('2d'), 63, 63, 63); draw($('av3'), 'cat', 7);
  setPhase('pre', 0, 'cat'); last = performance.now(); requestAnimationFrame(tick);
}
$('cta').onclick = () => { R.cta = 1; $('cta').textContent = '저장됨'; };
$('vinfo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const on = b.classList.toggle('on'); if (b.dataset.t === '구독중') b.textContent = on ? '구독중' : '구독'; });
/* 학번은 숫자만, 학교와 이름은 글자만. 한글 조합 중에는 건드리지 않는다 */
for (const [id, bad] of [['i-sid', /[^0-9]/g], ['i-school', /[^\p{L}\p{M} ]/gu], ['i-name', /[^\p{L}\p{M} ]/gu]]) {
  const el = $(id), fix = () => { const v = el.value.replace(bad, ''); if (v !== el.value) el.value = v; };
  el.addEventListener('input', e => { if (!e.isComposing) fix(); }); el.addEventListener('compositionend', fix); el.addEventListener('blur', fix);
}
$('f').onsubmit = async e => {
  e.preventDefault(); const v = id => $(id).value.trim(), er = $('err0'), b = $('b-start'); er.hidden = true;
  who = { school: v('i-school'), sid: v('i-sid'), name: v('i-name') };
  if (!who.school || !who.sid || !who.name) { er.textContent = '학교, 학번, 이름을 모두 입력해 주세요.'; er.hidden = false; $(!who.school ? 'i-school' : !who.sid ? 'i-sid' : 'i-name').focus(); return; }
  audioInit(); document.activeElement.blur();
  if (SHEET_URL) {
    b.disabled = true; b.textContent = '확인하는 중'; const d = await call({ action: 'enter', who }, 2); b.disabled = false; b.textContent = '영상 보기';
    if (d && d.dup && !TEST) { er.textContent = '이미 참여한 학번입니다. 한 사람당 한 번만 참여할 수 있습니다.'; er.hidden = false; return; }
    if (!group && d && (d.g === 'A' || d.g === 'B')) group = d.g;
  }
  begin();
};

/* 질문 */
const FIVE = ['1', '2', '3', '4', '5'];
const Q1 = [
  { k: 'give', q: '지금 만 원이 생겼다면 이 모금에 얼마를 낼 것인가요?', o: ['0원', '2,000원', '4,000원', '6,000원', '8,000원', '10,000원'], v: [0, 2000, 4000, 6000, 8000, 10000], c: 'c3' },
  { k: 'uneasy', q: '광고를 보는 동안 마음이 불편했나요?', o: FIVE, c: 'c5', e: ['전혀 아니다', '매우 그렇다'] },
  { k: 'again', q: '같은 광고가 며칠 뒤 또 나오면 어떻게 할 것인가요?', o: FIVE, c: 'c5', e: ['바로 건너뛴다', '다시 본다'] },
  { k: 'person', q: '자와디는 어떤 사람으로 보였나요?', s: '최대 두 개까지 고를 수 있습니다.', o: shuffle(['불쌍하다', '씩씩하다', '무력하다', '똑똑하다', '나와 비슷하다', '나와 멀다']), c: 'c2', max: 2 },
  { k: 'place', q: '자와디가 사는 곳은 어떤 곳으로 보였나요?', o: FIVE, c: 'c5', e: ['희망이 없는 곳', '활기 있는 곳'] }
];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function render(box, qs, btn) {
  box.textContent = ''; const ok = () => btn.disabled = !qs.every(q => R[q.k] !== undefined && R[q.k] !== '');
  for (const q of qs) {
    const f = document.createElement('fieldset'); f.className = 'q'; const l = document.createElement('legend'); l.textContent = q.q;
    if (q.s) { const s = document.createElement('small'); s.textContent = q.s; l.append(s); }
    const g = document.createElement('div'); g.className = 'opts ' + q.c; let picked = [];
    q.o.forEach((txt, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.setAttribute('aria-pressed', 'false');
      b.onclick = () => {
        if (q.max) { picked = picked.includes(txt) ? picked.filter(x => x !== txt) : [...picked, txt].slice(-q.max); R[q.k] = picked.join(', '); }
        else { picked = [txt]; R[q.k] = q.v ? q.v[i] : q.o === FIVE ? +txt : txt; }
        [...g.children].forEach(x => x.setAttribute('aria-pressed', picked.includes(x.textContent))); ok();
      }; g.append(b);
    });
    f.append(l, g); if (q.e) { const e = document.createElement('div'); e.className = 'ends'; q.e.forEach(x => { const s = document.createElement('span'); s.textContent = x; e.append(s); }); f.append(e); }
    box.append(f);
  }
}
const buildQ = () => render($('qs'), Q1, $('b-q'));

/* 비교: 하나씩 재생 */
const PLAY = '<span><svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg><em style="font-style:normal"></em></span>';
let cur = null; const seen = new Set();
function mini(clip, n) {
  const fig = document.createElement('figure'), cap = document.createElement('figcaption'), box = document.createElement('div'), v = document.createElement('canvas'), b = document.createElement('button'), tr = document.createElement('div'), bar = document.createElement('i');
  cap.textContent = '광고 ' + n; box.className = 'mini'; tr.className = 'track'; tr.append(bar); b.type = 'button'; b.innerHTML = PLAY; box.append(v, b, tr); fig.append(cap, box); $('pair').append(fig); prep(v);
  const m = { t: 0, stop() { box.classList.remove('on'); set(m.t >= AD_LEN ? '다시 보기' : '이어 보기'); } }, set = x => { b.querySelector('em').textContent = x; b.setAttribute('aria-label', `광고 ${n} ${x}`); };
  set('재생'); draw(v, clip, 2);
  b.onclick = () => {
    if (cur === m) { cur = null; music(null); m.stop(); return; }
    if (cur) cur.stop(); cur = m; if (m.t >= AD_LEN) m.t = 0; box.classList.add('on'); b.setAttribute('aria-label', `광고 ${n} 멈춤`); seen.add(clip); ready(); music(clip, m.t); let l = performance.now();
    (function f(now) { if (cur !== m) return; if (!document.hidden) m.t += Math.min(.1, Math.max(0, now - l) / 1000); l = now; draw(v, clip, Math.min(m.t, AD_LEN - .01)); bar.style.width = m.t / AD_LEN * 100 + '%'; if (m.t >= AD_LEN) { cur = null; music(null); m.stop(); return; } requestAnimationFrame(f); })(l);
  };
}
function ready() { const b = $('b-send'), both = seen.size === 2; b.disabled = !(both && R.choice); b.textContent = both ? '제출하기' : '두 광고를 모두 재생해 주세요'; }
$('b-q').onclick = () => {
  const order = Math.random() < .5 ? ['A', 'B'] : ['B', 'A']; R.order = order.join(''); show('s-cmp'); $('pair').textContent = ''; order.forEach((c, i) => mini(c, i + 1));
  render($('qc'), [{ k: 'choice', q: '둘 중 한 곳에만 기부한다면 어디에 할 것인가요?', o: ['광고 1', '광고 2', '둘 다 하지 않는다'], v: [order[0], order[1], '안함'], c: 'c3' }], { set disabled(_) { ready(); } }); ready();
};

/* 제출 */
$('b-send').onclick = async () => {
  if (cur) { const m = cur; cur = null; music(null); m.stop(); }
  R.why = $('why').value.trim(); const b = $('b-send'); b.disabled = true; b.textContent = '보내는 중'; $('err').hidden = true;
  const d = SHEET_URL ? await call({ ...R, action: 'submit', who }, 2) : null;
  if (d && d.ok) { done('참여해 주셔서 감사합니다'); return; }
  b.disabled = false; b.textContent = '다시 제출하기'; $('err').textContent = '답변을 보내지 못했습니다. 다시 눌러 보고, 계속 안 되면 답변을 복사해서 링크를 보낸 친구에게 전해 주세요.'; $('err').hidden = false; $('b-copy').hidden = false;
};
$('b-copy').onclick = async () => { const s = JSON.stringify(R); try { await navigator.clipboard.writeText(s); $('b-copy').textContent = '복사했습니다'; } catch { prompt('아래 내용을 복사해 주세요', s); } };
