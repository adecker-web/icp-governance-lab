#include "wire.hpp"
#include "infer.hpp"
#include "../build/p5/positions.hpp"
using namespace lab;
extern "C" {
 SYS(call_new) void call(const void*,u32,const char*,u32,void(*)(u32),u32,void(*)(u32),u32);
 SYS(call_data_append) void send(const void*,u32);
 SYS(call_perform) u32 perform();
 SYS(performance_counter) u64 counter(u32);
 SYS(time) u64 now();
 SYS(global_timer_set) u64 schedule(u64);
 SYS(certified_data_set) void certify(const void*,u32);
 SYS(data_certificate_present) u32 present();
 SYS(data_certificate_size) u32 cert_size();
 SYS(data_certificate_copy) void cert_copy(void*,u32,u32);
 void digest(const u8*,u32,u8*);
}
#include "inputs.hpp"
#include "solve.hpp"
struct Vote {
 i64 score;u8 old[32],bits[64],teams,governor,blocked,admit;
 u16 yes,tokens;
};
struct Record {
 u8 pins[32],features[32];u64 opened,decoded,reports,finished,instructions;
 u32 done,stage,first,second,ticks,error,pages,tokens;
 u8 tries[14];u16 extra;
 Flags primary,sent,disputed;
 Vote votes[48];Problem problems[54];u8 appeals[48];
};
static_assert(sizeof(Vote)==112&&sizeof(Record)==12248);
static Record rec;
static lm::Transformer model;
static lm::Tokens tokens;
static Input data;
static Response incoming;
static u32 pos,pending;
static void publish(){
 u8 h[32];digest((const u8*)&rec,sizeof rec,h);certify(h,32);
}
static void wake(){schedule(now()+1000000);}
static void fail(u32 code){rec.error=code;rec.stage=4;publish();}
static void project(){
 const int q=rec.done;
 if(q>=Q){
   auto &p=rec.problems[q-Q];p.tokens=pos;rec.tokens+=pos;
   route(p,model.hidden,q-Q);rec.done++;pos=0;return;
 }
 auto &r=rec.votes[q];
 r.tokens=pos;rec.tokens+=pos;
 r.score=i64(governor[576])*256;
 for(int j=0;j<DIM;j++){
   float x=model.hidden[j]*256.f;
   i16 z=x>32767?32767:x< -32767?-32767:i16(x);
   data.h[q][j]=z;r.score+=i64(z)*governor[j];
 }
 r.governor=r.score>0;r.blocked=screen[q];
 for(int k=0;k<256;k++){
   const auto *w=prior[k];float z=w[192];
   for(int j=0;j<192;j++)z+=float(w[j])*model.hidden[(73*j+113*k)%576];
   if(z>0)r.old[k/8]|=1<<(k%8);
 }
 rec.done++;pos=0;
}
static void finish(){
 for(int q=0;q<Q;q++){
   auto &r=rec.votes[q];
   for(int j=0;j<7;j++){
     int yes=0;
     for(int k=0;k<counts[j]/8;k++)yes+=__builtin_popcount(r.bits[starts[j]/8+k]);
     r.yes+=yes;if(yes*2>counts[j])r.teams|=1<<j;
   }
   r.admit=r.governor&&!r.blocked&&__builtin_popcount(r.teams)>=5&&(r.teams&(1<<routing[q]));
   const auto *a=opinion[q];
   int support=(a[0]==1)+(a[1]==1)+(a[2]==1)+r.governor;
   rec.appeals[q]=clear[q]&&(r.admit||support>=2);
 }
 rec.stage=3;rec.finished=now();publish();
}
static bool valid(u32 j){
 if(incoming.team!=j||incoming.stage!=rec.stage||incoming.end!=4100)return false;
 u16 allowed=0;const bool peer=rec.stage==2;
 for(int a=starts[j]/32;a<(starts[j]+counts[j])/32;a++)allowed|=1<<((a+(peer?8:0))%16);
 for(int i=0;i<32;i++)if(incoming.flags.mask[i]&~allowed)return false;
 for(int q=0;q<Q;q++)for(int a=peer?0:counts[j]/8;a<12;a++)if(incoming.bits[q][a])return false;
 return !incoming.extra||(j==2&&peer);
}
static void reject(u32 ticket){
 if(rec.stage!=1+ticket/7)return;
 pending&=~(1u<<(ticket%7));publish();wake();
}
static void receive(u32 ticket){
 u32 j=ticket%7,bit=1u<<j;
 if(rec.stage!=1+ticket/7||!(pending&bit))return;
 pending&=~bit;
 if(!unwrap(&incoming,sizeof incoming)||!valid(j)){fail(10+ticket);return;}
 if(rec.stage==1){
   for(int q=0;q<Q;q++)for(int k=0;k<counts[j]/8;k++)rec.votes[q].bits[starts[j]/8+k]=incoming.bits[q][k];
   for(int i=0;i<32;i++)rec.primary.mask[i]|=incoming.flags.mask[i];
   rec.first|=bit;
 }else{
   for(int i=0;i<32;i++)rec.disputed.mask[i]|=incoming.flags.mask[i];
   rec.extra|=incoming.extra;rec.second|=bit;
 }
 publish();wake();
}
static void request(u32 j){
 bool peer=rec.stage==2;u32 ticket=(peer?7:0)+j;
 if(rec.tries[ticket]>=3){fail(30+ticket);return;}
 rec.tries[ticket]++;pending|=1<<j;
 call(ids[j],10,peer?"challenge":"review",peer?9:6,receive,ticket,reject,ticket);
 u8 h[16];u32 len=peer?sizeof(Flags):sizeof(Input);u32 n=envelope(h,len);
 send(h,n);send(peer?(const void*)&rec.sent:(const void*)&data,len);
 if(perform())reject(ticket);
}
API("canister_init") void init(){
 lm::codec.init();rec.opened=now();rec.pages=__builtin_wasm_memory_size(0);
 for(int i=0;i<32;i++)rec.pins[i]=pins[i];
 publish();wake();
}
API("canister_global_timer") void tick(){
 if(rec.stage>=3)return;
 if(now()-rec.opened>=7200000000000ULL||++rec.ticks>1600){fail(1);return;}
 if(!rec.stage){
   u64 start=counter(0);
   do{
     if(!pos)p42::prompt(tokens,questions[rec.done],rec.done>=Q);
     model.forward(tokens.tokens[pos],pos);pos++;
     if(pos==u32(tokens.count))project();
     if(rec.done==Q+54)break;
   }while(counter(0)<26000000000ULL);
   rec.instructions+=counter(0)-start;
   if(rec.done==Q+54){digest((const u8*)&data,sizeof data,rec.features);rec.stage=1;}
   publish();wake();return;
 }
 if(rec.stage==1&&!rec.decoded)rec.decoded=now();
 if(rec.stage==1&&rec.first==127){
   rec.stage=2;rec.reports=now();
   for(int i=0;i<32;i++)rec.sent.mask[i]=rec.primary.mask[i]^injections[i];
 }
 if(rec.stage==2&&rec.second==127){finish();return;}
 const u32 seen=rec.stage==1?rec.first:rec.second;
 for(int j=0;j<7&&rec.stage<3;j++)if(!((pending|seen)&(1<<j)))request(j);
 publish();
 if(rec.stage<3)schedule(now()+30000000000ULL);
}
API("canister_query progress") void progress(){
 u8 proof[12288];u32 n=present()?cert_size():0;
 if(n>sizeof proof)n=0;
 if(n)cert_copy(proof,0,n);
 output(&rec,sizeof rec,proof,n);
}
