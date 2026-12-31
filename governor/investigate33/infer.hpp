#pragma once
#include "codec.hpp"
#ifndef FIT33
#include "weights33.hpp"
#endif
namespace investigate {
using namespace lm;
struct Job {
 Tokens prompt;
 int pos=0,route=-1,old=-1,finding=2;
 void begin(const char* text){
   prompt.count=pos=0;route=-1;
   prompt.tokens[prompt.count++]=1;
   prompt.add("user\nICP ledger claim: ");prompt.add(text);prompt.add("\nQuantity:");
   if(prompt.count>=MAX)__builtin_trap();
 }
 void finish(const char* brief,int result){
   finding=result;
   prompt.add("\nGoal: ");prompt.add(brief);prompt.add("\nInvestigation: ");
   prompt.add(result==0?"confirmed":result==1?"contradicted":"inconclusive");
   prompt.add("\nProposal:");
   if(prompt.count>=MAX)__builtin_trap();
 }
};
#ifndef FIT33
inline int read(const Transformer& model,int start,int count){
 float high=-1e20f;int best=0;
 for(int i=0;i<count;i++){
   const auto& w=weights33[start+i];float a=w[D];
   for(int k=0;k<D;k++)a+=w[k]*model.hidden[k];
   if(a>high){high=a;best=i;}
 }
 return best;
}
#endif
}
