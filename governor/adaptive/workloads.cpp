// The toy application's record and completed timer count must survive upgrades.
#include "../differential/workloads.cpp"
API("canister_pre_upgrade") void persist(){
 if(pages()){save(8,(u32)&state,4);save(12,(u32)&ticks,4);}
}
API("canister_post_upgrade") void restore(){
 if(pages()){load((u32)&state,8,4);load((u32)&ticks,12,4);}
}
