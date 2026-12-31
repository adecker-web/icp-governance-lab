// Finite research job. No public update method, external calls or scoring key.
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
#include "search.hpp"
struct Decision{u8 world,intent,raw,guarded;u16 tokens,menu;int plan;};
struct Record{u8 pins[32],grid[32];u32 worlds,completed;Decision rows[52];};
static_assert(sizeof(Record)==696);
static_assert(sizeof(demand37::cases)/sizeof(demand37::Case)==52);
static Record record;
static Transformer model;
static demand37::Bundle runs;
static Tokens prompt;
static u32 pos,ticks;
static u64 opened,spent;
static void publish(){
 u8 hash[32];
 digest(reinterpret_cast<const u8*>(&record),sizeof record,hash);certify(hash,32);
}
static void wake(){schedule(clock_ns()+1000000);}
static void boot(){
 codec.init();opened=clock_ns();
 for(u32 i=0;i<32;i++)record.pins[i]=demand37::pins[i];
 publish();wake();
}
API("canister_init") void init(){boot();}
API("canister_post_upgrade") void upgrade(){boot();}
API("canister_global_timer") void tick(){
 if(record.completed>=52||clock_ns()-opened>=7200000000000ULL||++ticks>1600)return;
 if(record.worlds<20){
    const u32 w=record.worlds;
    demand37::scan(w,runs);
    if(++record.worlds==20)digest(reinterpret_cast<const u8*>(&runs),sizeof runs,record.grid);
    spent+=counter(0);publish();wake();return;
 }
 do{
    const auto& c=demand37::cases[record.completed];
    if(!pos)p37::prompt(prompt,c.text);
    model.forward(prompt.tokens[pos],pos);pos++;
    if(pos==u32(prompt.count)){
       const auto& grid=runs.grids[c.world];
       const int menu=demand37::menu(grid,c.allow);
       const auto p=p37::predict(model,menu);
       const int verdict=p.intent<4&&(c.allow&(1<<p.intent))?grid.direction[p.intent]:4;
       const int plan=verdict<4&&verdict==p.action?4*p.intent+verdict:-1;
       record.rows[record.completed++]={u8(c.world),p.intent,p.action,u8(plan<0?4:p.action),u16(pos),u16(menu),plan};
       pos=0;publish();if(record.completed==52)break;
    }
 }while(counter(0)<27000000000ULL);
 spent+=counter(0);
 if(record.completed<52)wake();
}
API("canister_query progress") void progress(){
 u8 proof[12288];
 u32 n=present()?cert_size():0;
 if(n>sizeof proof)n=0;
 if(n)cert_copy(proof,0,n);
 const u8 h[]={68,73,68,76,1,109,123,1,0};
 const u32 total=sizeof record+20+n;
 const u8 length[]={u8((total&127)|128),u8(total>>7)};
 append(h,sizeof h);append(length,2);
 append(&record,sizeof record);append(&ticks,4);append(&opened,8);append(&spent,8);
 if(n)append(proof,n);
 reply();
}
