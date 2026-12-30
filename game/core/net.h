// 신경망과 PPO. 입력 -> 128 -> 64 -> 행동 12칸 + 가치 1칸. 바깥 라이브러리는 쓰지 않습니다.
#pragma once
#include "sense.h"
#include "gen.h"
#include "plan.h"
typedef float v8 __attribute__((vector_size(32), aligned(16)));
typedef float f32a __attribute__((aligned(4)));
#define H1 128
#define H2 64
#define OUT 16
#define VAL 12
#define NW (NIN * H1 + H1 + H1 * H2 + H2 + H2 * OUT + OUT)
typedef struct { float w1[NIN * H1], b1[H1], w2[H1 * H2], b2[H2], w3[H2 * OUT], b3[OUT]; } __attribute__((aligned(32))) Net;

// out = b + in * W (in이 0인 줄은 건너뜀)
FN void layer(const float *in, const float *w, const float *b, float *out, int I, int O, int relu) {
  v8 a[16]; int n = O / 8; const v8 *B = (const v8 *)b; for (int o = 0; o < n; o++) a[o] = B[o];
  for (int i = 0; i < I; i++, w += O) { float x = in[i]; if (x == 0) continue; const v8 *Q = (const v8 *)w; for (int o = 0; o < n; o++) a[o] += x * Q[o]; }
  v8 *P = (v8 *)out; if (relu) { for (int o = 0; o < n; o++) { P[o] = a[o]; } for (int o = 0; o < O; o++) out[o] = out[o] > 0 ? out[o] : 0; } else for (int o = 0; o < n; o++) P[o] = a[o];
}
FN void back(const float *in, const float *d, const float *w, float *gw, float *gb, float *din, int I, int O) {
  int n = O / 8; const v8 *D = (const v8 *)d; v8 *B = (v8 *)gb; for (int o = 0; o < n; o++) B[o] += D[o];
  for (int i = 0; i < I; i++, w += O, gw += O) { float x = in[i]; if (x == 0) { if (din) din[i] = 0; continue; } v8 *G = (v8 *)gw; const v8 *Q = (const v8 *)w;
    if (din) { v8 s = {0}; for (int o = 0; o < n; o++) { G[o] += x * D[o]; s += D[o] * Q[o]; } din[i] = s[0] + s[1] + s[2] + s[3] + s[4] + s[5] + s[6] + s[7]; } else for (int o = 0; o < n; o++) G[o] += x * D[o]; }
}
typedef struct { float h1[H1], h2[H2], o[OUT]; } __attribute__((aligned(32))) Act;
FN void forward(const Net *N, const float *x, Act *a) { layer(x, N->w1, N->b1, a->h1, NIN, H1, 1); layer(a->h1, N->w2, N->b2, a->h2, H1, H2, 1); layer(a->h2, N->w3, N->b3, a->o, H2, OUT, 0); }
FN void backward(const Net *N, Net *G, const float *x, const Act *a, const float *d) {
  float d2[H2] __attribute__((aligned(32))), d1[H1] __attribute__((aligned(32)));
  back(a->h2, d, N->w3, G->w3, G->b3, d2, H2, OUT); back(a->h1, d2, N->w2, G->w2, G->b2, d1, H1, H2); back(x, d1, N->w1, G->w1, G->b1, 0, NIN, H1);
}
BIG void newborn(Net *N, u32 seed) {
  u32 s = seedOf(seed); ZERO(N, sizeof *N); float a = SQRT(2.0f / 40), b = SQRT(2.0f / H1); // 입력은 대부분 0이라 켜지는 수(약 40)에 맞춤
  for (int i = 0; i < NIN * H1; i++) N->w1[i] = gauss(&s) * a * 0.7f; for (int i = 0; i < H1 * H2; i++) N->w2[i] = gauss(&s) * b;
  for (int i = 0; i < H2; i++) for (int o = 0; o < OUT; o++) N->w3[i * OUT + o] = gauss(&s) * (o < NACT ? 0.01f : 0.1f) / 8;
}
// 가려진 행동을 빼고 확률로
FN void soft(const float *o, u32 mask, float sharp, float *p) {
  float mx = -1e30f, sum = 0; for (int a = 0; a < NACT; a++) if (mask >> a & 1) mx = fmax_(mx, o[a]);
  for (int a = 0; a < NACT; a++) sum += p[a] = (mask >> a & 1) ? expo((o[a] - mx) * sharp) : 0; for (int a = 0; a < NACT; a++) p[a] /= sum;
}
FN int draw(const float *p, u32 *s) { float u = unit(s); int last = A_LOOK; for (int a = 0; a < NACT; a++) if (p[a] > 0) { last = a; u -= p[a]; if (u <= 0) return a; } return last; }

