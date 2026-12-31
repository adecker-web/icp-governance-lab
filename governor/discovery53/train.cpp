// Fit report-to-formula maps in the isolated Training Lab. These functions
// receive synthetic demonstrations. The design matrix is absent from this code.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int N=12288,P=72,D=576,FF=1536,R=4,K=12;
struct Prefix{float gate[FF],residual[D];};
struct Branch{float norm[D],a[R][FF],b[R][D];};
struct Example{int y[6],c[4];};
struct Batch{Branch initial;Prefix text[P];u8 bits[P][64];int labels[P];Example rows[N];};
struct Maps{float inverse[7][4][6],forward[6][4];};
struct Weights{
 Branch delta;
 float centers[K][D+512],bias[K];
 Maps maps;
 u32 prior,tuned,formula,updated;
};
static Weights model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
static Prefix inputs[P];
static float absolute(float a){return a<0?-a:a;}
static float clip(float x,float m){return x>m?m:x< -m?-m:x;}
static void add(const Branch& t,Prefix& p,float* z){
 for(int r=0;r<R;r++){
  float s=0;
  for(int i=0;i<FF;i++)s+=t.a[r][i]*p.gate[i];
  z[r]=s;
  for(int i=0;i<D;i++)p.residual[i]+=t.b[r][i]*s;
 }
}
static void start(int n){
 for(int i=0;i<n;i++){
  float z[R];
  inputs[i]=training.text[i];
  add(training.initial,inputs[i],z);
 }
}
static float rms(const float* x){
 float s=0;
 for(int i=0;i<D;i++)s+=x[i]*x[i];
 return 1.f/__builtin_sqrtf(s/D+.00001f);
}
static float advisory(const u8 *a,int j){return a[j/8]>>(j%8)&1?.06f:-.06f;}
static int route(int n,bool tuned,int goal=-1){
 auto &t=model.delta;
 Prefix p=inputs[n];float z[R]{};
 if(tuned)add(t,p,z);
 float *x=p.residual,inv=rms(x),scores[K];
 int pick=0;
 for(int k=0;k<K;k++){
  float s=model.bias[k];
  for(int j=0;j<D;j++)s+=model.centers[k][j]*((x[j]*inv)*t.norm[j]);
  for(int j=0;j<512;j++)s+=model.centers[k][D+j]*advisory(training.bits[n],j);
  scores[k]=s;if(s>scores[pick])pick=k;
 }
 if(goal<0)return pick;
 // Smooth cross entropy through final normalization and a new rank-four update.
 float peak=scores[pick],sum=0;
 for(float &s:scores){
  s=1+clip(s-peak,24)/1024;
  for(int j=0;j<10;j++)s*=s;
  sum+=s;
 }
 for(int k=0;k<K;k++)scores[k]=scores[k]/sum-(k==goal);
 float grad[D],d=0;
 for(int j=0;j<D;j++){
  float v=0;
  for(int k=0;k<K;k++)v+=scores[k]*model.centers[k][j];
  grad[j]=v*t.norm[j]*inv;
  d+=grad[j]*x[j];
 }
 for(int j=0;j<D;j++)grad[j]-=x[j]*(d*inv*inv/D);
 for(int r=0;r<R;r++){
  float h=0;
  for(int j=0;j<D;j++){
   h+=grad[j]*t.b[r][j];
   t.b[r][j]=clip(t.b[r][j]-.75f*grad[j]*z[r],.4f);
  }
  for(int j=0;j<FF;j++)t.a[r][j]=clip(t.a[r][j]-.0008f*inputs[n].gate[j]*h,.08f);
 }
 return pick;
}
// Four training phrasings per comparator. Use the best matching centroid.
static void language(){
 start(P);
 auto &t=model.delta;
 for(int j=0;j<D;j++)t.norm[j]=training.initial.norm[j];
 float center[D+512]{};int counts[K]{};
 for(int i=0;i<P;i++){
  int label=training.labels[i];counts[label]++;
  auto x=inputs[i].residual;
  float inv=rms(x);
  for(int j=0;j<D+512;j++){
   float h=j<D?(x[j]*inv)*t.norm[j]:advisory(training.bits[i],j-D);
   model.centers[label][j]+=h;center[j]+=h/P;
  }
 }
 for(int k=0;k<K;k++)for(int j=0;j<D+512;j++){
  float a=model.centers[k][j]/counts[k];
  model.bias[k]-=.065f*(a*a-center[j]*center[j]);
  model.centers[k][j]=.13f*(a-center[j]);
 }
 u32 seed=53091;
 auto initial=[&](){seed=seed*1664525u+1013904223u;return ((seed>>8)/16777216.f-.5f)*.02f;};
 for(auto &v:t.a)for(auto &a:v)a=initial();
 for(int epoch=0;epoch<24;epoch++)for(int i=0;i<P;i++){
  int n=(epoch*11+37*i)%P;
  route(n,true,training.labels[n]);
 }
 seed=53091;
 for(auto &v:t.a)for(auto a:v)model.updated+=a!=initial();
 for(auto &v:t.b)for(auto b:v)model.updated+=b!=0;
 for(int i=0;i<P;i++){
  model.prior+=route(i,false)/4==training.labels[i]/4;
  model.tuned+=route(i,true)/4==training.labels[i]/4;
 }
}
static float readout(const float *w,const int *a,int n){
 float x=0;
 for(int i=0;i<n;i++)x+=w[i]*a[i];
 return x;
}
static void fit(float *w,const int *x,int n,int omit,int target,float rate){
 float d=(target-readout(w,x,n))*rate;
 for(int i=0;i<n;i++)if(i!=omit)w[i]+=d*x[i];
}
static void train(){
 language();
 auto &net=model.maps;
 // 0..5 omit one field. 6 is the direct readout with all fields.
 for(const auto &r:training.rows){
  for(int k=0;k<7;k++)for(int i=0;i<4;i++)
   fit(net.inverse[k][i],r.y,6,k,r.c[i],.0025f);
  for(int j=0;j<6;j++)fit(net.forward[j],r.c,4,-1,r.y[j],.005f);
 }
 for(auto &r:training.rows){
  bool ok=true;
  for(int k=0;k<7;k++)for(int i=0;i<4;i++)
   ok&=absolute(readout(net.inverse[k][i],r.y,6)-r.c[i])<.5f;
  model.formula+=ok;
 }
}
static_assert(sizeof(Weights)==89152);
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
int main(int argc,char** argv){
 if(argc==1){
  if(fread(&training,sizeof(training),1,stdin)!=1||getc(stdin)!=EOF)return 1;
  for(auto t:training.labels)if(unsigned(t)>=K)return 2;
  train();
  return fwrite(&model,sizeof(model),1,stdout)==1?0:3;
 }
 if(argc!=2||fread(&model,sizeof(model),1,stdin)!=1)return 4;
 // No class labels or proposal outcomes in this mode.
 constexpr int n=36;
 if(fread(&training.initial,sizeof(Branch),1,stdin)!=1||
    fread(training.text,sizeof(Prefix),n,stdin)!=n||
    fread(training.bits,64,n,stdin)!=n||getc(stdin)!=EOF)return 5;
 start(n);
 for(int i=0;i<n;i++){
  int res[]={route(i,false)/4,route(i,true)/4};
  if(fwrite(res,sizeof(int),2,stdout)!=2)return 6;
 }
 return 0;
}
#endif
