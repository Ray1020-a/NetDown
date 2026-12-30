/* 小遊戲。每一個都回傳 Promise，全部可以用鍵盤操作，沒有會讓故事中斷的失敗。 */
window.ND = window.ND || {};
ND.mini = (() => {
  const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
  const src = n => `<a class="c" href="sources.html#s${n}" target="_blank" rel="noopener" aria-label="出處 ${n}">${n}</a>`;
  const sfx = (n, v) => ND.audio.sfx(n, v);
  function mount(html) { const p = document.getElementById('panel'); p.className = 'panel wide'; p.innerHTML = html; p.scrollTop = 0; const h = p.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } return p; }

  /* 1. 前一晚：選三件事 */
  const PACK = [
    ['map', '下載離線地圖', '沒有網路也能看路', 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2ZM9 4v14M15 6v14'],
    ['phone', '把電話抄在紙上', '家人的號碼，你背得出來嗎？', 'M6 3h12v18H6ZM9 8h6M9 12h6M9 16h4'],
    ['meet', '跟阿嬤約見面地點', '「找不到人，就去那裡等」', 'M12 21s-7-7-7-12a7 7 0 0 1 14 0c0 5-7 12-7 12ZM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5'],
    ['power', '充飽行動電源', '手機沒電就什麼都沒了', 'M7 4h10v17H7ZM10 2h4M13 8l-3 5h4l-3 5'],
    ['cash', '準備一點現金', '刷卡和掃碼都要連線', 'M3 7h18v10H3ZM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5'],
    ['anime', '下載三集動畫', '說不定會很無聊', 'M4 5h16v11H4ZM10 8l5 2.500-5 2.500ZM8 20h8']
  ];
  const pack = () => new Promise(done => {
    const p = mount(`<h2>睡前還來得及做三件事</h2><p class="hint">選三個。沒有標準答案，但後面都會用到。</p><div class="cards">${PACK.map(([k, t, d, i]) => `<button data-k="${k}" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="${i}"/></svg><b>${t}</b><span>${d}</span></button>`).join('')}</div><button class="go" disabled>就這三件（0/3）</button>`);
    const sel = new Set(), go = p.querySelector('.go');
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k; if (sel.has(k)) sel.delete(k); else if (sel.size < 3) sel.add(k); else { sfx('bad', .4); return; }
      sfx('tap'); b.setAttribute('aria-pressed', sel.has(k)); go.disabled = sel.size !== 3; go.textContent = `就這三件（${sel.size}/3）`;
    });
    go.onclick = () => { sfx('good'); done([...sel]); };
  });

  /* 2. 哪個 App 還會動：答案依 OCF 實測（報導 4） */
  const APPS = [
    ['LINE', '傳訊息給大阪的姊姊', 'no', '實測時，LINE 傳訊息的核心在日本。海纜一斷，聊天幾乎可以確定停擺。', '#3aa655', 'M5 6h14v9h-7l-4 4v-4H5Z'],
    ['警政服務', '用 110 定位報案', 'yes', '報案資料送往政府網路，封包沒有出國。只要島內網路還在，原則上就能用。', '#2f6fb5', 'M12 3l7 3v6c0 5-7 9-7 9s-7-4-7-9V6Z'],
    ['蝦皮購物', '把購物車結帳', 'no', '商品圖片可能還看得到，但下單和付款系統在新加坡。滑得動，結不了帳。', '#e2543a', 'M5 8h14l-1 12H6ZM9 8a3 3 0 0 1 6 0'],
    ['健保快易通', '查阿嬤的用藥紀錄', 'yes', '健康存摺走政府網路，資料沒有出國。不過附近診所的地圖可能會卡住。', '#1f8f8a', 'M12 5v14M5 12h14'],
    ['Google 地圖', '查去衛生所的路', 'idk', '平常連到的是台灣節點，但節點和國外總部失聯後能不能獨立運作，連研究者都無法確定。先下載離線地圖比較保險。', '#d59a16', 'M12 21s-7-7-7-12a7 7 0 0 1 14 0c0 5-7 12-7 12Z']
  ];
  const AN = { yes: '會動', no: '卡住', idk: '說不準' };
  const apps = () => new Promise(done => {
    let i = 0, ok = 0;
    const show = () => {
      const [n, act, a, why, c, d] = APPS[i];
      const p = mount(`<h2>哪個還會動？</h2><p class="hint">海纜斷了，但島內網路還在。猜猜看（${i + 1}/${APPS.length}）</p><div class="phone"><div class="appic" style="background:${c}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></div><b>${n}</b><span>${act}</span><div class="spin" aria-hidden="true"></div></div><div class="tri">${Object.entries(AN).map(([k, t]) => `<button data-a="${k}">${t}</button>`).join('')}</div><div class="why" hidden></div>`);
      p.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        const hit = b.dataset.a === a; ok += hit; sfx(hit ? 'good' : 'bad', .6);
        p.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (x.dataset.a === a) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        p.querySelector('.phone').classList.add('s-' + a);
        const w = p.querySelector('.why'); w.hidden = false; w.innerHTML = `<p><b>${hit ? '猜對了。' : `答案是「${AN[a]}」。`}</b>${why}${src(5)}</p><button class="go">${i < APPS.length - 1 ? '下一個' : '看懂了'}</button>`;
        const g = w.querySelector('.go'); g.onclick = () => { sfx('tap'); ++i < APPS.length ? show() : done(ok); }; g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' });
      });
    };
    show();
  });

  /* 3. 找阿嬤 */
  const LOC = {
    home: ['阿嬤家', 15, 60, '門鎖著，收音機不在。桌上的藥盒是空的，今天剛好該去拿藥。'],
    clinic: ['衛生所', 42, 26, '護理師說：「她早上拿完藥了，說要去雜貨店借東西。」'],
    shop: ['福伯雜貨店', 36, 80, '福伯說：「她借走一台收音機，說要放給大家一起聽。」'],
    police: ['派出所', 74, 30, '值班員警記下阿嬤的名字：「電話不通的時候，直接來這裡是對的。人通常會去平常就常去的地方，你想想看。」'],
    port: ['港邊', 87, 80, '風很大，沒有人。遠遠看得到榕樹那邊有人影。'],
    temple: ['廟口榕樹下', 66, 53, '']
  };
  const find = f => new Promise(done => {
    let left = 4 + (f.map ? 1 : 0), log = f.meet ? '你想起前天晚上的約定：找不到人，就去廟口榕樹下等。' : f.phone ? '你照著紙上的號碼打市話。鄰居接了：「她一早拿著藥袋出門了喔。」' : '沒有訊號，也沒有人知道她在哪裡。你只能用走的。';
    const seen = new Set();
    const p = mount(`<h2>天黑以前找到阿嬤</h2><p class="hint">點地圖上的地方走過去。<b id="left"></b></p><div class="map" role="group" aria-label="小鎮地圖"><svg viewBox="0 0 400 230" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="230" fill="#cfe0c4"/><path d="M400 120q-50 6-60 50t-60 60H400Z" fill="#4fa5a6"/><g fill="none" stroke="#fff4e2" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M0 146L68 142 168 60 296 70 400 40M68 142L184 162 264 126 352 170M168 60L184 162M296 70L264 126M264 126V230"/></g><g fill="#9dc08f"><circle cx="110" cy="52" r="17"/><circle cx="88" cy="38" r="13"/><circle cx="226" cy="30" r="14"/><circle cx="40" cy="200" r="18"/><circle cx="120" cy="206" r="13"/></g></svg>${Object.entries(LOC).map(([k, [n, x, y]]) => `<button data-l="${k}" style="left:${x}%;top:${y}%">${n}</button>`).join('')}</div><p class="log" role="status"></p>`);
    const L = p.querySelector('.log'), T = p.querySelector('#left'), upd = () => { L.textContent = log; T.textContent = `還能走 ${left} 個地方。`; };
    upd();
    const fin = (found, txt) => { p.querySelectorAll('[data-l]').forEach(b => b.disabled = true); L.textContent = txt; const g = $(`<button class="go">${found ? '跑過去' : '回家'}</button>`); p.append(g); g.onclick = () => done({ found, steps: seen.size }); g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' }); };
    p.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
      const k = b.dataset.l; if (seen.has(k)) return; seen.add(k); b.classList.add('seen'); left--;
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
        p.querySelectorAll('.tri button').forEach(x => x.disabled = true); b.classList.add(hit ? 'right' : 'wrong');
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
    const p = mount(`<h2>12 格頻寬，怎麼分？</h2><p class="hint">微波備援像一條很細的水管。全部滿足要 18 格，你只有 12 格。</p><div class="tank" aria-hidden="true"></div><p class="left" role="status"></p><ul class="alloc">${NEED.map(([k, n, m]) => `<li><span>${n}<small>需要 ${m} 格</small></span><button data-d="-1" data-k="${k}" aria-label="${n} 減一格">−</button><output data-o="${k}">0</output><button data-d="1" data-k="${k}" aria-label="${n} 加一格">＋</button></li>`).join('')}</ul><button class="go" disabled>就這樣分</button>`);
    const used = () => Object.values(v).reduce((a, b) => a + b, 0);
    const upd = () => { const u = used(); p.querySelector('.tank').innerHTML = Array.from({ length: TOTAL }, (_, i) => `<i class="${i < u ? 'f' : ''}"></i>`).join(''); p.querySelector('.left').textContent = u < TOTAL ? `還有 ${TOTAL - u} 格沒分` : '分完了，可以再調整'; NEED.forEach(([k, , m]) => { p.querySelector(`[data-o=${k}]`).textContent = v[k]; const [a, b] = p.querySelectorAll(`button[data-k=${k}]`); a.disabled = !v[k]; b.disabled = v[k] >= m || u >= TOTAL; p.querySelector(`[data-o=${k}]`).classList.toggle('full', v[k] === m); }); p.querySelector('.go').disabled = u < TOTAL; };
    p.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { v[b.dataset.k] += +b.dataset.d; sfx('tap', .5); upd(); });
    p.querySelector('.go').onclick = () => { sfx('good'); done(v); }; upd();
  });

  /* 6. 撈海纜 */
  const hook = () => new Promise(done => {
    let round = 0, miss = 0, t0 = performance.now(), raf, busy = false; const STEP = ['找到海底的纜線', '撈起斷掉的這一頭', '撈起另一頭'], POS = [62, 34, 74];
    const slow = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const p = mount(`<h2>放下抓鉤</h2><p class="hint" role="status"></p><div class="sea"><div class="boat"><svg viewBox="-125 -105 250 150">${ND.art.ship(0, 0)}</svg><i class="line"></i></div><div class="cable"></div><div class="target"></div></div><button class="go big">放鉤！</button>`);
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
  const FIB = [['藍', '#2f7fd0', '●'], ['橘', '#f08a24', '▲'], ['綠', '#2f9a58', '■'], ['紅', '#d63f3f', '◆'], ['紫', '#8557b8', '★']];
  const fibre = () => new Promise(done => {
    const R = [2, 4, 0, 3, 1]; let sel = null, n = 0;
    const p = mount(`<h2>把光纖一條一條接回去</h2><p class="hint" role="status">先點左邊，再點右邊相同的顏色和形狀。真正的光纖比頭髮還細。</p><div class="fib"><div>${FIB.map(([a, c, s], i) => `<button data-s="l" data-i="${i}" style="--c:${c}" aria-label="左邊 ${a}色">${s}</button>`).join('')}</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg><div>${R.map(i => `<button data-s="r" data-i="${i}" style="--c:${FIB[i][1]}" aria-label="右邊 ${FIB[i][0]}色">${FIB[i][2]}</button>`).join('')}</div></div>`);
    const H = p.querySelector('.hint');
    p.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      if (b.dataset.s === 'l') { p.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); sfx('tap'); return; }
      if (!sel) { H.textContent = '先從左邊選一條。'; return; }
      const i = +b.dataset.i; if (+sel.dataset.i !== i) { sfx('bad', .5); H.textContent = '顏色不一樣，光會走錯路。'; return; }
      const y1 = 10 + i * 20, y2 = 10 + R.indexOf(i) * 20; p.querySelector('.fib svg').insertAdjacentHTML('beforeend', `<path d="M0 ${y1}C50 ${y1} 50 ${y2} 100 ${y2}" stroke="${FIB[i][1]}" vector-effect="non-scaling-stroke"/>`);
      sel.disabled = b.disabled = true; sel.classList.remove('sel'); sel = null; n++; sfx('good', .6); H.textContent = n < 5 ? `接好 ${n} 條，還有 ${5 - n} 條。` : '全部接好了。準備測試訊號。';
      if (n === 5) { const g = $('<button class="go">送出第一道光</button>'); p.append(g); g.onclick = () => done(); g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' }); }
    });
  });
  return { pack, apps, find, board, pipe, hook, fibre, src, mount };
})();
