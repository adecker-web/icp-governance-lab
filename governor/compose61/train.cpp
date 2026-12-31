// Train a typed phrase reader and recover the transition table from consequences.
// Record layout is fixed for native, Wasm and the independent JS reader.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#include <cstring>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int N=640,D=4056,K=10;
struct Input{int slot;int8_t v[D];};
struct Lesson{int count,reply[11];};
struct Batch{Input features[N];Lesson tapes[N+80];};
struct Model{float weight[K][D];u8 transition[80];};
static_assert(sizeof(Model)==162320&&sizeof(Input)==4060&&sizeof(Batch)==2632960);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
static const int state[5]={0,1,2,5,8};
static const int witness[K]={1,2,5,8,1,0,1,0,2,5};
static const int first[3]={0,4,6},end[3]={4,6,10};
enum Mode{Full,NoPrior,Words};
static Mode mode=Full;
static int recover(int slot,const Lesson& t){
 if(slot<0||slot>2||t.count<3||t.count>(slot==0?8:slot==1?5:11))return -1;
 const int lower=slot==0?1:0,upper=slot==1?2:5;
 int errors[5]{};
 for(int i=0;i<11;i++){
  const int r=t.reply[i];
  if(i>=t.count){if(r!=-1)return -1;continue;}
  if(r<0||r>=(slot==1?2:8))return -1;
  int bits=0;
  for(int k=lower;k<upper;k++)if(errors[k]<=2){
   int b=(state[k]>>(r/2))&1;
   bits|=1<<b;errors[k]+=b!=(r&1);
  }
  if(bits!=3)return -1;
 }
 int result=-1;
 for(int k=lower;k<upper;k++)if(errors[k]<=2){
  if(result>=0||errors[k]!=2)return -1;
  result=state[k];
 }
 return result;
}
static int label(int slot,int response){
 for(int i=first[slot];i<end[slot];i++)if(witness[i]==response)return i;
 return -1;
}
struct Vector{int slot;float v[D],norm;};
static Vector x[N];
static int y[N];
static void embed(const Input& input,Vector& z){
 z.slot=input.slot;z.norm=0;
 for(int i=0;i<D;i++){
  // Prior representation, intermediate layers, phrase spans, character
  // positions near the beginning and four generations of score inputs.
  float a=i<576?.0023f:i<1728?.0024f:i<3776?.007f:i<4032?.005f:.00625f;
  if((mode!=Full&&i>=4032)||(mode==Words&&i<1728))a=0;
  z.v[i]=a*input.v[i];z.norm+=z.v[i]*z.v[i];
 }
}
static int best(const Vector& z,float *s,int skip=-1){
 int q=-1;
 for(int k=first[z.slot];k<end[z.slot];k++){
  float r=0;
  for(int j=0;j<D;j++)r+=model.weight[k][j]*z.v[j];
  s[k]=r;
  if(k!=skip&&(q<0||s[k]>s[q]))q=k;
 }
 return q;
}
static bool train(){
 for(int k=0;k<80;k++){
  const int value=recover(2,training.tapes[N+k]);
  if(value<0)return false;
  model.transition[k]=u8(value);
 }
 // Given permission and a replacement duty, each edit has a unique witness.
 for(int k=0;k<4;k++)if(model.transition[k*20+1*4+2]!=witness[k+6])return false;
 for(int i=0;i<N;i++){
  const Input& data=training.features[i];
  if(data.slot<0||data.slot>2||data.v[D-1]!=0)return false;
  y[i]=label(data.slot,recover(data.slot,training.tapes[i]));
  if(y[i]<0)return false;
  embed(data,x[i]);
 }
 for(int e=0;e<12;e++){
  int errors=0;
  for(int j=0;j<N;j++){
   int i=(j*73+e*29)%N;
   const auto& z=x[i];int t=y[i];
   float s[K];int q=best(z,s,t);
   errors+=s[q]>=s[t];
   // A larger margin for incorrect affirmative decisions. No membership
   // test on words or held families appears in the optimizer.
   const float cost=z.slot==0&&(q==0||q==2)&&(t==1||t==3)?1.5f:1.f;
   float gap=cost-s[t]+s[q];
   if(gap<=0)continue;
   float rate=(.90f/(1+.04f*e))*gap/(.16f+2*z.norm);
   for(int h=0;h<D;h++){
    float d=rate*z.v[h];
    model.weight[t][h]+=d;model.weight[q][h]-=d;
   }
  }
#ifndef __wasm__
  fprintf(stderr,"%d ",errors);
#endif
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
 if(argc!=3)return 1;
 if(!strcmp(argv[1],"noPrior"))mode=NoPrior;
 else if(!strcmp(argv[1],"words"))mode=Words;
 else if(strcmp(argv[1],"native"))return 1;
 if(!strcmp(argv[2],"predict")){
  if(fread(&model,sizeof(model),1,stdin)!=1)return 1;
  Input p;Vector z;
  while(fread(&p,sizeof(p),1,stdin)){
   if(p.slot<0||p.slot>2||p.v[D-1])return 3;
   embed(p,z);
   float s[K];int k=best(z,s);
   if(fwrite(&k,4,1,stdout)!=1)return 4;
  }
  return ferror(stdin)?5:0;
 }
 if(strcmp(argv[2],"train")||fread(&training,sizeof(training),1,stdin)!=1||getchar()!=EOF)return 1;
 if(!train())return 2;
 return fwrite(&model,sizeof(model),1,stdout)==1?0:1;
}
#endif
