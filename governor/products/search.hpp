// Phase 28. The installation computes the entire product grid. There are
// no sales, network requests, user data or mutable operational methods.
#pragma once
#include "../growth/search.hpp"
namespace products {
using growth::min;
using growth::max;
using growth::rounded;
using growth::usd;
using growth::cut;
using growth::tol;
using opt::positive;
struct Service {double qty,batch,bytes,inst,calls,raw,delivered,signs,gib,outside,alt,minutes;};
struct Scenario {double credit,volume,fresh,shared,headroom,wins;};
struct Subnet {double used,memory;};
#include "products.hpp"
constexpr int N=756,F=37,K=10,C=8;
constexpr double Mi=1048576,Gi=1024*Mi,tariff=opt::tariffs[2];
static_assert(growth::goals[1]==goal&&sizeof(pins)==224);
using Row=I64[F];
using Pick=I64[K];
struct Study {unsigned char hashes[224]; Row rows[C][N]; Pick picks[C];};
static_assert(sizeof(Study)==224+8*C*(N*F+K));

struct Flight {double active,expense;};
struct Basket {double accepted,work;bool diversified;};
inline Basket evaluate(const Scenario& s,const int (&mix)[6],Row &r){
 const int n=sizeof(sample)/sizeof(Subnet);
 double limits[]={0,0,n*ingress,n*deliveredMiB,n*rawMiB,sign};
 for(const auto& a:sample){
  limits[0]+=share*positive(subnetCpu-a.used);
  limits[1]+=share*positive(subnetGiB-a.memory/Gi);
 }
 double use[6]={},calls=0,cost=0,margin=0,qualified=0;
 int yes=0;bool diverse=true;
 r[0]=r[1]=0;
 for(int i=0;i<6;i++){
  if(!mix[i])continue;
  if(mix[i]>3)diverse=false;
  const auto& a=offers[i];
  const double q=a.qty*s.volume,requests=q*a.calls,updates=q/a.batch,store=a.gib*s.volume;
  const double each=http+wireByte*(requestBytes+a.raw)+perMs*latencyMs+transform+deliveredByte*a.delivered;
  const double cycles=(base+perGiB*store)*seconds+updates*(update+ingressFee+byte*a.bytes)
                        +q*(a.inst+a.signs*signFee)+requests*each;
  const double bill=cycles/1e12*usd*tariff;
  const double net=growth::monthly-bill-a.outside*s.volume;
  const bool buyer=s.volume*(a.alt+s.credit*minuteUsd*a.minutes)>=buyerHurdle;
  const bool vendor=net>=vendorFloor;
  if(buyer)r[0]|=1<<i;
  if(vendor)r[1]|=1<<i;
  if(buyer&&vendor){yes+=mix[i];qualified+=mix[i]*cycles/1e12/5;}
  // Unit economics and load are for the entire proposed book. Only
  // qualifying sales reach the ledger. Every slot incurs acquisition cost.
  cost+=mix[i]*bill/5;
  margin+=mix[i]*net/5;
  double agents=goal*mix[i]/5,perSec=agents/seconds;
  use[0]+=perSec*(a.inst*q+requests*transform);
  use[1]+=agents*store;
  use[2]+=perSec*updates;
  use[3]+=perSec*requests*a.delivered/Mi;
  use[4]+=perSec*requests*a.raw/Mi;
  use[5]+=perSec*q*a.signs;
  calls+=perSec*requests;
 }
 r[2]=rounded(yes*goal/5);
 r[3]=rounded(cost*100);r[4]=rounded(cost*s.fresh*100);r[5]=rounded(margin*100);
 r[30]=1;
 for(int j=0;j<6;j++){
  double pressure=use[j]/(limits[j]*s.headroom);
  r[6+j]=rounded(pressure*1e6);
  if(pressure>1)r[30]=0;
 }
 r[12]=rounded(calls);
 return {yes/5.0,qualified,diverse};
}

inline bool solve(const economic::Rates& f,const Scenario& s,const Basket& b,
                  const Flight* path,int k,Row &r){
 const auto& w=opt::worlds[growth::world];
 const double start=f.demandXdr*w.responsive,background=f.demandXdr-start;
 growth::Accounts exit={initial[0],initial[2],0},ref={};
 double organic=start,value=0,liquid=0,former=0,weight=1;
 double before=0,prev=0,paid=0,control=0,cover=0;
 double low=goal,worst=-1e12,floor=1e12,parity=1e12;
 bool retained=true,match=true;
 for(int t=1;t<=growth::monthsTotal;t++){
  const int m=t-cut;
  const bool post=m>0;
  if(t%12==1){
   if(t>1)organic*=1+w.growth;
   if(post){
    weight/=1+opt::discount;before=exit.supply;prev=ref.earned;
    paid=control=cover=0;
   }
  }
  const double price=post?tariff:1;
  const double active=path[t].active*b.accepted,units=path[t].active*b.work;
  const double fresh=units*s.fresh*price;
  const double work=post?organic*(1-w.loss)/price:organic;
  const double revenue=work*price+fresh;
  const double efficiency=m>12?opt::savings[k]*w.realization:0;
  const double nodes=f.nodeXdr*(1-efficiency)+w.capacity*(positive(work-start)+units);
  const double budget=path[t].expense+(post?w.replacement/12:0)+(m==1?opt::investment[k]:0);
  if(!growth::step(exit,f,t,!post,nodes,budget,background+revenue))return false;
  if(t>=growth::deadline&&active+tol<growth::target)retained=false;
  if((t==cut||t==growth::monthsTotal)&&active+tol<goal)retained=false;
  if(t==growth::deadline)r[13]=rounded(active);
  if(t==cut){
   r[14]=rounded(active);ref=exit;ref.earned=exit.earned=0;
  }
  if(!post)continue;
  low=min(low,active);
  if(t==growth::monthsTotal){
   r[16]=rounded(active);r[17]=rounded(12*growth::monthly*active);r[18]=rounded(12*usd*fresh);
  }
  double same=units*s.shared;
  double baseNodes=f.nodeXdr+w.capacity*(positive(organic-start)+same);
  if(!growth::step(ref,f,t,true,baseNodes,0,background+organic+same*s.fresh))return false;
  paid+=revenue;control+=organic+same*s.fresh;
  cover+=fresh-units*w.capacity-budget;
  if(m%12)continue;
  double net=exit.supply-before;
  worst=max(worst,net);floor=min(floor,cover);
  match=match&&cover/initial[4]+tol>=ref.earned-prev;
  value+=weight*paid/(exit.supply+exit.maturity);
  double v=weight*control/(ref.supply+ref.maturity);
  liquid+=v;former+=v*(1+ref.earned/initial[1]);
  parity=min(parity,value/max(liquid,former));
  for(int j=0;j<4;j++)if(m==12*opt::horizons[j])r[19+j]=rounded(net);
 }
 r[15]=rounded(low);r[23]=rounded(exit.supply);
 r[24]=rounded(worst);r[25]=rounded(floor);r[26]=economic::whole(value*1e9);
 r[27]=rounded(value*1e6/liquid);r[28]=rounded(value*1e6/former);r[29]=rounded(parity*1e6);
 r[31]=retained;r[32]=floor>=-tol;r[33]=worst<=-1+tol;r[34]=parity>=1;
 r[35]=r[2]==goal&&r[30]&&retained&&r[32]&&r[33]&&r[34];r[36]=match;
 return exit.earned==0&&ref.earned>0&&parity>0;
}
inline bool better(const Row (&rows)[N],int i,int best){
 if(best<0)return true;
 if(rows[i][26]!=rows[best][26])return rows[i][26]>rows[best][26];
 return i%3<best%3;
}
inline bool run(Study& st){
 for(int i=0;i<224;i++)st.hashes[i]=pins[i];
 const auto f=economic::fit(6);
 for(int h=0;h<C;h++){
  const auto& s=scenarios[h];
  Flight path[growth::monthsTotal+1];
  growth::Book book[3]={};
  growth::Plan plan={{1,2,1},1,1,2,2};
  const growth::Case sales={s.wins,1,1,0,0,0};
  for(int t=1;t<=growth::monthsTotal;t++){
   auto m=growth::acquire(t,sales,plan,book);
   path[t]={m.count,(m.marketing+m.count*growth::support[1])/usd};
  }
  auto& rows=st.rows[h];auto& p=st.picks[h];
  for(int j=0;j<K;j++)p[j]=0;
  int i=0,win=-1,div=-1;
  for(int a=0;a<=5;a++)for(int b=0;b<=5-a;b++)for(int c=0;c<=5-a-b;c++)
   for(int d=0;d<=5-a-b-c;d++)for(int e=0;e<=5-a-b-c-d;e++)for(int k=0;k<3;k++,i++){
    int mix[]={a,b,c,d,e,5-a-b-c-d-e};
    Row& r=rows[i];
    auto basket=evaluate(s,mix,r);
    if(!solve(f,s,basket,path,k,r))return false;
    p[3]+=r[2]==goal;
    for(int j=0;j<5;j++)p[4+j]+=r[30+j];
    if(!r[35])continue;
    p[1]++;p[9]+=r[36];
    if(better(rows,i,win))win=i;
    if(basket.diversified&&better(rows,i,div))div=i;
   }
  if(i!=N)return false;
  p[0]=win<0?-1:win+1;p[2]=div<0?-1:div+1;
 }
 return true;
}
}
