(() => {
  const $ = i => document.getElementById(i), IDS = ['who', 'm1', 'm2', 'tm', 'p1', 'p2', 'far', 'fm'], KEY = 'nd-card-1', F = ND.share.F; let n = 0;
  try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; IDS.forEach(i => { if (typeof o[i] === 'string') $(i).value = o[i]; }); } catch (e) {}
  const v = i => $(i).value.trim();
  async function draw() {
    const me = ++n, bg = ND.px.still('temple', 180, 67, 'full', .82); if (me !== n) return;
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1527; const c = cv.getContext('2d');
    const fit = (t, x, y, w, s) => { do c.font = `${s}px ${F}`; while (c.measureText(t).width > w && (s -= 6) > 18); c.fillText(t, x, y); };
    c.fillStyle = '#f4f7ff'; c.fillRect(0, 0, 1080, 1527); c.imageSmoothingEnabled = false; c.drawImage(bg, 0, -110, 1080, 402); c.fillStyle = '#f4f7ff'; c.fillRect(0, 280, 1080, 6); c.fillStyle = '#14122b'; c.fillRect(0, 286, 1080, 126);
    c.fillStyle = '#ffd83d'; fit(`${v('who') || '我們家'}的斷網約定卡`, 60, 360, 960, 72);
    const row = (l, t, y) => { c.fillStyle = '#d0262f'; c.font = `30px ${F}`; c.fillText(l, 60, y); c.fillStyle = '#14122b'; if (t) fit(t, 60, y + 56, 960, 48); c.strokeStyle = '#14122b'; c.lineWidth = 6; c.beginPath(); c.moveTo(60, y + 74); c.lineTo(1020, y + 74); c.stroke(); };
    const half = (l, t, x, y) => { c.fillStyle = '#d0262f'; c.font = `30px ${F}`; c.fillText(l, x, y); c.fillStyle = '#14122b'; if (t) fit(t, x, y + 54, 450, 42); c.strokeStyle = '#14122b'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 72); c.lineTo(x + 450, y + 72); c.stroke(); };
    row('找不到人，先去這裡', v('m1'), 476); half('那裡不能去，改去', v('m2'), 60, 604); half('約好的時間', v('tm'), 570, 604); half('重要電話 1', v('p1'), 60, 728); half('重要電話 2', v('p2'), 570, 728); half('外縣市聯絡人', v('far'), 60, 852); half('收音機', v('fm'), 570, 852);
    c.fillStyle = '#ffd83d'; c.fillRect(0, 966, 1080, 420); c.fillStyle = '#14122b'; c.font = `48px ${F}`; c.fillText('聯絡順序：上一個不通，就換下一個', 60, 1034);
    ['平常的通訊軟體', '簡訊', '打手機或市話', '到約好的地點等'].forEach((t, i) => { const y = 1100 + i * 68; c.beginPath(); c.rect(60, y - 38, 48, 48); c.fill(); c.fillStyle = '#ffd83d'; c.font = `30px ${F}`; c.textAlign = 'center'; c.fillText(i + 1, 84, y - 1); c.textAlign = 'left'; c.fillStyle = '#14122b'; c.font = `42px ${F}`; c.fillText(t, 132, y + 2); });
    c.font = `30px ${F}`; c.fillText('斷網時：先檢查自己的設備，不要一直重送，消息查證再傳。', 60, 1440); c.fillStyle = '#14122b'; c.font = `24px ${F}`; c.fillText('訊號消失的三十二天｜改寫自 CRC《給公民社會的數位防災包》', 60, 1488); $('im').src = cv.toDataURL('image/png');
  }
  let t; $('f').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(IDS.map(i => [i, $(i).value])))); } catch (e) {} draw(); }, 180); }); $('f').onsubmit = e => e.preventDefault();
  $('clr').onclick = () => { clearTimeout(t); IDS.forEach(i => $(i).value = ''); try { localStorage.removeItem(KEY); } catch (e) {} draw(); $('st').textContent = '已清除。'; };
  $('dl').onclick = () => { const a = document.createElement('a'); a.href = $('im').src; a.download = '斷網約定卡.png'; a.click(); $('st').textContent = '如果沒有開始下載，請長按或右鍵儲存圖片。'; };
  $('pr').onclick = () => window.print();
  ND.share.font('約定卡').then(draw);
})();
