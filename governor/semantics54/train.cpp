// Learn three margins per comparison. Complementary labels are training
// counterexamples. At prediction time there is no label or grammar input.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#endif
using u8=uint8_t;
using u32=uint32_t;
constexpr int N=144,H=576,V=512,W=1024,D=H+V+W+1,K=4;
struct Sample {float hidden[H]; u8 votes[V/8]; float words[W];};
struct Batch {Sample input[N]; u8 truth[N][3];};
struct Vec {float x[D];};
struct Model {
 float mean[H+V];
 Vec head[K][3]; // decoder, lexical, combined without pairs, combined with pairs
 u32 correct[K],active[K];
};
static_assert(sizeof(Sample)==6464 && sizeof(Model)==105808);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
static Vec xs[N];
static float value(const Sample &s,int i){
 if(i<H)return s.hidden[i];
 int b=i-H;
 return float((s.votes[b/8]>>(b%8))&1);
}
static void normalize(float *x,int count,float scale){
 float n=.0000001f;
 for(int i=0;i<count;i++)n+=x[i]*x[i];
 const float m=scale/__builtin_sqrtf(n);
 for(int i=0;i<count;i++)x[i]*=m;
}
static void features(const Sample& s,int k,Vec& v){
 auto x=v.x;
 for(int i=0;i<H+V;i++)x[i]=value(s,i)-model.mean[i];
 for(int i=0;i<W;i++)x[i+H+V]=s.words[i];
 normalize(x,H,k==1?0.f:k==0?1.f:.62f);
 normalize(x+H,V,k==1?0.f:.14f);
 normalize(x+H+V,W,k==0?0.f:1.f);
 x[D-1]=.14f;
}
static float dot(const Vec& p,const Vec& q){
 float z=0;
 for(int i=0;i<D;i++)z+=p.x[i]*q.x[i];
 return z;
}
static void adjust(Vec& p,const Vec& x,float rate){
 for(int i=0;i<D;i++)p.x[i]+=x.x[i]*rate;
}
static int predict(int k,const Vec& x){
 float scores[3];
 for(int j=0;j<3;j++)scores[j]=dot(model.head[k][j],x);
 // Closest signed vector among the six admissible orders.
 int choice=0;
 float best=-1e30f;
 for(int m=1;m<=6;m++){
  float z=0;
  for(int j=0;j<3;j++)z+=((m>>j)&1)?scores[j]:-scores[j];
  if(z>best){best=z;choice=m;}
 }
 return choice;
}
static int label(int i,int j){return training.truth[i][j]?1:-1;}
static void train(){
 for(const auto& row:training.input)for(int j=0;j<H+V;j++)
  model.mean[j]+=value(row,j)/N;
 for(int k=0;k<K;k++){
  for(int i=0;i<N;i++)features(training.input[i],k,xs[i]);
  // Pick the nearest opposite example independently for each outcome.
  int pair[N][3]{};
  if(k!=2)for(int i=0;i<N;i++){
   float best[3]={-1e20f,-1e20f,-1e20f};
   for(int p=0;p<N;p++){
    float sim=dot(xs[i],xs[p]);
    for(int j=0;j<3;j++)if(label(i,j)!=label(p,j)&&sim>best[j]){
     pair[i][j]=p;
     best[j]=sim;
    }
   }
  }
  for(int epoch=0;epoch<24;epoch++)for(int t=0;t<N;t++){
   const int i=(37*t+17*epoch)%N;
   for(int j=0;j<3;j++){
    Vec &w=model.head[k][j];
    const float y=label(i,j),gap=1.f-y*dot(w,xs[i]);
    if(gap>0)adjust(w,xs[i],.33f*y*gap);
    if(k!=2){
     const int p=pair[i][j];
     const float difference=y*(dot(w,xs[i])-dot(w,xs[p]));
     if(difference<2.f){
      const float a=.13f*y*(2.f-difference);
      adjust(w,xs[i],a);
      adjust(w,xs[p],-a);
     }
    }
   }
  }
  for(int i=0;i<N;i++){
   auto b=training.truth[i];
   model.correct[k]+=predict(k,xs[i])==(b[0]+2*b[1]+4*b[2]);
  }
  for(const Vec& row:model.head[k])for(float x:row.x)model.active[k]+=x!=0;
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
int main(int argc,char**){
 if(argc==1){
  if(fread(&training,sizeof(training),1,stdin)!=1||getc(stdin)!=EOF)return 1;
  for(const auto& row:training.truth){
   if(row[0]>1||row[1]>1||row[2]>1)return 2;
   if(row[0]==row[1]&&row[1]==row[2])return 3;
  }
  train();
  return fwrite(&model,sizeof(model),1,stdout)==1?0:4;
 }
 if(argc!=2||fread(&model,sizeof(model),1,stdin)!=1)return 5;
 Sample s;
 while(fread(&s,sizeof(s),1,stdin)){
  int outputs[K];
  for(int k=0;k<K;k++){
   Vec v;
   features(s,k,v);
   outputs[k]=predict(k,v);
  }
  if(fwrite(outputs,sizeof(outputs),1,stdout)!=1)return 6;
 }
 return ferror(stdin)?7:0;
}
#endif
