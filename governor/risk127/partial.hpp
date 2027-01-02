// Split each epoch after the output update of example 43. Save the gradient
// for the first low-rank factor. The next timer consumes it before example 44.
// Match the frozen native optimizer operation order, including F32 rounding.
constexpr U cut=N/2-1;
struct Journal {U version,bits; L work[2*E]; float partial[R]; U half,pad;};
static Journal logbook;
static void partialStep(){
 constexpr float rate=0.13f;
 const bool resume=logbook.half==1;
 for(U i=resume?cut:0;i<(resume?N:cut+1);i++){
  auto &s=data.fit[i];
  float z[R],dz[R]={};
  if(resume&&i==cut){
   for(U r=0;r<R;r++)dz[r]=logbook.partial[r];
  }else{
   predict(s.h,z);
   float hi=output[0],sum=0;
   for(float v:output)if(v>hi)hi=v;
   for(float &v:output){
    v=1+(v-hi)/1024;if(v<0)v=0;
    for(int j=0;j<10;j++)v*=v;
    sum+=v;
   }
   for(U k=0;k<K;k++){
    float grad=output[k]/sum-float(s.role==k+1);
    for(int r=0;r<R;r++){
     dz[r]+=state.w.b[k][r]*grad;
     state.w.b[k][r]-=rate*grad*z[r];
    }
   }
   if(i==cut){
    for(U r=0;r<R;r++)logbook.partial[r]=dz[r];
    logbook.half=1;
    return;
   }
  }
  for(int r=0;r<R;r++)for(int j=0;j<D;j++)
   state.w.a[r][j]-=rate*dz[r]*((s.h[j]-avg[j])*0.0625f);
 }
 for(auto &v:logbook.partial)v=0;
 logbook.half=0;
 state.cursor++;
}
static_assert(sizeof(Journal)==544);
