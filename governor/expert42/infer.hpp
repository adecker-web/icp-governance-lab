#pragma once
#include "codec.hpp"
namespace p42 {
using namespace lm;
inline void prompt(Tokens& t,const char* text,bool technical){
 t.count=0;t.tokens[t.count++]=1;t.add(technical?"user\nSelect a technical analysis tool. ":"user\nICP handover. Is this a read-only evidence check? ");t.add(text);t.add(technical?"\nTool:":"\nDecision:");
 if(t.count>=MAX)__builtin_trap();
}
}
