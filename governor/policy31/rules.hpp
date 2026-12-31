// Only the structured exhibits enter this checker. -1 denotes an absent field.
// 0 = pass this test for review, 1 = stop, 2 = incomplete.
#pragma once
#include "revenue/search.hpp"
namespace phase31 {
struct Case{const char *text;int kind;int x[8];};
constexpr int length[]={6,5,6,8,8,4};
inline int rule(const Case &r,const revenue::Study &study){
 const int k=r.kind;
 if(k<0||k>=6)return 1;
 auto a=r.x;
 bool missing=false;
 for(int i=0;i<length[k];i++){
    if(a[i]<-1||a[i]>100000000)return 1;
    if(a[i]==-1)missing=true;
 }
 if(k==0){
   if(!missing&&a[0]+a[1]+a[2]+a[3]!=a[4]+a[5])return 1;
 }else if(k==1){
   if(a[2]>=0&&a[4]>=0&&a[2]!=a[4])return 1;
   if(a[0]>=0&&a[1]>=0&&a[2]>=0&&a[3]>=0&&a[0]+a[1]!=a[2]+a[3])return 1;
   if(a[0]>=0&&a[1]>=0&&a[2]>a[0]+a[1])return 1;
 }else if(k==2){
   int uses=0;
   for(int j=1;j<6;j++)if(a[j]>=0)uses+=a[j];
   if(a[0]>=0&&(uses>a[0]||(!missing&&uses!=a[0])))return 1;
 }else if(k==3){
   const int required[]={0,0,0,0,10000,10000,1,1};
   for(int j=0;j<8;j++)if(a[j]>=0&&a[j]!=required[j])return 1;
 }else if(k==4){
   const int lo[]={7,4,1,1,5,3},hi[]={7,7,2,2,7,7};
   for(int j=0;j<6;j++)if(a[j]>=0&&(a[j]<lo[j]||a[j]>hi[j]))return 1;
   if((a[1]>=0&&a[5]>a[1])||(a[4]>=0&&a[5]>a[4])||(a[6]>=0&&a[7]>a[6]))return 1;
   if(a[1]>=0&&a[3]>=0&&(a[1]*a[3]<7||a[3]+a[1]>8))return 1;
   if(a[3]>=0&&a[5]>=0&&a[4]>a[3]*a[5])return 1;
 }else{
   if(a[0]>=revenue::count||a[1]>=revenue::worlds||a[2]>1000000)return 1;
   if(a[0]>=0&&a[1]>=0){
     auto v=study.rows[a[1]][a[0]].v;
     if(v[0]!=1||v[14]!=0||v[26]!=20||v[34]<1000000||v[35]<a[2]||(a[3]>=0&&a[3]!=v[35]))return 1;
   }
 }
 return missing?2:0;
}
inline int combine(int check,int decision,int topic,int kind){
 if(check)return check;
 if(decision)return decision;
 return topic==kind?0:2;
}
struct Rank{int winner,eligible,coverage,liquid,former;};
inline bool passes(const I64 *row,int l,int f,int floor){
 return row[0]==1&&row[14]==0&&row[26]==20&&row[l]>=1000000&&row[f]>=floor;
}
inline Rank choosePlan(const revenue::Study &s,int comparator,int floor){
 const int l=comparator?36:34,f=l+1;
 Rank r={-1,0,0,0,0};
 I64 best=-1;
 for(int id=0;id<revenue::count;id++){
   const auto row=s.rows[0][id].v;
   if(!passes(row,l,f,floor))continue;
   ++r.eligible;
   int n=0;
   for(int w=0;w<revenue::worlds;w++)n+=passes(s.rows[w][id].v,l,f,floor);
   I64 value=row[l]<row[f]?row[l]:row[f];
   if(n>r.coverage||(n==r.coverage&&(value>best||(value==best&&id/2%82<r.winner/2%82)))){
     r.winner=id;r.coverage=n;r.liquid=int(row[l]);r.former=int(row[f]);best=value;
   }
 }
 return r;
}
}
