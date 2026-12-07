// High-fidelity preview of the proposed direction ("Studio"): neutral surfaces, espresso primary,
// terracotta accent, pastel figure tiles. Uses the app's real pose data and figure drawing.
const fs = require('fs');
const path = require('path');
const root = 'D:/project/research-fitness-app';
const ts = require(root + '/node_modules/typescript');
const src = fs.readFileSync(root + '/app/src/ui/exercisePoses.ts', 'utf8');
const m = { exports: {} };
new Function('module', 'exports', ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports);
const { POSES } = m.exports;
const F = (p) => 'file:///' + root + '/node_modules/@expo-google-fonts/' + p;

const C = { top: '#9E4700', pants: '#2C221E', shoe: '#FFFFFF', skin: '#B07445', hair: '#2A1A12' };
const pt = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
function fit(j, pad) {
  const pts = [j.head, j.sh, j.hip, j.eF, j.hF, j.eB, j.hB, j.kF, j.fF, j.kB, j.fB];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs) - 9, x1 = Math.max(...xs) + 9, y0 = Math.min(...ys) - 11, y1 = Math.max(...ys) + 6;
  const side = Math.max(x1 - x0, y1 - y0) + pad * 2;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return `${(cx - side / 2).toFixed(1)} ${(cy - side / 2).toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}`;
}
function figure(id, size, { crop, pose = 'b', ground = true, pad = 6 } = {}) {
  const mv = POSES[id];
  const j = mv[pose];
  crop = crop && crop !== 'auto' ? crop : fit(j, pad);
  const far = mv.front ? 1 : 0.5;
  const P = (pts, col, w, o = 1) => `<path d="M${pts.map(pt).join(' L')}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${o}"/>`;
  const spine = j.sp ? `M${pt(j.sh)} Q${pt(j.sp)} ${pt(j.hip)}` : `M${pt(j.sh)} L${pt(j.hip)}`;
  const lean = j.head[0] - j.sh[0];
  const face = mv.front || Math.abs(lean) < 3 ? 0 : Math.sign(lean);
  const arm = (e, h, o) => P([j.sh, e], C.top, 6.4, o) + P([e, h], C.skin, 4.6, o) + `<circle cx="${h[0]}" cy="${h[1]}" r="3.1" fill="${C.skin}" opacity="${o}"/>`;
  const leg = (k, f, o) => P([j.hip, k, f], C.pants, 7.4, o) + `<ellipse cx="${f[0] + (f[0] > j.hip[0] ? 1.6 : -1.6)}" cy="${f[1] + 0.6}" rx="4.6" ry="2.7" fill="${C.shoe}" opacity="${o}"/>`;
  const shadow = ground ? `<ellipse cx="60" cy="108" rx="38" ry="3.6" fill="rgba(44,34,30,.12)"/>` : '';
  const body = leg(j.kB, j.fB, far) + arm(j.eB, j.hB, far) + `<path d="${spine}" stroke="${C.top}" stroke-width="11" stroke-linecap="round" fill="none"/>` + leg(j.kF, j.fF, 1) + arm(j.eF, j.hF, 1) + P([j.sh, [j.head[0], j.head[1] + 5]], C.skin, 4) + `<circle cx="${j.head[0]}" cy="${j.head[1]}" r="8.6" fill="${C.hair}"/><circle cx="${j.head[0] + face * 2.4}" cy="${j.head[1] + 1.9}" r="7.2" fill="${C.skin}"/>`;
  return `<svg viewBox="${crop}" width="${size}" height="${size}" style="display:block;overflow:visible">${shadow}${body}</svg>`;
}

const I = {
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  more: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  food: '<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  level: '<path d="M4 20v-4M10 20v-8M16 20V8M22 20V4" />',
  mat: '<rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 9v8"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"/>',
};
const ic = (n, s = 20, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ${extra}>${I[n]}</svg>`;

const ring = (mins, pct, size = 54) => {
  const r = (size - 6) / 2, c = 2 * Math.PI * r;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="#ECE5DE" stroke-width="3" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="#9E4700" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="${c * pct} ${c}"/></svg><div class="rt"><b>${mins}</b><span>Mins</span></div></div>`;
};

