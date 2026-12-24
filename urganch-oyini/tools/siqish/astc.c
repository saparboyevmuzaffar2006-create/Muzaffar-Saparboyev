// Teksturani telefonning o'zida ASTC 4x4 ga siqadi (1 piksel = 1 bayt, siqilmagani 4 bayt). WebAssembly SIMD.
// Yig'ish: bash tools/siqish/yig.sh -> src/astc.wasm. Bitta bo'lim, bitta tekislik:
//   shaffofmas blok: RGB chetlari 8 bitdan, 16 ta vazn 3 bitdan; shaffofi bor blok: RGBA chetlari 8 bitdan, vaznlar 2 bitdan.
#include <wasm_simd128.h>
typedef unsigned char u8; typedef unsigned int u32; typedef unsigned long long u64; typedef v128_t v;
#define F(x) wasm_f32x4_splat(x)
#define ADD wasm_f32x4_add
#define SUB wasm_f32x4_sub
#define MUL wasm_f32x4_mul
extern u8 __heap_base;
__attribute__((export_name("boshi"))) u32 boshi(void) { return ((u32)&__heap_base + 63) & ~63u; }

static inline float yig(v a) { v b = ADD(a, wasm_i32x4_shuffle(a, a, 2, 3, 0, 1)); return wasm_f32x4_extract_lane(b, 0) + wasm_f32x4_extract_lane(b, 1); }
static inline float kich(v a) { v b = wasm_f32x4_pmin(a, wasm_i32x4_shuffle(a, a, 2, 3, 0, 1)); b = wasm_f32x4_pmin(b, wasm_i32x4_shuffle(b, b, 1, 0, 3, 2)); return wasm_f32x4_extract_lane(b, 0); }
static inline float kat(v a) { v b = wasm_f32x4_pmax(a, wasm_i32x4_shuffle(a, a, 2, 3, 0, 1)); b = wasm_f32x4_pmax(b, wasm_i32x4_shuffle(b, b, 1, 0, 3, 2)); return wasm_f32x4_extract_lane(b, 0); }
static inline int yax(float x) { return x <= 0 ? 0 : x >= 255 ? 255 : (int)(x + .5f); }

