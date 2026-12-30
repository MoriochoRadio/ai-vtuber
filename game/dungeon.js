// C로 짠 규칙과 신경망(core/)을 자바스크립트에서 쓰기 쉽게 감쌉니다.
TD_PART(function (root) {
  'use strict';
  const TD = root.TD, W = 26, H = 16, NC = W * H;
  Object.assign(TD, { W, H, NC, ROCK: 0, FLOOR: 1, DOOR: 2 });
  TD.ITEM = [
    { id: 'rice', name: '주먹밥', what: '먹으면 배 +80. 묵이에게 던지면 먹는 동안 꼼짝 안 해요.' },
    { id: 'oil', name: '기름병', what: '등불이 70걸음 더 타요.' },
    { id: 'sikhye', name: '식혜', what: '체력 +50.' },
    { id: 'key', name: '열쇠', what: '잠긴 문을 하나 열어요.' },
    { id: 'pin', name: '밀대', what: '함정을 막거나, 묵이를 눕히거나, 문을 부숴요. 한 번 쓰면 부러져요.' }
  ];
  TD.TRIG = [
    { id: 'step', name: '밟으면', what: '그 칸을 밟을 때마다', cost: 0 },
    { id: 'near', name: '다가오면', what: '옆 칸까지만 와도. 한 번 터지면 8걸음 쉼', cost: 1 },
    { id: 'time', name: '박자마다', what: '정해진 박자에 두 걸음씩 켜짐', cost: 0 },
    { id: 'grab', name: '물건을 집으면', what: '물건 밑에 숨겨 두는 미끼. 한 번만', cost: 0 }
  ];
  TD.EFF = [
    { id: 'fork', name: '포크', hits: '체력', what: '체력 -45', cost: 3, die: '포크에 콕' },
    { id: 'drain', name: '하수구', hits: '자리', what: '입구로 되돌아감', cost: 3 },
    { id: 'fan', name: '선풍기', hits: '불빛', what: '등불이 꺼지고 기름 -60', cost: 2 },
    { id: 'glove', name: '고무장갑', hits: '가방', what: '가방에서 하나를 가져감', cost: 2 },
    { id: 'taffy', name: '엿', hits: '시간', what: '6걸음 동안 못 움직임', cost: 2 },
    { id: 'clang', name: '냄비뚜껑', hits: '조용함', what: '자던 묵이가 모두 깨서 쫓아옴', cost: 1 },
    { id: 'smell', name: '고기 냄새', hits: '배', what: '배 -50', cost: 2 }
  ];
  TD.LOOK = [
    { id: 'plain', name: '뻔한', what: '보이면 바로 정체를 알아요', cost: 0 },
    { id: 'worn', name: '티 나는', what: '등불을 켜고 두 칸 안에 오면 수상한 것만 알아요', cost: 1 },
    { id: 'hidden', name: '감쪽같은', what: '살피거나 당해 봐야 알아요', cost: 2 }
  ];
  TD.ACT = ['위로', '오른쪽으로', '아래로', '왼쪽으로', '주먹밥 먹기', '주먹밥 던지기', '기름 넣기', '식혜 마시기', '밀대 쓰기', '줍기', '살피기', '등불 켜고 끄기'];
  TD.WHY = ['', '포크', '묵이', '배고픔', '길 잃음', '성공'];
  TD.cost = t => TD.EFF[t.eff].cost + TD.TRIG[t.trig].cost + TD.LOOK[t.look].cost;
  TD.rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // 글자 그림을 던전으로. # 벽 . 바닥 + 문 @ 입구 * 국자 R O S K P 물건 M 묵이, 그 밖의 글자는 key의 함정
  TD.parse = def => {
    const ter = new Uint8Array(NC), items = [], traps = [], mons = []; let start = -1, goal = -1;
    def.rows.forEach((row, y) => { for (let x = 0; x < W; x++) { const c = row[x], p = y * W + x; if (c === '#' || c === undefined) continue; ter[p] = c === '+' ? 2 : 1;
      if (c === '@') start = p; else if (c === '*') goal = p; else if (c === 'M') mons.push(p); else if ('ROSKP'.includes(c)) items.push({ pos: p, type: 'ROSKP'.indexOf(c) }); else if (def.key && def.key[c]) { const k = def.key[c]; if (k.item !== undefined) items.push({ pos: p, type: k.item }); traps.push({ pos: p, trig: k.trig | 0, eff: k.eff, look: k.look | 0, period: k.period || 5, phase: k.phase === undefined ? (x + y) % (k.period || 5) : k.phase }); } } });
    return { id: def.id, name: def.name, start, goal, hp: def.hp || 100, food: def.food, oil: def.oil, ter, items, traps, mons };
  };
  TD.copyMap = m => Object.assign({}, m, { ter: Uint8Array.from(m.ter), items: m.items.map(a => ({ ...a })), traps: m.traps.map(a => ({ ...a })), mons: m.mons.slice() });

  class Core {
    constructor() {
      const bin = atob(root.TD_WASM), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const x = this.x = new WebAssembly.Instance(new WebAssembly.Module(u8), {}).exports, buf = x.memory.buffer;
      this.io = new Int32Array(buf, x.io(), 8192); this.fo = new Float32Array(buf, x.fo(), 4096); this.nw = x.brainSize(); this.buf = buf;
    }
    brain(i) { return new Float32Array(this.buf, this.x.brain(i), this.nw); }
    setMap(m) {
      const o = this.io; let k = 0; for (const v of [m.start, m.goal, m.hp, m.food, m.oil, m.items.length, m.traps.length, m.mons.length]) o[k++] = v;
      for (let i = 0; i < NC; i++) o[k++] = m.ter[i]; for (const a of m.items) { o[k++] = a.pos; o[k++] = a.type; } for (const a of m.traps) { o[k++] = a.pos; o[k++] = a.trig; o[k++] = a.eff; o[k++] = a.look; o[k++] = a.period; o[k++] = a.phase; } for (const a of m.mons) o[k++] = a; this.x.setMap();
    }
    getMap() {
      this.x.getMap(); const o = this.io; let k = 8; const m = { start: o[0], goal: o[1], hp: o[2], food: o[3], oil: o[4], ter: Uint8Array.from(o.subarray(k, k += NC)), items: [], traps: [], mons: [] };
      for (let i = 0; i < o[5]; i++) m.items.push({ pos: o[k++], type: o[k++] }); for (let i = 0; i < o[6]; i++) m.traps.push({ pos: o[k++], trig: o[k++], eff: o[k++], look: o[k++], period: o[k++], phase: o[k++] }); for (let i = 0; i < o[7]; i++) m.mons.push(o[k++]); return m;
    }
    make(seed, level) { const s = this.x.makeMap(seed >>> 0, level === undefined ? -1 : level) >>> 0, m = this.getMap(); m.seed = s; return m; }
    // 다 아는 사람이 갈 수 있는 길. 못 찾으면 null
    check(seed) { const n = this.x.check((seed || 1) >>> 0); return n ? Array.from(this.io.subarray(0, n)) : null; }
    snap(l, map) {
      this.x.laneSnap(l); const o = this.io, k = 32 + NC, s = { pos: o[0], hp: o[1], food: o[2], oil: o[3], lamp: o[4], stuck: o[5], t: o[6], over: o[7], bag: [o[8], o[9], o[10], o[11], o[12]], evT: o[13], evE: o[14], evM: o[15], tries: o[16], clears: o[17], killer: o[18], act: o[19], springs: o[20], nbag: o[21], fired: o[22], cell: Int32Array.from(o.subarray(32, 32 + NC)), taken: [], trap: [], mons: [] };
      for (let i = 0; i < map.items.length; i++) s.taken.push(o[k + i]); for (let i = 0; i < map.traps.length; i++) { const v = o[k + 24 + i]; s.trap.push({ book: v & 15, off: v >> 4 & 1, now: v >> 5 }); } for (let i = 0; i < map.mons.length; i++) s.mons.push({ pos: o[k + 56 + i * 2], st: o[k + 57 + i * 2] }); return s;
    }
    probs() { return Array.from(this.fo.subarray(0, 12)); }
    rush(l, n) { const clears = this.x.laneRush(l, n), out = []; for (let i = 0; i < n; i++) { const o = this.io.subarray(i * 7, i * 7 + 7); out.push({ over: o[0], t: o[1], pos: o[2], killer: o[3], springs: o[4], food: o[5], fired: o[6] }); } return { clears, runs: out }; }
    aim(l) { this.x.laneAim(l); const o = this.io, r = []; for (let i = 0; i < 8; i++) r.push({ at: o[i * 4], dir: o[i * 4 + 1], bold: o[i * 4 + 2], bdir: o[i * 4 + 3] }); return r; }
  }
  TD.Core = Core;

  // 뇌를 짧은 글자로 저장하고 되살리기(float16)
  TD.pack = a => {
    const u = new Uint16Array(a.length), f = new Float32Array(1), b = new Uint32Array(f.buffer);
    for (let i = 0; i < a.length; i++) { f[0] = a[i]; const x = b[0], s = (x >>> 16) & 0x8000; let e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) { if (e < -10) { u[i] = s; continue; } m |= 0x800000; const sh = 14 - e; u[i] = s | ((m >>> sh) + ((m >>> (sh - 1)) & 1)); } else if (e >= 31) u[i] = s | 0x7bff; else u[i] = (s | (e << 10) | (m >>> 13)) + ((m >>> 12) & 1); }
    const c = new Uint8Array(u.buffer); let t = ''; for (let i = 0; i < c.length; i += 4096) t += String.fromCharCode.apply(null, c.subarray(i, i + 4096)); return btoa(t);
  };
  TD.unpack = t => {
    const s = atob(t), c = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) c[i] = s.charCodeAt(i); const u = new Uint16Array(c.buffer), a = new Float32Array(u.length);
    for (let i = 0; i < u.length; i++) { const h = u[i], g = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023; a[i] = e ? g * Math.pow(2, e - 15) * (1 + m / 1024) : g * m * Math.pow(2, -24); } return a;
  };
});
