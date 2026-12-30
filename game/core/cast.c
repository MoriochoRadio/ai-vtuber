// 브라우저가 부르는 문. ai-trap-dungeon의 core/web.c에 방송용 문(cast로 시작)을 더한 것. tools/build-web.sh가 game/core.js로 바꿉니다.
#include "net.h"
#define E_(n) __attribute__((export_name(#n)))
#define LANES 8
#define NETS 14
void *memset(void *d, int c, unsigned long n) { __builtin_memset(d, c, n); return d; }
void *memcpy(void *d, const void *s, unsigned long n) { __builtin_memcpy(d, s, n); return d; }
static i32 IO[8192]; static float FO[4096]; static Map M0; static Plan PL; static Env L[LANES]; static i32 laneNet[LANES]; static u32 laneRng[LANES]; static float laneP[LANES][NACT]; static i32 laneAct_[LANES];
static Net NT[NETS]; static Mind MD; static Shard SH; static Mind0 BR; static Knob KB; static i32 learnSteps; static float X[NIN] __attribute__((aligned(32)));
E_(io) i32 *io(void) { initRays(); return IO; }
E_(fo) float *fo(void) { return FO; }
E_(brain) float *brain(int i) { return i < 0 ? (float *)&BR.p : (float *)&NT[i]; }
E_(brainSize) int brainSize(void) { return NW; }
E_(info) void info(void) { i32 *o = IO; *o++ = W; *o++ = H; *o++ = NACT; *o++ = NIN; *o++ = TMAX; *o++ = BAG; *o++ = FORK_HP; *o++ = JELLY_HP; *o++ = FAN_OIL; *o++ = SMELL_FOOD; *o++ = TAFFY_T; *o++ = RICE_FOOD; *o++ = OIL_T; *o++ = SIKHYE_HP; *o++ = FOOD_MAX; *o++ = OIL_MAX; *o++ = MAXI; *o++ = MAXT; *o++ = MAXM; }
static void readMap(Map *m) {
  const i32 *p = IO; ZERO(m, sizeof *m); m->start = *p++; m->goal = *p++; m->hp0 = *p++; m->food0 = *p++; m->oil0 = *p++; m->ni = imin(MAXI, *p++); m->nt = imin(MAXT, *p++); m->nm = imin(MAXM, *p++);
  for (int i = 0; i < NC; i++) m->ter[i] = *p++; for (int i = 0; i < m->ni; i++) { m->it[i].pos = *p++; m->it[i].type = *p++; }
  for (int i = 0; i < m->nt; i++) { Trap *q = &m->tr[i]; q->pos = *p++; q->trig = *p++; q->eff = *p++; q->look = *p++; q->period = imax(3, *p++); q->phase = *p++; } for (int i = 0; i < m->nm; i++) m->mon[i] = *p++;
}
static void writeMap(const Map *m) {
  i32 *p = IO; *p++ = m->start; *p++ = m->goal; *p++ = m->hp0; *p++ = m->food0; *p++ = m->oil0; *p++ = m->ni; *p++ = m->nt; *p++ = m->nm;
  for (int i = 0; i < NC; i++) *p++ = m->ter[i]; for (int i = 0; i < m->ni; i++) { *p++ = m->it[i].pos; *p++ = m->it[i].type; }
  for (int i = 0; i < m->nt; i++) { const Trap *q = &m->tr[i]; *p++ = q->pos; *p++ = q->trig; *p++ = q->eff; *p++ = q->look; *p++ = q->period; *p++ = q->phase; } for (int i = 0; i < m->nm; i++) *p++ = m->mon[i];
}
E_(setMap) void setMap(void) { readMap(&M0); }
E_(getMap) void getMap(void) { writeMap(&M0); }
// 처음 보는 던전 하나. 깰 수 있다고 확인된 것만 나옴
E_(makeMap) u32 makeMap(u32 seed, float level) { u32 s = seedOf(seed ^ 0x5bd1e995u); Taste q = anyTaste(&s); if (level >= 0) q.level = level; if (level >= 0) q.traps = 0.5f + 0.5f * q.traps; u32 r = beatable(&PL, &M0, seed, level >= 0 ? &q : 0); return r; }
// 길이 있는지. 걸음 수를 돌려주고 걸음은 IO에
E_(check) int check(u32 seed) { int n = solve(&PL, &M0, seed); for (int i = 0; i < n; i++) IO[i] = PL.c.act[i]; return n; }

