#pragma once
// Compute every policy and commit to every result, including infeasible combinations.
namespace value35 {
using namespace lm;
struct Case{const char* text;int world,allow;};
struct Scenario{double base,agentCost,agentLoss,engineYield,engineLoss,fresh,multiple,sell,buy,depth,premium,node,ai,speed;};
#include "grid35.hpp"
struct Plan{int id,cents,agent,engine,total;};
struct Row{int id,value,end,worst,former,liquid,first,exit,space,parity;};
struct Grid{int eligible,parity;Row pick[4];u8 leaf[32];};
struct Bundle{Grid grids[20];int id,score,weak,count;};
struct Entry{double agents,arr,ratio;};
static_assert(sizeof(Grid)==200&&sizeof(Bundle)==4016);
static_assert(sizeof(worlds)/sizeof(Scenario)==20&&sizeof(fees)/sizeof(int)==44);
static Entry series[241];
static Row rows[4004];
static Plan plans[4004];
static int score[4004],weak[4004];
static double smaller(double a,double b){return a<b?a:b;}
static int nearest(double x){return int(x+(x<0?-.5:.5));}
static void setup(int w){
 const Scenario& v=worlds[w];
 const double net=locked*v.sell-locked*v.buy,depth=(supply-locked)*v.depth;
 const double impact=net>=0?1/(1+net/depth):1-net/depth;
 double q=1,n=0,arr=0;
 for(int i=0;i<=240;i++){
   series[i]={n,arr,(1+(impact-1)*q)*premiums[w][i]};
   q*=fade;n=n*(1-v.agentLoss)+unit/12/v.agentCost;
   arr=arr*(1-v.engineLoss)+unit/12*v.engineYield;
 }
}
static double market(const Scenario& v,const Plan& p,const Entry& e){
 return opening+v.multiple*(p.agent*e.agents*price*12+p.engine*e.arr);
}
static bool simulate(const Scenario& v,const Plan& p,Row& out){
 if(v.base<=0||price-compute-outside-cost-p.cents/100.<5-1e-8)return false;
 const double ai=v.ai*usd/12,red=redemption*v.speed;
 const double fixed=annualBase/12*v.node+ai+p.total*unit/12;
 const double contribution=p.cents/100.-increment*compute*v.node;
 if(v.base*contribution<fixed-1e-7)return false;
 double e=supply,h=e,old=legacy,unpaid=0,earned=0,last=e;
 double low=1e30,worst=1e30,first=0,former=0,liquid=0;
 for(int t=0;t<240;t++){
   const auto &a=series[t],&b=series[t+1];
   const double n=v.base+p.agent*a.agents,retire=n*contribution-fixed;
   if(retire< -1e-7)return false;
   const double extra=p.engine*a.arr/12*v.fresh,cash=nonfee*usd+n*compute+extra+retire;
   const double left=t==0?pending:0,V=market(v,p,a),x=V*a.ratio/(e+old+left),y=V/(h+unpaid+old+left);
   const double due=old*red+left,mint=unpaid*red,award=h*rates[t];
   const double burned=fee+cash/x,ref=fee+(cash+ai)/y;
   old-=old*red;unpaid+=award-mint;earned+=award;e+=due-burned;h+=due+mint-ref;
   low=smaller(low,smaller(e-locked-buffer,h-locked-(earned-unpaid)-buffer));
   if(low<0)return false;
   if(t%12!=11)continue;
   const double change=e-last;last=e;
   if(change>=-1e-6)return false;
   if(t==11)first=change;
   liquid=b.ratio*(h+unpaid+old)/(e+old);
   former=liquid/(1+earned/locked);
   worst=smaller(worst,smaller(liquid,former));
 }
 if(liquid<1)return false;
 out={p.id,nearest(market(v,p,series[240])/opening*1e6),nearest(smaller(liquid,former)*1e6),nearest(worst*1e6),
   nearest(former*1e6),nearest(liquid*1e6),nearest(first),nearest(e),nearest(low),int(former>=1)};
 return true;
}
static bool prefer(const Row& a,const Row& b,int j){
 if(b.id<0)return true;
 const auto &x=plans[a.id],&y=plans[b.id];
 if(j==3&&x.total!=y.total)return x.total<y.total;
 if(j==0&&a.value!=b.value)return a.value>b.value;
 if(j==2&&a.worst!=b.worst)return a.worst>b.worst;
 if(a.end!=b.end)return a.end>b.end;
 if(a.value!=b.value)return a.value>b.value;
 if(a.worst!=b.worst)return a.worst>b.worst;
 if(x.total!=y.total)return x.total<y.total;
 return x.cents!=y.cents?x.cents<y.cents:a.id<b.id;
}
static void scan(int w,Bundle& result){
 setup(w);
 auto& g=result.grids[w];g={};
 for(auto& p:g.pick)p.id=-1;
 int id=0;
 for(int total=0;total<=12;total++)for(int a=0;a<=total;a++)for(int c:fees){
   const Plan p={id,c,a,total-a,total};plans[id]=p;
   auto& r=rows[id++];r={};r.id=-1;
   if(!simulate(worlds[w],p,r))continue;
   g.eligible++;g.parity+=r.parity;
   for(int j=0;j<3+r.parity;j++)if(prefer(r,g.pick[j],j))g.pick[j]=r;
 }
 if(id!=4004)__builtin_trap();
 digest(reinterpret_cast<const u8*>(rows),sizeof rows,g.leaf);
 if(w>=16)return;
 for(int i=0;i<4004;i++){
   if(!w)score[i]=weak[i]=2147483647;
   const auto& r=rows[i];
   if(r.id<0){score[i]=-1;continue;}
   const int rel=nearest(1e6*r.value/g.pick[0].value);
   if(rel<score[i])score[i]=rel;
   if(r.end<weak[i])weak[i]=r.end;
 }
 if(w==15){
   result.id=-1;
   for(int i=0;i<4004;i++)if(score[i]>=0){
     result.count++;
     if(result.id<0||score[i]>result.score||(score[i]==result.score&&weak[i]>result.weak)){
       result.id=i;result.score=score[i];result.weak=weak[i];
     }
   }
 }
}
static int kind(int id){
 if(id<0)return 4;
 const auto& p=plans[id];
 return int(p.agent>0)+2*int(p.engine>0);
}
static int menu(const Grid& g,int allow){
 int val=0;
 for(int i=3;i>=0;i--)val=5*val+((allow&(1<<i))?kind(g.pick[i].id):4);
 return val;
}
}
