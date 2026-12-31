// Train a replacement reader on consequences. No direct reference labels in Batch.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#include <cstring>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int N=288,D=5601,K=6;
struct Input{int slot;float v[D];};
struct Lesson{int count,replies[8],neighbors[12];};
struct Batch{Input x[N];Lesson lessons[N];};
struct Model{float head[K][D];};
static_assert(sizeof(Input)==22408&&sizeof(Batch)==6477696&&sizeof(Model)==134424);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
enum Mode{Full,Plain,WithScores,Old,NoSpans,SpansOnly};
static Mode mode=Full;
static Input xs[N];
static int labels[N],focus[N];
static int recover(int slot,const Lesson& q){
 if(slot<0||slot>1||q.count<3||q.count>(slot?5:8))return -1;
 const int states[K]={1,2,5,8,1,0};
 const int lo=slot?4:0,hi=slot?6:4;
 int misses[K]{};
 for(int i=0;i<8;i++){
  const int r=q.replies[i];
  if(i>=q.count){if(r!=-1)return -1;continue;}
  if(r<0||r>=(slot?2:8))return -1;
  int bits=0;
  for(int k=lo;k<hi;k++)if(misses[k]<=2){
   int bit=states[k]>>(r/2)&1;
   bits|=1<<bit;misses[k]+=bit!=(r&1);
  }
  if(bits!=3)return -1; // Extra or non-separating question.
 }
 int y=-1;
 for(int k=lo;k<hi;k++)if(misses[k]<=2){
  if(y!=-1||misses[k]!=2)return -1;
  y=k;
 }
 return y;
}
static int top(const float *s,int slot,int omit=-1){
 int best=-1;
 for(int k=slot?4:0;k<(slot?6:4);k++)if(k!=omit&&(best<0||s[k]>s[best]))best=k;
 return best;
}
static void transform(const Input& p,Input& v){
 v.slot=p.slot;
 for(int j=0;j<D;j++){
  bool scores=(j>=1872&&j<1878)||(j>=3030&&j<3035)||(j>=3547&&j<3553);
  float a=scores?(mode==WithScores?.18f:0.f):j<576?.7f:j<1872?.65f:j<3030?1.f:j<3553?.6f:1.45f;
  if((mode==NoSpans&&j>=3553)||(mode==SpansOnly&&j<3553))a=0;
  v.v[j]=p.v[j]*a;
 }
}
static void score(const Input& x,float *s){
 for(int k=x.slot?4:0;k<(x.slot?6:4);k++){
  float a=0;
  for(int j=0;j<D;j++)a+=model.head[k][j]*x.v[j];
  s[k]=a;
 }
}
static void update(const float* v,int y,int q,float gap,float rate){
 if(gap<=0)return;
 float norm=0;
 for(int j=0;j<D;j++)norm+=v[j]*v[j];
 float step=rate*gap/(.1f+2*norm);
 for(int j=0;j<D;j++){
  float d=step*v[j];model.head[y][j]+=d;model.head[q][j]-=d;
 }
}
static void adjust(int i,float rate){
 const Input& x=xs[i];
 float s[K];score(x,s);
 int y=labels[i],q=top(s,x.slot,y);
 update(x.v,y,q,(y<4&&y%2!=q%2?1.35f:1.f)-s[y]+s[q],rate);
}
// Pull near-identical expressions with different witnessed effects apart.
static void compare(int i,int k,float rate){
 int y=labels[i],q=labels[k];
 float diff[D],gap=2.5f;
 for(int j=0;j<D;j++){
  diff[j]=xs[i].v[j]-xs[k].v[j];
  gap-=(model.head[y][j]-model.head[q][j])*diff[j];
 }
 update(diff,y,q,gap,rate);
}
static bool train(){
 const int n=mode==Old?192:N;
 int errors=0;
 for(int i=0;i<n;i++){
  const auto &x=training.x[i];const auto &q=training.lessons[i];
  labels[i]=recover(x.slot,q);
  if(labels[i]<0)return false;
  for(int k:q.neighbors)if(k<0||k>=N||k==i||training.x[k].slot!=x.slot)return false;
  transform(x,xs[i]);
  // Phase 59 only selects the first counterexamples. Score coordinates
  // are masked at both fit and inference in the declared model.
  focus[i]=top(x.v+3547,x.slot)!=labels[i];errors+=focus[i];
 }
#ifndef __wasm__
 fprintf(stderr,"initial %d",errors);
#endif
 for(int e=0;e<10;e++){
  float rate=.88f/(1+.05f*e);
  for(int i=0;i<n;i++)if(focus[i])adjust(i,rate);
  for(int j=0;j<n;j++){
   int i=(j*73+e*19)%n;
   if(mode!=Plain){
    for(int k:training.lessons[i].neighbors)if(k<n&&labels[k]!=labels[i]){
     compare(i,k,rate*.7f);break;
    }
   }
   adjust(i,rate);
  }
  errors=0;
  for(int i=0;i<n;i++){
   float s[K];score(xs[i],s);
   focus[i]=top(s,xs[i].slot)!=labels[i];errors+=focus[i];
  }
#ifndef __wasm__
  fprintf(stderr," %d",errors);
#endif
 }
#ifndef __wasm__
 fprintf(stderr,"\n");
#endif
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
 if(!strcmp(argv[1],"plain"))mode=Plain;
 else if(!strcmp(argv[1],"withScores"))mode=WithScores;
 else if(!strcmp(argv[1],"old"))mode=Old;
 else if(!strcmp(argv[1],"noSpans"))mode=NoSpans;
 else if(!strcmp(argv[1],"spansOnly"))mode=SpansOnly;
 else if(strcmp(argv[1],"native"))return 1;
 if(!strcmp(argv[2],"predict")){
  if(fread(&model,sizeof(model),1,stdin)!=1)return 1;
  Input p,x;
  while(fread(&p,sizeof(p),1,stdin)){
   if(p.slot<0||p.slot>1)return 3;
   transform(p,x);
   float s[K];score(x,s);int k=top(s,p.slot);
   if(fwrite(&k,4,1,stdout)!=1)return 4;
  }
  return ferror(stdin)?5:0;
 }
 if(strcmp(argv[2],"train")||fread(&training,sizeof(training),1,stdin)!=1||getchar()!=EOF)return 1;
 if(!train())return 2;
 return fwrite(&model,sizeof(model),1,stdout)==1?0:1;
}
#endif
