// 그림. 모든 것은 코드로 그린 우리 부엌 물건들입니다. 바깥 그림 파일은 쓰지 않습니다.
TD_PART(function (root) {
  'use strict';
  const TD = root.TD, { W, H, NC } = TD, PI = Math.PI;
  const C = TD.COLOR = { ink: '#1d2f5e', pot: '#f2b631', potDark: '#c98a16', potLight: '#ffe08a', glove: '#ee5f87', gloveDark: '#c23f68', enamel: '#f7faf8', mint: '#a9d0c4', wallTop: '#56435a', wallEdge: '#6d5670', wallFace: '#33263a', floor: '#8b7468', floorAlt: '#84695f', steel: '#cfd8e0', steelDark: '#8794a5', dark: '#231a2b', jelly: '#8a5a3a', rice: '#fffdf4', green: '#4f8a5b' };
  const line = (g, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  const fill = (g, c) => { g.fillStyle = c; g.fill(); };
  const oval = (g, x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, PI * 2); };
  const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

  // 양은냄비. lid면 뚜껑까지, up이면 뒤집힌 모양(무덤)
  function pot(g, x, y, s, o) {
    o = o || {}; g.save(); g.translate(x, y); g.scale(s, s); if (o.tilt) g.rotate(o.tilt); const body = o.color || C.pot, dk = o.dark || C.potDark, lt = o.light || C.potLight;
    g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 0.36, 0.02, 0.09, 0, PI * 2); line(g, 0.055, dk); }
    if (o.up) { g.beginPath(); g.moveTo(-0.38, 0.2); g.lineTo(-0.3, -0.14); g.quadraticCurveTo(-0.27, -0.24, -0.16, -0.24); g.lineTo(0.16, -0.24); g.quadraticCurveTo(0.27, -0.24, 0.3, -0.14); g.lineTo(0.38, 0.2); g.quadraticCurveTo(0, 0.31, -0.38, 0.2); g.closePath(); fill(g, body); line(g, 0.03, dk); g.beginPath(); g.moveTo(-0.2, 0.12); g.lineTo(-0.16, -0.13); line(g, 0.06, lt); g.beginPath(); g.moveTo(-0.38, 0.2); g.quadraticCurveTo(0, 0.31, 0.38, 0.2); line(g, 0.055, dk); }
    else { g.beginPath(); g.moveTo(-0.36, -0.14); g.lineTo(-0.3, 0.16); g.quadraticCurveTo(-0.27, 0.27, -0.14, 0.27); g.lineTo(0.14, 0.27); g.quadraticCurveTo(0.27, 0.27, 0.3, 0.16); g.lineTo(0.36, -0.14); g.closePath(); fill(g, body); line(g, 0.03, dk); g.beginPath(); g.moveTo(-0.22, -0.04); g.lineTo(-0.18, 0.14); line(g, 0.06, lt); oval(g, 0, -0.14, 0.38, 0.09); fill(g, lt); line(g, 0.03, dk); g.beginPath(); g.arc(0, -0.23, 0.05, 0, PI * 2); fill(g, dk); }
    if (o.dents) for (let i = 0; i < o.dents; i++) { oval(g, -0.12 + (i * 0.37) % 0.36, -0.06 + (i * 0.23) % 0.2, 0.045, 0.03, i); fill(g, dk); }
    g.restore();
  }
  const ITEM = [
    (g) => { g.beginPath(); g.arc(0, 0.03, 0.27, 0, PI * 2); fill(g, C.rice); line(g, 0.03, '#b9ac93'); g.fillStyle = '#2b4636'; for (const [x, y, r] of [[-0.12, -0.05, 0.3], [0.08, -0.1, -0.5], [0.13, 0.08, 1], [-0.04, 0.12, 0.1], [-0.17, 0.11, 2], [0.02, 0.0, 1.4]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-0.045, -0.018, 0.09, 0.036); g.restore(); } },
    (g) => { box(g, -0.14, -0.1, 0.28, 0.4, 0.07); fill(g, '#5c8f3e'); line(g, 0.03, '#33571f'); box(g, -0.055, -0.27, 0.11, 0.18, 0.02); fill(g, '#5c8f3e'); box(g, -0.075, -0.34, 0.15, 0.1, 0.03); fill(g, '#d8432f'); box(g, -0.14, 0.0, 0.28, 0.17, 0); fill(g, '#ffe9a8'); g.beginPath(); g.moveTo(0, 0.02); g.quadraticCurveTo(0.09, 0.12, 0, 0.15); g.quadraticCurveTo(-0.09, 0.12, 0, 0.02); fill(g, '#d99a1c'); },
    (g) => { g.beginPath(); g.moveTo(-0.29, -0.06); g.quadraticCurveTo(-0.24, 0.27, 0, 0.27); g.quadraticCurveTo(0.24, 0.27, 0.29, -0.06); g.closePath(); fill(g, '#f4f7fb'); line(g, 0.03, '#3a59a6'); oval(g, 0, -0.06, 0.29, 0.1); fill(g, '#e8c98d'); line(g, 0.035, '#3a59a6'); g.fillStyle = '#fff8e6'; for (const [x, y] of [[-0.12, -0.08], [0.02, -0.03], [0.13, -0.08]]) { oval(g, x, y, 0.035, 0.02); g.fill(); } oval(g, -0.02, -0.09, 0.03, 0.022); fill(g, '#b5342c'); },
    (g) => { g.beginPath(); g.arc(-0.16, 0, 0.13, 0, PI * 2); line(g, 0.085, '#8a6a12'); g.beginPath(); g.moveTo(-0.04, 0); g.lineTo(0.29, 0); g.moveTo(0.17, 0); g.lineTo(0.17, 0.12); g.moveTo(0.27, 0); g.lineTo(0.27, 0.14); line(g, 0.085, '#8a6a12'); g.beginPath(); g.arc(-0.16, 0, 0.13, 0, PI * 2); g.moveTo(-0.04, 0); g.lineTo(0.29, 0); g.moveTo(0.17, 0); g.lineTo(0.17, 0.12); g.moveTo(0.27, 0); g.lineTo(0.27, 0.14); line(g, 0.045, '#ffd95e'); },
    (g) => { g.save(); g.rotate(-0.7); box(g, -0.24, -0.09, 0.48, 0.18, 0.06); fill(g, '#dba066'); line(g, 0.03, '#8c5a2b'); for (const k of [-1, 1]) { box(g, k * 0.24 + (k < 0 ? -0.13 : 0), -0.04, 0.13, 0.08, 0.04); fill(g, '#b9763b'); line(g, 0.025, '#8c5a2b'); } g.restore(); }
  ];
  function item(g, type, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = g.lineJoin = 'round'; ITEM[type](g); g.restore(); }
  // 황금 국자: 던전 끝에 있는 것
  function ladle(g, x, y, s, t) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.save(); g.globalAlpha *= 0.55; g.strokeStyle = '#ffe9a0'; g.lineWidth = 0.035; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + (t || 0) * 0.4; g.beginPath(); g.moveTo(Math.cos(a) * 0.38, Math.sin(a) * 0.38); g.lineTo(Math.cos(a) * 0.49, Math.sin(a) * 0.49); g.stroke(); } g.restore();
    g.rotate(0.6); g.beginPath(); g.moveTo(0.02, 0.05); g.lineTo(0.02, -0.33); g.quadraticCurveTo(0.03, -0.42, 0.12, -0.38); line(g, 0.11, '#a06b08'); line(g, 0.065, '#ffcf3f'); g.beginPath(); g.arc(-0.02, 0.17, 0.18, 0, PI * 2); fill(g, '#ffcf3f'); line(g, 0.035, '#a06b08'); oval(g, -0.02, 0.15, 0.11, 0.09); fill(g, '#d9981a'); oval(g, -0.07, 0.12, 0.035, 0.05, 0.6); fill(g, '#fff3c0'); g.restore();
  }
  // 함정의 효과 그림. on: 박자 함정이 켜졌는지, k: 0~1 튀어나온 정도
  const EFF = [
    (g, k) => { const h = 0.12 + 0.34 * k; g.lineCap = 'round'; for (const x of [-0.17, 0, 0.17]) { for (const [w, c] of [[0.075, '#5f6b7b'], [0.045, C.steel]]) { g.beginPath(); g.moveTo(x, 0.2); g.lineTo(x, 0.2 - h); g.moveTo(x - 0.05, 0.2 - h * 0.62); g.lineTo(x - 0.05, 0.2 - h - 0.03); g.moveTo(x + 0.05, 0.2 - h * 0.62); g.lineTo(x + 0.05, 0.2 - h - 0.03); line(g, w * 0.72, c); } } },
    (g) => { g.beginPath(); g.arc(0, 0, 0.27, 0, PI * 2); fill(g, '#141a22'); line(g, 0.06, C.steelDark); g.beginPath(); for (const a of [-0.13, 0, 0.13]) { const q = Math.sqrt(0.0576 - a * a); g.moveTo(a, -q); g.lineTo(a, q); g.moveTo(-q, a); g.lineTo(q, a); } line(g, 0.03, C.steelDark); },
    (g, k, t) => { box(g, -0.11, 0.2, 0.22, 0.07, 0.02); fill(g, '#3a59a6'); g.beginPath(); g.moveTo(0, 0.05); g.lineTo(0, 0.22); line(g, 0.05, '#3a59a6'); g.beginPath(); g.arc(0, -0.05, 0.23, 0, PI * 2); fill(g, '#eaf3f7'); g.save(); g.translate(0, -0.05); g.rotate((t || 0) * 7); for (let i = 0; i < 3; i++) { g.rotate(PI * 2 / 3); oval(g, 0.1, 0, 0.1, 0.055, 0.4); fill(g, '#6fb7cf'); } g.restore(); g.beginPath(); g.arc(0, -0.05, 0.23, 0, PI * 2); line(g, 0.035, '#3a59a6'); g.beginPath(); g.arc(0, -0.05, 0.04, 0, PI * 2); fill(g, '#3a59a6'); },
    (g) => glove(g, 0, 0.02, 0.62),
    (g) => { g.lineCap = 'round'; for (const [w, c] of [[0.17, '#a5742f'], [0.115, '#f0cf8f']]) { g.beginPath(); g.moveTo(-0.2, 0.17); g.bezierCurveTo(-0.32, -0.16, 0.02, -0.22, 0, 0.02); g.bezierCurveTo(-0.02, 0.22, 0.28, 0.12, 0.19, -0.18); line(g, w, c); } g.fillStyle = '#fff'; for (const [x, y] of [[-0.19, 0.03], [-0.02, -0.06], [0.12, 0.1], [0.2, -0.08]]) { g.beginPath(); g.arc(x, y, 0.018, 0, PI * 2); g.fill(); } },
    (g) => { for (const k of [-1, 1]) { g.save(); g.translate(k * 0.13, 0.02); g.rotate(k * 0.35); oval(g, 0, 0, 0.08, 0.23); fill(g, C.pot); line(g, 0.03, C.potDark); g.beginPath(); g.arc(k * 0.09, 0, 0.045, 0, PI * 2); fill(g, C.potDark); g.restore(); } g.beginPath(); g.moveTo(0, -0.22); g.lineTo(0, -0.31); g.moveTo(-0.1, -0.24); g.lineTo(-0.15, -0.31); g.moveTo(0.1, -0.24); g.lineTo(0.15, -0.31); line(g, 0.035, C.potDark); },
    (g, k, t) => { g.save(); g.translate(0, 0.12); oval(g, 0.02, 0, 0.2, 0.12, -0.15); fill(g, '#a4502f'); line(g, 0.03, '#5f2a16'); g.beginPath(); g.moveTo(-0.16, 0.02); g.lineTo(-0.29, 0.1); line(g, 0.07, '#f5ead2'); oval(g, 0.06, -0.04, 0.07, 0.03, -0.2); fill(g, '#cf7a4e'); g.restore(); g.lineCap = 'round'; for (const x of [-0.1, 0.04, 0.18]) { g.beginPath(); const w = Math.sin((t || 0) * 3 + x * 9) * 0.02; g.moveTo(x, -0.05); g.bezierCurveTo(x - 0.08 + w, -0.13, x + 0.08 + w, -0.19, x, -0.29); line(g, 0.035, '#fff1d6'); } }
  ];
  function glove(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(-0.2, 0.48); g.lineTo(-0.2, 0.16); g.bezierCurveTo(-0.42, 0.06, -0.42, -0.12, -0.32, -0.12); g.bezierCurveTo(-0.24, -0.12, -0.24, 0, -0.17, 0); g.lineTo(-0.19, -0.32); g.quadraticCurveTo(-0.13, -0.42, -0.07, -0.32); g.lineTo(-0.05, -0.1); g.lineTo(-0.03, -0.4); g.quadraticCurveTo(0.03, -0.5, 0.08, -0.4); g.lineTo(0.08, -0.1); g.lineTo(0.13, -0.34); g.quadraticCurveTo(0.2, -0.42, 0.24, -0.32); g.lineTo(0.2, 0.0); g.quadraticCurveTo(0.23, 0.12, 0.16, 0.2); g.lineTo(0.18, 0.48); g.closePath(); fill(g, C.glove); line(g, 0.04, C.gloveDark); box(g, -0.24, 0.4, 0.46, 0.12, 0.04); fill(g, '#ff8fae'); line(g, 0.03, C.gloveDark); g.restore();
  }
  // o: {t 시각, know 0 모름 1 수상 2 정체, ghost 관객에게만 보임, hot, off, k}
  function trap(g, q, x, y, s, o) {
    o = o || {}; g.save(); g.translate(x, y); g.scale(s, s); if (o.off) g.globalAlpha *= 0.25; else if (o.ghost) g.globalAlpha *= o.ghost;
    const T = q.trig;
    if (T === 0) { box(g, -0.4, -0.4, 0.8, 0.8, 0.08); fill(g, 'rgba(35,26,43,.42)'); line(g, 0.03, 'rgba(247,250,248,.35)'); }
    else if (T === 1) { g.setLineDash([0.12, 0.09]); g.beginPath(); g.arc(0, 0, 0.44, 0, PI * 2); line(g, 0.04, C.glove); g.setLineDash([]); }
    else if (T === 2) { box(g, -0.4, -0.4, 0.8, 0.8, 0.4); fill(g, o.hot ? 'rgba(238,95,135,.55)' : 'rgba(35,26,43,.42)'); const n = q.period; for (let i = 0; i < n; i++) { const a = -PI / 2 + i * PI * 2 / n; g.beginPath(); g.arc(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.035, 0, PI * 2); fill(g, i < 2 ? C.glove : '#cbbfb0'); } }
    else { g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(0.02, 0.44); g.quadraticCurveTo(0.42, 0.44, 0.4, 0.1); line(g, 0.05, C.glove); g.restore(); g.translate(0.27, 0.27); g.scale(0.55, 0.55); }
    const k = o.k !== undefined ? o.k : T === 2 ? (o.hot ? 1 : 0.1) : 0.75; EFF[q.eff](g, k, o.t); g.restore();
  }
  // 도전자: 양은냄비를 쓴 사람. p: {face -1|1, walk 0~1, lamp, hurt, stuck, dents, color}
  function hero(g, x, y, s, p) {
    p = p || {}; g.save(); g.translate(x, y); g.scale(s * (p.face || 1), s); g.lineCap = g.lineJoin = 'round'; const w = Math.sin((p.walk || 0) * PI * 2), hop = Math.abs(Math.sin((p.walk || 0) * PI)) * 0.06;
    oval(g, 0, 0.34, 0.24, 0.07); fill(g, 'rgba(20,12,28,.4)'); g.translate(0, -hop); if (p.tilt) g.rotate(p.tilt);
    g.beginPath(); g.moveTo(-0.08, 0.22); g.lineTo(-0.09 - w * 0.06, 0.34); g.moveTo(0.08, 0.22); g.lineTo(0.09 + w * 0.06, 0.34); line(g, 0.09, '#22335f');
    g.beginPath(); g.moveTo(-0.17, 0.26); g.quadraticCurveTo(-0.22, -0.08, 0, -0.1); g.quadraticCurveTo(0.22, -0.08, 0.17, 0.26); g.closePath(); fill(g, p.coat || '#f7faf8'); line(g, 0.03, C.ink); g.beginPath(); g.moveTo(-0.17, 0.12); g.lineTo(0.17, 0.12); line(g, 0.05, p.belt || '#3a59a6');
    oval(g, 0, -0.1, 0.17, 0.14); fill(g, '#ffd9b8'); line(g, 0.025, '#9a5f3f'); g.fillStyle = C.ink; if (p.hurt) { g.beginPath(); for (const k of [-0.03, 0.09]) { g.moveTo(k - 0.03, -0.12); g.lineTo(k + 0.03, -0.06); g.moveTo(k + 0.03, -0.12); g.lineTo(k - 0.03, -0.06); } line(g, 0.025, C.ink); } else { oval(g, -0.02, -0.08, 0.02, 0.03); g.fill(); oval(g, 0.09, -0.08, 0.02, 0.03); g.fill(); }
    if (!p.bare) pot(g, 0, -0.24, 0.62, { up: 1, dents: p.dents, color: p.color, dark: p.dark, light: p.light });
    // 등불
    g.beginPath(); g.moveTo(0.15, 0.06); g.lineTo(0.28, 0.04); line(g, 0.05, '#ffd9b8'); box(g, 0.23, 0.06, 0.13, 0.17, 0.03); fill(g, p.lamp ? '#ffe27a' : '#4a4252'); line(g, 0.025, '#3b2f2a'); g.restore();
    if (p.stuck) { g.save(); g.translate(x, y + s * 0.3); g.scale(s, s); oval(g, 0, 0.02, 0.32, 0.09); fill(g, 'rgba(240,207,143,.9)'); line(g, 0.025, '#a5742f'); g.restore(); }
  }
  // 묵이: 도토리묵. st 0 잠, 1 쫓음, 2 어슬렁, 3 먹는 중, 4 누움
  function jelly(g, x, y, s, st, t) {
    g.save(); g.translate(x, y); g.scale(s, s); const j = st === 0 ? Math.sin(t * 1.6) * 0.012 : Math.sin(t * 9) * 0.03, h = st === 4 ? 0.13 : 0.46; g.lineJoin = 'round'; oval(g, 0, 0.32, 0.34, 0.08); fill(g, 'rgba(20,12,28,.4)');
    g.beginPath(); g.moveTo(-0.33, 0.32); g.lineTo(-0.27 + j, 0.32 - h); g.quadraticCurveTo(0 + j, 0.32 - h - 0.05, 0.27 + j, 0.32 - h); g.lineTo(0.33, 0.32); g.closePath(); g.globalAlpha *= 0.94; fill(g, st === 1 ? '#96542f' : C.jelly); line(g, 0.03, '#4d2e1b'); g.beginPath(); g.moveTo(-0.2 + j, 0.32 - h + 0.05); g.lineTo(-0.23 + j / 2, 0.32 - h * 0.45); line(g, 0.05, 'rgba(255,225,190,.5)');
    const ey = 0.32 - h * 0.5; g.lineCap = 'round';
    if (st === 0) { g.beginPath(); g.arc(-0.1, ey, 0.05, 0.2, PI - 0.2); g.moveTo(0.15, ey + 0.01); g.arc(0.1, ey, 0.05, 0.2, PI - 0.2); line(g, 0.03, '#2a160a'); }
    else if (st === 4) { g.beginPath(); for (const k of [-0.1, 0.1]) { g.moveTo(k - 0.03, ey - 0.03); g.lineTo(k + 0.03, ey + 0.03); g.moveTo(k + 0.03, ey - 0.03); g.lineTo(k - 0.03, ey + 0.03); } line(g, 0.025, '#2a160a'); }
    else { for (const k of [-0.1, 0.1]) { g.beginPath(); g.arc(k, ey, 0.055, 0, PI * 2); fill(g, '#fff'); g.beginPath(); g.arc(k, ey, 0.028, 0, PI * 2); fill(g, '#2a160a'); } if (st === 1) { g.beginPath(); g.moveTo(-0.18, ey - 0.1); g.lineTo(-0.05, ey - 0.055); g.moveTo(0.18, ey - 0.1); g.lineTo(0.05, ey - 0.055); line(g, 0.035, '#2a160a'); } }
    g.restore(); if (st === 3) item(g, 0, x + s * 0.12, y + s * 0.22, s * 0.6);
    if (st === 0) { g.save(); g.fillStyle = '#fff'; g.globalAlpha *= 0.8; g.font = `${Math.max(8, s * 0.3)}px "Gasoek One", sans-serif`; const u = (t * 0.5) % 1; g.globalAlpha *= 1 - u; g.fillText('쿨', x + s * 0.2, y - s * (0.15 + u * 0.3)); g.restore(); }
  }

  // 던전 판
  class Board {
    constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.map = null; this.s = 20; this.dpr = 1; this.opt = { eyes: false, heat: false, pots: true, book: true, edit: false }; this.fx = []; this.still = null; }
    setMap(m) { this.map = m; this.still = null; }
    fit(width) { const dpr = Math.min(2.5, root.devicePixelRatio || 1), s = Math.max(8, Math.floor(width * dpr / W)); if (this.s === s && this.dpr === dpr && this.c.width === s * W) return; this.s = s; this.dpr = dpr; this.c.width = s * W; this.c.height = s * H; this.still = null; }
    // 벽과 바닥은 한 번만 그려 둠
    base(ter) {
      const key = Array.prototype.join.call(ter, ''); if (this.still && this.key === key) return this.still; this.key = key;
      const s = this.s, c = root.document.createElement('canvas'); c.width = s * W; c.height = s * H; const g = c.getContext('2d'), r = TD.rng(7); g.fillStyle = C.wallTop; g.fillRect(0, 0, c.width, c.height);
      for (let p = 0; p < NC; p++) { const x = (p % W) * s, y = ((p / W) | 0) * s, v = r();
        if (ter[p]) { g.fillStyle = v < 0.5 ? C.floor : C.floorAlt; g.fillRect(x, y, s, s); g.fillStyle = 'rgba(35,26,43,.16)'; g.fillRect(x, y + s - Math.max(1, s * 0.04), s, Math.max(1, s * 0.04)); g.fillRect(x + s - Math.max(1, s * 0.04), y, Math.max(1, s * 0.04), s); if (v > 0.86) { g.beginPath(); g.moveTo(x + s * 0.2, y + s * 0.3); g.lineTo(x + s * 0.5, y + s * 0.45); g.lineTo(x + s * 0.42, y + s * 0.75); line(g, Math.max(1, s * 0.03), 'rgba(35,26,43,.22)'); } }
        else if (v > 0.6) { g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(x + s * 0.1, y + s * 0.1, s * 0.8, s * 0.3); } }
      for (let p = 0; p < NC; p++) { if (ter[p]) continue; const x = (p % W) * s, y = ((p / W) | 0) * s, dn = p + W < NC && ter[p + W], up = p >= W && ter[p - W], lf = p % W && ter[p - 1], rt = p % W < W - 1 && ter[p + 1];
        if (dn) { const f = s * 0.42; g.fillStyle = C.wallFace; g.fillRect(x, y + s - f, s, f); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 2; i++) g.fillRect(x + s * (0.06 + i * 0.5), y + s - f + s * 0.06, s * 0.4, f * 0.36); g.fillStyle = 'rgba(20,12,28,.38)'; g.fillRect(x, y + s, s, s * 0.14); g.fillStyle = C.wallEdge; g.fillRect(x, y + s - f - s * 0.07, s, s * 0.07); }
        g.fillStyle = C.wallEdge; const e = Math.max(1, s * 0.06); if (up) g.fillRect(x, y, s, e); if (lf) g.fillRect(x, y, e, s - (dn ? s * 0.42 : 0)); if (rt) g.fillRect(x + s - e, y, e, s - (dn ? s * 0.42 : 0)); }
      return this.still = c;
    }
    at(ev) { const b = this.c.getBoundingClientRect(), x = Math.floor((ev.clientX - b.left) / b.width * W), y = Math.floor((ev.clientY - b.top) / b.height * H); return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; }
    pop(p, text, color) { this.fx.push({ p, text, color: color || '#fff', t0: this.now || 0 }); if (this.fx.length > 12) this.fx.shift(); }
    // view: {snap, from 이전 자리, k 0~1 걸음 진행, walk, face, dead}
    draw(view, now) {
      const g = this.g, m = this.map, s = this.s, o = this.opt, sn = view && view.snap; this.now = now; if (!m) return; const X = p => (p % W + 0.5) * s, Y = p => (((p / W) | 0) + 0.5) * s, ter = sn ? sn.cell : null;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(this.base(m.ter.map(v => v ? 1 : 0)), 0, 0); const eyes = o.eyes && sn, seen = p => !eyes || (sn.cell[p] >> 3 & 1) || (sn.lamp && (sn.cell[p] >> 4 & 1));
      // 입구
      { const x = X(m.start), y = Y(m.start); oval(g, x, y, s * 0.42, s * 0.42); fill(g, 'rgba(169,208,196,.55)'); line(g, Math.max(1, s * 0.05), C.enamel); }
      for (let p = 0; p < NC; p++) if (m.ter[p] === 2) { const open = ter && (ter[p] & 3) === 1, x = (p % W) * s, y = ((p / W) | 0) * s; if (open) { g.fillStyle = '#5b3b22'; g.fillRect(x, y, s * 0.12, s); continue; } box(g, x + s * 0.04, y - s * 0.12, s * 0.92, s * 1.08, s * 0.1); fill(g, '#8a5a32'); line(g, Math.max(1, s * 0.05), '#4d2e1b'); for (const q of [0.3, 0.66]) { g.fillStyle = 'rgba(50,28,12,.45)'; g.fillRect(x + s * q, y - s * 0.06, Math.max(1, s * 0.05), s * 0.96); } box(g, x + s * 0.34, y + s * 0.36, s * 0.32, s * 0.28, s * 0.05); fill(g, C.pot); line(g, Math.max(1, s * 0.04), C.potDark); }
      const t = sn ? sn.t : Math.floor(now * 3);
      m.traps.forEach((q, i) => { const st = sn && sn.trap[i], know = st ? st.book : 2, hot = q.trig === 2 && (t + q.phase) % q.period < 2; if (eyes && !(st.now || (st.off))) return; const kn = eyes ? st.now : o.edit ? 2 : know; const grab = q.trig === 3; if (grab) return;
        if (eyes && st.now === 1) { box(g, X(q.pos) - s * 0.36, Y(q.pos) - s * 0.36, s * 0.72, s * 0.72, s * 0.1); fill(g, 'rgba(238,95,135,.35)'); g.fillStyle = '#fff'; g.font = `${s * 0.6}px "Gasoek One", sans-serif`; g.textAlign = 'center'; g.fillText('?', X(q.pos), Y(q.pos) + s * 0.22); g.textAlign = 'left'; return; }
        trap(g, q, X(q.pos), Y(q.pos), s, { t: now, hot, off: st && st.off, ghost: kn ? 1 : 0.75, k: view && view.hit === i ? 1 : undefined }); });
      // 무덤 냄비와 열지도
      if (sn) for (let p = 0; p < NC; p++) { const n = sn.cell[p] >> 8 & 255; if (!n || !seen(p)) continue; if (o.heat) { const a = Math.min(0.85, 0.25 + n * 0.09), r = s * (0.9 + Math.min(1.2, n * 0.08)), q = g.createRadialGradient(X(p), Y(p), 0, X(p), Y(p), r); q.addColorStop(0, `rgba(238,60,110,${a})`); q.addColorStop(1, 'rgba(238,60,110,0)'); g.fillStyle = q; g.fillRect(X(p) - r, Y(p) - r, r * 2, r * 2); } }
      // 뒤에서 가르치는 동안 요즘 죽는 자리
      if (o.fell && o.heat) { let mx = 0; for (let p = 0; p < NC; p++) mx = Math.max(mx, o.fell[p]); if (mx > 0.5) for (let p = 0; p < NC; p++) { const v = o.fell[p] / mx; if (v < 0.03) continue; const r = s * (0.7 + 0.9 * v), q = g.createRadialGradient(X(p), Y(p), 0, X(p), Y(p), r); q.addColorStop(0, `rgba(255,70,120,${0.2 + 0.65 * v})`); q.addColorStop(1, 'rgba(255,70,120,0)'); g.fillStyle = q; g.fillRect(X(p) - r, Y(p) - r, r * 2, r * 2); } }
      ladle(g, X(m.goal), Y(m.goal), s, now);
      m.items.forEach((a, i) => { if (sn && sn.taken[i]) return; if (!seen(a.pos)) return; const ti = m.traps.findIndex(q => q.trig === 3 && q.pos === a.pos), st = ti >= 0 && sn && sn.trap[ti]; oval(g, X(a.pos), Y(a.pos) + s * 0.3, s * 0.26, s * 0.08); fill(g, 'rgba(20,12,28,.3)'); item(g, a.type, X(a.pos), Y(a.pos) + Math.sin(now * 2 + i) * s * 0.02, s * 0.95); if (ti >= 0 && !(st && st.off) && (!eyes || st.now)) trap(g, eyes && st.now === 1 ? { trig: 3, eff: 3, period: 5 } : m.traps[ti], X(a.pos), Y(a.pos), s, { t: now, ghost: !sn || st.book ? 1 : 0.7 }); });
      if (sn && o.pots) for (let p = 0; p < NC; p++) { const n = sn.cell[p] >> 8 & 255; if (!n || !seen(p)) continue; const k = Math.min(4, n); for (let i = 0; i < k; i++) pot(g, X(p) + (i % 2 ? 1 : -1) * s * 0.05 * i, Y(p) + s * 0.16 - i * s * 0.15, s * 0.72, { up: 1, tilt: ((p * 7 + i * 5) % 7 - 3) * 0.06 }); if (n > 4) { g.font = `${Math.max(9, s * 0.4)}px "Gasoek One", sans-serif`; g.textAlign = 'center'; g.lineWidth = Math.max(2, s * 0.12); g.strokeStyle = C.ink; g.strokeText(n, X(p), Y(p) - s * 0.5); g.fillStyle = '#fff'; g.fillText(n, X(p), Y(p) - s * 0.5); g.textAlign = 'left'; } }
      // 주인이 고칠 때: 어제 쌓인 냄비와, 손님들이 이미 아는 함정
      if (o.edit && o.pile) { g.save(); g.globalAlpha = 0.5; for (const [p, n] of o.pile) for (let i = 0; i < Math.min(3, n); i++) pot(g, X(p) + (i % 2 ? 1 : -1) * s * 0.05 * i, Y(p) + s * 0.2 - i * s * 0.14, s * 0.6, { up: 1 }); g.restore(); }
      if (o.edit && o.spotted) for (const p of o.spotted) { if (!m.traps.some(q => q.pos === p)) continue; const x = X(p) + s * 0.3, y = Y(p) - s * 0.32; box(g, x - s * 0.19, y - s * 0.17, s * 0.38, s * 0.34, s * 0.05); fill(g, C.enamel); line(g, Math.max(1, s * 0.04), C.ink); g.beginPath(); g.moveTo(x - s * 0.09, y); g.lineTo(x - s * 0.02, y + s * 0.07); g.lineTo(x + s * 0.1, y - s * 0.08); line(g, Math.max(1.2, s * 0.06), C.gloveDark); }
      // 어둠
      if (sn && !o.edit) { for (let p = 0; p < NC; p++) { const v = sn.cell[p], lit = v >> 2 & 1; if (lit) continue; const mine = v >> 3 & 1, book = v >> 4 & 1; let a = mine ? 0.12 : book ? 0.24 : 0.42; if (eyes) a = seen(p) ? (mine ? 0.2 : 0.36) : 1; g.fillStyle = `rgba(35,26,43,${a})`; g.fillRect((p % W) * s, ((p / W) | 0) * s, s + 0.5, s + 0.5); } }
      if (sn) m.mons.forEach((_, i) => { const a = sn.mons[i], near = sn.cell[a.pos] >> 2 & 1; if (eyes && !near) return; const pf = view.mfrom && view.mfrom[i] !== undefined ? view.mfrom[i] : a.pos, k = view.k === undefined ? 1 : view.k; jelly(g, X(pf) + (X(a.pos) - X(pf)) * k, Y(pf) + (Y(a.pos) - Y(pf)) * k, s, a.st, now + i); });
      else m.mons.forEach((p, i) => jelly(g, X(p), Y(p), s, 0, now + i));
      if (sn) {
        let k = view.k === undefined ? 1 : view.k, a = view.from === undefined ? sn.pos : view.from, far = Math.abs(a % W - sn.pos % W) + Math.abs((a / W | 0) - (sn.pos / W | 0)) > 1; if (far) { a = k < 0.5 ? a : sn.pos; k = 1; if (view.k < 0.5) k = 0; }
        const b = far && view.k < 0.5 ? a : sn.pos, x = X(a) + (X(b) - X(a)) * k, y = Y(a) + (Y(b) - Y(a)) * k;
        if (sn.lamp && !view.dead) { const r = s * 4.6, q = g.createRadialGradient(x, y, s * 0.4, x, y, r); q.addColorStop(0, 'rgba(255,214,120,.42)'); q.addColorStop(0.55, 'rgba(255,196,100,.14)'); q.addColorStop(1, 'rgba(255,196,100,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
        const L = view.look || {}; if (view.dead) { const d = Math.min(1, view.dead), up = Math.sin(d * PI) * s * 1.1; if (view.won) { hero(g, x, y - Math.abs(Math.sin(d * PI * 3)) * s * 0.3, s * 1.15, { ...L, lamp: 1 }); ladle(g, x, y - s * 1.05, s * 0.9, now); } else { g.save(); g.globalAlpha = 1 - d; hero(g, x, y - d * s * 0.9, s * 1.05, { ...L, hurt: 1, bare: 1 }); g.restore(); pot(g, x, y + s * 0.1 - up, s * 0.75, { up: 1, tilt: d * PI * 2, dents: L.dents, color: L.color, dark: L.dark, light: L.light }); } }
        else hero(g, x, y, s * 1.05, { ...L, face: view.face, walk: view.walk ? view.k : 0, lamp: sn.lamp, hurt: sn.evT >= 0 && sn.evE === 0 || sn.evM, stuck: sn.stuck > 0 });
      }
      this.fx = this.fx.filter(f => now - f.t0 < 1.2); for (const f of this.fx) { const u = (now - f.t0) / 1.2; g.save(); g.globalAlpha = u < 0.7 ? 1 : (1 - u) / 0.3; g.font = `${Math.max(13 * this.dpr, s * 0.62)}px "Gasoek One", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; const w = g.measureText(f.text).width / 2, x = Math.max(w + 4, Math.min(s * W - w - 4, X(f.p))), y = Math.max(s * 0.9, Y(f.p) - s * (0.75 + u * 0.7)); g.lineWidth = Math.max(3, s * 0.18); g.strokeStyle = C.ink; g.strokeText(f.text, x, y); g.fillStyle = f.color; g.fillText(f.text, x, y); g.restore(); }
      if (o.mark !== undefined && o.mark >= 0) { const x = (o.mark % W) * s, y = ((o.mark / W) | 0) * s; g.lineWidth = Math.max(2, s * 0.09); g.strokeStyle = o.markOk === false ? '#ffb3c6' : '#fff'; g.strokeRect(x + 1, y + 1, s - 2, s - 2); glove(g, x + s * 0.95, y + s * 1.05, s * 1.1); }
    }
  }
  TD.draw = { pot, item, ladle, trap, hero, jelly, glove, EFF }; TD.Board = Board;
});
