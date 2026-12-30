// 던전 규칙. 정수와 씨앗 난수만 써서 어디서 돌려도 같은 결과가 나옵니다.
#pragma once
#include "base.h"
#define W 26
#define H 16
#define NC (W * H)
#define BAG 3
#define MAXI 24
#define MAXT 32
#define MAXM 6
#define TMAX 600
enum { ROCK, FLOOR, DOOR };
enum { RICE, OIL, SIKHYE, KEY, PIN, NITEM };                      // 주먹밥, 기름, 식혜, 열쇠, 밀대
enum { TR_STEP, TR_NEAR, TR_TIME, TR_GRAB, NTRIG };               // 밟으면, 가까이 오면, 박자마다, 물건을 집으면
enum { EF_FORK, EF_DRAIN, EF_FAN, EF_GLOVE, EF_TAFFY, EF_CLANG, EF_SMELL, NEFF }; // 체력, 자리, 불빛, 가방, 시간, 조용함, 배
enum { LK_PLAIN, LK_WORN, LK_HIDDEN, NLOOK };                     // 뻔한, 티 나는, 감쪽같은
enum { A_N, A_E, A_S, A_W, A_EAT, A_TOSS, A_OIL, A_DRINK, A_PIN, A_TAKE, A_LOOK, A_LAMP, NACT };
enum { ALIVE, D_FORK, D_JELLY, D_HUNGER, D_LOST, CLEARED };       // 끝난 까닭
enum { M_SLEEP, M_CHASE, M_ROAM, M_EAT, M_OUT };
static const int DX[4] = {0, 1, 0, -1}, DY[4] = {-1, 0, 1, 0}, DP[4] = {-W, 1, W, -1};
#define FORK_HP 45
#define JELLY_HP 25
#define FAN_OIL 60
#define SMELL_FOOD 50
#define TAFFY_T 6
#define RICE_FOOD 80
#define OIL_T 70
#define SIKHYE_HP 50
#define FOOD_MAX 200
#define OIL_MAX 150
#define NEAR_REST 8

typedef struct { u16 pos; u8 type, pad; } Item;
typedef struct { u16 pos; u8 trig, eff, look, period, phase, pad; } Trap;
typedef struct { u16 pos; u8 st, tm; u16 home; u8 lost, pad; } Mon;
typedef struct { u8 ter[NC]; u16 start, goal; i16 hp0, food0, oil0; u16 ni, nt, nm; Item it[MAXI]; Trap tr[MAXT]; u16 mon[MAXM]; } Map;
// 수첩: 같은 던전에 먼저 들어갔던 도전자들이 남긴 것. 던전이 바뀌면 백지가 됩니다.
typedef struct { u8 seen[NC], grave[NC], know[MAXT], mon[MAXM]; i32 tries, clears; } Book;
typedef struct {
  Map m; Book b;
  u8 rumor[NC];  // [방송용] 시청자가 함정이라고 한 칸. 믿기로 했을 때만 1
  u8 own[NC], kn[MAXT], mk[MAXM]; // 이번 도전에서 직접 본 것. 어두우면 수첩을 못 읽어 이것만 앎
  u8 ter[NC], vis[NC], been[NC], taken[MAXI], off[MAXT], rest[MAXT];
  Mon mon[MAXM];
  i32 pos, hp, food, oil, lamp, stuck, t, over, last, bag[NITEM], nbag;
  u32 rng;
  i32 news;      // 이번 걸음에 새로 본 칸
  i32 evT, evE;  // 이번 걸음에 발동한 함정 번호와 효과(없으면 -1)
  i32 evM;       // 이번 걸음에 묵이에게 맞음
  i32 killer;    // 죽게 한 함정 번호
  i32 use[NACT], fired[NEFF], hits, springs, worn; // 기록
  i32 noLamp, blindBook; // 실험용: 등불 없이, 수첩 없이
} Env;

FN int cx(int p) { return p % W; }
FN int cy(int p) { return p / W; }
FN int cheb(int a, int b) { return imax(iabs(cx(a) - cx(b)), iabs(cy(a) - cy(b))); }
FN int manh(int a, int b) { return iabs(cx(a) - cx(b)) + iabs(cy(a) - cy(b)); }

