#pragma once
#include "codec.hpp"
namespace p40 {
using namespace lm;
inline void prompt(Tokens& t,const char* text){
 t.count=0;t.tokens[t.count++]=1;t.add("user\nICP handover. Is this a read-only evidence check? ");t.add(text);t.add("\nDecision:");
 if(t.count>=MAX)__builtin_trap();
}
#ifndef EMBED40
#include "coeff40.hpp"
inline u8 classify(const Transformer &model,const float *w){
 float a=w[D];for(int j=0;j<D;j++)a+=w[j]*model.hidden[j];
 return a>0;
}
inline u8 review(const Transformer &model,u32 i){
 const auto w=assistants[i];float z=w[192];
 for(int j=0;j<192;j++)z+=float(w[j])*model.hidden[(73*j+113*i)%D];
 return z>0;
}
#endif
}
