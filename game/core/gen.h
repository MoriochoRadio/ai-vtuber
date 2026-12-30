// 던전 짓기. 훈련용 던전과 "처음 보는 던전"이 여기서 나옵니다.
#pragma once
#include "sim.h"
typedef struct { float level, hunger, dark, doors, mons, traps, maze, bait, clock, near; } Taste; // 0~1
FN Taste anyTaste(u32 *s) {
  Taste q; q.level = unit(s); q.hunger = unit(s); q.dark = unit(s); q.doors = unit(s); q.mons = unit(s); q.traps = unit(s); q.maze = unit(s) < 0.3f; q.bait = unit(s); q.clock = unit(s); q.near = unit(s); return q;
}
FN int inside(int x, int y) { return x > 0 && y > 0 && x < W - 1 && y < H - 1; }
FN void dig(u8 *t, int x, int y) { if (inside(x, y)) t[y * W + x] = FLOOR; }
BIG void flood(const u8 *t, int from, int doors, const u8 *ban, u8 *ds, u16 *par) {
  u16 q[NC]; int h = 0, n = 0; ZERO(ds, NC); ds[from] = 1; q[n++] = from; if (par) par[from] = from;
  while (h < n) { int c = q[h++]; for (int k = 0; k < 4; k++) { int p = c + DP[k]; if (ds[p] || t[p] == ROCK || (t[p] == DOOR && !doors) || (ban && ban[p])) continue; ds[p] = ds[c] + 1; if (par) par[p] = c; q[n++] = p; } }
}
BIG void rooms(u8 *t, u32 *s, const Taste *q) {
  int gx = 4 + below(s, 2), gy = 2 + below(s, 2), n = gx * gy, mx[16], my[16]; u8 in[16] = {0};
  for (int j = 0; j < gy; j++) for (int i = 0; i < gx; i++) {
    int x0 = 1 + i * (W - 2) / gx, x1 = (i + 1) * (W - 2) / gx, y0 = 1 + j * (H - 2) / gy, y1 = (j + 1) * (H - 2) / gy, w = x1 - x0, h = y1 - y0, k = j * gx + i;
    int rw = below(s, 5) == 0 ? 1 : 2 + below(s, imax(1, w - 2)), rh = rw == 1 ? 1 : 2 + below(s, imax(1, h - 2)); rw = imin(rw, w); rh = imin(rh, h); int x = x0 + below(s, w - rw + 1), y = y0 + below(s, h - rh + 1);
    for (int b = y; b < y + rh; b++) for (int a = x; a < x + rw; a++) dig(t, a, b); mx[k] = x + below(s, rw); my[k] = y + below(s, rh);
  }
  int cnt = 1; in[below(s, n)] = 1; float loop = 0.1f + 0.5f * unit(s);
  for (int guard = 0; guard < 4000; guard++) {
    int a = below(s, n), d = below(s, 4), i = a % gx + DX[d], j = a / gx + DY[d]; if (i < 0 || j < 0 || i >= gx || j >= gy) continue; int b = j * gx + i;
    int join = in[a] && !in[b]; if (!join && !(cnt == n && in[a] && in[b])) continue; if (join) { in[b] = 1; cnt++; }
    int x = mx[a], y = my[a]; if (below(s, 2)) { while (x != mx[b]) { x += x < mx[b] ? 1 : -1; dig(t, x, y); } while (y != my[b]) { y += y < my[b] ? 1 : -1; dig(t, x, y); } } else { while (y != my[b]) { y += y < my[b] ? 1 : -1; dig(t, x, y); } while (x != mx[b]) { x += x < mx[b] ? 1 : -1; dig(t, x, y); } }
    if (cnt == n && !join && !chance(s, loop)) break; if (cnt == n && chance(s, 0.35f)) break;
  }
}
BIG void maze(u8 *t, u32 *s) {
  int x = 1 + 2 * below(s, (W - 2) / 2), y = 1 + 2 * below(s, (H - 2) / 2), sx[NC / 4 + 1], sy[NC / 4 + 1], n = 0; dig(t, x, y); sx[n] = x; sy[n++] = y;
  while (n) { x = sx[n - 1]; y = sy[n - 1]; int o[4], c = 0; for (int d = 0; d < 4; d++) { int a = x + 2 * DX[d], b = y + 2 * DY[d]; if (a > 0 && b > 0 && a < W - 1 && b < H - 1 && t[b * W + a] == ROCK) o[c++] = d; } if (!c) { n--; continue; } int d = o[below(s, c)]; dig(t, x + DX[d], y + DY[d]); dig(t, x + 2 * DX[d], y + 2 * DY[d]); sx[n] = x + 2 * DX[d]; sy[n++] = y + 2 * DY[d]; }
  int holes = 6 + below(s, 26); for (int i = 0; i < holes; i++) { int a = 1 + below(s, W - 3), b = 1 + below(s, H - 3); if ((a ^ b) & 1) dig(t, a, b); }
  for (int k = below(s, 4); k > 0; k--) { int a = 2 + below(s, W - 8), b = 2 + below(s, H - 7); for (int j = 0; j < 3; j++) for (int i = 0; i < 4; i++) dig(t, a + i, b + j); }
}
FN int narrow(const u8 *t, int p) { int a = t[p - 1] == ROCK && t[p + 1] == ROCK, b = t[p - W] == ROCK && t[p + W] == ROCK; return t[p] == FLOOR && (a ^ b); }
FN int busy(const Map *m, int p) { if (m->ter[p] != FLOOR || p == m->start || p == m->goal) return 1; for (int i = 0; i < m->ni; i++) if (m->it[i].pos == p) return 1; for (int i = 0; i < m->nt; i++) if (m->tr[i].pos == p) return 1; for (int i = 0; i < m->nm; i++) if (m->mon[i] == p) return 1; return 0; }
FN int spot(const Map *m, u32 *s, const u8 *ds) { for (int g = 0; g < 300; g++) { int p = below(s, NC); if (!busy(m, p) && (!ds || ds[p] > 1)) return p; } return -1; }
FN void put(Map *m, int p, int type) { if (p >= 0 && m->ni < MAXI) m->it[m->ni++] = (Item){.pos = p, .type = type}; }
FN int trapCost(const Trap *q) { static const u8 E[NEFF] = {3, 3, 2, 2, 2, 1, 2}, T[NTRIG] = {0, 1, 0, 0}; return E[q->eff] + T[q->trig] + q->look; }

