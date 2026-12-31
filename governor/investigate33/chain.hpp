#pragma once
// Only the exact current Candid result type and a contiguous ledger-resident
// range are accepted by this worker. Off-chain replay also supports archives.
namespace chain {
using namespace lm;
struct Block {u64 amount,fee;u32 timestamp,kind;};
static_assert(sizeof(Block)==24);
static Block rows[range33];
inline bool same(const u8* p,const u8* q,u32 n){
 for(u32 i=0;i<n;i++)if(p[i]!=q[i])return false;
 return true;
}
struct Slice {
 const u8 *p;u32 n;
 bool number(u64 &v){
   v=0;
   for(u32 j=0;j<10&&n;j++){
     u8 b=*p++;--n;
     if(j==9&&b>1)return false;
     v|=u64(b&127)<<(7*j);
     if(b<128)return true;
   }
   return false;
 }
 bool blob(Slice& s){
   u64 len;if(!number(len)||len>n)return false;
   s={p,u32(len)};p+=len;n-=len;return true;
 }
 u64 little()const{
   u64 v=0;for(int i=0;i<8;i++)v|=u64(p[i])<<(8*i);return v;
 }
};
struct Fields {
 Slice f[8]{};
 bool parse(Slice s){
   unsigned seen=0;
   while(s.n){
     u64 tag;if(!s.number(tag)||tag<8||tag>=64)return false;
     u32 k=tag>>3;
     if(seen&(1u<<k))return false;
     seen|=1u<<k;
     if((tag&7)==2){if(!s.blob(f[k]))return false;}
     else if((tag&7)==0){u64 discard;if(!s.number(discard))return false;}
     else return false;
   }
   return true;
 }
};
inline bool amount(Slice s,u64 &v){
 if(!s.p)return false;
 v=0;if(!s.n)return true;
 u64 tag;
 return s.number(tag)&&tag==8&&s.number(v)&&!s.n;
}
inline bool decode(Slice b,Block& row,const u8* previous){
 Fields envelope,parent,transfer,details;u64 ts=0;
 if(!envelope.parse(b)||!parent.parse(envelope.f[1])||parent.f[1].n!=32||
    !same(parent.f[1].p,previous,32)||!amount(envelope.f[2],ts)||!transfer.parse(envelope.f[3]))return false;
 int op=0;
 for(int k=1;k<=3;k++)if(transfer.f[k].p){if(op)return false;op=k;}
 if(!op||!details.parse(transfer.f[op])||!amount(details.f[3],row.amount))return false;
 row.fee=0;row.timestamp=u32(ts/1000000000ULL);row.kind=op-1;
 if(op==3){
   if(!amount(details.f[4],row.fee))return false;
   if(details.f[5].p){if(row.amount||details.f[6].p)return false;row.kind=3;}
 }
 return row.amount<1000000000000000ULL&&row.fee<100000000ULL;
}
inline bool authenticate(const u8* raw,u32 size,u8* table){
 if(size<sizeof type33||!same(raw,type33,sizeof type33))return false;
 Slice s{raw+sizeof type33,size-sizeof type33},buf{};
 u64 cert=0,count=0;
 if(!s.number(cert)||cert>1||(cert&&!s.blob(buf))||!s.number(count)||count!=range33)return false;
 u8 hash[32];
 for(u32 i=0;i<range33;i++){
   if(!s.blob(buf)||!decode(buf,rows[i],i?hash:parent33))return false;
   digest(buf.p,buf.n,hash);
 }
 if(!same(hash,tip33,32)||s.n!=17||s.little()<start33+range33||s.p[16]!=0)return false;
 s.p+=8;
 if(s.little()!=start33)return false;
 digest(reinterpret_cast<const u8*>(rows),sizeof rows,hash);
 if(!same(hash,expected33,32))return false;
 for(int i=0;i<32;i++)table[i]=hash[i];
 return true;
}
struct Case{const char* text;const char* brief;int metric,first,last;bool two;long long claim;};
struct Evidence{int verdict;long long value;};
inline Evidence check(const Case& c,int route){
 if(c.first<0||c.first>c.last||c.last>=int(range33))return {2,0};
 long long v[5]{};
 for(int i=c.first;i<=c.last;i++){
    if(c.two&&i!=c.first&&i!=c.last)continue;
    const auto& b=rows[i];
    if(b.kind<3)v[b.kind]+=b.amount;
    v[3]+=b.fee;
 }
 v[4]=v[1]-v[0]-v[3];
 return {route!=c.metric?2:int(v[c.metric]!=c.claim),v[c.metric]};
}
}
