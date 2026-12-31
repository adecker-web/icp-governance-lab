#pragma once
// Same economics as the browser replay. Compute cash and maturity independently on both paths.
namespace premium36 {
using namespace lm;
struct Scenario{double unique,bp,cost,yieldCloud,fresh,multiple,ramp,sell,bids,spread;};
struct Case{const char* text;int world,allow;};
#include "grid36.hpp"
struct Plan{int id,agent,cloud,total;};
struct Row{int id,lift,price,former,liquid,worst,space,first,exit,flags;};
struct Grid{int eligible,hits,dual,annual;Row pick[4];u8 leaf[32];};
struct Bundle{Grid grids[20];};
static_assert(sizeof(Grid)==208&&sizeof(Bundle)==4160);
static_assert(sizeof(worlds)/sizeof(Scenario)==20);
struct Entry{double n,r,a,c,common,risk,shock;};
struct Flow{double shared,exit,shock,retire,other,cash,control;};
static Entry series[241];
static Row rows[1225];
static Plan plans[1225];
static double smaller(double a,double b){return a<b?a:b;}
static int nearest(double x){return int(x+(x<0?-.5:.5));}
static void setup(const Scenario& v){
 const double net=locked*v.sell-locked*v.bids,depth=.25*(supply-locked);
 const double impact=net>=0?1/(1+net/depth):1-net/depth;
 double n=0,r=0,a=0,c=0,fade=1;
 for(int t=0;t<=240;t++){
   const double cut=v.bp/10000*smaller(t/v.ramp,1);
   series[t]={49000+n,r,a,c,opening+5*(n*1200+r),opening*cut/(v.spread-cut),1+(impact-1)*fade};
   n=n*.985+3000000./12/1500;r=r*.982+500000./12*1.5;
   a=a*.985+unit/12/v.cost;c=c*.982+unit/12*v.yieldCloud;fade*=.9;
 }
}
static Flow flows(const Scenario& v,const Plan& p,int t){
 const auto& m=series[t];
 const double k=1-v.unique,agents=p.agent*m.a,rent=p.cloud*m.c,added=(agents*1200+rent)*v.multiple;
 const double n=m.n+agents,h=m.n+agents*k,shared=m.common+k*added,exit=shared+v.unique*added+m.risk;
 const double campaign=(3500000+p.total*unit)/12,ai=500000*usd/12,nodes=annualBase/12+increment*n*compute;
 const double retire=n*62-nodes-ai-campaign,other=h*62-(annualBase/12+increment*h*compute)-campaign;
 const double common=nonfee*usd+m.r*.5/12;
 return {shared,exit,m.shock,retire,other,common+n*compute+retire+rent*v.fresh/12,common+h*compute+other+rent*k*v.fresh/12};
}
static bool simulate(const Scenario& v,const Plan& p,Row& out){
 double e=supply,h=e,old=legacy,unpaid=0,earned=0,last=e;
 double low=1e30,worst=1e30,first=0,former=0,liquid=0,price=0;
 auto m=flows(v,p,0);
 for(int t=0;t<240;t++){
   if(m.retire<0||m.other<0||m.exit<=0)return false;
   const double left=t==0?pending:0;
   const double x=m.exit*m.shock/(e+old+left),y=m.shared/(h+unpaid+old+left);
   const double due=old*redemption+left,mint=unpaid*redemption,award=h*rates[t];
   const double burned=fee+m.cash/x,ref=fee+m.control/y;
   old-=old*redemption;unpaid+=award-mint;earned+=award;e+=due-burned;h+=due+mint-ref;
   low=smaller(low,smaller(e-locked-buffer,h-locked-(earned-unpaid)-buffer));
   if(low<0)return false;
   m=flows(v,p,t+1);
   if(t%12!=11)continue;
   const double change=e-last;last=e;
   if(change>=-1e-6)return false;
   if(t==11)first=change;
   price=m.exit*m.shock/(e+old);
   const double benchmark=m.shared/(h+unpaid+old);
   liquid=price/benchmark;former=liquid/(1+earned/locked);
   worst=smaller(worst,smaller(former,liquid));
 }
 if(liquid<1)return false;
 const double lift=m.exit/m.shared-1;
 const bool hit=m.exit>=m.shared*(1+target),parity=former>=1&&price>=originalClaim;
 out={p.id,nearest(lift*1e6),nearest(price*1e6),nearest(former*1e6),nearest(liquid*1e6),nearest(worst*1e6),
      nearest(low),nearest(first),nearest(e),int(hit)+2*int(parity)+4*int(worst>=1)};
 return true;
}
static bool prefer(const Row& a,const Row& b,int j){
 if(b.id<0)return true;
 const auto &x=plans[a.id],&y=plans[b.id];
 if(j<2&&x.total!=y.total)return x.total<y.total;
 if(a.price!=b.price)return a.price>b.price;
 if(a.former!=b.former)return a.former>b.former;
 if(a.worst!=b.worst)return a.worst>b.worst;
 if(x.total!=y.total)return x.total<y.total;
 return a.id<b.id;
}
static void scan(int w,Bundle& result){
 const auto& v=worlds[w];setup(v);
 auto& g=result.grids[w];g={};
 for(auto& p:g.pick)p.id=-1;
 int id=0;
 for(int total=0;total<=48;total++)for(int a=0;a<=total;a++){
   const Plan p={id,a,total-a,total};plans[id]=p;
   auto& r=rows[id++];r={};r.id=-1;
   if(!simulate(v,p,r))continue;
   const bool hit=r.flags&1,both=(r.flags&3)==3;
   g.eligible++;if(hit)g.hits++;if(both)g.dual++;if(r.flags==7)g.annual++;
   for(int j=0;j<4;j++)if((j==3||(j==0?hit:both))&&prefer(r,g.pick[j],j))g.pick[j]=r;
 }
 if(id!=1225)__builtin_trap();
 digest(reinterpret_cast<const u8*>(rows),sizeof rows,g.leaf);
}
static int kind(int id){
 if(id<0)return 4;
 const auto& p=plans[id];
 return int(p.agent>0)+2*int(p.cloud>0);
}
static int menu(const Grid& g,int allow){
 int v=0;
 for(int j=3;j>=0;j--)v=5*v+((allow&(1<<j))?kind(g.pick[j].id):4);
 return v;
}
}
