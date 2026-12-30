// Phase 26. Extra spending buys freshly minted cycles and incurs marginal
// capacity costs even when previously installed capacity is underused.
#pragma once
#include "../optimizer/search.hpp"
namespace demand {
using namespace opt;
#include "demand.hpp"
constexpr int N=27,T=4,A=23,B=4,J=7;
constexpr int X=limit/step;
using Row26=I64[A];
using Tier=I64[B];
struct Study {
 unsigned char pins[128];
 Row26 rows[W][N][H];
 Tier tiers[W][N][H][T];
 I64 cheapest[W][H];             // global plan IDs, or -1
 I64 picks[H][T][J];
};
static_assert(sizeof(Study)==128+8*(W*N*H*(A+T*B)+W*H+H*T*J));
struct Year {
 double supply,claims,earned,paid,agents,burn,net,discounted,liquid,former;
 double slope,annual; // ICP removed per XDR of recurring sales, to date and this year
 int valid;
};
using Years=Year[20];
inline int max(int a,int b){return a>b?a:b;}
inline I64 ppm(double n,double d){return whole(n*one/d);}
inline int money(int steps,int valid){return steps>valid?-1:steps*step;}

// Base monthly balances. Post-exit rewards are exactly zero, so supply is
// affine in the additional XDR. We track every monthly solvency boundary.
// Benchmark paths instead recompute earned maturity on the changing supply.
inline bool ledger(const economic::Rates& f,const World& w,int id,int extra,int years,Years& out){
 if(id!=0&&(id<firstExit||id>=P||extra!=0))return false;
 const int a=id/3%3,c=id%3;
 const bool staking=id==0;
 const double price=tariffs[id/9%3],rate=initial[4]*w.fx;
 double factor=staking?1:1-w.loss;
 for(int j=0;j<w.elasticity;j++)factor/=price;
 const double start=f.demandXdr*w.responsive,other=f.demandXdr-start;
 const double speed=f.residual/initial[2]*w.speed;
 double supply=initial[0],unpaid=initial[2],earned=0,organic=start,acquired=0;
 double value=0,staker=0,weight=1,slope=0;
 int valid=X;
 for(int y=0;y<years;y++){
  const double before=supply,prior=slope;
  const double ad=y<agentYears?agentBudgets[a]:0;
  const double program=(ad+(y?0:investment[c])+(staking?0:w.replacement))/12;
  const double work=(organic+acquired)*factor;
  const double paid=work*price*12+extra;
  const double nodes=f.nodeXdr*(1-(y?savings[c]*w.realization:0))
      +positive(work-start)*w.capacity+extra/12.0*w.capacity/price;
  const double burn=(other+paid/12)/rate+f.fees;
  for(int m=0;m<12;m++){
   const bool first=y==0&&m==0;
   const double nodeRate=first?initial[5]:rate;
   const double convert=unpaid*speed;
   const double reward=staking?supply*f.awardsPerIcp:0;
   unpaid+=reward-convert;earned+=reward;
   supply+=convert+(first?initial[3]:0)+nodes/nodeRate+program/rate-burn;
   if(!(supply>0&&unpaid>=0&&supply<1.e11))return false;
   if(staking)continue;
   slope+=(1/rate-w.capacity/price/nodeRate)/12;
   if(slope>0&&supply<=slope*valid*step){
    valid=int(supply/(slope*step));
    if(supply<=slope*(valid*step))--valid;
   }
  }
  weight/=1+discount;
  const double annualValue=paid/(supply+unpaid)*weight;
  value+=annualValue;staker+=annualValue*(1+earned/initial[1]);
  // Strict positivity of the derivative of (paid+D)/(claims-slope*D).
  if(!staking&&!(supply+unpaid+slope*paid>0&&valid>=0&&earned==0))return false;
  out[y]={supply,unpaid,earned,paid,acquired*factor*price*12,burn*12,supply-before,
          weight,value,staker,slope,slope-prior,valid};
  acquired=acquired*w.retention+ad*w.response*agentYieldScale[a]/12;
  organic*=1+w.growth;
 }
 return true;
}
inline double indexAt(const Years& path,int y,int x){
 const int d=x*step;
 double total=0;
 for(int k=0;k<=y;k++){
  const Year &r=path[k];
  total+=r.discounted*(r.paid+d)/(r.supply+r.claims-d*r.slope);
 }
 return total;
}
inline int parity(const Years& path,int y,double target){
 int low=-1,high=path[y].valid+1;
 while(high-low>1){
  const int mid=(low+high)/2;
  if(indexAt(path,y,mid)>=target)high=mid;else low=mid;
 }
 return high>path[y].valid?X+1:high;
}
// First step reaching a threshold. Nonpositive margins cannot cover a
// positive shortfall. Use direct inequalities to avoid rounding up a tie.
inline int required(double slope,double gap){
 // Allow one micro-ICP of arithmetic noise on an exact grid boundary.
 gap-=1e-6;
 if(gap<=0)return 0;
 if(slope<=0||gap>slope*limit)return X+1;
 const int n=int(gap/(slope*step));
 return n+(slope*(n*step)<gap);
}
inline bool solve(Study& s,const economic::Rates& f,int w,int p,const Years& ref){
 const World& model=worlds[w];
 int id=p+firstExit;
 Years path;
 if(!ledger(f,model,id,0,20,path))return false;
 int cover=0,replace=0,shrink=0,binding=1,h=0,need=0;
 for(int y=0;y<20;y++){
  const Year &r=path[y],&base=ref[y];
  const double rate=initial[4]*model.fx;
  const int pay=required(r.annual,model.replacement/rate);
  const int offset=parity(path,y,base.former);
  const int decline=required(r.annual,r.net+contraction);
  if(r.annual<0&&r.net+contraction<=0)return false; // would need a two-sided interval
  cover=max(cover,pay);replace=max(replace,offset);shrink=max(shrink,decline);
  const int next=max(cover,max(replace,shrink));
  if(next>need)binding=y+1;
  need=next;
  if(y+1!=horizons[h])continue;
  const int top=r.valid,d=money(need,top);
  auto &row=s.rows[w][p][h];
  row[0]=money(cover,top);row[1]=money(offset,top);row[2]=money(replace,top);
  row[3]=money(decline,top);row[4]=money(shrink,top);row[5]=d;row[6]=top*step;
  row[7]=whole(r.net);row[8]=whole(r.supply);row[9]=whole(whole(r.agents*1e6)/1e6);
  row[10]=whole(model.replacement);row[11]=ppm(model.capacity,tariffs[id/9%3]);
  row[12]=whole(base.earned);
  for(int i=13;i<A;i++)row[i]=-1;
  if(d>=0){
   const double value=indexAt(path,y,need),net=r.net-r.annual*d;
   row[13]=whole(net);row[14]=whole(r.supply-r.slope*d);
   row[15]=ppm(value,base.liquid);row[16]=ppm(value,base.former);
   Years shared;
   if(ledger(f,model,0,d,y+1,shared)){
    row[17]=ppm(value,shared[y].liquid);row[18]=ppm(value,shared[y].former);
   }
   row[19]=whole(r.paid+d);row[20]=whole(r.burn+d/rate);row[21]=whole(r.burn+d/rate+net);
   row[22]=binding;
   if(row[13]>-contraction||row[16]<one||row[14]<=0)return false;
   auto &best=s.cheapest[w][h];
   if(best<0||d<s.rows[w][best-firstExit][h][5]||
     (d==s.rows[w][best-firstExit][h][5]&&row[16]>s.rows[w][best-firstExit][h][16]))best=id;
  }
  for(int t=0;t<T;t++){
   auto &v=s.tiers[w][p][h][t];
   const int spend=tiersXdr[t];
   if(spend>top*step){v[0]=v[1]=v[2]=-1;v[3]=0;continue;}
   const double value=indexAt(path,y,spend/step);
   v[0]=ppm(value,base.liquid);v[1]=ppm(value,base.former);
   v[2]=whole(r.net-r.annual*spend);v[3]=d>=0&&spend>=d;
  }
  h++;
 }
 return h==H;
}
inline bool rank(Study& s,int h,int t){
 bool valid[N]={};
 I64 ideal[training][2]={};
 for(int p=0;p<N;p++){
  valid[p]=true;
  for(int w=0;w<training;w++)if(s.tiers[w][p][h][t][0]<0)valid[p]=false;
  if(!valid[p])continue;
  for(int w=0;w<training;w++)for(int g=0;g<2;g++){
   const I64 v=s.tiers[w][p][h][t][g];
   if(v<1||v>8000000000LL)return false;
   if(v>ideal[w][g])ideal[w][g]=v;
  }
 }
 auto &pick=s.picks[h][t];
 for(int j=0;j<J;j++)pick[j]=-1;
 pick[4]=0;
 for(int p=0;p<N;p++)if(valid[p]){
  I64 score=one,designPass=0,stressPass=0;
  for(int w=0;w<W;w++){
   auto &v=s.tiers[w][p][h][t];
   if(w>=training){stressPass+=v[3];continue;}
   designPass+=v[3];
   for(int g=0;g<2;g++)score=lower(score,ratio(v[g],ideal[w][g]));
  }
  if(score>pick[1]){
   pick[0]=firstExit+p;pick[1]=score;pick[2]=designPass;pick[3]=stressPass;
  }
  if(designPass==training){
   pick[4]++;
   if(score>pick[6]){pick[5]=firstExit+p;pick[6]=score;}
  }
 }
 return pick[0]>=firstExit;
}
inline bool run(Study& s){
 static_assert(sizeof(digests)==sizeof s.pins);
 for(unsigned i=0;i<sizeof digests;i++)s.pins[i]=digests[i];
 const auto f=economic::fit(6);
 for(int w=0;w<W;w++){
  Years ref;
  if(!ledger(f,worlds[w],0,0,20,ref))return false;
  for(int h=0;h<H;h++)s.cheapest[w][h]=-1;
  for(int p=0;p<N;p++)if(!solve(s,f,w,p,ref))return false;
 }
 for(int h=0;h<H;h++)for(int t=0;t<T;t++)if(!rank(s,h,t))return false;
 return true;
}
}
