/* 像素繪圖引擎。規則只有一條：畫面的顏色數，就是剩下的頻寬。
   所有圖都用 16 色逐點畫好，再依網路狀態換算成 8、4、3 或 2 色。沒有外部圖檔。 */
window.ND = window.ND || {};
ND.px = (() => {
  const HEX = ['#14122b', '#2b2d6e', '#2f6fd6', '#56d0e0', '#f4f7ff', '#ffd83d', '#ff8a3c', '#e5383b', '#d13d8f', '#6b3fa0', '#1f9a55', '#9be35a', '#7a4226', '#e0a26a', '#7d86a8', '#0f5a66'];
  const I = {}; 'knbcwyormpgldtse'.split('').forEach((c, i) => I[c] = i);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), RGB = HEX.map(rgb), lum = c => (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255;
  /* 各種網路狀態能用的顏色 */
  const NETS = {
    full: HEX, slow: ['#14122b', '#2b2d6e', '#2f6fd6', '#56d0e0', '#f4f7ff', '#ffd83d', '#e5383b', '#e0a26a'],
    intl: ['#10163a', '#3a55c4', '#8fb4ff', '#f2f6ff'], none: ['#101014', '#eef3f0'], radio: ['#101014', '#eef3f0', '#ffd83d'], thin: ['#14122b', '#e5383b', '#ffd83d', '#f4f7ff']
  };
  const COUNT = { full: 16, slow: 8, intl: 4, none: 2, radio: 3, thin: 4 };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const u32 = c => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
  /* 每個原色換成「甲、乙兩色，以 n/16 的網點混合」 */
  const LUT = {};
  for (const k in NETS) {
    const P = NETS[k].map(rgb), mono = k === 'intl' || k === 'none' || k === 'radio' || k === 'thin';
    LUT[k] = RGB.map((c, i) => {
      if (k === 'full') return [u32(c), u32(c), 0];
      if (k === 'radio' && (i === I.y || i === I.o)) return [u32(P[2]), u32(P[2]), 0];
      if ((k === 'none' || k === 'radio') && i === I.r) return [u32(P[0]), u32(P[0]), 0]; /* 招牌底色要全黑，字才看得到 */
      if (mono && i === I.t) { const l = P.slice().sort((a, b) => lum(b) - lum(a)), z = u32(l[k === 'intl' ? 1 : 0]); return [z, z, 0]; } /* 臉要乾淨 */
      if (mono) {
        const R = (k === 'radio' ? P.slice(0, 2) : P).slice().sort((a, b) => lum(a) - lum(b)), n = R.length - 1; let v = Math.max(0, Math.min(1, (lum(c) - .09) / .8));
        if (n === 1) v = v < .16 ? 0 : v > .78 ? 1 : v; const f = v * n, a = Math.min(n - 1, f | 0), q = Math.round((f - a) * 4) * 4; return [u32(R[a]), u32(R[a + 1]), q];
      }
      let best = null; P.forEach((a, x) => P.forEach((b, y) => { for (const q of x === y ? [0] : [4, 8]) { const m = a.map((z, j) => z + (b[j] - z) * q / 16), d = m.reduce((s, z, j) => s + (z - c[j]) ** 2, 0) + (q ? 900 + a.reduce((s, z, j) => s + (z - b[j]) ** 2, 0) * .02 : 0); if (!best || d < best[0]) best = [d, a, b, q]; } }));
      return [u32(best[1]), u32(best[2]), best[3]];
    });
  }
  let W = 1, H = 1, B = null, ox = 0, oy = 0, tint = null; const NIL = 255;
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const set = (x, y, c) => { x = x + ox | 0; y = y + oy | 0; if (x >= 0 && y >= 0 && x < W && y < H) B[y * W + x] = I[tint && tint[c] || c]; };
  const rect = (x, y, w, h, c) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  const bay = (x, y) => BAY[((y + oy) & 3) * 4 + ((x + ox) & 3)];
  const dith = (x, y, w, h, c, q) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bay(x + i, y + j) < q) set(x + i, y + j, c); };
  const ell = (cx, cy, rx, ry, c, q = 16) => { for (let y = Math.ceil(-ry); y <= ry; y++) for (let x = Math.ceil(-rx); x <= rx; x++) if ((x / (rx + .35)) ** 2 + (y / (ry + .35)) ** 2 <= 1 && (q > 15 || bay(cx + x | 0, cy + y | 0) < q)) set(Math.round(cx) + x, Math.round(cy) + y, c); };
  const poly = (P, c, q = 16) => { const ys = P.map(p => p[1]), a = Math.floor(Math.min(...ys)), b = Math.ceil(Math.max(...ys)); for (let y = a; y < b; y++) { const X = []; for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length], m = y + .5; if ((y1 <= m) !== (y2 <= m)) X.push(x1 + (m - y1) / (y2 - y1) * (x2 - x1)); } X.sort((p, r) => p - r); for (let i = 0; i < X.length; i += 2) for (let x = Math.round(X[i]); x < Math.round(X[i + 1]); x++) if (q > 15 || bay(x, y) < q) set(x, y, c); } };
  const line = (x0, y0, x1, y1, c, th = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), th, th, c); };
  const wire = (x0, y0, x1, y1, sag, c) => { let p = null; for (let i = 0; i <= 16; i++) { const t = i / 16, q = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]; if (p) line(p[0], p[1], q[0], q[1], c); p = q; } };
  const grad = (y0, y1, cs) => { const X = ox, Y = oy; ox = oy = 0; y0 = Math.round(y0 + Y); y1 = Math.round(y1 + Y); const n = cs.length - 1; for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) { const f = Math.min(.999, (y - y0) / (y1 - y0)) * n, a = f | 0, q = (f - a) * 16; for (let x = 0; x < W; x++) set(x, y, BAY[(y & 3) * 4 + (x & 3)] < q ? cs[a + 1] : cs[a]); } ox = X; oy = Y; };
  /* 先畫在小貼紙上，再加一圈描邊貼回來 */
  function stamp(x, y, w, h, fn, out = 'k') {
    const S = [W, H, B, ox, oy, tint], T = new Uint8Array(w * h).fill(NIL); W = w; H = h; B = T; ox = oy = 0; tint = null; fn(); [W, H, B, ox, oy, tint] = S; x = Math.round(x); y = Math.round(y);
    const at = (i, j) => i >= 0 && j >= 0 && i < w && j < h && T[j * w + i] !== NIL;
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (at(i, j)) { const X = x + i + ox, Y = y + j + oy; if (X >= 0 && Y >= 0 && X < W && Y < H) B[Y * W + X] = tint ? I[tint['knbcwyormpgldtse'[T[j * w + i]]] || 'knbcwyormpgldtse'[T[j * w + i]]] : T[j * w + i]; } else if (out && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) set(x + i, y + j, out);
  }
  /* 招牌上的真字 */
  const TX = {}; let ready = false, tc;
  if (document.fonts && document.fonts.load) document.fonts.load('12px "ND Pixel"', '雜貨').then(f => { ready = f.length > 0; });
  function text(x, y, s, c) {
    if (!ready) return; let g = TX[s];
    if (!g) { tc = tc || document.createElement('canvas'); tc.width = s.length * 13 + 2; tc.height = 16; const k = tc.getContext('2d', { willReadFrequently: true }); k.font = '12px "ND Pixel"'; k.fillText(s, 0, 12); const d = k.getImageData(0, 0, tc.width, 16).data; g = TX[s] = []; for (let i = 0; i < d.length / 4; i++) if (d[i * 4 + 3] > 110) g.push([i % tc.width, i / tc.width | 0]); }
    x = Math.round(x); y = Math.round(y); g.forEach(([i, j]) => set(x + i, y + j, c));
  }
  const vtext = (x, y, s, c) => [...s].forEach((z, i) => text(x, y + i * 12, z, c));

  /* ── 角色 ── */
  const WHO = {
    you: { hair: 'k', skin: 't', top: 'y', leg: 'n', st: 'short' }, ama: { hair: 'w', skin: 't', top: 'm', leg: 'p', st: 'bun' }, sis: { hair: 'd', skin: 't', top: 'o', leg: 'n', st: 'long' },
    zhe: { hair: 'k', skin: 't', top: 'c', leg: 'b', st: 'spike' }, fu: { hair: 's', skin: 't', top: 'g', leg: 'd', st: 'cap' }, wen: { hair: 'k', skin: 't', top: 'o', leg: 'n', st: 'helmet' },
    li: { hair: 'k', skin: 't', top: 'b', leg: 'k', st: 'side' }, ma: { hair: 'd', skin: 't', top: 'c', leg: 'w', st: 'tail' }
  };
  const NAME = { ama: '阿嬤', sis: '姊姊', zhe: '阿哲', fu: '福伯', wen: '雅文', li: '里長', ma: '媽媽' };
  /* 場景裡的小人：腳底在 (x, y) */
  function person(x, y, k, o = {}) {
    const p = WHO[k] || WHO.you, f = o.f || 0, sit = o.sit;
    stamp(x - 8, y - (sit ? 23 : 27), 18, 28, () => {
      const L = p.leg, walk = o.walk && (f >> 1) & 1;
      if (sit) { rect(4, 18, 9, 3, L); rect(10, 20, 3, 3, L); } else { rect(5, 20, 3, walk ? 5 : 6, L); rect(9, 20, 3, walk ? 6 : 5, L); if (!walk) rect(9, 25, 3, 1, L); }
      rect(4, 11, 9, 9, p.top); rect(3, 12, 1, 6, p.top); rect(13, 12, 1, 6, p.top); rect(3, 17, 1, 2, p.skin); rect(13, 17, 1, 2, p.skin); if (k === 'you') rect(8, 12, 1, 7, 'o'); if (k === 'wen') { rect(5, 11, 1, 9, 'y'); rect(11, 11, 1, 9, 'y'); }
      rect(4, 2, 9, 9, p.skin); rect(3, 5, 1, 3, p.skin); rect(13, 5, 1, 3, p.skin); rect(6, 6, 1, 2, 'k'); rect(10, 6, 1, 2, 'k');
      const h = p.hair, s = p.st; if (s === 'cap') { rect(4, 1, 9, 3, 'r'); rect(2, 4, 8, 1, 'r'); } else if (s === 'helmet') { rect(4, 0, 9, 4, 'w'); rect(2, 4, 13, 1, 'w'); rect(3, 5, 1, 5, h); rect(13, 5, 1, 5, h); } else { rect(4, 1, 9, 3, h); rect(3, 2, 1, 4, h); rect(13, 2, 1, 4, h); }
      if (s === 'bun') rect(6, 0, 5, 1, h); if (s === 'long') { rect(3, 4, 1, 10, h); rect(13, 4, 1, 10, h); rect(4, 4, 2, 1, h); } if (s === 'spike') { set(5, 0, h); set(8, 0, h); set(11, 0, h); rect(5, 5, 3, 1, 'k'); rect(9, 5, 3, 1, 'k'); } if (s === 'tail') rect(13, 1, 3, 4, h);
      if (o.phone) { rect(12, 12, 4, 6, 'k'); rect(13, 13, 2, 4, 'c'); }
    }, o.out || 'k');
  }
  /* 對話頭像 32×32，m=1 時張嘴 */
  function bust(k, m) {
    const p = WHO[k]; rect(0, 0, 32, 32, { ama: 'y', sis: 'c', zhe: 'l', fu: 'c', wen: 'b', li: 'o', ma: 'm' }[k]); dith(0, 18, 32, 14, 'w', 5);
    stamp(0, 0, 32, 32, () => {
      const h = p.hair, s = p.st; if (s === 'long') { rect(6, 9, 20, 20, h); }
      poly([[3, 33], [4, 28], [10, 25], [22, 25], [28, 28], [29, 33]], p.top); rect(13, 22, 6, 5, p.skin); dith(13, 24, 6, 2, 'd', 8);
      rect(8, 9, 16, 13, p.skin); rect(9, 22, 14, 1, p.skin); rect(10, 23, 12, 1, p.skin); rect(6, 14, 2, 4, p.skin); rect(24, 14, 2, 4, p.skin);
      if (k === 'ama') { rect(10, 15, 3, 1, 'k'); set(9, 16, 'k'); set(13, 16, 'k'); rect(19, 15, 3, 1, 'k'); set(18, 16, 'k'); set(22, 16, 'k'); set(9, 20, 'd'); set(22, 20, 'd'); }
      else { rect(11, 14, 2, 4, 'k'); rect(19, 14, 2, 4, 'k'); set(11, 14, 'w'); set(19, 14, 'w'); }
      rect(9, 18, 2, 1, 'o'); rect(21, 18, 2, 1, 'o'); rect(15, 17, 2, 1, 'd');
      if (m) { rect(14, 19, 4, 3, 'k'); rect(15, 21, 2, 1, 'r'); } else rect(14, 20, 4, 1, 'k');
      if (s === 'bun') { ell(16, 2, 4, 3, h); rect(7, 5, 18, 5, h); rect(6, 8, 3, 6, h); rect(23, 8, 3, 6, h); dith(8, 6, 16, 3, 's', 5); for (let i = 0; i < 8; i++) set(8 + i * 2, 28 + (i & 1), 'y'); }
      if (s === 'long') { rect(7, 4, 18, 6, h); rect(6, 7, 3, 20, h); rect(23, 7, 3, 20, h); rect(9, 10, 6, 2, h); rect(20, 10, 3, 1, h); }
      if (s === 'spike') { rect(7, 5, 18, 6, h); [[7, 2], [11, 1], [15, 2], [19, 0], [22, 3]].forEach(([x, y]) => rect(x, y, 3, 5, h)); rect(9, 11, 3, 1, h); rect(17, 11, 4, 1, h); rect(6, 8, 2, 6, h); rect(24, 8, 2, 5, h);[[9, 13], [17, 13]].forEach(([x, y]) => { rect(x, y, 6, 1, 'r'); rect(x, y + 5, 6, 1, 'r'); rect(x, y, 1, 6, 'r'); rect(x + 5, y, 1, 6, 'r'); }); rect(15, 15, 2, 1, 'r'); }
      if (s === 'cap') { rect(8, 3, 16, 6, 'r'); rect(4, 9, 17, 2, 'k'); rect(4, 8, 17, 2, 'r'); rect(13, 4, 5, 3, 'w'); rect(6, 11, 2, 4, h); rect(24, 10, 2, 5, h); rect(12, 18, 8, 2, h); rect(9, 12, 4, 1, h); rect(19, 12, 4, 1, h); }
      if (s === 'helmet') { rect(9, 2, 14, 2, 'w'); rect(7, 4, 18, 5, 'w'); rect(5, 9, 22, 2, 'w'); dith(18, 3, 7, 6, 's', 6); rect(14, 2, 4, 6, 'y'); rect(6, 11, 3, 10, h); rect(23, 11, 3, 10, h); rect(9, 11, 14, 1, h); rect(8, 27, 3, 6, 'y'); rect(21, 27, 3, 6, 'y'); }
      if (s === 'side') { rect(7, 4, 18, 5, h); rect(6, 6, 3, 8, h); rect(23, 6, 3, 8, h); rect(9, 9, 9, 1, h); rect(10, 12, 4, 1, 'k'); rect(18, 12, 4, 1, 'k'); rect(13, 26, 6, 2, 'w'); rect(15, 28, 2, 5, 'r'); }
      if (s === 'tail') { rect(7, 4, 18, 6, h); rect(6, 7, 3, 7, h); rect(23, 7, 3, 7, h); rect(25, 4, 5, 9, h); rect(9, 10, 5, 1, h); rect(15, 28, 2, 5, 'r'); rect(13, 29, 6, 2, 'r'); }
    });
  }

  /* ── 建築與物件（y=0 是地面，往上為負） ── */
  const DARK = { t: 'p', o: 'p', w: 's', l: 'e', c: 'e', g: 'e', r: 'p', m: 'p', y: 's', s: 'n', d: 'k', b: 'n' };
  function sky(kind, f, G) {
    const S = { night: ['k', 'n', 'n', 'p'], day: ['b', 'c', 'c', 'w'], dusk: ['p', 'm', 'o', 'y'], dawn: ['n', 'p', 'm', 'o', 'y'], grey: ['s', 's', 'w'] }[kind]; grad(-G, 0, S);
    if (kind === 'night') { const r = rnd(5); for (let i = 0; i < 90; i++) { const x = r() * 440 - 220, y = -G + r() * G * .8, k = r(); if (k > .2 || (f >> 2) + i & 3) set(x, y, k > .85 ? 'y' : 'w'); if (k > .95) { set(x + 1, y, 'w'); set(x - 1, y, 'w'); set(x, y - 1, 'w'); set(x, y + 1, 'w'); } } }
    const cloud = (x, y, s, c) => { ell(x, y, 12 * s, 4 * s, c); ell(x - 6 * s, y - 3 * s, 6 * s, 4 * s, c); ell(x + 4 * s, y - 5 * s, 7 * s, 5 * s, c); };
    if (kind === 'day') [[-90, -96, 1], [36, -108, 1.3], [140, -88, .9]].forEach(([x, y, s], i) => cloud(((x + 220 + (f >> 4) * (i + 1)) % 470) - 235, y, s, 'w'));
    if (kind === 'grey') [[-120, -100, 1.6], [-30, -112, 2], [70, -98, 1.7], [160, -110, 1.8]].forEach(([x, y, s]) => { cloud(x, y, s, 's'); cloud(x - 2, y - 3, s, 'w'); });
  }
  const moon = (x, y) => { ell(x, y, 9, 9, 'y'); ell(x + 4, y - 3, 8, 8, 'n'); }, sun = (x, y, r = 13) => { ell(x, y, r, r, 'w'); ell(x, y, r - 2, r - 2, 'y'); };
  const hills = (c, y = 0) => { poly([[-230, y], [-180, y - 34], [-140, y - 22], [-96, y - 56], [-50, y - 26], [-14, y - 44], [40, y - 18], [90, y - 30], [150, y]], c); };
  function sea(y, h, f, a = 'b', b = 'e') { grad(y, y + h, [a, b, b]); const r = rnd(9); for (let i = 0; i < 46; i++) { const x = r() * 440 - 220, z = y + 2 + r() * r() * (h - 4), l = 3 + r() * 7 | 0; rect(x + ((f >> 2) + i) % 6, z, l, 1, (f >> 3) + i & 1 ? 'c' : a); } }
  function tank(x, y) { rect(x + 1, y - 3, 1, 3, 'k'); rect(x + 8, y - 3, 1, 3, 'k'); rect(x, y - 13, 10, 10, 's'); rect(x + 1, y - 14, 8, 1, 's'); rect(x + 2, y - 13, 2, 10, 'w'); rect(x + 9, y - 13, 1, 10, 'k'); }
  /* 透天厝：鐵窗、冷氣、水塔、鐵皮加蓋 */
  function house(x, w, fl, col, o = {}) {
    const r = rnd(o.s || 3), h = fl * 18 + 4; tint = o.dark ? DARK : null;
    rect(x, -h, w, h, col); dith(x + w - 4, -h, 4, h, 'k', 7); rect(x, -h, w, 2, 'w'); rect(x + w - 1, -h, 1, h, 'k'); rect(x, -h - 1, w, 1, 'k');
    if (o.top === 'shed') { rect(x + 2, -h - 11, w - 5, 10, 'r'); for (let i = x + 3; i < x + w - 4; i += 3) rect(i, -h - 11, 1, 10, 'd'); rect(x, -h - 13, w - 1, 2, 'k'); } else if (o.top === 'tank') tank(x + w - 15, -h - 1);
    for (let j = 1; j < fl; j++) { const y = -j * 18 - 15, n = w > 30 ? 2 : 1, q = (w - n * 12) / (n + 1); for (let i = 0; i < n; i++) { const a = Math.round(x + q + i * (12 + q)), lit = r() < (o.lit || 0); const T = tint; tint = null; rect(a, y, 12, 11, 'k'); rect(a + 1, y + 1, 10, 9, lit ? 'y' : o.dark ? 'k' : 'n'); if (lit && r() < .4) { rect(a + 4, y + 4, 3, 3, 'd'); rect(a + 3, y + 7, 5, 3, 'd'); } tint = T; for (let g = a + 2; g < a + 12; g += 3) rect(g, y + 5, 1, 6, 's'); rect(a, y + 5, 12, 1, 's'); if (r() < .4) { rect(a + 1, y + 12, 8, 4, 'w'); rect(a + 2, y + 13, 3, 2, 's'); } } }
    if (o.shut) { rect(x + 2, -15, w - 5, 15, 's'); for (let j = -14; j < 0; j += 2) rect(x + 2, j, w - 5, 1, 'k'); } else { rect(x + 2, -15, w - 5, 15, 'k'); if (o.lit > .3 || o.open) { tint = null; dith(x + 3, -14, w - 7, 14, 'y', 9); } tint = o.dark ? DARK : null; }
    const sc = o.sc || 'r'; rect(x, -21, w - 1, 6, sc); for (let i = x; i < x + w - 1; i += 6) rect(i, -16, 3, 2, sc);
    if (o.v) { rect(x + w - 2, -h + 4, 14, o.v.length * 12 + 5, 'k'); rect(x + w - 1, -h + 5, 12, o.v.length * 12 + 3, sc); const T = tint; tint = null; vtext(x + w - 1, -h + 6, o.v, o.dark ? 's' : 'w'); tint = T; }
    tint = null;
  }
  const COL = ['t', 'c', 'w', 'o', 'l', 't', 'm', 'w'];
  function row(x0, x1, o = {}) { const r = rnd(o.s || 21); let x = x0, i = 0; while (x < x1) { const w = 26 + (r() * 3 | 0) * 6, fl = (o.fl || 2) + (r() * (o.up || 3) | 0); house(x, w, fl, COL[(i * 3 + (o.s || 0)) % 8], { s: 40 + i * 7, lit: o.lit, dark: o.dark, shut: r() < (o.shut ?? .4), top: ['tank', 'shed', ''][r() * 3 | 0], sc: 'rbgmp'[i % 5], v: o.signs && o.signs[i] }); x += w; i++; } return x; }
  function pole(x, dark, h = 74) { const c = dark ? 'k' : 'd'; rect(x, -h, 3, h, c); rect(x - 8, -h + 5, 19, 2, c); rect(x - 7, -h + 3, 2, 2, 'w'); rect(x + 8, -h + 3, 2, 2, 'w'); rect(x + 4, -h + 12, 5, 9, 's'); }
  function lighthouse(x, y, on, f) {
    if (on) { const a = Math.sin(f * .07), u = 200 * (a < 0 ? -1 : 1), k = .35 + Math.abs(a) * .65; poly([[x, y - 47], [x + u * k, y - 66], [x + u * k, y - 30]], 'y', 6); }
    poly([[x - 24, y + 6], [x - 14, y - 2], [x + 12, y - 3], [x + 26, y + 6]], 'k'); poly([[x - 7, y], [x - 5, y - 42], [x + 6, y - 42], [x + 8, y]], 'w'); poly([[x - 6.500, y - 12], [x - 6, y - 24], [x + 7, y - 24], [x + 7.500, y - 12]], 'r'); dith(x + 3, y - 42, 4, 42, 'k', 6); rect(x - 7, y - 44, 15, 2, 'k'); rect(x - 4, y - 51, 9, 7, on ? 'y' : 's'); rect(x - 5, y - 53, 11, 2, 'r'); rect(x - 2, y - 56, 5, 3, 'r');
  }
  function ship(x, y, f = 0, s = 0) {
    stamp(x - 50, y - 44, 104, 62, () => { const b = 44; poly([[2, b - 2], [100, b - 6], [92, b + 14], [12, b + 14]], 'r'); rect(12, b + 9, 80, 5, 'k'); rect(6, b - 1, 90, 2, 'w'); rect(62, b - 22, 26, 20, 'w'); rect(66, b - 32, 18, 11, 'w'); for (let i = 0; i < 4; i++) rect(67 + i * 4, b - 30, 3, 4, 'n'); for (let i = 0; i < 3; i++) ell(67 + i * 8, b - 12, 2, 2, 'n'); dith(80, b - 32, 8, 30, 's', 6); rect(74, b - 43, 2, 11, 's'); set(74, b - 44, 'r'); set(75, b - 44, f & 4 ? 'y' : 'r'); ell(32, b - 11, 12, 12, 'k'); ell(32, b - 11, 9, 9, 'o'); ell(32, b - 11, 6, 6, 'd'); ell(32, b - 11, 2, 2, 'w'); rect(31, b - 2, 3, 3, 's'); rect(4, b - 15, 3, 14, 's'); rect(0, b - 17, 7, 3, 's'); });
  }
  function tree(x, y, s = 1) { poly([[x - 9 * s, y], [x - 5 * s, y - 34 * s], [x + 6 * s, y - 34 * s], [x + 11 * s, y]], 'd'); [[-26, -50, 17, 13], [0, -66, 24, 16], [25, -50, 18, 13], [2, -46, 24, 11]].forEach(([a, b, c, d]) => { ell(x + a * s, y + b * s, c * s + 1, d * s + 1, 'k'); }); [[-26, -50, 17, 13], [0, -66, 24, 16], [25, -50, 18, 13], [2, -46, 24, 11]].forEach(([a, b, c, d]) => ell(x + a * s, y + b * s, c * s, d * s, 'g'));[[-30, -55, 9, 5], [-6, -73, 14, 6], [22, -56, 9, 5]].forEach(([a, b, c, d]) => ell(x + a * s, y + b * s, c * s, d * s, 'l', 8)); [-24, -15, 14, 23, 30].forEach((a, i) => rect(x + a * s, y - 40 * s, 1, (12 + i * 4 % 11) * s, 'd')); }
  function temple(x, y) { rect(x - 40, y - 38, 80, 38, 'r'); [-34, -14, 12, 32].forEach(a => { rect(x + a - 1, y - 38, 4, 38, 'd'); }); rect(x - 9, y - 28, 20, 28, 'k'); dith(x - 8, y - 27, 18, 27, 'y', 7); poly([[x - 56, y - 44], [x - 42, y - 40], [x + 42, y - 40], [x + 56, y - 44], [x + 40, y - 56], [x - 40, y - 56]], 'o'); for (let i = -38; i < 40; i += 4) rect(x + i, y - 55, 1, 14, 'd'); rect(x - 42, y - 59, 84, 3, 'g'); [[-1], [1]].forEach(([s]) => { line(x + s * 42, y - 58, x + s * 52, y - 66, 'g', 2); line(x + s * 54, y - 45, x + s * 62, y - 52, 'g', 2); }); ell(x, y - 63, 4, 4, 'y'); [-24, 24].forEach(a => { rect(x + a, y - 38, 1, 5, 'k'); ell(x + a, y - 28, 5, 6, 'k'); ell(x + a, y - 28, 4, 5, 'y'); rect(x + a - 3, y - 28, 7, 1, 'o'); }); }
  function radio(x, y, f, on = true) { stamp(x - 13, y - 20, 28, 22, () => { rect(0, 7, 26, 14, 'y'); rect(2, 9, 11, 10, 'k'); ell(7, 13, 3, 3, 'o'); rect(15, 9, 9, 4, 'k'); rect(16 + (f >> 2) % 6, 9, 1, 4, 'w'); rect(16, 16, 3, 3, 'k'); rect(21, 16, 3, 3, 'k'); line(20, 6, 26, 0, 'w'); }); if (on) for (let i = 0; i < 3; i++) if (((f >> 2) + i) % 4) { const q = 18 + i * 5, z = 3 + i * 3; line(x - q, y - 10 - z, x - q - 2, y - 10, 'y'); line(x - q - 2, y - 10, x - q, y - 10 + z, 'y'); line(x + q, y - 10 - z, x + q + 2, y - 10, 'y'); line(x + q + 2, y - 10, x + q, y - 10 + z, 'y'); } }
  function mast(x, y, f) { y += 14; line(x - 9, y, x, y - 56, 's', 2); line(x + 9, y, x + 1, y - 56, 's', 2); for (let i = 0; i < 5; i++) line(x - 8 + i * 1.500, y - i * 11, x + 7 - i * 1.500, y - 11 - i * 10, 's'); ell(x, y - 48, 7, 7, 'k'); ell(x, y - 48, 6, 6, 'w'); ell(x, y - 48, 2, 2, 'r'); for (let i = 0; i < 3; i++) if ((f >> 2) % 4 > i) { const q = 13 + i * 7; line(x + q, y - 48 - q / 2, x + q + 2, y - 48, 'y'); line(x + q + 2, y - 48, x + q, y - 48 + q / 2, 'y'); } }
  const road = (h, dark) => { tint = dark ? DARK : null; rect(-230, 0, 460, 5, 's'); rect(-230, 5, 460, 1, 'k'); rect(-230, 6, 460, h, 'n'); dith(-230, 6, 460, h, 's', 4); for (let x = -220; x < 220; x += 34) rect(x, 22, 18, 2, 'w'); tint = null; };

  /* ── 場景 ── */
  const SC = {
    /* 前一晚：房間 */
    night(f, G, h) {
      rect(-230, -G, 460, G, 'p'); for (let x = -230; x < 230; x += 12) rect(x, -G, 1, G, 'n'); dith(-230, -G, 460, G * .45, 'n', 8); rect(-230, -7, 460, 7, 'n'); rect(-230, 0, 460, h, 'd'); for (let y = 7; y < h; y += 9) rect(-230, y, 460, 1, 'k'); dith(-230, 0, 460, h, 'k', 3);
      const save = [ox, oy, W]; /* 窗外 */
      rect(-31, -90, 74, 58, 'k'); rect(-29, -88, 70, 54, 'n'); { const r = rnd(8); for (let i = 0; i < 26; i++) set(-28 + r() * 68, -87 + r() * 26, 'w'); } ell(28, -78, 5, 5, 'y'); ell(30, -80, 4, 4, 'n'); rect(-29, -50, 70, 16, 'b'); dith(-29, -46, 70, 12, 'n', 8); for (let i = 0; i < 6; i++) rect(-26 + (i * 23 + (f >> 2)) % 62, -48 + i * 2, 5, 1, 'c');
      for (let i = 0, x = -29; i < 5; i++) { const w = [9, 7, 10, 8, 7][i], z = [15, 22, 12, 19, 10][i]; rect(x, -50 - z, w, z + 2, 'k'); for (let a = x + 2; a < x + w - 2; a += 3) for (let b = -47 - z; b < -52; b += 4) set(a, b, (a * 7 + b * 3 & 3) ? 'y' : 'n'); x += w; }
      rect(27, -63, 4, 14, 'w'); rect(27, -58, 4, 4, 'r'); rect(27, -66, 4, 3, (f >> 3) & 3 ? 'y' : 'w'); rect(5, -90, 2, 58, 'k'); rect(-34, -34, 80, 4, 'w'); rect(-34, -30, 80, 1, 'k'); poly([[-36, -94], [-22, -94], [-27, -36], [-36, -34]], 'r'); poly([[48, -94], [34, -94], [39, -36], [48, -34]], 'r'); rect(-38, -96, 88, 3, 'd');
      rect(-60, -22, 40, 3, 'd'); rect(-58, -19, 3, 19, 'd'); rect(-25, -19, 3, 19, 'd'); rect(-44, -25, 9, 3, 'k'); rect(-41, -36, 2, 11, 's'); poly([[-46, -36], [-43, -43], [-37, -43], [-34, -36]], 'y'); poly([[-46, -36], [-34, -36], [-24, -22], [-58, -22]], 'y', 5); rect(-57, -26, 8, 4, 'c'); rect(-56, -29, 7, 3, 'r');
      rect(50, -13, 60, 11, 'w'); rect(50, -10, 60, 9, 'c'); for (let x = 54; x < 108; x += 8) rect(x, -10, 3, 9, 'b'); rect(108, -26, 4, 26, 'd'); rect(48, -16, 4, 16, 'd'); rect(94, -17, 13, 5, 'w');
      rect(-116, -72, 40, 3, 'd'); [[-114, 12, 'r'], [-109, 15, 'g'], [-104, 11, 'y'], [-98, 14, 'b'], [-90, 9, 'o']].forEach(([x, z, c]) => rect(x, -72 - z, 4, z, c)); rect(-112, -52, 26, 34, 'w'); rect(-110, -50, 22, 30, 'b'); ell(-99, -36, 7, 7, 'y'); rect(76, -76, 26, 32, 'k'); rect(78, -74, 22, 28, 'l'); ell(89, -62, 6, 6, 'r'); rect(80, -50, 18, 2, 'k');
      ell(8, 9, 40, 5, 'm'); ell(8, 9, 34, 3, 'o'); person(10, 8, 'you', { phone: 1, f });
    },
    /* 第 1 天：街上 */
    outage(f, G, h) { sky('grey', f, G); hills('s', -20); row(-228, 230, { s: 21, lit: 0, shut: .5, signs: { 2: '早餐', 5: '西藥', 8: '五金', 11: '機車' } }); road(h); pole(-92); pole(70); [0, 3, 6].forEach(k => { wire(-230, -66 + k, -91, -68 + k, 9, 'k'); wire(-91, -68 + k, 71, -68 + k, 12, 'k'); wire(71, -68 + k, 230, -66 + k, 10, 'k'); }); person(4, 14, 'you', { phone: 1, f }); stamp(9, -26, 11, 11, () => { ell(5, 5, 5, 5, 'w'); ell(5, 5, 3, 3, 'k'); rect(5, 5, 6, 6, 'k'); const a = f % 8 * .785; rect(5 + Math.round(Math.cos(a) * 4), 5 + Math.round(Math.sin(a) * 4), 2, 2, 'r'); }); scooter(-46, 13); },
    /* 第 3 天：停電的街 */
    blackout(f, G, h) { sky('night', f, G); row(-228, 230, { s: 21, lit: .02, dark: 1, shut: 1 }); road(h, 1); pole(-92, 1); poly([[62, 6], [66, 5], [98, -52], [95, -54]], 'k'); wire(-91, -68, 92, -46, 34, 'k'); wire(-91, -65, 60, 7, 6, 'k'); if (f % 24 < 3) { set(60, 6, 'w'); set(58, 4, 'w'); set(63, 3, 'w'); line(56, 8, 60, 6, 'w'); } poly([[8, 4], [58, -10], [58, 22]], 'y', 7); person(0, 14, 'you', { f, out: 'w' }); rect(6, 3, 4, 2, 'w'); },
    dusk(f, G, h) { sky('dusk', f, G); sun(-46, -34, 16); hills('p'); row(-228, -60, { s: 21, lit: 0, shut: 1 }); house(-30, 60, 2, 't', { lit: 0, open: 1, sc: 'g', s: 5 }); row(38, 230, { s: 33, lit: 0, shut: 1 }); road(h); person(-14, 14, 'you', { f }); person(14, 14, 'ama', { f }); radio(36, 14, f); },
    day(f, G, h) { sky('day', f, G); hills('g'); sea(-8, 20, f); row(-228, 230, { s: 52, lit: 0, shut: .6 }); road(h); },
    /* 廟口 */
    temple(f, G, h) { sky('dusk', f, G); sun(96, -30, 14); hills('p'); rect(-230, -10, 460, 10, 'e'); rect(-230, 0, 460, h, 't'); dith(-230, 0, 460, h, 'd', 3); for (let y = 8; y < h; y += 9) rect(-230, y, 460, 1, 'd'); row(-228, -120, { s: 21, lit: .1, shut: .6 }); row(150, 230, { s: 8, lit: .1, shut: .6 }); temple(62, 0); tree(-30, 5, 1.15); [[-44, 'fu'], [-24, 'ama'], [38, 'zhe']].forEach(([x, k]) => { rect(x - 5, 12, 10, 2, 'd'); rect(x - 4, 14, 2, 4, 'd'); rect(x + 3, 14, 2, 4, 'd'); person(x, 15, k, { sit: 1, f }); }); rect(-8, 14, 18, 8, 'd'); rect(-8, 14, 18, 1, 'k'); radio(0, 14, f); person(22, 22, 'you', { f }); },
    /* 雜貨店與公布欄 */
    board(f, G, h) { sky('day', f, G); row(-228, -84, { s: 21, lit: 0, shut: .8 }); row(92, 230, { s: 33, lit: 0, shut: .8 }); rect(-84, -100, 176, 100, 't'); rect(-84, -100, 176, 2, 'k'); dith(-84, -98, 176, 98, 'o', 4); rect(-88, -78, 184, 17, 'k'); rect(-87, -77, 182, 15, 'r'); text(-24, -76, '福伯雜貨', 'w'); for (let i = -88, k = 0; i < 96; i += 8, k++) poly([[i, -61], [i + 8, -61], [i + 8, -52], [i, -52]], k & 1 ? 'w' : 'g'); rect(-56, -50, 112, 42, 'k'); rect(-54, -48, 108, 38, 'd'); rect(-52, -46, 104, 34, 't'); [[-48, -43, 'w'], [-24, -44, 'y'], [2, -42, 'c'], [28, -44, 'w'], [-40, -27, 'm'], [-14, -28, 'w'], [12, -26, 'y'], [34, -27, 'w']].forEach(([x, y, c], i) => { rect(x, y, 17, 13, 'k'); rect(x, y, 16, 12, c); for (let j = 3; j < 10; j += 3) rect(x + 2, y + j, 8 + (i * j) % 5, 1, 'k'); rect(x + 7, y, 2, 2, 'r'); }); [[-80, 'o'], [-70, 'g'], [62, 'l'], [74, 'r']].forEach(([x, c]) => { rect(x, -10, 11, 10, 'd'); for (let i = 0; i < 3; i++) ell(x + 2 + i * 3, -11, 2, 2, c); }); rect(-230, 0, 460, 5, 's'); rect(-230, 5, 460, 1, 'k'); rect(-230, 6, 460, h, 'n'); dith(-230, 6, 460, h, 's', 4); person(-48, 12, 'fu', { f }); person(46, 14, 'zhe', { f }); person(28, 15, 'you', { f }); },
    /* 活動中心 */
    hall(f, G, h) { sky('dusk', f, G); hills('p'); row(-228, -96, { s: 21, lit: .1, shut: .6 }); row(98, 230, { s: 33, lit: .1, shut: .6 }); mast(28, -58, f); rect(-96, -52, 194, 52, 'w'); rect(-96, -30, 194, 30, 'c'); dith(-96, -52, 194, 52, 's', 3); rect(-100, -58, 202, 7, 'k'); rect(-99, -57, 200, 5, 'g'); rect(-38, -50, 78, 17, 'k'); rect(-37, -49, 76, 15, 'r'); text(-31, -48, '活動中心', 'w'); rect(-24, -30, 48, 30, 'k'); dith(-23, -29, 46, 29, 'y', 12); rect(-1, -30, 2, 30, 'k'); [-84, -56, 34, 62].forEach(x => { rect(x, -26, 20, 14, 'k'); rect(x + 1, -25, 18, 12, 'y'); rect(x + 10, -25, 1, 12, 'k'); }); rect(-230, 0, 460, h, 's'); dith(-230, 0, 460, h, 'n', 6); person(-52, 13, 'ama', { phone: 1, f }); person(-34, 15, 'li', { f }); person(-14, 13, 'wen', { f }); person(6, 16, 'you', { f }); person(24, 13, 'ma', { phone: 1, f }); person(42, 15, 'fu', { phone: 1, f }); person(62, 14, 'zhe', { phone: 1, f }); },
    /* 修纜船 */
    repair(f, G, h) { sky('dawn', f, G); sun(38, -16, 16); hills('p', 0); sea(0, h, f, 'p', 'n'); for (let i = 0; i < 9; i++) rect(24 + i % 3 * 4 - 2 + (f >> 2) % 3, 2 + i * 3, 26 - i * 2, 1, 'y'); const b = Math.sin(f * .16) > 0 ? 1 : 0; ship(-2, 14 + b, f); poly([[-52, 0 + b], [-50, 0 + b], [-62, 60], [-66, 60]], 'o'); rect(-150, 34, 460, 1, 'c'); },
    /* 重新亮起的港口 */
    end(f, G, h) { sky('night', f, G); moon(-34, -92); poly([[-230, 0], [-160, -50], [-100, -20], [-60, -40], [0, 0]], 'k'); sea(0, h, f, 'b', 'n'); lighthouse(48, 2, 1, f); oy -= 4; row(-228, 6, { s: 21, lit: .85, shut: 0 }); oy += 4; rect(-230, -4, 240, 14, 's'); rect(-230, -4, 240, 1, 'w'); rect(-230, 9, 240, 2, 'k'); for (let i = 0; i < 26; i++) rect(-210 + i * 9, 13 + (i * 7) % 22, 4, 1, i & 1 ? 'y' : 'o'); person(-40, 8, 'zhe', { f }); person(-22, 8, 'ama', { f }); person(-4, 8, 'you', { phone: 1, f }); },
    /* 首頁：從小鎮切到海底 */
    home(f, G, h, o) {
      const cut = o.net !== 'full' && o.net !== 'slow'; sky(cut ? 'night' : 'dusk', f, G); if (!cut) sun(26, -14, 15); hills(cut ? 'k' : 'p'); const D = h - 9; grad(0, h, ['b', 'b', 'e', 'n', 'k']); for (let i = 0; i < 40; i++) { const r = (i * 97) % 440 - 220; rect(r + ((f >> 2) + i) % 5, (i * 5) % 7, 6, 1, i & 1 ? 'c' : 'w'); }
      lighthouse(46, 2, 1, f); poly([[-230, 0], [-6, 0], [-14, 12], [-24, h * .4], [-40, h * .8], [-52, h + 1], [-230, h + 1]], 'd'); poly([[-230, 5], [-12, 5], [-30, h * .4], [-48, h * .8], [-60, h + 1], [-230, h + 1]], 'k', 8); oy -= 3; row(-228, -8, { s: 21, lit: cut ? .02 : .55, dark: cut, shut: .2, fl: 1, up: W < 210 ? 2 : 3 }); oy += 3; rect(-230, -3, 224, 5, 's'); rect(-230, 2, 224, 1, 'k'); person(-20, 0, 'you', { f, phone: 1 });
      { const p = []; for (let x = -230; x <= 230; x += 10) p.push([x, D + Math.sin(x * .07) * 3]); p.push([230, h + 2], [-230, h + 2]); poly(p, 'd'); poly(p.map(([x, y], i) => i < p.length - 2 ? [x, y + 3] : [x, y]), 'k', 9); }
      /* 海纜與光點 */
      const Q = [[-9, 2], [-11, 10], [-20, h * .42], [-32, h * .74], [-34, D - 5], [-26, D], [-14, D + 1], [6, D - 3]], R = [[20, D - 3], [60, D + 1], [130, D - 2], [230, D]]; const path = (P, c, t) => { for (let i = 1; i < P.length; i++) line(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], c, t); }; if (!cut) R.unshift([6, D - 3]); path(Q, 'k', 4); path(R, 'k', 4); path(Q, 'o', 2); path(R, 'o', 2);
      if (cut) { [[6, -3], [9, -7], [17, -6], [20, -3]].forEach(([x, y], i) => { if ((f >> 1) + i & 1) rect(x, D + y - 2, 2, 2, 'w'); }); } else { const A = Q.concat(R.slice(1)); let tot = 0; const L = A.slice(1).map((p, i) => { const d = Math.hypot(p[0] - A[i][0], p[1] - A[i][1]); tot += d; return d; }); for (let n = 0; n < 7; n++) { let d = (f * (o.net === 'slow' ? 1.200 : 4) + n * tot / 7) % tot, i = 0; while (d > L[i]) d -= L[i++]; const t = d / L[i]; rect(A[i][0] + (A[i + 1][0] - A[i][0]) * t - 1, A[i][1] + (A[i + 1][1] - A[i][1]) * t - 1, 4, 4, 'w'); } }
      for (let i = 0; i < 9; i++) { const d = i & 1 ? 1 : -1, x = ((i * 83 + f * .5 * d) % 300 + 300) % 300 - 40, y = 16 + (i * 29) % Math.max(20, D - 34); if (x > -16) { ell(x, y, 3, 1, 'yocm'[i % 4]); rect(x - d * 5, y - 1, 2, 3, 'yocm'[i % 4]); set(x + d * 2, y, 'k'); } } [[-6, 9], [36, 7], [88, 11], [150, 8]].forEach(([x, z], i) => { for (let j = 0; j < z; j++) rect(x + Math.round(Math.sin(j * .7 + f * .1 + i) * 1.500), D - j, 2, 1, 'g'); });
    }
  };
  function scooter(x, y) { stamp(x - 13, y - 20, 28, 22, () => { ell(5, 17, 4, 4, 'k'); ell(22, 17, 4, 4, 'k'); ell(5, 17, 1, 1, 'w'); ell(22, 17, 1, 1, 'w'); poly([[1, 12], [4, 8], [13, 8], [14, 14], [19, 14], [21, 4], [24, 4], [25, 13], [18, 17], [8, 17]], 'c'); rect(3, 6, 11, 2, 'k'); rect(19, 2, 6, 2, 's'); }); }

  /* 物品圖示 20×20 */
  const ICON = {
    radio() { rect(1, 7, 18, 11, 'r'); rect(3, 9, 7, 7, 'k'); ell(6, 12, 2, 2, 'w'); rect(12, 9, 5, 3, 'w'); rect(12, 14, 2, 2, 'k'); rect(15, 14, 2, 2, 'k'); line(14, 6, 18, 1, 's'); }, disk() { rect(2, 2, 16, 16, 'b'); rect(6, 2, 8, 6, 'w'); rect(11, 3, 2, 4, 'k'); rect(5, 11, 10, 7, 'w'); rect(7, 13, 6, 1, 'k'); rect(7, 15, 6, 1, 'k'); },
    map() { poly([[2, 5], [7, 2], [13, 5], [18, 2], [18, 15], [13, 18], [7, 15], [2, 18]], 'l'); rect(7, 3, 1, 12, 'g'); rect(13, 5, 1, 12, 'g'); line(4, 13, 10, 9, 'r'); line(10, 9, 15, 11, 'r'); rect(14, 6, 3, 3, 'r'); },
    phone() { rect(4, 1, 12, 17, 'w'); for (let i = 5; i < 16; i += 3) rect(6, i, 8 - i % 2 * 2, 1, 'n'); line(12, 18, 18, 9, 'o', 2); }, meet() { rect(9, 11, 3, 8, 'd'); ell(10, 7, 8, 6, 'g'); ell(8, 5, 4, 2, 'l', 8); },
    power() { rect(4, 3, 12, 16, 'c'); rect(8, 1, 4, 2, 's'); poly([[11, 5], [6, 12], [10, 12], [8, 17], [14, 10], [10, 10]], 'y'); }, cash() { rect(1, 5, 18, 10, 'g'); rect(2, 6, 16, 8, 'l'); ell(10, 10, 3, 3, 'g'); ell(14, 15, 4, 4, 'k'); ell(14, 15, 3, 3, 'y'); }, anime() { rect(2, 5, 16, 11, 'p'); rect(4, 7, 12, 7, 'c'); poly([[8, 7], [13, 10.500], [8, 14]], 'w'); line(6, 1, 9, 5, 's'); line(14, 1, 11, 5, 's'); rect(5, 16, 2, 2, 'k'); rect(13, 16, 2, 2, 'k'); },
    chat() { rect(2, 3, 16, 10, 'w'); poly([[5, 13], [10, 13], [5, 18]], 'w'); rect(5, 7, 2, 2, 'g'); rect(9, 7, 2, 2, 'g'); rect(13, 7, 2, 2, 'g'); }, police() { poly([[10, 1], [18, 4], [17, 12], [10, 19], [3, 12], [2, 4]], 'b'); rect(9, 5, 2, 9, 'w'); rect(6, 8, 8, 2, 'w'); }, cart() { rect(3, 7, 14, 11, 'r'); rect(6, 3, 1, 5, 'w'); rect(13, 3, 1, 5, 'w'); rect(6, 2, 8, 1, 'w'); rect(7, 11, 6, 2, 'w'); }, health() { rect(2, 4, 16, 13, 'w'); rect(8, 6, 4, 9, 'r'); rect(5, 9, 10, 3, 'r'); }, pin() { ell(10, 7, 6, 6, 'r'); poly([[5, 10], [16, 10], [10, 19]], 'r'); ell(10, 7, 2, 2, 'w'); }
  };
  /* ── 輸出 ── */
  function draw(w, h, fn) { const S = [W, H, B, ox, oy, tint]; W = w; H = h; B = new Uint8Array(w * h); ox = oy = 0; tint = null; fn(); const r = B; [W, H, B, ox, oy, tint] = S; return r; }
  function blit(cv, b, w, h, net, y0 = 0, y1 = h, img) { if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; const c = cv.getContext('2d'); img = img || c.createImageData(w, h); const d = new Uint32Array(img.data.buffer), L = LUT[net]; for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { const v = b[y * w + x]; if (v === NIL) { d[y * w + x] = 0; continue; } const l = L[v]; d[y * w + x] = BAY[(y & 3) * 4 + (x & 3)] < l[2] ? l[1] : l[0]; } c.putImageData(img, 0, 0); return img; }
  const paint = (kind, w, h, f, net, g) => draw(w, h, () => { const G = Math.round(h * (g || (kind === 'home' ? .6 : .58))); ox = Math.round(w / 2); oy = G; SC[kind](f, G, h - G + 2, { net }); });
  function sprite(fn, w, h, net = 'full', cv = document.createElement('canvas')) { blit(cv, draw(w, h, () => { B.fill(NIL); fn(); }), w, h, net); cv.className = cv.className || 'px'; return cv; }
  const icon = (k, net) => sprite(() => stamp(1, 1, 20, 20, ICON[k]), 22, 22, net);
  const still = (kind, w, h, net = 'full', g) => { const cv = document.createElement('canvas'); blit(cv, paint(kind, w, h, 6, net, g), w, h, net); return cv; };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* 會動的舞台：換場景或換網路時，像撥接上網一樣由上往下載入 */
  function stage(host, o = {}) {
    const cv = document.createElement('canvas'); cv.className = 'px'; cv.setAttribute('aria-hidden', 'true'); host.append(cv); let cur = null, old = null, p = 1, f = 0, w = 0, h = 0, vis = true, last = 0;
    const size = () => { const r = host.getBoundingClientRect(); if (!r.width || !r.height) return; const s = Math.max(2, Math.ceil(r.width / 440), Math.floor(Math.min(r.height / 165, r.width / 118))); w = Math.ceil(r.width / s); h = Math.ceil(r.height / s); cv.style.width = w * s + 'px'; cv.style.height = h * s + 'px'; frame(); };
    const frame = () => { if (!cur || !w) return; const b = paint(cur[0], w, h, f, cur[1], o.g); if (p < 1 && old) { const y = Math.round(h * p / 1 / 4) * 4, img = blit(cv, paint(old[0], w, h, f, old[1], o.g), w, h, old[1], y, h); blit(cv, b, w, h, cur[1], 0, Math.min(h, y), img); } else blit(cv, b, w, h, cur[1]); };
    const loop = t => { requestAnimationFrame(loop); if (!vis || document.hidden || t - last < (p < 1 ? 45 : 110)) return; last = t; if (p < 1) p = Math.min(1, p + (cur[1] === 'full' || cur[1] === 'slow' ? .1 : .065)); if (!calm) f++; else if (p >= 1 && f === 6) return; else f = 6; frame(); };
    new ResizeObserver(size).observe(host); if (window.IntersectionObserver) new IntersectionObserver(e => vis = e[0].isIntersecting).observe(host); requestAnimationFrame(loop);
    if (document.fonts && document.fonts.ready) document.fonts.load('12px "ND Pixel"', '雜貨').then(() => setTimeout(frame, 60)).catch(() => {});
    return { show(kind, net) { if (cur && cur[0] === kind && cur[1] === net) return; old = cur; cur = [kind, net]; p = old && !calm ? 0 : 1; if (!w) size(); else frame(); }, net(n) { if (cur) this.show(cur[0], n); } };
  }
  const face = (k, m, net, cv) => sprite(() => bust(k, m), 32, 32, net, cv);
  return { HEX, NETS, COUNT, stage, still, face, icon, sprite, NAME, calm, draw, blit, paint, api: { rect, dith, ell, poly, line, wire, set, text, person, ship, tree, temple, house, lighthouse, stamp, radio, grad, get t() { return tint; } } };
})();
