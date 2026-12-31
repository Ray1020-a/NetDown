(() => {
  const $ = i => document.getElementById(i); const root = document.documentElement, A = ND.px.stage($('art'), { g: innerWidth < 700 ? .74 : .64 }), Z = ND.px.stage($('art2'));
  /* 頻寬開關：整個網站一起掉色 */
  const LV = { full: '畫面的顏色，就是你剩下的頻寬。', slow: '還能用，但影片一直轉圈圈。', intl: '國外的服務連不上了，島內的還在。', none: '連鄰居都傳不到。只剩黑和白。' };
  const B = [...document.querySelectorAll('.sw button')];
  function net(n) { root.dataset.net = n; A.show('home', n); Z.show('end', n); map(n); ['meet', 'phone', 'radio', 'cash', 'map', 'disk'].forEach((k, i) => { const l = document.querySelectorAll('.todo li')[i], c = l.querySelector('canvas'); if (c) c.remove(); l.prepend(ND.px.icon(k, n)); }); B.forEach(b => b.setAttribute('aria-pressed', b.dataset.n === n)); $('lv').textContent = LV[n]; }
  /* 把示意地圖轉成像素；文字標籤留在 SVG 裡 */
  const sv = document.querySelector('.mp svg'), mc = document.createElement('canvas'); mc.className = 'px'; mc.setAttribute('aria-hidden', 'true'); sv.before(mc);
  function map(n) {
    const S = 4, w = 140, h = 130, t = document.createElement('canvas'); t.width = w; t.height = h; const c = t.getContext('2d', { willReadFrequently: true });
    const mask = (sel, th, dash) => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.scale(1 / S, 1 / S); c.lineWidth = th; c.setLineDash(dash || []); sv.querySelectorAll(sel).forEach(e => { const q = new Path2D(e.getAttribute('d')); th ? c.stroke(q) : c.fill(q); }); const d = c.getImageData(0, 0, w, h).data, o = []; for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 100) o.push([i % w, i / w | 0]); return o; };
    const L = mask('.ln path', 9), D = mask('.ln2 path', 9, [18, 14]), T = mask('.tw', 0), X = ND.px.api, on = (P, x, y, k) => P.forEach(([a, b]) => X.set(a + x, b + y, k));
    ND.px.blit(mc, ND.px.draw(w, h, () => { X.rect(0, 0, w, h, 'b'); X.dith(0, 0, w, h, 'n', 4); for (let i = 0; i < 50; i++) X.rect(i * 61 % w, i * 43 % h, 4, 1, 'c'); on(L, 0, 1, 'k'); on(L, 0, 0, 'o'); on(D, 0, 1, 'k'); on(D, 0, 0, 'y'); [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2], [1, 2]].forEach(([x, y]) => on(T, x, y, 'k')); on(T, 0, 0, 'l'); T.forEach(([x, y]) => { if (x > 70 && x < 92 && (x * 7 + y * 13) % 11 < 2) X.set(x, y, 'g'); }); sv.querySelectorAll('circle').forEach(e => { const x = Math.round(e.getAttribute('cx') / S), y = Math.round(e.getAttribute('cy') / S); X.rect(x - 2, y - 2, 5, 5, 'k'); X.rect(x - 1, y - 1, 3, 3, 'w'); }); }), w, h, n);
  }
  B.forEach(b => b.onclick = () => net(b.dataset.n)); net('full');
  const N = { lamp: '守燈人', radio: '收音機', tree: '大榕樹', bottle: '漂流瓶' }, m = location.hash.match(/^#from-(\w+)$/);
  if (m && N[m[1]]) { const f = $('from'); f.hidden = false; f.textContent = `你的朋友走到了「${N[m[1]]}」結局，換你了。`; }
  const fs = [...document.querySelectorAll('.flt button')]; fs.forEach(b => b.onclick = () => { fs.forEach(x => x.setAttribute('aria-pressed', x === b)); document.querySelectorAll('.lib li').forEach(l => l.hidden = !!b.dataset.f && l.dataset.t !== b.dataset.f); });
  $('share').onclick = async () => {
    const url = location.href.split('#')[0], d = { title: '訊號消失的三十二天', text: '如果海纜斷了，你怎麼找到家人？玩玩看這個約 8 分鐘的故事。', url };
    try { if (navigator.share) return await navigator.share(d); throw 0; } catch (e) { if (e && e.name === 'AbortError') return; try { await navigator.clipboard.writeText(d.text + '\n' + url); $('st').textContent = '已複製連結，貼給朋友吧。'; } catch (_) { $('st').textContent = '請手動複製網址：' + url; } }
  };
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
