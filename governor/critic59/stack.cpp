// Append the previous effect scores and carry forward the trained representation.
#define main phase58
#include "../concept58/train.cpp"
#undef main
int main(){
 if(fread(&model,sizeof(model),1,stdin)!=1)return 1;
 Input p;
 while(fread(&p,sizeof(p),1,stdin)){
  if(p.slot<0||p.slot>1)return 2;
  Tape t;forward(p,t);
  const int guess=best(p,t);
  if(fwrite(&guess,4,1,stdout)!=1||fwrite(t.x,4,D,stdout)!=D||fwrite(t.score,4,F,stdout)!=F)return 3;
 }
 return ferror(stdin)?4:0;
}
