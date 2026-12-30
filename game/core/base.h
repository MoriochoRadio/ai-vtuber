// 표준 라이브러리 없이도(웹) 돌아가게 만든 바탕. 같은 코드를 컴퓨터(훈련)와 브라우저가 함께 씁니다.
#pragma once
typedef unsigned char u8; typedef unsigned short u16; typedef unsigned int u32; typedef signed char i8; typedef short i16; typedef int i32; typedef unsigned long long u64;
#define FN static inline __attribute__((unused))
#define BIG static __attribute__((unused, noinline))
#define ZERO(p, n) __builtin_memset((p), 0, (n))
#define COPY(d, s, n) __builtin_memcpy((d), (s), (n))
#define SQRT(x) __builtin_sqrtf(x)
FN int imin(int a, int b) { return a < b ? a : b; }
FN int imax(int a, int b) { return a > b ? a : b; }
FN int iabs(int a) { return a < 0 ? -a : a; }
FN float fmin_(float a, float b) { return a < b ? a : b; }
FN float fmax_(float a, float b) { return a > b ? a : b; }
FN u32 rnd(u32 *s) { u32 x = *s; x ^= x << 13; x ^= x >> 17; x ^= x << 5; return *s = x; }
FN u32 seedOf(u32 a) { a ^= a >> 16; a *= 0x7feb352du; a ^= a >> 15; a *= 0x846ca68bu; a ^= a >> 16; return a ? a : 1u; }
FN int below(u32 *s, int n) { return n <= 0 ? 0 : (int)(((u64)rnd(s) * (u64)n) >> 32); }
FN float unit(u32 *s) { return (float)(rnd(s) >> 8) * (1.0f / 16777216.0f); }
FN int chance(u32 *s, float p) { return unit(s) < p; }
// 가벼운 exp, log (오차 1e-6쯤)
FN float expo(float x) {
  if (x < -80) return 0; if (x > 80) x = 80;
  float k = x * 1.44269504f; int n = (int)(k + (k < 0 ? -0.5f : 0.5f)); float r = x - (float)n * 0.693145752f - (float)n * 1.42860677e-6f;
  float p = 1 + r * (1 + r * (0.5f + r * (0.166666667f + r * (0.0416666667f + r * (0.00833333333f + r * 0.00138888889f)))));
  union { float f; i32 i; } u; u.i = (n + 127) << 23; return p * u.f;
}
FN float loge(float x) {
  if (x < 1e-30f) x = 1e-30f;
  union { float f; i32 i; } u; u.f = x; int e = (u.i >> 23) - 127; u.i = (u.i & 0x7fffff) | 0x3f800000; float m = u.f; if (m > 1.41421356f) { m *= 0.5f; e++; }
  float t = (m - 1) / (m + 1), q = t * t; return 2 * t * (1 + q * (0.333333333f + q * (0.2f + q * (0.142857143f + q * 0.111111111f)))) + (float)e * 0.693147181f;
}
FN float gauss(u32 *s) { float a = 0; for (int i = 0; i < 12; i++) a += unit(s); return a - 6; }
