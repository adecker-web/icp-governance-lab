#pragma once
#include "codec.hpp"
#ifndef FIT32
#include "weights32.hpp"
#endif
namespace audit {
using namespace lm;
struct Job {
 Tokens prompt;
 int pos=0,split=0,route=0;
 void begin(const char* text,const char* data){
   prompt.count=pos=0;
   prompt.tokens[prompt.count++]=1;
   prompt.add("user\nICP ledger claim: ");prompt.add(text);
   prompt.add("\nQuantity:");
   split=prompt.count;
   prompt.add("\n");prompt.add(data);prompt.add("\nVerdict:");
   if(prompt.count>=MAX)__builtin_trap();
 }
};
#ifndef FIT32
inline int read(const Transformer& model,int start,int count){
 float high=-1e20f;int best=0;
 for(int i=0;i<count;i++){
   const auto& w=weights32[start+i];float a=w[D];
   for(int k=0;k<D;k++)a+=w[k]*model.hidden[k];
   if(a>high){high=a;best=i;}
 }
 return best;
}
#endif
}
