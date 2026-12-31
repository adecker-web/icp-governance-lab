// Phase 29. Run synthetic rules and economic scenarios locally at install.
// There are no wallet, payment, policy update or voting methods.
#pragma once
#include "../growth/search.hpp"
namespace verification {
using growth::min;
using growth::max;
using growth::rounded;
using growth::usd;
using growth::cut;
using growth::tol;
using growth::Accounts;
using opt::positive;
struct Service {
 double qty,batch,bytes,inst,calls,raw,delivered,signs,gib,outside,alt,minutes;
 double incidents,loss,prevent,errors,cost;
};
struct Test {double shared,protection,labor,fresh,fx;int reserve;double wins;};
struct Subnet {double used,memory;};
struct Fixture {int kind,time,module,auth,a,b,c,expected;};
#include "verification.hpp"
constexpr int C=8,N=765,F=36,K=10;
constexpr double Mi=1048576,Gi=1024*Mi;
using Row=I64[F];
using Pick=I64[K];
struct Study {unsigned char inputs[256],decisions[48];Row rows[C][N];Pick picks[C];};
static_assert(sizeof(Study)==304+8*C*(N*F+K)&&sizeof(pins)==256&&sizeof(fixtures)/sizeof(Fixture)==48);
inline bool agree(I64 a,I64 b){return a*100<=b*101&&b*100<=a*101;}
inline bool accept(const Fixture& x){
 const I64 a=x.a,b=x.b,c=x.c;
 if(x.module!=29||x.auth!=1||x.time<100||x.time>105||a<0||b<0||c<0)return false;
 switch(x.kind){
  case 0:return a>0&&a<=b&&c==1;
  case 1:return a>0&&!b&&!c;
  case 2:return a&&b&&c&&(agree(a,b)||agree(b,c)||agree(a,c));
  case 3:return a&&b&&a*b==c;
  case 4:return a&&a==b&&a==c;
  case 5:return a==200&&b==200&&c==200;
  default:return false;
 }
}
struct Basket {double fraction,work;};
inline Basket evaluate(const Test& s,int left,int right,int units,double fee,Row& r){
 const int n=sizeof(sample)/sizeof(Subnet);
 double limits[]={0,0,n*ingress,n*deliveredMiB,n*rawMiB,sign};
 for(const auto& a:sample){
  limits[0]+=share*positive(subnetCpu-a.used);
  limits[1]+=share*positive(subnetGiB-a.memory/Gi);
 }
 double use[6]={},peak=-1,calls=0,cost=0,profit=0,accepted=0,work=0,low=1e9;
 r[0]=r[1]=0;
 for(int side=0;side<2;side++){
  const int i=side==0?left:right;
  const double frac=side==0?units*.25:1-units*.25;
  if(!frac)continue;
  const auto& a=offers[i];
  const double q=a.qty,requests=q*a.calls,updates=q/a.batch;
  const double each=http+wireByte*(requestBytes+a.raw)+perMs*latencyMs+transform+deliveredByte*a.delivered;
  const double cycles=(base+perGiB*a.gib)*seconds+updates*(update+ingressFee+byte*a.bytes)
                        +q*(a.inst+a.signs*signFee)+requests*each;
  const double bill=cycles/1e12*usd;
  const double net=growth::monthly-bill-a.outside-fee;
  const double value=a.alt+s.labor*minute*a.minutes+a.incidents*a.loss*a.prevent*s.protection-q*a.errors*a.cost;
  if(value>=buyer)r[0]|=1<<i;
  if(net>=margin)r[1]|=1<<i;
  if(value>=buyer&&net>=margin){accepted+=frac;work+=frac*cycles/1e12;}
  low=min(low,value);cost+=bill*frac;profit+=net*frac;
  const double agents=goal*frac,perSec=agents/seconds;
  use[0]+=perSec*(a.inst*q+requests*transform);
  use[1]+=agents*a.gib;
  use[2]+=perSec*updates;
  use[3]+=perSec*requests*a.delivered/Mi;
  use[4]+=perSec*requests*a.raw/Mi;
  use[5]+=perSec*q*a.signs;
  calls+=perSec*requests;
 }
 for(int j=0;j<6;j++)if(use[j]/limits[j]>peak){peak=use[j]/limits[j];r[8]=j;}
 r[2]=rounded(goal*accepted);r[3]=rounded(low*100);r[4]=rounded(cost*100);
 r[5]=rounded(cost*100*s.fresh);r[6]=rounded(profit*100);
 r[7]=rounded(peak*1e6);r[9]=rounded(calls);r[28]=peak<=1;
 return {accepted,work};
}
struct Flight {double available,program;};
// Preserve the common opening ledger and apply any FX shock to both paths.
inline bool step(Accounts& a,const economic::Rates& f,int t,bool stake,double nodes,double budget,double burn,double rate){
 const double convert=a.maturity*(f.residual/initial[2]);
 const double award=stake?a.supply*f.awardsPerIcp:0;
 a.earned+=award;a.maturity+=award-convert;
 a.supply+=convert+(t==1?initial[3]:0)+nodes/(t==1?initial[5]:rate)+(budget-burn)/rate-f.fees;
 return a.supply>0&&a.maturity>=0&&a.supply<1.e11;
}
inline bool solve(const economic::Rates& f,const Test& s,const Basket& b,const Flight* path,
                  double fee,int k,Row& r){
 const auto& w=opt::worlds[growth::world];
 const double start=f.demandXdr*w.responsive,background=f.demandXdr-start;
 Accounts exit={initial[0],initial[2],0},ref={};
 double organic=start,value=0,liquid=0,former=0,weight=1;
 double before=0,prev=0,paid=0,control=0,cover=0;
 double low=goal,worst=-1e12,floor=1e12,parity=1e12,gap=0;
 bool retained=true,match=true;
 for(int t=1;t<=growth::monthsTotal;t++){
  const int m=t-cut;
  const bool post=m>0;
  const double rate=initial[4]*(post?s.fx:1);
  if(t%12==1){
   if(t>1)organic*=1+w.growth;
   if(post){
    weight/=1+opt::discount;before=exit.supply;prev=ref.earned;
    paid=control=cover=0;
   }
  }
  const double active=path[t].available*b.fraction,units=path[t].available*b.work;
  const double fresh=units*s.fresh,settlement=active*fee/usd;
  const double work=post?organic*(1-w.loss):organic;
  const double revenue=work+fresh;
  const double efficiency=m>12?opt::savings[k]*w.realization:0;
  const double nodes=f.nodeXdr*(1-efficiency)+w.capacity*(positive(work-start)+units);
  const double budget=path[t].program+(post?w.replacement/12:0)+(m==1?opt::investment[k]:0);
  if(!step(exit,f,t,!post,nodes,budget,background+revenue+settlement,rate))return false;
  if(t>=growth::deadline&&active+tol<(t<cut?growth::target:goal))retained=false;
  if(t==growth::deadline)r[10]=rounded(active);
  if(t==cut){r[11]=rounded(active);ref=exit;ref.earned=exit.earned=0;}
  if(!post)continue;
  low=min(low,active);
  if(t==growth::monthsTotal){
   r[13]=rounded(active);r[14]=rounded(12*growth::monthly*active);r[15]=rounded(12*usd*fresh);
   r[16]=rounded(12*active*fee);
  }
  const double same=units*s.shared;
  const double baseNodes=f.nodeXdr+w.capacity*(positive(organic-start)+same);
  if(!step(ref,f,t,true,baseNodes,0,background+organic+same*s.fresh+settlement*s.shared,rate))return false;
  // Settlement changes supply only. It never increases paid compute.
  paid+=revenue;control+=organic+same*s.fresh;
  cover+=fresh+settlement-units*w.capacity-budget;
  if(m%12)continue;
  const double net=exit.supply-before;
  gap=max(gap,(net+1)*rate*usd);
  worst=max(worst,net);floor=min(floor,cover);
  match=match&&cover/rate+tol>=ref.earned-prev;
  value+=weight*paid/(exit.supply+exit.maturity);
  const double v=weight*control/(ref.supply+ref.maturity);
  liquid+=v;former+=v*(1+ref.earned/initial[1]);
  parity=min(parity,value/max(liquid,former));
  for(int j=0;j<4;j++)if(m==12*opt::horizons[j])r[17+j]=rounded(net);
 }
 r[12]=rounded(low);r[21]=rounded(exit.supply);
 r[22]=rounded(worst);r[23]=rounded(floor);r[24]=economic::whole(value*1e9);
 r[25]=rounded(value*1e6/liquid);r[26]=rounded(value*1e6/former);r[27]=rounded(parity*1e6);
 r[29]=retained;r[30]=floor>=-tol;r[31]=worst<=-1+tol;r[32]=parity>=1;
 r[33]=r[2]==goal&&r[28]&&retained&&r[30]&&r[31]&&r[32];r[34]=match;r[35]=rounded(gap);
 return exit.earned==0&&ref.earned>0&&parity>0;
}
inline bool better(const Row (&rows)[N],int i,I64 best){
 if(best<0)return true;
 int j=int(best-1);
 if(rows[i][24]!=rows[j][24])return rows[i][24]>rows[j][24];
 return i%15<j%15;
}
inline bool run(Study& st){
 for(int i=0;i<256;i++)st.inputs[i]=pins[i];
 for(int j=0;j<48;j++){
  st.decisions[j]=accept(fixtures[j]);
  if(st.decisions[j]!=fixtures[j].expected)return false;
 }
 const auto f=economic::fit(6);
 for(int h=0;h<C;h++){
  const auto& s=tests[h];
  Flight path[growth::monthsTotal+1];
  growth::Book book[3]={};
  growth::Plan plan={{1,2,1},s.reserve,1,0,2};
  const growth::Case sales={s.wins,1,1,0,0,0};
  for(int t=1;t<=growth::monthsTotal;t++){
   auto m=growth::acquire(t,sales,plan,book);
   path[t]={min(goal,m.count),(m.marketing+m.count*growth::support[1])/usd};
  }
  auto& rows=st.rows[h];auto& p=st.picks[h];
  for(int j=0;j<K;j++)p[j]=0;
  p[0]=p[2]=p[4]=-1;
  int i=0;
  for(int type=0;type<2;type++)for(int a=0;a<6;a++)
   for(int b=type?a+1:a;b<(type?6:a+1);b++)for(int q=type?1:4;q<=(type?3:4);q++)
    for(int fee=0;fee<5;fee++)for(int k=0;k<3;k++,i++){
     Row& r=rows[i];
     auto basket=evaluate(s,a,b,q,fees[fee],r);
     if(!solve(f,s,basket,path,fees[fee],k,r))return false;
     p[5]+=r[2]==goal;p[6]+=r[29];p[7]+=r[31];p[8]+=r[32];
     if(!r[33])continue;
     int ix=fee?2:0;
     p[ix+1]++;p[9]+=r[34];
     if(better(rows,i,p[ix]))p[ix]=i+1;
     if(type&&fee&&better(rows,i,p[4]))p[4]=i+1;
    }
  if(i!=N)return false;
 }
 return true;
}
}
