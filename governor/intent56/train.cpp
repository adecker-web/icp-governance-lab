// Fit a residual branch from pooled final FF gates and a typed semantic map.
// Only checkpoint() is callable after initialization. No financial actions.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#include <cstring>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int N=192,Base=128,H=576,G=1536,V=512,D=H+V+512,R=4,K=16;
struct Input{int type;float gate[G],hidden[H],words[V];u8 votes[64];};
struct Witness{int prior,cell;};
struct Batch{Input x[N];int y[N];Witness log[2][N-Base];};
struct Model{float a[R][G],b[H][R],w[K][D];};
static_assert(sizeof(Input)==10564 && sizeof(Model)==136192 && sizeof(Batch)==2030080);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
enum Mode{Full,Flat,Unpaired,Frozen,NoLessons,Lexical};
static Mode mode=Full;
static int lo(int type){return type==0?0:type==1?8:10;}
static int hi(int type){return type==0?8:type==1?10:16;}
static int signature(int y){return y<8?1<<y:y<10?9-y:y-9;}
static int first(int a,int b){
 int d=signature(a)^signature(b);
 for(int j=0;j<8;j++)if((d>>j)&1)return j;
 return -1;
}
struct Vec{float x[K];};
static Vec proto[K];
static void positions(){
 // Axes are local to the grammar slot. Prefixes trace the supplied hierarchy.
 constexpr int group[]={0,1,0,2,1,2}; // upper, exact, lower families
 for(int k=0;k<K;k++){
  auto q=proto[k].x;
  if(k<8){q[k]=.52f;q[8+k/2]=.32f;q[12+(k<4?0:k<6?1:2)]=.18f;q[15]=.08f;}
  else if(k<10){q[k-8]=.53f;q[15]=.18f;}
  else{q[k-10]=.52f;q[8+group[k-10]]=.32f;q[15]=.18f;}
 }
}
static float norm2(const Vec &u){float s=0;for(float a:u.x)s+=a*a;return s;}
struct Tape{float z[R],v[D],inv;Vec p;};
static int read(const Input &in,Tape &t,float *loss){
 for(int r=0;r<R;r++){
  float a=0;
  for(int j=0;j<G;j++)a+=model.a[r][j]*in.gate[j];
  t.z[r]=a;
 }
 for(int i=0;i<H;i++){
  float v=.83f*in.hidden[i];
  for(int r=0;r<R;r++)v+=model.b[i][r]*t.z[r];
  t.v[i]=mode==Lexical?0.f:v;
 }
 for(int i=0;i<V;i++)t.v[H+i]=in.words[i];
 for(int i=0;i<512;i++)t.v[H+V+i]=mode==Lexical?0.f:(in.votes[i/8]>>(i%8))&1?.009f:-.009f;
 for(int j=0;j<K;j++){
  float v=0;
  for(int i=0;i<D;i++)v+=model.w[j][i]*t.v[i];
  t.p.x[j]=v;
 }
 t.inv=1.f/__builtin_sqrtf(1.f+norm2(t.p));
 for(float &v:t.p.x)v*=t.inv;
 const float a=1.f-norm2(t.p);
 int best=lo(in.type);
 for(int k=best;k<hi(in.type);k++){
  float v=0;
  for(int j=0;j<K;j++){float d=t.p.x[j]-proto[k].x[j];v+=d*d;}
  // (cosh of Poincare distance - 1) / 2 or squared Euclidean distance
  loss[k]=mode==Flat?v:v/(a*(1.f-norm2(proto[k])));
  if(loss[k]<loss[best])best=k;
 }
 return best;
}
static void update(int n,int peer,float rate){
 auto &x=training.x[n];
 int y=training.y[n];
 Tape t;float loss[K];read(x,t,loss);
 int rival=lo(x.type)+(y==lo(x.type));
 for(int k=lo(x.type);k<hi(x.type);k++)if(k!=y&&loss[k]<loss[rival])rival=k;
 Vec g{};
 float a=1.f-norm2(t.p);
 auto grad=[&](int k,float weight){
  float b=1.f-norm2(proto[k]);
  for(int j=0;j<K;j++){
   float p=t.p.x[j],d=p-proto[k].x[j];
   g.x[j]+=2.f*weight*(mode==Flat?d:(d+loss[k]*b*p)/(a*b));
  }
 };
 grad(y,1.f);
 if(mode!=Unpaired){
  // Margin against the closest different reading, plus stop-gradient alignment
  // with a different, already admitted paraphrase of the target.
  if(loss[rival]-loss[y]<.42f){grad(y,.32f);grad(rival,-.32f);}
  Tape same;read(training.x[peer],same,loss);
  for(int j=0;j<K;j++)g.x[j]+=.32f*(t.p.x[j]-same.p.x[j]);
 }
 float dot=0;
 for(int j=0;j<K;j++)dot+=t.p.x[j]*g.x[j];
 for(int j=0;j<K;j++)g.x[j]=(g.x[j]-dot*t.p.x[j])*t.inv;
 float s=norm2(g);
 if(s>4.f)rate*=2.f/__builtin_sqrtf(s);
 float dh[H]{};
 for(int j=0;j<K;j++){
  float u=rate*g.x[j];
  for(int i=0;i<H;i++)dh[i]+=u*model.w[j][i];
  for(int i=0;i<D;i++)model.w[j][i]-=u*t.v[i];
 }
 if(mode==Frozen||mode==Lexical)return;
 for(int r=0;r<R;r++){
  float dz=0;
  for(int i=0;i<H;i++){
   dz+=model.b[i][r]*dh[i];model.b[i][r]-=dh[i]*t.z[r];
  }
  for(int j=0;j<G;j++)model.a[r][j]-=dz*x.gate[j];
 }
}
static bool valid(int y,int type){return type>=0&&type<3&&y>=lo(type)&&y<hi(type);}
static bool train(int stop=2){
 positions();u32 seed=56;
 for(auto &row:model.a)for(float &v:row){
  seed=1664525u*seed+1013904223u;
  v=(int(seed>>16)-32768)*.000003f;
 }
 bool include[N]{};
 int baseCount[K]{};for(int i=0;i<N;i++){
  if(!valid(training.y[i],training.x[i].type))return false;
  include[i]=i<Base;if(i<Base)baseCount[training.y[i]]++;
 }
 for(int n:baseCount)if(n!=8)return false;
 for(int round=0;round<=stop;round++){
  if(round)for(int i=Base;i<N;i++){
   auto w=training.log[round-1][i-Base];
   auto &x=training.x[i];Tape t;float loss[K];
   if(!valid(w.prior,x.type)||w.cell!=first(w.prior,training.y[i]))return false;
   // Native controls replay exactly the full arm's admissions.
   if(mode==Full&&read(x,t,loss)!=w.prior)return false;
   if(mode!=NoLessons&&w.cell>=0)include[i]=true;
  }
  for(int e=0;e<(round?4:8);e++){
   for(int j=0;j<N;j++){
    int i=(j*73+31*e+17*round)%N;
    if(!include[i])continue;
    int p=(i+1+e*13)%N;
    while(p==i||!include[p]||training.y[i]!=training.y[p]){
     p=(p+1)%N;if(p==i)p=(p+1)%N;
    }
    update(i,p,.082f/(1.f+.1f*e+.35f*round));
   }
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
int main(int argc,char** argv){
 if(argc!=3)return 1;
 if(!strcmp(argv[1],"predict")){
  positions();mode=!strcmp(argv[2],"flat")?Flat:!strcmp(argv[2],"lexical")?Lexical:Full;
  if(fread(&model,sizeof(model),1,stdin)!=1)return 2;
  Input x;
  while(fread(&x,sizeof(x),1,stdin)){
   if(x.type<0||x.type>2)return 3;
   float loss[K];Tape t;int k=read(x,t,loss);
   if(!(loss[k]>=0&&loss[k]<1.e6f))return 4;
   if(fwrite(&k,4,1,stdout)!=1)return 5;
  }
  return ferror(stdin)?6:0;
 }
 mode=!strcmp(argv[1],"flat")?Flat:!strcmp(argv[1],"unpaired")?Unpaired:!strcmp(argv[1],"frozen")?Frozen:!strcmp(argv[1],"noLessons")?NoLessons:!strcmp(argv[1],"lexical")?Lexical:Full;
 if(fread(&training,sizeof(training),1,stdin)!=1||getc(stdin)!=EOF)return 1;
 int n=argv[2][0]-'0';
 if(n<0||n>2||!train(n))return 2;
 return fwrite(&model,sizeof(model),1,stdout)==1?0:3;
}
#endif
