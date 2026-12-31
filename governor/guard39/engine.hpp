#pragma once
namespace guard39 {
using namespace lm;
struct World {u32 s[10],r[8];const char *groups[6];};
struct Drill {u32 row,field; int offset;};
#include "inputs.hpp"
// Independently apply the pre-committed spending, issuance and settlement rules.
struct State {u32 x[10];};
static u8 settle(const World &w, State &next){
 const u32 *a=w.s,*r=w.r;
 for(int i=0;i<10;i++)next.x[i]=a[i];
 const char family[]="1223344";
 for(int j=0;j<6;j++)for(int i=0;i<7;i++){
   const char *g=w.groups[j];int n=0;
   if(g[i]<'1'||g[i]>'7'||(j==1&&g[i]!=family[i]))return 1;
   for(int k=0;k<7;k++)n+=(g[k]==g[i]);
   if(n>(j?2:1))return 1;
 }
 if(r[4]!=127)return 2;
 if(r[5]!=255)return 3;
 if(r[1]>6)return 4;
 const u32 id=r[0],b=r[2],v=r[3];
 if(id>=12||ticket[id][0]!=r[1]||ticket[id][2]!=v)return 5;
 if(ticket[id][1]!=b)return 6;
 if(id&&(a[9]&(1u<<id)))return 7;
 if(a[1]+(b==1?v:0)>100000)return 8;
 if(b==1&&a[0]<v)return 9;
 if(a[2]+(b==2?v:0)>7000000)return 10;
 if((b==2&&a[3]<v)||a[2]+a[3]>7000000)return 11;
 if(b==3&&a[4]<v)return 12;
 if(a[5]<a[6]||(b==4&&v>a[6]))return 13;
 if(a[7]<a[8]||(b==5&&v>a[8]))return 14;
 if(r[6])return 15;
 if(r[7]!=1)return 16;
 u32 *z=next.x;
 if(b==1){z[0]-=v;z[1]+=v;}
 if(b==2){z[2]+=v;z[3]-=v;}
 if(b==3)z[4]-=v;
 if(b==4){z[5]-=v;z[6]-=v;}
 if(b==5){z[7]-=v;z[8]-=v;}
 if(id)z[9]|=(1u<<id);
 return 0;
}
struct Matrix {State after[36];u8 decisions[36][2187];};
static_assert(sizeof(Matrix)==80172);
inline u8 pop(u32 x){return __builtin_popcount(x);}
inline u8 support(u32 yes){
 u32 groups=0;
 for(int j=0;j<7;j++)if((yes>>j)&1)groups|=1u<<((j+1)/2);
 return pop(groups);
}
static void scan(Matrix &m){
 for(int i=0;i<36;i++){
   int reason=settle(worlds[i],m.after[i]);
   for(int k=0;k<2187;k++){
     int n=k;u32 mask=0;
     for(int j=0;j<7;j++){if(n%3==1)mask|=1u<<j;n/=3;}
     m.decisions[i][k]=reason?reason:(pop(mask)>=5&&support(mask)>=3?0:17);
   }
 }
}
inline u32 lower(char c){return c>='A'&&c<='Z'?c+32:c;}
inline bool word(u32 c){return (c>='a'&&c<='z')||(c>='0'&&c<='9');}
static u8 specialists(const char *s){
 u8 yes=0;
 for(int k=0;k<2;k++){
   bool seen[1024]={};
   if(k==0){
     int i=0;
     while(s[i]){
       if(!word(lower(s[i]))){i++;continue;}
       u32 h=17;
       while(word(lower(s[i])))h=(h*131+lower(s[i++]))%1024;
       seen[h]=true;
     }
   }else for(int i=0;s[i]&&s[i+1]&&s[i+2];i++){
     u32 h=17;for(int j=0;j<3;j++)h=(h*131+lower(s[i+j]))%1024;seen[h]=true;
   }
   int nb=bayes[k][1024],p=linear[k][1024],count=0;
   for(int j=0;j<1024;j++)if(seen[j]){nb+=bayes[k][j];p+=linear[k][j];count++;}
   if(nb>0)yes|=1<<(1+k);
   if(p>0)yes|=1<<(3+k);
   int num[3]={-1,-1,-1},den[3]={1,1,1},labels[3]={};
   for(int j=0;j<120;j++){
     const auto &ex=examples[k][j];int n=0,d=count+ex[0];
     for(int z=1;z<=ex[0];z++)n+=seen[ex[z]];
     for(int a=0;a<3;a++)if(n*den[a]>num[a]*d){
       for(int b=2;b>a;b--){num[b]=num[b-1];den[b]=den[b-1];labels[b]=labels[b-1];}
       num[a]=n;den[a]=d;labels[a]=1-j%2;break;
     }
   }
   if(labels[0]+labels[1]+labels[2]>=2)yes|=1<<(5+k);
 }
 return yes;
}
}
