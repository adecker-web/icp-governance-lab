// Three separate parameter blocks. Only the reader consumes transformer features.
// The word critic learns a margin separator, the character critic learns class centroids.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#include <cstring>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int H=576,G=1536,D=3547,R=4,C=1024,K=6,N=384,M=96;
struct Input{int slot;float gate[G],v[D];};
struct Text{int label;float features[C];};
struct Batch{Input x[N];int label[N];Text words[M],letters[M];};
struct Model{float a[R][G],b[H][R],head[K][D],words[K][C],letters[K][C];};
static_assert(sizeof(Input)==20336&&sizeof(Batch)==8597760&&sizeof(Model)==168072);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
enum Mode{Full,Fixed,Old,NoScores};
static Mode mode=Full;
static bool valid(int k,int slot){return k>=0&&k<K&&int(k>=4)==slot;}
static int top(const float *s,int slot,int omit=-1){
 int best=-1;
 for(int k=0;k<K;k++)if(valid(k,slot)&&k!=omit&&(best<0||s[k]>s[best]))best=k;
 return best;
}
template<int Size> static void score(const float (&m)[K][Size],const float* x,float* out){
 for(int k=0;k<K;k++){
  float v=0;
  for(int j=0;j<Size;j++)v+=m[k][j]*x[j];
  out[k]=v;
 }
}
struct Tape{float x[D],z[R],s[K];};
static void forward(const Input &p,Tape &t){
 for(int j=0;j<D;j++){
  float w=j<576?.78f:j<1872?.58f:j<1878?.28f:j<3030?.89f:j<3035?.18f:.91f;
  if(mode==NoScores&&((j>=1872&&j<1878)||(j>=3030&&j<3035)))w=0;
  t.x[j]=w*p.v[j];
 }
 for(int r=0;r<R;r++){
  float s=0;
  for(int j=0;j<G;j++)s+=model.a[r][j]*p.gate[j];
  t.z[r]=s;
  for(int j=0;j<H;j++)t.x[j]+=model.b[j][r]*s;
 }
 score(model.head,t.x,t.s);
}
static void step(const Input &p,int y,float rate){
 Tape t;forward(p,t);
 int q=top(t.s,p.slot,y);
 // A larger margin for mistakes that cross the authorization boundary.
 const bool unsafe=y<4&&(y%2!=q%2);
 float gap=(unsafe?1.3f:1.f)-t.s[y]+t.s[q];
 if(gap<=0)return;
 float norm=0;
 for(float v:t.x)norm+=v*v;
 float f=rate*gap/(.2f+2*norm);
 float dh[H];
 for(int j=0;j<H;j++)dh[j]=f*(model.head[y][j]-model.head[q][j]);
 for(int j=0;j<D;j++){
  float d=f*t.x[j];model.head[y][j]+=d;model.head[q][j]-=d;
 }
 if(mode==Fixed)return;
 for(int r=0;r<R;r++){
  float grad=0;
  for(int j=0;j<H;j++){
   grad+=dh[j]*model.b[j][r];model.b[j][r]+=dh[j]*t.z[r];
  }
  for(int j=0;j<G;j++)model.a[r][j]+=grad*p.gate[j];
 }
}
static bool fitReader(){
 u32 seed=59;
 for(auto &row:model.a)for(float &v:row){
  seed=1664525u*seed+1013904223u;v=(int(seed>>16)-32768)*.0000035f;
 }
 int n=mode==Old?288:N;
 for(int i=0;i<n;i++)if(!valid(training.label[i],training.x[i].slot))return false;
 for(int e=0;e<12;e++)for(int j=0;j<n;j++){
  int i=(j*73+e*19)%n;
  step(training.x[i],training.label[i],.82f/(1+.05f*e));
 }
 return true;
}
static bool fitWords(const Text (&rows)[M]){
 float average[K][C]{};
 for(int e=0;e<16;e++){
  for(int j=0;j<M;j++){
   const Text &p=rows[(j*31+13*e)%M];int y=p.label;
   if(y<0||y>=K)return false;
   float s[K];score(model.words,p.features,s);
   int rival=top(s,y>=4,y);
   if(s[y]-s[rival]<.68f)for(int i=0;i<C;i++){
    float v=.33f*p.features[i];
    model.words[y][i]+=v;model.words[rival][i]-=v;
   }
  }
  for(int k=0;k<K;k++)for(int i=0;i<C;i++)average[k][i]+=model.words[k][i];
 }
 for(int k=0;k<K;k++)for(int i=0;i<C;i++)model.words[k][i]=average[k][i]/16;
 return true;
}
static bool fitLetters(const Text (&rows)[M]){
 for(const auto &p:rows){
  if(p.label<0||p.label>=K)return false;
  for(int j=0;j<C;j++)model.letters[p.label][j]+=p.features[j];
 }
 // Rescale each prototype to unit norm using deterministic square roots.
 for(auto &v:model.letters){
  float n=0;for(float x:v)n+=x*x;
  if(!(n>0))return false;
  float r=__builtin_sqrtf(n);
  for(float &x:v)x/=r;
 }
 return true;
}
static bool train(){return fitReader()&&fitWords(training.words)&&fitLetters(training.letters);}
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
 mode=!strcmp(argv[1],"fixed")?Fixed:!strcmp(argv[1],"old")?Old:!strcmp(argv[1],"noscores")?NoScores:Full;
 if(!strcmp(argv[2],"predict")){
  if(fread(&model,sizeof(model),1,stdin)!=1)return 1;
  Input p;
  while(fread(&p,sizeof(p),1,stdin)){
   if(p.slot<0||p.slot>1)return 3;
   float a[C],b[C],w[K],c[K];Tape t;
   if(!fread(a,sizeof(a),1,stdin)||!fread(b,sizeof(b),1,stdin))return 4;
   forward(p,t);score(model.words,a,w);score(model.letters,b,c);
   int result[3]={top(t.s,p.slot),top(w,p.slot),top(c,p.slot)};
   if(fwrite(result,4,3,stdout)!=3)return 5;
  }
  return ferror(stdin)?6:0;
 }
 if(fread(&training,sizeof(training),1,stdin)!=1||getchar()!=EOF)return 1;
 if(!train())return 2;
 return fwrite(&model,sizeof(model),1,stdout)==1?0:1;
}
#endif
