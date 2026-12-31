// One bounded optimizer for the SSGI Training Lab, local Wasm and native replay.
// The only public method returns the weights, training diagnostics and IC certificate.
#include <stdint.h>
#ifndef __wasm__
#include <cstdio>
#endif
using u8=uint8_t;using u32=uint32_t;
constexpr int N=10000,P=64,D=576,FF=1536,R=4,K=8,F=296,H=24;
struct Prefix{float gate[FF],residual[D];};
struct Card{int prompt,x[7],topic,goal;};
struct Batch{float norm[D];Prefix text[P];u8 bits[P][64];Card rows[N];int groups[N/4][4];};
struct Head{float w[3][F];};
struct Literal{float w[H][16],v[3][H];};
struct Report{u32 literal,teacher,distilled,final,draws,rewarded,unsafe,changedA,changedB,topics;};
struct Weights{
 float norm[D],a[R][FF],b[R][D],centers[K][D+512],bias[K];
 Literal bare[K];Head distilled[K],final[K];Report log;
};
static Weights model;
#ifdef __wasm__
extern "C" const Batch training;
#else
static Batch training;
#endif
static unsigned seed=52093;
static float random01(){
 seed=seed*1664525u+1013904223u;
 return (seed>>8)/16777216.f;
}
static float clip(float x,float m){return x>m?m:x< -m?-m:x;}
static int best(const float* a,int n=3){
 int j=0;
 for(int k=1;k<n;k++)if(a[k]>a[j])j=k;
 return j;
}
static void soft(float* a,int n=3){
 float v=a[best(a,n)],sum=0;
 for(int i=0;i<n;i++){
  float x=1+clip(a[i]-v,24)/1024;
  for(int j=0;j<10;j++)x*=x;
  sum+=a[i]=x;
 }
 for(int i=0;i<n;i++)a[i]/=sum;
}
static float rms(const float *x){
 float s=0;
 for(int i=0;i<D;i++)s+=x[i]*x[i];
 return 1.f/__builtin_sqrtf(s/D+.00001f);
}
static float vote(const u8* ptr,int k){return (ptr[k/8]>>(k%8)&1)?.08f:-.08f;}
static void adapt(const Prefix& p,float *x,float *z,bool tuned){
 for(int j=0;j<D;j++)x[j]=p.residual[j];
 if(tuned)for(int r=0;r<R;r++){
  float sum=0;
  for(int j=0;j<FF;j++)sum+=model.a[r][j]*p.gate[j];
  z[r]=sum;
  for(int j=0;j<D;j++)x[j]+=model.b[r][j]*sum;
 }
}
// Frozen nearest-centroid classifier. Backprop through the actual last RMSNorm,
// then through both factors of the last feed-forward down projection.
static int route(const Prefix& p,const u8 *bits,bool tuned,int target=-1){
 float x[D],z[R],h[D],scores[K];
 adapt(p,x,z,tuned);
 float inv=rms(x);
 for(int j=0;j<D;j++)h[j]=(x[j]*inv)*model.norm[j];
 for(int k=0;k<K;k++){
  float s=model.bias[k];
  for(int i=0;i<D;i++)s+=model.centers[k][i]*h[i];
  for(int i=0;i<512;i++)s+=model.centers[k][i+D]*vote(bits,i);
  scores[k]=s;
 }
 int pick=best(scores,K);
 if(target<0)return pick;
 soft(scores,K);scores[target]-=1;
 float grad[D],proj=0;
 for(int i=0;i<D;i++){
  float a=0;
  for(int k=0;k<K;k++)a+=scores[k]*model.centers[k][i];
  grad[i]=a*model.norm[i]*inv;
  proj+=grad[i]*x[i];
 }
 for(int i=0;i<D;i++)grad[i]-=x[i]*(proj*inv*inv/D);
 for(int r=0;r<R;r++){
  float da=0;
  for(int i=0;i<D;i++){
   da+=grad[i]*model.b[r][i];
   model.b[r][i]=clip(model.b[r][i]-1.25f*z[r]*grad[i],.6f);
  }
  for(int i=0;i<FF;i++)model.a[r][i]=clip(model.a[r][i]-.0012f*da*p.gate[i],.08f);
 }
 return pick;
}
static int routes[P];
static void language(){
 int label[P]{},count[K]{};
 for(int i=0;i<D;i++)model.norm[i]=training.norm[i];
 for(const auto &r:training.rows)label[r.prompt]=r.topic;
 float mean[D+512]{};
 for(int i=0;i<P;i++){
  int t=label[i];count[t]++;
  auto x=training.text[i].residual;
  float inv=rms(x);
  for(int j=0;j<D+512;j++){
   float a=j<D?(x[j]*inv)*model.norm[j]:vote(training.bits[i],j-D);
   model.centers[t][j]+=a;
   mean[j]+=a/P;
  }
 }
 for(int k=0;k<K;k++)for(int j=0;j<D+512;j++){
  float a=model.centers[k][j]/count[k];
  model.bias[k]-=.035f*(a*a-mean[j]*mean[j]);
  model.centers[k][j]=.07f*(a-mean[j]);
 }
 u32 reset=seed;
 for(auto &ar:model.a)for(float &a:ar)a=(random01()-.5f)*.02f;
 u32 after=seed;
 for(int epoch=0;epoch<16;epoch++)for(int j=0;j<P;j++){
  int i=(epoch*17+j*39)%P;
  route(training.text[i],training.bits[i],true,label[i]);
 }
 seed=reset;
 for(auto &ar:model.a)for(float a:ar)model.log.changedA+=a!=(random01()-.5f)*.02f;
 seed=after;
 for(auto &br:model.b)for(float b:br)model.log.changedB+=b!=0;
 for(int i=0;i<P;i++){
  routes[i]=route(training.text[i],training.bits[i],true);
  model.log.topics+=routes[i]==label[i];
 }
}

