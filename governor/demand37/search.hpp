#pragma once
// Independent fixed-spend path search for the query-only Training Lab.
namespace demand37 {
using namespace lm;
struct Scenario{double sell,bid,retailIn,retailOut,fundIn,fundOut,entry,keep,portable,liquidity,capture,risk,depth,marketing;};
struct Case{const char* text;int world,allow;};
#include "grid37.hpp"
struct Row{int mask,price,wealth,market,agents,first,end,minted,awards,low,checks;};
struct Grid{int direction[4],valid,parity;u8 leaf[32];};
struct Bundle{Grid grids[20];};
static_assert(sizeof(Row)==44&&sizeof(Bundle)==1120);
static_assert(sizeof(worlds)/sizeof(Scenario)==20);
static Row rows[64];
static double smaller(double a,double b){return a<b?a:b;}
static int nearest(double x){return int(x+(x<0?-.5:.5));}
static int sign(double x){return x>0?0:x<0?2:1;}
static void simulate(const Scenario& v,int mask,Row& out){
 const double retail=locked*(v.retailIn-v.retailOut),fund=locked*(v.fundIn-v.fundOut);
 const double net=(mask&2?locked*(v.sell-v.bid):0)-(mask&4?retail:0)-(mask&8?fund:0);
 const double depth=v.depth*(supply-locked),impact=net>=0?1/(1+net/depth):1-net/depth;
 const double campaign=v.marketing*3500000/12,ai=500000*usd/12;
 const double joins=v.marketing*3000000/12/1500*(1+v.portable/100)*(1+(mask&16?v.entry:0)/100);
 const double keep=.985+(mask&16?v.keep:0)/10000,bp=mask&32?v.liquidity+v.capture-v.risk:0;
 double e=supply,old=legacy,unpaid=0,earned=0,last=e,n=0,rent=0,fade=1;
 double low=1e30,first=0,price=0,wealth=0,market=0;
 bool down=true;
 for(int t=0;t<=240;t++){
   const double left=t==0?pending:0,netRate=bp/10000*smaller(t/120.,1);
   const double repriced=opening*netRate/(.1-netRate);
   market=opening+5*(n*1200+rent)+repriced;
   price=market*(1+(impact-1)*fade)/(e+old+unpaid+left);
   wealth=price*(1+earned/locked);
   const double accounts=49000+n,nodes=annualBase/12+increment*accounts*compute;
   const double surplus=accounts*62-nodes-ai-campaign;
   if(surplus<0||price<=0)__builtin_trap();
   if(t>0&&t%12==0){
     const double delta=e-last;last=e;
     if(t==12)first=delta;
     if(delta>=-1e-6)down=false;
   }
   if(t==240)break;
   const double cash=nonfee*usd+accounts*compute+rent*.5/12+surplus;
   const double due=old*redemption+left,mint=unpaid*redemption,award=mask&1?0:e*rates[t];
   const double removed=fee+cash/price;
   old-=old*redemption;unpaid+=award-mint;earned+=award;e+=due+mint-removed;
   low=smaller(low,e-locked-(earned-unpaid)-buffer);
   n=n*keep+joins;rent=rent*.982+v.marketing*500000/12*1.5;fade*=.9;
 }
 out={mask,nearest(price*1e6),nearest(wealth*1e6),nearest(market/10),nearest((49000+n)*1000),
      nearest(first),nearest(e),nearest(earned-unpaid),nearest(earned),nearest(low),int(down)+2*int(low>=0)};
}
static void scan(int w,Bundle& result){
 const auto& v=worlds[w];
 auto& g=result.grids[w];g={};
 for(int mask=0;mask<64;mask++)simulate(v,mask,rows[mask]);
 const auto &a=rows[0],&b=rows[63];
 const int liquid=sign(b.price-a.price),former=sign(b.price-a.wealth);
 g.direction[0]=sign(v.retailIn-v.retailOut);g.direction[1]=sign(v.fundIn-v.fundOut);
 g.direction[2]=sign(b.agents-a.agents);g.direction[3]=liquid==former?liquid:3;
 g.valid=int((a.checks&2)!=0&&b.checks==3);g.parity=int(b.price>=a.price&&b.price>=a.wealth);
 digest(reinterpret_cast<const u8*>(rows),sizeof rows,g.leaf);
}
static int menu(const Grid& g,int allow){
 int v=0;
 for(int j=3;j>=0;j--)v=5*v+((allow&(1<<j))?g.direction[j]:4);
 return v;
}
}
