// Learn conditional and command meanings from the certified Phase 56 representation.
// Initialization checks the choice of every distinguishing question before updating.
// The immutable training tape has labels for the base set only.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#include <cstring>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int N=120,B=72,Q=24,D=1872,G=1536,H=576,R=4,K=6;
struct Input{int slot;float gate[G],v[D];};
struct Log{int prior,count,answer[3];};
struct Batch{Input x[N];int base[B];Log lessons[2][Q];};
struct Model{float a[R][G],b[H][R],w[K][D];};
static_assert(sizeof(Input)==13636&&sizeof(Batch)==1637568&&sizeof(Model)==78720);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
enum Mode{Full,Extra,Lexical,Fixed};
static Mode mode=Full;
struct Tape{float z[R],x[D],score[K];};
static int domain(int slot){return slot==0?15:48;}
static bool typed(int y,int slot){return y>=0&&y<K&&(domain(slot)&(1<<y));}
static int signature(int k){
 // allow, forbid, require (entails allow), waive. If/unless test false then true.
 constexpr int values[K]={1,2,5,8,2,1};
 return values[k];
}
static int top(const Tape &t,int allowed){
 int best=-1;
 for(int j=0;j<K;j++)if((allowed>>j)&1)
  if(best<0||t.score[j]>t.score[best])best=j;
 return best;
}
static int probe(const Tape &t,int live){
 int a=top(t,live),b=top(t,live^(1<<a));
 if(b<0)return -1;
 int d=signature(a)^signature(b);
 for(int j=0;j<4;j++)if((d>>j)&1)return j;
 return -1;
}
static void forward(const Input &p,Tape &t){
 for(int j=0;j<D;j++){
  float scale=j<H?.77f:j<1088?1.f:j<1600?.65f:j<1616?.8f:.62f;
  if(mode==Lexical&&(j<H||(j>=1088&&j<1616)))scale=0;
  t.x[j]=p.v[j]*scale;
 }
 for(int r=0;r<R;r++){
  float v=0;
  for(int j=0;j<G;j++)v+=model.a[r][j]*p.gate[j];
  t.z[r]=v;
  for(int j=0;j<H;j++)t.x[j]+=model.b[j][r]*v;
 }
 for(int k=0;k<K;k++){
  float v=0;
  for(int j=0;j<D;j++)v+=model.w[k][j]*t.x[j];
  t.score[k]=v;
 }
}
static void step(const Input &x,int label,float lr){
 Tape t;forward(x,t);
 int scope=domain(x.slot);
 int other=top(t,scope^(1<<label));
 float gap=1.f-t.score[label]+t.score[other];
 if(gap<=0)return;
 float rate=lr*(gap>2.f?2.f:gap);
 float dh[H];
 for(int j=0;j<H;j++)dh[j]=rate*(model.w[label][j]-model.w[other][j]);
 for(int j=0;j<D;j++){
  float change=rate*t.x[j];
  model.w[label][j]+=change;model.w[other][j]-=change;
 }
 if(mode==Fixed||mode==Lexical)return;
 for(int r=0;r<R;r++){
  float grad=0;
  for(int j=0;j<H;j++){
   grad+=model.b[j][r]*dh[j];model.b[j][r]+=dh[j]*t.z[r];
  }
  for(int j=0;j<G;j++)model.a[r][j]+=grad*x.gate[j];
 }
}
static int recover(const Input &p,const Log &log){
 if(!typed(log.prior,p.slot)||log.count<1||log.count>3)return -1;
 Tape t;forward(p,t);
 int live=domain(p.slot);
 if(mode==Full&&top(t,live)!=log.prior)return -1;
 for(int i=0;i<3;i++){
  const int e=log.answer[i];
  if(i>=log.count){if(e!=-1)return -1;continue;}
  if(e<0||e>=8||!(live&(live-1)))return -1;
  const int cell=e/2;
  if(mode==Full&&cell!=probe(t,live))return -1;
  for(int k=0;k<K;k++)if(((signature(k)>>cell)&1)!=(e&1))live&=~(1<<k);
  if(live==0)return -1;
 }
 return (live&(live-1))?-1:top(t,live);
}
static bool train(int rounds=2){
 u32 seed=57;
 for(auto &row:model.a)for(float &x:row){
  seed=seed*1664525u+1013904223u;x=(int(seed>>16)-32768)*.000004f;
 }
 int y[N]{},counts[K]{};
 for(int i=0;i<N;i++){
  if(training.x[i].slot<0||training.x[i].slot>1)return false;
  y[i]=i<B?training.base[i]:-1;
  if(i<B){
   if(!typed(y[i],training.x[i].slot))return false;
   counts[y[i]]++;
  }
 }
 for(int n:counts)if(n!=12)return false;
 for(int r=0;r<=rounds;r++){
  if(r)for(int i=0;i<Q;i++){
   const int n=B+Q*(r-1)+i;
   const auto &log=training.lessons[r-1][i];
   const int k=recover(training.x[n],log);
   if(!typed(k,training.x[n].slot))return false;
   if(k!=log.prior&&mode!=Extra)y[n]=k;
  }
  for(int e=0;e<(r?6:10);e++)for(int i=0;i<N;i++){
   int n=(73*i+31*e+7*r)%N;
   if(y[n]>=0)step(training.x[n],y[n],.126f/(1.f+.1f*e+.3f*r));
  }
 }
 return true;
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
    if(!train())__builtin_trap();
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
int main(int argc,char**argv){
 if(argc!=3)return 1;
 mode=!strcmp(argv[1],"extra")?Extra:!strcmp(argv[1],"lexical")?Lexical:!strcmp(argv[1],"fixed")?Fixed:Full;
 if(!strcmp(argv[2],"predict")){
  if(fread(&model,sizeof(model),1,stdin)!=1)return 1;
  Input x;
  while(fread(&x,sizeof(x),1,stdin)){
   if(x.slot<0||x.slot>1)return 3;
   Tape t;forward(x,t);int live=domain(x.slot),order[K];
   for(int &k:order){
    k=top(t,live);
    if(k>=0)live^=1<<k;
   }
   if(fwrite(order,sizeof(order),1,stdout)!=1)return 4;
  }
  return ferror(stdin)?5:0;
 }
 if(fread(&training,sizeof(training),1,stdin)!=1||getc(stdin)!=EOF)return 1;
 int n=argv[2][0]-'0';
 if(n<0||n>2||!train(n))return 2;
 return fwrite(&model,sizeof(model),1,stdout)==1?0:3;
}
#endif
