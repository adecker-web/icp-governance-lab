// Consequence learning on top of the Phase 57 pooled task readout.
// There are no direct phrase labels in the Lab data. Decode the reply tape first.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#include <cstring>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int H=576,R=4,G=1536,D=3030,F=5,N=192,T=64;
struct Input{int slot;float gate[G],v[D];};
struct Record{int row[3],count,step[13];};
struct Batch{Input x[N];Record records[T];};
struct Model{float a[R][G],b[H][R],w[F][D];};
static_assert(sizeof(Input)==18268&&sizeof(Batch)==3511808&&sizeof(Model)==94392);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
enum Mode{Full,Lexical,Fixed,Uniform,Last};
static Mode mode=Full;
static int effect(int k){
 constexpr int e[]={1,2,5,8,16,0};
 return e[k];
}
static int encode(int n){
 return (effect(n&3)+256*effect((n>>2)&3))<<((n&16)?0:4);
}
static int recover(const Record &rec){
 if(rec.count<1||rec.count>13)return -1;
 int mismatch[32]{};
 for(int i=0;i<13;i++){
  int a=rec.step[i];
  if(i>=rec.count){if(a!=-1)return -1;continue;}
  if(a<0||a>31)return -1;
  int sides=0;
  for(int v=0;v<32;v++)if(mismatch[v]<=1){
   int bit=(encode(v)>>(a>>1))&1;
   sides|=1<<bit;
   mismatch[v]+=bit^(a&1);
  }
  if(sides!=3)return -1;
 }
 int result=-1;
 for(int v=0;v<32;v++)if(mismatch[v]<=1){
  if(result>=0)return -1;
  result=v;
 }
 return result;
}
struct Tape{float x[D],z[R],score[F];};
static void forward(const Input &p,Tape &t){
 for(int j=0;j<D;j++){
  const bool lexical=(j>=576&&j<1088)||(j>=1616&&j<1872);
  float weight=j<1872?.7f:j<1878?.32f:.87f;
  if((mode==Lexical&&!lexical)||(mode==Last&&j>=1878))weight=0;
  t.x[j]=weight*p.v[j];
 }
 for(int r=0;r<R;r++){
  float s=0;for(int j=0;j<G;j++)s+=model.a[r][j]*p.gate[j];
  t.z[r]=s;
  for(int j=0;j<H;j++)t.x[j]+=model.b[j][r]*s;
 }
 for(int k=0;k<F;k++){
  float s=0;for(int j=0;j<D;j++)s+=model.w[k][j]*t.x[j];
  t.score[k]=s;
 }
}
static int best(const Input &p,const Tape &t,int omit=-1){
 int choice=-1;float top=0;
 for(int k=p.slot?4:0;k<(p.slot?6:4);k++)if(k!=omit){
  float s=0;
  for(int a=p.slot?4:0;a<(p.slot?5:4);a++)
   s+=(effect(k)>>a)&1?t.score[a]:-t.score[a];
  if(choice<0||s>top){choice=k;top=s;}
 }
 return choice;
}
static void step(const Input &p,int target,float rate){
 Tape t;forward(p,t);
 // Fit individual effects and separate the closest wrong interpretation.
 int rival=best(p,t,target);
 float delta[F]{},gap=.8f;
 const int begin=p.slot?4:0,end=p.slot?5:4;
 for(int k=begin;k<end;k++){
  int y=(effect(target)>>k)&1,v=(effect(rival)>>k)&1;
  float sign=y?1.f:-1.f,loss=1-sign*t.score[k];
  if(loss>0)delta[k]=.45f*sign*loss;
  gap-=(y-v)*t.score[k];
 }
 float dh[H]{};
 for(int k=begin;k<end;k++){
  int dir=((effect(target)>>k)&1)-((effect(rival)>>k)&1);
  float d=delta[k]+(gap>0?.55f*gap*dir:0.f);
  float lr=rate*(d>1.5f?1.5f:d< -1.5f?-1.5f:d);
  for(int i=0;i<H;i++)dh[i]+=lr*model.w[k][i];
  for(int i=0;i<D;i++)model.w[k][i]+=lr*t.x[i];
 }
 if(mode==Lexical||mode==Fixed)return;
 for(int r=0;r<R;r++){
  float grad=0;
  for(int j=0;j<H;j++){
   grad+=model.b[j][r]*dh[j];
   model.b[j][r]+=dh[j]*t.z[r];
  }
  for(int j=0;j<G;j++)model.a[r][j]+=grad*p.gate[j];
 }
}
static bool train(int stages=2){
 u32 seed=58;
 for(auto &row:model.a)for(float &x:row){
  seed=1664525u*seed+1013904223u;x=(int(seed>>16)-32768)*.0000035f;
 }
 int y[N];for(int &v:y)v=-1;
 for(int stage=0;stage<stages;stage++){
  bool revisit[N]{};
  for(int g=32*stage;g<32*(stage+1);g++){
   const Record &rec=training.records[g];int n=recover(rec);
   if(n<0)return false;
   for(int j=0;j<3;j++){
    int i=rec.row[j];
    if(i<0||i>=N||y[i]>=0||training.x[i].slot!=int(j==2))return false;
    y[i]=(j==2?4+((n>>4)&1):(n>>(2*j))&3);
    if(stage&&mode!=Uniform){
     Tape t;forward(training.x[i],t);
     revisit[i]=best(training.x[i],t)!=y[i];
    }
   }
  }
  for(int e=0;e<8;e++){
   const float lr=.098f/(1.f+.12f*e+.22f*stage);
   for(int j=0;j<N;j++){
    const int i=(73*j+29*e+11*stage)%N;
    if(y[i]>=0)step(training.x[i],y[i],lr);
   }
   if(e<2)for(int i=0;i<N;i++)if(revisit[i])step(training.x[i],y[i],lr*.5f);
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
 mode=!strcmp(argv[1],"lexical")?Lexical:!strcmp(argv[1],"fixed")?Fixed:!strcmp(argv[1],"uniform")?Uniform:!strcmp(argv[1],"last")?Last:Full;
 if(!strcmp(argv[2],"predict")){
  if(fread(&model,sizeof(model),1,stdin)!=1)return 1;
  Input p;
  while(fread(&p,sizeof(p),1,stdin)){
   if(p.slot<0||p.slot>1)return 3;
   Tape t;forward(p,t);
   int ranking[2]={best(p,t),-1};ranking[1]=best(p,t,ranking[0]);
   if(fwrite(ranking,sizeof(ranking),1,stdout)!=1)return 4;
  }
  return ferror(stdin)?5:0;
 }
 if(fread(&training,sizeof(training),1,stdin)!=1||getc(stdin)!=EOF)return 1;
 int n=argv[2][0]-'0';
 if(n<1||n>2||!train(n))return 2;
 return fwrite(&model,sizeof(model),1,stdout)==1?0:3;
}
#endif
