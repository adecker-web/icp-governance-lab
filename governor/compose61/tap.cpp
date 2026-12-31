#define main previous60
#include "../repair60/train.cpp"
#undef main
int main(){
 if(fread(&model,sizeof(model),1,stdin)!=1)return 1;
 Input p,x;
 while(fread(&p,sizeof(p),1,stdin)){
  if(p.slot<0||p.slot>1)return 2;
  float s[K]{};
  transform(p,x);score(x,s);
  if(fwrite(s,4,K,stdout)!=K)return 3;
 }
 return ferror(stdin)?4:0;
}