const css = `
@font-face{font-family:Fr;src:url(${F('fraunces/600SemiBold/Fraunces_600SemiBold.ttf')})}
@font-face{font-family:PJ;font-weight:500;src:url(${F('plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf')})}
@font-face{font-family:PJ;font-weight:600;src:url(${F('plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf')})}
@font-face{font-family:PJ;font-weight:700;src:url(${F('plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf')})}
@font-face{font-family:PJ;font-weight:800;src:url(${F('plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf')})}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#F5F2EE;font-family:PJ,sans-serif;color:#2C221E;width:390px;height:844px;overflow:hidden;position:relative}
.sb{display:flex;justify-content:space-between;padding:14px 26px 0;font-weight:700;font-size:14px;position:relative;z-index:5}
.pad{padding:0 20px}
.hi{display:flex;align-items:center;gap:12px;margin-top:18px}
.av{width:44px;height:44px;border-radius:50%;background:#F9D5BE;display:grid;place-items:center;font-weight:800;color:#9E4700}
.hi small{display:block;color:#7A6A60;font-size:12px;font-weight:500}.hi b{font-size:17px;font-weight:700}
.streak{margin-left:auto;background:#fff;border-radius:999px;padding:9px 14px;display:flex;gap:6px;align-items:center;font-weight:700;font-size:14px;box-shadow:0 4px 14px rgba(44,34,30,.06)}
.streak svg{color:#9E4700}
.promo{margin-top:18px;height:196px;border-radius:30px;background:#F9D5BE;position:relative;overflow:hidden;padding:18px 20px}
.tag{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.7);border-radius:999px;padding:5px 10px;font-size:11px;font-weight:700}
.promo h2{font-family:PJ;font-weight:800;font-size:25px;line-height:1.1;margin-top:34px;letter-spacing:-.4px}
.promo p{font-size:12px;color:#5b4a40;margin-top:6px;font-weight:500}
.promo .fig{position:absolute;right:-6px;bottom:-14px}
.cta{display:inline-flex;align-items:center;justify-content:center;background:#2C221E;color:#FFF8F0;border-radius:999px;font-weight:700;font-size:14px;height:46px;padding:0 24px}
.sec{display:flex;justify-content:space-between;align-items:baseline;margin:24px 0 12px}.sec b{font-size:18px;font-weight:800}.sec span{font-size:13px;color:#7A6A60;font-weight:600}
.chips{display:flex;gap:8px;overflow:hidden}.chip{background:#ECE6DF;border-radius:999px;padding:10px 16px;font-size:13px;font-weight:600;color:#4a3b33;white-space:nowrap}.chip.on{background:#2C221E;color:#fff}
.row{background:#fff;border-radius:22px;padding:10px;display:flex;align-items:center;gap:14px;margin-top:10px;box-shadow:0 6px 18px rgba(44,34,30,.05)}
.thumb{width:70px;height:70px;border-radius:18px;display:grid;place-items:center;overflow:hidden;flex:none}
.row .t{flex:1}.row .t b{display:block;font-size:16px;font-weight:700}.row .t span{font-size:12px;color:#7A6A60;font-weight:500}
.ring{position:relative;display:grid;place-items:center;flex:none;margin-right:6px}.ring .rt{position:absolute;text-align:center;line-height:1}.ring b{display:block;font-size:13px;font-weight:800}.ring span{font-size:9px;color:#7A6A60;font-weight:600}
.nav{position:absolute;left:18px;right:18px;bottom:26px;height:68px;background:#fff;border-radius:999px;display:flex;align-items:center;justify-content:space-around;padding:0 10px;box-shadow:0 12px 34px rgba(44,34,30,.16)}
.nav i{width:48px;height:48px;display:grid;place-items:center;color:#8a7a70;font-style:normal}
.nav .act{background:#2C221E;color:#fff;border-radius:999px;display:flex;gap:8px;align-items:center;padding:0 20px;height:50px;width:auto;font-size:14px;font-weight:700}
.hero{height:372px;position:relative;display:grid;place-items:end center;overflow:hidden}
.circ{position:absolute;top:50px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.85);display:grid;place-items:center}
.sheet{position:absolute;top:318px;left:0;right:0;bottom:0;background:#fff;border-radius:34px 34px 0 0;padding:24px 22px 0}
.sheet h1{font-size:28px;line-height:1.08;font-weight:800;letter-spacing:-.6px}
.sheet .d{font-size:13px;color:#7A6A60;margin-top:10px;line-height:1.5;font-weight:500}
.fl{width:42px;height:42px;border-radius:50%;background:#F5F2EE;display:grid;place-items:center;color:#9E4700;flex:none}
.tags{display:flex;gap:8px;margin-top:16px}.tg{display:flex;align-items:center;gap:6px;background:#F5F2EE;border-radius:12px;padding:10px 12px;font-size:12px;font-weight:600}.tg svg{color:#9E4700}
.h3{font-size:16px;font-weight:800;margin:20px 0 10px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cell{background:#F5F2EE;border-radius:16px;padding:14px;display:flex;gap:10px;align-items:center}.cell svg{color:#9E4700;flex:none}.cell b{display:block;font-size:14px;font-weight:800}.cell span{font-size:11px;color:#7A6A60;font-weight:600}
.acc{margin-top:14px;border:1px solid #ECE5DE;border-radius:18px;padding:14px;display:flex;align-items:center;gap:12px}.acc b{display:block;font-size:14px;font-weight:700}.acc span{font-size:11px;color:#7A6A60}
.join{position:absolute;left:22px;right:22px;bottom:30px;height:58px;font-size:16px}
.slider{position:absolute;right:14px;top:112px;width:56px;height:196px;border-radius:30px;background:#fff;box-shadow:0 10px 28px rgba(44,34,30,.16);display:flex;flex-direction:column;align-items:center;padding:12px 0 6px;z-index:4}
.slider small{font-size:11px;font-weight:800;line-height:1.1;text-align:center}.slider small span{display:block;color:#7A6A60;font-weight:600;font-size:9px}
.slider .bar{flex:1;width:3px;background:#E3DBD3;border-radius:2px;margin:8px 0;position:relative}.slider .bar:after{content:'';position:absolute;left:-5px;top:42%;width:13px;height:13px;border-radius:50%;background:#9E4700}
.slider .pz{width:42px;height:42px;border-radius:50%;background:#2C221E;color:#fff;display:grid;place-items:center}
.day{display:flex;align-items:center;gap:12px;margin-top:10px;background:#F8F5F1;border-radius:20px;padding:9px 10px}
.day .ck{width:22px;height:22px;border-radius:50%;border:1.5px solid #CFC5BB;display:grid;place-items:center;flex:none;color:#fff}.day .ck.ok{background:#2C221E;border-color:#2C221E}.day .ck.cur{border-color:#9E4700;box-shadow:0 0 0 3px rgba(158,71,0,.15)}
.day .thumb{width:60px;height:60px;border-radius:16px}.day .t{flex:1}.day .t small{font-size:11px;color:#9E4700;font-weight:700;display:block}.day .t b{font-size:15px;font-weight:700;display:block}.day .t span{font-size:12px;color:#7A6A60}
`;

