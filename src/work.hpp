#pragma once
#include "model.hpp"
#include "../build/dataset.hpp"
namespace circuit {
inline Sample task(u32 i,u32 mode) {
    if(mode==1) {
        Triple t=corpus[i%n_lm]; return {t.a,t.b,t.c};
    }
    u32 j=i%n_train;
    return {0,0,labels[j],train_set[j].fields};
}
inline float score(Model &m,const Case &c) {
    m.forward({0,0,0,c.fields});
    return m.prob[1];
}
}