// 시야: 등불을 켜면 반지름 4, 끄면 바로 옆 칸만. 벽과 닫힌 문은 가립니다.
#define NRAY 68
static i8 RAY[NRAY][2 + 8]; static i8 RAYN[NRAY]; static int RAYS;
BIG void initRays(void) {
  if (RAYS) return; int n = 0;
  for (int d = 1; d <= 20; d++) for (int y = -4; y <= 4; y++) for (int x = -4; x <= 4; x++) {
    if (x * x + y * y != d) continue; if (n >= NRAY) break;
    RAY[n][0] = x; RAY[n][1] = y; int s = imax(iabs(x), iabs(y)), c = 0;
    for (int i = 1; i < s; i++) { int px = (2 * x * i + (x > 0 ? s : -s)) / (2 * s), py = (2 * y * i + (y > 0 ? s : -s)) / (2 * s); RAY[n][2 + c * 2] = px; RAY[n][3 + c * 2] = py; c++; }
    RAYN[n++] = c;
  }
  RAYS = n;
}
FN int opaque(const Env *e, int p) { return e->ter[p] != FLOOR; }
FN int los(const Env *e, int a, int b) {
  int ax = cx(a), ay = cy(a), x = cx(b) - ax, y = cy(b) - ay, s = imax(iabs(x), iabs(y));
  for (int i = 1; i < s; i++) { int px = (2 * x * i + (x > 0 ? s : -s)) / (2 * s), py = (2 * y * i + (y > 0 ? s : -s)) / (2 * s); if (opaque(e, (ay + py) * W + ax + px)) return 0; }
  return 1;
}
FN int seenAt(const Env *e, int p) { return e->own[p] || (e->lamp && e->b.seen[p]); }
FN int knows(const Env *e, int i) { return e->lamp && e->b.know[i] > e->kn[i] ? e->b.know[i] : e->kn[i]; }
FN int knowsMon(const Env *e, int i) { return e->mk[i] || (e->lamp && e->b.mon[i]); }
FN void learnTrap(Env *e, int i, int k) { if (e->kn[i] < k) e->kn[i] = k; if (e->b.know[i] < k) e->b.know[i] = k; }
FN void saw(Env *e, int p) { e->vis[p] = e->own[p] = 1; if (!e->b.seen[p]) { e->b.seen[p] = 1; e->news++; } }
BIG void look(Env *e) {
  ZERO(e->vis, NC); int p = e->pos, x0 = cx(p), y0 = cy(p); saw(e, p);
  for (int r = 0; r < RAYS; r++) {
    int x = RAY[r][0], y = RAY[r][1]; if (!e->lamp && x * x + y * y > 2) break;
    x += x0; y += y0; if (x < 0 || y < 0 || x >= W || y >= H) continue;
    int ok = 1; for (int i = 0; i < RAYN[r] && ok; i++) if (opaque(e, (y0 + RAY[r][3 + i * 2]) * W + x0 + RAY[r][2 + i * 2])) ok = 0;
    if (ok) saw(e, y * W + x);
  }
  for (int i = 0; i < e->m.nt; i++) {
    if (e->kn[i] == 2) continue; const Trap *q = &e->m.tr[i]; if (!e->vis[q->pos]) continue;
    if (q->look == LK_PLAIN) learnTrap(e, i, 2);
    else if (q->look == LK_WORN && e->lamp && cheb(p, q->pos) <= 2) learnTrap(e, i, 1);
  }
  for (int i = 0; i < e->m.nm; i++) if (e->vis[e->mon[i].pos] && e->mon[i].st == M_SLEEP) e->mk[i] = e->b.mon[i] = 1;
}
FN int itemAt(const Env *e, int p) { for (int i = 0; i < e->m.ni; i++) if (e->m.it[i].pos == p && !e->taken[i]) return i; return -1; }
FN int monAt(const Env *e, int p) { for (int i = 0; i < e->m.nm; i++) if (e->mon[i].pos == p && e->mon[i].st != M_OUT) return i; return -1; }
// 박자 함정: period 걸음 가운데 2걸음 동안 켜짐
FN int hot(const Trap *q, int t) { int k = (t + q->phase) % q->period; return k < 2; }
FN int untilHot(const Trap *q, int t) { for (int d = 0; d < 12; d++) if (hot(q, t + d)) return d; return 12; }
FN int covers(const Trap *q, int p) { return q->trig == TR_NEAR ? manh(q->pos, p) <= 1 : q->pos == p; }

