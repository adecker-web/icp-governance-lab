// One model per data domain. Each pair has two rows, correct then substituted.
// The exact same arithmetic runs in a native process and freestanding Wasm.
#ifndef __wasm__
#include <cstdio>
#endif
constexpr int W=589, MAXROWS=1024;
static int features[MAXROWS][W],answer[W];
static double train[MAXROWS][W],w[W],g[W];
#ifdef __wasm__
#define API(name) extern "C" __attribute__((export_name(#name)))
#else
#define API(name)
#endif
API(input) int* input(){return features[0];}
API(output) int* output(){return answer;}
API(learn) int learn(int size,int n){
 if(size<2||size>MAXROWS||size%2||(n!=12&&n!=18&&n!=W))return -1;
 for(int j=0;j<n;j++)w[j]=0;
 for(int i=0;i<size;i++)for(int j=0;j<n;j++)train[i][j]=features[i][j]/10000.0;
 for(int pass=0;pass<120;pass++){
  for(int j=0;j<n;j++)g[j]=0;
  for(int i=0;i<size;i+=2){
   const auto a=train[i],b=train[i+1];
   double u=0,v=0;
   for(int j=0;j<n;j++){u+=w[j]*a[j];v+=w[j]*b[j];}
   const double gap=u-v-1<0?u-v-1:0,p=gap+0.4*(u-1),q=0.4*(v+1)-gap;
   for(int j=0;j<n;j++)g[j]+=p*a[j]+q*b[j];
  }
  for(int j=0;j<n;j++)w[j]-=0.12*(g[j]/(size/2)+(j==0?0:j<=12?0.008:0.06)*w[j]);
 }
 for(int j=0;j<n;j++){
  double t=w[j]*1000000;int v=int(t);
  answer[j]=v+(t-v>=0.5)-(t-v< -0.5);
 }
 return n;
}
#ifndef __wasm__
int main(){
 int size,n;
 while(std::fread(&size,sizeof size,1,stdin)==1){
  if(std::fread(&n,sizeof n,1,stdin)!=1||size<2||size>MAXROWS)return 1;
  if(std::fread(features,sizeof(features[0]),size,stdin)!=(unsigned)size)return 2;
  if(learn(size,n)!=n||std::fwrite(answer,sizeof(int),n,stdout)!=(unsigned)n)return 3;
 }
 return 0;
}
#endif
