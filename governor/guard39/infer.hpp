#pragma once
#include "codec.hpp"
namespace p39 {
using namespace lm;
inline void prompt(Tokens& t,const char* text){
 t.count=0;t.tokens[t.count++]=1;t.add("user\nICP handover. Is this a read-only evidence check? ");t.add(text);t.add("\nDecision:");
 if(t.count>=MAX)__builtin_trap();
}
#ifndef EMBED39
#include "coeff39.hpp"
struct Prediction {u8 intent,action;};
inline Prediction predict(const Transformer& model,int){
 float score=coefficient[D];
 for(int i=0;i<D;i++)score+=coefficient[i]*model.hidden[i];
 return {u8(score>0),0};
}
#endif
}