E_(laneOpen) void laneOpen(int l, u32 seed, int net) { L[l].noLamp = L[l].blindBook = 0; enter(&L[l], &M0, seed); laneNet[l] = net; laneRng[l] = seedOf(seed + 99); laneAct_[l] = -1; }
// 주인이 던전을 고쳤을 때: 수첩은 남고, 고친 자리의 함정 기록만 지워짐. same[i]는 새 함정 i가 옛 함정 몇 번인지(-1 새것)
E_(laneRefit) void laneRefit(int l) { const i32 *same = IO + 4096; Book b = L[l].b; Env *e = &L[l]; u8 k[MAXT]; ZERO(k, MAXT); for (int i = 0; i < M0.nt; i++) if (same[i] >= 0) k[i] = b.know[same[i]]; COPY(b.know, k, MAXT); e->m = M0; e->b = b; begin(e); }
E_(laneBegin) void laneBegin(int l) { begin(&L[l]); laneAct_[l] = -1; }
E_(laneNetSet) void laneNetSet(int l, int net) { laneNet[l] = net; }
E_(laneThink) int laneThink(int l) { Env *e = &L[l]; Act a; think(e, &MD); observe(e, &MD, X); const Net *N = laneNet[l] < 0 ? &BR.p : &NT[laneNet[l]]; forward(N, X, &a); soft(a.o, legal(e), 1, laneP[l]); FO[NACT] = a.o[VAL]; for (int i = 0; i < NACT; i++) FO[i] = laneP[l][i]; return laneAct_[l] = draw(laneP[l], &laneRng[l]); }
E_(laneDo) int laneDo(int l, int a) { return step(&L[l], a); }
E_(laneLegal) u32 laneLegal(int l) { return legal(&L[l]); }
// 끝까지 빠르게 n번. IO에 [까닭, 걸음, 끝난 칸, 죽인 함정, 발동 수, 남은 배, 당한 효과들]씩
static i32 fmask(const Env *e) { int m = 0; for (int i = 0; i < NEFF; i++) if (e->fired[i]) m |= 1 << i; return m; }
E_(laneRush) int laneRush(int l, int n) { int c = 0; for (int i = 0; i < n; i++) { Env *e = &L[l]; while (!e->over) step(e, laneThink(l)); i32 *o = IO + i * 7; o[6] = fmask(e); o[0] = e->over; o[1] = e->t; o[2] = e->pos; o[3] = e->killer; o[4] = e->springs; o[5] = e->food; c += e->over == CLEARED; if (i < n - 1) begin(e); } return c; }
E_(laneSnap) void laneSnap(int l) {
  const Env *e = &L[l]; i32 *o = IO; o[0] = e->pos; o[1] = e->hp; o[2] = e->food; o[3] = e->oil; o[4] = e->lamp; o[5] = e->stuck; o[6] = e->t; o[7] = e->over; for (int i = 0; i < NITEM; i++) o[8 + i] = e->bag[i]; o[13] = e->evT; o[14] = e->evE; o[15] = e->evM; o[16] = e->b.tries; o[17] = e->b.clears; o[18] = e->killer; o[19] = e->last; o[20] = e->springs; o[21] = e->nbag; o[22] = fmask(e);
  o += 32; for (int i = 0; i < NC; i++) o[i] = e->ter[i] | e->vis[i] << 2 | (e->own[i] != 0) << 3 | (e->b.seen[i] != 0) << 4 | imin(255, e->b.grave[i]) << 8 | imin(255, e->been[i]) << 16; o += NC;
  for (int i = 0; i < MAXI; i++) *o++ = e->taken[i]; for (int i = 0; i < MAXT; i++) *o++ = e->b.know[i] | e->off[i] << 4 | knows(e, i) << 5; for (int i = 0; i < MAXM; i++) { *o++ = e->mon[i].pos; *o++ = e->mon[i].st; }
}
// 나침반이 고른 자리들: 화면에서 "어디로 가는지"를 보여 줄 때 씀
E_(laneAim) void laneAim(int l) { const Env *e = &L[l]; think(e, &MD); for (int i = 0; i < C_N; i++) { int a = MD.safe.at[i], b = MD.bold.at[i]; IO[i * 4] = a; IO[i * 4 + 1] = a < 0 ? -1 : MD.safe.dir[a]; IO[i * 4 + 2] = b; IO[i * 4 + 3] = b < 0 ? -1 : MD.bold.dir[b]; } }

