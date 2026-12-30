/* 配樂與音效。音檔前後各多 0.25 秒，用 loopStart/loopEnd 避開 MP3 補白，循環才會無縫。 */
window.ND = window.ND || {};
ND.audio = (() => {
  const LEN = { tide: 45.7143, still: 43.6364, neighbors: 40, splice: 48 };
  let ctx, master, cur = null, want = null, muted = false;
  const buf = {};
  try { muted = localStorage.getItem('nd-mute') === '1'; } catch (e) {}
  const load = n => buf[n] = buf[n] || fetch(`audio/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(() => { delete buf[n]; return null; });
  function start() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
      ['tap', 'pop', 'good', 'bad', 'msg', 'paper'].forEach(s => load('sfx-' + s));
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (want) music(want);
  }
  async function music(name) {
    want = name; if (!ctx || (cur && cur.name === name)) return;
    const b = await load(name); if (!b || want !== name || (cur && cur.name === name)) return;
    const t = ctx.currentTime, g = ctx.createGain(), s = ctx.createBufferSource();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.62, t + 2.2);
    s.buffer = b; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + LEN[name];
    s.connect(g); g.connect(master); s.start(t, .25);
    if (cur) { const o = cur; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + 1.8); o.s.stop(t + 2); }
    cur = { name, g, s };
  }
  async function sfx(name, vol = .7) {
    if (!ctx || muted) return; const b = await load('sfx-' + name); if (!b) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g); g.connect(master); s.start();
  }
  function mute(v) {
    muted = v; try { localStorage.setItem('nd-mute', v ? '1' : '0'); } catch (e) {}
    if (master) master.gain.setTargetAtTime(v ? 0 : 1, ctx.currentTime, .08);
  }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
  return { start, music, sfx, mute, get muted() { return muted; }, get state() { return { ctx: ctx && ctx.state, cur: cur && cur.name }; } };
})();
