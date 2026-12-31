/* 劇情主流程。人物與小鎮是虛構的；「這是真的」卡片與標了編號的句子都有出處。 */
(() => {
  const M = ND.mini, A = ND.audio, src = M.src, el = i => document.getElementById(i), KEY = 'nd-save-1';
  const fresh = () => ({ ch: 0, batt: 60, link: 40, truth: 40, f: {}, facts: [] });
  let S = fresh();
  const read = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && x.ch > 0 && x.f && x.facts ? x : null; } catch (e) { return null; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const clamp = n => Math.max(0, Math.min(100, n));

  function hud() {
    el('stats').innerHTML = [['batt', '電力'], ['link', '人情'], ['truth', '清晰']].map(([k, n]) => `<div data-s="${k}"><dt>${n}</dt><dd><i style="width:${S[k]}%"></i><span class="vh">${S[k]}</span></dd></div>`).join('');
  }
  function add(o) { for (const k in o) S[k] = clamp(S[k] + o[k]); hud(); for (const k in o) { const d = el('stats').querySelector(`[data-s=${k}]`); if (d) d.classList.add(o[k] > 0 ? 'up' : 'down'); } }
  /* 畫面的顏色數就是頻寬：ND.pal 決定全部畫面（含介面）能用幾種顏色 */
  const ST = ND.px.stage(el('stage')); let cur = 'night'; ND.pal = 'full';
  const paint = p => { ND.pal = p; document.documentElement.dataset.net = p; ST.show(cur, p); };
  function scene(k, p) { cur = k; paint(p || ND.pal); }
  const NET = { ok: [4, '網路正常'], slow: [2, '網路變慢'], intl: [1, '連不到國外'], none: [0, '島內也斷訊'], thin: [1, '只有備援'], full: [4, '訊號恢復'] };
  function when(day, net, p) { el('day').textContent = day; const [n, t] = NET[net]; el('net').innerHTML = `<i class="bars b${n}" aria-hidden="true"><b></b><b></b><b></b><b></b></i>${t}`; ND.pal = p || (net === 'ok' ? 'full' : net); document.documentElement.dataset.net = ND.pal; }

  /* 打字機：全文一開始就在頁面上（報讀軟體讀得到），只是還沒顯色 */
  function type(root, tick) {
    if (ND.px.calm) return { done: true, skip() {} };
    const W = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), T = []; while (W.nextNode()) T.push(W.currentNode);
    const Q = T.map(n => { const a = document.createElement('span'), b = document.createElement('span'); b.className = 'off'; b.textContent = n.data; n.replaceWith(a, b); return [a, b, [...b.textContent]]; }); let i = 0, j = 0, o = { done: false, skip() { clearInterval(id); Q.forEach(([a, b, s]) => { a.textContent = s.join(''); b.textContent = ''; }); o.done = true; tick(0, true); } }, n = 0;
    const id = setInterval(() => { const q = Q[i]; if (!q) return o.skip(); j++; q[0].textContent = q[2].slice(0, j).join(''); q[1].textContent = q[2].slice(j).join(''); if (j >= q[2].length) { i++; j = 0; } tick(++n); }, 26); return o;
  }
  /* 對話：點一下、空白鍵或 Enter 先顯示全文，再前進 */
  const say = (who, text, o = {}) => new Promise(done => {
    const p = el('panel'); p.className = 'panel say typing' + (o.msg ? ' msg' : '') + (who ? '' : ' nar');
    p.innerHTML = `<button class="next win">${who ? `<span class="face"></span><span class="who">${ND.px.NAME[who]}${o.msg ? `<small>${o.msg}</small>` : ''}</span>` : ''}<span class="tx">${text}</span><i class="arr"></i></button>`;
    const b = p.querySelector('.next'); let cv = null, m = 0; if (who) { cv = ND.px.face(who, 0, ND.pal); p.querySelector('.face').append(cv); }
    if (o.msg) A.sfx('msg', .5); b.focus({ preventScroll: true });
    const mouth = v => { if (cv && v !== m) { m = v; ND.px.face(who, v, ND.pal, cv); } };
    const t = type(p.querySelector('.tx'), (n, end) => { if (end) { p.classList.remove('typing'); mouth(0); } else if (n % 3 === 0) mouth(m ? 0 : 1); }); if (t.done) p.classList.remove('typing');
    b.onclick = () => { if (!t.done) return t.skip(); A.sfx('tap', .35); done(); };
  });
  const choose = (q, opts) => new Promise(done => {
    const p = el('panel'); p.className = 'panel pick'; p.innerHTML = `<div class="win"><h2>${q}</h2>${opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>`;
    p.querySelectorAll('button').forEach(b => b.onclick = () => { A.sfx('pop', .6); done(+b.dataset.i); });
    const h = p.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
  });
  const fact = (id, title, body) => new Promise(done => {
    if (!S.facts.includes(id)) S.facts.push(id); const p = el('panel'); p.className = 'panel fact'; A.sfx('paper', .7);
    p.innerHTML = `<div class="win"><p class="real">這是真的</p><h2>${title}</h2><p>${body}</p><button class="go">繼續故事</button></div>`; const g = p.querySelector('.go'); g.onclick = () => { A.sfx('tap', .4); done(); }; g.focus({ preventScroll: true });
  });
  const title = (a, b) => new Promise(done => {
    const p = el('panel'); p.className = 'panel title'; p.innerHTML = `<button class="next"><strong>${a}</strong><span>${b}</span><em>畫面剩下 ${ND.px.COUNT[ND.pal]} 色</em></button>`; const n = p.querySelector('.next'); n.focus({ preventScroll: true }); let k = false; const f = () => { if (!k) { k = true; done(); } }; n.onclick = f; setTimeout(f, 2600);
  });

  const CH = [
    async () => {
      when('前一晚', 'ok'); scene('night'); A.music('tide');
      await title('前一晚', '晚上九點四十分，汐港');
      await say('', '汐港是東海岸的一個小鎮。媽媽在鎮上的醫院值夜班，阿嬤住在港口的另一頭。');
      await say('sis', '我終於學會煮味噌湯了！明天視訊煮給你看。', { msg: '從大阪傳來' });
      const mn = document.querySelector('main'); mn.classList.add('quake'); A.sfx('bad', .5); setTimeout(() => mn.classList.remove('quake'), 1600);
      await say('', '你正要回她，地板忽然晃了起來。搖了很久、很久。');
      when('前一晚', 'slow'); scene('night');
      await say('', '燈還亮著，櫃子也沒倒。你鬆一口氣，才發現手機上的影片一直在轉圈圈，連顏色都變少了。');
      await say('wen', '外海大地震，海底可能山崩了，好幾條海纜的訊號都不對勁。');
      await say('wen', '我得趕去登陸站。你趁現在還有一點網路，把重要的事先做好！');
      const k = await M.pack(); k.forEach(x => S.f[x] = 1); add({ batt: S.f.power ? 25 : 0, link: S.f.meet ? 8 : 0, truth: S.f.phone ? 5 : 0 });
      await say('', S.f.anime ? '三集動畫下載到 97% 停住，最後還是完成了。你關上燈，螢幕右上角的訊號只剩兩格。' : '你做完三件事，關上燈。螢幕右上角的訊號只剩兩格。');
    },
    async () => {
      when('第 1 天', 'intl'); scene('outage'); A.music('still');
      await title('第 1 天', '轉圈圈的早晨');
      await say('sis', '剛剛新聞說台灣大地震？你們還好嗎？？', { msg: '昨晚 23:12' });
      await say('', '你打了「我們沒事」，按下傳送。圈圈轉啊轉，一直沒有送出去。');
      const c = await choose('怎麼辦？', ['一直按重新傳送', '先看是不是只有我的手機壞了', '改傳簡訊給在醫院的媽媽']);
      if (c === 0) { add({ batt: -12 }); await say('', `按了四十幾次，還是轉圈圈，手機倒是燙了起來。其實手機會自己重試，一直按只會讓塞住的網路更塞。${src(12)}`); }
      if (c === 1) { add({ truth: 10 }); await say('', `Wi-Fi 和行動網路都試過，鄰居也連不上。不是你的手機壞了。這正是斷網時該做的第一件事。${src(12)}`); }
      if (c === 2) { add({ link: 10 }); await say('ma', '醫院有發電機，我沒事。你照顧好自己，記得去看阿嬤。', { msg: '簡訊' }); }
      await say('wen', '海纜斷了，但島內的網路還在。所以有些東西會動，有些不會，要看它的「大腦」住在哪裡。');
      const ok = await M.apps(); S.f.apps = ok; add({ truth: ok * 4, batt: -6 });
      await fact('web', '一半的網站，都要抓國外的東西', `開放文化基金會測了 2,162 個台灣常用網站的首頁：49.8% 需要境外資源，39.1% 依賴跨國雲端在台灣的節點，只有 11.1% 兩者都沒觀察到。${src(8)}`);
    },
    async () => {
      when('第 3 天', 'none'); scene('blackout'); A.music('still');
      await title('第 3 天', '一格訊號都沒有');
      await say('', '清晨的餘震震斷了島內的光纖。停電，基地台的備用電池也耗盡了。');
      await say('', '阿嬤每天早上八點都會打電話來。今天，八點過了，九點也過了。');
      add({ batt: S.f.power ? -8 : -20 });
      scene('day');
      const r = await M.find(S.f); S.f.steps = r.steps; add({ link: r.found ? (r.steps <= 1 ? 20 : r.steps <= 3 ? 15 : 10) : 5 });
      scene(r.found ? 'temple' : 'dusk', 'radio');
      if (r.found) await say('ama', '哎唷，你怎麼滿頭大汗？來，坐下一起聽。電台說山那邊的路明天會通。');
      else await say('ama', '我等不到你電話，就自己走來了。你看，我還帶了一台收音機。');
      await say('ama', '我小時候，整個村子只有一支電話。要找人，就是約好地方，然後用走的。');
      if (S.f.meet) await say('', '還好前天晚上有先約。你第一次覺得，一句「老地方見」這麼可靠。');
      const c = await choose('阿嬤的收音機只剩一點電。', ['把行動電源分給收音機', '電要省著用，晚上再聽']);
      if (c === 0) { add({ batt: -12, link: 12, truth: 5 }); await say('fu', '好耶！我來搬椅子，大家都來聽。'); } else { add({ batt: 5 }); await say('ama', '也對，那我們天黑再開。'); }
      await fact('plan', '最有用的準備，常常不是科技', `中研院研究海纜的李梅君，會跟孩子先約好找不到人時的見面地點，也把重要電話手寫貼在家裡。${src(4)}在日本，準備一台收音機也是很基本的觀念，因為地震時可能連不上網。${src(4)}`);
    },
    async () => {
      when('第 5 天', 'none', 'radio'); scene('board'); A.music('neighbors');
      await title('第 5 天', '公布欄上的紙條');
      await say('fu', S.f.cash ? '刷卡機不能用，還好你有帶現金。其他人喔，我都先記在本子上。' : '刷卡機不能用。沒關係，我先幫你記在本子上，等網路好了再算。');
      add({ link: 4 });
      await say('', '沒有網路，消息就貼在雜貨店門口。紙條越貼越多，有些是真的，有些不是。');
      await say('zhe', '你看這張！九條全斷！快點貼最上面，讓大家都知道！');
      const ok = await M.board(); S.f.board = ok; add({ truth: ok * 5 });
      await say('zhe', '可是大家都在說是外國的船割的啊。你不貼，是不是在幫他們講話？');
      const c = await choose('怎麼回阿哲？', ['「你這樣是在害大家恐慌！」', '「我也想知道。我們一起去問雅文姊。」', '「隨便啦，你要貼就貼。」']);
      if (c === 0) { add({ link: -8 }); await say('zhe', '我只是擔心而已……你幹嘛這麼兇。'); }
      if (c === 1) { add({ link: 8, truth: 8 }); S.f.zhe = 1; await say('wen', '故意破壞的案子真的有，但多數斷纜是意外。這次還在查。你們願意先問，就是幫大忙了。'); }
      if (c === 2) { add({ truth: -10 }); await say('', '隔天，有人為了那張紙條在港邊吵了起來。'); }
      await fact('cause', '台灣近海四年斷了 34 次', `最多的是船錨勾到，13 次；漁船作業和疑似外力破壞各 6 次。${src(10)}2023 年馬祖兩條海纜先後中斷，過了約 50 天才修好其中一條。${src(8)}`);
    },
    async () => {
      when('第 8 天', 'thin'); scene('hall'); A.music('neighbors');
      await title('第 8 天', '一條很細的水管');
      await say('wen', '活動中心的屋頂架好微波天線了！有網路，但很細。以前是水庫，現在是一條水管。');
      await say('li', '大家都搶著要用。你這幾天幫忙整理消息，大家信得過你。你來分分看？');
      const v = await M.pipe(); S.f.pipe = v; const good = (v.med === 3) + (v.gov === 2) + (v.txt >= 2); add({ link: good * 4, truth: v.gov === 2 ? 4 : 0 });
      await say(v.med === 3 ? 'ma' : 'ma', v.med === 3 ? '病歷傳得出去了！有個阿公的檢查結果，剛剛順利送到大醫院。' : '醫院的線路一直斷，檢查報告傳了三次才成功。下次可以多留一點給我們嗎？');
      if (v.txt >= 2) await say('', '整個下午，活動中心都是手機的叮咚聲。大家擠在屋簷下，一句一句報平安。'); else await say('', '報平安的訊息排了好長的隊。有人等到天黑，才把「我還活著」送出去。');
      if (v.vid >= 3) await say('zhe', '欸，影片居然能看！可是旁邊的阿姨瞪著我，她的訊息還沒傳出去。');
      await say('li', '還有一件事。鎮上的網路留言板，有人罵我物資發得亂七八糟。');
      await say('li', '反正頻寬不夠，乾脆把留言板關掉吧。你覺得呢？');
      const c = await choose('留言板要關掉嗎？', ['關掉。先救災，吵架的事以後再說', '不要關。可以限制流量，但不能看內容決定誰能說話', '我不敢說什麼']);
      if (c === 1) { S.f.open = 'kept'; add({ truth: 12, link: 6 }); await say('li', '……你說得對。那就規定大家只能傳文字、不傳影片。規則貼出來，等網路恢復就取消。');
        await say('', '當天晚上，留言板多了一則：「北岸三戶，兩天沒有水了。」里長帶著水過去，回來以後自己也留了言：「對不起，是我漏了。」'); }
      else { S.f.open = 'closed'; add({ truth: -6 }); await say('', c === 0 ? '留言板關了，鎮上安靜了許多。' : '你沒有說話。當天晚上，留言板就關了。');
        when('第 12 天', 'thin'); await say('fu', '你知道嗎？北岸有三戶人家，沒水四天了。他們說早就想留言，可是找不到地方講。');
        await say('li', '……原來那些罵我的話裡面，有我該知道的事。');
        const d = await choose('你想對里長說：', ['「把留言板打開吧，規則寫清楚就好。」', '「下次注意一點就好了。」']);
        if (d === 0) { S.f.open = 'reopened'; add({ truth: 10, link: 6 }); await say('li', '好。只限制流量，不管內容。我的名字也寫上去，大家有意見就來找我。'); } else await say('', '里長點點頭。留言板還是關著。'); }
      await fact('free', '有些斷網不是意外，是被關掉的', `2025 年，全世界至少有 313 次人為斷網，發生在 52 個國家。${src(14)}網路自由不只是「連得上」，也包括能說出問題、能查到真相，而且限制要有清楚的理由和期限。`);
    },
    async () => {
      when('第 32 天', 'thin'); scene('repair'); A.music('splice'); A.sfx('horn', .5);
      await title('第 32 天', '海上的光');
      await say('', '修纜船來了。全世界能修海纜的船不多，要排隊、等天氣，還要先找到斷在哪裡。');
      await say('wen', '想不想上船看看？抓鉤要在幾千公尺深的海底，勾起一條比手腕還細的線。');
      const m = await M.hook(); add({ link: 5, truth: m < 2 ? 5 : 2 });
      await say('wen', '兩頭都撈起來了！接下來是最安靜的工作。每一條光纖都要接準，光才過得去。');
      await M.fibre();
      scene('end', 'thin');
      await say('', '回到港口時，天已經黑了。燈塔亮著。你的手機，忽然震了一下。');
      when('第 32 天', 'full'); scene('end'); add({ batt: 20 }); A.sfx('good', .7);
      await say('', '顏色回來了。');
      await flood();
      await say('', '你第一天早上打的那句「我們沒事」，圈圈終於停了。旁邊出現兩個小小的字：已讀。');
      await say('sis', '現在就視訊！！我煮了三十二天的味噌湯，超好喝的！', { msg: '剛剛' });
      if (S.f.anime) await say('zhe', '那三集動畫我們看了十一遍耶。欸，第四集呢？快點載！');
      await say('ama', '好了好了，網路回來了。不過明天早上，你還是要走過來陪我聽收音機喔。');
      await fact('days', '32 天，是真實的平均', `數位發展部統計，國際海纜平均要 32 天才能修好；連到離島的國內海纜更久，約 110 天。${src(8)}`);
    }
  ];
  const flood = () => new Promise(done => {
    const L = [['第 1 天', '你們還好嗎？看到回我'], ['第 2 天', '電話也打不通。我一直在看新聞'], ['第 4 天', '同學說只是海纜斷了，叫我不要擔心。我還是擔心'], ['第 9 天', '今天練習煮阿嬤的滷肉，太鹹了'], ['第 17 天', '台灣來的留學生約好每天一起看消息，互相打氣'], ['第 25 天', '我夢到你回我訊息'], ['第 31 天', '看到再回就好。我一直都在']];
    const p = el('panel'); p.className = 'panel flood'; p.innerHTML = '<div class="win"><h2>姊姊傳來 47 則訊息</h2><ol></ol></div>'; const w = p.firstChild; const o = p.querySelector('ol'); let i = 0;
    const go = () => { if (i < L.length) { o.insertAdjacentHTML('beforeend', `<li><small>${L[i][0]}</small>${L[i][1]}</li>`); A.sfx('msg', .45); o.lastChild.scrollIntoView({ block: 'nearest' }); i++; setTimeout(go, i < 3 ? 1100 : 1300); } else { w.insertAdjacentHTML('beforeend', '<button class="go">打開鏡頭</button>'); const g = p.querySelector('.go'); g.onclick = () => done(); g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' }); } };
    go();
  });

  function ending() {
    const o = S.f.open !== 'closed'; let k;
    if (o && S.truth >= 75 && S.link >= 75) k = 'lamp'; else if (S.truth < 55 && S.link < 65) k = 'bottle'; else if (S.truth >= S.link) k = 'radio'; else k = 'tree';
    A.music('splice'); when('第 32 天', 'full'); scene('end'); document.body.classList.add('ended'); const E = ND.share.ENDS[k], p = el('panel'); p.className = 'panel end';
    const deed = { kept: '你讓留言板一直開著，北岸三戶人家才有水喝。', reopened: '你一度讓留言板關掉，後來親手把它打開。', closed: '留言板直到最後都關著。有些話，沒有人聽見。' }[S.f.open || 'closed'];
    p.innerHTML = `<div class="win"><p>你的結局</p><h1>${E.name}</h1><p class="lead">${E.text}</p><p>${deed}</p>
      <ul class="sum"><li><b>${S.f.apps ?? 0}/5</b>猜中會動的 App</li><li><b>${S.f.board ?? 0}/5</b>判斷對的紙條</li><li><b>${S.f.steps ?? 0} 站</b>找阿嬤走的路</li></ul>
      <div class="sharebox"><img id="card" alt="你的結局圖卡：${E.name}" width="1080" height="1350"><div><button class="go" id="sh">分享我的結局</button><button class="alt" id="dl">儲存圖卡</button><button class="alt" id="cp">複製文字和連結</button><p class="hint" id="st" role="status">也可以長按圖片儲存。</p></div></div>
      <a class="go cta" href="card.html">把故事帶回家：做一張家人的斷網約定卡</a>
      <details><summary>哪些是真的，哪些是編的？</summary><p>汐港和故事裡的人都是虛構的，32 天連不到國外也是刻意設定的極端情況。海纜全斷很難發生，更可能的是變慢、限流、時好時壞。${src(2)}${src(12)}</p><p>真實的部分：App 測試結果${src(5)}、斷纜原因${src(10)}、修復天數${src(8)}、「九條全斷」的傳言${src(2)}，以及雜貨店記帳、大家聚在一起收訊號，都來自馬祖居民的經驗${src(2)}。「12 格頻寬」是為了遊戲簡化的數字。</p></details>
      <div class="row"><button class="alt" id="again">再玩一次</button><a class="alt" href="index.html#know">看海纜知識</a><a class="alt" href="sources.html">全部出處</a></div></div>`;
    try { localStorage.removeItem(KEY); } catch (e) {}
    const h = p.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); el('again').onclick = () => { document.body.classList.remove('ended'); S = fresh(); hud(); run(); };
    ND.share.wire(k, S, { img: el('card'), share: el('sh'), dl: el('dl'), copy: el('cp'), st: el('st') });
  }
  async function run() { for (; S.ch < CH.length; ) { await CH[S.ch](); S.ch++; save(); } ending(); }

  function boot() {
    hud(); when('準備', 'ok'); scene('home'); const old = read(), p = el('panel'); p.className = 'panel pick intro';
    p.innerHTML = `<div class="win"><h1>訊號消失的<br>三十二天</h1><p class="hint">約 8 分鐘，建議開聲音。<br>畫面的顏色會越來越少，那就是你剩下的頻寬。</p><p style="font-size:15px">這是虛構故事，會提到地震、停電和找家人。進度只存在你的裝置裡。</p>${old ? '<button id="cont" class="go">從上次的地方繼續</button>' : ''}<button id="new" class="${old ? 'alt' : 'go'}" style="width:100%;margin-top:15px">${old ? '重新開始' : '開始故事'}</button></div>`;
    const go = s => { S = s; hud(); A.start(); A.sfx('good', .5); run(); };
    el('new').onclick = () => go(fresh()); if (old) el('cont').onclick = () => go(old);
  }
  const mu = el('mute'), sync = () => { mu.setAttribute('aria-pressed', A.muted); mu.setAttribute('aria-label', A.muted ? '打開聲音' : '關閉聲音'); }; mu.onclick = () => { A.start(); A.mute(!A.muted); sync(); }; sync();
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
  boot();
})();