typedef struct { float gamma, lam, clip, ent, lr, vf, kl; float clear, death, news, door, take; int epochs, mb; } Knob;
static const Knob KNOB = {0.995f, 0.95f, 0.2f, 0.01f, 1e-3f, 0.5f, 0.02f, 2, -0.4f, 0.006f, 0.06f, 0.01f, 4, 2048};
#define NENV 48
#define T_ 128
#define ROWS (NENV * T_)
typedef struct { i32 runs, clears, len, springs, first, firstClear, late, lateClear, why[6], use[NACT], fired[NEFF]; } Tally;
typedef struct {
  Env env[NENV]; i32 left[NENV]; float x[(T_ + 1) * NENV][NIN] __attribute__((aligned(32)));
  float logp[ROWS], val[ROWS + NENV], rew[ROWS], adv[ROWS], ret[ROWS]; u8 act[ROWS], end[ROWS]; u16 mask[ROWS]; i32 idx[ROWS];
  Net g; u32 rng; Mind mind; Plan plan; Tally tl; float sKL, sEnt, sV; i32 sN;
  Map only; i32 solo; float soloP; // 한 던전만 파는 훈련
  float fell[NC]; // 한 던전만 팔 때 죽은 자리
  i32 series; // 한 던전에서 이어지는 도전 수
} Shard;
typedef struct { Net p, m, v; i32 step; } Mind0; // 뇌 하나와 Adam 상태

