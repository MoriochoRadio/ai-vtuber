// 연출: 플레이에서 온 사건을 받아 언제 무슨 표정으로 무슨 말을 할지 정합니다. 무작위로 터지는 반응은 없고, 혼잣말만 조용할 때 나옵니다.
TD_PART(function (root) {
  const TD = root.TD, EFF = ['fork', 'drain', 'fan', 'glove', 'taffy', 'clang', 'smell'], ITEM = ['주먹밥', '기름병', '식혜', '열쇠', '밀대'], IT = ['rice', 'oil', 'sikhye', 'key', 'pin'];
  const PRIO = { clear: 10, die: 10, 'after.clear': 9, 'end.win': 9, 'end.lose': 9, open: 9, goal0: 9, verdict: 8, tear: 8, trap: 8, stuck: 5.5, bonk: 8, prank: 7, tip: 7, laugh: 7, told: 7, hello: 7, huh: 7, broke: 7, gift: 7, cheer: 7, touch: 5.6, title: 2, tipEnd: 6.5, tipGive: 6.5, chase: 6.4, goal: 6.3, near: 6.2, start: 6, study: 6, starve: 5, escape: 5, record: 4.6, pass: 4.5, dread: 4.4, hope: 4.3, dark: 4.2, hungry: 4.1, door: 3.5, spot: 3, take: 3, eat: 3, drink: 3, toss: 3, pin: 3, oil: 2.5, wander: 2.4, idle: 1 };
  // 방송 한 편에서 같은 일이 되풀이될수록 말로 꺼내는 일이 줄어듦. 얼굴은 늘 반응함
  const FADE = { hungry: 0.45, starve: 0.55, pass: 0.35, wander: 0.4, dark: 0.5, 'trap.taffy': 0.4, 'trap.fan': 0.4, 'trap.clang': 0.25, 'trap.smell': 0.4, chase: 0.1, hope: 0.3, dread: 0.4, take: 0.15 };
  const GLAD = ['smug', 'smile', 'joy'];
  // 말 한마디의 길이(ms). 글자 수에 맞춰 입이 움직이는 시간과 같음
  TD.beatMs = t => { let n = 0; for (const c of t) n += /[가-힣]/.test(c) ? 115 : /[…,]/.test(c) ? 200 : /[.!?~—]/.test(c) ? 150 : 45; return Math.max(520, n); };
  TD.freshViewer = () => ({ nick: '익명', laughs: 0, cheers: 0, pranks: 0, lies: 0, hits: 0, tips: 0, wins: 0, visits: 0, deaths: 0, prac: 0, gifts: 0, trust: null });

  // 빈칸 뒤의 조사: (이에요/예요)처럼 적으면 앞 글자에 받침이 있을 때 앞의 것, 없을 때 뒤의 것
  TD.josa = t => t.replace(/([가-힣])(['"’”]?)\(([^/()]+)\/([^/()]+)\)/g, (_, c, q, a, b) => c + q + ((c.charCodeAt(0) - 44032) % 28 ? a : b));

  class Show {
    constructor(o) { this.o = o; this.r = TD.rng(o.seed || 5); this.you = o.you || TD.freshViewer(); this.now = 0; this.cur = null; this.wait = null; this.used = {}; this.nUsed = 0; for (const id of o.said || []) this.used[id] = { n: (this.used[id] || { n: 0 }).n + 1, at: -99 }; this.quiet = 0; this.face = 'smile'; this.reflex = null; this.boast = -1e9; this.day = { laughs: 0, cheers: 0, pranks: 0, forks: 0, jellies: 0, prac: 0, pwin: 0, told: -1e9 }; this.laughedAt = -1e9; this.log = []; this.told = {}; this.nextIdle = 5000; }
    // 지금 상황을 조건 낱말들로
    ctx(ev) {
      const p = this.o.play, s = p && p.s, y = this.you, d = this.day, c = new Set(), runs = p ? p.runs : [], done = runs[runs.length - 1], n = p ? runs.length + (ev && (ev.type === 'die' || ev.type === 'clear' || ev.type === 'end') ? 0 : 1) : 1, on = (k, v) => v && c.add(k), last = ev && ev.type === 'die' ? runs[runs.length - 2] : done;
      on('n1', n === 1); on('n2', n === 2); on('n3', n >= 3 && n < 5); on('n4', n >= 4); on('n5', n >= 5); on('n8', n >= 8); on('n12', n >= 12); on('first', runs.length <= 1 && !(ev && ev.type === 'clear'));
      if (last) { on('lastfork', last.over === 1); on('lastjelly', last.over === 2); on('lasthunger', last.over === 3); on('lastlost', last.over === 4); on('lastclose', last.close); on('lastearly', last.t < 25); on('lastmine', last.mine); on('lasttry', last.went > 0.6); }
      if (s) { on('lowhp', s.hp <= 45 && s.hp > 0); on('full', s.hp >= 90 && s.food > 60); on('nolamp', !s.lamp); on('hungry', s.food < 40); on('nofood', !s.bag[0]); on('chased', s.mons.some(m => m.st === 1)); on('hurt', p.damage > 0 || s.hp < 90); }
      const t = p ? p.trust.all() : 0.5; on('trusted', y.tips >= 2 && t > 0.62); on('doubted', y.tips >= 2 && t < 0.42); on('lied', y.lies > 0); on('pranker', d.pranks + (y.visits > 1 ? y.pranks : 0) >= 2); on('laughs3', d.laughs >= 3); on('cheers3', d.cheers >= 3); on('cheerer', y.cheers >= 3); on('laughed', this.now - this.laughedAt < 25000); on('never', y.tips === 0); on('helped', y.hits >= 2);
      on('fresh', y.visits <= 1); on('back', y.visits > 1); on('veteran', y.wins > 0); on('redo', p && p.redo); on('pranked', d.pranks > 0); on('pranks2', d.pranks >= 2); on('jellied', d.jellies > 0); on('leftrice', s && p.map.items.some((a, i) => a.type === 0 && !s.taken[i]));
      if (ev) { const k = ev.type; on('knew', ev.knew); on('known', ev.known); on('sus', ev.sus); on('mine', ev.mine); on('told', ev.told); on('gift', ev.gift);
        const again = ev.again || ev.times || 0; on('again2', again === 2); on('again3', again >= 3); on('again5', again >= 5);
        if (k === 'trap' || k === 'die') on('hid', !ev.known && !ev.knew && !ev.sus && !ev.mine); if (k === 'die') { on('wasdark', !!p.s && !p.s.lamp); if (ev.over === 1) { c.delete('hid'); on('hid', ev.me === 0 && !ev.mine); } on('close', ev.close); on('early', ev.t < 25); on('best', ev.best); on('jinx', this.now - this.boast < 6500); on('wokeyou', ev.over === 2 && p.woke); on('hp', ev.peakHp > 60); on('lost', ev.over === 3 && new Set(p.trail.slice(-60)).size < 16); }
        if (k === 'bonk') { on('wokeyou', ev.woke); on('lowhp', ev.hp <= 45); } if (k === 'take') on(IT[ev.item], true); if (k === 'eat') on('hungry', ev.hungry); if (k === 'drink') on('low', ev.low); if (k === 'escape') { on('pinned', p.act === 8); on('fed', p.act === 5); }
        if (k === 'chase') on('again2', (this.day.chases = (this.day.chases || 0) + 1) > 2); if (k === 'verdict') { on('me90', ev.me >= 90 && ev.me < 100); on('me80', ev.me === 80); on('me50', ev.me === 50); on('melow', ev.me > 0 && ev.me <= 40); on('me70', ev.me >= 60 && ev.me <= 70); on('vfork', ev.over === 1); on('vjelly', ev.over === 2); on('vhunger', ev.over === 3); on('me100', ev.me === 100); on('me0', ev.me === 0 && !ev.you); on('you', ev.you >= 50); }
        if (k === 'pass') on('firstpass', ev.first); if (k === 'goal') on('first', ev.first); if (k === 'clear') { on('lowhp', ev.hp <= 40); on('first', ev.first); } if (k === 'start') { on('again2', ev.k === 2); on('again3', ev.k >= 3); } }
      on('torn2', p && p.torn > 1); on('deaths8', d.forks + d.jellies >= 6); if (ev && Array.isArray(ev.on)) for (const k of ev.on) c.add(k); return c;
    }
    slots(ev) { const p = this.o.play, s = p && p.s, y = this.you, d = this.day, e = ev || {}; return { you: y.nick, n: p ? p.runs.length + (e.type === 'die' || e.type === 'clear' || e.type === 'end' ? 0 : 1) : 1, who: e.name || '', k: e.again || e.times || e.k || 0, hp: s ? s.hp : 0, map: p && p.map ? p.map.name : '', item: ITEM[e.item] || '', laughs: d.laughs, cheers: d.cheers || y.cheers, pranks: d.pranks || y.pranks, lies: y.lies, hits: y.hits, wins: y.wins, rate: Math.round((p ? p.trust.all() : 0.5) * 100), pct: Math.round((p ? p.best : 0) * 100), prac: d.prac.toLocaleString('ko-KR'), mw: e.mw || 0, it: (e.it2 || 0).toLocaleString('ko-KR'), forks: d.forks, jellies: d.jellies, youpct: (e.you || 0) + '퍼센트' }; }
    // 조건이 맞는 줄 가운데 하나. 구체적인 줄일수록, 덜 쓴 줄일수록 잘 뽑힘
    pick(key, ev) {
      const L = TD.LINES[key]; if (!L) return null; const c = this.ctx(ev), S = this.slots(ev); let sum = 0; const w = L.map((l, i) => { for (const k of l.c) if (k[0] === '!' ? c.has(k.slice(1)) : !c.has(k)) return 0; if (/\{who\}/.test(l.t) && !S.who) return 0; const u = this.used[key + i]; let v = Math.pow(3, l.c.length); if (u) v *= this.nUsed - u.at < 45 ? 0.002 : Math.pow(0.35, u.n); sum += v; return v; });
      if (!sum) return null; let q = this.r() * sum, i = 0; for (; i < w.length - 1; i++) if ((q -= w[i]) <= 0) break; const u = this.used[key + i] = this.used[key + i] || { n: 0 }; u.n++; u.at = ++this.nUsed; if (w[i] < 0.02) this.repeats = (this.repeats || 0) + 1;
      return { id: key + i, text: TD.josa(L[i].t.replace(/\{(\w+)\}/g, (_, k) => S[k])) };
    }
    beats(text) { const out = []; let face = this.face; for (const part of text.split('//')) for (const m of part.trim().matchAll(/(?:\[(\w+)\])?([^[]*)/g)) { if (!m[0]) continue; if (m[1]) face = m[1]; const t = m[2].trim(); if (t) out.push({ face, text: t, ms: TD.beatMs(t) }); } return out; }
    say(key, ev, o) {
      const base = key.split('.')[0], pr = (o && o.prio) || PRIO[key] || PRIO[base] || 3; if (this.cur && !(pr > this.cur.pr || (pr >= 8 && pr >= this.cur.pr))) { if (pr >= 4.1 && !(this.wait && this.wait.pr > pr)) this.wait = { key, ev, o, pr, till: this.now + (pr >= 6 ? 2600 : 1300) }; return false; }
      const l = this.pick(key, ev); if (!l) return false; if (this.cur && this.o.cut) this.o.cut(this.cur); const b = this.beats(l.text); let t = this.now + ((o && o.after) || 0); for (const x of b) { x.t0 = t; x.t1 = t + x.ms; t = x.t1 + (/…$/.test(x.text) ? 480 : 340); }
      this.cur = { key, id: l.id, pr, beats: b, i: -1, end: t, cut: !!this.cur }; this.wait = null; this.quiet = t; if (GLAD.includes(b[b.length - 1].face) && ['idle', 'hope', 'pass', 'record', 'escape', 'spot', 'door', 'start', 'pin'].includes(base)) this.boast = t; this.log.push({ at: this.now, key, text: l.text, id: l.id }); return true;
    }
    fades(key, f) { const n = this.told[key] || 0; if (this.r() > 1 / (1 + f * n)) return false; this.told[key] = n + 1; return true; }
    flash(face, ms) { this.reflex = { face, till: this.now + ms }; }
    // 사건 묶음. 가장 중요한 하나만 말이 되고, 얼굴은 바로 반응
    hear(evs) {
      const p = this.o.play; let best = null, bp = 0; for (const e of evs) {
        let key = e.type, pr; if (this.o.react) this.o.react(e);
        if (key === 'trap') { key += '.' + EFF[e.eff]; this.flash(e.eff === 0 || e.eff === 3 ? 'ouch' : 'shock', 700); if (this.o.jolt) this.o.jolt(1); if (p.s.over || (e.run > 3 && e.eff !== 4 && this.r() < 0.8)) continue; if (e.eff === 4 && e.run > 1) { if (this.fades('stuck', 0.5)) this.say('stuck', e, { prio: 5.5 }); continue; } if (this.now - (this.lastOw || -9e9) < 3200 && !e.mine) { if (e.eff === 0) this.say('ow', e, { prio: 5.5 }); this.lastOw = this.now; continue; } this.lastOw = this.now; } else if (key === 'bonk') { this.flash('ouch', 500); if (this.o.jolt) this.o.jolt(0.7); if (p.s.over) continue; if (this.now - (this.lastOw || -9e9) < 3200) { this.say('ow', e, { prio: 5.5 }); this.lastOw = this.now; continue; } this.lastOw = this.now; }
        else if (key === 'die') { this.died(e); return; } else if (key === 'clear') { this.won(e); return; }
        else if (key === 'spot') { key = e.sure ? 'spot.sure' : 'spot.sus'; this.flash('sus', 600); if (this.r() < 0.45) continue; } else if (key === 'tipEnd') { this.tipped(e); key = 'tipEnd.' + e.kind + '.' + (e.kind === 'way' ? (e.on ? (e.good ? 'good' : 'bad') : 'late') : e.good ? 'good.' + (e.on ? 'on' : 'off') : 'bad'); }
        else if (key === 'chase') this.flash('scream', 700); else if (key === 'goal') this.flash('shock', 500); else if (key === 'dread') this.flash('nervous', 1200); else if (key === 'hope') this.flash('smile', 900); else if (key === 'take' && !e.gift && this.r() < 0.5) continue; else if (key === 'lamp') continue; else if (key === 'wander' && this.r() < 0.4) continue;
        if (FADE[key] && !e.mine && !this.fades(key, FADE[key])) continue;
        pr = PRIO[key] || PRIO[key.split('.')[0]] || 3; if (pr > bp) { bp = pr; best = [key, e]; } }
      if (best) this.say(best[0], best[1]);
    }
    tipped(e) { const y = this.you; if (e.kind === 'trap') { if (e.good) y.hits++; else y.lies++; } else if (e.good && e.on) y.hits++; }
    died(e) { const d = this.day; this.you.deaths++; if (e.over === 1) d.forks++; if (e.over === 2) d.jellies++; this.wait = null; e.peakHp = 0; this.flash('blank', 450); this.cur = null; this.say('die.' + ['', 'fork', 'jelly', 'hunger', 'lost'][e.over], e, { after: 380 }); }
    won(e) { this.you.wins++; this.wait = null; this.cur = null; this.flash('blank', 500); this.say('clear', e, { after: 450 }); }
    tick(now) {
      this.now = now; const c = this.cur, p = this.o.play;
      if (c) { let i = -1; c.beats.forEach((b, k) => { if (now >= b.t0) i = k; }); if (i !== c.i) { c.i = i; if (i >= 0 && this.o.speak) this.o.speak(c.beats[i], c); } if (now >= c.end) { if (this.o.hush) this.o.hush(); this.cur = null; this.nextIdle = now + 3200 + this.r() * 4200; } }
      else if (this.wait) { const w = this.wait; this.wait = null; if (now < w.till) this.say(w.key, w.ev, w.o); }
      const talk = this.cur && this.cur.i >= 0 && now < this.cur.beats[this.cur.i].t1; this.talking = !!talk;
      // 얼굴: 반사 > 말하는 표정 > 지금 마음(긴장)
      const nv = p && p.s ? p.nerves : 0.2; this.face = this.reflex && now < this.reflex.till ? this.reflex.face : this.cur && this.cur.i >= 0 ? this.cur.beats[this.cur.i].face : this.mood || (nv > 0.72 ? 'nervous' : nv > 0.32 ? 'focus' : 'smile');
    }
    idle() { if (this.cur || this.wait || this.now < this.nextIdle) return false; const p = this.o.play, n = p.runs.length; this.nextIdle = this.now + 5000 + this.r() * 5000; return this.say(p.nerves > 0.6 ? 'idle.nerv' : n < 2 && !this.you.wins && this.r() < 0.6 ? 'idle.new' : 'idle.calm'); }
    get busy() { return !!this.cur; }
  }
  TD.Show = Show;
});
