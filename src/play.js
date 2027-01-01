// 게임 쪽 절반: 던전을 실제로 걷게 하고, 일어난 일을 사건으로 바꿔 내보냅니다. 여기서 나가는 숫자는 모두 진짜 플레이 값입니다.
TD_PART(function (root) {
  'use strict';
  const TD = root.TD, { W, NC } = TD, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const DP = [-W, 1, W, -1], SUR = '김이박최정강조윤장임한오서신권황안송류전';
  const GIVEN = ['포크', '수구', '선풍', '장갑', '엿분', '뚜껑', '고기'];

  // 훈수를 믿을지 말지: 종류마다 (맞은 수, 틀린 수)를 세고, 그 분포에서 하나 뽑아 0.5를 넘으면 따름(톰슨 표집)
  class Trust {
    constructor(s) { this.d = Object.assign({ trap: [1, 1], way: [1, 1] }, s || {}); }
    mean(k) { const [a, b] = this.d[k]; return a / (a + b); }
    all() { const [a, b] = this.d.trap, [c, d] = this.d.way; return (a + c) / (a + b + c + d); }
    draw(k, r) { const [a, b] = this.d[k], g = n => { let s = 0; for (let i = 0; i < Math.round(n * 2); i++) { let z = 0; for (let j = 0; j < 12; j++) z += r(); z -= 6; s += z * z; } return s + 1e-6; }, x = g(a), y = g(b); return x / (x + y); }
    note(k, good, w) { const q = this.d[k]; q[0] = 1 + (q[0] - 1) * 0.93; q[1] = 1 + (q[1] - 1) * 0.93; q[good ? 0 : 1] += w === undefined ? 1 : w; }
  }
  TD.Trust = Trust;
  TD.distances = m => { const d = new Int16Array(NC).fill(-1), q = [m.goal]; d[m.goal] = 0; for (let h = 0; h < q.length; h++) for (const k of [1, -1, W, -W]) { const p = q[h] + k; if (m.ter[p] && d[p] < 0) { d[p] = d[q[h]] + 1; q.push(p); } } return d; };

  class Play {
    constructor(core, o) { this.core = core; this.x = core.x; this.o = Object.assign({ feel: true }, o); this.r = TD.rng(this.o.seed || 1); this.trust = this.o.trust || new Trust(); this.runs = []; this.best = 0; this.nerves = 0.2; }
    open(map, seed) {
      this.map = map; this.baseT = map.traps.length; this.baseI = map.items.length; this.far = TD.distances(map); this.core.setMap(map); this.x.castOpen(seed >>> 0, -1); this.runs = []; this.kills = {}; this.gone = {}; this.hurts = {}; this.names = {}; this.nNames = {}; this.rumors = []; this.best = 0; this.seenGoal = 0; this.tornAt = this.torn = 0; this.vm = 0; this.vs = 0.3; this.cleared = 0;
      this.begin(true);
    }
    begin(first) {
      if (!first) this.x.castBegin(); this.map.traps.length = this.baseT; this.map.items.length = this.baseI; this.gifted = {};
      this.s = this.core.snap(0, this.map); this.v = this.x.castValue(); this.hist = [this.v]; this.nerves = 0.25; this.tip = null; this.last = {}; this.trail = [this.s.pos]; this.said = {}; this.yours = {}; this.probs = null; this.hope = this.v; this.went = 0; this.dark = 0; this.woke = 0; this.lastWay = undefined; this.damage = 0; this.passed = {}; this.near = {};
    }
    // 굶어서 세 번 연속 지면 수첩을 찢고 길과 함정을 처음부터 다시 적음. 뇌와 믿기로 한 제보는 남음. 까닭과 잰 값은 docs/learning.md
    get starved() { const q = this.runs.slice(this.tornAt).slice(-3); return q.length === 3 && q.every(r => r.over === 3); }
    tear(seed) { this.x.castOpen(seed >>> 0, -1); this.tornAt = this.runs.length; this.torn++; for (const r of this.rumors) if (r.on) this.x.castRumor(r.p, 1); this.begin(true); }
    name(i) { // 사건에 연루된 함정만 이름을 얻음
      if (this.names[i]) return this.names[i]; const e = this.map.traps[i].eff, k = this.nNames[e] = (this.nNames[e] || 0) + 1; return this.names[i] = SUR[(k * 1 - 1 + e * 3) % SUR.length] + GIVEN[e];
    }
    z() { return clamp((this.v - this.vm) / (this.vs + 0.03), -3, 3); }
    once(k, gap) { const t = this.s.t, a = this.last[k]; if (a !== undefined && t - a < gap) return false; this.last[k] = t; return true; }
    // 한 걸음. 사건 목록을 돌려줌
    step() {
      const { core, x, map } = this, was = this.s, fo = core.fo, ev = [], put = (type, d) => ev.push(Object.assign({ type }, d));
      const bookWas = was.trap.map(t => t.book), nowWas = was.trap.map(t => t.now);
      for (let i = 0; i < 12; i++) fo[32 + i] = 0;
      const tip = this.tip; if (tip && tip.on) { if (tip.to !== undefined && (was.pos === tip.p || tip.n % 4 === 3)) { const q = this.toward(tip.to); if (q >= 0) tip.p = q; } const d = tip.dir !== undefined ? tip.dir : x.castWay(tip.p); if (d >= 0 && d < 4) fo[32 + d] = 3; else tip.lost = 1; }
      // 믿기로 한 제보: 그 칸으로 가는 발을 붙잡음. 길이 거기뿐이라 열 번 막히면 포기하고 밟아 봄
      for (const r of this.rumors) if (r.on) { const d = DP.findIndex(k => was.pos + k === r.p); if (d < 0) continue; fo[32 + d] = -9; if (++r.hold > 10) { r.on = false; r.gave = 1; x.castRumor(r.p, 0); fo[32 + d] = 0; put('tipGive', {}); } }
      this.sharp = this.o.feel ? 1.25 - 0.6 * this.nerves : 1;
      const a = x.castThink(this.sharp); this.probs = core.probs(); this.plain = Array.from(fo.subarray(16, 28)); x.laneDo(0, a);
      const s = this.s = core.snap(0, map), v = this.v = s.over ? (s.over === 5 ? 2 : -0.4) : x.castValue(); this.hist.push(v); this.trail.push(s.pos);
      this.vm += (v - this.vm) * 0.02; this.vs += (Math.abs(v - this.vm) - this.vs) * 0.02;
      const g = this.far[s.pos], G = this.far[map.start]; let w = s.over === 5 ? 1 : clamp(1 - g / G, 0, 1); const rec = w > this.best + 0.08 && !(s.evT >= 0 && s.evE === 1); if (w > this.went) this.went = w;
      const c6 = this.hist[Math.max(0, this.hist.length - 7)], drop = c6 - v;
      // 사건
      if (s.evT >= 0) {
        const i = s.evT, mine = !!this.yours[i], q = map.traps[i]; this.damage++; this.hurts[i] = (this.hurts[i] || 0) + 1;
        put('trap', { eff: s.evE, i, known: bookWas[i] === 2, knew: nowWas[i] === 2, sus: nowWas[i] === 1, mine, times: this.hurts[i], run: this.near[i] = (this.near[i] || 0) + 1, name: this.name(i), told: this.wasTold(q), hp: s.hp });
        this.judgeTrap(q, true, ev);
      } else if (s.evM) { this.damage++; put('bonk', { hp: s.hp, woke: this.woke }); }
      if (!s.over) {
        for (let i = 0; i < map.traps.length; i++) if (s.trap[i].book > bookWas[i] && s.evT !== i) { put('spot', { i, sure: s.trap[i].book === 2, eff: map.traps[i].eff }); if (s.trap[i].book === 2) this.judgeTrap(map.traps[i], true, ev); }
        if (s.pos !== was.pos) this.judgeTrap({ pos: s.pos, miss: s.evT < 0 }, false, ev);
        if (a === 9 && s.nbag > was.nbag) { const k = s.bag.findIndex((n, i) => n > was.bag[i]); put('take', { item: k, gift: this.gifted && this.gifted[s.pos] }); }
        if (a === 4) put('eat', { hungry: was.food < 40 }); if (a === 5) put('toss', {}); if (a === 6) put('oil', {}); if (a === 7) put('drink', { low: was.hp <= 50 }); if (a === 8) put('pin', {});
        if (a < 4 && s.bag[3] < was.bag[3] && s.evT < 0) put('door', {});
        if (was.lamp && !s.lamp && s.oil <= 0 && s.evE !== 2) put('dark', {}); if (a === 11 && this.once('lamp', 40)) put('lamp', { on: s.lamp });
        if (s.food < 25 && was.food >= 25) put('hungry', {}); if (s.food <= 0 && was.food > 0) put('starve', {});
        const ch = s.mons.some((m, i) => m.st === 1 && was.mons[i].st !== 1), cw = s.mons.some(m => m.st === 1), ow = was.mons.some(m => m.st === 1); if (ch && s.evE !== 5) put('chase', { n: s.mons.filter(m => m.st === 1).length }); else if (ow && !cw && !s.evM) put('escape', {});
        if (!this.said.goal && (s.cell[map.goal] >> 2 & 1)) { this.said.goal = 1; put('goal', { first: !this.seenGoal++ }); }
        if (g >= 0 && g <= 5 && !this.said.near) { this.said.near = 1; put('near', {}); }
        if (rec && this.runs.length && this.once('rec', 60)) put('record', { pct: Math.round(w * 100) }); if (w > this.best) this.best = w;
        // 전에 당한 함정 옆을 무사히 지나감
        for (const i in this.hurts) { const q = map.traps[i]; if (!q || s.trap[i].off || s.evT == i) continue; const d = Math.abs(q.pos % W - s.pos % W) + Math.abs((q.pos / W | 0) - (s.pos / W | 0)); if (d <= 1 && s.trap[i].now) this.passed[i] = s.t; else if (this.passed[i] && d >= 3) { delete this.passed[i]; if (this.once('pass' + i, 90)) { put('pass', { i: +i, name: this.name(i), times: this.hurts[i], first: !this.gone[i] }); this.gone[i] = 1; } } }
        if (s.t > 40 && this.once('wander', 45) && new Set(this.trail.slice(-32)).size < 9) put('wander', {});
        if (drop > 0.22 + this.vs * 0.8 && s.evT < 0 && !s.evM && this.once('dread', 22)) put('dread', { drop }); if (-drop > 0.22 + this.vs * 0.8 && this.once('hope', 26)) put('hope', { rise: -drop });
      }
      // 길 훈수의 끝
      if (tip) { tip.n++; const hurt = this.damage > tip.dmg, there = tip.to !== undefined && s.pos === tip.to;
        if (s.over || hurt || there || tip.n >= (tip.on ? 28 : 12) || tip.lost) { this.tip = null; const dv = v - tip.v; if (tip.on) { this.lastWay = s.t; const good = !hurt && s.over !== 1 && s.over !== 2 && (there || dv > -0.05) && !tip.lost; if (!tip.lost) { this.trust.note('way', good); put('tipEnd', { kind: 'way', on: true, good, there, hurt }); } } else if (hurt || (s.over && s.over !== 5)) { this.trust.note('way', true, 0.5); put('tipEnd', { kind: 'way', on: false, good: true, hurt }); } } }
      // 긴장: 앞날의 값(가치)이 평소보다 낮을수록, 체력과 배가 낮을수록 오름
      const want = clamp(0.35 - 0.2 * this.z() + (s.hp <= 45 ? 0.25 : 0) + (s.food < 25 ? 0.15 : 0) + (s.lamp ? 0 : 0.08) + (s.mons.some(m => m.st === 1) ? 0.2 : 0), 0, 1); this.nerves += (want - this.nerves) * 0.16;
      if (s.over) this.end(s, put, bookWas, nowWas);
      this.act = a; return ev;
    }
    end(s, put, book, now) {
      const n = this.runs.length + 1, over = s.over, k = s.killer, map = this.map, prevBest = this.runs.reduce((m, r) => Math.max(m, r.went), 0);
      const r = { n, over, t: s.t, pos: s.pos, killer: k, went: this.went, nerves: this.nerves, v: this.hist[Math.max(0, this.hist.length - 4)], peak: Math.max(...this.hist.slice(0, -1)) };
      if (over === 5) { const first = !this.cleared++; this.runs.push(r); put('clear', { first, n, t: s.t, hp: s.hp }); return; }
      r.mine = over === 1 && k >= 0 && !!this.yours[k]; const key = over === 1 ? 't' + k : 'w' + over; this.kills[key] = r.again = (this.kills[key] || 0) + 1; r.key = key; r.name = over === 1 ? this.name(k) : over === 2 ? '묵이' : '';
      r.known = over === 1 && book[k] === 2; const knew = over === 1 && now[k] === 2, sus = over === 1 && now[k] === 1; let me = 0, you = 0;
      if (r.mine) { you = 80; me = 0; } else if (over === 1) me = knew ? 90 : r.known ? 70 : sus ? 60 : 0; else if (over === 2) { me = 50; if (this.woke) { you = 60; me = 20; } } else if (over === 3) me = 80; else me = 100;
      if (this.dark && !r.mine && over !== 4) { you = Math.max(you, 30); me = Math.round(me * 0.6 / 10) * 10; } r.me = me; r.you = you; r.it = 100 - me - you; r.close = this.went > 0.75; r.told = over === 1 && this.wasTold(map.traps[k]);
      this.runs.push(r); put('die', Object.assign({ best: r.went > prevBest + 0.05 && n > 1 }, r));
    }
    // --- 시청자 ---
    wasTold(q) { return this.rumors.some(a => a.p === q.pos && !a.on); }
    judgeTrap(q, real, ev) {
      const k = this.rumors.findIndex(a => a.p === q.pos); if (k < 0) return; const a = this.rumors[k];
      if (real) { this.rumors.splice(k, 1); this.x.castRumor(a.p, 0); this.trust.note('trap', true); ev.push({ type: 'tipEnd', kind: 'trap', on: a.on, good: true }); }
      else if (q.miss) { const m = this.map.traps.find(b => b.pos === a.p); if (m && m.trig !== 0) return; this.rumors.splice(k, 1); this.x.castRumor(a.p, 0); this.trust.note('trap', false); ev.push({ type: 'tipEnd', kind: 'trap', on: a.on, good: false }); }
    }
    tipTrap(p) {
      if (!this.map.ter[p] || p === this.s.pos || p === this.map.goal || this.rumors.some(a => a.p === p)) return null; const i = this.map.traps.findIndex(q => q.pos === p); if (i >= 0 && this.s.trap[i].book === 2) return { kind: 'trap', known: true };
      const on = this.trust.draw('trap', this.r) > 0.5; this.rumors.push({ p, on, hold: 0 }); if (on) this.x.castRumor(p, 1); return { kind: 'trap', on };
    }
    // 가리킨 칸까지 아는 길이 없으면, 아는 칸 가운데 거기에 가장 가까운 데까지 감. 가는 동안 새로 보이면 다시 정함
    toward(to) { if (this.x.castWay(to) >= 0) return to; const D = TD.distances({ goal: to, ter: this.map.ter }), s = this.s, seen = new Set([s.pos]), q = [s.pos]; let best = -1, bd = D[s.pos] < 0 ? 1e9 : D[s.pos]; for (let h = 0; h < q.length; h++) for (const k of DP) { const n = q[h] + k; if (seen.has(n) || !this.map.ter[n] || !(s.cell[n] >> 3 & 1 || s.cell[n] >> 4 & 1 || s.cell[n] >> 2 & 1)) continue; seen.add(n); q.push(n); if (D[n] >= 0 && D[n] < bd && this.x.castWay(n) >= 0) { bd = D[n]; best = n; } } return best; }
    tipWay(to) { const s = this.s, soon = this.lastWay !== undefined && s.t - this.lastWay < 30, on = this.trust.draw('way', this.r) > 0.5 && !(soon && this.r() < 0.6), t = { kind: 'way', on, soon: soon && !on, v: this.v, n: 0, dmg: this.damage }; if (typeof to === 'number') { t.to = to; t.p = this.toward(to); if (t.p < 0) return { kind: 'way', far: true }; } else t.dir = to.dir; this.tip = t; return t; }
    ahead() { // 지금 향하는 쪽으로 두세 칸 앞, 빈 바닥
      const s = this.s, m = this.map, free = p => m.ter[p] === 1 && p !== m.goal && p !== m.start && p !== s.pos && !m.traps.some(q => q.pos === p) && !m.items.some((a, i) => a.pos === p && !s.taken[i]);
      const seen = new Set([s.pos]), q = [[s.pos, 0]], out = []; const aim = this.core.aim(0), d0 = aim[0].dir >= 0 && aim[0].dir < 4 ? aim[0].dir : aim[1].dir; while (q.length) { const [p, d] = q.shift(); if (d >= 2 && free(p)) out.push(p); if (d < 4) for (let k = 0; k < 4; k++) { const n = p + DP[k]; if (d === 0 && d0 >= 0 && d0 < 4 && k !== d0) continue; if (m.ter[n] === 1 && !seen.has(n)) { seen.add(n); q.push([n, d + 1]); } } } return out.length ? out[Math.floor(this.r() * Math.min(3, out.length))] : -1;
    }
    prankTrap(eff) { const p = this.ahead(); if (p < 0) return null; const i = this.x.castTrap(p, eff, 2); if (i < 0) return null; this.map.traps.push({ pos: p, trig: 0, eff, look: 2, period: 5, phase: 0, mine: true }); this.yours[i] = 1; delete this.names[i]; delete this.hurts[i]; this.s = this.core.snap(0, this.map); return { p, i }; }
    gift(type) { const p = this.ahead(); if (p < 0) return null; const i = this.x.castGift(p, type); if (i < 0) return null; this.map.items.push({ pos: p, type }); (this.gifted = this.gifted || {})[p] = 1; this.s = this.core.snap(0, this.map); return { p }; }
    lightsOut() { this.x.castDark(); this.dark = 1; this.s = this.core.snap(0, this.map); this.nerves = Math.min(1, this.nerves + 0.25); }
    wake() { const n = this.x.castWake(); if (n) this.woke = 1; this.s = this.core.snap(0, this.map); return n; }
    cheer() { this.nerves = Math.max(0, this.nerves - 0.3); }
    laugh() { this.nerves = Math.min(1, this.nerves + 0.12); }
  }
  TD.Play = Play;
});
