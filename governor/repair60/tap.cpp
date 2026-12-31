// Preserve the previous initial reading and the adapter-updated hidden features.
#define main prior59
#include "../critic59/train.cpp"
#undef main
int main(){
 if(fread(&model,sizeof(model),1,stdin)!=1)return 1;
 Input p;
 while(fread(&p,sizeof(p),1,stdin)){
  if(p.slot<0||p.slot>1)return 2;
  Tape t;forward(p,t);
  if(fwrite(t.x,4,D,stdout)!=D||fwrite(t.s,4,6,stdout)!=6)return 3;
 }
 return ferror(stdin)?4:0;
}
