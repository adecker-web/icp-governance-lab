#pragma once
#include "action30.hpp"
// Fit only a new action readout. v3's first two tokens are unchanged.
inline int economicAction(const lm::Transformer& model){
 int best=0;float high=-1e20f;
 for(int i=0;i<3;i++){
  float a=weights30[i][lm::D];
  for(int k=0;k<lm::D;k++)a+=weights30[i][k]*model.hidden[k];
  if(a>high){high=a;best=i;}
 }
 return best;
}