// 함정을 다 피하거나 견디고 지나갈 길이 있는지 대충 보기(문은 열린 셈). 진짜 확인은 plan.h
BIG int passable(const Map *m, int maxFork) {
  u8 best[NC]; u16 q[NC * 8]; int h = 0, n = 0; for (int i = 0; i < NC; i++) best[i] = 99; u8 c[NC]; ZERO(c, NC);
  for (int i = 0; i < m->nt; i++) { const Trap *t = &m->tr[i]; int v = t->eff == EF_DRAIN ? 50 : t->eff == EF_FORK ? 1 : 0; if (t->trig == TR_STEP) c[t->pos] += v; if (t->trig == TR_NEAR) { for (int d = 0; d < 4; d++) if (m->ter[t->pos + DP[d]]) c[t->pos + DP[d]] += v; c[t->pos] += v; } }
  best[m->start] = 0; q[n++] = m->start;
  while (h < n && n < NC * 8 - 4) { int p = q[h++]; for (int k = 0; k < 4; k++) { int a = p + DP[k]; if (m->ter[a] == ROCK) continue; int v = best[p] + c[a]; if (v < best[a] && v <= maxFork) { best[a] = v; q[n++] = a; } } }
  return best[m->goal] <= maxFork;
}
BIG void generate(Map *m, u32 seed, const Taste *want) {
  u32 S = seedOf(seed), *s = &S; Taste q = want ? *want : anyTaste(s); u8 ds[NC], dg[NC]; u16 par[NC];
  for (int again = 0; again < 60; again++) {
    ZERO(m, sizeof *m); if (q.maze > 0.5f) maze(m->ter, s); else rooms(m->ter, s, &q);
    int a = -1; for (int g = 0; g < 400 && a < 0; g++) { int p = below(s, NC); if (m->ter[p] == FLOOR) a = p; } if (a < 0) continue;
    flood(m->ter, a, 1, 0, ds, 0); int f = a; for (int i = 0; i < NC; i++) if (ds[i] > ds[f] || (ds[i] == ds[f] && below(s, 4) == 0)) f = i;
    flood(m->ter, f, 1, 0, ds, par); int far = 0; for (int i = 0; i < NC; i++) far = imax(far, ds[i]); int lo = (int)(far * (0.5f + 0.45f * q.level)), g = -1;
    for (int k = 0; k < 400 && g < 0; k++) { int p = below(s, NC); if (ds[p] >= lo && m->ter[p] == FLOOR) g = p; } if (g < 0 || ds[g] < 8) continue;
    m->start = f; m->goal = g; int need = ds[g] - 1;
    // 잠긴 문: 가는 길목에. 열쇠는 그 문 앞쪽 어딘가에
    int nd = q.doors < 0.25f ? 0 : 1 + below(s, 1 + (int)(q.doors * 2.9f)); u8 way[NC]; ZERO(way, NC); for (int p = g; p != f; p = par[p]) way[p] = 1;
    int keys = 0;
    for (int d = 0; d < nd; d++) { int best = -1; for (int k = 0; k < 200; k++) { int p = below(s, NC); if (narrow(m->ter, p) && !busy(m, p) && ds[p] > 4 && (way[p] || d > 1 || k > 120)) { best = p; break; } } if (best < 0) break;
      flood(m->ter, f, 0, 0, dg, 0); m->ter[best] = DOOR; if (!dg[best]) { if (chance(s, 0.4f)) { m->ter[best] = FLOOR; continue; } }
      u8 dk[NC]; flood(m->ter, f, 0, 0, dk, 0); int p = spot(m, s, dk); if (p < 0) { m->ter[best] = FLOOR; continue; } put(m, p, KEY); keys++; need += imin(30, dk[p]); }
    // 먹을 것과 기름: 넉넉한 던전부터 빠듯한 던전까지
    int cells = 0; for (int i = 0; i < NC; i++) cells += m->ter[i] == FLOOR;
    int want1 = (int)(need * 1.7f + cells * 0.35f); float fat = 1.7f - 1.1f * q.hunger; int food = (int)(want1 * fat); m->food0 = imin(FOOD_MAX, imax(30, (int)(food * (0.3f + 0.6f * unit(s))))); int rn = imin(5, (food - m->food0 + RICE_FOOD / 2) / RICE_FOOD); if (rn < 0) rn = 0; if (chance(s, 0.3f)) rn++;
    float lit = 1.7f - 1.4f * q.dark; int oil = (int)(want1 * lit); m->oil0 = imin(OIL_MAX, (int)(oil * (0.2f + 0.7f * unit(s)))); m->oil0 = imax(m->oil0, 15); int on = imin(4, imax(0, (oil - m->oil0 + OIL_T / 2) / OIL_T));
    m->hp0 = 100; flood(m->ter, f, 0, 0, dg, 0);
    for (int i = 0; i < rn; i++) put(m, spot(m, s, i == 0 ? dg : 0), RICE); for (int i = 0; i < on; i++) put(m, spot(m, s, i == 0 ? dg : 0), OIL);
    int hard = q.traps > 0.12f ? 4 + (int)(q.traps * (24 + 66 * q.level)) : 0;
    int sn = below(s, 1 + (int)(1 + q.traps * 2)), pn = below(s, 3) + (q.traps > 0.6f && below(s, 2)); for (int i = 0; i < sn; i++) put(m, spot(m, s, 0), SIKHYE); for (int i = 0; i < pn; i++) put(m, spot(m, s, 0), PIN);
    if (chance(s, 0.15f)) put(m, spot(m, s, dg), KEY);
    int mn = q.mons < 0.35f ? 0 : 1 + below(s, 1 + (int)(q.mons * 5)); for (int i = 0; i < mn && m->nm < MAXM; i++) { int p = spot(m, s, 0); for (int g = 0; g < 60 && i % 2 == 0 && p >= 0 && !way[p]; g++) p = spot(m, s, 0); if (p >= 0 && manh(p, f) > 4) m->mon[m->nm++] = p; }
    // 함정: 예산만큼
    for (int k = 0; k < 200 && hard > 0 && m->nt < MAXT; k++) {
      Trap t = {0}; t.eff = below(s, NEFF); if (t.eff == EF_CLANG && !m->nm) continue; if (chance(s, 0.25f)) t.eff = EF_FORK; float r = unit(s);
      t.trig = r < 0.25f * q.bait ? TR_GRAB : r < 0.25f * q.bait + 0.3f * q.clock ? TR_TIME : r < 0.25f * q.bait + 0.3f * q.clock + 0.25f * q.near ? TR_NEAR : TR_STEP;
      t.look = chance(s, 0.4f) ? LK_HIDDEN : below(s, NLOOK); t.period = 4 + below(s, 4); t.phase = below(s, t.period); int c = trapCost(&t); if (c > hard + 1) continue; int p = -1;
      if (t.trig == TR_GRAB) { if (!m->ni) continue; p = m->it[below(s, m->ni)].pos; int dup = 0; for (int i = 0; i < m->nt; i++) dup |= m->tr[i].pos == p; if (dup) continue; }
      else for (int g2 = 0; g2 < 60 && p < 0; g2++) { int a2 = below(s, NC); if (busy(m, a2) || manh(a2, f) < 2 + (t.trig == TR_NEAR) || (t.trig == TR_NEAR && manh(a2, g) < 2)) continue; if (g2 < 40 && !way[a2] && !(narrow(m->ter, a2) && g2 > 20)) { if (chance(s, 0.7f)) continue; } p = a2; }
      if (p < 0) continue; t.pos = p; m->tr[m->nt++] = t; if (!passable(m, 2)) { m->nt--; continue; } hard -= c;
    }
    if (passable(m, 2)) return;
  }
}
// 뒤집고 돌려서(상하좌우) 같은 던전을 다르게 보이게 함. 훈련에서만 씀
BIG void flip(Map *m, int k) {
  if (!k) return; Map a = *m;
#define FL(p) (((k & 2) ? (H - 1 - (p) / W) : (p) / W) * W + ((k & 1) ? (W - 1 - (p) % W) : (p) % W))
  for (int p = 0; p < NC; p++) m->ter[FL(p)] = a.ter[p]; m->start = FL(a.start); m->goal = FL(a.goal);
  for (int i = 0; i < a.ni; i++) m->it[i].pos = FL(a.it[i].pos); for (int i = 0; i < a.nt; i++) m->tr[i].pos = FL(a.tr[i].pos); for (int i = 0; i < a.nm; i++) m->mon[i] = FL(a.mon[i]);
#undef FL
}