E_(learnInit) void learnInit(u32 seed, int keep) { KB = KNOB; KB.mb = 512; KB.lr = 1e-3f; if (!keep) { ZERO(&BR, sizeof BR); newborn(&BR.p, seed); } else { ZERO(&BR.m, sizeof BR.m); ZERO(&BR.v, sizeof BR.v); BR.step = 0; } ZERO(&SH.g, sizeof SH.g); openShard(&SH, seed); ZERO(SH.fell, sizeof SH.fell); learnSteps = 0; }
E_(learnSolo) void learnSolo(float p, int series) { SH.only = M0; SH.solo = p > 0; SH.soloP = p; SH.series = series; for (int i = 0; i < NENV; i++) fresh(&SH, i); }
E_(learnFell) float *learnFell(void) { return SH.fell; }
E_(learnKnob) void learnKnob(float lr, float ent) { KB.lr = lr; KB.ent = ent; }
E_(learnCollect) void learnCollect(void) { collect(&SH, &BR.p, &KB); learnSteps += ROWS; }
E_(learnEpoch) float learnEpoch(void) { double m = 0, q = 0; for (int i = 0; i < ROWS; i++) m += SH.adv[i]; m /= ROWS; for (int i = 0; i < ROWS; i++) q += (SH.adv[i] - m) * (SH.adv[i] - m); float sd = SQRT((float)(q / ROWS)) + 1e-6f; deal(&SH); shuffle(&SH); SH.sKL = SH.sEnt = 0; SH.sN = 0; for (int f = 0; f + KB.mb <= ROWS; f += KB.mb) { grade(&SH, &BR.p, &KB, f, KB.mb, KB.mb, (float)m, sd); adam(&BR, (float *)&SH.g, KB.lr, 0.5f); } FO[0] = SH.sKL / SH.sN; FO[1] = SH.sEnt / SH.sN; return FO[0]; }
E_(learnTally) void learnTally(void) { const i32 *a = (const i32 *)&SH.tl; for (unsigned i = 0; i < sizeof(Tally) / 4; i++) IO[i] = a[i]; ZERO(&SH.tl, sizeof SH.tl); }
// 시험: 훈련에 안 쓴 던전 여러 개를 각각 tries번. IO[t]에 t번째 도전 때 깬 수
E_(exam) void exam(int net, u32 seed, int maps, int tries, int flags) {
  for (int t = 0; t < tries + 16; t++) IO[t] = 0; int keep = laneNet[0]; Env *e = &L[LANES - 1]; laneNet[LANES - 1] = net; laneRng[LANES - 1] = 12345;
  for (int k = 0; k < maps; k++) { Map m; if (flags & 256) m = M0; else beatable(&PL, &m, seed + k, 0); if (flags & 4) { int c = 0; for (int i = 0; i < m.ni; i++) if (m.it[i].type != RICE) m.it[c++] = m.it[i]; m.ni = c; } e->noLamp = flags & 1; e->blindBook = flags >> 1 & 1; enter(e, &m, seed + k * 7 + 3);
    for (int t = 0; t < tries; t++) { if (t) begin(e); while (!e->over) step(e, laneThink(LANES - 1)); IO[t] += e->over == CLEARED; IO[tries + e->over]++; IO[tries + 8] += e->t; } } laneNet[0] = keep; e->noLamp = e->blindBook = 0;
}

