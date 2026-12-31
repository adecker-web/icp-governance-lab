#pragma once
// Research-only. There is no execution route from this calculation.
namespace risk38 {
using namespace lm;
struct Scenario{const char* groups[6];int checks,cap,bidLow,bidHigh,rateLow,rateHigh;};
struct Case{const char* text;int world,allow;};
#include "grid38.hpp"
struct Row{int mask,seats,families,approves,blocks,op,owner,host,controller,source,familiesLeft;};
struct Point{int bid,rate,first,last,weakest,year,valid;};
struct Grid{int direction[4],valid,parity,total,safe;u8 leaf[32],joint[32];};
struct Bundle{Grid grids[20];};
static_assert(sizeof(Row)==44&&sizeof(Point)==28&&sizeof(Bundle)==1920);
static_assert(sizeof(worlds)/sizeof(Scenario)==20);
static Row rows[128];
static Point points[13500];
static double minD(double a,double b){return a<b?a:b;}
static int imin(int a,int b){return a<b?a:b;}
static int count(const char* ids,int mask){
 unsigned found=0;int n=0;
 for(int i=0;i<7;i++)if(mask&(1<<i)){
   const unsigned bit=1u<<(ids[i]-'0');
   n+=!(found&bit);found|=bit;
 }
 return n;
}
static int biggest(const char* ids){
 int result=0;
 for(int j=0;j<7;j++){
  int n=0;for(int i=0;i<7;i++)n+=ids[i]==ids[j];
  if(n>result)result=n;
 }
 return result;
}
static int claims(double factor){
 double due=pending,old=legacy;
 for(int i=0;i<12;i++){const double x=old*redemption*factor;due+=x;old-=x;}
 return int(__builtin_ceil(due));
}
static int interval(int l,int h,int target){return l==-999?3:l>=target?0:h<target?1:2;}
static Point test(int bid,int rate){
 Point r={bid,rate,0,0,2147483647,0,1};
 const double net=locked*(.1-.05)-locked*(bid/10000.);
 const double depth=.25*(supply-locked),impact=net>=0?1/(1+net/depth):1-net/depth;
 double e=supply,old=legacy,last=e,n=0,rent=0,fade=1;
 for(int t=0;t<=240;t++){
   const double left=t==0?pending:0,netRate=rate/10000.*minD(t/120.,1);
   const double repriced=opening*netRate/(.1-netRate);
   const double market=opening+5*(n*1200+rent)+repriced;
   const double price=market*(1+(impact-1)*fade)/(e+old+left);
   const double accounts=49000+n,nodes=annualBase/12+increment*accounts*compute;
   const double surplus=accounts*62-nodes-500000*usd/12-3500000./12;
   if(surplus<0||price<=0)__builtin_trap();
   if(t&&t%12==0){
      const int year=t/12,ratio=int(1e6*price/benchmark[year-1]+.5);
      if(year==1)r.first=ratio;
      if(year==20)r.last=ratio;
      if(ratio<r.weakest){r.weakest=ratio;r.year=year;}
      if(e-last>=-1e-6)r.valid=0;
      last=e;
   }
   if(t==240)break;
   const double cash=nonfee*usd+accounts*compute+rent*.5/12+surplus;
   const double due=old*redemption+left,removed=fee+cash/price;
   old-=old*redemption;e+=due-removed;
   if(e-locked-buffer<0)r.valid=0;
   n=n*(.985+50./10000.)+250.;rent=rent*.982+500000./12*1.5;fade*=.9;
 }
 return r;
}
static void scan(int w,Bundle& result){
 const auto &v=worlds[w];auto &g=result.grids[w];g={};
 const auto d=v.groups;
 g.valid=count(d[0],127)==7&&count(d[2],127)>=4;
 for(int i=0;i<6;i++)if(biggest(d[i])>2)g.valid=0;
 g.direction[0]=!(g.valid&&v.checks==15);
 g.direction[1]=v.cap==-1?3:v.cap>=claims(1.2)?0:v.cap<claims(.8)?1:2;
 g.direction[2]=interval(v.bidLow,v.bidHigh,fullBid);
 g.direction[3]=interval(v.rateLow,v.rateHigh,hurdle);
 g.parity=1;
 for(int i=0;i<4;i++)if(g.direction[i])g.parity=0;
 for(int i=0;i<128;i++){
   const int seats=count("0123456",i),families=count(d[2],i),left=count(d[2],127-i);
   rows[i]={i,seats,families,seats>=5&&families>=3,7-seats<5||left<3,
    count(d[0],i),count(d[1],i),count(d[3],i),count(d[4],i),count(d[5],i),left};
 }
 digest(reinterpret_cast<const u8*>(rows),sizeof rows,g.leaf);
 if(v.bidLow==-999||v.rateLow==-999)return;
 const int db=g.parity||v.bidHigh==v.bidLow?1:v.bidHigh-v.bidLow;
 const int dr=g.parity||v.rateHigh==v.rateLow?1:v.rateHigh-v.rateLow;
 for(int b=v.bidLow;b<=v.bidHigh;b+=db)for(int rate=v.rateLow;rate<=v.rateHigh;rate+=dr){
   if(g.total>=13500)__builtin_trap();
   const Point x=test(b,rate);points[g.total++]=x;
   if(x.valid&&x.weakest>=1000000)g.safe++;
 }
 digest(reinterpret_cast<const u8*>(points),g.total*sizeof(Point),g.joint);
}
static int menu(const Grid& g,int allow){
 int v=0;
 for(int j=3;j>=0;j--)v=5*v+((allow&(1<<j))?g.direction[j]:4);
 return v;
}
}
