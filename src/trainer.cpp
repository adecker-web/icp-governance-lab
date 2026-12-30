#include "work.hpp"
constexpr unsigned long long RUNNER_END=0;
using namespace circuit;
#define SYS(name) __attribute__((import_module("ic0"),import_name(#name)))
#define API(name) extern "C" __attribute__((export_name(name)))
extern "C" {
    SYS(msg_arg_data_size) u32 arg_size();
    SYS(msg_arg_data_copy) void arg_copy(void*,u32,u32);
    SYS(msg_caller_size) u32 caller_size();
    SYS(msg_caller_copy) void caller_copy(void*,u32,u32);
    SYS(is_controller) u32 controller(const void*,u32);
    SYS(msg_reply_data_append) void append(const void*,u32);
    SYS(msg_reply) void reply();
    SYS(performance_counter) u64 perf(u32);
    SYS(time) u64 now();
    SYS(trap) void trap(const char*,u32);
    extern u8 __heap_base;
    void *memset(void *ptr,int c,unsigned long len){
        auto p=(volatile u8*)ptr;
        while(len--) *p++=c;
        return ptr;
    }
    void *memcpy(void *dst,const void *src,unsigned long len){
        auto p=(volatile u8*)dst;
        auto q=(const volatile u8*)src;
        while(len--) *p++=*q++;
        return dst;
    }
}
static Model m;
static u32 language,votes;
static bool sealed;
static char report[4096]="{}";
static bool equal(const u8 *a,const u8 *b,u32 n){
    for(u32 i=0;i<n;i++) if(a[i]!=b[i]) return false;
    return true;
}
static bool allowed() {
    u8 who[29];
    u32 n=caller_size();
    if(n>29||!n) return false;
    caller_copy(who,0,n);
    if(n==1 && who[0]==4) return false;
    return controller(who,n);
}
static void send(const char *s){
    u32 n=0;
    while(s[n]) n++;
    u8 tag[12]={'D','I','D','L',0,1,0x71};
    u32 x=n,k=7;
    do {u8 part=x&127; x>>=7; tag[k++]=part|(x?128:0);} while(x);
    append(tag,k); append(s,n); reply();
}
struct Buf {
    char text[4096];
    u32 n=0;
    void add(const char *s){while(*s && n<4095) text[n++]=*s++;text[n]=0;}
    void num(u64 x){
        char t[21];u32 j=0;
        do{t[j++]=char('0'+x%10);x/=10;}while(x);
        while(j && n<4095) text[n++]=t[--j];
        text[n]=0;
    }
    void field(const char *key,u64 x){add(",\"");add(key);add("\":");num(x);}
};
static u32 heap_pages(){return __builtin_wasm_memory_size(0);}
static bool reset(u32 d){
    u32 end=(u32)(&__heap_base)+parameters(d)*4;
    u32 need=(end+65535)>>16;
    if(need>heap_pages() && __builtin_wasm_memory_grow(0,need-heap_pages())==u32(-1)) return false;
    m.bind(d,(float*)(&__heap_base));
    m.reset();
    language=votes=0;
    return true;
}
static void finish(u32 mode,u32 done,float sum,u32 hits,u64 mut,u64 stamp){
    Buf b;
    b.add("{\"mode\":"); b.num(mode);
    b.field("width",m.d); b.field("parameters",parameters(m.d));
    b.field("heap_bytes",heap_pages()*65536ull);
    b.field("steps",done); b.field("lm",language); b.field("ballots",votes);
    b.field("avg_loss_micro",done?u32(sum*1e6f/done+.5f):0); b.field("correct",hits);
    b.field("fp",m.fingerprint()); b.field("work_instructions",mut);
    b.field("time_ns",stamp); b.field("instructions",perf(0)); b.add("}");
    for(u32 i=0;i<=b.n;i++) report[i]=b.text[i];
    send(report);
}
static bool healthy(Result r){return r.loss>=0 && r.loss<76;}
API("canister_update run") void run(){
    if(!allowed()) return send("{\"error\":\"forbidden\"}");
    const u8 tag[]={'D','I','D','L',0,4,0x79,0x79,0x79,0x79};
    u8 h[10];u32 args[4];
    if(arg_size()!=26) return send("{\"error\":\"expected four nat32\"}");
    arg_copy(h,0,10);arg_copy(args,10,16);
    if(!equal(h,tag,10)) return send("{\"error\":\"bad types\"}");
    u32 mode=args[0],d=args[1],expected=args[2],n=args[3];
    u64 stamp=now(),start=perf(0);
    if(!mode){
        if(d<8||d>MAX_D||n||expected) return send("{\"error\":\"reset arguments\"}");
        if(!reset(d)) return send("{\"error\":\"memory.grow failed\"}");
        return finish(0,0,0,0,perf(0)-start,stamp);
    }
    if(!m.d||d!=m.d||mode>3||!n||n>10000||expected!=language+votes)
        return send("{\"error\":\"check mode, width, step or count\"}");
    // mode 3 measures the first language window without changing weights.
    if(mode==3 && n!=1) return send("{\"error\":\"probe count\"}");
    u32 done=0,hits=0; float loss=0;
    while(done<n) {
        auto s=mode==3?task(0,1):task(mode==1?language:votes,mode);
        Result r=mode==3?m.forward(s):m.train(s);
        if(!healthy(r)) {trap("non-finite loss",15);return;}
        loss+=r.loss; hits+=(s.target==r.predicted); done++;
        if(mode==1) language++;
        if(mode==2) votes++;
        // A single update is atomic on the IC. Bound microbatches, never
        // stop part way through an SGD step. The network enforces a hard cap.
        if(perf(0)-start>=4000000000ull) break;
    }
    finish(mode,done,loss,hits,perf(0)-start,stamp);
}
API("canister_query status") void status(){
    Buf b; b.add("{\"runner_disabled\":"); b.add((sealed||now()>=RUNNER_END)?"true":"false");
    b.add(",\"last\":"); b.add(report); b.add("}"); send(b.text);
}
API("canister_update seal") void seal(){
    if(!allowed()) return send("{\"error\":\"forbidden\"}");
    sealed=true; send("{\"runner_disabled\":true}");
}
API("canister_query forecast") void forecast(){
    if(!m.d||m.d>256) return send("{\"error\":\"forecast accepts width 8..256\"}");
    Buf b; b.add("[");
    for(u32 i=0;i<n_test;i++){if(i)b.add(",");b.num(u32(score(m,test_set[i])*1e6f+.5f));}
    b.add("]"); send(b.text);
}
// Standard Candid single blob, encoded by icp-cli as one vec nat8 type.
static int blob(u8 *dest,u32 cap){
    const u8 tag[]={'D','I','D','L',1,0x6d,0x7b,1,0};
    u8 h[11];u32 size=arg_size();
    if(size<11||size>cap+11) return -1;
    arg_copy(h,0,11);
    if(!equal(h,tag,9))return -1;
    u32 n=h[9],start=10;
    if(n>=128) {n=(n&127)+128*h[10];start++;}
    if(n>cap||start+n!=size) return -1;
    arg_copy(dest,start,n);
    return int(n);
}
API("canister_query classify") void classify(){
    if(!m.d||m.d>256) return send("{\"error\":\"unsupported width\"}");
    Case c;
    if(blob((u8*)&c,sizeof(c))!=sizeof(c)) return send("{\"error\":\"bad fields\"}");
    for(auto &f:c.fields){
        if(!f.count||f.count>24) return send("{\"error\":\"bad length\"}");
        for(u32 i=0;i<f.count;i++) if(f.ids[i]<2||f.ids[i]>=V) return send("{\"error\":\"bad id\"}");
    }
    Buf b; b.add("{\"historical_adopt_score_ppm\":"); b.num(u32(score(m,c)*1e6f+.5f));b.add("}");send(b.text);
}
API("canister_query evaluate") void evaluate(){
    if(!m.d||m.d>128) return send("{\"error\":\"unsupported width\"}");
    Triple data[96];int bytes=blob((u8*)data,sizeof(data));
    if(bytes<=0||bytes%6) return send("{\"error\":\"expected triples\"}");
    u32 n=u32(bytes)/6,hits=0;float loss=0;
    for(u32 i=0;i<n;i++){
        auto t=data[i];
        if(t.a>=V||t.b>=V||t.c>=V) return send("{\"error\":\"bad id\"}");
        auto r=m.forward({t.a,t.b,t.c}); loss+=r.loss; hits+=r.predicted==t.c;
    }
    Buf b; b.add("{\"n\":"); b.num(n); b.field("correct",hits);
    b.field("avg_loss_micro",u32(loss*1e6f/n+.5f));b.add("}");send(b.text);
}

