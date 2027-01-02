// Full-bleed 800x450 artwork for the GTA 6 records cover: a sports car driving
// into a Miami-style sunset. Original drawing, not based on any game artwork.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const n = v => +v.toFixed(1);

// One palm crown drawn around (0,0): curved spines with pointed leaflets on both sides
function crown(fronds, leaflets) {
  let d = '';
  fronds.forEach(([deg, len, droop]) => {
    const a = (deg * Math.PI) / 180;
    const ex = Math.cos(a) * len, ey = -Math.sin(a) * len + droop;
    const cx = Math.cos(a) * len * 0.55, cy = -Math.sin(a) * len * 0.95 - len * 0.12;
    const at = t => [2 * (1 - t) * t * cx + t * t * ex, 2 * (1 - t) * t * cy + t * t * ey];
    for (let i = 1; i <= leaflets; i++) {
      const t = i / (leaflets + 0.5);
      const [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.07));
      const dir = Math.atan2(y2 - y, x2 - x);
      const size = len * 0.3 * Math.sin(Math.PI * (0.18 + t * 0.74));
      [-1, 1].forEach(s => {
        const la = dir + s * 0.85;
        const sag = size * 0.32;
        const tip = `${n(x + Math.cos(la) * size)} ${n(y + Math.sin(la) * size + sag)}`;
        // Same winding on both sides, otherwise overlapping leaflets cut holes in each other
        d += s > 0 ? `M${n(x)} ${n(y)}L${tip}L${n(x2)} ${n(y2)}Z` : `M${n(x2)} ${n(y2)}L${tip}L${n(x)} ${n(y)}Z`;
      });
    }
    const o = ex > 0 ? 1 : -1;
    d += `M0 ${1.5 * o}Q${n(cx)} ${n(cy + 1.5 * o)} ${n(ex)} ${n(ey)}Q${n(cx)} ${n(cy - 1.5 * o)} 0 ${-1.5 * o}Z`;
  });
  return d;
}

const crownPath = crown([
  [8, 62, 26], [32, 66, 12], [58, 60, 2], [84, 52, 0], [112, 56, 2],
  [140, 64, 10], [168, 64, 24], [196, 50, 30], [-18, 48, 28]
], 11);

// Palm with its foot at (x, y). h = trunk height, lean = sideways shift of the crown
function palm(x, y, h, lean, s, fill) {
  const w = h * 0.022 + 0.6;
  const tx = x + lean, ty = y - h;
  return `<g fill="${fill}"><path d="M${n(x - w * 1.7)} ${n(y)}Q${n(x + lean * 0.15 - w)} ${n(y - h * 0.5)} ${n(tx - w * 0.7)} ${n(ty)}H${n(tx + w * 0.7)}Q${n(x + lean * 0.15 + w)} ${n(y - h * 0.5)} ${n(x + w * 1.7)} ${n(y)}Z"/><use href="#crown" transform="translate(${n(tx)} ${n(ty)}) scale(${s})"/></g>`;
}

// Row of buildings standing on the horizon line, some with lit windows
function skyline(list, base, fill, lit) {
  let blocks = '', warm = '', cool = '';
  list.forEach(([x, w, h, top]) => {
    blocks += `M${x} ${base}V${base - h}${top === 'step' ? `h${w * 0.25}v-9h${w * 0.5}v9h${w * 0.25}` : top === 'mast' ? `h${w * 0.45}v-20h${w * 0.1}v20h${w * 0.45}` : top === 'slope' ? `l${w} -12v12` : `h${w}`}V${base}Z`;
    if (!lit) return;
    for (let wy = base - h + 7; wy < base - 8; wy += 8) {
      for (let wx = x + 4; wx < x + w - 4; wx += 6) {
        const r = rnd();
        if (r < 0.26) warm += `M${n(wx)} ${n(wy)}h2.6v3.4h-2.6z`;
        else if (r < 0.36) cool += `M${n(wx)} ${n(wy)}h2.6v3.4h-2.6z`;
      }
    }
  });
  return `<path d="${blocks}" fill="${fill}"/>` + (lit ? `<path d="${warm}" fill="#ffd98a" opacity="0.9"/><path d="${cool}" fill="#7ff0ff" opacity="0.8"/>` : '');
}

