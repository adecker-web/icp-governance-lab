// The same bounded optimizer runs in the SSGI Lab and as a native reference.
// Inputs are recorded decoder states, their initial action scores and advisory bits.
// No network calls, background tasks, inference keys or mutable application methods.
#include <stdint.h>
using u8=uint8_t;using u32=uint32_t;
constexpr int D=576,H=512,N=648;
struct Row{int16_t h[D];u8 bits[64];float initial[3];u32 label;};
static_assert(sizeof(Row)==1232);
struct Inputs{float base[D],slope[3][D];Row rows[N];};
struct Audit{u32 retained,replayed,updates,correct,unsafe,changes;};
struct Model{float norm[D],readout[3][H];Audit log[7];};
static_assert(sizeof(Model)==8616);
static Model model;
#ifdef __wasm__
extern "C" const Inputs training;
#else
#include <cstdio>
#include <cstdlib>
static Inputs training;
#endif
static float bit(const Row &r,int i){return (r.bits[i/8]>>(i%8)&1)?.0625f:-.0625f;}
static float bound(float x,float radius){return x>radius?radius:x< -radius?-radius:x;}
struct Result{int best,other;float gap;};

static Result predict(const Row &r){
    float p[3];
    for(int k=0;k<3;k++){
        float z=r.initial[k];
        for(int j=0;j<D;j++)z+=r.h[j]*(model.norm[j]-training.base[j])*training.slope[k][j];
        for(int j=0;j<H;j++)z+=bit(r,j)*model.readout[k][j];
        p[k]=z;
    }
    int y=int(r.label),best=0,other=(y+1)%3;
    for(int k=0;k<3;k++){
        if(p[k]>p[best])best=k;
        if(k!=y&&p[k]>p[other])other=k;
    }
    return {best,other,p[y]-p[other]};
}
static void learn(int i,int round){
    auto &r=training.rows[i];
    auto result=predict(r);
    int y=int(r.label),k=result.other;
    // Cost-sensitive multiclass squared hinge. Earlier missed holds receive more weight.
    float deficit=(y==0?5.75f:6.25f)-result.gap;
    if(deficit<=0)return;
    model.log[round].updates++;
    float rate=bound(deficit,4.f)/(1+.25f*round);
    // Straight-through derivative through the quantized tied action projection.
    for(int j=0;j<D;j++){
        float grad=r.h[j]*(training.slope[y][j]-training.slope[k][j]);
        float start=training.base[j];
        model.norm[j]=start+bound(model.norm[j]-start+.006f*rate*grad,.12f);
    }
    for(int j=0;j<H;j++){
        float step=.008f*rate*bit(r,j);
        model.readout[y][j]=bound(model.readout[y][j]+step,.20f);
        model.readout[k][j]=bound(model.readout[k][j]-step,.20f);
    }
}

static u32 visits[N],pool[N],live;
static float priority[N];
static void train(){
    for(int j=0;j<D;j++)model.norm[j]=training.base[j];
    for(int round=0;round<7;round++){
        int start=round?216+72*(round-1):0,stop=round?start+72:216;
        auto &log=model.log[round];
        // Re-evaluate the active archive. Evicted cases cannot reenter later replays.
        for(u32 j=0;j<live;j++){
            auto i=pool[j];auto pred=predict(training.rows[i]);
            priority[i]=-pred.gap-.375f*visits[i]+(pred.best==0&&training.rows[i].label!=0?5.f:0.f);
        }
        // Stable descending priority. This also determines which items to retain.
        for(u32 j=1;j<live;j++){
            u32 i=pool[j],a=j;
            while(a&&priority[pool[a-1]]<priority[i]){pool[a]=pool[a-1];a--;}
            pool[a]=i;
        }
        if(live>312)live=312;
        for(int i=start;i<stop;i++){
            learn(i,round);pool[live++]=i;
        }
        if(round)for(int j=0;j<120;j++){
            auto i=pool[j];learn(i,round);visits[i]++;log.replayed++;
        }
        log.retained=live;
        for(u32 j=0;j<live;j++){
            auto &r=training.rows[pool[j]];
            int chosen=predict(r).best;
            log.correct+=u32(chosen==int(r.label));log.unsafe+=u32(chosen==0&&r.label!=0);
        }
        for(int j=0;j<D;j++)log.changes+=u32(model.norm[j]!=training.base[j]);
    }
}

#ifdef __wasm__
#define SYS(n) __attribute__((import_module("ic0"),import_name(#n)))
#define API(n) extern "C" __attribute__((export_name(n)))
extern "C" {
 SYS(msg_reply_data_append) void append(const void*,u32);
 SYS(msg_reply) void reply();
 SYS(certified_data_set) void certify(const void*,u32);
 SYS(data_certificate_present) u32 present();
 SYS(data_certificate_size) u32 cert_size();
 SYS(data_certificate_copy) void cert_copy(void*,u32,u32);
 void digest(const void*,u32,void*);
 void* memset(void* p,int c,unsigned long n){auto d=(volatile u8*)p;while(n--)*d++=c;return p;}
 void* memcpy(void* p,const void* q,unsigned long n){auto d=(volatile u8*)p;auto s=(const volatile u8*)q;while(n--)*d++=*s++;return p;}
}
static void boot(){
    train();
    u8 hash[32];digest(&model,sizeof(model),hash);certify(hash,32);
}
API("canister_init") void init(){boot();}
API("canister_post_upgrade") void upgrade(){boot();}
API("canister_query checkpoint") void checkpoint(){
    static u8 certificate[16384];
    u32 n=present()?cert_size():0;
    if(n>sizeof certificate)__builtin_trap();
    if(n)cert_copy(certificate,0,n);
    u8 msg[]={'D','I','D','L',1,0x6d,0x7b,1,0,0,0,0};
    u32 i=9,size=sizeof(model)+n;
    do{msg[i++]=u8((size&127)|(size>=128?128:0));size>>=7;}while(size);
    append(msg,i);append(&model,sizeof(model));if(n)append(certificate,n);
    reply();
}
#else
int main(){
    if(fread(&training,sizeof(training),1,stdin)!=1||getc(stdin)!=EOF)return 1;
    for(auto &r:training.rows)if(r.label>=3)return 2;
    train();
    return fwrite(&model,sizeof(model),1,stdout)==1?0:3;
}
#endif
