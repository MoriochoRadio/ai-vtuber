// 백대영의 옷장: 무대 의상, 손해사정사 정장, 쉬는 날 후드, 별무늬 잠옷. 머리와 얼굴은 daeyoung.js 그대로이고 옷만 바뀝니다.
(function (root) {
  'use strict';
  const CK = root.CK,
    V = CK.V,
    { mix, smooth, curve } = CK,
    { DS, sgn, skinAll, creases } = CK.DY,
    UC = [['UpperChest', 1]],
    on = CK.onBody,
    wrap = c => CK.tex(c, { wrapS: THREE.RepeatWrapping });
  // 한 벌의 천: 그늘 색, 외곽선 색, 주름 그림
  const cloth = (P, G, line, shade, map) => P.wearGeo(G.build(), Object.assign({ shade: shade || [0.8, 0.78, 0.88], line, side: DS, edge: 0.05, rim: 0.3 }, map && { map: wrap(map) }));
  const end = P => CK.addPuff(P);
  const shoe = (rig, P, o, line) => {
    CK.tuckFeet(P.skinB);
    const G = rig.geo();
    CK.boots(G, o);
    cloth(P, G, line);
  };

  // ---- 무대 의상: 박하색 주름치마, 커다란 리본, 흰 장갑 ----
  function idol(rig, P) {
    const M = '#7fc4bb',
      MD = '#3f8f8c',
      W = '#fffaf2',
      R = '#e0788a',
      GO = '#e2bf63',
      ink = '#2c5a5c';
    skinAll(rig, P, { y1: 0.48 });
    let G = rig.geo();
    CK.bodice(G, { y0: 1.05, hi: th => 1.24 + 0.126 * Math.pow(Math.abs(Math.cos(th)), 1.0), off: 0.003, col: (t, th) => (Math.cos(th) > 0 && Math.abs(Math.sin(th)) < 0.34 ? W : M) });
    CK.neckBand(G, 1.338, 1.388, 0.048, W);
    for (const s of sgn)
      CK.strip(G, { pts: [on(s * 0.03, 1.07, 0.006), on(s * 0.036, 1.16, 0.006), on(s * 0.04, 1.25, 0.006), on(s * 0.03, 1.33, 0.006)], up: () => [0, 0.1, 1], width: 0.0034, thick: 0.0016, col: GO, w: (t, p) => CK.bodyW(p[1]), nt: 22, line: 0 });
    cloth(P, G, ink, [0.74, 0.8, 0.88], creases('rgba(60,120,130,.24)'));
    // 속바지, 치마 두 겹
    G = rig.geo();
    CK.shorts(G, { y0: 1.07, hem: 0.845, ease: 0.003, flare: 0.002, col: W, lining: W });
    cloth(P, G, ink);
    const sk = { y0: 1.074, y1: 0.8, pleats: 20, deep: 0.011, profile: [[0, 0.1], [0.06, 0.112], [0.2, 0.158], [0.5, 0.2], [1, 0.246]] };
    G = rig.geo();
    CK.frill(G, Object.assign({}, sk, { y1: 0.778, pleats: 34, deep: 0.014, profile: [[0, 0.096], [0.06, 0.106], [0.2, 0.15], [0.5, 0.194], [1, 0.25]], col: () => W, lining: '#e9dfe2' }));
    cloth(P, G, '#8a7480', [0.86, 0.8, 0.88]);
    G = rig.geo();
    CK.skirt(G, Object.assign({}, sk, { nt: 30, col: t => (t > 0.9 && t < 0.95 ? GO : CK.mixc(M, MD, smooth(0.1, 1, t) * 0.7)), lining: '#2f7274' }));
    cloth(P, G, ink, [0.7, 0.78, 0.88]);
    G = rig.geo();
    CK.belt(G, { y0: 1.048, y1: 1.082, off: 0.007, col: W });
    CK.bow(G, { at: [0, 1.066, -0.066], up: [0, 0, -1], right: [-1, 0, 0], size: 0.12, col: R, dark: '#b04e66', w: [['Spine', 0.5], ['Hips', 0.5]] });
    for (const s of sgn) CK.strip(G, { pts: [[0, 1.06, -0.08], [s * 0.05, 0.95, -0.2], [s * 0.08, 0.8, -0.26]], up: () => [0, 0.3, -1], width: t => mix(0.014, 0.028, t), col: R, w: [['Hips', 1]], nt: 18 });
    const k = on(0, 1.3, 0.014);
    CK.bow(G, { at: k, up: [0, 0.15, 1], right: [1, 0, 0], size: 0.046, col: R, dark: '#b04e66', w: UC });
    CK.badge(G, V.add(k, [0, 0, 0.014]), [0, 0.1, 1], 0.011, GO, UC, 'star');
    cloth(P, G, '#6b2a3c', [0.82, 0.68, 0.78]);
    // 떨어진 퍼프 소매, 장갑
    G = rig.geo();
    const r = curve([[0, 0.05], [0.16, 0.064], [0.5, 0.07], [0.84, 0.058], [0.93, 0.043], [1, 0.047]]);
    for (const s of sgn) CK.puffSleeve(G, s, { x0: 0.15, x1: 0.268, r, wrinkle: 0.0028, nt: 30, col: t => (t > 0.88 || t < 0.05 ? M : W), lining: MD });
    for (const s of sgn) CK.gloveArm(G, s, { x0: 0.37, col: W, band: M });
    cloth(P, G, '#5c6f78', [0.82, 0.82, 0.92], creases('rgba(120,140,160,.24)'));
    for (const s of sgn) CK.handColor(P, P.skinB, s, W);
    G = rig.geo();
    for (const s of sgn) CK.stocking(G, s, { top: 0.66, col: W, band: M, bandH: 0.02 });
    cloth(P, G, '#8a8a9c', [0.84, 0.84, 0.94]);
    shoe(rig, P, { top: 0.3, col: W, strap: M, trim: M, sole: MD, fat: 0.009 }, ink);
    end(P);
  }

  // ---- 손해사정사 시절 정장: 흰 셔츠, 넥타이, 조끼, 긴 바지 ----
  function suit(rig, P) {
    const W = '#fbf8f2',
      N = '#3a4560',
      ND = '#29324a',
      T = '#a8433f',
      ink = '#161c2e';
    skinAll(rig, P, { arm: 0.43, chest: 1.325 }); // 옷 속의 팔과 가슴은 만들지 않습니다
    let G = rig.geo();
    CK.top(G, { y0: 1.02, y1: 1.366, ease: 0.004, flare: 0.002, col: () => CK.hex(W), vneck: (x, y) => (y > 1.34 && Math.abs(x) < (y - 1.34) * 1.1) || (Math.abs(x) > 0.07 && y > 1.12 && y < 1.285) }); // 조끼에 가려지는 옆가슴은 비워 둠. 팔을 따라 움직이다 조끼 밖으로 비치지 않게
    for (const s of sgn) CK.slimSleeve(G, s, { x0: 0.09, col: t => (t > 0.92 ? '#e8e4ee' : W), lining: '#d8d2de' });
    cloth(P, G, '#5b5870', [0.82, 0.82, 0.93], creases('rgba(120,120,160,.24)'));
    G = rig.geo();
    CK.neckBand(G, 1.345, 1.392, 0.0515, W);
    for (const s of sgn) CK.collarLeaf(G, s, { top: [[0.006, 1.366, 0.05], [0.044, 1.384, 0.026], [0.056, 1.394, -0.02], [0.03, 1.4, -0.066], [0, 1.402, -0.074]], foot: [[0.05, 1.318, 0.088], [0.0, 1.35, -0.088]], col: W });
    cloth(P, G, '#5b5870', [0.84, 0.84, 0.94]);
    G = rig.geo();
    const a = y => on(0, y, 0.012);
    CK.ball(G, V.add(a(1.345), [0, 0, 0.006]), [0.012, 0.012, 0.009], { col: T, w: UC, a: [0.9, 0, 0] });
    CK.strip(G, { pts: [a(1.338), a(1.28), a(1.215), on(0, 1.165, 0.0075), on(0, 1.12, 0.004)], up: () => [0, 0.1, 1], width: t => mix(0.008, 0.02, smooth(0, 0.9, t)), thick: 0.004, col: T, w: (t, p) => CK.bodyW(p[1]), nt: 24 });
    cloth(P, G, '#4e1616', [0.78, 0.6, 0.72]);
    // 바지, 그 위에 조끼
    G = rig.geo();
    CK.pants(G, { y0: 1.07, hem: 0.085, ease: 0.006, col: () => CK.hex(N), lining: ND });
    cloth(P, G, ink, [0.68, 0.7, 0.86], creases('rgba(16,20,48,.26)'));
    G = rig.geo();
    const open = y => (y > 1.15 ? 0.074 * smooth(1.15, 1.34, y) - 0.012 * smooth(1.18, 1.15, y) : y < 1.05 ? 0.012 * smooth(1.05, 1.0, y) - 0.012 * smooth(1.0, 1.05, y) : -0.012);
    CK.jacket(G, { y0: 1.0, y1: 1.318, ease: 0.019, flare: 0.006, open, col: () => CK.hex(N), lining: ND, dip: u => 0.022 * smooth(0.14, 0, Math.min(u, 1 - u)) });
    for (const y of [1.13, 1.09, 1.05]) CK.ball(G, V.add(on(0.008, y, 0.023), [0, 0, 0]), [0.0052, 0.0052, 0.003], { col: '#d0b062', w: CK.bodyW(y), a: [0.6, 0, 0], nt: 6, ns: 10 });
    cloth(P, G, ink, [0.68, 0.7, 0.86], creases('rgba(16,20,48,.2)'));
    // 완장과 도장 배지는 그대로 아낍니다
    G = rig.geo();
    CK.armband(G, 1, { x0: 0.19, x1: 0.25, r: 0.056, slope: 0.01, col: '#d0b062' });
    P.wearGeo(G.build(), { map: wrap(CK.DY.band()), shade: [0.84, 0.72, 0.66], line: '#6a4a22', side: DS });
    G = rig.geo();
    CK.DY.stampPin(G, on(-0.07, 1.24, 0.022), [-0.3, 0.2, 1], 0.011, CK.bodyW(1.24));
    cloth(P, G, '#6b1a2a');
    shoe(rig, P, { top: 0.11, col: '#4a3430', strap: '#5d443d', sole: '#2b1e1c', fat: 0.004 }, '#1f1412');
    end(P);
  }

  // ---- 쉬는 날 후드 ----
  function hood(rig, P) {
    const C = '#efb9ab',
      CD = '#cf8c80',
      W = '#fff6ec',
      ink = '#7a4038';
    skinAll(rig, P, { arm: 0.43, chest: 1.325 }); // 옷 속의 팔과 가슴은 만들지 않습니다
    let G = rig.geo();
    CK.shorts(G, { y0: 1.07, hem: 0.8, ease: 0.005, flare: 0.006, col: '#6b6f8c', lining: '#3d4058', cuff: W, cuffH: 0.012 });
    cloth(P, G, '#23253c', [0.7, 0.7, 0.86]);
    // 몸판: 앞주머니와 글자는 그림으로
    const c = CK.canvas(1024, 1024),
      g = c.getContext('2d');
    g.drawImage(creases('rgba(190,100,90,.26)'), 0, 0);
    for (const o of [0, 1024]) {
      g.strokeStyle = CD;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(o - 92, 250);
      g.lineTo(o + 92, 250);
      g.lineTo(o + 150, 90);
      g.lineTo(o + 150, 36);
      g.lineTo(o - 150, 36);
      g.lineTo(o - 150, 90);
      g.closePath();
      g.stroke();
      g.fillStyle = W;
      g.font = '900 64px "Gothic A1", sans-serif';
      g.textAlign = 'center';
      g.save();
      g.translate(o, 520);
      g.scale(0.62, -1);
      g.fillText('휴방', 0, 0);
      g.restore();
    }
    G = rig.geo();
    CK.top(G, { y0: 0.915, y1: 1.366, ease: 0.024, flare: 0.012, col: p => (p[1] < 0.945 ? CK.hex(W) : CK.hex(C)) });
    cloth(P, G, ink, [0.84, 0.7, 0.76], c);
    G = rig.geo();
    const r = curve([[0, 0.066], [0.1, 0.066], [0.5, 0.062], [0.84, 0.07], [0.9, 0.05], [0.93, 0.036], [1, 0.036]]),
      drop = curve([[0, 0.08], [0.1, 0.078], [0.5, 0.074], [0.84, 0.086], [0.9, 0.056], [0.93, 0.037], [1, 0.037]]);
    for (const s of sgn) CK.puffSleeve(G, s, { x0: 0.068, x1: 0.545, r, drop, wrinkle: 0.0026, nt: 60, col: t => (t > 0.905 ? W : C), lining: CD });
    cloth(P, G, ink, [0.84, 0.7, 0.76], creases('rgba(190,100,90,.24)'));
    // 모자는 목 뒤로 늘어뜨리고, 끈 두 가닥
    G = rig.geo();
    G.loft(12, 40, (t, th) => {
      const a = t * Math.PI * 2,
        back = smooth(0.2, -1, Math.cos(th)),
        R = 0.071 + 0.016 * back,
        h = 0.022 + 0.022 * back;
      return { p: [Math.sin(th) * (R + Math.cos(a) * 0.018), 1.342 + 0.012 * back + Math.sin(a) * h, -0.012 + Math.cos(th) * (R + Math.cos(a) * 0.018 + 0.03 * back)], uv: [th / 6.2832, t], col: C, w: UC, a: [0.9, 0, 0] };
    });
    CK.ball(G, [0, 1.285, -0.118], [0.088, 0.072, 0.036], { col: C, w: UC, nt: 14, ns: 22 });
    for (const s of sgn) {
      const q = y => on(s * (0.034 + (1.33 - y) * 0.06), y, 0.03);
      CK.strip(G, { pts: [V.add(q(1.33), [0, 0, 0.018]), q(1.29), q(1.25), q(1.235)], up: () => [0, 0.1, 1], width: 0.0035, thick: 0.003, col: W, w: (t, p) => CK.bodyW(p[1]), nt: 20 });
      CK.ball(G, q(1.228), [0.006, 0.01, 0.006], { col: W, w: CK.bodyW(1.228), nt: 6, ns: 10 });
    }
    cloth(P, G, ink, [0.84, 0.7, 0.76]);
    G = rig.geo();
    for (const s of sgn) CK.stocking(G, s, { top: s > 0 ? 0.3 : 0.24, col: W, band: C, bandH: 0.014 });
    cloth(P, G, '#8a7480', [0.86, 0.82, 0.9]);
    shoe(rig, P, { top: 0.13, col: '#f6ead8', strap: '#f6ead8', trim: '#fffdf6', sole: CD, fat: 0.016 }, ink);
    end(P);
  }

  // ---- 별무늬 잠옷 ----
  function night(rig, P) {
    const B = '#6f7fb8',
      BD = '#4d5a94',
      W = '#fbf7ee',
      ink = '#262c56',
      stars = (k, n) => {
        const c = CK.canvas(1024, 1024),
          g = c.getContext('2d'),
          r = CK.rand(k);
        g.drawImage(creases('rgba(40,48,110,.22)'), 0, 0);
        g.fillStyle = '#ffe9a6';
        for (let i = 0; i < n; i++) {
          g.save();
          g.translate(((i % 8) + 0.5 + (r() - 0.5) * 0.5) * 128, (Math.floor(i / 8) + 0.5 + (r() - 0.5) * 0.5) * (8192 / n));
          g.rotate(r() * 6);
          const q = 12 + r() * 12;
          g.beginPath();
          for (let j = 0; j < 10; j++) g[j ? 'lineTo' : 'moveTo'](Math.sin(j * 0.6283) * (j % 2 ? q * 0.45 : q), Math.cos(j * 0.6283) * (j % 2 ? q * 0.45 : q));
          g.fill();
          g.restore();
        }
        return c;
      };
    skinAll(rig, P, { arm: 0.43, chest: 1.325 }); // 옷 속의 팔과 가슴은 만들지 않습니다
    let G = rig.geo();
    CK.pants(G, { y0: 1.05, hem: 0.1, ease: 0.01, col: () => CK.hex(B), lining: BD, rx: curve([[0.06, 0.058], [0.3, 0.06], [0.52, 0.06], [0.7, 0.068], [0.86, 0.082], [0.92, 0.078]]), rz: curve([[0.06, 0.066], [0.3, 0.068], [0.52, 0.066], [0.7, 0.072], [0.86, 0.087], [0.92, 0.09]]) });
    cloth(P, G, ink, [0.72, 0.72, 0.9], stars(5, 64));
    G = rig.geo();
    CK.top(G, { y0: 0.94, y1: 1.362, ease: 0.017, flare: 0.02, col: p => (p[1] < 0.952 ? CK.hex(W) : CK.hex(B)) });
    cloth(P, G, ink, [0.72, 0.72, 0.9], stars(9, 64));
    G = rig.geo();
    const r = curve([[0, 0.06], [0.1, 0.06], [0.5, 0.056], [0.9, 0.062], [1, 0.064]]),
      drop = curve([[0, 0.07], [0.1, 0.07], [0.5, 0.066], [0.9, 0.078], [1, 0.08]]);
    for (const s of sgn) CK.puffSleeve(G, s, { x0: 0.068, x1: 0.5, r, drop, wrinkle: 0.0022, nt: 54, col: t => (t > 0.95 ? W : B), lining: BD });
    cloth(P, G, ink, [0.72, 0.72, 0.9], stars(3, 48));
    G = rig.geo();
    for (const s of sgn) CK.collarLeaf(G, s, { top: [[0.016, 1.322, 0.084], [0.05, 1.37, 0.03], [0.056, 1.385, -0.02], [0.03, 1.39, -0.066], [0, 1.392, -0.072]], foot: [[0.074, 1.268, 0.15], [0, 1.325, -0.1]], col: W });
    CK.strip(G, { pts: [on(0, 1.29, 0.025), on(0, 1.2, 0.025), on(0, 1.1, 0.026), on(0, 1.0, 0.03), on(0, 0.945, 0.04)], up: () => [0, 0, 1], width: 0.004, thick: 0.002, col: W, w: (t, p) => CK.bodyW(p[1]), nt: 30, line: 0 });
    for (const y of [1.25, 1.17, 1.09, 1.01]) CK.ball(G, on(0.012, y, 0.029), [0.006, 0.006, 0.004], { col: '#ffe9a6', w: CK.bodyW(y), a: [0.7, 0, 0], nt: 6, ns: 10 });
    cloth(P, G, ink, [0.84, 0.82, 0.92]);
    shoe(rig, P, { top: 0.12, col: W, strap: W, trim: '#ffffff', sole: BD, fat: 0.016 }, '#6a6480');
    end(P);
  }

  Object.assign(CK.LOOKS, {
    suit: { name: '손해사정사 정장', wear: suit, pose: { behind: 'clasp' } },
    hood: { name: '쉬는 날 후드', headset: 1, wear: hood },
    idol: { name: '무대 의상', rank: 1, wear: idol },
    night: { name: '별무늬 잠옷', rank: 2, wear: night }
  });
  CK.DAEYOUNG_STYLES = Object.keys(CK.LOOKS).map(k => [k, CK.LOOKS[k].name, CK.LOOKS[k].rank || 0]);
})(typeof self !== 'undefined' ? self : globalThis);
