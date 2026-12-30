(() => {
  const $ = i => document.getElementById(i); $('art').innerHTML = ND.art.scene('home'); $('art2').innerHTML = ND.art.scene('night');
  const N = { lamp: '守燈人', radio: '收音機', tree: '大榕樹', bottle: '漂流瓶' }, m = location.hash.match(/^#from-(\w+)$/);
  if (m && N[m[1]]) { const f = $('from'); f.hidden = false; f.textContent = `你的朋友走到了「${N[m[1]]}」結局，換你了。`; }
  const fs = [...document.querySelectorAll('.flt button')]; fs.forEach(b => b.onclick = () => { fs.forEach(x => x.setAttribute('aria-pressed', x === b)); document.querySelectorAll('.lib li').forEach(l => l.hidden = !!b.dataset.f && l.dataset.t !== b.dataset.f); });
  $('share').onclick = async () => {
    const url = location.href.split('#')[0], d = { title: '訊號消失的三十二天', text: '如果海纜斷了，你怎麼找到家人？玩玩看這個約 8 分鐘的故事。', url };
    try { if (navigator.share) return await navigator.share(d); throw 0; } catch (e) { if (e && e.name === 'AbortError') return; try { await navigator.clipboard.writeText(d.text + '\n' + url); $('st').textContent = '已複製連結，貼給朋友吧。'; } catch (_) { $('st').textContent = '請手動複製網址：' + url; } }
  };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
