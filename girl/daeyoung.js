// 백대영 새 시안 셋: A 게이머 방송인, B 아이돌 무대, C 사이버펑크
(function (root) {
  'use strict';
  const CK = root.CK, V = CK.V, { mix, smooth, clamp, curve, shell } = CK, DS = 2, sgn = [1, -1];
  const SKIN = { light: '#fff0e6', deep: '#efb9a8', blush: '#f78a7c', shade: [.92, .78, .80], line: '#a05044', hairShade: '#eac4bc' }, skinC = CK.mixc(SKIN.light, SKIN.deep, .05);
  const D = Math.PI / 180, ringP = (az, y, r, zk) => [Math.sin(az * D) * r, y, -.012 + Math.cos(az * D) * r * (zk || 1.04)];
  Object.assign(CK.MOODS, {
    d_smile: { up: .85, browJoy: .5, blush: .3 }, d_smug: { blinkL: .32, blinkR: .32, browUp: .45, grin: .55, up: .9, gazeX: .15, blush: .2 }, d_focus: { browAngry: .45, eyeAngry: .25, up: .1, blinkL: .08, blinkR: .08 }, d_think: { browUp: .5, browSad: .25, U: .35, gazeX: -.6, gazeY: .55 },
    d_nervous: { browSad: 1, wide: .25, wave: .8, I: .35, iris: .86, gazeX: .25, gloom: .15 }, d_ouch: { cross: 1, browSad: .7, E: .9, blush: .5, hatch: .3 }, d_shock: { wide: 1, browUp: 1, O: 1.3, iris: .74 }, d_scream: { wide: 1, browSad: 1, browUp: .6, A: 1.75, iris: .60, gloom: .6 }, d_rage: { eyeAngry: .9, browAngry: 1, A: 1.35, down: .3, blush: .45, hatch: .3, iris: .9 },
    d_sulk: { eyeAngry: .25, browAngry: .6, browSad: .2, U: .55, down: .35, puff: 1, blush: .85, hatch: .5, gazeX: -.75 }, d_sus: { blinkL: .45, blinkR: .45, browAngry: .5, down: .45, gazeX: .75 }, d_cry: { eyeSad: 1, browSad: 1, wave: 1, A: .35, blush: .6 }, d_cryjoy: { joyL: 1, joyR: 1, browSad: .8, A: 1.4, blush: .8 },
    d_joy: { joyL: 1, joyR: 1, A: 1.6, up: .7, browJoy: 1, blush: .6 }, d_shy: { eyeSad: .25, browSad: .7, blush: 1, hatch: .9, wave: .35, gazeX: .7, gazeY: -.4 }, d_blank: { blinkL: .28, blinkR: .28, iris: .80, gloom: .45, down: .1 }, d_squeeze: { cross: 1, browSad: .6, A: .7, blush: .4 }
  });
  const skinMat = { shade: SKIN.shade, line: SKIN.line, edge: .02, soft: .03, rim: .3 };
  const skinAll = (rig, P, o) => { let G = rig.geo(); CK.skinChest(G, skinC, { y0: o.chest || 1.16 }); P.wearGeo(G.build(), Object.assign({ map: CK.tex(collarbone(), { wrapS: THREE.RepeatWrapping }) }, skinMat)); G = rig.geo(); if (o.arm) for (const s of sgn) CK.armLoft(G, s, { x0: o.arm, x1: .518, col: skinC, nt: 12 }); else CK.skinArms(G, skinC); if (o.legs !== false) CK.skinLegs(G, skinC, { y1: o.y1 || .48 }); P.wearGeo(G.build(), skinMat); };
  const bangBones = { names: ['bang0', 'bang1'] }, bangChain = rig => ({ names: rig.chain('bang', 'Head', [[.0, 1.545, .112], [.0, 1.52, .115]]), stiff: 420, drag: 11, grav: .1, wind: .35 }), wB = CK.joined(['bang0', 'bang1'], [.55, .82], 'Head');
  const stampPin = (G, c, n, s, w) => { CK.badge(G, c, n, s, '#f3f4fb', w, 'round'); CK.badge(G, V.add(c, V.mul(V.norm(n), s * .22)), n, s * .72, '#e5304a', w, 'round'); };
  const face = (iris, hairLine, socks, lash) => ({ skin: SKIN, iris, lash: lash || '#231b30', lashMid: '#5a4050', brow: hairLine, through: .5, socks });

  // ======================= A. 게이머 방송인: 결이 가벼운 단발, 흘러내린 바람막이, 하이웨이스트 반바지 =======================
  const A = { h: '#e3cdb0', hd: '#c9a988', m: '#6fa09c', md: '#4a7a7c', st: '#c3b79d', white: '#f3ecdf', ink: '#2b2d40', ink2: '#3d4058', coral: '#c07a6c' };
  const BL = s => [[s * .108, 1.460, .010], [s * .118, 1.410, .012], [s * .128, 1.366, .016]], BB = [[0, 1.460, -.118], [0, 1.410, -.122], [0, 1.366, -.128]];
  // look: 'stream' 방송 옷, 나머지는 girl/looks.js
  CK.daeyoung = look => { const L = CK.LOOKS[look] || CK.LOOKS.stream; return { name: '백대영', look: CK.LOOKS[look] ? look : 'stream', closet: { no: ['bell'], pin: -1, ear: A.h }, shape: { eye: 1.17, eyeTilt: .10, eyeGap: -.0010, jaw: .075, face: .965, head: .95, leg: 1.07, shoulder: .97 },
    chains: rig => [bangChain(rig), { names: rig.chain('bobL', 'Head', BL(1).map(CK.wide)), stiff: 120, drag: 6, grav: .6 }, { names: rig.chain('bobR', 'Head', BL(-1).map(CK.wide)), stiff: 120, drag: 6, grav: .6 }, { names: rig.chain('bobB', 'Head', BB), stiff: 130, drag: 7, grav: .6 }],
    face: face({ scale: 1.13, top: '#1f545c', mid: '#4a9c96', low: '#b7ddcb', glow: '#f1fbf4', ring: '#0b2f3d', pupil: '#0a2733', pattern: (g, rx, ry) => { g.save(); g.scale(1, ry / rx); g.strokeStyle = 'rgba(230,255,246,.6)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.stroke(); g.lineCap = 'round'; g.lineWidth = 7; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -58); g.lineTo(0, -84); g.stroke(); } g.restore(); } }, '#a87f62', '#f3ecdf'),
    wear(rig, P) { hair(rig, P, L); L.wear(rig, P); } }; };
  CK.LOOKS = { stream: { name: '방송 옷', headset: 1, wear: stream } };
  CK.DAEYOUNG = CK.daeyoung('stream');
  function hair(rig, P, L) {
      const rnd = CK.rand(31), st = { shade: [.86, .72, .70], strand: [.90, .80, .72], shineC: '#fffdf4', line: '#6b4334', shine: .9 }, ms = { shade: [.70, .76, .84], strand: [.84, .92, .92], shineC: '#eef6f2', line: '#3a5558', shine: .6 }, hc = (y0, y1) => t => CK.mixc(A.h, A.hd, smooth(1.60, 1.38, mix(y0, y1, t)) * .75), mc = t => CK.mixc(A.md, A.m, smooth(0, .6, t));
      let G = CK.wideGeo(rig), M = CK.wideGeo(rig); const line = curve([[0, 36], [30, 32], [52, 14], [64, -2], [78, -10], [95, -16], [120, -36], [180, -50]]); CK.cap(G, line, y => hc(y, y)(0), .006);
      const wBob = az => { const a = Math.abs(az), b = a < 125 ? (az > 0 ? 'bobL' : 'bobR') : 'bobB', c = a < 125 ? null : az > 0 ? 'bobL' : 'bobR'; const f = CK.byY([b + 0, b + 1, b + 2], [1.460, 1.410, 1.366]); return f; };
      for (let L = 0; L < 2; L++) for (let i = 0; i < 17; i++) { const az = mix(-296, -64, i / 16) + (L ? 7 : 0), a = az < -180 ? az + 360 : az, j = (rnd() - .5), flick = (i % 3 === 0 ? 1 : i % 3 === 1 ? .35 : -.35) + j * .4, len = .012 * j + (Math.abs(a) > 140 ? .006 : 0), r = L ? .104 : .116, y1 = 1.372 + len + (L ? -.004 : 0); CK.strand(G, [shell(a * .85, 68, .014), shell(a, 44, .034 - L * .010), shell(a, 16, .040 - L * .010), ringP(a, 1.452, r + .006), ringP(a + j * 6, 1.412, r + .004), ringP(a + j * 10 + flick * 4, y1, r + .012 * flick + .004)], L ? .021 : .0235, hc(1.60, 1.38), { wy: wBob(a), nt: 34 }); }
      for (let i = 0; i < 15; i++) { const az = mix(-290, -70, i / 14), a = az < -180 ? az + 360 : az, j = rnd() - .5, out = i % 2 ? .020 : .002; CK.strand(M, [shell(a, 30, .008), shell(a, 4, .012), ringP(a, 1.440, .100), ringP(a + j * 8, 1.395, .101), ringP(a + j * 16, 1.352 + j * .014, .104 + out)], .0205, mc, { wy: wBob(a), nt: 30 }); }
      CK.crown(G, 14, hc(1.62, 1.50));
      P.hair(G.build(), st); P.hair(M.build(), ms);
      G = rig.geo(); M = rig.geo(); const B = CK.bangsFrom(G, 14, wB), Bm = CK.bangsFrom(M, 14, wB), c = hc(1.6, 1.47);
      B(2, [[.004, 1.552, .121], [-.004, 1.524, .123], [-.014, 1.497, .119]], .0165, c); B(-16, [[-.028, 1.548, .118], [-.044, 1.520, .114], [-.056, 1.494, .104]], .0175, c); B(-34, [[-.056, 1.542, .106], [-.076, 1.512, .094], [-.088, 1.482, .080]], .0165, c); B(-52, [[-.080, 1.534, .088], [-.097, 1.494, .070], [-.104, 1.446, .062]], .0150, c);
      B(24, [[.034, 1.552, .118], [.046, 1.524, .116], [.050, 1.498, .110]], .0150, c); B(42, [[.064, 1.546, .104], [.084, 1.516, .092], [.094, 1.486, .078]], .0160, c); B(56, [[.084, 1.534, .086], [.100, 1.492, .068], [.106, 1.446, .060]], .0145, c);
      B(-6, [[-.010, 1.552, .124], [-.022, 1.528, .125], [-.030, 1.506, .121]], .0055, c, { lift: .004 }); B(32, [[.048, 1.550, .115], [.064, 1.526, .110], [.076, 1.508, .100]], .0052, c, { lift: .005 }); B(-44, [[-.070, 1.542, .100], [-.094, 1.520, .084], [-.114, 1.508, .062]], .0052, c, { lift: .006 });
      const sc = t => CK.mixc('#b9a486', A.st, t); Bm(-26, [[-.044, 1.546, .115], [-.064, 1.518, .107], [-.076, 1.482, .096]], .0062, sc, { lift: .004 }); Bm(50, [[.076, 1.542, .096], [.094, 1.506, .081], [.103, 1.462, .070]], .0055, sc, { lift: .004 });
      for (const s of sgn) { const S = s > 0 ? 'bobL' : 'bobR', wy = CK.byY([S + 0, S + 1, S + 2], [1.460, 1.410, 1.366]); CK.strand(G, [shell(s * 40 + 6, 62, .018), shell(s * 62, 36, .034), [s * .096, 1.488, .066], [s * .102, 1.436, .066], [s * .098, 1.392, .072], [s * .086, 1.356, .078]], .0165, hc(1.6, 1.38), { wy, nt: 36, up: (t, q) => V.norm(V.lerp(CK.outOf(q), [s * .55, .05, .83], smooth(.25, .7, t))) }); CK.strand(M, [shell(s * 50 + 6, 56, .014), shell(s * 70, 28, .030), [s * .106, 1.470, .046], [s * .112, 1.418, .046], [s * .112, 1.372, .054], [s * .126, 1.340, .058]], .0110, mc, { wy, nt: 36, up: (t, q) => V.norm(V.lerp(CK.outOf(q), [s, 0, .45], smooth(.4, .9, t))) }); }
      CK.strand(G, [[.004, 1.628, .004], [.000, 1.655, .012], [-.018, 1.674, .030], [-.044, 1.668, .044]], .0070, hc(1.6, 1.6), { up: () => [0, .3, 1], thick: .004 });
      const bg = G.build(), mg = M.build(); P.hair(bg, st); P.hair(mg, ms); P.bangs(bg); P.bangs(mg);
      if (L.headset) {
      // 머리핀, 헤드셋
      G = rig.geo(); { const q = shell(44, 34, .044), u = CK.outOf(q); for (const k of [0, 1]) CK.strip(G, { pts: [V.add(q, [-.012, -.014 * k + .006, k * .003]), V.add(q, [.014, -.014 * k, k * .003 - .008])], up: () => u, width: .0026, thick: .003, col: A.coral, w: [['Head', 1]], nt: 4, line: .7 }); } P.wearGeo(G.build(), { shade: [.80, .60, .70], line: '#6b2030', side: DS });
      G = CK.wideGeo(rig); CK.headset(G, { off: .040, x: .116, y: 1.482, z: .000, band: A.ink2, pad: A.ink, shell: A.white, accent: A.m, plate: A.coral, mic: 1 }); P.wearGeo(G.build(), { shade: [.72, .74, .90], line: '#1b1c30', side: DS, rim: .35 });
      }
    }
  function stream(rig, P) {
      skinAll(rig, P, {});
      // 민소매 하이넥 상의
      let G = rig.geo(); CK.bodice(G, { y0: 1.060, hi: th => 1.232 + .134 * Math.pow(Math.abs(Math.cos(th)), 1.0), off: .0025, col: A.ink }); CK.neckBand(G, 1.338, 1.392, .0480, A.ink); for (const s of sgn) CK.strip(G, { pts: [CK.onBody(s * .070, 1.075, .004), CK.onBody(s * .066, 1.12, .004), CK.onBody(s * .080, 1.19, .005), CK.onBody(s * .070, 1.25, .005), CK.onBody(s * .050, 1.31, .005)], up: (t, p) => V.norm([p[0] * 3, .1, .5]), width: .0036, thick: .0012, col: A.m, w: (t, p) => CK.bodyW(p[1]), nt: 24, line: 0 }); P.wearGeo(G.build(), { map: CK.tex(creases('rgba(120,130,190,.30)'), { wrapS: THREE.RepeatWrapping }), shade: [.60, .62, .82], line: '#0d0e1f', side: DS, edge: .06, rim: .45 });
      // 반바지, 벨트, 양말, 운동화
      G = rig.geo(); CK.shorts(G, { y0: 1.082, hem: .812, ease: .006, flare: .005, col: '#565a74', lining: A.ink, cuff: A.white, cuffH: .012 }); P.wearGeo(G.build(), { map: CK.tex(creases('rgba(24,26,60,.32)'), { wrapS: THREE.RepeatWrapping }), shade: [.66, .66, .84], line: '#171a35', side: DS, rim: .3 });
      G = rig.geo(); CK.belt(G, { y0: 1.052, y1: 1.076, off: .0125, col: A.white }); { const b = CK.onBody(0, 1.064, .018); CK.strip(G, { pts: [[-.015, 1.064, b[2]], [.015, 1.064, b[2]]], up: () => [0, 0, 1], width: .0115, thick: .004, col: A.coral, w: [['Spine', 1]], nt: 4 }); } P.wearGeo(G.build(), { shade: [.72, .74, .9], line: '#23243c', side: DS });
      G = rig.geo(); CK.stocking(G, 1, { top: .700, col: A.ink2, band: A.m, bandH: .018 }); CK.stocking(G, -1, { top: .505, col: A.ink2, band: A.m, bandH: .014 }); P.wearGeo(G.build(), { shade: [.62, .62, .82], line: '#0d0e1f', side: DS, rim: .5 });
      CK.tuckFeet(P.skinB); G = rig.geo(); CK.boots(G, { top: .165, col: A.white, strap: A.m, trim: A.m, sole: A.ink, fat: .010 }); P.wearGeo(G.build(), { shade: [.80, .78, .86], line: '#3a384a', side: DS, rim: .3 });
      // 어깨에서 흘러내린 바람막이
      const js = { shade: [.80, .78, .86], line: '#4a4658', side: DS, edge: .08, rim: .25 }; G = rig.geo(); CK.slungJacket(G, { y0: 1.090, y1: 1.238, ease: .026, flare: .010, col: (p, u, t) => t < .10 ? A.m : t > .90 ? A.ink2 : A.white, lining: A.md, gap: .62 }); P.wearGeo(G.build(), js);
      G = rig.geo(); const lr = curve([[0, .062], [.06, .066], [.3, .058], [.55, .055], [.8, .057], [.90, .050], [.93, .034], [1, .032]]), ld = curve([[0, .070], [.06, .076], [.3, .066], [.55, .064], [.8, .072], [.90, .058], [.93, .035], [1, .033]]); for (const s of sgn) CK.puffSleeve(G, s, { x0: .182, x1: .505, r: lr, drop: ld, wrinkle: .0028, nt: 60, col: t => t < .035 ? A.ink2 : t > .925 ? A.ink2 : t > .60 && t < .64 ? A.ink2 : t > .64 ? A.m : A.white, lining: A.md }); P.wearGeo(G.build(), Object.assign({ map: CK.tex(creases('rgba(140,126,140,.28)'), { wrapS: THREE.RepeatWrapping }) }, js));
      G = rig.geo(); CK.armband(G, 1, { x0: .204, x1: .266, r: .0715, slope: -.001, col: '#d0b062' }); P.wearGeo(G.build(), { map: CK.tex(band(), { wrapS: THREE.RepeatWrapping }), shade: [.84, .72, .66], line: '#6a4a22', side: DS });
      G = rig.geo(); stampPin(G, CK.onBody(-.046, 1.262, .006), [-.2, .25, 1], .0125, CK.bodyW(1.262)); P.wearGeo(G.build(), { shade: [.8, .66, .78], line: '#6b1a2a', side: DS });
      CK.handColor(P, P.skinB, 1, A.ink, true); CK.handColor(P, P.skinB, -1, A.ink, true); CK.addPuff(P);
    }
  CK.DY = { A, D, DS, sgn, skinAll, creases: k => creases(k), fold, stampPin, band: k => band(k) };

  // ---- 그림 ----
  function collarbone() { const c = CK.canvas(1024, 512), g = c.getContext('2d'), Y = y => (y - 1.16) / (1.366 - 1.16) * 512; for (const o of [0, 1024]) for (const s of [-1, 1]) { fold(g, o + s * 26, Y(1.318), o + s * 200, Y(1.332), 9, s * 10, 'rgba(226,150,140,.55)'); fold(g, o + s * 22, Y(1.312), o + s * 60, Y(1.322), 8, 0, 'rgba(214,130,124,.45)'); } return c; }
  function fold(g, x0, y0, x1, y1, w, bend, c) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend; g.fillStyle = c; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1); g.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0); g.fill(); }
  function creases(k) { const c = CK.canvas(1024, 1024), g = c.getContext('2d'), r = CK.rand(8); for (let i = 0; i < 26; i++) { const x = r() * 1024, y = 60 + r() * 860, a = (r() - .5) * 1.1, l = 90 + r() * 130; fold(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 7 + r() * 7, (r() - .5) * 40, k); } return c; }
  function corset() { const c = CK.canvas(1024, 1024), g = c.getContext('2d'); g.strokeStyle = 'rgba(190,110,160,.55)'; g.lineWidth = 4; for (const u of [70, 150, 360, 512, 664, 874, 954]) { g.beginPath(); g.moveTo(u, 0); g.bezierCurveTo(u, 300, u + (u < 512 ? 14 : -14), 600, u, 1024); g.stroke(); } for (const o of [0, 1024]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) fold(g, o + s * 80, 120 + i * 90, o + s * 150, 150 + i * 90, 8, 12, 'rgba(170,120,190,.32)'); return c; }
  function band(ink) { const c = CK.canvas(1024, 256), g = c.getContext('2d'); ink = ink || '#25263f'; g.fillStyle = ink; g.fillRect(0, 10, 1024, 12); g.fillRect(0, 234, 1024, 12); g.font = '900 134px "Gothic A1", "Noto Sans CJK KR", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const u of [1 / 6, .5, 5 / 6]) { g.save(); g.translate((u + .045) * 1024, 134); g.scale(.56, 1); g.fillText('사고조사', 0, 0); g.restore(); } return c; }
})(typeof self !== 'undefined' ? self : globalThis);