// 같은 던전에서 새 도전자가 출발. 물건, 문, 함정은 처음으로 돌아가고 수첩만 남습니다.
BIG void begin(Env *e) {
  initRays();
  COPY(e->ter, e->m.ter, NC); ZERO(e->own, NC); ZERO(e->kn, MAXT); ZERO(e->mk, MAXM); ZERO(e->been, NC); ZERO(e->taken, MAXI); ZERO(e->off, MAXT); ZERO(e->rest, MAXT);
  for (int i = 0; i < e->m.nm; i++) { e->mon[i] = (Mon){.pos = e->m.mon[i], .home = e->m.mon[i], .st = M_SLEEP}; }
  e->pos = e->m.start; e->hp = e->m.hp0; e->food = e->m.food0; e->oil = e->noLamp ? 0 : e->m.oil0; e->lamp = e->oil > 0; e->stuck = e->t = e->over = 0; e->last = -1; ZERO(e->bag, sizeof e->bag); e->nbag = 0;
  e->evT = e->evE = e->killer = -1; e->evM = 0; ZERO(e->use, sizeof e->use); ZERO(e->fired, sizeof e->fired); e->hits = e->springs = e->worn = 0;
  if (e->blindBook) { ZERO(&e->b, sizeof e->b); }
  e->b.tries++; e->news = 0; look(e); e->been[e->pos] = 1; e->news = 0;
}
BIG void enter(Env *e, const Map *m, u32 seed) { if (m) e->m = *m; ZERO(&e->b, sizeof e->b); e->rng = seedOf(seed); begin(e); }
FN void finish(Env *e, int why) { if (e->over) return; e->over = why; if (why == CLEARED) e->b.clears++; else if (e->b.grave[e->pos] < 250) e->b.grave[e->pos]++; }
FN void wound(Env *e, int n, int why) { e->hp -= n; if (e->hp <= 0) { e->hp = 0; finish(e, why); } }
FN void lampOff(Env *e) { e->lamp = 0; }

