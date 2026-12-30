// 머릿속 연습: 화면 뒤(웹 워커)에서 지금 던전을 상상으로 되풀이하며 신경망을 실제로 고칩니다(PPO). 결과 가중치만 돌려줍니다.
TD_PART(function (root) {
  const TD = root.TD; if (typeof root.document !== 'undefined' || typeof root.postMessage !== 'function') return; let c = null;
  root.onmessage = e => { const d = e.data; if (!c) c = new TD.Core();
    if (d.do === 'open') { c.setMap(d.map); if (d.w) c.brain(-1).set(d.w); c.x.learnInit(d.seed >>> 0, d.w ? 1 : 0); c.x.learnSolo(1, 12); c.x.learnTally(); const w = c.brain(-1).slice(); root.postMessage({ kind: 'open', w, id: d.id }, [w.buffer]); }
    else if (d.do === 'study') { const t0 = Date.now(); let runs = 0, wins = 0, i = 0; for (; i < d.n && (i === 0 || Date.now() - t0 < d.ms); i++) { c.x.learnCollect(); for (let k = 0; k < 3; k++) if (c.x.learnEpoch() > 0.03) break; c.x.learnTally(); runs += c.io[0]; wins += c.io[1]; } const w = c.brain(-1).slice(), f = new Float32Array(c.buf, c.x.learnFell(), TD.NC), fell = f.slice(); f.fill(0); root.postMessage({ kind: 'study', w, fell, runs, wins, iters: i, ms: Date.now() - t0, id: d.id }, [w.buffer]); } };
});
