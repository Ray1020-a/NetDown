"""《訊號消失的三十二天》配樂與音效。只用真實錄音取樣，沒有振盪器或噪音產生器。
用法：python score.py <tide|still|neighbors|splice|sfx> <freesound_mp3_dir> <out_dir>
工具函式的做法參考 YC815/real-sample-score（MIT）。"""
import sys, glob, subprocess, json, zlib
from pathlib import Path
import numpy as np, soundfile as sf, librosa, pyloudnorm as pyln
from scipy import signal
SR = 48000
GB = Path("/Library/Application Support/GarageBand/Instrument Library/Sampler/Sampler Files")
AL = Path("/Library/Application Support/Logic/Alchemy Samples/Keys/Electric Pianos/EPiano Mrk II")
IR = Path("/Library/Audio/Impulse Responses/Apple")
WHAT, FS, OUT = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
rng = np.random.default_rng(zlib.crc32(WHAT.encode()))
used, pitch_log = set(), []

def rd(p):
    x, sr = sf.read(str(p), always_2d=True, dtype="float32"); x = x.mean(1)
    return librosa.resample(x, orig_sr=sr, target_sr=SR) if sr != SR else x
_fs = {}
def fs(i):
    if i not in _fs:
        _fs[i] = rd(glob.glob(str(FS / f"*_{i}.mp3"))[0]); used.add(f"freesound {i}")
    return _fs[i]
def nrm(x, p=1.0): return x * (p / (np.abs(x).max() + 1e-9))
def fade(x, a=.002, r=.05):
    x = x.copy(); na, nr = min(int(a*SR), len(x)), min(int(r*SR), len(x))
    x[:na] *= np.linspace(0, 1, na); x[len(x)-nr:] *= np.linspace(1, 0, nr)**1.6; return x
def flt(x, kind, fc, o=2): return signal.sosfilt(signal.butter(o, fc, kind, fs=SR, output="sos"), x, axis=0).astype(np.float32)
def shift(x, st):
    n = int(len(x) / 2**(st/12)); return np.interp(np.arange(n) * 2**(st/12), np.arange(len(x)), x).astype(np.float32)
def coarse(x, lo, hi):
    """諧波疊加法估音高（MIDI）。單用 yin 會把低音撥弦判錯 5 或 12 個半音，所以先用這個定位。"""
    g = x[int(.08*SR): int(.9*SR)]; S = np.abs(np.fft.rfft(g*np.hanning(len(g)), 2*SR)); m = lambda f: 12*np.log2(f/440)+69
    q = np.arange(m(lo), m(hi), .1); h = np.arange(1, 9)
    return float(q[np.argmax([(S[np.minimum(np.rint(2*440*2**((k-69)/12)*h).astype(int), len(S)-1)]**.5/h**.6).sum() for k in q])])
