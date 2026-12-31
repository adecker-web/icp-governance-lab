#pragma once
namespace audit {
using Amount=long long;
struct Block {int op;Amount principal,fee;};
struct Claim {
 const char *text,*data;
 int metric,count,offset[3];
 Amount amount,transfer,cash[3];
};
struct Checks {int routed,typed,joint;};
// 0 supports, 1 rejects, 2 defers. Type and route have distinct provenance.
inline Checks check(const Claim& c,const Block* blocks,int length,int route){
 if(c.cash[0]>=0){
    if(c.cash[1]+c.cash[2]+c.amount>c.cash[0])return {1,1,1};
    return {2,2,2};
 }
 Amount v[5]={0,0,c.transfer,0,0};
 if(!c.count&&!c.transfer)return {2,2,2};
 for(int j=0;j<c.count;j++){
   const auto k=c.offset[j];
   for(int i=0;i<j;i++)if(c.offset[i]==k)return {1,1,1};
   if(k<0||k>=length)return {2,2,2};
   const auto& b=blocks[k];
   if(b.op<3)v[b.op]+=b.principal;
   v[3]+=b.fee;
 }
 v[4]=v[1]-v[0]-v[3];
 int r=route==5?2:int(c.amount!=v[route]);
 int t=int(c.amount!=v[c.metric]);
 return {r,t,route==c.metric?r:2};
}
}
