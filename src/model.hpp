#pragma once
// A two-token causal transformer. Only the final position needs a prediction.
// Every SGD step consumes a labeled triple (x0, x1, target). No training library.
namespace circuit {
using u32 = unsigned;
using u64 = unsigned long long;
using u8 = unsigned char;
#ifndef WIDTH_LIMIT
#define WIDTH_LIMIT 5632
#endif
constexpr u32 V = 1024, MAX_D = WIDTH_LIMIT;
static_assert(MAX_D<=8256);
inline u32 parameters(u32 d) { return 8*d*d+(2*V+2)*d; }
inline float root(float x) { return __builtin_sqrtf(x); }

// Range reduction followed by short Taylor series. Only used for softmax
// and reporting loss. Inputs to exp_neg are max-shifted and nonpositive.
inline float exp_neg(float x) {
    if(x < -80) return 0;
    int k = int(-x*1.44269504f+0.5f);
    float r = x + k*0.69314718056f;
    float p = 1.0f/40320;
    for(int i=7, f=5040; i>0; f/=i, --i) p=1.0f/f+r*p;
    u32 b = u32(127-k)<<23;
    return (1+r*p)*__builtin_bit_cast(float,b);
}
inline float nll(float p) {
    if(p<1e-33f) p=1e-33f;
    u32 b = __builtin_bit_cast(u32,p);
    int k=127-int(b>>23);
    float m=__builtin_bit_cast(float,(b&0x7fffffu)|(127u<<23));
    float z=(m-1)/(m+1), a=z, s=z;
    for(int i=3; i<=17; i+=2){ a*=z*z; s+=a/i; }
    return k*0.69314718056f-2*s;
}
inline void softmax(float *x,u32 n) {
    float mx=x[0],s=0;
    for(u32 i=1;i<n;i++) if(x[i]>mx) mx=x[i];
    for(u32 i=0;i<n;i++){ x[i]=exp_neg(x[i]-mx); s+=x[i]; }
    for(u32 i=0;i<n;i++) x[i]/=s;
}
inline void clear(float *x,u32 n) { for(u32 i=0;i<n;i++) x[i]=0; }
inline float dot(const float *x,const float *y,u32 n) {
    float a=0;
    for(u32 i=0;i<n;i++) a+=x[i]*y[i];
    return a;
}
struct Linear {
    u32 in,out;
    float *w;
    void bind(float *&p,u32 ni,u32 no) {
        in=ni; out=no; w=p; p+=ni*no;
    }
    void forward(const float *x,float *y) const {
        for(u32 i=0;i<out;i++) y[i]=dot(w+i*in,x,in);
    }
    // Consume W for dx before the in-place rank-one SGD update. No P-sized
    // gradient buffer. All dx buffers are additive for residual branches.
    void back(const float *x,const float *dy,float *dx,float lr) {
        for(u32 i=0;i<out;i++) {
            float g=dy[i],step=lr*g;
            float *row=w+i*in;
            for(u32 j=0;j<in;j++){ dx[j]+=g*row[j]; row[j]-=step*x[j]; }
        }
    }
    // Shared K and V both need the old matrix at both positions.
    void back2(const float *x,const float *dy,float *dx,float lr) {
        for(u32 i=0;i<out;i++){
            float a=dy[i],b=dy[out+i];
            float *row=w+i*in;
            for(u32 j=0;j<in;j++){
                dx[j]+=a*row[j]; dx[in+j]+=b*row[j];
                row[j]-=lr*(a*x[j]+b*x[in+j]);
            }
        }
    }
};
using u16=unsigned short;
struct Field { u16 count, ids[24]; };
struct Sample {
    u32 first,second,target;
    const Field *fields=nullptr; // null for language modeling
};
struct Result { float loss; u32 predicted; };
// Job token 0..3, presentation token 4..7, agent token 8..11.
// Hold out one presentation per job. Each token appears in the training set.
inline Sample example(u32 i,bool held) {
    u32 job=i%4, style=(job+(held?0:1+(i/4)%3))%4;
    return {job,4+style,8+job};
}

// Override the masked output count for the separate proposal routing model.
#ifndef CIRCUIT_CLASSES
#define CIRCUIT_CLASSES 2
#endif
static_assert(CIRCUIT_CLASSES >= 2 && CIRCUIT_CLASSES <= V);
struct Model {
    u32 d;
    float *base,*token,*pos;
    Linear Q,K,Vv,O,up,down,head;
    float scale;
    float x[2*MAX_D],q[MAX_D],k[2*MAX_D],v[2*MAX_D],att[2],mix[MAX_D],
          res[MAX_D],h[2*MAX_D],out[MAX_D],prob[V];
    float dx[2*MAX_D],dq[MAX_D],dk[2*MAX_D],dv[2*MAX_D],dm[MAX_D],
          dr[MAX_D],dh[2*MAX_D],dout[MAX_D];
    void bind(u32 width,float *p) {
        d=width; scale=1/root(float(d)); base=token=p; p+=V*d; pos=p; p+=2*d;
        Q.bind(p,d,d); K.bind(p,d,d); Vv.bind(p,d,d); O.bind(p,d,d);
        up.bind(p,d,2*d); down.bind(p,2*d,d); head.bind(p,d,V);
    }
    void reset(u32 seed=1701) {
        // Deterministic uniform draws. Upper 24 bits only.
        auto fill=[&](float *a,u32 n,float gain) {
            for(u32 i=0;i<n;i++) {
                seed=1664525u*seed+1013904223u;
                a[i]=(float(seed>>8)*(1.0f/8388608)-1)*gain;
            }
        };
        fill(token,V*d,1.4f); fill(pos,2*d,0.15f);
        fill(Q.w,2*d*d,0.72f*scale); fill(Vv.w,2*d*d,1.55f*scale);
        fill(up.w,2*d*d,1.25f*scale); fill(down.w,2*d*d,0.8f*scale);
        fill(head.w,V*d,0.86f*scale);
    }
    void inputs(Sample s,bool update,float lr=0) {
        for(u32 t=0;t<2;t++) {
            u32 n=s.fields?s.fields[t].count:1;
            float mult=1/root(float(n));
            float *xx=x+t*d,*dd=dx+t*d,*pp=pos+t*d;
            if(!update) for(u32 j=0;j<d;j++) xx[j]=pp[j];
            else for(u32 j=0;j<d;j++) pp[j]-=lr*dd[j];
            for(u32 i=0;i<n;i++) {
                u32 id=s.fields?s.fields[t].ids[i]:(t?s.second:s.first);
                float *e=token+id*d;
                if(!update) for(u32 j=0;j<d;j++) xx[j]+=mult*e[j];
                else for(u32 j=0;j<d;j++) e[j]-=lr*mult*dd[j];
            }
        }
    }
    Result forward(Sample s) {
        inputs(s,false);
        Q.forward(x+d,q);
        for(u32 t=0;t<2;t++){
            K.forward(x+t*d,k+t*d); Vv.forward(x+t*d,v+t*d);
            att[t]=dot(q,k+t*d,d)*scale;
        }
        softmax(att,2);
        for(u32 j=0;j<d;j++) mix[j]=att[0]*v[j]+att[1]*v[d+j];
        O.forward(mix,res);
        for(u32 j=0;j<d;j++) res[j]+=0.25f*x[d+j];
        up.forward(res,h);
        for(u32 i=0;i<2*d;i++) if(h[i]<0) h[i]*=0.1f;
        down.forward(h,out);
        for(u32 j=0;j<d;j++) out[j]+=res[j];
        // Masked tasks use the first output rows. The original ballot still uses two.
        u32 classes=s.fields?CIRCUIT_CLASSES:V;
        Linear readout{d,classes,head.w};
        readout.forward(out,prob); softmax(prob,classes);
        u32 best=0;
        for(u32 i=1;i<classes;i++) if(prob[i]>prob[best]) best=i;
        return {nll(prob[s.target]),best};
    }
    void backward(Sample s,float lr) {
        clear(dout,d); clear(dh,2*d); clear(dm,d); clear(dx,2*d);
        prob[s.target]-=1;
        Linear readout{d,s.fields?CIRCUIT_CLASSES:V,head.w};
        readout.back(out,prob,dout,lr);
        down.back(h,dout,dh,lr);
        for(u32 i=0;i<2*d;i++) if(h[i]<0) dh[i]*=0.1f;
        for(u32 i=0;i<d;i++) dr[i]=dout[i];
        up.back(res,dh,dr,lr);
        O.back(mix,dr,dm,lr);
        float ds=att[0]*att[1]*(dot(dm,v,d)-dot(dm,v+d,d))*scale;
        for(u32 j=0;j<d;j++) {
            dx[d+j]=0.25f*dr[j];
            dq[j]=ds*(k[j]-k[d+j]); dk[j]=ds*q[j]; dk[d+j]=-dk[j];
            dv[j]=att[0]*dm[j]; dv[d+j]=att[1]*dm[j];
        }
        Q.back(x+d,dq,dx+d,lr); K.back2(x,dk,dx,lr); Vv.back2(x,dv,dx,lr);
        inputs(s,true,lr);
    }
    Result train(Sample s) {
        Result r=forward(s);
        backward(s,(s.fields?0.20f:0.34f)/d);
        return r;
    }
    // Diagnostic fingerprint of selected weights, NOT a proof of model quality.
    u32 fingerprint() const {
        u32 f=2166136261u;
        for(u32 j=0;j<parameters(d);j+=1+parameters(d)/1024)
            f=(f^__builtin_bit_cast(u32,base[j]))*16777619u;
        return f;
    }
};
} // namespace circuit
