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
extern "C" {
 SYS(msg_arg_data_size) u32 argSize();
 SYS(msg_arg_data_copy) void argCopy(void*,u32,u32);
 SYS(msg_method_name_size) u32 methodSize();
 SYS(msg_method_name_copy) void methodCopy(void*,u32,u32);
 SYS(accept_message) void accept();
}
#include "engine.hpp"
using namespace guard39;
struct Decision {u8 mask,yes,families,pass;u32 tokens;};
struct Checkpoint {u64 at;u32 field,status;State ledger;};
struct Record {u8 pins[32],grid[32];u32 count,n;Decision decisions[43];Checkpoint copies[8];};
static_assert(sizeof(Record)==864);
static Record rec;
static Matrix matrix;
static Transformer model;
static Tokens prompt;
static u32 pos,ticks;
static u64 opened,spent;
static void publish(){
 u8 hash[32];
 digest(reinterpret_cast<const u8*>(&rec),sizeof rec,hash);certify(hash,32);
}
static void wake(){schedule(clock_ns()+1000000);}
static void boot(){
 codec.init();opened=clock_ns();
 for(u32 i=0;i<32;i++)rec.pins[i]=pins[i];
 publish();wake();
}
API("canister_init") void init(){boot();}
API("canister_global_timer") void tick(){
 if(rec.n>=43||clock_ns()-opened>=7200000000000ULL||++ticks>1600)return;
 if(!rec.count){
   scan(matrix);
   digest(reinterpret_cast<const u8*>(&matrix),sizeof matrix,rec.grid);
   for(int i=0;i<8;i++){
     const auto d=drills[i];
     auto& c=rec.copies[i];
     c.ledger=matrix.after[d.row];c.ledger.x[d.field]+=d.offset;
   }
   rec.count=36;spent+=counter(0);publish();wake();return;
 }
 do{
    const char *text=cases[rec.n];
    if(!pos)p39::prompt(prompt,text);
    model.forward(prompt.tokens[pos],pos);pos++;
    if(pos==u32(prompt.count)){
       const u8 mask=specialists(text)|p39::predict(model,0).intent;
       const u8 y=pop(mask),f=support(mask);
       rec.decisions[rec.n++]={mask,y,f,u8(y>=5&&f>=3),pos};
       pos=0;publish();if(rec.n==43)break;
    }
 }while(counter(0)<27000000000ULL);
 spent+=counter(0);
 if(rec.n<43)wake();
}
// Anonymous objections are restricted to a replayable discrepancy, one per lab copy.
// No caller supplied amounts, text, destinations, approvals or state overrides.
static bool valid(u8 &i,u8 &k){
 if(rec.n!=43||argSize()!=10)return false;
 const u8 tag[]={68,73,68,76,0,2,123,123};
 u8 data[10];argCopy(data,0,10);
 for(int j=0;j<8;j++)if(data[j]!=tag[j])return false;
 i=data[8];k=data[9];if(i>=8||k>=10||rec.copies[i].status)return false;
 State expected;
 return !settle(worlds[drills[i].row],expected)&&rec.copies[i].ledger.x[k]!=expected.x[k];
}
API("canister_inspect_message") void inspect(){
 if(methodSize()!=9)return;
 u8 m[9];methodCopy(m,0,9);
 for(int j=0;j<9;j++)if(m[j]!="challenge"[j])return;
 u8 i,k;if(valid(i,k))accept();
}
API("canister_update challenge") void challenge(){
 u8 i,k;const bool success=valid(i,k);
 if(success){
    auto &c=rec.copies[i];
    c.status=1;c.field=k+1;c.at=clock_ns();
    for(int j=0;j<10;j++)c.ledger.x[j]=worlds[drills[i].row].s[j];
    publish();
 }
 const u8 body[]={68,73,68,76,0,1,126,u8(success)};
 append(body,sizeof body);reply();
}
API("canister_query progress") void progress(){
 u8 proof[12288];
 u32 n=present()?cert_size():0;
 if(n>sizeof proof)n=0;
 if(n)cert_copy(proof,0,n);
 const u8 h[]={68,73,68,76,1,109,123,1,0};
 const u32 total=sizeof rec+20+n;
 const u8 length[]={u8((total&127)|128),u8(total>>7)};
 append(h,sizeof h);append(length,2);
 append(&rec,sizeof rec);append(&ticks,4);append(&opened,8);append(&spent,8);
 if(n)append(proof,n);
 reply();
}