#ifdef GOVERNANCE_DEMO
#include "policy.hpp"
// This deterministic case checks arithmetic and highlights missing evidence.
// No simulation outcome is used to authorize a vote.
API("canister_query review") void review() {
    auto a=policy::audit();
    auto choice=policy::decide(policy::assess(a));
    Buf b;
    b.add("{\"case\":144944,\"topology\":143190,\"policy\":\"SSGI research v1\",\"decision\":\"");
    b.add(policy::name(choice)); b.add("\",\"totals_match\":");
    b.add(a.consistent?"true":"false");
    b.field("listed",a.nodes); b.field("mainnet_paid",a.mainnet);
    b.field("optional_cloud",a.optional); b.field("largest_mainnet_allocation",a.largest);
    b.field("non_sev_subnets",a.eligible);
    b.add(",\"scope\":\"Only the two motion tables. Full simultaneous assignment is a scenario.\"");
    b.add(",\"unverified\":[\"safety and fallback\",\"placement and spare capacity\",");
    b.add("\"independent operators and country limits\",\"net value\",\"independent reproduction\"]}");
    send(b.text);
}
// Installation is the only automatic job. Rerun the fixed local corpus on-chain
// so the delivered module contains neither learned weights nor a lab signing key.
static void train_demo(){
    u64 start=perf(0),stamp=now();
    if(!reset(64)) {trap("allocation failed",17);return;}
    for(u32 i=0;i<n_lm;i++){m.train(task(i,1));language++;}
    for(u32 i=0;i<4*n_train;i++){m.train(task(i,2));votes++;}
    if(m.fingerprint()!=2297676983u){trap("replay mismatch",15);return;}
    sealed=true;
    Buf b;b.add("{\"mode\":4");b.field("width",m.d);
    b.field("parameters",parameters(m.d));b.field("heap_bytes",heap_pages()*65536ull);
    b.field("lm",language);b.field("ballots",votes);b.field("fp",m.fingerprint());
    b.field("time_ns",stamp);b.field("work_instructions",perf(0)-start);b.add("}");
    for(u32 i=0;i<=b.n;i++) report[i]=b.text[i];
}
API("canister_init") void init_demo(){train_demo();}
API("canister_post_upgrade") void replace_demo(){train_demo();}
#endif
