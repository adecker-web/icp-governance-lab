#pragma once
#include "readout.hpp"
#include "weights31.hpp"
inline int read31(const lm::Transformer& model,int start,int count){
    float high=-1e20f;int best=0;
    for(int i=0;i<count;i++){
        const auto& w=weights31[start+i];
        float a=w[lm::D];
        for(int k=0;k<lm::D;k++)a+=w[k]*model.hidden[k];
        if(a>high){high=a;best=i;}
    }
    return best;
}