const page = (body) => `<!doctype html><meta charset=utf-8><style>${css}</style><body>${body}</body>`;
const nav = (act) => {
  const items = [['home', 'Workout'], ['food', 'Food'], ['chart', 'Progress'], ['user', 'Profile']];
  return `<div class="nav">${items.map(([k, l]) => (k === act ? `<i class="act">${ic(k, 20)}${l}</i>` : `<i>${ic(k, 22)}</i>`)).join('')}</div>`;
};
const tile = (id, bg, size = 70) => `<div class="thumb" style="background:${bg};width:${size}px;height:${size}px">${figure(id, size, { ground: false, pad: 4 })}</div>`;

// ---- Screen 1: Home
const home = `<div class="sb"><span>9:41</span><span>5G ▮</span></div><div class="pad">
<div class="hi"><div class="av">N</div><div><small>Welcome back</small><b>Nitin</b></div><div class="streak">${ic('flame', 18)} 3</div></div>
<div class="promo"><span class="tag">${ic('clock', 12)} Today · 15 min</span><h2>Legs 15<br>Strong and steady</h2><p>5 moves · no equipment</p>
<div class="fig">${figure('lunge', 200, { pad: 2 })}</div></div>
<div class="sec"><b>Popular workouts</b><span>See all</span></div>
<div class="chips"><span class="chip on">All</span><span class="chip">Legs</span><span class="chip">Core</span><span class="chip">Cardio</span><span class="chip">Stretch</span></div>
<div class="row">${tile('glute_bridge', '#F3E4A0')}<div class="t"><b>Glute bridge flow</b><span>Beginner</span></div>${ring(15, 0.0)}</div>
<div class="row">${tile('bird_dog', '#CFE0CB')}<div class="t"><b>Core and balance</b><span>Beginner</span></div>${ring(12, 0.35)}</div>
<div class="row">${tile('jumping_jacks', '#F4CFCB')}<div class="t"><b>Cardio burst</b><span>Intermediate</span></div>${ring(15, 0.6)}</div>
</div>${nav('home')}`;

