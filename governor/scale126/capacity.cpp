// PocketIC fixture only. Isolated copy of the original trainer with ordered,
// retry-safe calls. No intermediate weights are exposed through the IC interface.
#include "dense.hpp"
#include "samples.hpp"
using namespace circuit;
static constexpr u32 d=WIDTH_LIMIT, count=(8*d+2050)*d;
static_assert(4ull*count+4000000<4294967296ull);
static Model m;
static Sample sample(u32 i){return {triples[i][0],triples[i][1],triples[i][2]};}
#ifdef __wasm__
#define IC(ret,name,...) extern "C" __attribute__((import_module("ic0"),import_name(#name))) ret name(__VA_ARGS__)
#define EXPORT(n) extern "C" __attribute__((export_name(n)))
IC(u32,msg_arg_data_size);
IC(void,msg_arg_data_copy,void*,u32,u32);
IC(void,msg_reply_data_append,const void*,u32);
IC(void,msg_reply);
IC(u64,performance_counter,u32);
extern "C" u8 __heap_base;
static struct Response {
 u32 sequence,phase,completed,loss,prediction,fingerprint;
 u64 cost;
} r;
static u32 randomSeed=1701,offset=0,block=0;
EXPORT("canister_init") void init(){
 const u64 end=(u32)&__heap_base+4ull*count;
 const u32 need=u32((end+65535)/65536),have=__builtin_wasm_memory_size(0);
 if(have<need&&__builtin_wasm_memory_grow(0,need-have)==u32(-1))__builtin_trap();
 m.bind(d,(float*)&__heap_base);
}
static void initialize(){
 // Same draws, gains and order as Model::reset. Bound dirty heap per message.
 const u32 lengths[]={V*d,2*d,2*d*d,2*d*d,2*d*d,2*d*d,V*d};
 const float gains[]={1.4f,0.15f,0.72f*m.scale,1.55f*m.scale,1.25f*m.scale,0.8f*m.scale,0.86f*m.scale};
 float *ptr[]={m.token,m.pos,m.Q.w,m.Vv.w,m.up.w,m.down.w,m.head.w};
 const u32 left=lengths[block]-offset,n=left<48000000u?left:48000000u;
 float* a=ptr[block]+offset;
 const float g=gains[block];u32 seed=randomSeed;
 for(u32 j=0;j<n;j++){
  seed=1664525u*seed+1013904223u;
  a[j]=(float(seed>>8)*(1.0f/8388608)-1)*g;
 }
 randomSeed=seed;offset+=n;
 if(offset==lengths[block]){offset=0;if(++block==7)r.phase=1;}
}
static constexpr float lr=0.34f/d;
static void rows(Linear w,const float* x,const float* dy,float *dx){
 const u32 n=w.out-offset>4096?4096:w.out-offset;
 Linear part{w.in,n,w.w+offset*w.in};
 part.back(x,dy+offset,dx,lr);
 offset+=n;
 if(offset==w.out){offset=0;++r.phase;}
}
static void shared(Linear w,const float* dy){
 // Keep both positions' old weights and the full second-position stride.
 const u32 stop=offset+4096>w.out?w.out:offset+4096;
 for(u32 i=offset;i<stop;i++){
  const float a=dy[i],b=dy[w.out+i];
  float* row=w.w+i*w.in;
  for(u32 j=0;j<d;j++){
   m.dx[j]+=a*row[j];m.dx[d+j]+=b*row[j];
   row[j]-=lr*(a*m.x[j]+b*m.x[d+j]);
  }
 }
 offset=stop;
 if(offset==w.out){offset=0;++r.phase;}
}
static void advance(){
 auto s=sample(r.completed);
 switch(r.phase){
 case 0: initialize();break;
 case 1:{
  auto z=m.forward(s);r.loss=__builtin_bit_cast(u32,z.loss);r.prediction=z.predicted;
  clear(m.dout,d);clear(m.dh,2*d);clear(m.dm,d);clear(m.dx,2*d);
  m.prob[s.target]-=1;++r.phase;break;
 }
 case 2: rows(m.head,m.out,m.prob,m.dout);break;
 case 3: rows(m.down,m.h,m.dout,m.dh);break;
 case 4:
  for(u32 i=0;i<2*d;i++)if(m.h[i]<0)m.dh[i]*=0.1f;
  for(u32 i=0;i<d;i++)m.dr[i]=m.dout[i];
  ++r.phase;break;
 case 5: rows(m.up,m.res,m.dh,m.dr);break;
 case 6: rows(m.O,m.mix,m.dr,m.dm);break;
 case 7:{
  const float ds=m.att[0]*m.att[1]*(dot(m.dm,m.v,d)-dot(m.dm,m.v+d,d))*m.scale;
  for(u32 j=0;j<d;j++){
   m.dx[d+j]=0.25f*m.dr[j];m.dq[j]=ds*(m.k[j]-m.k[d+j]);
   m.dk[j]=ds*m.q[j];m.dk[d+j]=-m.dk[j];m.dv[j]=m.att[0]*m.dm[j];m.dv[d+j]=m.att[1]*m.dm[j];
  }
  ++r.phase;break;
 }
 case 8: rows(m.Q,m.x+d,m.dq,m.dx+d);break;
 case 9: shared(m.K,m.dk);break;
 case 10: shared(m.Vv,m.dv);break;
 case 11:
  m.inputs(s,true,lr);r.fingerprint=m.fingerprint();
  r.phase=++r.completed==2?12:1;break;
 default:__builtin_trap();
 }
 ++r.sequence;
}
EXPORT("canister_update step") void step(){
 const u64 begin=performance_counter(0);
 if(msg_arg_data_size()==4){
  u32 cursor=0;msg_arg_data_copy(&cursor,0,4);
  if(cursor==r.sequence&&r.phase!=12)advance();
 }
 r.cost=performance_counter(0)-begin;
 msg_reply_data_append(&r,sizeof r);msg_reply();
}
#ifndef POCKET
// Local full-byte comparison only. No raw export in the PocketIC fixture.
EXPORT("address") u32 address(){return (u32)m.base;}
#endif
#else
#include <cstdio>
#include <memory>
int main(){
 auto w=std::make_unique_for_overwrite<float[]>(count);
 m.bind(d,w.get());m.reset();
 for(int i=0;i<2;i++){
  Result z=m.train(sample(i));
  std::fprintf(stderr,"%u %u %u\n",__builtin_bit_cast(u32,z.loss),z.predicted,m.fingerprint());
 }
 return std::fwrite(m.base,sizeof(float),count,stdout)==count?0:1;
}
#endif
