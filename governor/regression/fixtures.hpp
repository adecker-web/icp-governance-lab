// MIT. Only builds bounded test canisters. No network, filesystem, dynamic loading
// or externally supplied instructions. Also compiled natively for V8 cross-checks.
namespace fixtures {
constexpr u32 ceiling[]={1600,51000,64,1200,4096,24000};
constexpr u32 typical[]={32,48,7,16,128,512};
constexpr u32 maxBytes=400000;
struct Writer{
    u8 buf[maxBytes];u32 n;
    void byte(u32 x){require(n<maxBytes);buf[n++]=u8(x);}
    void leb(u32 x){do{byte((x&127)|(x>127?128:0));x>>=7;}while(x);}
    void str(const char *s){while(*s)byte(*s++);}
    void digits(u32 i){byte(48+i/1000);byte(48+i/100%10);byte(48+i/10%10);byte(48+i%10);}
    void section(u32 id,Writer& b){
        byte(id);leb(b.n);for(u32 i=0;i<b.n;i++)byte(b.buf[i]);b.n=0;
    }
};
static Writer w,b;
// Independent module for each boundary. The sole import is ic0.msg_reply.
// Query methods share a body. Aliases of one global exercise total exports.
static void build(u32 k,u32 size){
    require(k<6 && size && size<=ceiling[k]);
    w.n=b.n=0;
    w.byte(0);w.str("asm");w.byte(1);w.byte(0);w.byte(0);w.byte(0);
    b.byte(1);b.byte(96);b.byte(0);b.byte(0);w.section(1,b);
    b.byte(1);b.byte(3);b.str("ic0");b.byte(9);b.str("msg_reply");b.byte(0);b.byte(0);w.section(2,b);
    u32 nf=k==1?size:1;
    b.leb(nf);for(u32 i=0;i<nf;i++)b.byte(0);w.section(3,b);
    b.byte(1);b.byte(0);b.byte(1);w.section(5,b);
    u32 ng=k==0?size:1;b.leb(ng);
    for(u32 i=0;i<ng;i++){b.byte(127);b.byte(0);b.byte(65);b.byte(0);b.byte(11);}
    w.section(6,b);
    u32 methods=k==3?size:1, aliases=k==4&&size>2?size-2:0;
    b.leb(methods+1+aliases);
    b.byte(6);b.str("memory");b.byte(2);b.byte(0);
    for(u32 i=0;i<methods;i++){
        b.leb(15+(k==5?size:4));b.str("canister_query ");
        if(k==5){for(u32 j=0;j<size;j++)b.byte(120);}else b.digits(i);
        b.byte(0);b.byte(1);
    }
    for(u32 i=0;i<aliases;i++){b.byte(5);b.str("g");b.digits(i);b.byte(3);b.byte(0);}
    w.section(7,b);
    b.leb(nf);
    for(u32 i=0;i<nf;i++){
        if(i==0){b.byte(4);b.byte(0);b.byte(16);b.byte(0);b.byte(11);}
        else{b.byte(2);b.byte(0);b.byte(11);}
    }
    w.section(10,b);
    if(k==2)for(u32 i=0;i<size;i++){
        b.byte(15);b.str("icp:public ");b.digits(i);b.byte(1);w.section(0,b);
    }
}
struct Reader{
    u32 p;
    u8 next(){require(p<w.n);return w.buf[p++];}
    u32 leb(){u32 x=0;for(u32 j=0;j<=28;j+=7){u8 q=next();x|=u32(q&127)<<j;if(!(q&128))return x;}require(false);return 0;}
};
// Parse our own closed grammar, count the emitted declarations, check the six
// revision-specific limits and interpret the test query with a reply counter.
static u8 execute(const u32* caps,u32 k,u32 size){
    Reader r{8};u32 counts[6]={},body=0;
    while(r.p<w.n){
        u8 tag=r.next();u32 len=r.leb(),end=r.p+len;require(end<=w.n);
        if(tag==0)counts[2]++;
        if(tag==3)counts[1]=r.leb();
        if(tag==6)counts[0]=r.leb();
        if(tag==7){
            counts[4]=r.leb();
            for(u32 i=0;i<counts[4];i++){
                u32 m=r.leb();r.p+=m;u8 kind=r.next();u32 idx=r.leb();
                if(kind==0){require(idx==1&&m>15);counts[3]++;counts[5]+=m-15;}
            }
            require(r.p==end);
        }
        if(tag==10){require(r.leb()==counts[1]&&r.leb()==4);body=r.p;}
        r.p=end;
    }
    require(counts[k]==size&&body>0);
    for(u32 i=0;i<6;i++)if(caps[i]&&counts[i]>caps[i])return u8(i+1);
    r.p=body;require(r.next()==0);
    u32 replies=0;
    while(true){u8 op=r.next();if(op==11)break;require(op==16&&r.next()==0);replies++;}
    require(replies==1);return 0;
}
static u32 decode(const u8* a){
    return a[0]|u32(a[1])<<8|u32(a[2])<<16|u32(a[3])<<24;
}
static void write(u8* a,u32 v){for(u32 i=0;i<4;i++)a[i]=u8(v>>(i*8));}
constexpr u32 requestLen=51;
static u8 results[100];
template<class Save> u32 runSuite(const u8* packet,Save save){
    require(packet[0]<6&&packet[1]<6&&packet[2]<3);
    u32 a[6],c[6],n=0;
    for(u32 i=0;i<6;i++){a[i]=decode(packet+3+i*4);c[i]=decode(packet+27+i*4);}
    u32 j=packet[0],l=packet[1];if(l==j)l=(j+1)%6;
    for(u32 slot=0;slot<2;slot++){u32 k=slot?l:j;
        // Prioritize a newly imposed ceiling. Unchanged limits get a size
        // chosen by the plan. Independent replay uses exactly these bytes.
        bool changed=c[k]&&(a[k]>c[k]||(k==4&&!a[k]));
        u32 mid=changed?c[k]:typical[k]*(1+packet[2]);
        if(mid>=ceiling[k])mid=ceiling[k]-1;
        if(mid<4)mid=4;
        for(u32 v=mid-1;v<=mid+1;v++){
            build(k,v);u8 was=execute(a,k,v),now=execute(c,k,v);
            save(k,v,was,now);
            results[n++]=u8(k);write(results+n,v);n+=4;
            results[n++]=was;results[n++]=now;write(results+n,w.n);n+=4;
        }
    }
    return n;
}
}
#ifndef HOST_TEST
API("canister_update run") void runFixtures(){
    auth();
    const u8 h[]={68,73,68,76,1,109,123,1,0,fixtures::requestLen};
    u8 buf[sizeof h+fixtures::requestLen];
    require(arg_size()==sizeof buf);arg_copy(buf,0,sizeof buf);
    for(u32 i=0;i<sizeof h;i++)require(buf[i]==h[i]);
    u32 n=fixtures::runSuite(buf+sizeof h,[](u32,u32,u8,u8){});
    append(h,sizeof h-1);const u8 z=u8(n);append(&z,1);append(fixtures::results,n);reply();
}
#endif
