// Native feature extractor. Load the two public low-rank updates, then reuse
// the exact Phase 53 classifier for the comparison on the same input text.
#define main original53
#include "../discovery53/train.cpp"
#undef main
int main(){
 if(fread(&training.initial,sizeof(Branch),1,stdin)!=1 ||
    fread(&model,sizeof(model),1,stdin)!=1)return 1;
 Prefix p;
 while(fread(&p,sizeof(p),1,stdin)){
  if(fread(training.bits[0],64,1,stdin)!=1)return 2;
  training.text[0]=p;
  start(1);
  int prior=route(0,true)/4;
  float z[R],x[D];p=inputs[0];
  add(model.delta,p,z);
  const float inv=rms(p.residual);
  for(int d=0;d<D;d++)x[d]=(p.residual[d]*inv)*model.delta.norm[d];
  if(fwrite(&prior,4,1,stdout)!=1||fwrite(x,sizeof(x),1,stdout)!=1)return 3;
 }
 return ferror(stdin)?4:0;
}
