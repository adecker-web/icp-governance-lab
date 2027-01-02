// Rank-four update to six rows of the tied output projection. This test
// module has no network, clock, random host calls or IC update methods.
using u32=unsigned;
using byte=unsigned char;
constexpr int D=576,K=6,R=4,N=27,E=32;
struct Example {float h[D];u32 role;};
struct Weights {float a[R][D],b[K][R];};
struct Checkpoint {u32 cursor;Weights w;};
static_assert(sizeof(Weights)==2328*4 && sizeof(Example)==2308);
static struct Data {byte table[3888];Example fit[N];} data;
static Checkpoint state;
static float avg[D],input[D],output[K];
static bool eight=false;
#ifdef __wasm__
#define API(n) extern "C" __attribute__((export_name(#n)))
#else
#define API(n) extern "C"
#endif
// Same four reduction lanes and evaluation order on all targets.
using V=float __attribute__((vector_size(16)));
static V load(const float* p){V v;__builtin_memcpy(&v,p,sizeof v);return v;}
static float reduce(V v){return (v[0]+v[1])+(v[2]+v[3]);}
static float base(int k,const float* h){
 V sum={};const int stride=eight?36:20;
 const byte* p=data.table+(k*(D/32))*stride;
 for(int i=0;i<D;i+=32,p+=stride){
  float scale;__builtin_memcpy(&scale,p,4);
  const byte* q=p+4;
  for(int j=0;j<32;j+=4){
   V v;
   for(int t=0;t<4;t++){
    int u=j+t;
    int code=eight?int((signed char)q[u]):int((q[u%16]>>(u>=16?4:0))&15)-8;
    v[t]=float(code);
   }
   sum+=load(h+i+j)*(v*scale);
  }
 }
 return reduce(sum)*0.25f;
}
static void predict(const float *h,float *z){
 for(int r=0;r<R;r++){
  V v={};
  for(int i=0;i<D;i+=4)v+=load(state.w.a[r]+i)*((load(h+i)-load(avg+i))*0.0625f);
  z[r]=reduce(v);
 }
 for(int k=0;k<K;k++)output[k]=base(k,h)+reduce(load(state.w.b[k])*load(z));
}
API(buffer) Data* buffer(){return &data;}
API(bytes) u32 bytes(){return sizeof data;}
API(checkpoint) Checkpoint* checkpoint(){return &state;}
API(size) u32 size(){return sizeof state;}
API(probe) float* probe(){return input;}
API(scores) float* scores(){float z[R];predict(input,z);return output;}
API(start) int start(u32 bits){
 if(bits!=4&&bits!=8)return 0;
 eight=bits==8;state.cursor=0;
 for(int i=0;i<D;i++){
  float v=0;
  for(auto &s:data.fit){
   if(s.role<1||s.role>K)return 0;
   v+=s.h[i];
  }
  avg[i]=v/N;
 }
 u32 rand=1701;
 for(auto &a:state.w.a)for(float &v:a){
  rand=1664525u*rand+1013904223u;v=(float(rand>>8)/8388608-1)*0.075f;
 }
 for(auto &b:state.w.b)for(float &v:b)v=0;
 return 1;
}
API(epoch) u32 epoch(u32 expected){
 if(expected!=state.cursor||expected>=E)return state.cursor;
 constexpr float rate=0.13f;
 for(auto &s:data.fit){
  float z[R],dz[R]={};predict(s.h,z);
  float hi=output[0],sum=0;
  for(float v:output)if(v>hi)hi=v;
  for(float &v:output){
   v=1+(v-hi)/1024;if(v<0)v=0;
   for(int j=0;j<10;j++)v*=v;
   sum+=v;
  }
  for(u32 k=0;k<K;k++){
   float grad=output[k]/sum-float(s.role==k+1);
   for(int r=0;r<R;r++){
    dz[r]+=state.w.b[k][r]*grad;
    state.w.b[k][r]-=rate*grad*z[r];
   }
  }
  for(int r=0;r<R;r++)for(int i=0;i<D;i++)
   state.w.a[r][i]-=rate*dz[r]*((s.h[i]-avg[i])*0.0625f);
 }
 return ++state.cursor;
}
#ifndef __wasm__
#include <cstdio>
#include <cstdlib>
int main(int argc,char** argv){
 if(argc!=2||std::fread(&data,1,bytes(),stdin)!=bytes()||!start(std::atoi(argv[1])))return 2;
 for(int e=0;e<E;e++)if(epoch(e)!=u32(e+1))return 3;
 return std::fwrite(&state,1,size(),stdout)==size()?0:4;
}
#endif
