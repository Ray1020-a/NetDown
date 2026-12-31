/* 小遊戲。每一個都回傳 Promise，全部可以用鍵盤操作，沒有會讓故事中斷的失敗。 */
window.ND = window.ND || {};
ND.mini = (() => {
  const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
  const src = n => `<a class="c" href="sources.html#s${n}" target="_blank" rel="noopener" aria-label="出處 ${n}">${n}</a>`;
  const sfx = (n, v) => ND.audio.sfx(n, v);
  function mount(html) { const p = document.getElementById('panel'); p.className = 'panel wide'; p.innerHTML = `<div class="win">${html}</div>`; p.scrollTop = 0; const h = p.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } return p; }

  /* 1. 前一晚：選三件事 */
  const PACK = [
    ['map', '離線地圖', '沒有網路也能看路'],
    ['phone', '抄電話', '家人的號碼，背得出來嗎？'],
    ['meet', '約好地點', '跟阿嬤說好，找不到人就去那裡等'],
    ['power', '充飽電', '行動電源，手機的命脈'],
    ['cash', '準備現金', '刷卡和掃碼都要連線'],
    ['anime', '下載動畫', '三集，說不定會很無聊']
  ];
  const pack = () => new Promise(done => {
    const p = mount(`<h2>睡前還來得及做三件事</h2><p class="hint">選三個。沒有標準答案，但後面都會用到。</p><div class="slots">${PACK.map(([k, t, d]) => `<button data-k="${k}" aria-pressed="false"><b>${t}</b><span>${d}</span></button>`).join('')}</div><div class="bag" aria-hidden="true">帶走：<i></i><i></i><i></i></div><button class="go" disabled>就這三件（0/3）</button>`);
    const sel = new Set(), go = p.querySelector('.go'); p.querySelectorAll('[data-k]').forEach(b => b.prepend(ND.px.icon(b.dataset.k, ND.pal)));
    const bag = () => p.querySelectorAll('.bag i').forEach((s, i) => { s.textContent = ''; const k = [...sel][i]; if (k) s.append(ND.px.icon(k, ND.pal)); });
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k; if (sel.has(k)) sel.delete(k); else if (sel.size < 3) sel.add(k); else { sfx('bad', .4); return; }
      sfx('tap'); b.setAttribute('aria-pressed', sel.has(k)); bag(); go.disabled = sel.size !== 3; go.textContent = `就這三件（${sel.size}/3）`;
    });
    go.onclick = () => { sfx('good'); done([...sel]); };
  });

  /* 2. 哪個 App 還會動：答案依 OCF 實測（報導 4） */
  const APPS = [
    ['LINE', '傳訊息給大阪的姊姊', 'no', '實測時，LINE 傳訊息的核心在日本。海纜一斷，聊天幾乎可以確定停擺。', 'chat'],
    ['警政服務', '用 110 定位報案', 'yes', '報案資料送往政府網路，封包沒有出國。只要島內網路還在，原則上就能用。', 'police'],
    ['蝦皮購物', '把購物車結帳', 'no', '商品圖片可能還看得到，但下單和付款系統在新加坡。滑得動，結不了帳。', 'cart'],
    ['健保快易通', '查阿嬤的用藥紀錄', 'yes', '健康存摺走政府網路，資料沒有出國。不過附近診所的地圖可能會卡住。', 'health'],
    ['Google 地圖', '查去衛生所的路', 'idk', '平常連到的是台灣節點，但節點和國外總部失聯後能不能獨立運作，連研究者都無法確定。先下載離線地圖比較保險。', 'pin']
  ];
  const AN = { yes: '會動', no: '卡住', idk: '說不準' };
  /* 封包動畫：訊息要跑到那個 App 的「大腦」，才會動 */
  function track(cv, a, ic) {
    const { rect, line, stamp, text, dith } = ND.px.api, W = 168, H = 46; let f = 0, id;
    const bld = (x, c) => { rect(x, 10, 22, 24, 'k'); rect(x + 1, 11, 20, 23, c); for (let j = 0; j < 3; j++) { rect(x + 3, 14 + j * 6, 16, 4, 'k'); rect(x + 4, 15 + j * 6, 2, 2, (f >> 2) + j & 1 ? 'y' : 'w'); } };
    const go = () => {
      const b = ND.px.draw(W, H, () => {
        rect(0, 0, W, H, 'n'); rect(0, 34, 112, 12, 'd'); rect(112, 34, W, 12, 'b'); dith(112, 34, W, 12, 'k', 4); rect(28, 37, 78, 2, 'o'); rect(124, 37, 44, 2, 'o'); if (f & 4) { rect(108, 34, 2, 2, 'w'); rect(120, 36, 2, 2, 'w'); } text(110, 14, '✕', 'r'); rect(112, 18, 1, 1, 'r'); line(111, 26, 119, 34, 'r', 2); line(119, 26, 111, 34, 'r', 2);
        stamp(12, 10, 14, 24, () => { rect(0, 0, 14, 24, 's'); rect(2, 3, 10, 16, 'c'); rect(5, 21, 4, 1, 'k'); }); bld(74, 'g'); bld(142, 'm');
        if (a) { const t = f / 9; let x, y = 36; if (a === 'no') { x = Math.min(108, 26 + t * 54); if (x >= 108) y = 36 + Math.min(20, (f - 14) * 2); } else x = t < 1 ? 26 + t * 56 : a === 'yes' && t < 2 ? 82 - (t - 1) * 56 : a === 'yes' ? 26 : 82; if (y < 44) stamp(x - 3, y - 3, 7, 7, () => rect(0, 0, 7, 7, 'y')); if (f > 17) text(a === 'no' ? 106 : a === 'yes' ? 14 : 79, a === 'yes' ? 12 : -2, a === 'yes' ? '○' : a === 'no' ? '✕' : '？', a === 'yes' ? 'k' : 'y'); }
      }); ND.px.blit(cv, b, W, H, ND.pal); f++; if (!cv.isConnected && f > 3) clearInterval(id);
    };
    if (ND.px.calm) f = 40; go(); if (!ND.px.calm) id = setInterval(go, 70); return () => clearInterval(id);
  }
  const apps = () => new Promise(done => {
    let i = 0, ok = 0;
    const show = () => {
      const [n, act, a, why, ic] = APPS[i];
      const p = mount(`<h2>哪個還會動？</h2><p class="hint">訊息要跑到 App 的「大腦」才會動（${i + 1}/${APPS.length}）</p><div class="app"><div>${n}<small>${act}</small></div></div><div class="track"><canvas class="px" aria-hidden="true"></canvas></div><div class="lab"><span>你的手機</span><span>島內機房</span><span>國外</span></div><div class="tri">${Object.entries(AN).map(([k, t]) => `<button data-a="${k}">${t}</button>`).join('')}</div><div class="why" hidden></div>`);
      p.querySelector('.app').prepend(ND.px.icon(ic, ND.pal)); const cv = p.querySelector('.track canvas'); let stop = track(cv);
      p.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        const hit = b.dataset.a === a; ok += hit; sfx(hit ? 'good' : 'bad', .6); stop(); stop = track(cv, a);
        p.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (x.dataset.a === a) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        const w = p.querySelector('.why'); w.hidden = false; w.innerHTML = `<p><b>${hit ? '猜對了。' : `答案是「${AN[a]}」。`}</b>${why}${src(5)}</p><button class="go">${i < APPS.length - 1 ? '下一個' : '看懂了'}</button>`;
        const g = w.querySelector('.go'); g.onclick = () => { stop(); sfx('tap'); ++i < APPS.length ? show() : done(ok); }; g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' });
      });
    };
    show();
  });

  /* 3. 找阿嬤 */
  const LOC = {
    home: ['阿嬤家', 14, 61, '門鎖著，收音機不在。桌上的藥盒是空的，今天剛好該去拿藥。'],
    clinic: ['衛生所', 38, 24, '護理師說：「她早上拿完藥了，說要去雜貨店借東西。」'],
    shop: ['福伯雜貨店', 32, 79, '福伯說：「她借走一台收音機，說要放給大家一起聽。」'],
    police: ['派出所', 74, 27, '值班員警記下阿嬤的名字：「電話不通的時候，直接來這裡是對的。人通常會去平常就常去的地方，你想想看。」'],
    port: ['港邊', 87, 79, '風很大，沒有人。遠遠看得到榕樹那邊有人影。'],
    temple: ['廟口榕樹下', 62, 53, '']
  };
  /* 俯視小鎮：人真的會沿著路走過去，走越多天越黑 */
  const XY = { start: [3, 74], home: [26, 74], clinic: [76, 34], shop: [66, 98], police: [140, 40], temple: [118, 66], port: [168, 100] }, WAY = { start: ['home'], home: ['start', 'clinic', 'shop'], clinic: ['home', 'shop', 'police'], shop: ['home', 'clinic', 'temple'], police: ['clinic', 'temple'], temple: ['shop', 'police', 'port'], port: ['temple'] };
  function town(cv) {
    const { rect, ell, line, dith, person, stamp, poly } = ND.px.api, W = 200, H = 126; let pos = XY.start.slice(), at = 'start', dark = 0, f = 0, mv = false;
    const hut = (x, y, c, w = 24) => stamp(x - w / 2, y - 22, w, 22, () => { rect(2, 9, w - 4, 13, 'w'); poly([[0, 10], [4, 0], [w - 4, 0], [w, 10]], c); rect(w / 2 - 2, 15, 5, 7, 'k'); rect(5, 13, 3, 4, 'n'); rect(w - 8, 13, 3, 4, 'n'); });
    const go = () => ND.px.blit(cv, ND.px.draw(W, H, () => {
      rect(0, 0, W, H, 'l'); for (let i = 0; i < 60; i++) rect(i * 53 % W, i * 37 % H, 2, 1, 'g'); poly([[W, 62], [178, 74], [172, 100], [150, 126], [W, 126]], 'b'); for (let i = 0; i < 7; i++) rect(176 + i * 5 % 20, 78 + i * 7, 5, 1, 'c');
      for (const c of ['k', 't']) for (const a in WAY) for (const b of WAY[a]) { const t = c === 'k' ? 9 : 7, d = t >> 1; line(XY[a][0] - d, XY[a][1] - d, XY[b][0] - d, XY[b][1] - d, c, t); }
      [[50, 14], [10, 30], [104, 12], [186, 18], [100, 44], [10, 112], [98, 118], [128, 108], [44, 48], [176, 50]].forEach(([x, y]) => { ell(x, y, 7, 6, 'k'); ell(x, y, 6, 5, 'g'); ell(x - 2, y - 2, 2, 1, 'w'); });
      hut(26, 68, 'o'); hut(76, 28, 'c'); hut(58, 92, 'r', 30); hut(144, 34, 'b'); hut(168, 94, 's', 18); ell(118, 48, 15, 12, 'k'); ell(118, 48, 14, 11, 'g'); ell(114, 44, 6, 3, 'w', 6); rect(116, 58, 5, 6, 'd');
      if (dark) dith(0, 0, W, H, 'k', dark); person(pos[0], pos[1] + 6, 'you', { walk: mv, f, out: dark > 5 ? 'w' : 'k' });
    }), W, H, ND.pal);
    go(); document.fonts && document.fonts.ready.then(go);
    return (to, n) => new Promise(ok => {
      const Q = [[at]]; let path; const S = new Set([at]); while (Q.length) { const q = Q.shift(), l = q[q.length - 1]; if (l === to) { path = q; break; } WAY[l].forEach(x => { if (!S.has(x)) { S.add(x); Q.push([...q, x]); } }); }
      dark = Math.min(8, (n - 1) * 2); at = to; if (ND.px.calm) { pos = XY[to].slice(); go(); return ok(); } mv = true; let i = 1;
      const id = setInterval(() => { const g = XY[path[i]], d = g ? Math.hypot(g[0] - pos[0], g[1] - pos[1]) : 0; if (!g) { clearInterval(id); mv = false; go(); return ok(); } if (d < 7) { pos = g.slice(); i++; } else { pos[0] += (g[0] - pos[0]) / d * 6; pos[1] += (g[1] - pos[1]) / d * 6; } f++; go(); }, 45);
    });
  }
  const find = f => new Promise(done => {
    let left = 4 + (f.map ? 1 : 0), log = f.meet ? '你想起前天晚上的約定：找不到人，就去廟口榕樹下等。' : f.phone ? '你照著紙上的號碼打市話。鄰居接了：「她一早拿著藥袋出門了喔。」' : '沒有訊號，也沒有人知道她在哪裡。你只能用走的。';
    const seen = new Set();
    const p = mount(`<h2>天黑以前找到阿嬤</h2><p class="hint">點一個地方走過去。<b id="left"></b></p><div class="map" role="group" aria-label="小鎮地圖"><canvas class="px" aria-hidden="true"></canvas>${Object.entries(LOC).map(([k, [n, x, y]]) => `<button data-l="${k}" style="left:${x}%;top:${y}%">${n}</button>`).join('')}</div><p class="log" role="status"></p>`);
    const walk = town(p.querySelector('.map canvas'));
    const L = p.querySelector('.log'), T = p.querySelector('#left'), upd = () => { L.textContent = log; T.textContent = `還能走 ${left} 個地方。`; };
    upd();
    const fin = (found, txt) => { p.querySelectorAll('[data-l]').forEach(b => b.disabled = true); L.textContent = txt; const g = $(`<button class="go">${found ? '跑過去' : '回家'}</button>`); p.firstChild.append(g); g.onclick = () => done({ found, steps: seen.size }); g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' }); };
    const B = [...p.querySelectorAll('[data-l]')];
    B.forEach(b => b.onclick = async () => {
      const k = b.dataset.l; if (seen.has(k)) return; B.forEach(x => x.disabled = true); sfx('tap', .5); await walk(k, seen.size + 1); B.forEach(x => x.disabled = false); seen.add(k); b.classList.add('seen'); left--;
      if (k === 'temple') { b.classList.add('hit'); sfx('good'); T.textContent = ''; return fin(true, '榕樹下圍了一圈人。中間那台收音機旁邊，是阿嬤。'); }
      sfx('tap'); log = LOC[k][3]; upd(); if (left <= 0) fin(false, log + ' 天色暗了，你只好先回家。');
    });
  });

  /* 4. 公布欄 */
  const NOTES = [
    ['九條海纜全斷光了！全台灣都完蛋了！', false, '雅文：「地圖上的紅線代表『有異常』，不代表斷光。確定斷的是三條，其他還在檢查。」', '傳言把「異常」說成「全斷」。2025 年 9 月真的發生過幾乎一樣的事。', 2],
    ['慢性病藥可以到衛生所領，每天九點到四點', true, '紙條右下角有衛生所的章，字跡也是護理師的。', '有單位、有時間、可以當面確認，這種資訊最該貼出來。', 0],
    ['一定是外國的船割斷的，我表哥的群組都這樣說', false, '收音機：「故障原因仍在調查，目前先確認的是強震後訊號異常。」', '也許是，也許不是。還沒有證據之前，貼出去只會讓大家更慌。', 1],
    ['收音機轉到警廣 FM 94.3，可以聽官方消息', true, '你轉開收音機，真的聽得到。', '廣播不需要網路。這是東部可用的真實頻率。', 12],
    ['把手機放進冰箱，就能收到衛星訊號', false, '你試了。手機變冰了。', '好笑，但斷網的時候真的會有人試。', 0]
  ];
  const board = () => new Promise(done => {
    let i = 0, ok = 0, checks = 3;
    const show = () => {
      const [t, good, ev, why, s] = NOTES[i];
      const p = mount(`<h2>這張要貼上公布欄嗎？</h2><p class="hint">第 ${i + 1}/${NOTES.length} 張。查證機會還有 <b>${checks}</b> 次。</p><div class="slip"><p>${t}</p><div class="ev" hidden></div></div><div class="tri"><button data-v="1">貼上去</button><button data-v="0">先不貼</button><button data-v="q" ${checks ? '' : 'disabled'}>先查證</button></div><div class="why" hidden></div>`);
      p.querySelector('[data-v=q]').onclick = e => { checks--; sfx('paper'); e.currentTarget.disabled = true; p.querySelector('.hint b').textContent = checks; const d = p.querySelector('.ev'); d.hidden = false; d.textContent = ev; };
      p.querySelectorAll('[data-v="1"],[data-v="0"]').forEach(b => b.onclick = () => {
        const hit = (b.dataset.v === '1') === good; ok += hit; sfx(hit ? 'good' : 'bad', .6);
        p.querySelectorAll('.tri button').forEach(x => x.disabled = true); b.classList.add(hit ? 'right' : 'wrong'); p.querySelector('.slip').insertAdjacentHTML('beforeend', `<div class="mark" aria-hidden="true">${b.dataset.v === '1' ? '貼' : '退'}</div>`);
        const w = p.querySelector('.why'); w.hidden = false; w.innerHTML = `<p><b>${hit ? '判斷得好。' : good ? '這張其實很有用。' : '這張貼出去會有麻煩。'}</b>${why}${s ? src(s) : ''}</p><button class="go">${i < NOTES.length - 1 ? '下一張' : '完成'}</button>`;
        const g = w.querySelector('.go'); g.onclick = () => { sfx('tap'); ++i < NOTES.length ? show() : done(ok); }; g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' });
      });
    };
    show();
  });

  /* 5. 分配頻寬 */
  const NEED = [['med', '醫院與 119', 3], ['gov', '停水停電與物資公告', 2], ['txt', '大家報平安的文字訊息', 3], ['shop', '商店進貨與刷卡', 2], ['edu', '學校線上教材', 2], ['vid', '看影片、玩線上遊戲', 6]];
  const pipe = () => new Promise(done => {
    const TOTAL = 12, v = Object.fromEntries(NEED.map(n => [n[0], 0]));
    const p = mount(`<h2>12 格頻寬，怎麼分？</h2><p class="hint">微波備援像一條很細的水管。全部滿足要 18 格，你只有 12 格。</p><div class="tank" aria-hidden="true"></div><p class="left" role="status"></p><ul class="alloc">${NEED.map(([k, n, m]) => `<li><span>${n}<output data-o="${k}"></output></span><button data-d="-1" data-k="${k}" aria-label="${n} 減一格">－</button><button data-d="1" data-k="${k}" aria-label="${n} 加一格">＋</button></li>`).join('')}</ul><button class="go" disabled>就這樣分</button>`);
    const used = () => Object.values(v).reduce((a, b) => a + b, 0);
    const upd = () => { const u = used(); p.querySelector('.tank').innerHTML = Array.from({ length: TOTAL }, (_, i) => `<i class="${i < u ? 'f' : ''}"></i>`).join(''); p.querySelector('.left').textContent = u < TOTAL ? `還有 ${TOTAL - u} 格沒分` : '分完了，可以再調整'; NEED.forEach(([k, , m]) => { p.querySelector(`[data-o=${k}]`).innerHTML = `<span class="vh">${v[k]}，需要 ${m}</span>` + Array.from({ length: m }, (_, i) => `<i class="${i < v[k] ? 'f' : ''}"></i>`).join(''); const [a, b] = p.querySelectorAll(`button[data-k=${k}]`); a.disabled = !v[k]; b.disabled = v[k] >= m || u >= TOTAL; }); p.querySelector('.go').disabled = u < TOTAL; };
    p.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { v[b.dataset.k] += +b.dataset.d; sfx('tap', .5); upd(); });
    p.querySelector('.go').onclick = () => { sfx('good'); done(v); }; upd();
  });

  /* 6. 撈海纜 */
  const hook = () => new Promise(done => {
    let round = 0, miss = 0, t0 = performance.now(), raf, busy = false; const STEP = ['找到海底的纜線', '撈起斷掉的這一頭', '撈起另一頭'], POS = [62, 34, 74];
    const slow = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const p = mount(`<h2>放下抓鉤</h2><p class="hint" role="status"></p><div class="sea"><canvas class="px" aria-hidden="true"></canvas><div class="boat"><i class="line"></i></div><div class="target"></div></div><button class="go big">放鉤！</button>`);
    const X = ND.px.api; { const cv = p.querySelector('.sea canvas'), r = cv.parentNode.getBoundingClientRect(), w = Math.ceil(r.width / 2), h = Math.ceil(r.height / 2); ND.px.blit(cv, ND.px.draw(w, h, () => { X.grad(0, 32, ['m', 'o', 'y']); X.grad(30, h, ['b', 'e', 'n', 'k', 'k']); for (let i = 0; i < 40; i++) X.rect(i * 47 % w, 31 + i * i * 7 % 30, 6, 1, i & 1 ? 'c' : 'w'); for (let i = 0; i < w; i++) X.rect(i, h - 7 - Math.round(Math.sin(i * .09) * 2), 1, 12, 'd'); X.rect(0, h - 11, w * .56, 4, 'k'); X.rect(0, h - 10, w * .56, 2, 'o'); X.rect(w * .62, h - 11, w, 4, 'k'); X.rect(w * .62, h - 10, w, 2, 'o'); }), w, h, ND.pal); }
    p.querySelector('.boat').prepend(ND.px.sprite(() => X.ship(50, 44), 104, 62, ND.pal));
    const boat = p.querySelector('.boat'), tg = p.querySelector('.target'), H = p.querySelector('.hint'), go = p.querySelector('.go'); let x = 0;
    const width = () => 15 + miss * 5, set = () => { tg.style.left = POS[round] + '%'; tg.style.width = width() + '%'; H.textContent = `第 ${round + 1}/3 步：${STEP[round]}。船開到亮光正上方時放鉤。`; };
    const tick = n => { if (!busy) { const k = (n - t0) / ((slow ? 5200 : 3300) - round * 350); x = 50 + 42 * Math.sin(k * Math.PI); boat.style.left = x + '%'; } raf = requestAnimationFrame(tick); };
    set(); raf = requestAnimationFrame(tick);
    go.onclick = () => {
      if (busy) return; busy = true; boat.classList.add('drop'); sfx('splash'); const hit = Math.abs(x - POS[round]) <= width() / 2 + 1;
      setTimeout(() => { sfx(hit ? 'clamp' : 'bad'); H.textContent = hit ? '勾到了！' : '差一點。海流很強，再試一次。'; tg.classList.toggle('ok', hit); if (hit) round++; else miss++;
        setTimeout(() => { boat.classList.remove('drop'); tg.classList.remove('ok'); if (round > 2) { cancelAnimationFrame(raf); done(miss); } else { const k = (performance.now() - t0); t0 = performance.now() - k; busy = false; set(); } }, 750); }, 650);
    };
    go.focus({ preventScroll: true });
  });

  /* 7. 接光纖：顏色加形狀，色覺差異也能玩 */
  const FIB = [['藍', '#2459b8', '●'], ['橘', '#b4560c', '▲'], ['綠', '#187a43', '■'], ['紅', '#d0262f', '◆'], ['紫', '#6b3fa0', '★']];
  const fibre = () => new Promise(done => {
    const R = [2, 4, 0, 3, 1]; let sel = null, n = 0;
    const p = mount(`<h2>把光纖一條一條接回去</h2><p class="hint" role="status">先點左邊，再點右邊相同的顏色和形狀。第一批回來的顏色，就在這裡。</p><div class="fib"><div>${FIB.map(([a, c, s], i) => `<button data-s="l" data-i="${i}" style="--c1:${c}" aria-label="左邊 ${a}色">${s}</button>`).join('')}</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg><div>${R.map(i => `<button data-s="r" data-i="${i}" style="--c1:${FIB[i][1]}" aria-label="右邊 ${FIB[i][0]}色">${FIB[i][2]}</button>`).join('')}</div></div>`);
    const H = p.querySelector('.hint');
    p.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      if (b.dataset.s === 'l') { p.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); sfx('tap'); return; }
      if (!sel) { H.textContent = '先從左邊選一條。'; return; }
      const i = +b.dataset.i; if (+sel.dataset.i !== i) { sfx('bad', .5); H.textContent = '顏色不一樣，光會走錯路。'; return; }
      const y1 = 7 + i * 20, y2 = 13 + R.indexOf(i) * 20; p.querySelector('.fib svg').insertAdjacentHTML('beforeend', `<path d="M0 ${y1}H${18 + i * 16}V${y2}H100" stroke="${FIB[i][1]}" vector-effect="non-scaling-stroke"/>`);
      sel.disabled = b.disabled = true; sel.classList.remove('sel'); sel = null; n++; sfx('good', .6); H.textContent = n < 5 ? `接好 ${n} 條，還有 ${5 - n} 條。` : '全部接好了。準備測試訊號。';
      if (n === 5) { const g = $('<button class="go">送出第一道光</button>'); p.firstChild.append(g); g.onclick = () => done(); g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' }); }
    });
  });
  return { pack, apps, find, board, pipe, hook, fibre, src, mount };
})();
