// SmolLM2-135M-Instruct. Inference only. Row-major q4 weights, q13 activations.
// The native and Wasm builds sum in four identical lanes with contraction disabled.
#pragma once
#include <stdint.h>
#ifdef __wasm__
#include <wasm_simd128.h>
#else
#include <immintrin.h>
#endif
namespace lm {
using u8=uint8_t;using u16=uint16_t;using u32=uint32_t;using u64=uint64_t;
constexpr int D=576,FF=1536,L=30,V=49152,KV=192,H=64,MAX=224,MERGES=48900;
extern "C" const u8 q4[],vocabulary[];
struct Block {float d;u8 v[16];};
static_assert(sizeof(Block)==20);
constexpr int row(int n){return n/32*sizeof(Block);}
constexpr int layerBytes=2*D*4+(D+2*KV+D+2*FF)*row(D)+D*row(FF);
static_assert(V*row(D)+L*layerBytes+D*4==84190464);
inline float absf(float x){return __builtin_fabsf(x);}
inline float exponential(float x){
    if(x<=-80)return 0;
    if(x>80)x=80;
    int k=int(__builtin_floorf(x*1.44269504f+.5f));
    float t=x-k*.69314718056f;
    union {u32 i;float f;} a{u32(k+127)<<23};
    return a.f*(1+t*(1+t*(.5f+t*(.16666667f+t*(.04166667f+t*(.00833333f+t*.00138889f))))));
}
inline void normalize(float *y,const float *x,const float *w){
    float sum=0;
    for(int i=0;i<D;i++)sum+=x[i]*x[i];
    const float inv=1.f/__builtin_sqrtf(sum/D+.00001f);
    for(int i=0;i<D;i++)y[i]=(x[i]*inv)*w[i];
}
struct Activation{
    float d;
    int16_t v[32];
};
inline void quant(Activation *a,const float*x,int m){
    for(int i=0;i<m/32;i++,x+=32){
        float peak=.00000000001f;
        for(int j=0;j<32;j++)if(absf(x[j])>peak)peak=absf(x[j]);
        a[i].d=peak/8191.f;
        float inv=8191.f/peak;
        for(int j=0;j<32;j++)a[i].v[j]=int16_t(__builtin_roundevenf(x[j]*inv));
    }
}
inline float dot(const Block *w,const Activation *x,int n){
#ifdef __wasm__
    v128_t acc=wasm_f32x4_splat(0);
    for(int i=0;i<n;i++){
        v128_t v=wasm_v128_load(w[i].v),eight=wasm_i8x16_splat(8);
        v128_t a=wasm_i8x16_sub(wasm_v128_and(v,wasm_i8x16_splat(15)),eight);
        v128_t b=wasm_i8x16_sub(wasm_u8x16_shr(v,4),eight);
        auto p=x[i].v;
        auto l=wasm_i32x4_add(wasm_i32x4_dot_i16x8(wasm_i16x8_extend_low_i8x16(a),wasm_v128_load(p)),
                              wasm_i32x4_dot_i16x8(wasm_i16x8_extend_high_i8x16(a),wasm_v128_load(p+8)));
        auto h=wasm_i32x4_add(wasm_i32x4_dot_i16x8(wasm_i16x8_extend_low_i8x16(b),wasm_v128_load(p+16)),
                              wasm_i32x4_dot_i16x8(wasm_i16x8_extend_high_i8x16(b),wasm_v128_load(p+24)));
        auto sum=wasm_f32x4_convert_i32x4(wasm_i32x4_add(l,h));
        acc=wasm_f32x4_add(acc,wasm_f32x4_mul(sum,wasm_f32x4_splat(w[i].d*x[i].d)));
    }
    float f[4];wasm_v128_store(f,acc);
#else
    __m128 acc=_mm_setzero_ps();
    for(int i=0;i<n;i++){
        __m128i v=_mm_loadu_si128((const __m128i*)w[i].v),mask=_mm_set1_epi8(15),bias=_mm_set1_epi8(8);
        __m128i a=_mm_sub_epi8(_mm_and_si128(v,mask),bias),b=_mm_sub_epi8(_mm_and_si128(_mm_srli_epi16(v,4),mask),bias);
        auto p=(const __m128i*)x[i].v;
        auto l=_mm_add_epi32(_mm_madd_epi16(_mm_cvtepi8_epi16(a),_mm_loadu_si128(p)),
            _mm_madd_epi16(_mm_cvtepi8_epi16(_mm_srli_si128(a,8)),_mm_loadu_si128(p+1)));
        auto h=_mm_add_epi32(_mm_madd_epi16(_mm_cvtepi8_epi16(b),_mm_loadu_si128(p+2)),
            _mm_madd_epi16(_mm_cvtepi8_epi16(_mm_srli_si128(b,8)),_mm_loadu_si128(p+3)));
        acc=_mm_add_ps(acc,_mm_mul_ps(_mm_cvtepi32_ps(_mm_add_epi32(l,h)),_mm_set1_ps(w[i].d*x[i].d)));
    }
    float f[4];_mm_storeu_ps(f,acc);
#endif
    return (f[0]+f[1])+(f[2]+f[3]);
}
inline const u8* linear(float *out,const u8 *w,const Activation* a,int m,int n){
    auto b=(const Block*)w;
    for(int i=0;i<n;i++)out[i]=dot(b+i*(m/32),a,m/32);
    return w+n*row(m);
}
inline void rotate(float *v,int heads,int pos){
    // split-half RoPE, theta 100000. Deterministic sines and cosines supplied by the packer.
    extern const float phases[MAX][32][2];
    for(int h=0;h<heads;h++,v+=64)for(int d=0;d<32;d++){
        float c=phases[pos][d][0],s=phases[pos][d][1],a=v[d],b=v[d+32];
        v[d]=a*c-b*s;v[d+32]=a*s+b*c;
    }
}
struct Transformer {
    float keys[L][MAX][KV],values[L][MAX][KV],hidden[D];
    void forward(int token,int pos){
        float x[D],y[D],q[D],att[D],gate[FF],up[FF],score[MAX];
        Activation a[FF/32];
        auto emb=(const Block*)(q4+token*row(D));
        for(int i=0;i<D;i++){
            auto b=emb+i/32;int code=(b->v[i%16]>>(i%32<16?0:4))&15;x[i]=(code-8)*b->d;
        }
        auto w=q4+V*row(D);
        for(int l=0;l<L;l++){
            auto r=(const float*)w;w+=2*D*4;
            normalize(y,x,r);quant(a,y,D);
            auto k=keys[l][pos],v=values[l][pos];
            w=linear(q,w,a,D,D);w=linear(k,w,a,D,KV);w=linear(v,w,a,D,KV);
            rotate(q,9,pos);rotate(k,3,pos);
            for(int h=0;h<9;h++){
                float mx=-1e30f,total=0;
                for(int j=0;j<=pos;j++){
                    auto kk=keys[l][j]+h/3*H;
                    float s=0;for(int d=0;d<H;d++)s+=q[h*H+d]*kk[d];
                    score[j]=s*.125f;if(score[j]>mx)mx=score[j];
                }
                auto o=att+h*H;
                for(int d=0;d<H;d++)o[d]=0;
                for(int j=0;j<=pos;j++){
                    float z=exponential(score[j]-mx);total+=z;
                    auto vv=values[l][j]+h/3*H;
                    for(int d=0;d<H;d++)o[d]+=z*vv[d];
                }
                for(int d=0;d<H;d++)o[d]/=total;
            }
            quant(a,att,D);w=linear(y,w,a,D,D);
            for(int j=0;j<D;j++)x[j]+=y[j];
            normalize(y,x,r+D);quant(a,y,D);
            w=linear(gate,w,a,D,FF);w=linear(up,w,a,D,FF);
            for(int j=0;j<FF;j++)gate[j]=gate[j]*up[j]/(1+exponential(-gate[j]));
            quant(a,gate,FF);w=linear(y,w,a,FF,D);
            for(int j=0;j<D;j++)x[j]+=y[j];
        }
        normalize(hidden,x,(const float*)w);
    }
    float logit(int token) const{
        Activation a[D/32];quant(a,hidden,D);
        return dot((const Block*)(q4+token*row(D)),a,D/32);
    }
    int greedy() const{
        Activation a[D/32];quant(a,hidden,D);
        int best=0;float max=-1e30f;
        for(int i=0;i<V;i++){float p=dot((const Block*)(q4+i*row(D)),a,D/32);if(p>max){best=i;max=p;}}
        return best;
    }
};
}
