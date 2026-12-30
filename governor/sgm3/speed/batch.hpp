// Optional x86-64 offline prefill. Reuse the reference math, tokenization and
// checkpoint. Work through one layer at a time for at most 16 causal positions.
// Each 128-bit quarter of a vector is one token's four original accumulator lanes.
// See ../../specialist/transformer.hpp for the scalar-position implementation.
#pragma once
#if !defined(__AVX512VNNI__) || !defined(__AVX512BW__)
#error This offline variant requires AVX-512 BW and VNNI.
#endif

struct Batch {
    static constexpr int capacity=16;
    static constexpr int blocks=FF/32;
    struct alignas(64) Group {
        int16_t part[4][32];
        float scale[16];
    };
    Group packed[blocks][capacity/4];
    float output[capacity][D];
    float y[capacity][D],q[capacity][D],att[capacity][D],gate[capacity][FF],up[capacity][FF];
    Activation activations[capacity][blocks];

    // Quantize all active rows. In the final group replicate a valid row for
    // unused SIMD lanes. No padded result feeds the attention cache.
    template<int width>
    void pack(const float (&x)[capacity][width],int count){
        for(int t=0;t<count;t++)quant(activations[t],x[t],width);
        for(int b=0;b<width/32;b++)for(int t=0;t<count;t+=4){
            auto& p=packed[b][t/4];
            for(int j=0;j<4;j++){
                const auto& a=activations[std::min(t+j,count-1)][b];
                for(int part=0;part<4;part++)
                    std::memcpy(p.part[part]+8*j,a.v+8*part,8*sizeof(int16_t));
                for(int k=0;k<4;k++)p.scale[4*j+k]=a.d;
            }
        }
    }
    static inline __m512i widen(__m128i a){
        return _mm512_broadcast_i32x4(_mm_cvtepi8_epi16(a));
    }
    template<int groups,int stride>
    void matvec(float (*dst)[stride],const Block* weights,int cols,int outs,int count)const{
        const __m128i mask=_mm_set1_epi8(15),bias=_mm_set1_epi8(8);
        for(int o=0;o<outs;o++){
            __m512 accum[groups]{};
            for(int b=0;b<cols;b++){
                const Block& w=weights[o*cols+b];
                const auto v=_mm_loadu_si128(reinterpret_cast<const __m128i*>(w.v));
                const auto lo=_mm_sub_epi8(_mm_and_si128(v,mask),bias);
                const auto hi=_mm_sub_epi8(_mm_and_si128(_mm_srli_epi16(v,4),mask),bias);
                const auto a=widen(lo),aa=widen(_mm_srli_si128(lo,8));
                const auto h=widen(hi),hh=widen(_mm_srli_si128(hi,8));
                for(int g=0;g<groups;g++){
                    const auto& p=packed[b][g];
                    auto l=_mm512_madd_epi16(a,_mm512_load_si512(p.part[0]));
                    l=_mm512_dpwssd_epi32(l,aa,_mm512_load_si512(p.part[1]));
                    auto r=_mm512_madd_epi16(h,_mm512_load_si512(p.part[2]));
                    r=_mm512_dpwssd_epi32(r,hh,_mm512_load_si512(p.part[3]));
                    const auto combined=_mm512_cvtepi32_ps(_mm512_add_epi32(l,r));
                    const auto scale=_mm512_mul_ps(_mm512_set1_ps(w.d),_mm512_load_ps(p.scale));
                    accum[g]=_mm512_add_ps(accum[g],_mm512_mul_ps(combined,scale));
                }
            }
            for(int g=0;g<groups;g++){
                alignas(64) float sums[16];
                _mm512_store_ps(sums,accum[g]);
                for(int j=0;j<4&&4*g+j<count;j++){
                    const float* v=sums+4*j;
                    dst[4*g+j][o]=(v[0]+v[1])+(v[2]+v[3]);
                }
            }
        }
    }
    template<int width>
    const u8* project(float (*dst)[width],const u8* weights,int inputs,int count)const{
        const Block* w=reinterpret_cast<const Block*>(weights);
        switch((count+3)/4){
            case 1:matvec<1>(dst,w,inputs/32,width,count);break;
            case 2:matvec<2>(dst,w,inputs/32,width,count);break;
            case 3:matvec<3>(dst,w,inputs/32,width,count);break;
            case 4:matvec<4>(dst,w,inputs/32,width,count);break;
            default:std::abort();
        }
        return weights+width*row(inputs);
    }
    void attend(Transformer& model,int l,int t,int pos){
        float score[MAX];
        rotate(q[t],9,pos);
        rotate(model.keys[l][pos],3,pos);
        for(int h=0;h<9;h++){
            float mx=-1e30f,total=0;
            for(int j=0;j<=pos;j++){
                auto kk=model.keys[l][j]+h/3*H;
                float s=0;
                for(int d=0;d<H;d++)s+=q[t][h*H+d]*kk[d];
                score[j]=s*.125f;
                if(score[j]>mx)mx=score[j];
            }
            auto o=att[t]+h*H;
            for(int d=0;d<H;d++)o[d]=0;
            for(int j=0;j<=pos;j++){
                float z=exponential(score[j]-mx);
                total+=z;
                auto vv=model.values[l][j]+h/3*H;
                for(int d=0;d<H;d++)o[d]+=z*vv[d];
            }
            for(int d=0;d<H;d++)o[d]/=total;
        }
    }
    void forward(Transformer& model,const u16* ids,int pos,int count){
        if(count<1||count>capacity||pos<0||pos+count>MAX)std::abort();
        for(int t=0;t<count;t++){
            auto emb=reinterpret_cast<const Block*>(q4+ids[t]*row(D));
            for(int i=0;i<D;i++){
                const auto& b=emb[i/32];
                int code=(b.v[i%16]>>(i%32<16?0:4))&15;
                output[t][i]=(code-8)*b.d;
            }
        }
        const u8* w=q4+V*row(D);
        for(int l=0;l<L;l++){
            auto r=reinterpret_cast<const float*>(w);
            w+=2*D*4;
            for(int t=0;t<count;t++)normalize(y[t],output[t],r);
            pack(y,count);
            w=project(q,w,D,count);
            w=project(model.keys[l]+pos,w,D,count);
            w=project(model.values[l]+pos,w,D,count);
            // A token can only see itself and earlier positions, even within a batch.
            for(int t=0;t<count;t++)attend(model,l,t,pos+t);
            pack(att,count);
            w=project(y,w,D,count);
            for(int t=0;t<count;t++){
                for(int i=0;i<D;i++)output[t][i]+=y[t][i];
                normalize(y[t],output[t],r+D);
            }
            pack(y,count);
            w=project(gate,w,D,count);
            w=project(up,w,D,count);
            for(int t=0;t<count;t++)for(int i=0;i<FF;i++){
                float& v=gate[t][i];
                v=v*up[t][i]/(1+exponential(-v));
            }
            pack(gate,count);
            w=project(y,w,FF,count);
            for(int t=0;t<count;t++)for(int i=0;i<D;i++)output[t][i]+=y[t][i];
        }
        for(int t=0;t<count;t++)normalize(output[t],output[t],reinterpret_cast<const float*>(w));
    }
};
