#include "wire.hpp"
using namespace lab;
#include "fields.hpp"
#include "weights.hpp"
static Input data;
static Response r;
static Flags reports;
static bool check(int i,int k){
 const auto *x=fields[i][k];u64 a=x[0],b=x[1],c=x[2],d=x[3];
 switch(k){
 case 0:return a+d==c+b;
 case 1:case 2:case 12:return a+b+c<=d&&(k!=12||a+b+c==d);
 case 3:return a+b+d==c;
 case 4:return a+b==c;
 case 5:return a<64&&!(b&(1ULL<<a))&&c==d;
 case 6:return a==1&&b==1&&c==d;
 case 7:return a==b&&a==c&&a==d;
 case 8:return !(a|b|c|d);
 case 9:return a==7&&b>=4&&c>=3&&d<=2;
 case 10:return a==1&&b==1&&c>=4&&d>=5;
 case 11:return a==c;
 case 13:return !a&&!b&&!c&&d==1;
 case 14:return a>=b&&c>=d;
 case 15:return !a&&b==1&&c==1&&!d;
 }
 return false;
}
// A separate implementation for the peer department. Work from original inputs.
static bool object(int i,int k){
 const auto *x=fields[i][k];u64 a=x[0],b=x[1],c=x[2],d=x[3];
 switch(k){
 case 0:return c+b<a||d!=c+b-a;
 case 1:case 2:return d<a||d-a<b||d-a-b<c;
 case 3:return c<a||c-a<b||c-a-b!=d;
 case 4:return c<a||c-a!=b;
 case 5:return c!=d||a>=64||((b>>a)&1);
 case 6:return a!=1||b!=1||c!=d;
 case 7:return a!=b||b!=c||c!=d;
 case 8:return a+b+c+d!=0;
 case 9:return a!=7||b<4||c<3||d>2;
 case 10:return a!=1||b!=1||c<4||d<5;
 case 11:return c!=a;
 case 12:return d<a||d-a<b||d-a-b!=c;
 case 13:return (a|b|c)!=0||d!=1;
 case 14:return b>a||d>c;
 case 15:return a!=0||b!=1||c!=1||d!=0;
 }
 return true;
}
static void evaluate(bool peer){
 r=Response{};r.team=team;r.stage=peer?2:1;r.end=4100;
 for(int lane=0;lane<count;lane++){
   int id=start+lane,i=id%32,k=id/32;
   if(peer){
     int f=(k+8)%16;
     if(object(i,f)!=bool(reports.mask[i]&(1<<f)))r.flags.mask[i]|=1<<f;
     if(id>=192&&id<208&&object(i,9)!=bool(reports.mask[i]&(1<<9)))r.extra|=1<<i;
   }else{
     if(!check(i,k))r.flags.mask[i]|=1<<k;
     const auto *w=weights[lane];
     for(int q=0;q<Q;q++){
       i64 score=i64(w[192])*256;
       for(int j=0;j<192;j++)score+=i64(w[j])*data.h[q][(73*j+113*id)%DIM];
       if(score>0)r.bits[q][lane/8]|=1<<(lane%8);
     }
   }
 }
 output(&r,sizeof r);
}
API("canister_query review") void review(){
 if(!unwrap(&data,sizeof data)){output(nullptr,0);return;}
 evaluate(false);
}
API("canister_query challenge") void challenge(){
 if(!unwrap(&reports,sizeof reports)){output(nullptr,0);return;}
 evaluate(true);
}