BIG void spring(Env *e, int i) {
  const Trap *q = &e->m.tr[i]; e->evT = i; e->evE = q->eff; learnTrap(e, i, 2); e->springs++; e->fired[q->eff]++;
  switch (q->eff) {
    case EF_FORK: e->killer = i; wound(e, FORK_HP, D_FORK); break;
    case EF_DRAIN: e->pos = e->m.start; break;
    case EF_FAN: e->oil = imax(0, e->oil - FAN_OIL); lampOff(e); break;
    case EF_GLOVE: if (e->nbag) { int k = below(&e->rng, e->nbag); for (int j = 0; j < NITEM; j++) { if (k < e->bag[j]) { e->bag[j]--; e->nbag--; break; } k -= e->bag[j]; } } break;
    case EF_TAFFY: e->stuck = TAFFY_T; break;
    case EF_CLANG: for (int k = 0; k < e->m.nm; k++) { Mon *a = &e->mon[k]; if (a->st == M_SLEEP || a->st == M_ROAM) { a->st = M_CHASE; a->lost = 0; } } break;
    case EF_SMELL: e->food = imax(0, e->food - SMELL_FOOD); break;
  }
}
FN int walkable(const Env *e, int p) { return e->ter[p] == FLOOR; }
// 밀대가 닿는 것: 묵이, 알아챈 함정, 잠긴 문 순서
BIG int pinTarget(const Env *e, int *kind) {
  int best = -1, bd = 99;
  for (int i = 0; i < e->m.nm; i++) { const Mon *a = &e->mon[i]; if (a->st == M_OUT || !e->vis[a->pos]) continue; int d = manh(a->pos, e->pos); if (d <= 2 && d < bd && a->st != M_SLEEP) { bd = d; best = i; } }
  if (best >= 0) { *kind = 0; return best; }
  for (int i = 0; i < e->m.nt; i++) { const Trap *q = &e->m.tr[i]; if (e->off[i] || !knows(e, i) || !e->vis[q->pos]) continue; int d = manh(q->pos, e->pos); if (d >= 1 && d <= 2 && d < bd && los(e, e->pos, q->pos)) { bd = d; best = i; } }
  if (best >= 0) { *kind = 1; return best; }
  for (int d = 0; d < 4; d++) { int p = e->pos + DP[d]; if (e->ter[p] == DOOR) { *kind = 2; return p; } }
  return -1;
}
BIG int tossTarget(const Env *e) {
  int best = -1, bd = 99;
  for (int i = 0; i < e->m.nm; i++) { const Mon *a = &e->mon[i]; if (a->st == M_OUT || a->st == M_EAT || !e->vis[a->pos]) continue; int d = manh(a->pos, e->pos); if (d <= 4 && d < bd) { bd = d; best = i; } }
  return best;
}
// 지금 할 수 있는 행동
BIG u32 legal(const Env *e) {
  u32 k = 1u << A_LOOK; int kind;
  if (!e->stuck) for (int d = 0; d < 4; d++) { int p = e->pos + DP[d]; if ((e->ter[p] == FLOOR || (e->ter[p] == DOOR && e->bag[KEY])) && monAt(e, p) < 0) k |= 1u << d; }
  if (e->bag[RICE]) { k |= 1u << A_EAT; if (tossTarget(e) >= 0) k |= 1u << A_TOSS; }
  if (e->bag[OIL] && !e->noLamp) k |= 1u << A_OIL;
  if (e->bag[SIKHYE]) k |= 1u << A_DRINK;
  if (e->bag[PIN] && pinTarget(e, &kind) >= 0) k |= 1u << A_PIN;
  if (e->nbag < BAG && itemAt(e, e->pos) >= 0) k |= 1u << A_TAKE;
  if (e->lamp || e->oil > 0) k |= 1u << A_LAMP;
  return k;
}
// 묵이 한 마리의 한 걸음
BIG void jelly(Env *e, Mon *a) {
  if (a->st == M_OUT) { if (a->tm) a->tm--; return; }
  if (a->st == M_EAT) { if (a->tm) a->tm--; else { a->st = M_ROAM; a->tm = 0; } return; }
  int d = manh(a->pos, e->pos), sight = e->lamp ? 6 : 2, sees = d <= sight && los(e, a->pos, e->pos);
  if (a->st == M_SLEEP) { if (d <= (e->lamp ? 4 : 1) && los(e, a->pos, e->pos) && chance(&e->rng, 0.3f)) { a->st = M_CHASE; a->lost = 0; } return; }
  if (a->tm) { a->tm--; return; }
  if (sees) { a->st = M_CHASE; a->lost = 0; } else if (a->st == M_CHASE && ++a->lost > 8) a->st = M_ROAM;
  if (d == 1) { if (a->st == M_CHASE) { e->evM = 1; e->hits++; e->killer = -1; a->tm = 2; wound(e, JELLY_HP, D_JELLY); } return; }
  if (chance(&e->rng, 0.25f)) return; // 묵이는 사람보다 조금 느림
  int best = -1;
  if (a->st == M_CHASE) { // 넓이 우선으로 도전자 쪽 한 걸음
    u16 q[NC]; u8 ds[NC]; ZERO(ds, NC); int h = 0, n = 0; q[n++] = e->pos; ds[e->pos] = 1;
    while (h < n) { int c = q[h++]; if (c == a->pos) break; if (ds[c] > 30) break; for (int k = 0; k < 4; k++) { int p = c + DP[k]; if (!ds[p] && walkable(e, p)) { ds[p] = ds[c] + 1; q[n++] = p; } } }
    int bd = 255; for (int k = 0; k < 4; k++) { int p = a->pos + DP[k]; if (ds[p] && ds[p] < bd && p != e->pos && monAt(e, p) < 0) { bd = ds[p]; best = p; } }
  } else { int p = a->pos + DP[below(&e->rng, 4)]; if (walkable(e, p) && p != e->pos && monAt(e, p) < 0 && p != e->m.goal) best = p; }
  if (best >= 0) a->pos = best;
}
BIG int step(Env *e, int act) {
  if (e->over) return e->over;
  e->evT = e->evE = -1; e->evM = 0; e->news = 0; e->last = act; e->t++; e->use[act]++;
  int moved = 0, search = 0, kind = 0, k;
  switch (act) {
    case A_N: case A_E: case A_S: case A_W: { int p = e->pos + DP[act]; if (e->stuck) break;
      if (e->ter[p] == DOOR && e->bag[KEY]) { e->bag[KEY]--; e->nbag--; e->ter[p] = FLOOR; } // 문은 여는 데 한 걸음
      else if (walkable(e, p) && monAt(e, p) < 0) { e->pos = p; moved = 1; } break; }
    case A_EAT: if (e->bag[RICE]) { e->bag[RICE]--; e->nbag--; e->food = imin(FOOD_MAX, e->food + RICE_FOOD); } break;
    case A_TOSS: k = tossTarget(e); if (e->bag[RICE] && k >= 0) { e->bag[RICE]--; e->nbag--; e->mon[k].st = M_EAT; e->mon[k].tm = 18; } break;
    case A_OIL: if (e->bag[OIL]) { e->bag[OIL]--; e->nbag--; e->oil = imin(OIL_MAX, e->oil + OIL_T); e->lamp = 1; } break;
    case A_DRINK: if (e->bag[SIKHYE]) { e->bag[SIKHYE]--; e->nbag--; e->hp = imin(100, e->hp + SIKHYE_HP); } break;
    case A_PIN: k = pinTarget(e, &kind); if (e->bag[PIN] && k >= 0) { e->bag[PIN]--; e->nbag--; if (kind == 0) e->mon[k].st = M_OUT; else if (kind == 1) e->off[k] = 1; else e->ter[k] = FLOOR; } break;
    case A_TAKE: k = itemAt(e, e->pos); if (k >= 0 && e->nbag < BAG) { e->taken[k] = 1; e->bag[e->m.it[k].type]++; e->nbag++; for (int i = 0; i < e->m.nt; i++) if (e->m.tr[i].trig == TR_GRAB && e->m.tr[i].pos == e->pos && !e->off[i]) { e->off[i] = 1; spring(e, i); break; } } break;
    case A_LOOK: search = 1; break;
    case A_LAMP: e->lamp = !e->lamp && e->oil > 0; break;
  }
  if (e->stuck) e->stuck--;
  if (moved && e->pos == e->m.goal) { look(e); finish(e, CLEARED); return e->over; }
  // 함정
  for (int i = 0; i < e->m.nt && !e->over; i++) {
    if (e->rest[i]) { e->rest[i]--; continue; } if (e->off[i]) continue; const Trap *q = &e->m.tr[i];
    if (q->trig == TR_STEP ? (moved && q->pos == e->pos) : q->trig == TR_NEAR ? (moved && manh(q->pos, e->pos) <= 1) : q->trig == TR_TIME ? (q->pos == e->pos && hot(q, e->t)) : 0) {
      if (q->trig == TR_NEAR) e->rest[i] = NEAR_REST;
      spring(e, i); if (e->evE == EF_DRAIN) break;
    }
  }
  if (e->over) { look(e); return e->over; }
  for (int i = 0; i < e->m.nm && !e->over; i++) jelly(e, &e->mon[i]);
  if (e->over) { look(e); return e->over; }
  if (e->lamp) { if (--e->oil <= 0) { e->oil = 0; e->lamp = 0; } }
  if (e->food > 0) e->food--; else wound(e, 3, D_HUNGER);
  look(e); if (e->been[e->pos] < 250) e->been[e->pos]++;
  if (search) for (int i = 0; i < e->m.nt; i++) { const Trap *q = &e->m.tr[i]; if (e->vis[q->pos]) learnTrap(e, i, 2); } // 살피기: 지금 보이는 칸의 함정이 다 드러남
  if (!e->over && e->t >= TMAX) finish(e, D_LOST);
  return e->over;
}
