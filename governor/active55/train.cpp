// Query-only training canister. Its only supervision consists of 24 answer logs.
// Verify acquisition order and decode every log before taking a margin step.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#endif
using u8=uint8_t;
using u32=uint32_t;
constexpr int N=72,R=24,K=6;
struct Proof {int row,n,stream[6];};
struct Batch {int votes[N][4],similarity[N][N]; Proof logs[R];};
struct Model {int weights[N][K],index[R],labels[R],costs[R];};
static_assert(sizeof(Batch)==22656 && sizeof(Model)==2016);
static Model model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
static int decode(const Proof &p){
 if(p.n<1||p.n>6)return 0;
 int result=0;
 for(int law=1;law<=6;law++){
  int bad=0;
  for(int i=0;i<p.n;i++){
   const int x=p.stream[i];
   if(x<0||x>5)return 0;
   bad+=((law>>(x/2))&1)!=(x&1);
  }
  if(bad<=1){
   if(result)return 0;
   result=law;
  }
 }
 return result;
}
static void scores(int i,int n,int *s){
 for(int j=0;j<6;j++)s[j]=0;
 for(int j=0;j<4;j++)s[training.votes[i][j]-1]+=(j==3?3000:1000);
 for(int r=0;r<n;r++){
  int k=model.index[r];
  for(int j=0;j<6;j++)s[j]+=training.similarity[i][k]*model.weights[k][j];
 }
}
static int best(const int *s,int omit=-1){
 int b=-1;
 for(int j=0;j<6;j++)if(j!=omit&&(b<0||s[j]>s[b]))b=j;
 return b;
}
static int selectRow(int n){
 int which=-1,priority=-1;
 for(int i=0;i<N;i++){
  int near=0,s[6];bool seen=false;
  for(int j=0;j<n;j++){
   const int k=model.index[j],v=training.similarity[i][k];
   if(k==i)seen=true;
   if(v>near)near=v;
  }
  if(seen)continue;
  scores(i,n,s);
  int m=best(s),gap=s[m]-s[best(s,m)];
  int rank=(9000-(gap>8000?8000:gap))*(2000-near);
  if(rank>priority){priority=rank;which=i;}
 }
 return which;
}
static bool train(){
 for(int i=0;i<N;i++){
  for(int v:training.votes[i])if(v<1||v>6)return false;
  for(int v:training.similarity[i])if(v<0||v>1000)return false;
  if(training.similarity[i][i]!=1000)return false;
 }
 for(int n=0;n<R;n++){
  const Proof &p=training.logs[n];
  const int label=decode(p);
  if(!label||selectRow(n)!=p.row)return false;
  model.index[n]=p.row;model.labels[n]=label;model.costs[n]=p.n;
  for(int epoch=0;epoch<3;epoch++)for(int r=0;r<=n;r++){
   int i=model.index[r],y=model.labels[r]-1,s[6];
   scores(i,n+1,s);
   int z=best(s,y),gap=8000-s[y]+s[z];
   if(gap>0){
    if(gap>2000000)return false;
    int step=(gap+1999)/2000;
    model.weights[i][y]+=step;model.weights[i][z]-=step;
    for(int v:model.weights[i])if(v>1000||v< -1000)return false;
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
int main(){
 if(fread(&training,sizeof(training),1,stdin)!=1||getc(stdin)!=EOF)return 1;
 if(!train())return 2;
 return fwrite(&model,sizeof(model),1,stdout)==1?0:3;
}
#endif
