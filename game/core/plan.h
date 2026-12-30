// 길 찾기 확인: 던전을 다 아는 사람이라면 끝까지 갈 수 있는지.
// 실제 규칙으로 걸어 보고, 깬 걸음을 그대로 남깁니다. 못 찾았다고 해서 길이 없다는 증명은 아닙니다.
#pragma once
#include "sense.h"
#define BEAM 40
#define DEEP 18
typedef struct { Env e; float score; u32 sig; i32 n; u8 act[TMAX + 8]; } Node;
typedef struct { Node a[BEAM], b[BEAM], c; i32 na, nb; i32 tried; } Plan;
static const u8 HARM[NEFF] = {46, 200, 6, 12, 10, 4, 22};
// 가장 덜 아픈 길. stop: 그 칸에 들어가지 않고 앞에서 멈춤
BIG int route(const Env *e, u16 *par, i32 *ds) {
  u8 pain[NC]; ZERO(pain, NC); for (int i = 0; i < e->m.nt; i++) { const Trap *q = &e->m.tr[i]; if (e->off[i] || q->trig == TR_GRAB || q->trig == TR_TIME) continue; int h = HARM[q->eff]; if (q->eff == EF_CLANG && !e->m.nm) h = 0; pain[q->pos] = imin(250, pain[q->pos] + h); if (q->trig == TR_NEAR) for (int d = 0; d < 4; d++) pain[q->pos + DP[d]] = imin(250, pain[q->pos + DP[d]] + h); }
  for (int i = 0; i < e->m.nm; i++) if (e->mon[i].st == M_SLEEP) { int p = e->mon[i].pos; pain[p] = 250; for (int d = 0; d < 4; d++) pain[p + DP[d]] = imin(250, pain[p + DP[d]] + 8); }
  for (int i = 0; i < NC; i++) ds[i] = 1 << 20; ds[e->pos] = 0; par[e->pos] = e->pos; u16 q[4096]; int h = 0, n = 0; u8 in[NC]; ZERO(in, NC); q[n++ & 4095] = e->pos; int key = e->bag[KEY];
  while (h < n) { int c = q[h++ & 4095]; in[c] = 0; for (int k = 0; k < 4; k++) { int p = c + DP[k]; if (e->ter[p] == ROCK || (e->ter[p] == DOOR && !key)) continue; int v = ds[c] + 1 + pain[p] + (e->ter[p] == DOOR ? 14 : 0); if (v < ds[p]) { ds[p] = v; par[p] = c; if (!in[p]) { in[p] = 1; q[n++ & 4095] = p; } } } }
  return key;
}
FN int act1(Node *N, int a) { if (N->n >= TMAX) return 1; N->act[N->n++] = a; return step(&N->e, a); }
// 살림: 때맞춰 먹고 마시고, 쫓기면 밀대나 주먹밥을 씀
FN int chores(Node *N) {
  Env *e = &N->e; int k;
  for (int g = 0; g < 4 && !e->over; g++) {
    if (e->bag[RICE] && e->food <= FOOD_MAX - RICE_FOOD) { act1(N, A_EAT); continue; } if (e->bag[SIKHYE] && e->hp <= 50) { act1(N, A_DRINK); continue; }
    int near = 0; for (int i = 0; i < e->m.nm; i++) if (e->mon[i].st == M_CHASE && manh(e->mon[i].pos, e->pos) <= 2) near = 1;
    if (near && e->bag[PIN] && pinTarget(e, &k) >= 0 && k == 0) { act1(N, A_PIN); continue; } if (near && e->bag[RICE] && tossTarget(e) >= 0) { act1(N, A_TOSS); continue; }
    if (e->lamp) { act1(N, A_LAMP); continue; } break; }
  return e->over;
}
// at까지 걸어감. short_이면 두 칸 앞에서 멈춤(밀대용)
BIG int travel(Node *N, int at, int halt) {
  Env *e = &N->e;
  for (int g = 0; g < 260 && !e->over; g++) {
    if (chores(N)) return e->over == CLEARED; if (e->pos == at) return 1; if (halt && manh(e->pos, at) <= 2 && los(e, e->pos, at)) return 1; if (halt == 2 && manh(e->pos, at) <= 1) return 1;
    u16 par[NC]; i32 ds[NC]; u8 was = e->ter[at]; if (halt == 2) e->ter[at] = FLOOR; route(e, par, ds); e->ter[at] = was; if (ds[at] >= 1 << 20) return 0; int p = at; while (par[p] != e->pos) p = par[p];
    if (e->stuck || monAt(e, p) >= 0) { act1(N, A_LOOK); continue; }
    int hotNow = 0; for (int i = 0; i < e->m.nt; i++) { const Trap *q = &e->m.tr[i]; if (!e->off[i] && q->trig == TR_TIME && q->pos == p && hot(q, e->t + 1)) hotNow = 1; } if (hotNow) { act1(N, A_LOOK); continue; }
    int d = 0; while (e->pos + DP[d] != p) d++; act1(N, d);
  }
  return e->over == CLEARED || (!e->over && e->pos == at);
}
BIG void judge(Node *N) {
  Env *e = &N->e; u32 s = 2166136261u; for (int i = 0; i < e->m.ni; i++) s = (s ^ e->taken[i]) * 16777619u; for (int i = 0; i < e->m.nt; i++) s = (s ^ e->off[i]) * 16777619u; for (int i = 0; i < NC; i++) if (e->m.ter[i] == DOOR) s = (s ^ e->ter[i]) * 16777619u; N->sig = s;
  u16 par[NC]; i32 ds[NC]; int key = e->bag[KEY]; e->bag[KEY] = 9; route(e, par, ds); e->bag[KEY] = key; int need = 0; for (int p = e->m.goal, g = 0; p != e->pos && g < NC && ds[e->m.goal] < 1 << 20; p = par[p], g++) need += e->ter[p] == DOOR;
  N->score = e->hp + fmin_(e->food + 60 * e->bag[RICE], 260) * 0.8f + 25 * e->bag[SIKHYE] + 30 * e->bag[PIN] + 60 * imin(key, need) - 60 * need - imin(ds[e->m.goal], 400);
}
FN void keep(Plan *P) { // 같은 처지면 나은 것만
  Node *c = &P->c; for (int i = 0; i < P->nb; i++) if (P->b[i].sig == c->sig) { if (c->score > P->b[i].score) P->b[i] = *c; return; }
  if (P->nb < BEAM) { P->b[P->nb++] = *c; return; } int w = 0; for (int i = 1; i < BEAM; i++) if (P->b[i].score < P->b[w].score) w = i; if (c->score > P->b[w].score) P->b[w] = *c;
}
FN void allKnown(Env *e) { for (int i = 0; i < NC; i++) e->own[i] = 1; for (int i = 0; i < MAXT; i++) e->kn[i] = 2; for (int i = 0; i < MAXM; i++) e->mk[i] = 1; }
// 찾으면 걸음 수, 못 찾으면 0. 답은 P->c.act
BIG int solve(Plan *P, const Map *m, u32 seed) {
  Node *c = &P->c; ZERO(&c->e, sizeof c->e); enter(&c->e, m, seed); allKnown(&c->e); c->n = 0; judge(c); P->a[0] = *c; P->na = 1; P->tried = 0;
  for (int dep = 0; dep < DEEP && P->na; dep++) {
    P->nb = 0;
    for (int i = 0; i < P->na; i++) { const Node *A = &P->a[i]; const Env *e = &A->e;
      *c = *A; P->tried++; if (travel(c, e->m.goal, 0) && c->e.over == CLEARED) return c->n;
      if (e->nbag < BAG) for (int k = 0; k < e->m.ni; k++) { if (e->taken[k]) continue; int t = e->m.it[k].type; if (t == OIL) continue; *c = *A; P->tried++; if (travel(c, e->m.it[k].pos, 0) && !c->e.over && !act1(c, A_TAKE)) { judge(c); keep(P); } }
      if (e->bag[PIN]) { for (int k = 0; k < e->m.nt; k++) { const Trap *q = &e->m.tr[k]; if (e->off[k] || q->trig == TR_GRAB || HARM[q->eff] < 30) continue; *c = *A; P->tried++; int kd; if (travel(c, q->pos, 1) && !c->e.over && c->e.bag[PIN] && pinTarget(&c->e, &kd) == k && kd == 1 && !act1(c, A_PIN)) { judge(c); keep(P); } }
        for (int p = 0; p < NC; p++) if (e->ter[p] == DOOR) { *c = *A; int kd; if (travel(c, p, 2) && !c->e.over && c->e.bag[PIN] && pinTarget(&c->e, &kd) == p && kd == 2 && !act1(c, A_PIN)) { judge(c); keep(P); } } }
    }
    COPY(P->a, P->b, sizeof(Node) * P->nb); P->na = P->nb;
  }
  return 0;
}
// 깰 수 있다고 확인된 던전만 내놓음. 몇 번째 씨앗에서 나왔는지 돌려줌
BIG u32 beatable(Plan *P, Map *m, u32 seed, const Taste *want) { for (;; seed = seedOf(seed + 77)) { generate(m, seed, want); if (solve(P, m, seed)) return seed; } }
