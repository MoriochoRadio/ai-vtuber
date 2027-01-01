// 방송을 이어 붙이는 곳: 인사 → 한 판 → 접수증과 도장 → 머릿속 연습 → 다음 판 → 첫 성공이나 미결 → 경위서.
(function (root) {
  'use strict';
  const TD = root.TD, doc = root.document, $ = id => doc.getElementById(id), KEY = 'mugwasil.v1', ORDER = ['first', 'short', 'jelly', 'mill', 'dark', 'feast', 'doors', 'hungry'], LAST = 16;
  const PRICE = { gift: 40, dark: 60, wake: 80, trap: 100 }, CAUSE = ['포크 함정', '하수구 함정', '선풍기 함정', '고무장갑 함정', '엿 함정', '냄비뚜껑 함정', '냄새 함정'], calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = () => (Math.random() * 4294967296) >>> 0;

  // --- 저장: 뇌, 시청자 기록 ---
  let mem; const fresh = () => ({ you: TD.freshViewer(), points: 200, brain: null, runs: 0, prac: 0, done: {}, said: [] });
  const load = () => { try { mem = Object.assign(fresh(), JSON.parse(root.localStorage.getItem(KEY) || '{}')); } catch (e) { mem = fresh(); } mem.you = Object.assign(TD.freshViewer(), mem.you); };
  const save = () => { if (show && show.log.length) { mem.said = mem.said.concat(show.log.splice(0).map(l => l.id)).slice(-160); } if (S.trust) mem.you.trust = S.trust.d; try { root.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* 저장을 막은 브라우저 */ } };

  const S = { state: 'title', vt: 0, next: 0, speed: 1, token: 0, playing: false, moments: [], shots: [], mugs: {}, view: null };
  let core, board, girl, voice, chat, show, play, worker, jobs = {}, jobN = 0;
  load();

  // --- 사건(던전) 찾기. day는 날짜에서 씨앗을 얻어 만드는 던전이라, 같은 날이면 누구에게나 같음 ---
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  // 만든 던전 가운데 첫 공평한 것: 답이 너무 길지 않고, 들고 시작하는 밥이 답의 세 배는 되는 것
  function fairDay(n) { let m; for (let k = 0; k < 400; k++) { m = core.make((n % 100000) * 1000 + k, 0.12); const sol = (core.check(1) || []).length, eat = m.food + 70 * m.items.filter(a => a.type === 0).length; if (sol >= 20 && sol <= 32 && m.food >= sol * 3 && eat >= sol * 3.6 && m.traps.length >= 5 && m.traps.length <= 10 && m.mons.length <= 1) break; } return m; }
  function caseOf(id) {
    if (id[0] !== 'd' || id === 'dark' || id === 'doors') { const def = TD.MAPS.find(m => m.id === id), map = TD.parse(def); map.name = def.name; map.tip = def.tip; return map; }
    const n = +id.slice(1), r = TD.rng(n), A = ['눅눅한', '삐걱대는', '수상한', '반쯤 잠긴', '기름진', '쌀쌀한', '출출한', '끈적한', '소문난', '주인 없는'], B = ['찬장', '지하 창고', '뒷부엌', '장독대', '반찬방', '식기 통로', '누룽지 골목', '굴뚝 밑', '식혜 우물', '국수 공장'], map = fairDay(n); map.name = A[Math.floor(r() * A.length)] + ' ' + B[Math.floor(r() * B.length)]; map.tip = '오늘 하루만 열리는 던전이에요. 아무도 답을 몰라요.'; return map;
  }

  // --- 머릿속 연습을 맡은 일꾼 ---
  // 저장해 둔 뇌가 상했으면 버리고 백지로 시작
  function brainOf() { try { const w = TD.unpack(mem.brain); if (w.length === core.brain(-1).length && w.every(Number.isFinite)) return w; } catch (e) { /* 아래로 */ } mem.brain = null; return null; }
  function hire() { const url = URL.createObjectURL(new Blob([TD.workerSource()], { type: 'text/javascript' })); worker = new Worker(url); worker.onmessage = e => { const j = jobs[e.data.id]; delete jobs[e.data.id]; if (j) j(e.data); }; worker.onerror = e => { root.console.error(e.message || e); sys('머릿속 연습이 멈췄어요. 새로 고치면 이어서 볼 수 있어요.'); }; }
  const ask = m => new Promise(ok => { m.id = ++jobN; jobs[m.id] = ok; worker.postMessage(m); });

  // --- 기다리기. 방송을 떠나면 모두 멈춤 ---
  const waits = []; const until = f => { const token = S.token; return new Promise(ok => waits.push({ f, ok, token })); };
  const nap = ms => { const t = S.vt + ms; return until(() => S.vt >= t); }, quiet = () => until(() => !show.busy && !show.wait);

  // --- 자막 ---
  const sub = $('sub'), subT = sub.firstElementChild;
  function speak(b, cur) {
    sub.dataset.face = b.face; subT.textContent = b.text; sub.classList.remove('pop'); void sub.offsetWidth; sub.classList.add('pop'); voice.speak(b.text, b.face); girl.set(b.face, 'say'); girl.speak(b.text);
    const base = cur.key.split('.')[0]; girl.toViewer = /open|touch|goal0|verdict|laugh|tip|tipEnd|tipGive|prank|gift|cheer|told|hello|huh|broke|after|end/.test(base) ? 1 : /die|clear|tear/.test(base) ? .7 : base === 'start' ? .5 : .12; girl.zoomTo = /scream|rage|cry|joy|ouch|sparkle|fluster/.test(b.face) ? .75 : /shy|blank|sulk|melt|touched|plead|jito/.test(b.face) ? .4 : 0;
    // 명장면의 한마디: 말줄임이 아닌 말 가운데 얼굴이 가장 센 것
    if (S.mark && S.mark.key === cur.key && /[가-힣]{2}/.test(b.text)) { const w = ({ scream: 5, joy: 5, rage: 5, cry: 4, sulk: 3, shy: 3, ouch: 4, shock: 2, nervous: 2, sparkle: 4, fluster: 4, melt: 3, touched: 3, plead: 3, dazed: 3 }[b.face] || 1) + Math.min(b.text.length, 16) / 20; if (w > (S.mark.w || 0)) { S.mark.w = w; S.mark.quote = b.text; S.shots = S.shots.filter(q => q.m !== S.mark); S.shots.push({ at: girl.t + .3, m: S.mark, face: b.face }); } }
  }
  function hush() { voice.hush(); girl.hush(); if (S.state === 'live') { girl.toViewer = 0; girl.zoomTo = 0; } }

  // --- 손길: 머리를 쓰다듬거나 볼을 찌르면 반응함. 게임과 학습은 건드리지 않음 ---
  const hand = { pat: 0, poke: 0, call: 0, at: -1e9, said: -1e9, hold: null }, bub = $('bub'); let lobby;
  function touched(h) {
    if (S.state === 'end') return; if (room && room.opened) { if (h.k !== 'call') room.pet(h.k); return; } if (room && h.k !== 'call') room.touched('daeyoung', h.k); if (S.vt - hand.at > 20000) hand.pat = hand.poke = hand.call = 0; hand.at = S.vt; const n = ++hand[h.k], who = S.state === 'title' ? lobby : show; girl.touch(h.k, { side: h.side, cross: n >= 3 });
    if (who) { if (who === show) show.flash(h.k === 'pat' ? 'melt' : h.k === 'poke' ? (n >= 3 ? 'sulk' : 'shock') : 'smile', 1300); if (S.vt - hand.said > 2600 && who.say('touch.' + h.k, { type: 'touch', on: [n >= 3 ? 'touch3' : '', n >= 6 ? 'touch6' : '', S.playing ? 'busy' : ''].filter(Boolean) })) hand.said = S.vt; }
  }
  function handle() {
    const cam = $('cam'), at = e => { const b = cam.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, drop = () => { hand.hold = null; };
    cam.addEventListener('pointerdown', e => { if (e.button) return; const h = girl.touchAt(...at(e)); if (h) { hand.hold = h.k; touched(h); } });
    cam.addEventListener('pointermove', e => { const [x, y] = at(e), h = girl.touchAt(x, y); girl.ptr = e.pointerType === 'touch' ? null : [clamp(x / girl.w * 2 - 1, -1, 1), clamp(y / girl.h * 2 - 1, -1, 1)]; cam.style.cursor = h ? h.k === 'call' ? 'pointer' : 'grab' : ''; if (hand.hold === 'pat' && h && h.k === 'pat') girl.stroke(); });
    cam.addEventListener('pointerleave', () => { girl.ptr = null; drop(); }); for (const n of ['pointerup', 'pointercancel']) root.addEventListener(n, drop);
  }
  // 첫 화면의 말풍선
  function whisper(b) { bub.textContent = b.text; bub.hidden = false; voice.speak(b.text, b.face); girl.set(b.face, 'say'); girl.speak(b.text); girl.loungeAt = girl.t + b.ms / 1000 + 2.5; }
  // 곁에 있기(src/bond.js): 첫 화면에서 대영이와 노는 자리. 친밀도는 뇌, 신뢰도와 따로 저장하고 방송에는 영향을 주지 않음
  const disk = { get: k => JSON.parse(root.localStorage.getItem(k)), set: (k, v) => root.localStorage.setItem(k, JSON.stringify(v)), del: k => root.localStorage.removeItem(k) };
  let bond, room; const SAME = { soft: 'smile', bliss: 'joy', starry: 'joy', lovey: 'shy', kyun: 'shy', chu: 'shy', tearsmile: 'cry', lonely: 'cry', jealous: 'sulk', sulkshy: 'sulk', tease: 'smug', awe: 'shock', calm: 'smile', aside: 'shy', bashful: 'shy', curious: 'think', dreamy: 'blank', surprise: 'shock' };
  function makeRoom() {
    const CK = root.CK, who = 'daeyoung', fit = () => bond.data.who[who].fit; bond = new CK.Bond({ key: 'mugwasil.bond', store: disk, cast: [TD.BOND] }); const styles = CK.DAEYOUNG_STYLES || [], worn = () => styles.some(s => s[0] === fit() && bond.rank(who) >= s[2]) ? fit() : 'stream';
    room = new CK.BondRoom({
      bond, label: '곁에 있기', actor: () => girl.mo ? { P: girl.P, m: girl.mo } : null, free: () => S.state === 'title' && !!girl.ready && !$('info').open, tell: t => { if (show && S.state !== 'title') sys(t); }, sound: () => voice.ping('bonk'),
      head: () => { const b = $('cam').getBoundingClientRect(); return girl.hs ? { x: b.left + girl.hx, y: b.top + girl.hy, r: girl.hs * .6 } : null; },
      enter: () => { if (!bond.data.you && mem.you.nick !== '익명') bond.data.you = mem.you.nick.slice(0, 8); doc.body.dataset.bond = ''; girl.lounge = false; girl.toViewer = 1; girl.set('smile', 'calm'); girl.pose('behind'); if (girl.mo) girl.mo.mood = 'soft'; bub.hidden = true; voice.hush(); girl.hush(); if (lobby) lobby.cur = null; girl.fit(); },
      leave: () => { delete doc.body.dataset.bond; poseTitle(); girl.fit(); }, look: () => {},
      speak: (w, t) => { voice.speak(t, 'smile'); girl.speak(t); if (girl.mo) girl.mo.talk = 0; },
      body: (w, act, mood) => { girl.toViewer = 1; if (girl.still) girl.face = TD.FACE[mood] ? mood : SAME[mood] || 'smile'; },
      fits: () => styles, fitNow: worn, dress: (w, id) => girl.redress(id)
    }); return worn();
  }
  // 사건이 나면 말보다 몸이 먼저
  const BODY = { take: ['hop', 'guts'], eat: ['wiggle', 'nuzzle'], drink: ['wiggle', 'bounce'], door: ['guts', 'clap'], escape: ['sigh', 'guts'], goal: ['bounce', 'lean'], record: ['guts', 'wiggle'], pass: ['guts', 'hairfix'], hope: ['wiggle', 'lean'], dark: ['shiver', 'jolt'], dread: ['shiver', 'lean'], spot: ['lean', 'peek'], wander: ['wonder', 'tilt'], hungry: ['sigh', 'beg'], starve: ['beg', 'sigh'], near: ['lean', 'shiver'] };
  function react(e) { const L = e.gift ? ['wiggle', 'clap'] : BODY[e.type]; if (L && Math.random() < .6) girl.react(L[Math.random() * L.length | 0]); }

  // --- 벽의 사진 ---
  const SPOT = [[7, 13, -4], [71, 12, 5], [6, 33, 3], [73, 32, -3], [8, 53, -5], [71, 52, 4]];
  function tally(n) { let d = ''; const P = ['M1 2H11', 'M6 2V12', 'M6 7H11', 'M3 6V12', 'M0 12H12']; for (let k = 0; k < Math.min(n, 15); k++) d += `<path d="${P[k % 5]}" transform="translate(${1 + Math.floor(k / 5) * 15} 1)"/>`; return `<svg viewBox="0 0 ${Math.max(1, Math.ceil(Math.min(n, 15) / 5)) * 15} 14" fill="none" stroke="#c8373f" stroke-width="1.7" stroke-linecap="round">${d}</svg>`; }
  function mug(key, name, eff) {
    let m = S.mugs[key]; if (!m) {
      const n = Object.keys(S.mugs).length; if (n >= SPOT.length) { const old = Object.entries(S.mugs).sort((a, b) => a[1].n - b[1].n || a[1].at - b[1].at)[0]; old[1].el.remove(); delete S.mugs[old[0]]; m = { slot: old[1].slot }; } else m = { slot: n };
      const el = m.el = doc.createElement('div'), [x, y, r] = SPOT[m.slot]; el.className = 'mug new'; el.style.cssText = `left:${x}%;top:${y}%;--r:${r}deg`; const c = doc.createElement('canvas'); c.width = 132; c.height = 100; const g = c.getContext('2d'); if (eff === 'jelly') TD.draw.jelly(g, 66, 46, 96, 1, 1); else { g.fillStyle = '#84695f'; g.fillRect(0, 0, 132, 100); g.save(); g.translate(66, 52); g.scale(104, 104); TD.draw.EFF[eff](g, 1, 1); g.restore(); }
      const b = doc.createElement('span'), t = doc.createElement('span'); b.textContent = name; t.className = 'n'; el.append(c, b, t); $('wall').append(el); m.n = 0; m.tally = t; S.mugs[key] = m;
    } else { m.el.classList.remove('new', 'hit'); void m.el.offsetWidth; m.el.classList.add('hit'); }
    m.n++; m.at = S.vt; m.tally.innerHTML = tally(m.n); strings();
  }
  function strings() { const v = Object.values(S.mugs).sort((a, b) => a.at - b.at).map(m => { const [x, y] = SPOT[m.slot], w = $('wall').clientWidth, h = $('wall').clientHeight; return [x / 100 * w + m.el.offsetWidth / 2, y / 100 * h]; }); $('strings').innerHTML = v.length > 1 ? `<polyline points="${v.map(p => p.join()).join(' ')}" fill="none" stroke="#c8373f" stroke-width="1.6" opacity=".75"/>` : ''; }
  function clearWall() { for (const m of Object.values(S.mugs)) m.el.remove(); S.mugs = {}; $('strings').innerHTML = ''; }

  // --- 채팅 ---
  const log = $('log');
  function post(m, cls) { const li = doc.createElement('li'); if (cls) li.className = cls; if (m.who) { const b = doc.createElement('b'); b.textContent = m.who; li.append(b); } li.append(m.text); const low = log.scrollHeight - log.scrollTop - log.clientHeight < 60; log.append(li); while (log.children.length > 90) log.firstChild.remove(); if (low || cls === 'me') log.scrollTop = log.scrollHeight; }
  const facts = () => Object.assign(show.slots({}), { you: mem.you.nick });
  let words = null; const mine = text => post({ who: mem.you.nick, text: words || text }, 'me'), sys = text => post({ text }, 'sys');

  // --- 숫자판 ---
  function gauges() {
    $('points').textContent = mem.points.toLocaleString('ko-KR'); $('nick').textContent = mem.you.nick; const live = S.playing; for (const b of $('pranks').children) b.disabled = !live || mem.points < PRICE[b.dataset.act] || (b.dataset.act === 'wake' && !(play.s && play.s.mons.some(m => m.st === 0 || m.st === 2))); const t = S.trust ? S.trust.all() : .5; $('trustBar').style.width = $('trustN').textContent = Math.round(t * 100) + '%';
    if (!play || !play.s) return; const s = play.s, m = play.map; $('hTry').textContent = play.runs.length + (S.playing || S.state === 'talk' ? 1 : 0) || 1; $('hHp').style.transform = `scaleX(${clamp(s.hp / 100, 0, 1)})`; $('hFood').style.transform = `scaleX(${clamp(s.food / m.food, 0, 1)})`; $('hOil').style.transform = `scaleX(${clamp(s.oil / Math.max(1, m.oil), 0, 1)})`;
    const g = $('hBag').getContext('2d'); g.clearRect(0, 0, 180, 60); let k = 0; for (let i = 0; i < 3; i++) { g.strokeStyle = '#5a5d78'; g.lineWidth = 3; g.strokeRect(3 + i * 60, 3, 54, 54); } s.bag.forEach((n, i) => { for (let j = 0; j < n && k < 3; j++) TD.draw.item(g, i, 30 + k++ * 60, 30, 56); });
    const q = $('hHunch').getContext('2d'), h = play.hist.slice(-70); q.clearRect(0, 0, 240, 60); q.strokeStyle = '#5a5d78'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, 30); q.lineTo(240, 30); q.stroke(); const z = v => 30 - clamp((v - play.vm) / (play.vs + .03), -3, 3) * 9; q.lineWidth = 4; q.lineJoin = 'round'; q.strokeStyle = play.nerves > .6 ? '#e07b7f' : '#9fd0c4'; q.beginPath(); h.forEach((v, i) => q[i ? 'lineTo' : 'moveTo'](236 - (h.length - 1 - i) * 3.35, z(v))); q.stroke();
  }

  // --- 한 걸음 ---
  function step() {
    const was = play.s, ev = play.step(), s = play.s; S.view = { snap: s, from: was.pos, mfrom: was.mons.map(m => m.pos), k: 0, walk: was.pos !== s.pos, face: s.pos % TD.W < was.pos % TD.W ? -1 : s.pos % TD.W > was.pos % TD.W ? 1 : S.view ? S.view.face || 1 : 1, hit: s.evT >= 0 ? s.evT : undefined }; girl.press = 1; let stop = 0;
    for (const e of ev) {
      if (e.type === 'trap') { voice.ping('stab'); board.pop(s.pos, ['찔림!', '풍덩!', '불 꺼짐!', '찰싹!', '쩍!', '쨍그랑!', '킁킁!'][e.eff], '#ffd6dc'); mug('t' + e.i, e.name, e.eff); stop = 420; if ([3, 5, 10, 20].includes(e.times)) note('trap.' + ['fork', 'drain', 'fan', 'glove', 'taffy', 'clang', 'smell'][e.eff], 3 + e.times / 4, `${e.name}에게 ${e.times}번째`); } else if (e.type === 'bonk') { voice.ping('bonk'); board.pop(s.pos, '말캉!', '#ffd9a8'); mug('jelly', '묵이', 'jelly'); stop = 320; } else if (e.type === 'take') { voice.ping('take'); mem.you.gifts += e.gift ? 1 : 0; } else if (e.type === 'dark') voice.ping('dark');
      else if (e.type === 'chase') { board.pop(s.pos, '!', '#fff'); note('chase', 3, '묵이에게 들킨 순간'); } else if (e.type === 'eat') board.pop(s.pos, '냠', '#fff'); else if (e.type === 'tipEnd' && e.good) { mem.points += 30; }
      else if (e.type === 'near') note('near', 4, '국자 코앞');
    }
    show.hear(ev); chat.hear(ev, facts()); S.hold = S.vt + stop; if (!s.over && !ev.length) show.idle(); gauges(); return s.over;
  }
  // 명장면 후보. 그 말이 실제로 나오면 얼굴을 찍음
  function note(key, score, label) { if (S.mark && S.mark.until > S.vt && S.mark.score > score) return; S.mark = { key, score, label, n: play.runs.length + 1, until: S.vt + 2500 }; if (!S.moments.includes(S.mark)) S.moments.push(S.mark); }
  const pace = () => { const s = play.s, d = play.far[s.pos]; return s.mons.some(m => m.st === 1) ? 165 : d >= 0 && d <= 6 ? 235 : play.trail.length > 60 && new Set(play.trail.slice(-40)).size < 14 ? 85 : play.runs.length > 5 && play.went < play.best - .3 ? 110 : 145; };

  // --- 방송 한 편 ---
  async function stream(id) {
    const token = ++S.token; waits.length = 0; const map = caseOf(id), seed = rnd(); S.id = id; doc.body.dataset.state = 'live'; bub.hidden = true; S.state = 'talk'; S.playing = false; S.moments = []; S.mark = null; S.view = null; S.mindwin = 0; board.opt.heat = false; board.opt.fell = null; board.opt.pots = true; clearWall(); log.textContent = ''; $('end').hidden = true; $('slip').hidden = $('study').hidden = $('pick').hidden = $('party').hidden = true; $('case').textContent = `오늘의 사건: ${map.name}. ${map.tip}`;
    gauges(); mem.you.visits++; S.trust = new TD.Trust(mem.you.trust); S.start = Object.assign({}, mem.you); play = new TD.Play(core, { seed, trust: S.trust }); play.redo = !!mem.done[id]; girl.lounge = false; chat = new TD.Chat({ seed: rnd(), post: m => post(m) }); show = new TD.Show({ play, seed: rnd(), you: mem.you, said: mem.said, speak, cut: hush, hush, react, jolt: k => { if (!calm) girl.jolt(k); } }); chat.now = show.now = S.vt; chat.next = S.vt + 1500; board.setMap(map); fit(); S.ready = false;
    show.tick(S.vt); show.say('open'); chat.burst('open', 5, facts(), 500);
    const w = await ask({ do: 'open', map, w: mem.brain ? brainOf() : null, seed }); if (token !== S.token) return; core.setMap(map); core.brain(-1).set(w.w); play.open(map, seed); S.view = { snap: play.s, k: 1, face: 1 }; S.ready = true; gauges(); await quiet(); show.say('goal0'); await quiet();
    let win = false;
    const t00 = S.vt; for (let n = 1; n <= LAST && !(n > 10 && S.vt - t00 > 480000); n++) { // 너무 길어지면 미결로 넘김
      if (n > 1) { if (play.starved) await tear(n); else play.begin(); S.view = { snap: play.s, k: 1, face: 1 }; } const last = play.runs[play.runs.length - 1]; S.state = 'live'; S.playing = true; show.say('start', { type: 'start', name: last && last.over < 3 ? last.name : '', k: last ? last.again : 0 }); chat.burst('start', 1, facts()); mem.points += 15; S.next = S.vt + 500; S.hold = 0; gauges(); girl.toViewer = .3; await until(() => !S.playing);
      const r = play.runs[play.runs.length - 1]; mem.runs++; if (r.over === 5) { win = true; break; }
      const study = ask({ do: 'study', n: 3, ms: 2600 }); await nap(500); await quiet(); await slip(r); const d = await study; if (token !== S.token) return; core.brain(-1).set(d.w); mem.brain = TD.pack(d.w); show.day.prac += d.runs; show.day.pwin += d.wins; mem.prac += d.runs; mem.you.prac += d.runs;
      $('slip').hidden = true; $('study').hidden = false; S.think = true; const t0 = S.vt; await until(() => { const q = clamp((S.vt - t0) / 1100, 0, 1); $('studyN').textContent = Math.round(d.runs * q).toLocaleString('ko-KR'); $('studyW').textContent = Math.round(d.wins * q); board.opt.heat = true; board.opt.fell = d.fell.map(v => v * q); board.opt.pots = false; return q >= 1; }); if (show.r() < (d.wins && !S.mindwin ? .9 : .3)) { show.say('study', { type: 'study', it2: d.runs, mw: d.wins, on: d.wins ? ['mindwin'] : [] }); if (d.wins) S.mindwin = 1; await quiet(); } else await nap(450); $('study').hidden = true; S.think = false; board.opt.heat = false; board.opt.fell = null; board.opt.pots = true; save();
    }
    S.state = 'talk'; await quiet(); if (win) { mem.points += 150; const b = mem.done[id]; mem.done[id] = { n: b ? Math.min(b.n, play.runs.length) : play.runs.length, wins: (b ? b.wins : 0) + 1 }; show.say('after.clear', { type: 'end' }); await quiet(); } save(); show.say(win ? 'end.win' : 'end.lose', { type: 'end' }); chat.burst('end', 6, facts(), 350); girl.set('smile'); await quiet(); await nap(700); finish(win);
  }
  // 굶어서 세 번 연속 지면 수첩을 탓하며 찢음. 지도가 다시 깜깜해짐
  async function tear(n) {
    play.tear(rnd()); S.view = { snap: play.s, k: 1, face: 1 }; S.mark = { key: 'tear', score: 12, label: `${n}번째 시도 직전, 수첩을 찢음`, n }; S.moments.push(S.mark); gauges();
    if (!calm) girl.jolt(.8); show.say('tear', { type: 'tear', on: play.rumors.some(r => r.on) ? ['tipped'] : [] }); chat.burst('tear', 3, facts()); sys('백대영이 수첩을 찢었어요. 이 던전의 길과 함정을 처음부터 다시 적어요.'); await quiet();
  }
  // 접수증: 원인, 본인 주장, 조사 결과, 도장
  async function slip(r) {
    const why = r.over === 1 ? `${r.name} (${r.mine ? mem.you.nick + '님이 놓은 함정' : CAUSE[play.map.traps[r.killer].eff]})` : r.over === 2 ? '묵이의 몸통 박치기' : r.over === 3 ? '굶주림' : '길에서 시간을 다 씀', other = r.over === 1 ? '함정' : r.over === 2 ? '묵이' : '던전';
    $('slNo').textContent = `제${r.n}호`; $('slWhy').textContent = why + (r.again > 1 ? `, ${r.again}번째` : ''); $('slFound').textContent = [r.me ? `본인 ${r.me}%` : '', r.it ? `${other} ${r.it}%` : '', r.you ? `${mem.you.nick}님 ${r.you}%` : ''].filter(Boolean).join(', '); const st = $('slStamp'); st.classList.remove('on'); st.textContent = r.me === 0 ? '무과실' : `과실\n${r.me}%`; $('slip').hidden = false;
    await nap(620); st.classList.add('on'); voice.ping('stamp'); girl.act('stamp'); if (!calm) girl.jolt(.5); chat.burst(r.me ? 'me' : 'me0', 1, Object.assign(facts(), { me: r.me })); if (show.r() < .6 || r.me === 0 || r.me >= 90) { S.mark = r.me ? { key: 'verdict', score: 2 + r.me / 40, label: `조사 결과 본인 과실 ${r.me}%`, n: r.n } : null; if (S.mark) S.moments.push(S.mark); show.say('verdict', { type: 'verdict', me: r.me, you: r.you, over: r.over }); await quiet(); } else await nap(1100);
  }
  function over() {
    S.playing = false; $('pick').hidden = true; board.opt.mark = -1; const r = play.runs[play.runs.length - 1]; S.deadAt = S.vt; S.view.won = r.over === 5; if (r.over === 5) { voice.ping('win'); party(); S.mark = { key: 'clear', score: 99, label: `${r.n}번째 시도, 황금 국자`, n: r.n }; S.moments.push(S.mark); } else { voice.ping('die'); if (r.over === 2) mug('jelly', '묵이', 'jelly'); const w = r.over === 1 ? r.name + (r.again > 1 ? `에게 ${r.again}번째 당함` : '에게 당함') : r.over === 2 ? '묵이에게 당함' : r.over === 3 ? '굶어서 쓰러짐' : '길을 잃음'; S.mark = { key: 'die.' + ['', 'fork', 'jelly', 'hunger', 'lost'][r.over], score: 4 + r.again + (r.close ? 5 : 0) + (r.mine ? 4 : 0) + (r.n === 1 ? 2 : 0), label: `${r.n}번째 시도, ${w}`, n: r.n }; S.moments.push(S.mark); } gauges();
  }
  function party() { const p = $('party'); for (const i of [...p.querySelectorAll('i')]) i.remove(); for (let k = 0; k < 26; k++) { const i = doc.createElement('i'); i.style.cssText = `left:${(k * 37 + 5) % 100}%;--c:${['#efd8d6', '#d5e2e6', '#ece0bd', '#fdfdfb'][k % 4]};--t:${2.6 + (k * 7 % 10) / 6}s;--d:${.5 + (k * 13 % 17) / 9}s;--r:${(k * 47) % 60 - 30}deg`; p.append(i); } p.hidden = false; }
  function finish(win) {
    $('party').hidden = true; S.state = 'end'; const you = mem.you, a = S.start, seen = new Set(), pick = S.moments.filter(m => m.img).sort((x, y) => y.score - x.score).filter(m => { const k = m.key.split('.')[0] + m.n; if (seen.has(k) || (m.key === 'verdict' && seen.has('v'))) return false; seen.add(k); if (m.key === 'verdict') seen.add('v'); return true; }).slice(0, 3).sort((x, y) => x.n - y.n);
    const best = Object.entries(play.hurts).sort((x, y) => y[1] - x[1])[0]; S.reportData = { win, map: play.map.name, runs: play.runs, picks: pick, prac: show.day.prac, pwin: show.day.pwin, nick: you.nick, tips: you.tips - a.tips, hits: you.hits - a.hits, pranks: you.pranks - a.pranks, cheers: you.cheers - a.cheers, gifts: you.gifts - a.gifts, laughs: you.laughs - a.laughs, worst: best ? { name: play.name(+best[0]), n: best[1] } : null }; const ready = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve(); ready.then(() => TD.report($('report'), S.reportData)); const k = ORDER.indexOf(S.id), left = ORDER.find(q => !mem.done[q]); S.nextId = !win ? S.id : k < 0 ? left || ORDER[0] : k === ORDER.length - 1 ? 'd' + today() : ORDER[k + 1]; $('next').textContent = win ? `다음 사건: ${S.nextId[0] === 'd' && +S.nextId.slice(1) ? '오늘만 열리는 던전' : TD.MAPS.find(m => m.id === S.nextId).name}` : '한 번 더 도전 보기'; $('again').hidden = !win; $('end').hidden = false; $('next').focus({ preventScroll: true }); titles();
  }

  // --- 시청자가 하는 일 ---
  const can = () => S.playing && play && play.s && !play.s.over;
  function tip(kind, to, words) {
    if (!can()) return sys('지금은 던전 안이 아니에요.'); mine(words); const y = mem.you, a = kind === 'trap' ? play.tipTrap(to) : play.tipWay(to); if (!a) return; if (!a.known && !a.far) y.tips++; show.say(`tip.${kind}.` + (a.known ? 'known' : a.far ? 'far' : a.on ? 'yes' : 'no'), { type: 'tip', on: a.soon ? ['soon'] : [] }); if (a.on && kind === 'trap') board.pop(to, '접수!', '#fff'); gauges();
  }
  function act(k) {
    const y = mem.you, d = show && show.day; if (!show || S.state === 'title') return;
    if (k === 'cheer') { mine('화이팅!!'); y.cheers++; d.cheers++; if (can()) play.cheer(); show.say('cheer', { type: 'cheer', on: play.nerves > .6 ? ['nerv'] : [] }); return; }
    if (k === 'laugh') { mine('ㅋㅋㅋㅋㅋㅋ'); y.laughs++; d.laughs++; if (can()) play.laugh(); show.laughedAt = S.vt; show.say('laugh', { type: 'laugh', on: S.playing || !play.runs.length || play.runs[play.runs.length - 1].over === 5 ? [] : ['dead'] }); return; }
    if (k === 'told') { mine('거봐'); show.say('told', { type: 'told' }); return; }
    if (!can()) return; if (mem.points < PRICE[k]) { show.say('broke', { type: 'broke' }); return; }
    if (k === 'trap') { const a = play.prankTrap(rnd() % 5 === 0 ? 3 : 0); if (!a) return; board.pop(a.p, '슥삭', '#ffd6dc'); y.pranks++; d.pranks++; show.say('prank.trap', { type: 'prank' }); } else if (k === 'dark') { play.lightsOut(); voice.ping('dark'); y.pranks++; d.pranks++; show.say('prank.dark', { type: 'prank' }); } else if (k === 'wake') { if (!play.wake()) { show.say('prank.nowake', { type: 'prank' }); return; } y.pranks++; d.pranks++; show.say('prank.wake', { type: 'prank' }); } else if (k === 'gift') { const a = play.gift(play.s.food < 60 ? 0 : play.s.hp < 60 ? 2 : play.s.oil < 30 ? 1 : 0); if (!a) return; board.pop(a.p, '간식!', '#fff'); show.say('gift', { type: 'gift', on: play.s.food < 40 ? ['hungry'] : [] }); }
    mem.points -= PRICE[k]; voice.ping('coin'); if (S.view) S.view.snap = play.s; if (k !== 'gift') chat.burst('prank', 2, facts()); else chat.burst('gift', 1, facts()); gauges();
  }
  function typed(t) {
    const h = TD.hearChat(t); if (!h) return; if (!show || S.state === 'title') return; if (h.k === 'way') return tip('way', { dir: h.dir }, t);
    if (h.k === 'trap') { if (!can()) return mine(t); const p = play.s.pos, aim = core.aim(0)[0], d = aim && aim.dir >= 0 && aim.dir < 4 ? aim.dir : 1; return tip('trap', p + [-TD.W, 1, TD.W, -1][d], t); }
    if (h.k === 'cheer' || h.k === 'laugh' || h.k === 'told') { words = t; act(h.k); words = null; return; } mine(t); show.say(h.k, { type: h.k });
  }

  // --- 화면 돌리기 ---
  let prev = 0; const slow = { n: 0, sum: 0 };
  function frame(now) {
    root.requestAnimationFrame(frame); const raw = prev ? now - prev : 16; prev = now; const dt = Math.min(100, raw) * S.speed; if (doc.hidden) return; if (S.refit) { S.refit = false; fit(); } S.vt += dt; const live = S.state !== 'title' && show;
    if (live && S.state !== 'end') {
      show.tick(S.vt); if (S.ready) chat.tick(S.vt, facts()); if (!show.busy && subT.textContent && S.vt > show.quiet + 900) { subT.textContent = ''; sub.dataset.face = ''; }
      if (S.playing && S.vt >= S.next && S.vt >= (S.hold || 0)) { S.gap = pace(); S.next = S.vt + S.gap; if (step()) over(); }
      if (!show.talking || show.reflex) girl.set(show.face, show.reflex && S.vt < show.reflex.till ? 'flash' : show.busy ? '' : 'calm');
    }
    if (room) room.tick(Math.min(100, raw) / 1000); if (S.state === 'title' && lobby && !(room && room.opened)) { lobby.tick(S.vt); if (!lobby.busy) { if (S.vt > lobby.quiet + 1400) bub.hidden = true; if (girl.ready && S.vt > lobby.next) { lobby.next = S.vt + 15000 + Math.random() * 9000; lobby.say('title'); } } }
    for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if (w.token !== S.token) waits.splice(i, 1); else if (w.f()) { waits.splice(i, 1); w.ok(); } }
    if (S.view && live) { const v = S.view; if (v.snap.over && S.deadAt !== undefined && !S.playing) { v.k = 1; v.dead = Math.max(.02, clamp((S.vt - S.deadAt) / (v.won ? 1600 : 800), 0, 1)); } else { v.dead = 0; v.k = clamp(1 - (S.next - S.vt) / (S.gap || 145), 0, 1); } board.draw(v, now / 1000); }
    const on = S.playing && play.s, far = on ? play.far[play.s.pos] : -1; girl.body.tense = on ? clamp((play.nerves - .35) * 1.6, 0, 1) : 0; girl.body.glad = show && live && show.face.match(/joy|sparkle|giggle/) ? 1 : on && far >= 0 && far <= 8 ? .6 : S.state === 'title' ? .25 : 0; girl.body.tired = live && play ? clamp(play.runs.length / 16 + (on && play.s.food < 30 ? .35 : 0), 0, 1) : 0; // 긴장, 신남, 지침이 몸에 밴다
    girl.playing = S.playing; girl.rate = S.speed; girl.tick(dt / 1000 / (S.speed > 1 ? 1.35 : 1));
    for (let i = S.shots.length - 1; i >= 0; i--) if (girl.t >= S.shots[i].at && (girl.face === S.shots[i].face || girl.t > S.shots[i].at + .6)) { const s = S.shots.splice(i, 1)[0]; s.m.img = snap(); s.m.face = s.face; const has = S.moments.filter(m => m.img); if (has.length > 12) has.sort((a, b) => a.score - b.score)[0].img = null; } // 오래 봐도 사진은 열두 장까지만
    if (girl.ready && !girl.still && S.state !== 'title') { slow.sum += raw; if (++slow.n === 90) { if (slow.sum / 90 > 30 && girl.cap > .8) { girl.cap = Math.max(.8, girl.cap - .4); girl.fit(); } slow.n = slow.sum = 0; } }
  }
  function snap() { const w = 420, h = 420, c = doc.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#b9c9cb'; g.fillRect(0, 0, w, h); if (!girl.ready) return c; const d = girl.d, side = girl.hs * 2.0 * d, x = girl.hx * d - side / 2, y = girl.hy * d - side * .5; for (const a of [$('girl'), $('marks')]) g.drawImage(a, x, y, side, side, 0, 0, w, h); return c; }
  function fit() { const b = $('board').parentElement; if (b.clientWidth) board.fit(b.clientWidth); girl.fit(); if (Object.keys(S.mugs).length) strings(); }

  // --- 첫 화면 ---
  function titles() {
    const best = ORDER.find(id => !mem.done[id]) || ORDER[0], day = 'd' + today(), at = !S.nextId ? best : /^d\d/.test(S.nextId) ? day : S.nextId; $('cases').innerHTML = ''; for (const id in mem.done) if (/^d\d+$/.test(id) && id !== day) delete mem.done[id]; for (const id of ORDER.concat(day)) { const m = id === day ? { name: '오늘만 열리는 던전', need: '날마다 바뀌고, 하루 뒤에는 사라져요' } : TD.MAPS.find(a => a.id === id), l = doc.createElement('label'), i = doc.createElement('input'), s = doc.createElement('small'); i.type = 'radio'; i.name = 'case'; i.value = id; i.checked = id === at; s.textContent = mem.done[id] ? `해결, 최고 ${mem.done[id].n}번 만에` : m.need; if (id === day) l.className = 'wide'; l.append(i, m.name, s); $('cases').append(l); }
    $('myNick').value = mem.you.nick === '익명' ? '' : mem.you.nick; $('record').textContent = mem.runs ? `지금까지 ${mem.runs}번 들어가서 국자 ${mem.you.wins}개를 찾았어요. 배운 것은 다음 방송으로 이어져요.` : '백대영의 뇌는 지금 완전히 백지예요. 첫 방송을 켜면 거기서부터 배워요.';
  }
  function home() { S.token++; waits.length = 0; S.playing = false; S.state = 'title'; doc.body.dataset.state = 'title'; $('end').hidden = $('party').hidden = true; if (voice) voice.hush(); girl.hush(); clearWall(); titles(); poseTitle(); save(); requestAnimationFrame(fit); }
  function poseTitle() { girl.toViewer = 1; girl.zoomTo = 0; girl.set('smile', 'calm'); girl.playing = false; girl.lounge = true; bub.hidden = true; lobby = new TD.Show({ play: null, seed: rnd(), you: mem.you, speak: whisper, hush: () => { voice.hush(); girl.hush(); } }); lobby.now = S.vt; lobby.next = S.vt + 3500; }

  // --- 켜기 ---
  function boot() {
    voice = new TD.Voice(); girl = new TD.Girl($('girl'), $('marks')); girl.cap = 2; board = new TD.Board($('board')); board.opt.pots = true; handle(); core = new TD.Core(); hire(); titles();
    girl.open({ look: makeRoom() }).catch(e => { root.console.error(e); return girl.fallback(); }).then(() => { fit(); if (S.state === 'title') poseTitle(); }).catch(e => { root.console.error(e); });
    $('start').addEventListener('submit', e => { e.preventDefault(); mem.you.nick = $('myNick').value.trim() || '익명'; const c = $('cases').querySelector('input:checked'); stream(c ? c.value : 'first'); root.scrollTo(0, 0); });
    $('home').onclick = $('toTitle').onclick = home; $('next').onclick = () => stream(S.nextId); $('again').onclick = () => stream(S.id); $('save').onclick = () => { const a = doc.createElement('a'); a.download = `사고경위서-${S.reportData.map}.png`; a.href = $('report').toDataURL('image/png'); a.click(); };
    $('speed').onclick = e => { S.speed = S.speed === 1 ? 2 : 1; voice.rate = S.speed; e.currentTarget.setAttribute('aria-pressed', S.speed === 2); }; $('sound').onclick = e => { voice.set(!voice.on); e.currentTarget.setAttribute('aria-pressed', voice.on); e.currentTarget.textContent = voice.on ? '소리 끄기' : '소리 켜기'; if (voice.on) voice.ping('take'); };
    $('about').onclick = () => $('info').showModal(); $('info').addEventListener('close', () => { if ($('info').returnValue === 'wipe' && root.confirm('백대영이 배운 뇌와 내 기록을 모두 지울까요?')) { if (show) show.log.length = 0; mem = fresh(); bond.wipe(); girl.redress('stream'); S.trust = null; S.nextId = null; home(); } $('info').returnValue = ''; });
    for (const b of doc.querySelectorAll('[data-act]')) b.onclick = () => act(b.dataset.act); $('say').addEventListener('submit', e => { e.preventDefault(); const t = $('text').value.trim(); $('text').value = ''; if (t) typed(t); });
    const pick = $('pick'), openPick = p => { if (!can() || p < 0 || !play.map.ter[p]) { pick.hidden = true; board.opt.mark = -1; return; } S.at = p; board.opt.mark = p; const c = board.c, w = c.clientWidth / TD.W, x = (p % TD.W + .5) * w, y = Math.floor(p / TD.W) * w; pick.hidden = false; const half = pick.offsetWidth / 2 + 4; pick.style.left = clamp(x, half, c.clientWidth - half) + 'px'; pick.style.top = (y < pick.offsetHeight ? y + w + pick.offsetHeight + 8 : y) + 'px'; }; $('board').addEventListener('pointerdown', e => openPick(board.at(e))); $('board').addEventListener('keydown', e => { const d = { ArrowUp: -TD.W, ArrowDown: TD.W, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && can()) { e.preventDefault(); const p = (board.opt.mark >= 0 ? board.opt.mark : play.s.pos) + d; if (p >= 0 && p < TD.NC && play.map.ter[p]) openPick(p); } else if (e.key === 'Enter' && !pick.hidden) pick.firstElementChild.focus(); });
    for (const b of pick.children) b.onclick = () => { pick.hidden = true; board.opt.mark = -1; if (b.dataset.tip === 'trap') tip('trap', S.at, '거기 함정이에요!'); else tip('way', S.at, '이쪽으로 오세요!'); };
    const refit = () => { S.refit = true; }; root.addEventListener('resize', refit); if (root.ResizeObserver) new ResizeObserver(refit).observe($('cam')); root.addEventListener('pagehide', save); doc.addEventListener('visibilitychange', () => { if (!doc.hidden && voice.on) voice.wake(); }); root.requestAnimationFrame(frame);
  }
  TD.app = { S, stream, act, tip, typed, home, get play() { return play; }, get show() { return show; }, get girl() { return girl; }, get mem() { return mem; } };
  if (TD.Core) boot();
})(typeof globalThis !== 'undefined' ? globalThis : self);