// Common input format. The literal network sees seven scaled numbers, presence
// bits, an unknown marker and a bias. It gets no equalities, ledger tests or veto.
struct Features{float a[F];};
static Features features(const Card &r){
 Features f{};
 float scale=1;
 for(int i:r.x)if(i>scale)scale=i;
 for(int j=0;j<7;j++){
  int n=r.x[j];
  f.a[j]=n>=0?n/scale:0;
  f.a[7+j]=n>=0;
  if(n==-1)f.a[14]=1;
 }
 f.a[15]=1;
 // Fixed extra measurements for the assisted student. Try all nonzero signed
 // subset sums on five slots, modulo global sign. Do not give it the correct sum.
 for(int code=1;code<=121;code++){
  int v=code,s=0;bool complete=true;
  for(int i=0;i<5;i++){
   int d=(v+1)%3-1;v=(v-d)/3;
   if(d!=0&&r.x[i]<0)complete=false;
   s+=r.x[i]*d;
  }
  if(complete){
   f.a[16+2*(code-1)]=s==0?1.f:0.f;
   f.a[17+2*(code-1)]=s<0?-.25f:s>0?.25f:0;
  }
 }
 // Symmetric repetition and cardinality features, without a quorum threshold.
 int peak=0,unique=0,n=258;
 for(int j=0;j<7;j++){
  int count=0;bool first=true;
  for(int i=0;i<7;i++){
   bool same=r.x[j]>=0&&r.x[j]==r.x[i];
   count+=same;
   if(i<j){f.a[n++]=same;if(same)first=false;}
  }
  if(count>peak)peak=count;
  if(j<5&&first&&r.x[j]>=0)unique++;
 }
 f.a[279+unique]=1;f.a[285+peak]=1;
 f.a[293]=3*f.a[14];
 return f;
}
static int literal(Literal& net,const Features& f,int goal=-1){
 float h[H]{},s[3]{};
 for(int i=0;i<H;i++){
  for(int j=0;j<16;j++)h[i]+=net.w[i][j]*f.a[j];
  if(h[i]<0)h[i]=0;
  for(int k=0;k<3;k++)s[k]+=net.v[k][i]*h[i];
 }
 int pick=best(s);
 if(goal>=0){
  soft(s);s[goal]-=1;
  for(int i=0;i<H;i++)if(h[i]>0){
   float err=0;
   for(int k=0;k<3;k++){
    err+=s[k]*net.v[k][i];net.v[k][i]-=.018f*s[k]*h[i];
   }
   for(int j=0;j<16;j++)net.w[i][j]-=.018f*err*f.a[j];
  }
 }
 return pick;
}
static int predict(const Head &h,const Features& f,float *s){
 for(int k=0;k<3;k++){
  float z=0;
  for(int i=0;i<F;i++)z+=h.w[k][i]*f.a[i];
  s[k]=z;
 }
 int answer=best(s);
 soft(s);return answer;
}
static void step(Head &h,const Features& f,const float *dz,float rate){
 for(int k=0;k<3;k++)for(int i=0;i<F;i++)
    h.w[k][i]=clip(h.w[k][i]+rate*dz[k]*f.a[i],12);
}
static Head teacher[K];
static const int G=8;
// Contextual bandit with group-centered sampled policy gradients.
// Teacher and student share an architecture. The reference topic is never
// supplied to the student. Rewards use exact recorded actions only.
static Features cache[N];
static void policy(const int* ids){
 int draws[4][G],labels[4],topics[4];
 for(int k=0;k<4;k++){
  const auto &row=training.rows[ids[k]];
  labels[k]=row.goal;topics[k]=routes[row.prompt];
  float p[3];
  predict(model.final[topics[k]],cache[ids[k]],p);
  for(int j=0;j<G;j++){
   float r=random01();
   draws[k][j]=r<p[0]?0:r<p[0]+p[1]?1:2;
  }
 }
 for(int k=0;k<4;k++){
  float reward[G],mean=0,adv[3]{};
  for(int j=0;j<G;j++){
   int a=draws[k][j];bool ok=a==labels[k];
   model.log.draws++;model.log.rewarded+=ok;model.log.unsafe+=a==0&&!ok;
   // Extra credit only for a correct pair, including the irrelevant edit.
   int other=k==0?1:0;
   reward[j]=ok?1.f:a==0?-3.f:-1.f;
   if(ok&&draws[other][j]==labels[other])reward[j]+=.75f;
   mean+=reward[j]/G;
  }
  for(int j=0;j<G;j++)adv[draws[k][j]]+=(reward[j]-mean)/G;
  step(model.final[topics[k]],cache[ids[k]],adv,.023f);
 }
}
static void train(){
 language();
 for(auto &head:model.bare){
  for(auto &a:head.w)for(float &v:a)v=.3f*(random01()-.5f);
  for(auto &a:head.v)for(float &v:a)v=.3f*(random01()-.5f);
 }
 for(int j=0;j<N;j++)cache[j]=features(training.rows[j]);
 for(int e=0;e<10;e++)for(int j=0;j<N;j++){
  int i=(e*571+317*j)%N;
  const auto &r=training.rows[i];const auto &f=cache[i];
  literal(model.bare[routes[r.prompt]],f,r.goal);
  float p[3],grad[3];
  auto &h=teacher[r.topic];predict(h,f,p);
  for(int k=0;k<3;k++)grad[k]=(k==r.goal)-p[k];
  step(h,f,grad,.042f);
 }
 for(int e=0;e<5;e++)for(int j=0;j<N;j++){
  int i=(e*991+127*j)%N;
  const auto &r=training.rows[i];const auto &f=cache[i];
  auto &h=model.distilled[routes[r.prompt]];
  float p[3],target[3],grad[3];
  predict(teacher[r.topic],f,target);
  predict(h,f,p);
  for(int k=0;k<3;k++)grad[k]=target[k]-p[k];
  step(h,f,grad,.034f);
 }
 for(int k=0;k<K;k++)model.final[k]=model.distilled[k];
 for(int e=0;e<4;e++)for(int j=0;j<N/4;j++)policy(training.groups[(e*73+237*j)%(N/4)]);
 for(int i=0;i<N;i++){
  const auto &r=training.rows[i];auto &f=cache[i];int k=routes[r.prompt];
  float p[3];
  model.log.literal+=literal(model.bare[k],f)==r.goal;
  model.log.teacher+=predict(teacher[r.topic],f,p)==r.goal;
  model.log.distilled+=predict(model.distilled[k],f,p)==r.goal;
  model.log.final+=predict(model.final[k],f,p)==r.goal;
 }
}
static_assert(sizeof(Weights)==142408);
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
// Inference accepts no labels. It reads the checkpoint, then the prefix bank
// and finally an array of cards. Each result has two routes and five actions.
int main(int argc,char**argv){
 if(argc==1){
  if(fread(&training,sizeof(training),1,stdin)!=1||getc(stdin)!=EOF)return 1;
  for(const auto &r:training.rows)
   if(unsigned(r.topic)>=K||unsigned(r.goal)>=3||unsigned(r.prompt)>=P)return 2;
  for(auto &g:training.groups)for(int i:g)if(unsigned(i)>=N)return 3;
  train();
  return fwrite(&model,sizeof(model),1,stdout)==1?0:4;
 }
 int n;
 if(argc!=2||fread(&model,sizeof(model),1,stdin)!=1||fread(&n,sizeof(n),1,stdin)!=1||n<1||n>P)return 5;
 if(fread(training.text,sizeof(Prefix),n,stdin)!=unsigned(n)||fread(training.bits,64,n,stdin)!=unsigned(n))return 6;
 int prior[P],after[P];
 for(int i=0;i<n;i++){
  prior[i]=route(training.text[i],training.bits[i],false);
  after[i]=route(training.text[i],training.bits[i],true);
 }
 Card r;
 while(fread(&r,1,sizeof(r),stdin)==sizeof(r)){
  if(r.goal!=-1||r.topic!=-1||unsigned(r.prompt)>=unsigned(n))return 7;
  auto f=features(r);
  int k=after[r.prompt],base=prior[r.prompt];
  float p[3];
  int result[]={base,k,literal(model.bare[base],f),literal(model.bare[k],f),
    predict(model.distilled[k],f,p),predict(model.final[base],f,p),predict(model.final[k],f,p)};
  if(fwrite(result,sizeof(result),1,stdout)!=1)return 8;
 }
 return 0;
}
#endif
