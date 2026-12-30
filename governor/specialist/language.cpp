// Replicated resumable inference. No public inference endpoint or wallet. The sole
// writer is a dedicated timer canister that accepts no user-supplied prompts.
#include "decision.hpp"
#include "../build/p5/positions.hpp"
#include "../build/p5/caller.hpp"
using namespace lm;
#define SYS(name) __attribute__((import_module("ic0"),import_name(#name)))
#define API(name) extern "C" __attribute__((export_name(name)))
extern "C" {
    SYS(msg_arg_data_size) u32 arg_size();
    SYS(msg_arg_data_copy) void arg_copy(void*,u32,u32);
    SYS(msg_caller_size) u32 caller_size();
    SYS(msg_caller_copy) void caller_copy(void*,u32,u32);
    SYS(msg_reply_data_append) void append(const void*,u32);
    SYS(msg_reply) void reply();
    SYS(trap) void trap(const char*,u32);
    SYS(performance_counter) u64 counter(u32);
    void *memset(void *ptr,int c,unsigned long n){
        auto p=(volatile u8*)ptr;while(n--)*p++=c;return ptr;
    }
    void *memcpy(void *dst,const void *src,unsigned long n){
        auto p=(volatile u8*)dst;auto q=(const volatile u8*)src;
        while(n--)*p++=*q++;return dst;
    }
}
static void require(bool ok){if(!ok)trap("invalid request",15);}
static void auth(){
    u8 buf[29];require(caller_size()==sizeof allowed&&sizeof allowed<=29);
    caller_copy(buf,0,sizeof allowed);
    for(u32 i=0;i<sizeof allowed;i++)require(allowed[i]==buf[i]);
}
static State job;
static Transformer net;
static u64 spent;
static u32 steps,done;
static bool probe=false;
static int generated=0;
static u8 output[200];
static u32 written=0;
static char question[2300],proof[500];
static void response(){
    const u8 h[]={68,73,68,76,1,109,123,1,0,u8(21+written)};
    append(h,sizeof h);
    const u8 a[]={1,u8(probe?generated>=18:job.field==3),u8(job.pos),u8(job.s.count),
      job.emitted[0],job.emitted[1],job.emitted[2],job.gap[0],job.gap[1],job.gap[2],u8(steps)};
    append(a,sizeof a);append(&spent,8);
    u16 total=u16(done>65535?65535:done);append(&total,2);
    if(written)append(output,written);
    reply();
}
static void process(){
    do {
        require(job.pos<job.s.count&&job.s.count<=MAX);
        net.forward(job.s.tokens[job.pos],job.pos);
        job.pos++;
        if(job.pos==job.s.count){
            if(!probe){
                choose(job,net);
                if(job.field==3){done++;break;}
            }else{
                int id=net.greedy();
                if(id<=2||written+codec.lengths[id]>100){generated=18;break;}
                for(u32 i=0;i<codec.lengths[id];i++)output[written++]=codec.words[id][i];
                if(++generated>=18)break;
                job.s.tokens[job.s.count++]=id;
            }
        }
    }while(counter(0)<10000000000ULL);
    steps++;spent+=counter(0);response();
}
API("canister_init") void init(){codec.init();}
API("canister_post_upgrade") void upgrade(){codec.init();}
API("canister_update begin") void start(){
    auth();
    u8 buf[3000];const u8 pre[]={68,73,68,76,0,2,113,113};
    u32 n=arg_size();require(n>=10&&n<=sizeof buf);arg_copy(buf,0,n);
    for(u32 i=0;i<sizeof pre;i++)require(buf[i]==pre[i]);
    u32 off=sizeof pre;
    for(int k=0;k<2;k++){
        require(off<n);u32 len=buf[off++];
        if(len&128){require(off<n&&buf[off]<128);len=(len&127)+128*buf[off++];}
        require(len<(k?sizeof proof:sizeof question)&&off+len<=n);
        char* dst=k?proof:question;
        for(u32 j=0;j<len;j++){u8 c=buf[off++];dst[j]=c?char(c):' ';}
        dst[len]=0;
    }
    require(off==n);
    job=State{};probe=!question[0]&&!proof[0];spent=steps=written=generated=0;
    if(probe)job.s.add("The purpose of a rollback plan is to");
    else job.begin(question,proof);
    process();
}
API("canister_update advance") void more(){
    auth();require(job.pos<job.s.count);
    process();
}
API("canister_query progress") void status(){response();}
