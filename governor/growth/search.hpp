// Independent Training Lab implementation. The funnel controls new sales.
// No actual agents are provisioned, invoiced or given spending authority.
#pragma once
#include "../optimizer/search.hpp"
namespace growth {
using economic::whole;
using opt::positive;
struct Channel {
 double reach,pilot,close,seats;
 int lag;
 double perLead,overhead,churn[2];
};
struct Case {double wins,churn,fresh,shared,capacity,drop;};
#include "growth.hpp"
constexpr int C=8,N=540,F=52,K=8,cut=48,monthsTotal=288;
constexpr double tol=1e-6;
using Row=I64[F];
using Pick=I64[K];
struct Study {unsigned char pins[160]; Row rows[C][N]; Pick picks[C];};
static_assert(sizeof(Study)==160+8*C*(N*F+K));
static_assert(sizeof(digests)==160);
inline double min(double a,double b){return a<b?a:b;}
inline double max(double a,double b){return a>b?a:b;}
inline I64 rounded(double a){return whole(whole(a*1e5)/1e5);}
struct Book {
 double active,arrivals[5],cohort;
};
struct Flow {double count,adds,lost,marketing,buyers,old;};
struct Plan {int share[3],reserve,managed,rate,capex;};

inline Flow acquire(int t,const Case& s,const Plan& p,Book (&books)[3]){
 Flow m={};
 const bool post=t>cut;
 const double price=opt::tariffs[p.rate];
 const auto& w=opt::worlds[world];
 for(int c=0;c<3;c++){
  if(!p.share[c])continue;
  auto &b=books[c];
  const auto &a=channels[c];
  double keep=1-a.churn[p.managed]*s.churn;
  if(t==cut+1){
   keep*=1-w.loss-(price>1?premiumLoss:0);
   if(c==1)keep*=1-s.drop;
  }
  const double lost=b.active*(1-keep),arrived=b.arrivals[0];
  b.active=b.active*keep+arrived;
  if(t==cut)b.cohort=b.active;
  if(post)b.cohort*=keep;
  // Forecast the book at delivery. There is no foreknowledge of a shock.
  const double survive=1-a.churn[p.managed]*s.churn;
  double forecast=b.active;
  for(int i=0;i<a.lag;i++){
   const double next=i+1<a.lag?b.arrivals[i+1]:0;
   b.arrivals[i]=next;
   forecast=forecast*survive+next;
  }
  const double volume=goals[p.reserve]*p.share[c]/4.0;
  const double per=a.pilot*a.close*a.seats*s.wins/(post?price:1);
  const double n=min(a.reach*min(1,double(t)/ramp),positive(volume-forecast)/per);
  b.arrivals[a.lag-1]=n*per;
  m.count+=b.active;m.lost+=lost;m.adds+=arrived;
  m.marketing+=n*a.perLead+a.overhead;
  m.buyers+=b.active/a.seats;m.old+=b.cohort;
 }
 return m;
}

struct Accounts {double supply,maturity,earned;};
inline bool step(Accounts& a,const economic::Rates& f,int t,bool stake,double nodes,double program,double burn){
 const double rate=initial[4];
 const double converted=a.maturity*(f.residual/initial[2]);
 const double award=stake?a.supply*f.awardsPerIcp:0;
 a.earned+=award;a.maturity+=award-converted;
 a.supply+=converted+(t==1?initial[3]:0)+nodes/(t==1?initial[5]:rate)+(program-burn)/rate-f.fees;
 return a.supply>0&&a.maturity>=0&&a.supply<1.e11;
}
inline bool solve(const economic::Rates& f,const Case& s,const Plan& p,Row &out){
 Book books[3]={};
 Accounts exit={initial[0],initial[2],0},ref={};
 const auto &w=opt::worlds[world];
 const double rate=initial[4],start=f.demandXdr*w.responsive,other=f.demandXdr-start;
 double organic=start,price=opt::tariffs[p.rate],costPV=0,peak=0;
 double proofLow=1e9,postLow=1e9,allAdds=0,proofAdds=0,losses=0,promo=0,service=0,invoices=0;
 double added=0,lost=0,bill=0,purchases=0,netFunds=0,annualPaid=0,benchPaid=0;
 double atCut=0,before=0,prevAward=0,mostNet=-1.e12,leastFunds=1.e12,weakest=1.e12;
 double value=0,liquid=0,former=0,weight=1,costFactor=1;
 int hit=-1,lowMonth=0;
 bool awardMatch=true;
 for(int t=1;t<=monthsTotal;t++){
  const int m=t-cut;
  const bool post=m>0;
  if((t-1)%12==0){
   if(t>1)organic*=1+w.growth;
   costFactor/=1+opt::discount;
   if(post){
    weight/=1+opt::discount;
    before=exit.supply;prevAward=ref.earned;
    added=lost=bill=purchases=netFunds=annualPaid=benchPaid=0;
   }
  }
  const Flow sales=acquire(t,s,p,books);
  const double active=sales.count,care=active*support[p.managed],cost=care+sales.marketing;
  const double investment=m==1?opt::investment[p.capex]:0;
  const double D=active*monthly*s.fresh/usd;
  const double tariff=post?price:1;
  const double work=post?organic*(1-w.loss)/tariff:organic;
  const double paid=work*tariff+D;
  const double saving=m>12?opt::savings[p.capex]*w.realization:0;
  const double nodes=f.nodeXdr*(1-saving)+s.capacity*(positive(work-start)+D/tariff);
  const double program=cost/usd+investment+(post?w.replacement/12:0);
  costPV+=(cost+investment*usd)*costFactor;peak=max(peak,cost);
  if(!step(exit,f,t,!post,nodes,program,other+paid))return false;
  if(hit<0&&active+tol>=target)hit=t;
  allAdds+=sales.adds;
  if(!post){
   if(t%12==0)out[t/12]=rounded(active);
   if(t>=deadline)proofLow=min(proofLow,active);
   proofAdds+=sales.adds;losses+=sales.lost;promo+=sales.marketing;service+=care;invoices+=active*monthly;
   if(t==cut){
    atCut=active;ref=exit;ref.earned=exit.earned=0;
    out[16]=rounded(sales.buyers);out[23]=rounded(exit.supply);out[24]=rounded(exit.maturity);
   }
   continue;
  }
  if(m==1)out[6]=rounded(active);
  if(active+tol<postLow){postLow=active;lowMonth=m;}
  if(t==monthsTotal)out[9]=rounded(active);
  const double shared=D*s.shared;
  const double benchmarkNodes=f.nodeXdr+s.capacity*(positive(organic-start)+shared);
  if(!step(ref,f,t,true,benchmarkNodes,0,other+organic+shared))return false;
  annualPaid+=paid;benchPaid+=organic+shared;
  netFunds+=D*(1-s.capacity/tariff)-program;
  bill+=cost;added+=sales.adds;lost+=sales.lost;purchases+=active*monthly*s.fresh;
  if(m%12)continue;
  const double net=exit.supply-before;
  mostNet=max(mostNet,net);leastFunds=min(leastFunds,netFunds);
  awardMatch=awardMatch&&netFunds/rate+tol>=ref.earned-prevAward;
  value+=weight*annualPaid/(exit.supply+exit.maturity);
  double v=weight*benchPaid/(ref.supply+ref.maturity);
  liquid+=v;former+=v*(1+ref.earned/initial[1]);
  weakest=min(weakest,value/max(former,liquid));
  if(m==12){
   out[17]=rounded(added);out[18]=rounded(lost);out[19]=rounded(bill);out[20]=rounded(purchases);
   out[41]=rounded(sales.old*1e6/atCut);
  }
  if(t==monthsTotal){out[21]=rounded(bill);out[22]=rounded(added/12);}
  for(int i=0;i<4;i++)if(m==12*opt::horizons[i]){
   out[25+i]=rounded(net);out[29+i]=rounded(exit.supply);
  }
 }
 out[0]=hit;out[5]=rounded(proofLow);out[7]=rounded(postLow);out[8]=lowMonth;
 out[10]=rounded(proofAdds);out[11]=rounded(losses);out[12]=rounded(promo);out[13]=rounded(service);
 out[14]=rounded(invoices);out[15]=rounded(invoices*s.fresh);
 out[33]=rounded(mostNet);out[34]=rounded(leastFunds);out[35]=whole(value*1e9);
 out[36]=rounded(value*1e6/liquid);out[37]=rounded(value*1e6/former);out[38]=rounded(weakest*1e6);
 out[39]=rounded(ref.supply);out[40]=rounded(ref.earned);out[42]=rounded(allAdds);
 out[43]=proofLow+tol>=target;out[44]=postLow+tol>=target;out[45]=leastFunds>=-tol;
 out[46]=mostNet<=-1+tol;out[47]=weakest>=1;out[48]=out[43]&&out[44]&&out[45]&&out[46]&&out[47];
 out[49]=awardMatch;out[50]=rounded(peak);out[51]=rounded(costPV);
 return exit.earned==0&&ref.earned>0&&weakest>0;
}
inline void choose(const Row (&rows)[N],Pick &pick){
 for(int j=0;j<K;j++)pick[j]=0;
 int best=-1,low=-1;
 for(int i=0;i<N;i++){
  const auto &r=rows[i];
  pick[3]+=r[43]&&r[44];pick[4]+=r[45];pick[5]+=r[46];pick[6]+=r[47];
  if(!r[48])continue;
  pick[1]++;pick[7]+=r[49];
  if(best<0||r[35]>rows[best][35]||(r[35]==rows[best][35]&&r[51]<rows[best][51]))best=i;
  if(low<0||r[51]<rows[low][51])low=i;
 }
 pick[0]=best<0?-1:best+1;pick[2]=low<0?-1:low+1;
}
inline bool run(Study& study){
 for(int i=0;i<160;i++)study.pins[i]=digests[i];
 const auto f=economic::fit(6);
 for(int s=0;s<C;s++){
  int n=0;
  for(int d=0;d<=4;d++)for(int a=0;a<=4-d;a++)
   for(int b=0;b<2;b++)for(int r=0;r<2;r++)for(int t=0;t<3;t++)for(int k=0;k<3;k++){
    Plan p={{d,a,4-d-a},b,r,t,k};
    if(!solve(f,tests[s],p,study.rows[s][n++]))return false;
   }
  if(n!=N)return false;
  choose(study.rows[s],study.picks[s]);
 }
 return true;
}
}