/** p: 4 qator, har biri 4 piksel (RGBA). d: 16 bayt */
static void blok(const v p[4], u64 *d) {
  const v m = wasm_i32x4_splat(255); v c[4][4]; v um = wasm_v128_and(wasm_v128_and(p[0], p[1]), wasm_v128_and(p[2], p[3]));
  um = wasm_v128_and(um, wasm_i32x4_shuffle(um, um, 2, 3, 0, 1)); um = wasm_v128_and(um, wasm_i32x4_shuffle(um, um, 1, 0, 3, 2)); const int al = ((u32)wasm_i32x4_extract_lane(um, 0) >> 24) != 255, K = al ? 4 : 3;
  for (int y = 0; y < 4; y++) { c[0][y] = wasm_f32x4_convert_i32x4(wasm_v128_and(p[y], m)); c[1][y] = wasm_f32x4_convert_i32x4(wasm_v128_and(wasm_u32x4_shr(p[y], 8), m)); c[2][y] = wasm_f32x4_convert_i32x4(wasm_v128_and(wasm_u32x4_shr(p[y], 16), m)); c[3][y] = wasm_f32x4_convert_i32x4(wasm_u32x4_shr(p[y], 24)); }
  float o[4], S[4][4]; v q[4][4]; for (int k = 0; k < K; k++) { o[k] = yig(ADD(ADD(c[k][0], c[k][1]), ADD(c[k][2], c[k][3]))) / 16; const v s = F(o[k]); for (int y = 0; y < 4; y++) q[k][y] = SUB(c[k][y], s); }
  float iz = 0; for (int i = 0; i < K; i++) for (int j = i; j < K; j++) { v s = MUL(q[i][0], q[j][0]); for (int y = 1; y < 4; y++) s = ADD(s, MUL(q[i][y], q[j][y])); S[i][j] = S[j][i] = yig(s); if (i == j) iz += S[i][i]; }
  int e0[4] = { 0, 0, 0, 255 }, e1[4] = { 0, 0, 0, 255 }; u8 w[16]; const float N = al ? 3 : 7;
  if (iz < 2.f) { for (int k = 0; k < K; k++) e0[k] = e1[k] = yax(o[k]); for (int i = 0; i < 16; i++) w[i] = 0; }
  else {
    // bosh o'q: kovariatsiya matritsasini takroriy ko'paytirish
    int b = 0; for (int k = 1; k < K; k++) if (S[k][k] > S[b][b]) b = k; float a[4] = { S[b][0], S[b][1], S[b][2], K > 3 ? S[b][3] : 0 };
    for (int t = 0; t < 5; t++) { float n[4] = { 0, 0, 0, 0 }, M = 1e-9f; for (int i = 0; i < K; i++) { for (int j = 0; j < K; j++) n[i] += S[i][j] * a[j]; const float z = __builtin_fabsf(n[i]); if (z > M) M = z; } for (int i = 0; i < K; i++) a[i] = n[i] / M; }
    float l = 0; for (int k = 0; k < K; k++) l += a[k] * a[k]; l = 1 / __builtin_sqrtf(l); v T[4], mn = F(1e9f), mx = F(-1e9f);
    for (int y = 0; y < 4; y++) { v s = MUL(q[0][y], F(a[0] * l)); for (int k = 1; k < K; k++) s = ADD(s, MUL(q[k][y], F(a[k] * l))); T[y] = s; mn = wasm_f32x4_pmin(mn, s); mx = wasm_f32x4_pmax(mx, s); }
    const float t0 = kich(mn), t1 = kat(mx), h = N / (t1 - t0 + 1e-6f); v W[4]; for (int y = 0; y < 4; y++) W[y] = wasm_f32x4_nearest(MUL(SUB(T[y], F(t0)), F(h)));
    for (int k = 0; k < K; k++) { e0[k] = yax(o[k] + a[k] * l * t0); e1[k] = yax(o[k] + a[k] * l * t1); }
    for (int t = 0; t < 2; t++) { // chetlarni eng kichik kvadratlar bilan aniqlashtirish, keyin vaznlarni qayta tanlash
      v ka[4], A = F(0), B = F(0), C = F(0); for (int y = 0; y < 4; y++) { ka[y] = al ? MUL(ADD(MUL(W[y], F(21)), wasm_v128_and(wasm_f32x4_gt(W[y], F(1.5f)), F(1))), F(1 / 64.f)) : MUL(ADD(MUL(W[y], F(9)), wasm_v128_and(wasm_f32x4_gt(W[y], F(3.5f)), F(1))), F(1 / 64.f)); const v g = SUB(F(1), ka[y]); A = ADD(A, MUL(g, g)); B = ADD(B, MUL(g, ka[y])); C = ADD(C, MUL(ka[y], ka[y])); }
      const float fa = yig(A), fb = yig(B), fc = yig(C), D = fa * fc - fb * fb; if (D < 1e-3f) break; float dd = 0, ex[4];
      for (int k = 0; k < K; k++) { v s1 = F(0), s = F(0); for (int y = 0; y < 4; y++) { s1 = ADD(s1, MUL(ka[y], c[k][y])); s = ADD(s, c[k][y]); } const float p1 = yig(s1), p0 = yig(s) - p1; e0[k] = yax((fc * p0 - fb * p1) / D); e1[k] = yax((fa * p1 - fb * p0) / D); ex[k] = (float)(e1[k] - e0[k]); dd += ex[k] * ex[k]; }
      if (dd < .5f) { for (int y = 0; y < 4; y++) W[y] = F(0); break; }
      for (int y = 0; y < 4; y++) { v s = MUL(SUB(c[0][y], F((float)e0[0])), F(ex[0])); for (int k = 1; k < K; k++) s = ADD(s, MUL(SUB(c[k][y], F((float)e0[k])), F(ex[k]))); W[y] = wasm_f32x4_nearest(wasm_f32x4_pmax(F(0), wasm_f32x4_pmin(F(N), MUL(s, F(N / dd))))); }
    }
    for (int y = 0; y < 4; y++) { const v i = wasm_i32x4_trunc_sat_f32x4(W[y]); w[y * 4] = (u8)wasm_i32x4_extract_lane(i, 0); w[y * 4 + 1] = (u8)wasm_i32x4_extract_lane(i, 1); w[y * 4 + 2] = (u8)wasm_i32x4_extract_lane(i, 2); w[y * 4 + 3] = (u8)wasm_i32x4_extract_lane(i, 3); }
    if (e1[0] + e1[1] + e1[2] < e0[0] + e0[1] + e0[2]) { for (int k = 0; k < K; k++) { const int z = e0[k]; e0[k] = e1[k]; e1[k] = z; } for (int i = 0; i < 16; i++) w[i] = (u8)((int)N - w[i]); } // aks holda dekoder "ko'k siqish" rejimiga o'tadi
  }
  u64 lo, hi = 0;
  if (al) { lo = 0x42ull | 12ull << 13; const u64 E = (u64)e0[0] | (u64)e1[0] << 8 | (u64)e0[1] << 16 | (u64)e1[1] << 24 | (u64)e0[2] << 32 | (u64)e1[2] << 40 | (u64)e0[3] << 48 | (u64)e1[3] << 56; lo |= E << 17; hi = E >> 47; for (int i = 0; i < 16; i++) hi |= (u64)(w[i] >> 1 | (w[i] & 1) << 1) << (62 - 2 * i); }
  else { lo = 0x53ull | 8ull << 13; const u64 E = (u64)e0[0] | (u64)e1[0] << 8 | (u64)e0[1] << 16 | (u64)e1[1] << 24 | (u64)e0[2] << 32 | (u64)e1[2] << 40; lo |= E << 17; hi = E >> 47; for (int i = 0; i < 16; i++) hi |= (u64)((w[i] & 1) << 2 | (w[i] & 2) | w[i] >> 2) << (61 - 3 * i); }
  d[0] = lo; d[1] = hi;
}
/** RGBA rasm (w x h) -> ASTC 4x4 bloklari. Yozilgan bayt sonini qaytaradi */
__attribute__((export_name("kodla"))) u32 kodla(const u8 *s, int w, int h, u64 *d) {
  u64 *D = d; for (int y = 0; y < h; y += 4) for (int x = 0; x < w; x += 4) {
    v p[4]; if (x + 4 <= w && y + 4 <= h) for (int j = 0; j < 4; j++) p[j] = wasm_v128_load(s + ((y + j) * w + x) * 4);
    else { u32 b[16]; const u32 *S = (const u32 *)s; for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { const int X = x + i < w ? x + i : w - 1, Y = y + j < h ? y + j : h - 1; b[j * 4 + i] = S[Y * w + X]; } for (int j = 0; j < 4; j++) p[j] = wasm_v128_load(b + j * 4); }
    blok(p, D); D += 2;
  }
  return (u32)((u8 *)D - (u8 *)d);
}
/** Ikki baravar kichik nusxa (mip). srgb: yorug'lik bo'yicha o'rtacha (kvadratlar o'rtachasining ildizi) */
__attribute__((export_name("kichik"))) void kichik(const u32 *s, int w, int h, u32 *d, int srgb) {
  const int W = w > 1 ? w >> 1 : 1, H = h > 1 ? h >> 1 : 1; const v m = wasm_i32x4_splat(255);
  for (int y = 0; y < H; y++) { const u32 *a = s + (y * 2 < h ? y * 2 : h - 1) * w, *b = s + (y * 2 + 1 < h ? y * 2 + 1 : h - 1) * w; int x = 0;
    for (; x + 4 <= W && w > 1; x += 4) { // 8 x 2 piksel -> 4 piksel
      const v a0 = wasm_v128_load(a + x * 2), a1 = wasm_v128_load(a + x * 2 + 4), b0 = wasm_v128_load(b + x * 2), b1 = wasm_v128_load(b + x * 2 + 4), q[4] = { wasm_i32x4_shuffle(a0, a1, 0, 2, 4, 6), wasm_i32x4_shuffle(a0, a1, 1, 3, 5, 7), wasm_i32x4_shuffle(b0, b1, 0, 2, 4, 6), wasm_i32x4_shuffle(b0, b1, 1, 3, 5, 7) }; v r = wasm_i32x4_splat(0);
      for (int k = 0; k < 4; k++) { v t = wasm_i32x4_splat(0); for (int i = 0; i < 4; i++) { const v z = wasm_v128_and(wasm_u32x4_shr(q[i], k * 8), m); t = wasm_i32x4_add(t, srgb && k < 3 ? wasm_i32x4_mul(z, z) : z); } if (srgb && k < 3) t = wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_nearest(wasm_f32x4_sqrt(MUL(wasm_f32x4_convert_i32x4(t), F(.25f))))); else t = wasm_u32x4_shr(wasm_i32x4_add(t, wasm_i32x4_splat(2)), 2); r = wasm_v128_or(r, wasm_i32x4_shl(t, k * 8)); }
      wasm_v128_store(d + y * W + x, r); }
    for (; x < W; x++) { const int x0 = x * 2 < w ? x * 2 : w - 1, x1 = x * 2 + 1 < w ? x * 2 + 1 : w - 1; const u32 q[4] = { a[x0], a[x1], b[x0], b[x1] }; u32 r = 0; for (int k = 0; k < 4; k++) { u32 t = 0; for (int i = 0; i < 4; i++) { const u32 z = q[i] >> (k * 8) & 255; t += srgb && k < 3 ? z * z : z; } t = srgb && k < 3 ? (u32)(__builtin_sqrtf(t * .25f) + .5f) : (t + 2) >> 2; r |= t << (k * 8); } d[y * W + x] = r; } }
}
/** Shaffof piksellarning rangini yonidagisidan oladi: kichraytirilganda sochda qora hoshiya chiqmaydi.
    oldin != 0 bo'lsa, s dan bitta oldingi qatorda avvalgi bo'lakning oxirgi qatori turibdi. Shaffofi bor-yo'qligini qaytaradi */
#define RG(c) ((c) & 0xffffffu)
#define AL(c) ((c) & 0xff000000u)
__attribute__((export_name("shaffof"))) int shaffof(u32 *s, int w, int h, int oldin) {
  int bor = 0; for (int i = 0, n = w * h; i < n; i++) if (s[i] >> 24 != 255) { bor = 1; break; }
  if (!bor) return 0;
  const u32 T = 24u << 24;
  for (int y = 0; y < h; y++) {
    u32 *r = s + y * w, c = 0, k = 0;
    for (int x = 0; x < w; x++) if (r[x] >= T) { c = RG(r[x]); k = 1; } else if (k) r[x] = AL(r[x]) | c;
    c = k = 0; for (int x = w - 1; x >= 0; x--) if (r[x] >= T) { c = RG(r[x]); k = 1; } else if (k && !RG(r[x])) r[x] = AL(r[x]) | c;
  }
  for (int y = oldin ? 0 : 1; y < h; y++) for (int x = 0; x < w; x++) { u32 *r = s + y * w + x; if (*r < T && !RG(*r)) *r = AL(*r) | RG(r[-w]); }
  return 1;
}
