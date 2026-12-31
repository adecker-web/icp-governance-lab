// A direct control and a bank of independent yes/no consequence predictors.
// Both see exactly the same typed input vectors and observed practice effects.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#include <cstring>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int N=768,D=5080,K=20;
struct Input{int slot;int8_t v[D];};
struct Batch{Input features[N];int outcome[N];};
struct Model{float scale[K];int8_t weight[K][D];};
static_assert(sizeof(Model)==101680&&sizeof(Input)==5084&&sizeof(Batch)==3907584);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
static const int first[]={0,4,6},end[]={4,6,10},q0[]={10,15,16},q1[]={15,16,20};
static const int effect[]={1,2,5,8,1,0,1,0,2,5};
static float weight[K][D];
static bool conflict(int m){return (m&3)==3||(m&12)==12;}
static bool probe(int j,int a){
 int reverse=a==1?2:a==2?1:a==5?8:a==8?5:0;
 switch(j){
  case 10:case 16:return (a&1)&&!conflict(a);
  case 11:case 17:return conflict(a|1);
  case 12:case 18:return conflict(a|8);
  case 13:case 19:return conflict(reverse|1);
  case 14:return conflict(reverse|8);
  case 15:return a==1;
 }
 return false;
}
struct Vector{float v[D],norm;};
static Vector x[N];
static int y[N];
static void embed(const Input& in,Vector& z){
 z.norm=0;
 for(int i=0;i<D;i++){
  float a=i<576?.0021f:i<1728?.0021f:i<3776?.0055f:i<4032?.004f:i<4056?.0045f:.008f;
  z.v[i]=a*in.v[i];z.norm+=z.v[i]*z.v[i];
 }
}
static float score(int j,const Vector& z){
 float r=0;
 for(int i=0;i<D;i++)r+=weight[j][i]*z.v[i];
 return r;
}
static void update(int j,const Vector& z,float rate){
 for(int i=0;i<D;i++)weight[j][i]+=rate*z.v[i];
}
static bool train(){
 for(int i=0;i<N;i++){
  const auto& in=training.features[i];
  int t=in.slot;
  if(t<0||t>2||in.v[4055])return false;
  y[i]=-1;
  for(int k=first[t];k<end[t];k++)if(effect[k]==training.outcome[i])y[i]=k;
  if(y[i]<0)return false;
  embed(in,x[i]);
  if(!(x[i].norm>0))return false;
 }
 for(int e=0;e<12;e++)for(int u=0;u<N;u++){
  int i=(u*73+e*29)%N,t=training.features[i].slot;
  const Vector& z=x[i];
  const float rate=.9f/(1+.04f*e);
  int rival=-1;float high=0;
  for(int k=first[t];k<end[t];k++)if(k!=y[i]){
   float a=score(k,z);
   if(rival<0||a>high){rival=k;high=a;}
  }
  float gap=1-score(y[i],z)+high;
  if(gap>0){
   float r=rate*gap/(.16f+2*z.norm);
   update(y[i],z,r);update(rival,z,-r);
  }
  for(int j=q0[t];j<q1[t];j++){
   float direction=probe(j,training.outcome[i])?1.f:-1.f;
   float loss=1-direction*score(j,z);
   if(loss>0)update(j,z,rate*direction*loss/(.16f+z.norm));
  }
 }
 for(int j=0;j<K;j++){
  float peak=0;
  for(float a:weight[j]){
   if(a>peak)peak=a;
   if(-a>peak)peak=-a;
  }
  if(!(peak>0))return false;
  model.scale[j]=peak/127.f;
  for(int i=0;i<D;i++){
   float a=weight[j][i]/model.scale[j];
   model.weight[j][i]=int8_t(a+(a<0?-.5f:.5f));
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
int main(int argc,char **argv){
 if(argc!=2)return 1;
 if(!strcmp(argv[1],"train")){
  if(fread(&training,sizeof(training),1,stdin)!=1||getchar()!=EOF)return 1;
  if(!train())return 2;
  return fwrite(&model,sizeof(model),1,stdout)==1?0:1;
 }
 if(strcmp(argv[1],"score")||fread(&model,sizeof(model),1,stdin)!=1)return 1;
 for(int j=0;j<K;j++)for(int i=0;i<D;i++)weight[j][i]=model.scale[j]*model.weight[j][i];
 Input p;Vector z;
 while(fread(&p,sizeof(p),1,stdin)){
  int t=p.slot;
  if(t<0||t>2||p.v[4055])return 3;
  embed(p,z);float logits[K]{};
  for(int j=first[t];j<end[t];j++)logits[j]=score(j,z);
  for(int j=q0[t];j<q1[t];j++)logits[j]=score(j,z);
  if(fwrite(logits,sizeof(logits),1,stdout)!=1)return 4;
 }
 return ferror(stdin)?5:0;
}
#endif
