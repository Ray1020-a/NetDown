/* 所有插圖都在這裡用程式畫成 SVG，沒有外部圖檔。 */
window.ND = window.ND || {};
ND.art = (() => {
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const SKY = {
    dusk: ['#f7b38a', '#f9d7a6', '#de7f63', '#2f8c8c', '#1d6a70'],
    night: ['#1b2f4e', '#3b5a78', '#22405c', '#15505c', '#0e3a47'],
    dark: ['#101d33', '#1c3148', '#16293f', '#0c3340', '#08242f'],
    dawn: ['#f3a99b', '#fbe0b4', '#8d7f9b', '#4e9d9e', '#2b7a80'],
    day: ['#8fd0d6', '#d9f0e4', '#5f9f8c', '#2f9a9b', '#1f7d84'],
    grey: ['#8fa6ad', '#c9d5d1', '#6d868a', '#4d8288', '#356a72']
  };
  let uid = 0;
  /* 小鎮：水塔、鐵皮加蓋、招牌，和一戶一戶的燈 */
  function town(t, lit, seed = 11, y = 300) {
    const r = rnd(seed), dark = t === 'night' || t === 'dark';
    const wall = dark ? ['#2c4a5e', '#37566a', '#294456', '#40586a', '#334a63'] : ['#f2e3c6', '#e9b99a', '#cfe0d6', '#f6d28b', '#d9a38f'];
    const roof = dark ? ['#1d3444', '#5a3a3c', '#24505a'] : ['#c9573a', '#2f7f86', '#8a5a4a'];
    let o = '', x = -14;
    while (x < 540) {
      const w = 34 + r() * 34, h = 44 + r() * 78, c = wall[r() * wall.length | 0], rf = roof[r() * roof.length | 0], top = y - h;
      o += `<rect x="${x}" y="${top}" width="${w}" height="${h + 20}" fill="${c}"/>`;
      if (r() < .45) o += `<path d="M${x - 3} ${top}L${x + w * .5} ${top - 14}L${x + w + 3} ${top}Z" fill="${rf}"/>`;
      else {
        o += `<rect x="${x - 2}" y="${top - 4}" width="${w + 4}" height="5" fill="${rf}"/>`;
        if (r() < .7) o += `<g fill="${dark ? '#7f97a3' : '#b9c6c6'}"><rect x="${x + w * .55}" y="${top - 21}" width="13" height="13" rx="3"/><path d="M${x + w * .55 + 2} ${top - 8}v5M${x + w * .55 + 11} ${top - 8}v5" stroke="${dark ? '#7f97a3' : '#b9c6c6'}" stroke-width="2"/></g>`;
      }
      for (let yy = top + 11; yy < y - 14; yy += 19) for (let xx = x + 7; xx < x + w - 11; xx += 15) {
        const on = r() < lit;
        o += `<rect x="${xx}" y="${yy}" width="9" height="11" rx="1" fill="${on ? '#ffd36b' : dark ? '#1a3040' : '#5d8790'}"${on && dark ? ' class="lit"' : ''}/>`;
      }
      if (r() < .25) o += `<rect x="${x + w - 5}" y="${top + 10}" width="8" height="26" rx="1" fill="#e2543a"/>`;
      x += w + 1;
    }
    return o + `<path d="M-10 ${y + 4}H560l26 22H-10Z" fill="${dark ? '#24394a' : '#b6a58c'}"/><path d="M-10 ${y + 26}H586v9H-10Z" fill="${dark ? '#182a38' : '#8f7f6b'}"/>`;
  }
  const light = (on, x = 700, y = 262) => `<g transform="translate(${x} ${y})"><path d="M-46 62q46-26 96 0Z" fill="#35525a"/><path d="M-10 46L-6-34H6l4 80Z" fill="#fff4e2"/><path d="M-8.400 14L-7.200-8H7.200L8.400 14Z" fill="#e2543a"/><rect x="-9" y="-46" width="18" height="13" rx="2" fill="${on ? '#ffd36b' : '#46606a'}"/><path d="M-11-46L0-57 11-46Z" fill="#c9573a"/>${on ? '<path class="beam" d="M-6-40L-420-92V6Z" fill="#ffe7a3" opacity=".2"/>' : ''}</g>`;
  const ship = (x, y, s = 1) => `<g class="bob"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-112 0H118L96 40H-92Z" fill="#e2543a"/><path d="M-98 24H105L96 40H-92Z" fill="#8f2f24"/><rect x="28" y="-48" width="58" height="48" fill="#fff4e2"/><rect x="36" y="-66" width="40" height="20" fill="#fff4e2"/><g fill="#2f7f86"><rect x="40" y="-61" width="9" height="9"/><rect x="53" y="-61" width="9" height="9"/><rect x="66" y="-61" width="7" height="9"/><circle cx="42" cy="-26" r="5"/><circle cx="58" cy="-26" r="5"/><circle cx="74" cy="-26" r="5"/></g><circle cx="-44" cy="-20" r="25" fill="#24505a"/><circle cx="-44" cy="-20" r="17" fill="none" stroke="#ff8a4c" stroke-width="7"/><circle cx="-44" cy="-20" r="5" fill="#fff4e2"/><path d="M-104 0V-26L-122-34" stroke="#fff4e2" stroke-width="6" fill="none"/><path d="M57-66V-98M57-90L78-66" stroke="#fff4e2" stroke-width="3"/><circle cx="57" cy="-99" r="4" fill="#ffd36b"/></g></g>`;
  const mast = (x, y, on) => `<g transform="translate(${x} ${y})" stroke="#dfe9e4" stroke-width="3" fill="none"><path d="M-13 0L0-104 13 0M-10-24H10M-7-50H7M-10-24L7-50M10-24L-7-50"/><circle cx="0" cy="-86" r="10" fill="#fff4e2" stroke="#35525a"/>${on ? '<g class="wave" stroke="#ffd36b"><path d="M20-100q12 14 0 28"/><path d="M32-108q19 22 0 44"/></g>' : ''}</g>`;
  function scene(kind, o = {}) {
    const S = {
      night: ['night', .55], outage: ['grey', .05], blackout: ['dark', .035], day: ['day', .1], dusk: ['dusk', .3], board: ['day', .05], hall: ['dusk', .3], repair: ['dawn', .15], home: ['dusk', .5], end: ['night', .85], temple: ['dusk', .1]
    }[kind] || ['day', .1];
    const t = o.time || S[0], [a, b, hill, sea, deep] = SKY[t], id = 'g' + (++uid), dark = t === 'night' || t === 'dark', r = rnd(7);
    let sky = '';
    if (dark) { for (let i = 0; i < 60; i++) sky += `<circle cx="${r() * 800}" cy="${r() * 180}" r="${.6 + r() * (t === 'dark' ? 1.700 : 1.100)}" fill="#fff" opacity="${(.3 + r() * .6).toFixed(2)}"/>`; sky += '<path d="M650 46a30 30 0 1 0 26 44a24 24 0 0 1-26-44Z" fill="#ffeec2"/>'; }
    else if (t !== 'grey') sky += `<circle cx="${t === 'dawn' ? 560 : 610}" cy="${t === 'day' ? 70 : 214}" r="40" fill="${t === 'day' ? '#fff3c4' : '#ffe9b0'}"/>`;
    else sky += '<g fill="#dfe6e2" opacity=".75"><path d="M80 80q20-32 56-16q30-28 60 2q38-4 36 22H70Z"/><path d="M480 60q22-26 50-10q34-20 56 8q30 0 28 18H470Z"/></g>';
    let mid = `<path d="M0 262L70 176 130 214 214 122 300 206 372 156 470 236 560 204 640 262Z" fill="${hill}"/><path d="M0 280L90 220 180 256 280 196 400 258 520 238 620 282H0Z" fill="${hill}" opacity=".6"/>`;
    let waves = ''; for (let i = 0; i < 16; i++) { const x = r() * 760, y = 292 + r() * 140; waves += `<path d="M${x} ${y}q9-6 18 0t18 0" stroke="#fff" opacity="${dark ? .16 : .34}" stroke-width="2.500" fill="none"/>`; }
    let front = town(t, o.lit ?? S[1]);
    let fg = '', lamp = '';
    if (kind === 'repair') { front = ''; fg = `<path d="M-10 262q60-10 130 4t120 14H-10Z" fill="#5c7b72"/>` + ship(420, 300, 1.25) + `<path d="M284 262C230 330 250 420 180 452" stroke="#ff8a4c" stroke-width="5" fill="none"/>`; }
    else { lamp = light(kind === 'end' || kind === 'home' || kind === 'night'); }
    if (kind === 'hall' || kind === 'end') fg += mast(250, 214, true);
    if (kind === 'home') fg += ship(640, 392, .5);
    if (kind === 'board') fg = `<g transform="translate(400 214)"><path d="M-172 96V210M172 96V210" stroke="#6d4a3a" stroke-width="14"/><rect x="-206" y="-136" width="412" height="246" rx="6" fill="#8a5a4a"/><rect x="-192" y="-122" width="384" height="218" fill="#d9a86f"/>${[[-160, -100, '#fff4e2', -4], [-52, -106, '#ffe08a', 3], [62, -98, '#cfe8df', -2], [-148, 4, '#ffd0bf', 2], [-30, 0, '#fff4e2', -3], [88, 6, '#ffe08a', 4]].map(([x, y, c, k]) => `<g transform="translate(${x} ${y}) rotate(${k})"><rect width="84" height="78" fill="${c}"/><path d="M10 22H72M10 36H64M10 50H70" stroke="#5a6a6a" stroke-width="4" opacity=".55"/><circle cx="42" cy="6" r="5" fill="#e2543a"/></g>`).join('')}</g>`;
    if (kind === 'temple') {
      const sit = (x, c, h, k = '#eec3a0') => `<g transform="translate(${x} 372)"><rect x="-13" y="6" width="26" height="5" fill="#8a5a4a"/><path d="M-10 10v14M10 10v14" stroke="#8a5a4a" stroke-width="3"/><path d="M-13 8q0-32 13-32t13 32Z" fill="${c}"/><circle cy="-32" r="11" fill="${k}"/><path d="M-12-32a12 12 0 0 1 24 0q-12-8-24 0Z" fill="${h}"/></g>`;
      fg = `<g transform="translate(0 -58)"><path d="M-10 336H810V520H-10Z" fill="#c69a6c"/><g transform="translate(492 240) scale(.86)"><rect x="-90" y="0" width="180" height="116" fill="#d2482f"/><path d="M-124 4q46-6 60-40H64q14 34 60 40Z" fill="#d98a2b"/><path d="M-70-36q70-24 140 0" stroke="#2f7f86" stroke-width="9" fill="none"/><rect x="-24" y="30" width="48" height="86" fill="#5a2320"/><g fill="#ffd36b"><circle cx="-54" cy="38" r="11"/><circle cx="54" cy="38" r="11"/></g></g><g transform="translate(322 250)"><path d="M-8 100q-6-50 6-108l20 2q-6 60 8 106Z" fill="#6d4a3a"/><g fill="#2f7a62"><circle cx="-54" cy="-44" r="48"/><circle cx="6" cy="-84" r="58"/><circle cx="62" cy="-46" r="46"/><circle cx="6" cy="-32" r="44"/></g><g stroke="#4a6b50" stroke-width="3"><path d="M-40-4V36M-22 4V44M40 2V40M58-8V30"/></g></g>${sit(306, '#2f7f86', '#22303a')}${sit(350, '#a8456a', '#e4e4de')}${sit(446, '#5a7d4e', '#e2543a', '#dba67c')}${sit(490, '#ffb52e', '#2b2430')}<g transform="translate(398 374)"><rect x="-20" y="4" width="40" height="20" fill="#8a5a4a"/><rect x="-17" y="-16" width="34" height="20" rx="3" fill="#24505a"/><circle cx="-7" cy="-6" r="6" fill="#ffd36b"/><path d="M4-10h9M4-4h9M12-16L22-34" stroke="#fff4e2" stroke-width="2.500"/><g class="wave" fill="none" stroke="#fff4e2" stroke-width="3"><path d="M-26-20q-8 10 0 22M27-14q8 8 0 18"/></g></g></g>`;
    }
    if (kind === 'temple') front = '';
    const top = kind === 'home' ? 190 : 0;
    return `<svg viewBox="0 ${-top} 800 ${450 + top}" preserveAspectRatio="xMidY${top ? 'Max' : 'Mid'} slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sea}"/><stop offset="1" stop-color="${deep}"/></linearGradient></defs><rect y="${-top}" width="800" height="${300 + top}" fill="url(#${id})"/>${sky}${mid}<rect y="262" width="800" height="190" fill="url(#${id}s)"/>${waves}${lamp}${front}${fg}</svg>`;
  }
  /* 角色半身像 */
  const P = {
    ama: { skin: '#eec3a0', hair: '#d8d8d2', cloth: '#a8456a', h: '<path d="M20 48q-4-34 30-34t30 34q-8-18-30-18T20 48Z"/><circle cx="50" cy="13" r="11"/>', x: '<path d="M35 50q5-4 10 0M55 50q5-4 10 0" stroke="#5a3a30" stroke-width="2.500" fill="none"/><path d="M30 95l8-10 8 10 8-10 8 10 8-10" stroke="#ffd36b" stroke-width="3" fill="none"/>', eyes: 0 },
    sis: { skin: '#f3cba8', hair: '#4a2f2b', cloth: '#ff8a4c', h: '<path d="M18 84V44q0-32 32-32t32 32V84H70V44Q48 44 40 30 36 44 30 46V84Z"/>', x: '' },
    zhe: { skin: '#e3b088', hair: '#22303a', cloth: '#2f7f86', h: '<path d="M22 46q-4-30 12-30l4-8 8 6 8-9 5 10q22 0 19 31l-8-12H30Z"/>', x: '<g fill="none" stroke="#22303a" stroke-width="2.500"><circle cx="40" cy="51" r="8"/><circle cx="60" cy="51" r="8"/><path d="M48 51h4"/></g>' },
    fu: { skin: '#dba67c', hair: '#8b9094', cloth: '#5a7d4e', h: '<path d="M22 50q-3-14 4-20l2 18ZM78 50q3-14-4-20l-2 18Z"/><path d="M20 32q30-26 60 0l6 4H14Z" fill="#e2543a"/>', x: '<path d="M40 63q10-7 20 0" stroke="#8b9094" stroke-width="4" fill="none"/>' },
    wen: { skin: '#f0c29c', hair: '#2b2430', cloth: '#ffb52e', h: '<path d="M20 60V42q2-26 30-26t30 26V60l-8 4V46q-22-2-28-14-6 12-16 14V64Z"/><path d="M18 30q6-22 32-22t32 22Z" fill="#fff4e2"/><rect x="14" y="28" width="72" height="6" rx="3" fill="#dfe9e4"/>', x: '<path d="M30 80V100M70 80V100" stroke="#fff" stroke-width="7"/>' },
    li: { skin: '#e6b58f', hair: '#33383c', cloth: '#46606a', h: '<path d="M22 44q0-28 28-28t28 28q-6-14-18-14-16 4-30 0-6 4-8 14Z"/>', x: '<path d="M44 78l6 6 6-6 3 22H41Z" fill="#e2543a"/><path d="M38 44l9 2M62 44l-9 2" stroke="#33383c" stroke-width="3"/>' },
    ma: { skin: '#efc19c', hair: '#3b2a28', cloth: '#7fc4bd', h: '<path d="M22 56V42q2-28 28-28t28 28V56l-6-14q-20 0-26-12-6 10-18 12Z"/><circle cx="78" cy="30" r="10"/>', x: '<path d="M46 86h8M50 82v8" stroke="#fff" stroke-width="4"/>' }
  };
  const NAME = { ama: '阿嬤', sis: '姊姊', zhe: '阿哲', fu: '福伯', wen: '雅文', li: '里長', ma: '媽媽' };
  const face = k => { const p = P[k]; return p ? `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M10 104q2-30 40-30t40 30Z" fill="${p.cloth}"/><rect x="42" y="62" width="16" height="18" fill="${p.skin}"/><ellipse cx="50" cy="48" rx="26" ry="27" fill="${p.skin}"/>${p.eyes === 0 ? '' : '<circle cx="40" cy="51" r="3" fill="#2b2430"/><circle cx="60" cy="51" r="3" fill="#2b2430"/>'}<path d="M43 63q7 5 14 0" stroke="#a4563f" stroke-width="2.500" fill="none" stroke-linecap="round"/><g fill="#e2806a" opacity=".45"><circle cx="33" cy="59" r="4"/><circle cx="67" cy="59" r="4"/></g><g fill="${p.hair}">${p.h}</g>${p.x}</svg>` : ''; };
  return { scene, face, NAME, ship };
})();
