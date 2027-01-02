// Isolated PocketIC fixture. No production or deployment target.
// The frozen activation table and the complete low-rank optimizer state survive upgrades.
#include "adapter.cpp"
using U=unsigned;
using L=unsigned long long;
#define IC(ret,method,...) extern "C" __attribute__((import_module("ic0"),import_name(#method))) ret method(__VA_ARGS__)
IC(L,stable64_size);
IC(L,stable64_grow,L);
IC(void,stable64_read,L,L,L);
IC(void,stable64_write,L,L,L);
IC(void,msg_arg_data_copy,void*,U,U);
IC(U,msg_arg_data_size);
IC(void,msg_reply_data_append,const void*,U);
IC(void,msg_reply);
IC(L,performance_counter,U);
IC(L,global_timer_set,L);
IC(L,time);
#ifdef SPLIT
#include "partial.hpp"
constexpr U version=1272;
#else
struct Journal {U version,bits; L work[E];};
static Journal logbook;
constexpr U version=127;
#endif
constexpr U dataOffset=sizeof(Journal)+sizeof(Checkpoint);
static void save(){
 stable64_write(0,(U)&logbook,sizeof logbook);
 stable64_write(sizeof logbook,(U)&state,sizeof state);
}
static void next(){if(state.cursor<E)global_timer_set(time()+1000000000ULL);}
#define ENTRY(n) extern "C" __attribute__((export_name(#n))) void
ENTRY(canister_init) init(){
 if(stable64_size()!=0||msg_arg_data_size()!=4+bytes())__builtin_trap();
 msg_arg_data_copy(&logbook.bits,0,4);
 msg_arg_data_copy(&data,4,bytes());
 logbook.version=version;
 if(!start(logbook.bits)||stable64_grow((dataOffset+bytes()+65535)/65536)!=0)__builtin_trap();
 stable64_write(dataOffset,(U)&data,bytes());
 save(); next();
}
ENTRY(canister_post_upgrade) restore(){
 stable64_read((U)&logbook,0,sizeof logbook);
 if(logbook.version!=version)__builtin_trap();
 stable64_read((U)&data,dataOffset,bytes());
 if(!start(logbook.bits))__builtin_trap();
 stable64_read((U)&state,sizeof logbook,sizeof state);
 if(state.cursor>E)__builtin_trap();
 next();
}
ENTRY(canister_global_timer) advance(){
 U i=state.cursor;
 if(i>=E)return;
 #ifdef SPLIT
 if(logbook.half>1)__builtin_trap();
 i=i*2+logbook.half;
 partialStep();
#else
 if(epoch(i)!=i+1)__builtin_trap();
#endif
 logbook.work[i]=performance_counter(0);
 save(); next();
}
extern "C" __attribute__((export_name("canister_query read"))) void inspect(){
 msg_reply_data_append(&logbook,sizeof logbook);
 msg_reply_data_append(&state,sizeof state);
 msg_reply();
}
