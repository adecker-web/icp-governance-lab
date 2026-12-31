#pragma once
#include "infer.hpp"
namespace p40 {
using namespace lm;
// Same prefix for every lane. One token identifies a row, one selects a field,
// and the final token is the comparison tool's response. No free-form text is sampled.
inline void context(Tokens& t){
 t.count=0;t.tokens[t.count++]=1;
 t.add("user\nReview the assigned NNS record and flag mismatches. Row, field, match (+ or -): ");
}
inline u32 suffix(int i,int pass,bool flag){
 const char slots[]="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef";
 return codec.single[pass==0?slots[i/8]:pass==1?('0'+i%8):(flag?'-':'+')];
}
inline u32 marker(const Transformer &model){
 u32 mask=0;for(int j=0;j<32;j++)mask|=u32(model.hidden[j*17]>0)<<j;
 return mask;
}
}
