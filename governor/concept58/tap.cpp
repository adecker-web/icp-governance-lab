// Read the certified Phase 57 task representation and scores, without refitting.
#define main previous57
#include "../scope57/train.cpp"
#undef main
int main(){
 if(fread(&model,sizeof(Model),1,stdin)!=1)return 1;
 Input x;
 while(fread(&x,sizeof(x),1,stdin)){
  if(x.slot!=0&&x.slot!=1)return 2;
  Tape t;forward(x,t);
  if(fwrite(t.x,sizeof(t.x),1,stdout)!=1||fwrite(t.score,sizeof(t.score),1,stdout)!=1)return 3;
 }
 return ferror(stdin)?4:0;
}
