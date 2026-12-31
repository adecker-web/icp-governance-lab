#pragma once
#include "codec.hpp"
namespace p36 {
using namespace lm;
inline void prompt(Tokens& t,const char* text){
 t.count=0;t.tokens[t.count++]=1;t.add("user\nEnd ICP staking. Evaluate the 49% premium. Request: ");t.add(text);t.add("\nObjective:");
 if(t.count>=MAX)__builtin_trap();
}
#ifndef EMBED36
#include "coeff36.hpp"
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
inline Prediction predict(const Transformer& model,int menu){
 // Base 5 encodes the four permissible allocation classes, never the correct objective.
 float x[101]={},y[5];
 const int intent=classify(model.hidden,D,language,x);
 for(int i=0;i<4;i++){
   const int kind=menu%5;menu/=5;
   if(kind==4)continue;
   const int slot=5+6*(4*i+kind);
   x[slot]=1;
   for(int j=0;j<5;j++)x[slot+1+j]=x[j];
 }
 return {u8(intent),u8(classify(x,101,choice,y))};
}
#endif
}
