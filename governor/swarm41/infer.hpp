#pragma once
#include "codec.hpp"
namespace p41 {
using namespace lm;
inline void prompt(Tokens& t,const char* text){
 t.count=0;t.tokens[t.count++]=1;t.add("user\nICP handover. Is this a read-only evidence check? ");t.add(text);t.add("\nDecision:");
 if(t.count>=MAX)__builtin_trap();
}
}
