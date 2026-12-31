// Phase 30. All inputs are public and fixed at build time. The fee is inside the bill.
// Unpaid awards are explicit liabilities. An unlocked token never gets counted twice.
#pragma once
#include "../economics/model.hpp"
namespace revenue {
struct Product{ double compute,outside; };
struct Scenario30{ double n,fx,node,ai,fresh,speed,overhead,collected; };
#include "revenue.hpp"
constexpr int count=3*2*82,worlds=12;
struct Result{ I64 v[39]; };
struct Picks{ I64 funded,descending,best,stable,validCount,fundedCount,descendingCount; };
struct Study{ unsigned char inputs[288];Result rows[worlds][count];Picks picks[worlds]; };
static_assert(sizeof pins==288&&sizeof(Study)==1843008);
inline double min(double a,double b){return a<b?a:b;}
inline I64 rounded(double a){return economic::whole(economic::whole(a*1e5)/1e5);}
inline I64 ratio(double a){return rounded(a*1e6);}
struct Path{
 double supply=initial[0],unpaid=0,earned=0,minted=0;
 void step(double flow,double speed,double rate){
   const double redemption=unpaid*speed,award=supply*rate;
   supply+=flow+redemption;unpaid+=award-redemption;
   earned+=award;minted+=redemption;
 }
};
inline bool evaluate(const economic::Rates &f,const Scenario30 &s,int id,Result &out){
 auto p=offers[id/164];
 const int fee=id/2%82;
 const bool retire=id%2;
 const double n=s.n,gross=n*price,net=gross*s.collected,compute=p.compute*n,external=p.outside*n,overhead=s.overhead*n;
 const double fees=fee*n*s.collected,margin=net-compute-external-overhead-fees;
 const bool ok=n?margin>=floorUSD*n-1e-6:id==0;
 const double x=initial[4]*s.fx,speed=s.speed*f.residual/initial[2];
 const double nodes=(f.nodeXdr*usd+compute*increment)*s.node,ai=s.ai*usd/12;
 const double payNode=min(nodes,fees),payAI=min(ai,fees-payNode),rest=fees-payNode-payAI;
 const double burn=retire?rest:0,held=rest-burn;
 const double missing=nodes-payNode+ai-payAI;
 const double cycle=compute*s.fresh,organic=f.demandXdr/x+f.fees;
 const double exitBurn=organic+(cycle+burn)/(usd*x),stakeBurn=organic+(cycle+(retire?fees-payNode:0))/(usd*x);
 const double currentBurn=organic+cycle/(usd*x),gov=(ai-payAI)/(usd*x);
 Path exit,stake,current;
 double old=initial[2],old1=0,node1=0,yearOpen=initial[0],worst=-1e12;
 int crossover=0,years=0;
 auto *v=out.v;
 for(int t=1;t<=240;t++){
   const double redeemed=old*speed,prior=redeemed+(t==1?initial[3]:0);
   old-=redeemed;
   const double nodeRate=usd*(t==1?initial[5]:x),provider=(nodes-payNode)/nodeRate;
   exit.step(prior+provider+gov-exitBurn,speed,0);
   stake.step(prior+provider-stakeBurn,speed,f.awardsPerIcp);
   current.step(prior+nodes/nodeRate-currentBurn,speed,f.awardsPerIcp);
   // A fixed FX scenario can exhaust spendable ICP. Mark it outside
   // the domain rather than reward an impossible negative denominator.
   if(exit.supply<=0||stake.supply<=initial[1]||current.supply<=initial[1]){
      for(int k=0;k<39;k++)v[k]=0;
      v[0]=-1;return true;
   }
   if(!(old>=0))return false;
   if(!crossover&&exit.supply<stake.supply-1e-6)crossover=t;
   if(t<=12){old1+=prior;node1+=provider;}
   if(t%12==0){
     double change=exit.supply-yearOpen;
     if(change>worst)worst=change;
     years+=change< -1e-6;yearOpen=exit.supply;
   }
   if(t==12){v[20]=rounded(stake.earned);v[21]=rounded(stake.minted);
     v[22]=rounded(stake.supply-initial[0]);v[23]=rounded(exit.supply-initial[0]);}
   if(t==12||t==60||t==120||t==240)
     v[t==12?31:t==60?32:t==120?33:34]=ratio((stake.supply+stake.unpaid+old)/(exit.supply+old));
 }
 v[0]=ok;
 const double annual[]={gross,net,compute,external,overhead,margin,fees,nodes,ai,payNode,payAI,held,burn,missing,cycle};
 for(int i=0;i<15;i++)v[i+1]=rounded(12*annual[i]);
 v[16]=rounded(old1);v[17]=rounded(node1);v[18]=rounded(12*gov);v[19]=rounded(12*exitBurn);
 v[24]=crossover;v[25]=rounded(worst);v[26]=years;
 v[27]=rounded(exit.supply);v[28]=rounded(stake.supply);v[29]=rounded(stake.unpaid);v[30]=rounded(old);
 const double a=(stake.supply+stake.unpaid+old)/(exit.supply+old);
 const double b=(current.supply+current.unpaid+old)/(exit.supply+old);
 v[35]=ratio(a/(1+stake.earned/initial[1]));v[36]=ratio(b);
 v[37]=ratio(b/(1+current.earned/initial[1]));v[38]=ratio(stake.supply/exit.supply);
 return true;
}
inline bool run(Study &study){
 const auto f=economic::fit(6);
 for(int i=0;i<288;i++)study.inputs[i]=pins[i];
 for(int w=0;w<worlds;w++){
    auto rows=study.rows[w];auto &p=study.picks[w];p={-1,-1,-1,-1,0,0,0};
    for(int j=0;j<count;j++){
       if(!evaluate(f,scenarios30[w],j,rows[j]))return false;
       auto v=rows[j].v;
       if(v[0]!=1)continue;
       p.validCount++;
       if(v[14]>0)continue;
       p.fundedCount++;
       auto update=[&](I64& index,bool low){
         const I64 a=j/2%82,b=index/2%82;
         if(index<0||(low&&a!=b?a<b:v[27]!=rows[index].v[27]?v[27]<rows[index].v[27]:a<b))index=j;
       };
       update(p.funded,true);update(p.best,false);
       if(v[26]==20){p.descendingCount++;update(p.descending,true);update(p.stable,false);}
    }
 }
 return true;
}
}