const H = 268; // horizon
const far = skyline([[150, 26, 62], [180, 20, 84, 'step'], [204, 30, 52], [238, 18, 74, 'mast'], [260, 28, 44], [292, 22, 34], [486, 24, 36], [514, 20, 58, 'mast'], [538, 30, 46], [572, 22, 80, 'step'], [598, 30, 58], [632, 24, 70]], H, '#a93a78', false);
const near = skyline([[-4, 34, 96], [32, 30, 132, 'step'], [64, 40, 78], [106, 28, 112, 'mast'], [136, 36, 60], [174, 26, 88, 'slope'], [202, 34, 42], [238, 30, 28], [530, 32, 30], [564, 30, 54], [596, 28, 96, 'slope'], [626, 38, 66], [666, 30, 124, 'mast'], [698, 40, 84], [740, 30, 142, 'step'], [772, 34, 104]], H, '#2c1146', true);

// Sun glitter on the water, longer and brighter close to the middle
let glitter = '';
for (let i = 0; i < 46; i++) {
  const y = H + 5 + i * 2.6, side = i % 2 ? 1 : -1;
  const spread = 60 + (y - H) * 1.9, x = 400 + side * (spread * 0.45 + rnd() * spread);
  const w = 10 + rnd() * 34;
  glitter += `M${n(x - w / 2)} ${n(y)}h${n(w)}`;
}

// Roadside palms get smaller towards the vanishing point
let rows = '';
[0.13, 0.19, 0.28, 0.42].forEach(t => {
  const y = H + t * 182, half = 10 + t * 395, h = 26 + t * 235, s = n(0.16 + t * 1.32) || 0.2;
  rows += palm(400 - half, y, h, -h * 0.08, +(0.16 + t * 1.32).toFixed(2), '#1a0a30') + palm(400 + half, y, h, h * 0.08, +(0.16 + t * 1.32).toFixed(2), '#1a0a30');
});

const car = `<g transform="translate(400 372)">
    <ellipse cx="0" cy="50" rx="116" ry="7" fill="#05030d" opacity="0.6"/>
    <path d="M-101 20h34v28q0 5 -5 5h-22q-7 0 -7 -7zM101 20h-34v28q0 5 5 5h22q7 0 7 -7z" fill="#07050f"/><path d="M-96 41h24M-96 46h24M72 41h24M72 46h24" stroke="#3a2a5c" stroke-width="1.4"/>
    <path d="M-54 -36Q-50 -43 -40 -44Q0 -48 40 -44Q50 -43 54 -36L74 -6H-74Z" fill="#150a26"/>
    <path d="M-47 -33Q-44 -38 -37 -39Q0 -42 37 -39Q44 -38 47 -33L60 -9H-60Z" fill="url(#vsGlass)"/>
    <path d="M-108 8Q-106 -6 -84 -9Q0 -16 84 -9Q106 -6 108 8L106 28Q103 36 92 37H-92Q-103 36 -106 28Z" fill="url(#vsPaint)"/>
    <path d="M-84 -9Q0 -16 84 -9Q104 -6 107 4Q0 -7 -107 4Q-104 -6 -84 -9Z" fill="#ffd2a8" opacity="0.55"/>
    <path d="M-92 -21H92Q98 -21 98 -17L95 -13H-95L-98 -17Q-98 -21 -92 -21ZM-72 -13h8l3 7h-9zM72 -13h-8l-3 7h9z" fill="#1b0d2e"/>
    <ellipse cx="-74" cy="12" rx="52" ry="26" fill="url(#vsTail)"/><ellipse cx="74" cy="12" rx="52" ry="26" fill="url(#vsTail)"/>
    <path d="M-99 7Q-74 2 -40 5V12Q-72 10 -98 15ZM99 7Q74 2 40 5V12Q72 10 98 15Z" fill="#ff2d4d"/>
    <path d="M-94 9Q-72 5 -44 8M94 9Q72 5 44 8" fill="none" stroke="#ffe3e3" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M-38 7H38" stroke="#ff2d4d" stroke-width="1.6" opacity="0.8"/>
    <rect x="-23" y="14" width="46" height="13" rx="2.5" fill="#f8fafc"/><text x="0" y="24" font-family="Arial, sans-serif" font-weight="900" font-size="10" letter-spacing="1" text-anchor="middle" fill="#be185d">TOP 10</text>
    <path d="M-72 30H72L62 43H-62Z" fill="#0b0716"/><path d="M-30 31v11M-15 31v11M0 31v11M15 31v11M30 31v11" stroke="#2f1b4a" stroke-width="2"/>
    <circle cx="-49" cy="36" r="5" fill="#38285a"/><circle cx="-49" cy="36" r="2.8" fill="#05030d"/><circle cx="49" cy="36" r="5" fill="#38285a"/><circle cx="49" cy="36" r="2.8" fill="#05030d"/>
  </g>`;

