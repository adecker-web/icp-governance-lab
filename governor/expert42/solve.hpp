#pragma once
// All operands come from the fixed synthetic release, never from public input.
struct Problem {
 u64 result;
 i64 score[13];
 u8 model,decision,lex[3],zero;
 u16 tokens;
};
static_assert(sizeof(Problem)==120);
static int lo(int a,int b){return a<b?a:b;}
static int hi(int a,int b){return a>b?a:b;}
static u64 solve(int k,const int *x){
 switch(k){
 case 0:return u64(x[0])*x[1]*100000000ULL;
 case 1:return x[2]-x[3]-x[4];
 case 2:return x[5]-x[6];
 case 3:return x[8]/x[9];
 case 4:return x[10]+x[11]-x[12]-x[13];
 case 5:return x[14]*lo(x[15],x[16]+x[17]);
 case 6:return hi(0,(2*x[18]+2)/3-x[19]);
 case 7:return x[21]+x[22]-x[20];
 case 8:return lo(x[23]+x[26],lo(x[24],x[23]+x[25])+x[27]);
 case 9:return hi(x[23]+x[26],hi(x[24],x[23]+x[25])+x[27]);
 case 10:return lo(lo(x[23]+x[24],x[24]+x[25]+x[26]),lo(x[23]+x[27],x[26]+x[27]));
 case 11:{
   int m=0,cache[3]={-1,-1,-1};
   for(int j=28;j<38;j++){
     int d=0;while(d<3&&cache[d]!=x[j])d++;
     if(d==3){m++;d=2;}
     while(d){cache[d]=cache[d-1];d--;}
     cache[0]=x[j];
   }
   return m;
 }
 default:return 0;
 }
}
static void route(Problem& r,const float *h,int i){
 for(int j=0;j<13;j++){
   i64 s=i64(router[j][DIM])*256;
   for(int k=0;k<DIM;k++){
     float f=h[k]*256.f;
     i16 z=f>32767?32767:f< -32767?-32767:i16(f);
     s+=i64(z)*router[j][k];
   }
   r.score[j]=s;
   if(s>r.score[r.model])r.model=j;
 }
 int votes[13]={};votes[r.model]++;
 for(int j=0;j<3;j++){
   int v=r.lex[j]=tools[i][j];if(v<13)votes[v]++;
 }
 int best=1;r.decision=13;
 for(int j=0;j<13;j++){
   if(votes[j]>best){best=votes[j];r.decision=j;}
   else if(votes[j]==best)r.decision=13;
 }
 r.result=solve(r.decision,operands[i]);
}
