#pragma once
// Standalone Wasm implementation of the public decision grid.
namespace gap {
struct Case{const char* text;int world,allow;};
struct Scenario{int n;double fx,node,ai,fresh,speed,cost,paid;};
struct Offer{double compute,outside;};
#include "grid34.hpp"
struct Plan{int k,n,cents,saved,g,liquid,former,first,exit;};
struct Grid{int funded,clears,cohort,mask;Plan picks[6];};
static_assert(sizeof(Grid)==232);
inline double smaller(double x,double y){return x<y?x:y;}
inline int nearest(double v){return int(v+(v<0?-.5:.5));}
inline int up(double x){return int(__builtin_ceil(x));}
inline int level(int i,const Plan& p){
 return i==0?p.saved:i==1?p.n:(i==2||i==5)?p.g:-int(smaller(p.liquid,p.former));
}
inline void put(Grid& grid,int i,Plan p){
 auto& q=grid.picks[i];
 if(q.k<0||level(i,p)<level(i,q)||(level(i,p)==level(i,q)&&
    (p.cents<q.cents||(p.cents==q.cents&&p.k<q.k))))q=p;
}
struct Path{
 double first,exit,liquid,former,worst,freeE,freeS;int down,grant;
 bool viable() const{return down==20&&liquid>=1;}
};
inline bool run(const Scenario& s,const Offer& o,int n,int cents,bool dynamic,Path& out){
 const double spot=usd*openingSpot*s.fx,red=redeem*s.speed;
 const double nodes=(annualBase/12+increment*n*o.compute)*s.node,ai=s.ai*usd/12;
 const double surplus=n*(cents/100.)*s.paid-nodes-ai;
 if(surplus< -1e-7)return false;
 const double add=n*o.compute*s.fresh+surplus,organic=nonfee*usd/spot+fee;
 const double burn=organic+add/spot,ref=organic+(add+ai)/spot,value=spot*(supply+legacy+pending);
 double exit=supply,stake=supply,old=legacy,unpaid=0,earned=0,last=exit;
 out={};out.freeE=out.freeS=1e30;out.worst=1;
 for(int t=0;t<240;t++){
    const double payout=old*red,mint=unpaid*red,award=stake*rates[t],due=payout+(t?0:pending);
    const double pe=dynamic?value/(exit+old+(t?0:pending)):spot;
    const double ps=dynamic?value/(stake+unpaid+old+(t?0:pending)):spot;
    old-=payout;unpaid+=award-mint;earned+=award;
    exit+=due-(dynamic?fee+(nonfee*usd+add)/pe:burn);
    stake+=due+mint-(dynamic?fee+(nonfee*usd+add+ai)/ps:ref);
    if(exit<=0||stake<=locked)return false;
    out.freeE=smaller(out.freeE,exit-locked);
    out.freeS=smaller(out.freeS,stake-locked-(earned-unpaid));
    if(t%12==11){
       const double change=exit-last;last=exit;
       if(t==11)out.first=change;
       if(change< -1e-6)out.down++;
       out.liquid=(stake+unpaid+old)/(exit+old);
       out.former=out.liquid/(1+earned/locked);
       out.worst=smaller(out.former,out.worst);
    }
 }
 out.exit=exit;
 out.grant=up((1/out.worst-1)*1e6);
 return true;
}
inline Plan make(const Path& r,int k,int n,int cents,int saved,int g=0){
 return {k,n,cents,saved,g,nearest(r.liquid*1e6),nearest(r.former*(1+g/1e6)*1e6),
    nearest(r.first),nearest(r.exit)};
}
inline void scan(int w,Grid& grid){
 grid={};for(auto& p:grid.picks)p.k=-1;
 auto& s=worlds[w];if(!s.n)return;
 for(int k=0;k<3;k++){
   auto& o=offers[k];
   const int cap=int(smaller(10000,__builtin_floor((price*s.paid-o.compute-o.outside-s.cost-margin)*100/s.paid+1e-8)));
   for(int cents=0;cents<=10000;cents++){
     int saved=up((margin+s.cost+o.compute+o.outside-price*s.paid)*100+cents*s.paid-1e-8);
     if(saved>maxSaving)break;
     if(saved<0)saved=0;
     Path a;
     if(!run(s,o,s.n,cents,false,a))continue;
     if(!saved)grid.funded++;
     if(!a.viable())continue;
     const auto p=make(a,k,s.n,cents,saved);
     if(a.former>=1){grid.clears++;put(grid,0,p);put(grid,3,p);}
     if(saved)continue;
     put(grid,4,p);
     if(a.freeE-locked*a.grant/1e6<buffer||a.freeS<buffer||a.worst*(1+a.grant/1e6)<1-1e-12)continue;
     put(grid,5,make(a,k,s.n,cents,0,a.grant));
     Path b;
     if(!run(s,o,s.n,cents,true,b)||!b.viable()||b.freeS<buffer)continue;
     int both=a.grant>b.grant?a.grant:b.grant;
     if(smaller(a.freeE,b.freeE)-locked*both/1e6>=buffer){
       grid.cohort++;put(grid,2,make(a,k,s.n,cents,0,both));
     }
   }
   for(int n=s.n;cap>=0&&n<=s.n+maxAdded;n++){
      Path a;
      if(run(s,o,n,cap,false,a)&&a.viable()&&a.former>=1){
         put(grid,1,make(a,k,n,cap,0));break;
      }
   }
 }
 for(int i=0;i<4;i++)if(grid.picks[i].k>=0)grid.mask|=1<<i;
}
}