module.exports = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
  <defs>
    <linearGradient id="vsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1147"/><stop offset="0.3" stop-color="#5b1f78"/><stop offset="0.58" stop-color="#d13a80"/><stop offset="0.82" stop-color="#ff7d55"/><stop offset="1" stop-color="#ffd083"/></linearGradient>
    <linearGradient id="vsSun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c9"/><stop offset="0.55" stop-color="#ffc468"/><stop offset="1" stop-color="#ff6f6a"/></linearGradient>
    <radialGradient id="vsHalo"><stop offset="0" stop-color="#ffe9a6" stop-opacity="0.85"/><stop offset="0.45" stop-color="#ff9a5c" stop-opacity="0.35"/><stop offset="1" stop-color="#ff5f8a" stop-opacity="0"/></radialGradient>
    <linearGradient id="vsSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a68"/><stop offset="0.14" stop-color="#c83c7e"/><stop offset="0.5" stop-color="#56206e"/><stop offset="1" stop-color="#170b36"/></linearGradient>
    <linearGradient id="vsRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9587a"/><stop offset="0.22" stop-color="#4a2052"/><stop offset="1" stop-color="#2a1a4a"/></linearGradient>
    <linearGradient id="vsGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb27a"/><stop offset="0.55" stop-color="#9c3a7c"/><stop offset="1" stop-color="#2a1348"/></linearGradient>
    <linearGradient id="vsPaint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fc0"/><stop offset="0.35" stop-color="#e02c86"/><stop offset="1" stop-color="#6a1157"/></linearGradient>
    <radialGradient id="vsTail"><stop offset="0" stop-color="#ff4a5e" stop-opacity="0.75"/><stop offset="1" stop-color="#ff2d4d" stop-opacity="0"/></radialGradient>
    <linearGradient id="vsFoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0618" stop-opacity="0"/><stop offset="1" stop-color="#0a0618" stop-opacity="0.5"/></linearGradient>
    <path id="crown" d="${crownPath}"/>
  </defs>
  <rect width="800" height="${H + 2}" fill="url(#vsSky)"/>
  <path d="M70 34h1.6v1.6h-1.6zM150 62h1.4v1.4h-1.4zM232 26h1.8v1.8h-1.8zM322 48h1.4v1.4h-1.4zM446 22h1.6v1.6h-1.6zM520 56h1.4v1.4h-1.4zM604 30h1.8v1.8h-1.8zM688 64h1.4v1.4h-1.4zM742 24h1.6v1.6h-1.6z" fill="#fff" opacity="0.8"/>
  <circle cx="400" cy="196" r="270" fill="url(#vsHalo)"/>
  <circle cx="400" cy="196" r="86" fill="url(#vsSun)"/>
  <path d="M-20 128Q90 108 190 122T360 116Q300 134 210 134T-20 142ZM470 92Q570 76 660 88T830 78V94Q740 104 650 100T470 92ZM500 152Q600 138 690 148T830 142V156Q700 164 620 160T500 152ZM80 176Q180 166 290 176Q200 188 80 184Z" fill="#ffb9a0" opacity="0.38"/>
  <path d="M308 214Q390 206 500 214Q400 222 308 214ZM330 232Q410 226 474 232Q400 239 330 232Z" fill="#ff6f8a" opacity="0.5"/>
  <path d="M500 118q6 -6 10 0q4 -6 10 0q-6 -3 -10 2q-4 -5 -10 -2zM528 104q5 -5 8 0q3 -5 8 0q-5 -2 -8 2q-3 -4 -8 -2zM476 134q4 -4 7 0q3 -4 7 0q-4 -2 -7 2q-3 -4 -7 -2z" fill="#2c1146"/>
  ${far}
  ${near}
  <rect y="${H}" width="800" height="${450 - H}" fill="url(#vsSea)"/>
  <path d="${glitter}" stroke="#ffd9a0" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
  <path d="M393 ${H}H407L800 444V450H0V444Z" fill="url(#vsRoad)"/>
  <path d="M393 ${H}L0 444V437L392 ${H}ZM407 ${H}L800 444V437L408 ${H}Z" fill="#ffc18f"/>
  <path d="M398.6 ${H}L268 450H288L399.4 ${H}ZM401.4 ${H}L532 450H512L400.6 ${H}Z" fill="#fff3d6" opacity="0.5"/>
  ${rows}
  ${car}
  <rect y="330" width="800" height="120" fill="url(#vsFoot)"/>
  ${palm(58, 470, 318, 46, 1.95, '#0c0519')}
  ${palm(742, 470, 300, -40, 1.9, '#0c0519')}
  ${palm(-6, 470, 210, 20, 1.5, '#0c0519')}
  ${palm(806, 470, 196, -16, 1.45, '#0c0519')}
</svg>`;
