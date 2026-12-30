/* 結局圖卡：在使用者的裝置上用 canvas 畫，不上傳任何東西。 */
window.ND = window.ND || {};
ND.share = (() => {
  const ENDS = {
    lamp: { name: '守燈人', text: '你記得人，也記得查證。網路斷了三十二天，但因為有你，小鎮一直找得到方向。', line: '有人的地方，就有訊號。' },
    radio: { name: '收音機', text: '你先聽清楚，再開口。謠言到你這裡就停下來了，大家慢慢學會先問一句：「這是真的嗎？」', line: '謠言到我這裡，就停下來。' },
    tree: { name: '大榕樹', text: '大家找不到彼此的時候，就來找你。你用走的、用喊的、用一張椅子，把人重新連在一起。', line: '找不到人的時候，來樹下。' },
    bottle: { name: '漂流瓶', text: '這三十二天很難，你還是撐過來了。如果再來一次，你已經知道第一步該做什麼。', line: '下一次，我會先準備好。' }
  };
  const URL_ = location.protocol.startsWith('http') ? new URL('index.html', location.href).href.split('#')[0] : 'https://ray1020-a.github.io/NetDown/';
  const svgImg = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg width="1080" height="608" ')); });
  const F = '"ND Round","PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif';
  function wrap(c, t, x, y, w, lh) { let l = ''; for (const ch of t) { if (c.measureText(l + ch).width > w && !'，。、！？」'.includes(ch)) { c.fillText(l, x, y); y += lh; l = ch; } else l += ch; } c.fillText(l, x, y); return y + lh; }
  async function draw(k, S) {
    if (document.fonts && document.fonts.load) await Promise.race([Promise.all([document.fonts.load('60px "ND Round"', '守燈人')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    const E = ENDS[k], cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d');
    c.fillStyle = '#0a2a36'; c.fillRect(0, 0, 1080, 1350); c.drawImage(await svgImg(ND.art.scene({ lamp: 'end', radio: 'board', tree: 'temple', bottle: 'repair' }[k])), 0, 0, 1080, 608);
    c.strokeStyle = '#ff6a3d'; c.lineWidth = 12; c.beginPath(); c.moveTo(-10, 640); c.bezierCurveTo(260, 580, 420, 700, 640, 640); c.bezierCurveTo(820, 590, 950, 650, 1090, 616); c.stroke();
    c.fillStyle = '#bfe3dc'; c.font = `40px ${F}`; c.fillText('斷網三十二天後，我是', 80, 750); c.fillStyle = '#fff4e2'; c.font = `150px ${F}`; c.fillText(E.name, 72, 912);
    c.font = `46px ${F}`; wrap(c, E.line, 80, 1000, 920, 62);
    [['電力', S.batt, '#ffd36b'], ['人情', S.link, '#ff8a6b'], ['清晰', S.truth, '#8fe0d6']].forEach(([n, v, col], i) => { const x = 80 + i * 316; c.fillStyle = '#bfe3dc'; c.font = `34px ${F}`; c.fillText(n, x, 1092); c.fillStyle = '#1d4a59'; c.fillRect(x, 1112, 276, 18); c.fillStyle = col; c.fillRect(x, 1112, 276 * v / 100, 18); });
    c.fillStyle = '#ffd36b'; c.fillRect(0, 1186, 1080, 164); c.fillStyle = '#0a2a36'; c.font = `46px ${F}`; c.fillText('換你試試：訊號消失的三十二天', 80, 1258); c.font = `30px ${F}`; c.fillText(URL_.replace(/^https?:\/\//, '').slice(0, 58), 80, 1310);
    return cv;
  }
  async function wire(k, S, u) {
    const link = `${URL_}#from-${k}`, text = `斷網三十二天後，我是「${ENDS[k].name}」。${ENDS[k].line}\n換你試試，沒有網路你會怎麼找到家人？`; let blob = null;
    const copy = async () => { try { await navigator.clipboard.writeText(text + '\n' + link); u.st.textContent = '已複製，貼到聊天室就能分享。'; } catch (e) { u.st.textContent = '沒辦法自動複製，請手動複製：' + link; } };
    try { const cv = await draw(k, S); u.img.src = cv.toDataURL('image/png'); blob = await new Promise(r => cv.toBlob(r, 'image/png')); } catch (e) { u.img.hidden = true; }
    u.copy.onclick = copy;
    u.dl.onclick = () => { const a = document.createElement('a'); a.href = u.img.src; a.download = '訊號消失的三十二天.png'; a.click(); u.st.textContent = '如果沒有開始下載，請長按或右鍵儲存圖片。'; };
    u.share.onclick = async () => {
      const f = blob && window.File ? new File([blob], 'netdown.png', { type: 'image/png' }) : null, d = { title: '訊號消失的三十二天', text, url: link };
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) d.files = [f];
      if (!navigator.share) return copy(); try { await navigator.share(d); } catch (e) { if (e.name !== 'AbortError') copy(); }
    };
  }
  return { ENDS, wire, draw, svgImg, F, wrap };
})();
