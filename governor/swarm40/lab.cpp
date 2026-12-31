#include "infer.hpp"
#include "../build/p5/positions.hpp"
using namespace lm;
#define SYS(name) __attribute__((import_module("ic0"),import_name(#name)))
#define API(name) extern "C" __attribute__((export_name(name)))
extern "C" {
 SYS(msg_reply_data_append) void append(const void*,u32);
 SYS(msg_reply) void reply();
 SYS(performance_counter) u64 counter(u32);
 SYS(time) u64 clock_ns();
 SYS(global_timer_set) u64 schedule(u64);
 SYS(certified_data_set) void certify(const void*,u32);
 SYS(data_certificate_present) u32 present();
 SYS(data_certificate_size) u32 cert_size();
 SYS(data_certificate_copy) void cert_copy(void*,u32,u32);
 void digest(const u8*,u32,u8*);
 void* memset(void* p,int c,unsigned long n){auto d=(volatile u8*)p;while(n--)*d++=c;return p;}
 void* memcpy(void* p,const void* q,unsigned long n){auto d=(volatile u8*)p;auto s=(const volatile u8*)q;while(n--)*d++=*s++;return p;}
}
#include "fork.hpp"
namespace swarm40 {
#include "inputs.hpp"
#include "words.hpp"
using namespace swarm40;
struct Vote {u8 bits[32];u16 tokens;u8 before,after;u8 specialistYesLo,specialistYesHi,restriction,decision;};
struct Lane {u64 value;u32 mark;u16 approvals;u8 turns,flag;};
struct Record {
 u8 pins[32];u32 done,prefix,steps,ticks,pages,closed;
 u64 opened,mainEnd,contextBegin,secondEnd,at200,finish;
 u64 decode,panels,work[5],resume;
 Vote rows[49]; Lane agents[256];
};
static_assert(sizeof(Record)==6224);
struct Tail {float keys[2][L][KV],values[2][L][KV];};
static_assert(sizeof(Tail)==92160);
static Tail cache[256];
static Record rec;
static Transformer model;
static Tokens prompt;
static u32 pos,phase;
static void publish(){
 u8 hash[32];
 digest(reinterpret_cast<const u8*>(&rec),sizeof rec,hash);certify(hash,32);
}
static void wake(){schedule(clock_ns()+1000000);}
static u32 pop(u32 mask){return __builtin_popcount(mask);}
static bool permit(u8 mask){
 u32 f=0;
 for(int k=0;k<7;k++)if(mask&(1<<k))f|=1u<<((k+1)/2);
 return pop(mask)>=5&&pop(f)>=3;
}
static void score(){
 auto &r=rec.rows[rec.done];const char *s=cases[rec.done];
 u64 start=counter(0);
 r.tokens=pos;
 r.before=p40::classify(model,p40::oldHead)|specialists(s,oldBayes,oldLinear,oldExamples);
 r.after=p40::classify(model,p40::newHead)|specialists(s,newBayes,newLinear,newExamples);
 rec.panels+=counter(0)-start;
 int prior=0,total=0;
 for(int j=0;j<5;j++){
   start=counter(0);
   for(int i=prior;i<width[j];i++){
     u8 allow=p40::review(model,i);
     r.bits[i/8]|=allow<<(i%8);
     rec.agents[i].approvals+=allow;
     total+=allow;
   }
   prior=width[j];rec.work[j]+=counter(0)-start;
 }
 r.specialistYesLo=u8(total);r.specialistYesHi=u8(total>>8);
 r.restriction=restricted[rec.done];
 r.decision=permit(r.after)&&total>128&&!r.restriction;
 rec.done++;pos=0;
}
static u64 audit(int i){
 const auto &x=tallies[i/8];
 const u64 a=x[6],b=x[7],total=x[8];
 switch(i%8){
   case 0:return a;
   case 1:return b;
   case 2:return total;
   case 3:return total-a-b;
   case 4:return (a+b)*100/total;
   case 5:return a*100/total;
   case 6:return x[3]-x[2];
   default:return x[1];
 }
}
static void transfer(int i,int t,bool load){
 auto &slot=cache[i];
 for(int l=0;l<L;l++)for(int j=0;j<KV;j++){
    auto &k=model.keys[l][rec.prefix+t][j],&v=model.values[l][rec.prefix+t][j];
    auto &a=slot.keys[t][l][j],&b=slot.values[t][l][j];
    if(load){k=a;v=b;}else{a=k;b=v;}
 }
}
static void advance(){
 int i=rec.steps%256,t=rec.steps/256;
 auto &x=rec.agents[i];
 for(int j=0;j<t;j++)transfer(i,j,true);
 if(t==2){x.value=audit(i);x.flag=x.value!=claims[i];}
 model.forward(p40::suffix(i,t,x.flag),rec.prefix+t);
 if(t<2)transfer(i,t,false);
 else x.mark=p40::marker(model);
 x.turns++;rec.steps++;
}
API("canister_init") void init(){
 codec.init();rec.opened=clock_ns();
 rec.pages=__builtin_wasm_memory_size(0);
 for(u32 i=0;i<32;i++)rec.pins[i]=pins[i];
 publish();wake();
}
API("canister_global_timer") void tick(){
 if(rec.closed||clock_ns()-rec.opened>=7200000000000ULL||++rec.ticks>1600)return;
 if(phase==0&&rec.done==49){
    rec.mainEnd=clock_ns();phase=1;p40::context(prompt);rec.prefix=prompt.count;
 }
 if(phase==1&&pos==rec.prefix){phase=2;rec.contextBegin=clock_ns();}
 if(phase==2&&rec.steps==512)rec.secondEnd=clock_ns();
 if(phase==2&&rec.steps==712)rec.at200=clock_ns();
 if(rec.steps==768){rec.finish=clock_ns();rec.closed=1;publish();return;}
 do{
    const u64 start=counter(0);
    if(phase==0){
      if(!pos)p40::prompt(prompt,cases[rec.done]);
      model.forward(prompt.tokens[pos],pos);pos++;
      rec.decode+=counter(0)-start;
      if(pos==u32(prompt.count)){score();if(rec.done==49)break;}
    }else if(phase==1){
      model.forward(prompt.tokens[pos],pos);pos++;
      if(pos==rec.prefix)break;
    }else{
      advance();rec.resume+=counter(0)-start;
      if(rec.steps==512||rec.steps==712||rec.steps==768)break;
    }
 }while(counter(0)<26000000000ULL);
 publish();wake();
}
API("canister_query progress") void progress(){
 u8 proof[8192];u32 n=present()?cert_size():0;
 if(n>sizeof proof)n=0;
 if(n)cert_copy(proof,0,n);
 const u8 h[]={68,73,68,76,1,109,123,1,0};
 const u32 total=sizeof rec+n;
 const u8 length[]={u8((total&127)|128),u8(total>>7)};
 append(h,sizeof h);append(length,2);append(&rec,sizeof rec);
 if(n)append(proof,n);
 reply();
}
