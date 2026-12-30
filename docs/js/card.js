(() => {
  const $ = i => document.getElementById(i), IDS = ['who', 'm1', 'm2', 'tm', 'p1', 'p2', 'far', 'fm'], KEY = 'nd-card-1', F = ND.share.F; let n = 0;
  try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; IDS.forEach(i => { if (typeof o[i] === 'string') $(i).value = o[i]; }); } catch (e) {}
  const v = i => $(i).value.trim();
  async function draw() {
    const me = ++n, bg = await ND.share.svgImg(ND.art.scene('temple')); if (me !== n) return;
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1527; const c = cv.getContext('2d');
    const fit = (t, x, y, w, s) => { do c.font = `${s}px ${F}`; while (c.measureText(t).width > w && (s -= 2) > 18); c.fillText(t, x, y); };
    c.fillStyle = '#fff4e2'; c.fillRect(0, 0, 1080, 1527); c.drawImage(bg, 0, 0, 1080, 400, 0, 0, 1080, 400); c.fillStyle = '#0a2a36'; c.fillRect(0, 262, 1080, 150);
    c.fillStyle = '#ffd36b'; fit(`${v('who') || '我們家'}的斷網約定卡`, 60, 360, 960, 74);
    const row = (l, t, y) => { c.fillStyle = '#c23c12'; c.font = `30px ${F}`; c.fillText(l, 60, y); c.fillStyle = '#0a2a36'; if (t) fit(t, 60, y + 56, 960, 48); c.strokeStyle = '#0a2a3655'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, y + 74); c.lineTo(1020, y + 74); c.stroke(); };
    const half = (l, t, x, y) => { c.fillStyle = '#c23c12'; c.font = `30px ${F}`; c.fillText(l, x, y); c.fillStyle = '#0a2a36'; if (t) fit(t, x, y + 54, 450, 40); c.strokeStyle = '#0a2a3655'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 72); c.lineTo(x + 450, y + 72); c.stroke(); };
    row('找不到人，先去這裡', v('m1'), 476); half('那裡不能去，改去', v('m2'), 60, 604); half('約好的時間', v('tm'), 570, 604); half('重要電話 1', v('p1'), 60, 728); half('重要電話 2', v('p2'), 570, 728); half('外縣市聯絡人', v('far'), 60, 852); half('收音機', v('fm'), 570, 852);
    c.fillStyle = '#ffd36b'; c.fillRect(0, 966, 1080, 420); c.fillStyle = '#0a2a36'; c.font = `44px ${F}`; c.fillText('聯絡順序：上一個不通，就換下一個', 60, 1034);
    ['平常的通訊軟體', '簡訊', '打手機或市話', '到約好的地點等'].forEach((t, i) => { const y = 1100 + i * 68; c.beginPath(); c.arc(84, y - 12, 25, 0, 7); c.fill(); c.fillStyle = '#ffd36b'; c.font = `30px ${F}`; c.textAlign = 'center'; c.fillText(i + 1, 84, y - 1); c.textAlign = 'left'; c.fillStyle = '#0a2a36'; c.font = `40px ${F}`; c.fillText(t, 132, y + 2); });
    c.font = `30px ${F}`; c.fillText('斷網時：先檢查自己的設備，不要一直重送，消息查證再傳。', 60, 1440); c.fillStyle = '#41606a'; c.font = `25px ${F}`; c.fillText('訊號消失的三十二天｜改寫自 CRC《給公民社會的數位防災包》', 60, 1488); $('im').src = cv.toDataURL('image/png');
  }
  let t; $('f').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(IDS.map(i => [i, $(i).value])))); } catch (e) {} draw(); }, 180); }); $('f').onsubmit = e => e.preventDefault();
  $('clr').onclick = () => { clearTimeout(t); IDS.forEach(i => $(i).value = ''); try { localStorage.removeItem(KEY); } catch (e) {} draw(); $('st').textContent = '已清除。'; };
  $('dl').onclick = () => { const a = document.createElement('a'); a.href = $('im').src; a.download = '斷網約定卡.png'; a.click(); $('st').textContent = '如果沒有開始下載，請長按或右鍵儲存圖片。'; };
  $('pr').onclick = () => window.print();
  (document.fonts ? Promise.race([document.fonts.load('40px "ND Round"', '約定卡'), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : Promise.resolve()).then(draw);
})();