BIG void fresh(Shard *S, int i) { Env *e = &S->env[i]; if (S->solo && unit(&S->rng) < S->soloP) enter(e, &S->only, rnd(&S->rng)); else { beatable(&S->plan, &e->m, rnd(&S->rng), 0); flip(&e->m, below(&S->rng, 4)); enter(e, 0, rnd(&S->rng)); } S->left[i] = 1 + below(&S->rng, S->series); }
BIG void openShard(Shard *S, u32 seed) { S->rng = seedOf(seed); S->solo = 0; S->series = 8; for (int i = 0; i < NENV; i++) { fresh(S, i); S->env[i].t = 0; } ZERO(&S->tl, sizeof S->tl); }
BIG void collect(Shard *S, const Net *N, const Knob *K) {
  Act a; float p[NACT];
  for (int t = 0; t <= T_; t++) for (int i = 0; i < NENV; i++) {
    Env *e = &S->env[i]; int r = t * NENV + i; think(e, &S->mind); observe(e, &S->mind, S->x[r]); forward(N, S->x[r], &a); S->val[r] = a.o[VAL]; if (t == T_) continue;
    u32 m = legal(e); soft(a.o, m, 1, p); int c = draw(p, &S->rng); S->mask[r] = m; S->act[r] = c; S->logp[r] = loge(p[c]);
    int doors = e->bag[KEY], bag = e->nbag, over = step(e, c); float w = K->news * e->news;
    if (c < 4 && e->bag[KEY] < doors && e->evT < 0) w += K->door; if (c == A_TAKE && e->nbag > bag) w += K->take;
    if (over) w += over == CLEARED ? K->clear : K->death;
    S->rew[r] = w; S->end[r] = over > 0;
    if (over && over != CLEARED && S->solo) S->fell[e->pos] += 1;
    if (over) {
      Tally *q = &S->tl; q->runs++; q->clears += over == CLEARED; q->len += e->t; q->springs += e->springs; q->why[over]++; for (int k = 0; k < NACT; k++) q->use[k] += e->use[k]; for (int k = 0; k < NEFF; k++) q->fired[k] += e->fired[k];
      if (e->b.tries == 1) { q->first++; q->firstClear += over == CLEARED; } if (e->b.tries >= 5) { q->late++; q->lateClear += over == CLEARED; }
      if (--S->left[i] <= 0) fresh(S, i); else begin(e);
    }
  }
  for (int i = 0; i < NENV; i++) { float g = 0; for (int t = T_ - 1; t >= 0; t--) { int r = t * NENV + i; float nt = S->end[r] ? 0 : 1, d = S->rew[r] + K->gamma * S->val[r + NENV] * nt - S->val[r]; g = d + K->gamma * K->lam * nt * g; S->adv[r] = g; S->ret[r] = g + S->val[r]; } }
}
// 섞인 순서에서 n개를 보고 기울기를 S->g에 더함
BIG void grade(Shard *S, const Net *N, const Knob *K, int from, int n, int total, float mean, float sd) {
  Act a; float p[NACT], d[OUT] __attribute__((aligned(32)));
  for (int q = 0; q < n; q++) {
    int r = S->idx[from + q]; forward(N, S->x[r], &a); u32 m = S->mask[r]; soft(a.o, m, 1, p); int c = S->act[r]; float h = 0, lp = loge(p[c]);
    float lg[NACT]; for (int k = 0; k < NACT; k++) { lg[k] = p[k] > 1e-9f ? loge(p[k]) : 0; h -= p[k] * lg[k]; }
    float ratio = expo(lp - S->logp[r]), ad = (S->adv[r] - mean) / sd, w = (ad > 0 && ratio > 1 + K->clip) || (ad < 0 && ratio < 1 - K->clip) ? 0 : -ad * ratio;
    ZERO(d, sizeof d); for (int k = 0; k < NACT; k++) if (m >> k & 1) d[k] = (w * ((k == c) - p[k]) + K->ent * p[k] * (lg[k] + h)) / total;
    float ev = a.o[VAL] - S->ret[r]; d[VAL] = K->vf * fmax_(-2, fmin_(2, ev)) / total;
    backward(N, &S->g, S->x[r], &a, d); S->sKL += S->logp[r] - lp; S->sEnt += h; S->sV += ev * ev; S->sN++;
  }
}
FN void deal(Shard *S) { for (int i = 0; i < ROWS; i++) S->idx[i] = i; }
FN void shuffle(Shard *S) { for (int i = ROWS - 1; i > 0; i--) { int j = below(&S->rng, i + 1), t = S->idx[i]; S->idx[i] = S->idx[j]; S->idx[j] = t; } }
BIG void adam(Mind0 *B, float *g, float lr, float maxNorm) {
  float s = 0; for (int i = 0; i < NW; i++) s += g[i] * g[i]; s = SQRT(s); if (!(s < 1e9f)) { ZERO(g, NW * 4); return; }
  B->step++; float p1 = 1, p2 = 1; if (B->step < 8000) { p1 = expo(B->step * loge(0.9f)); p2 = expo(B->step * loge(0.999f)); } else p1 = p2 = 0;
  float c = fmin_(1, maxNorm / (s + 1e-8f)), a = lr * SQRT(1 - p2) / (1 - p1); float *p = (float *)&B->p, *m = (float *)&B->m, *v = (float *)&B->v;
  for (int i = 0; i < NW; i++) { float G = g[i] * c; m[i] = m[i] * 0.9f + G * 0.1f; v[i] = v[i] * 0.999f + G * G * 0.001f; p[i] -= a * m[i] / SQRT(v[i] + 1e-10f); g[i] = 0; }
}