// ---- Screen 2: Plan detail
const plan = `<div class="hero" style="background:#CFE0CB"><div class="sb" style="position:absolute;top:0;left:0;right:0"><span>9:41</span><span>5G ▮</span></div>
<div class="circ" style="left:20px">${ic('back', 20)}</div><div class="circ" style="right:20px">${ic('more', 20)}</div>
<div style="margin-bottom:46px">${figure('squat', 290, { pad: 4 })}</div></div>
<div class="sheet"><div style="display:flex;gap:12px"><h1 style="flex:1">Full body<br>starter</h1><div class="fl">${ic('flame', 20)}</div></div>
<p class="d">A gentle all-round session to build the habit. Six moves, two sets each, and a short warm-up and cool-down.</p>
<div class="tags"><span class="tg">${ic('flame', 14)} Easy</span><span class="tg">${ic('heart', 14)} Low impact</span><span class="tg">${ic('leaf', 14)} Full body</span></div>
<div class="h3">Plan details</div>
<div class="grid"><div class="cell">${ic('clock', 22)}<div><b>15 min</b><span>Duration</span></div></div><div class="cell">${ic('level', 22)}<div><b>Beginner</b><span>Level</span></div></div><div class="cell">${ic('mat', 22)}<div><b>No equipment</b><span>Gear</span></div></div><div class="cell">${ic('target', 22)}<div><b>Whole body</b><span>Target</span></div></div></div>
<div class="acc"><div class="fl" style="width:36px;height:36px">${ic('clock', 16)}</div><div style="flex:1"><b>What you will do</b><span>6 moves · 11 min of work</span></div>${ic('chevron', 20)}</div></div>
<div class="cta join">Start now</div>`;

// ---- Screen 3: Session list
const day = (state, id, bg, label, name, meta, mins, pct) => `<div class="day"><div class="ck ${state}">${state === 'ok' ? ic('check', 13) : ''}</div>${tile(id, bg, 60)}<div class="t"><small>${label}</small><b>${name}</b><span>${meta}</span></div>${ring(mins, pct, 50)}</div>`;
const session = `<div class="hero" style="background:#F4CFCB;height:350px"><div class="sb" style="position:absolute;top:0;left:0;right:0"><span>9:41</span><span>5G ▮</span></div>
<div class="circ" style="left:20px">${ic('back', 20)}</div>
<div style="margin-bottom:44px">${figure('glute_bridge', 300, { pad: 6 })}</div></div>
<div class="slider"><small>11<span>Mins</span></small><div class="bar"></div><div class="pz">${ic('pause', 18)}</div></div>
<div class="sheet" style="top:300px"><h1 style="font-size:22px">Legs 15 · move 3 of 5</h1>
<p class="d" style="margin-top:6px">Press your hips up and squeeze. 2 × 40 seconds.</p>
${day('ok', 'march_in_place', '#F3E4A0', 'Warm-up', 'March in place', '2 min', 2, 1)}
${day('ok', 'squat', '#CFE0CB', 'Move 1', 'Squat', '2 × 40s', 2, 1)}
${day('cur', 'glute_bridge', '#F4CFCB', 'Now', 'Glute bridge', '2 × 40s', 2, 0.45)}
${day('', 'bird_dog', '#F9D5BE', 'Next', 'Bird dog', '2 × 20s', 1, 0)}
</div>${nav('home')}`;

const out = process.argv[2];
fs.writeFileSync(path.join(out, 'mock-home.html'), page(home));
fs.writeFileSync(path.join(out, 'mock-plan.html'), page(plan));
fs.writeFileSync(path.join(out, 'mock-session.html'), page(session));
console.log('written');