def f0(x, lo=40, hi=1400):
    c = 440*2**((coarse(x, lo, hi)-69)/12); lo, hi = c*.89, c*1.12
    pk = int(np.argmax(np.abs(x[:SR//2]))); s = x[pk+int(.05*SR): pk+int(.55*SR)]
    if len(s) < 8192: s = np.pad(s, (0, 8192-len(s)))
    return 12*np.log2(float(np.median(librosa.yin(s, fmin=lo, fmax=hi, sr=SR, frame_length=8192)))/440)+69

BANKS = {  # 名稱: (檔案, yin 下限, 上限)
    "ep": (sorted(AL.glob("*.wav")), 40, 900),
    "sax": (sorted((GB/"Alto Sax").glob("*")), 100, 1000),
    "str": (sorted((GB/"String Ensemble").glob("*f7a*"))+sorted((GB/"String Ensemble").glob("*n7a*")), 60, 1100),
    "horn": (sorted((GB/"French Horns/French Horns_nA_sus_mf").glob("*.wav")), 80, 900),
    "bass": (sorted((GB/"Upright Jazz Bass").glob("*")), 30, 300),
}
_bank = {}
def bank(k):
    if k in _bank: return _bank[k]
    out = []
    if k == "kal":  # 卡林巴：Freesound CC0，onset 切片後實測
        x = fs(683952)
        for t in (1.26, 2.45, 3.72, 4.96):
            s = x[int((t-.01)*SR): int((t+1.15)*SR)]; out.append((f0(s), nrm(s), "683952"))
        for i in (659909, 331047):
            s = fs(i); a = int(np.argmax(np.abs(s) > .1*np.abs(s).max())); out.append((f0(s[a:]), nrm(s[max(0, a-60):]), str(i)))
    else:
        files, lo, hi = BANKS[k]
        for f in files[:26]:
            if f.name.startswith("05n7a"): continue  # 實測與音名差一個八度，不用
            try: x = rd(f)
            except Exception: continue
            a = int(np.argmax(np.abs(x) > .02*np.abs(x).max())); x = x[max(0, a-48): a+7*SR]
            if len(x) < .8*SR: continue
            out.append((f0(x, lo, hi), nrm(x), f.name))
    _bank[k] = out; return out
def note(k, m, dur, vel=1., a=.002, r=.25):
    b = sorted(bank(k), key=lambda e: abs(e[0]-m)); e = b[0] if len(b) < 2 or abs(b[1][0]-m) > abs(b[0][0]-m)+.8 or rng.random() < .6 else b[1]
    used.add(f"{k}:{e[2]}"); x = shift(e[1], m-e[0]); n = int((dur+r)*SR)
    if len(x) < n and k in ("str", "horn"):  # 長音：交叉淡化延長
        body = x[int(.5*len(x)): int(.9*len(x))]; cf = int(.15*SR)
        while len(x) < n:
            x = x[:int(len(x)*.95)] if len(x) < 7*SR else x
            t = np.linspace(0, 1, cf); x = np.concatenate([x[:-cf], x[-cf:]*np.sqrt(1-t)+body[:cf]*np.sqrt(t), body[cf:]])
    if len(pitch_log) < 400: pitch_log.append((k, m, x[:SR]))
    return fade(x[:n], a, r)*vel

class Mix:
    """環狀混音：尾音繞回開頭，循環點天然無縫。"""
    def __init__(s, bpm, bars, beats=4):
        s.b = 60/bpm; s.L = int(round(bars*beats*s.b*SR)); s.bus = {}; s.on = []; s.beats = beats
    def put(s, bus, beat, x, pan=0., hum=.012):
        off = rng.normal(0, hum) if hum else 0; s.on.append(off)
        i = int((beat*s.b+off)*SR); g = np.array([np.cos((pan+1)*np.pi/4), np.sin((pan+1)*np.pi/4)])*1.25
        y = s.bus.setdefault(bus, np.zeros((s.L, 2), np.float32)); idx = (np.arange(len(x))+i) % s.L
        np.add.at(y, idx, (x[:, None]*g).astype(np.float32))
    def out(s, gains, ir, wet, lufs=-18.):
        h, sr = sf.read(str(IR/ir), always_2d=True); used.add("IR:"+ir); h = librosa.resample(h.T, orig_sr=sr, target_sr=SR).T
        h = h if h.shape[1] == 2 else np.repeat(h, 2, 1); h = flt(h.astype(np.float32), "highpass", 180); h /= np.sqrt((h**2).sum(0).max())
        hh = np.zeros((s.L, 2)); 
        for a in range(0, len(h), s.L): hh[:len(h[a:a+s.L])] += h[a:a+s.L]
        dry = sum(g*s.bus[k] for k, g in gains.items() if k in s.bus); w = sum(wet.get(k, 0)*g*s.bus[k] for k, g in gains.items() if k in s.bus)
        y = dry + np.fft.irfft(np.fft.rfft(w, axis=0)*np.fft.rfft(hh, axis=0), s.L, axis=0)
        y3 = flt(np.vstack([y, y, y]).astype(np.float32), "highpass", 32)[s.L:2*s.L]
        y3 = y3*10**((lufs-pyln.Meter(SR).integrated_loudness(y3))/20)
        for _ in range(2): y3 = np.where(np.abs(y3) > .6, np.sign(y3)*(.6+.25*np.tanh((np.abs(y3)-.6)/.25)), y3)
        return y3
def hit(i, t0=0., d=.5, vel=1., st=0., r=.08):
    x = fs(i); s = x[int(t0*SR): int((t0+d)*SR)]; a = int(np.argmax(np.abs(s) > .15*np.abs(s).max())); return fade(shift(nrm(s[max(0, a-40):]), st), .001, r)*vel
def bed(m, i, bus, t0, vel, a=1.5):
    x = fs(i)[int(t0*SR):]; n = m.L+int(a*SR); x = np.tile(x, int(np.ceil(n/len(x))))[:n]; x = nrm(x); k = int(a*SR); t = np.linspace(0, 1, k)
    x[:k] *= np.sqrt(t); x[-k:] *= np.sqrt(1-t); m.put(bus, 0, x*vel, 0, 0)
v = lambda b: b*rng.uniform(.85, 1.12)
MOT = [(0, 69), (.75, 74), (1.5, 76), (3, 79)]  # A D E G「訊號」

def tide():
    m = Mix(84, 16); bed(m, 819474, "sea", 4, .5)
    ch = [(38, [57, 62, 64, 66]), (38, [57, 62, 64, 69]), (36, [55, 60, 64, 67]), (43, [55, 59, 62, 69])]*4
    for b, (root, c) in enumerate(ch):
        if b >= 2: m.put("ep", b*4, note("ep", c[0], 3.2, v(.4)), -.2); [m.put("ep", b*4+.04*j, note("ep", x, 2.6, v(.34)), .15*j-.2) for j, x in enumerate(c[1:], 1)]
        if b >= 4: m.put("bass", b*4, note("bass", root, 1.6, v(.8))); m.put("bass", b*4+2.5, note("bass", root+(7 if b % 2 else 0), .8, v(.5)))
        if 8 <= b < 15:
            for q in (1, 3): m.put("perc", b*4+q, hit(742356, vel=v(.32), st=rng.uniform(-2, 1)), .3)
            m.put("perc", b*4+2.5, hit(506913, vel=v(.14)), -.5)
        if b % 4 == 0: m.put("str", b*4, note("str", 57, 15*m.b, .22, .9, 1.4), .3)
    for b in (0, 4, 8, 12):
        for i, (t, p) in enumerate(MOT):
            p2 = p-12 if b in (0, 12) else p-12+(3 if (b == 8 and i == 3) else 0); m.put("kal", b*4+t, note("kal", p2, 1.6, v(.7)), .1)
        for t, p in [(9, 62), (10, 64), (10.75, 57)]: m.put("kal", b*4+t, note("kal", p, 1.4, v(.45)), -.25)
    m.put("sea", 30, hit(822501, 6, 4, .25, r=1.5), .6)
    return m, m.out({"sea": .16, "ep": .8, "bass": .8, "perc": .8, "str": .7, "kal": 1.}, "01 Large Spaces/01 Rooms/1.8s_Large & Brite.SDIR", {"ep": .25, "kal": .5, "perc": .3, "str": .3})
def still():
    m = Mix(66, 12); bed(m, 625094, "radio", 2, .3); bed(m, 819474, "sea", 20, .4)
    for b in range(0, 12, 4): m.put("str", b*4, note("str", 50, 15.6*m.b, .5, 1.2, 1.6)); m.put("bass", b*4, note("bass", 38, 3, .55))
    for b, up in enumerate([57, 60, 58, 55, 57, 62]): m.put("str", b*8+1, note("str", up, 6.5*m.b, .3, 1.4, 1.6), .35-.12*b)
    for b, c in [(2, (53, 57, 64)), (4, (53, 58, 62)), (6, (52, 57, 62)), (8, (53, 57, 64)), (10, (50, 55, 60))]: [m.put("ep", b*4+.05*j, note("ep", x, 3.4, v(.3)), .2*j-.2) for j, x in enumerate(c)]
    for b, k in [(1, 2), (5, 3), (9, 2)]:  # 動機被截斷：訊號送不出去
        for t, p in MOT[:k]: m.put("kal", b*4+t*1.3, note("kal", p-12, 1.6, v(.55)), -.1)
    for b in (3, 7, 11):
        for j, t in enumerate((0, .25, .5, 1.25, 1.5, 2.25)): m.put("morse", b*4+t, hit(842480, vel=v(.3), st=-3 if j % 3 else 0), .55, .004)
    m.put("wood", 22, hit(113361, 0, 4.5, .35, -2, 1.2), -.6); m.put("wood", 46, hit(822501, 14, 4, .3, 0, 1.5), .6)
    return m, m.out({"radio": .1, "sea": .1, "str": .8, "bass": .7, "ep": .7, "kal": .9, "morse": .5, "wood": .4}, "01 Large Spaces/02 Halls/06.6s Botta Church-OST.SDIR", {"str": .35, "ep": .5, "kal": .7, "morse": .4, "wood": .5}, -20)
def neighbors():
    m = Mix(96, 16); P = [(43, (59, 62, 66)), (40, (59, 62, 67)), (36, (60, 64, 67)), (38, (57, 60, 66))]
    for b in range(16):
        root, c = P[b % 4]; full = b >= 4
        for t, p, d in [(0, root, 1.1), (1.5, root+7, .4), (2.5, root+(12 if b % 2 else 7), .5), (3.5, root-1 if b % 4 == 0 else root+2, .3)]: m.put("bass", b*4+t, note("bass", p, d, v(.8), r=.08))
        for t in ((.5, 2) if b % 2 else (0, 1.5, 3)): [m.put("ep", b*4+t, note("ep", x, .45, v(.3), r=.12), -.3+.2*j) for j, x in enumerate(c)]
        for t in (0, 2.5): m.put("kick", b*4+t, hit(674811, (.55, 1.69, 2.85)[b % 3]-.02, .35, v(.75)), 0, .006)
        for t in (1, 3): m.put("perc", b*4+t, hit(742356, vel=v(.6), st=rng.uniform(-1, 1)), .15)
        if full:
            for t in np.arange(0, 4, .5): m.put("perc", b*4+t+(.06 if t % 1 else 0), hit(448155, vel=v(.3 if t % 1 else .16)), .45)
        if 4 <= b < 12: m.put("perc", b*4+1.75, hit(506913, vel=v(.22), st=-2), -.5); m.put("perc", b*4+3.5, hit(416288, d=.4, vel=v(.16)), -.55)
        if b in (7, 11): m.put("perc", b*4+3.75, hit(352295, vel=.25), .4)
    for b in (0, 8): [m.put("kal", b*4+t, note("kal", p-7, 1.2, v(.6)), .2) for t, p in MOT]
    sax = [(16, 67, 1), (17, 69, .5), (17.5, 71, 1.4), (20, 71, .7), (21, 69, .5), (21.5, 67, 1.6), (24, 64, 1), (25, 67, .5), (25.5, 69, 1.8), (28, 66, 2.4),
           (40, 71, .5), (40.5, 74, 1.2), (42, 71, .8), (44, 67, .5), (44.5, 69, .5), (45, 71, 1.6), (48, 72, 1), (49, 71, .5), (49.5, 67, 1.6), (52, 69, 2.6)]
    for t, p, d in sax: m.put("sax", t, note("sax", p-(12 if p > 74 else 0), d*m.b, v(.5), .012, .12), -.12)
    return m, m.out({"bass": .85, "ep": .75, "kick": .8, "perc": .8, "kal": .8, "sax": .62}, "03 Small Spaces/07 Indoor Spaces/0.8s_Empty Dining Room.SDIR", {"ep": .3, "perc": .3, "sax": .45, "kal": .4, "kick": .1}, -18)
def splice():
    m = Mix(80, 16); bed(m, 819474, "sea", 30, .4)
    P = [(38, (57, 62, 67)), (38, (57, 62, 66)), (43, (59, 62, 69)), (45, (57, 62, 64)), (47, (57, 62, 66)), (43, (59, 62, 67)), (40, (55, 59, 66)), (45, (57, 62, 64)),
         (38, (57, 62, 66)), (42, (57, 61, 69)), (43, (59, 62, 69)), (45, (61, 64, 69)), (46, (58, 62, 65)), (48, (60, 64, 67)), (38, (57, 64, 69)), (38, (57, 62, 67))]
    for b, (root, c) in enumerate(P):
        [m.put("ep", b*4+.05*j, note("ep", x, 2.8, v(.24 if b < 4 else .36)), .2*j-.2) for j, x in enumerate(c)]; m.put("bass", b*4, note("bass", root, 2.2, v(.8)))
        if 4 <= b < 14: [m.put("str", b*4, note("str", x, 3.7*m.b, .3 if b < 8 else .42, .35, .7), .5*j-.4) for j, x in enumerate((c[0], c[2]))]
        if 8 <= b < 14:
            m.put("horn", b*4, note("horn", c[1], 3.4*m.b, .4, .2, .6), -.3)
            m.put("kick", b*4, hit(674811, .53, .4, v(.7))); m.put("kick", b*4+2.5, hit(674811, 2.83, .4, v(.5)))
            [m.put("perc", b*4+t, hit(448155, vel=v(.22)), .4) for t in np.arange(.5, 4, 1)]; m.put("perc", b*4+2, hit(742356, vel=v(.4)), .1)
    for b in (0, 4): [m.put("kal", b*4+t, note("kal", p-12, 1.6, v(.5)), .1) for t, p in MOT]
    for t, p in [(0, 69), (.75, 74), (1.5, 76), (3, 78), (5, 76), (6, 74), (8, 71), (8.75, 74), (9.5, 76), (11, 81), (13, 78), (14, 76), (16, 77), (18, 74), (20, 76), (22, 72)]: m.put("kal", 32+t, note("kal", p, 1.6, v(.7)), .1); m.put("ep", 32+t, note("ep", p, 1.2, v(.26)), -.1)
    for t, p in [(24, 69), (24.75, 74), (25.5, 76), (27, 78)]: m.put("kal", 32+t, note("kal", p-12, 1.8, v(.6)), .1)
    return m, m.out({"sea": .1, "ep": .8, "bass": .8, "str": .62, "horn": .5, "kick": .7, "perc": .7, "kal": .9}, "01 Large Spaces/01 Rooms/2.7s_Big Chamber.SDIR", {"ep": .3, "kal": .5, "str": .35, "horn": .4, "perc": .3}, -17)

def spec_err(x, p):
    c = coarse(x, 440*2**((p-69-13)/12), 440*2**((p-69+13)/12))
    if abs(c-p) > .7: return abs(c-p)*100
    g = x[int(.08*SR): int(.9*SR)]; NF = 8*SR; S = np.abs(np.fft.rfft(g*np.hanning(len(g)), NF)); ds, ws = [], []
    for h in (1, 2, 3):
        f = 440*2**((p-69)/12)*h; a, b = int(f*.96*8), int(f*1.04*8)+1; j = a+int(np.argmax(S[a:b])); ds.append(1200*np.log2(j/8/f)); ws.append(S[j])
    return abs(float(np.average(ds, weights=ws)))

def mp3(y, name, br):
    w = OUT/f"{name}.wav"; sf.write(w, y, SR); subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", w, "-b:a", br, "-map_metadata", "-1", OUT/f"{name}.mp3"], check=True); w.unlink()
OUT.mkdir(parents=True, exist_ok=True)
if WHAT == "sfx":
    k = lambda p, t, g=.8: (int(t*SR), note("kal", p, .7, g))
    def lay(*xs): n = max(o+len(x) for o, x in xs); y = np.zeros(n); [y.__setitem__(slice(o, o+len(x)), y[o:o+len(x)]+x) for o, x in xs]; return y
    S = {"tap": hit(690300, d=.18), "pop": hit(506913, d=.4), "good": lay(k(69, 0), k(74, .1), k(76, .2)), "bad": lay((0, hit(674811, .53, .4, .9, -3)), (int(.12*SR), hit(674811, 1.67, .4, .7, -5))),
         "msg": lay(k(76, 0, .7), k(79, .07, .6)), "paper": hit(353125, d=1.), "radio": hit(652594, 5, 2.2, r=.6), "splash": hit(867456, d=1.1), "horn": hit(882934, 0, 5, r=1.5), "cut": lay((0, hit(487840, d=1.2, st=-7)), (int(.05*SR), hit(625094, 3, .9, .3, r=.6))), "clamp": hit(842480, d=.29)}
    for n, x in S.items(): mp3(nrm(np.asarray(x), .5), "sfx-"+n, "64k")
else:
    m, y = globals()[WHAT](); PAD = int(.25*SR)  # 前後各多 0.25 秒：播放端用 loopStart/loopEnd，避開 MP3 編碼器補白
    mp3(np.vstack([y[-PAD:], y, y[:PAD]]), WHAT, "112k"); mt = pyln.Meter(SR); tp = np.abs(signal.resample_poly(y, 4, 1, axis=0)).max()
    err = []
    for k, p, x in pitch_log[::5]:  # 獨立於 yin 的驗證：粗音高抓八度／五度錯，泛音峰值抓音分
        if len(np.flatnonzero(np.abs(x) > .01*np.abs(x).max())) > .5*SR: err.append((spec_err(x, p), k, p))
    n = 16; e = [round(20*np.log10(np.sqrt((s**2).mean())+1e-9), 1) for s in np.array_split(y, n)]
    print(json.dumps({"track": WHAT, "loop_sec": round(m.L/SR, 4), "lufs": round(mt.integrated_loudness(y), 1), "true_peak_db": round(20*np.log10(tp), 1), "humanize_ms": round(float(np.std(m.on))*1000, 1),
        "pitch_err_cents_median": round(float(np.median([a[0] for a in err])), 1), "pitch_worst": [(round(a, 1), k, p) for a, k, p in sorted(err, reverse=True)[:4]], "loop_seam_jump": round(float(np.abs(y[0]-y[-1]).max()), 4), "rms_16": e}, ensure_ascii=False))
print("USED", json.dumps(sorted(used), ensure_ascii=False))
