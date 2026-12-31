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
  const F = '"ND Pixel","PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif';
  const font = (t = '守燈人') => document.fonts && document.fonts.load ? Promise.race([document.fonts.load('60px "ND Pixel"', t), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : Promise.resolve();
  async function draw(k, S) {
    await font(); const E = ENDS[k], X = ND.px, H = X.HEX, cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    c.fillStyle = H[0]; c.fillRect(0, 0, 1080, 1350); const s = { lamp: 'end', radio: 'board', tree: 'temple', bottle: 'repair' }[k]; c.drawImage(X.still(s, 180, 118, 'full', .72), 0, 0, 1080, 708);
    /* 三十二天的顏色：8、4、2、3、4、16 色，依序排成一條底片 */
    [['night', 'slow'], ['outage', 'intl'], ['blackout', 'none'], ['temple', 'radio'], ['hall', 'thin'], ['end', 'full']].forEach(([a, n], i) => c.drawImage(X.still(a, 60, 44, n, .72), i * 180, 714, 180, 132));
    c.fillStyle = H[4]; c.fillRect(0, 708, 1080, 6); c.fillRect(0, 846, 1080, 6); for (let i = 1; i < 6; i++) c.fillRect(i * 180 - 3, 714, 6, 132);
    c.fillStyle = H[4]; c.font = `36px ${F}`; c.fillText('斷網三十二天後，我是', 60, 916); c.fillStyle = H[5]; c.font = `144px ${F}`; c.fillText(E.name, 54, 1054); c.fillStyle = H[4]; c.font = `48px ${F}`; c.fillText(E.line, 60, 1128);
    [['電力', S.batt, H[5]], ['人情', S.link, H[6]], ['清晰', S.truth, H[3]]].forEach(([n, v, col], i) => { const x = 60 + i * 324; c.fillStyle = H[4]; c.font = `36px ${F}`; c.fillText(n, x, 1186); c.fillRect(x + 90, 1158, 216, 30); c.fillStyle = H[0]; c.fillRect(x + 96, 1164, 204, 18); c.fillStyle = col; c.fillRect(x + 96, 1164, Math.round(204 * v / 100 / 6) * 6, 18); });
    c.fillStyle = H[5]; c.fillRect(0, 1218, 1080, 132); c.fillStyle = H[0]; c.font = `48px ${F}`; c.fillText('換你試試：訊號消失的三十二天', 60, 1282); c.font = `24px ${F}`; c.fillText(URL_.replace(/^https?:\/\//, '').slice(0, 58), 60, 1324);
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
  return { ENDS, wire, draw, font, F };
})();
