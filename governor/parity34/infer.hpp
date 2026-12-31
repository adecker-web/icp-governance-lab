#pragma once
#include "codec.hpp"
namespace p34 {
using namespace lm;
inline void prompt(Tokens& t,const char* text){
 t.count=0;t.tokens[t.count++]=1;t.add("user\nICP staking exit: ");t.add(text);t.add("\nPolicy:");
 if(t.count>=MAX)__builtin_trap();
}
#ifndef EMBED34
#include "coeff34.hpp"
inline int classify(const float* features,int dim,const float* weights,float* scores){
 int pick=0;
 for(int j=0;j<5;j++){
   const float* w=weights+j*(dim+1);
   float y=w[dim];for(int i=0;i<dim;i++)y+=w[i]*features[i];
   scores[j]=y;
   if(scores[j]>scores[pick])pick=j;
 }
 return pick;
}
struct Prediction{u8 intent,action;};
inline Prediction predict(const Transformer& model,int mask){
 float x[29],y[5];const int intent=classify(model.hidden,D,language,x);
 for(int i=0;i<4;i++){
   const float present=(mask>>i)&1;
   x[5+i]=present;
   for(int j=0;j<5;j++)x[9+i*5+j]=x[j]*present;
 }
 const int action=classify(x,29,choice,y);
 return {u8(intent),u8(action)};
}
#endif
}
