#pragma once
// Phase 30's matched comparison with cent pricing in place of integer fees.
#include "fine33.hpp"
namespace proposals {
struct Plan{int product,fee,liquid,former,first,net20;};
struct Set{int funded,down,floor95,parity;Plan picks[4];};
static_assert(sizeof(Set)==112);
inline int floor(const Plan& p){return p.former<p.liquid?p.former:p.liquid;}
inline void consider(Plan& best,const Plan& p,bool high){
 const bool better=high&&floor(p)!=floor(best)?floor(p)>floor(best):
   p.fee!=best.fee?p.fee<best.fee:floor(p)>floor(best);
 if(best.product<0||better)best=p;
}
inline void search(Set& result,int w){
 using namespace revenue;
 const auto f=economic::fit(6);
 const auto& s=scenarios30[w];
 result={};for(auto& p:result.picks)p.product=-1;
 if(s.n<=0)return;
 for(int product=0;product<3;product++){
    const auto& offer=offers[product];
    const double gross=s.n*price*s.collected;
    const double cost=(f.nodeXdr*usd+offer.compute*s.n*increment)*s.node+s.ai*usd/12;
    for(int cents=0;cents<=10000;cents++){
       const double fees=cents/100.*s.n*s.collected;
       if(gross-offer.compute*s.n-offer.outside*s.n-s.overhead*s.n-fees<s.n*floorUSD-1e-6)break;
       if(fees+1e-6<cost)continue;
       Result r{};
       if(!evaluate(f,s,product*164+1,r,cents))__builtin_trap();
       const auto* v=r.v;
       if(v[0]!=1||v[14])continue;
       result.funded++;
       if(v[26]!=20||v[34]<1000000)continue;
       result.down++;
       const Plan p{product,cents,int(v[34]),int(v[35]),int(v[23]),int(v[27])};
       consider(result.picks[0],p,false);consider(result.picks[2],p,true);
       if(p.former>=950000){result.floor95++;consider(result.picks[3],p,false);}
       if(p.former>=1000000){result.parity++;consider(result.picks[1],p,false);}
    }
 }
}
}