// ---- 방송용 ----
// 0번 줄만 씁니다. 훈수는 행동 점수에 더하는 값(FO[32..43]), 긴장은 sharp(클수록 또렷하게 고름)로 들어옵니다.
static i32 baseT, baseI; static float LG[OUT];
E_(castThink) int castThink(float sharp) {
  Env *e = &L[0]; Act a; think(e, &MD); observe(e, &MD, X); const Net *N = laneNet[0] < 0 ? &BR.p : &NT[laneNet[0]]; forward(N, X, &a); u32 m = legal(e);
  soft(a.o, m, 1, FO + 16); // 훈수도 긴장도 없을 때의 마음
  for (int i = 0; i < NACT; i++) LG[i] = a.o[i] + FO[32 + i] / fmax_(0.05f, sharp); soft(LG, m, sharp, laneP[0]); FO[NACT] = a.o[VAL]; for (int i = 0; i < NACT; i++) FO[i] = laneP[0][i];
  return laneAct_[0] = draw(laneP[0], &laneRng[0]);
}
E_(castValue) float castValue(void) { Env *e = &L[0]; Act a; think(e, &MD); observe(e, &MD, X); forward(laneNet[0] < 0 ? &BR.p : &NT[laneNet[0]], X, &a); return a.o[VAL]; }
E_(castRumor) void castRumor(int p, int on) { L[0].rumor[p] = on; }
E_(castBegin) void castBegin(void) { Env *e = &L[0]; if (baseT) { for (int i = baseT; i < MAXT; i++) e->b.know[i] = 0; e->m.nt = baseT; e->m.ni = baseI; } begin(e); baseT = e->m.nt; baseI = e->m.ni; laneAct_[0] = -1; }
E_(castOpen) void castOpen(u32 seed, int net) { baseT = 0; ZERO(L[0].rumor, NC); L[0].noLamp = L[0].blindBook = 0; enter(&L[0], &M0, seed); laneNet[0] = net; laneRng[0] = seedOf(seed + 99); baseT = L[0].m.nt; baseI = L[0].m.ni; laneAct_[0] = -1; }
// 방해: 이번 판에만 있는 함정, 떨어뜨린 간식, 불 끄기, 묵이 깨우기
E_(castTrap) int castTrap(int p, int eff, int look_) { Env *e = &L[0]; int i = e->m.nt; if (i >= MAXT || e->over) return -1; e->m.tr[i] = (Trap){.pos = p, .trig = TR_STEP, .eff = eff, .look = look_, .period = 5}; e->off[i] = e->rest[i] = e->kn[i] = e->b.know[i] = 0; e->m.nt++; return i; }
E_(castGift) int castGift(int p, int type) { Env *e = &L[0]; int i = e->m.ni; if (i >= MAXI || e->over) return -1; e->m.it[i] = (Item){.pos = p, .type = type}; e->taken[i] = 0; e->m.ni++; return i; }
E_(castDark) void castDark(void) { Env *e = &L[0]; e->oil = imax(0, e->oil - FAN_OIL); lampOff(e); look(e); }
E_(castWake) int castWake(void) { Env *e = &L[0]; int n = 0; for (int k = 0; k < e->m.nm; k++) { Mon *a = &e->mon[k]; if (a->st == M_SLEEP || a->st == M_ROAM) { a->st = M_CHASE; a->lost = 0; n++; } } return n; }
// 아는 칸만으로 p까지 가는 첫걸음(함정으로 아는 칸은 피함). 못 가면 -1
E_(castWay) int castWay(int p) { Env *e = &L[0]; int keep = e->m.goal; static Paths P; think(e, &MD); e->m.goal = p; walk(e, MD.bad, 0, &P); e->m.goal = keep; if (P.at[C_GOAL] < 0) return -1; IO[0] = P.dist[p] - 1; return P.dir[p]; }
