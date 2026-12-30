// 도전자가 아는 것. 신경망에는 여기 적힌 숫자만 들어갑니다.
// 본 적 없는 칸, 알아채지 못한 함정, 등불이 닿지 않는 묵이는 들어가지 않습니다.
#pragma once
#include "sim.h"
// 나침반이 가리키는 것
enum { C_GOAL, C_EDGE, C_DOOR, C_ITEM, C_N = C_ITEM + NITEM };
#define R 2
#define WIN ((2 * R + 1) * (2 * R + 1))
#define CH 10
#define NEAR5 12
#define COMP 6
#define NOBS (WIN * CH + 5 * NEAR5 + C_N * COMP + 3 * COMP + C_N + 12 + 36 + 8) // 432쯤
#define NIN ((NOBS + 7) / 8 * 8)

typedef struct { u8 dist[NC], dir[NC]; i16 at[C_N]; u16 par[NC]; } Paths; // dist 0은 못 감, 1은 제자리
typedef struct { Paths safe, bold; u8 bad[NC], bait[NC]; } Mind;

// 아는 칸만으로 길 찾기. bold가 0이면 아는 함정을 모두 피하고, 1이면 함정 하나를 열 걸음 돌아가는 만큼으로 침
BIG void walk(const Env *e, const u8 *bad, int bold, Paths *P) {
  static const int RING = 16; u16 q[16][NC], cost[NC]; int n[16] = {0}; ZERO(P->dist, NC); for (int i = 0; i < C_N; i++) P->at[i] = -1; for (int i = 0; i < NC; i++) cost[i] = 65535;
  u8 seen[NC], done[NC]; for (int i = 0; i < NC; i++) seen[i] = e->own[i] | (e->lamp ? e->b.seen[i] : 0); ZERO(done, NC); int left = C_N, key = e->bag[KEY] > 0, live = 1;
  P->dist[e->pos] = 1; P->dir[e->pos] = 4; P->par[e->pos] = e->pos; cost[e->pos] = 0; q[0][n[0]++] = e->pos;
  for (int c0 = 0; live > 0 && left; c0++) { int b = c0 % RING;
    for (int h = 0; h < n[b] && left; h++) {
      int c = q[b][h]; live--; if (done[c] || cost[c] != c0) continue; done[c] = 1; int d = P->dist[c];
      if (e->ter[c] == DOOR) { if (P->at[C_DOOR] < 0) { P->at[C_DOOR] = c; left--; } if (!key && !bold) continue; }
      else {
        if (c == e->m.goal && P->at[C_GOAL] < 0) { P->at[C_GOAL] = c; left--; }
        if (P->at[C_EDGE] < 0 && (!seen[c - W] || !seen[c + W] || !seen[c - 1] || !seen[c + 1])) { P->at[C_EDGE] = c; left--; }
        int i = itemAt(e, c); if (i >= 0) { int k = C_ITEM + e->m.it[i].type; if (P->at[k] < 0) { P->at[k] = c; left--; } }
      }
      for (int k = 0; k < 4; k++) {
        int p = c + DP[k]; if (done[p] || !seen[p] || e->ter[p] == ROCK || (!bold && bad[p])) continue; int v = c0 + 1 + (bold && bad[p] ? 10 : 0); if (v >= cost[p]) continue;
        cost[p] = v; P->dist[p] = imin(250, d + 1); P->dir[p] = c == e->pos ? k : P->dir[c]; P->par[p] = c; int w = v % RING; if (n[w] < NC) { q[w][n[w]++] = p; live++; }
      }
    }
    n[b] = 0;
  }
}
BIG void think(const Env *e, Mind *M) {
  ZERO(M->bad, NC); ZERO(M->bait, NC);
  for (int i = 0; i < e->m.nt; i++) {
    const Trap *q = &e->m.tr[i]; int k = knows(e, i); if (!k || e->off[i]) continue;
    if (k == 1) { M->bad[q->pos] = 1; continue; }
    if (q->trig == TR_STEP) M->bad[q->pos] = 1; else if (q->trig == TR_NEAR) { M->bad[q->pos] = 1; for (int d = 0; d < 4; d++) M->bad[q->pos + DP[d]] = 1; } else if (q->trig == TR_GRAB) M->bait[q->pos] = 1 + q->eff;
  }
  for (int i = 0; i < NC; i++) if (e->rumor[i]) M->bad[i] = 1; // [방송용] 믿은 제보는 '수상한 칸'과 똑같이 보임
  walk(e, M->bad, 0, &M->safe); walk(e, M->bad, 1, &M->bold);
}
FN void compass(const Paths *P, int at, float *o) {
  if (at < 0) return; int d = P->dist[at] - 1; if (P->dir[at] < 4) o[P->dir[at]] = 1;
  o[4] = 1.0f / (1.0f + d * 0.25f); o[5] = fmin_(2, d / 60.0f) + 0.1f;
}
// 가려 보는 실험용: 1 수첩의 무덤, 2 배고픔, 4 기름, 8 함정 정체, 16 나침반
BIG void observe(const Env *e, const Mind *M, float *o) {
  ZERO(o, NIN * 4); float *o0 = o; int x0 = cx(e->pos), y0 = cy(e->pos);
  for (int y = -R; y <= R; y++) for (int x = -R; x <= R; x++, o += CH) {
    int X = x0 + x, Y = y0 + y; if (X < 0 || Y < 0 || X >= W || Y >= H) { o[0] = 1; continue; } int p = Y * W + X;
    if (!seenAt(e, p)) { o[1] = 1; continue; }
    if (e->ter[p] == ROCK) { o[0] = 1; continue; } if (e->ter[p] == DOOR) { o[2] = 1; continue; }
    if (M->bad[p]) o[3] = 1; if (M->bait[p]) o[4] = 1;
    if (itemAt(e, p) >= 0) o[5] = 1;
    if (e->lamp && e->b.grave[p]) o[8] = fmin_(1, 0.4f + 0.15f * e->b.grave[p]);
    if (e->been[p]) o[9] = fmin_(1, 0.4f + 0.1f * e->been[p]);
  }
  for (int i = 0; i < e->m.nm; i++) { const Mon *a = &e->mon[i]; if (a->st == M_OUT || (!e->vis[a->pos] && a->st != M_SLEEP) || (a->st == M_SLEEP && !knowsMon(e, i))) continue;
    int x = cx(a->pos) - x0, y = cy(a->pos) - y0; if (iabs(x) <= R && iabs(y) <= R) (o0 + ((y + R) * (2 * R + 1) + x + R) * CH)[a->st == M_SLEEP || a->st == M_EAT ? 6 : 7] = 1; }
  // 내 칸과 네 이웃에 걸린 함정의 정체
  for (int k = 0; k < 5; k++, o += NEAR5) { int p = k ? e->pos + DP[k - 1] : e->pos;
    if (e->rumor[p]) o[0] = 1;
    for (int i = 0; i < e->m.nt; i++) { int kw = knows(e, i); if (!kw || e->off[i]) continue; const Trap *q = &e->m.tr[i];
      if (kw == 1) { if (q->pos == p) o[0] = 1; continue; }
      if (!covers(q, p)) continue; o[1 + q->trig] = 1; o[5 + q->eff > 11 ? 11 : 5 + q->eff] = 1;
      if (q->trig == TR_TIME) o[0] = 0.25f + 0.25f * imin(3, untilHot(q, e->t + 1)); } }
  for (int i = 0; i < C_N; i++, o += COMP) compass(&M->safe, M->safe.at[i], o);
  compass(&M->bold, M->bold.at[C_GOAL], o); o += COMP; compass(&M->bold, M->bold.at[C_EDGE], o); o += COMP; compass(&M->bold, M->bold.at[C_ITEM + KEY], o); o += COMP;
  for (int i = 0; i < C_N; i++) if (M->bold.at[i] >= 0) o[i] = 1.0f / (1.0f + M->bold.dist[M->bold.at[i]] * 0.25f); o += C_N;
  { // 가장 가까운 깬 묵이, 자는 묵이
    for (int s = 0; s < 2; s++, o += 6) { int best = -1, bd = 99; for (int i = 0; i < e->m.nm; i++) { const Mon *a = &e->mon[i]; if (a->st == M_OUT || a->st == M_EAT) continue; int d = manh(a->pos, e->pos); if (s ? (a->st != M_SLEEP || !knowsMon(e, i)) : (a->st == M_SLEEP || (!e->vis[a->pos] && d > 3))) continue; if (d < bd) { bd = d; best = i; } }
      if (best >= 0) { int x = cx(e->mon[best].pos) - x0, y = cy(e->mon[best].pos) - y0; o[0] = y < 0; o[1] = x > 0; o[2] = y > 0; o[3] = x < 0; o[4] = 1.0f / bd; o[5] = s ? 0 : e->mon[best].st == M_CHASE; } } }
  { int cnt = 0, at = M->bold.at[C_GOAL]; if (at >= 0) for (int p = at, g = 0; p != e->pos && g < NC; p = M->bold.par[p], g++) cnt += M->bad[p];
    int here = itemAt(e, e->pos);
    o[0] = e->hp / 100.0f; o[1] = e->hp <= FORK_HP; o[2] = e->hp <= 2 * FORK_HP; o[3] = e->food / 100.0f; o[4] = e->food < 25; o[5] = e->food <= 0; o[6] = e->oil / 100.0f; o[7] = e->lamp; o[8] = e->oil <= 0;
    o[9] = e->stuck / 6.0f; for (int i = 0; i < NITEM; i++) { o[10 + i] = e->bag[i] > 0; o[15 + i] = e->bag[i] / 3.0f; } o[20] = e->nbag >= BAG; o[21] = e->nbag / 3.0f;
    if (here >= 0) { o[22 + e->m.it[here].type] = 1; o[27] = M->bait[e->pos] > 0; } o[28] = e->t / 300.0f; o[29] = fmin_(1, (e->b.tries - 1) / 5.0f); o[30] = fmin_(1, cnt / 4.0f); o[31] = at >= 0 && !cnt; if (e->last >= 0 && e->last < 4) o[32 + e->last] = 1; o += 36; }
  // 문을 마주했는지, 밀대가 지금 무엇에 닿는지
  { int kind = -1; if (pinTarget(e, &kind) >= 0) o[kind] = 1; o[3] = tossTarget(e) >= 0; for (int i = 0; i < e->m.nm; i++) if (e->mon[i].st == M_EAT) o[4] = 1; o += 8; }
}
