// Inference only. Start at the exact certified Phase 56 pooled representation.
#define main previous56
#include "../intent56/train.cpp"
#undef main
int main(){
 if(fread(&model,sizeof(Model),1,stdin)!=1)return 1;
 positions();
 Input x;
 while(fread(&x,sizeof(x),1,stdin)){
  if(x.type!=1)return 2;
  Tape t;float loss[K];
  read(x,t,loss);
  if(fwrite(t.v,sizeof(t.v),1,stdout)!=1||fwrite(t.p.x,sizeof(t.p.x),1,stdout)!=1)return 3;
 }
 return ferror(stdin)?4:0;
}
