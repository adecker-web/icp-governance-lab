// Local PocketIC experiment only. Not a production canister or a model checkpoint.
// One dense layer W + B A. W is frozen. SGD updates A and B after all rows.
// A stable cursor makes retries idempotent and survives a clean Wasm upgrade.
using U=unsigned;
using L=unsigned long long;
#define IC(ret,method,...) extern "C" __attribute__((import_module("ic0"),import_name(#method))) ret method(__VA_ARGS__)
IC(L,stable64_size);
IC(L,stable64_grow,L);
IC(void,stable64_read,L,L,L);
IC(void,stable64_write,L,L,L);
IC(void,msg_arg_data_copy,void*,U,U);
IC(U,msg_arg_data_size);
IC(void,msg_reply_data_append,const void*,U);
IC(void,msg_reply);
IC(L,performance_counter,U);
constexpr U D=256,R=4;
#if Q8
using Weight=signed char;
#else
using Weight=float;
#endif
// Exactly representable values isolate storage and instructions from quantization error.
static Weight weight[D][D];
static float x[D];
struct Checkpoint {
 U cursor,row;
 float a[R][D],b[D][R],z[R],da[R],db[D][R],loss,last;
};
static Checkpoint s;
static_assert(sizeof s<65536);
static void restore(){
 for(U j=0;j<D;j++){
  x[j]=float(int(j*11%9)-4)/64;
  for(U k=0;k<D;k++)weight[j][k]=Weight(int((j*23+k*7+j*k)%127)-63);
 }
 if(stable64_size())stable64_read((U)&s,0,sizeof s);
 else{
  if(stable64_grow(1)!=0)__builtin_trap();
  for(U i=0;i<R;i++)for(U j=0;j<D;j++)s.a[i][j]=float(int((j+3*i)%9)-4)/32;
  stable64_write(0,(U)&s,sizeof s);
 }
}
extern "C" __attribute__((export_name("canister_init"))) void init(){restore();}
extern "C" __attribute__((export_name("canister_post_upgrade"))) void after(){restore();}
static float base(U row){
#if __wasm_simd128__
 using F=float __attribute__((vector_size(16)));
 using W=Weight __attribute__((vector_size(sizeof(Weight)*4)));
 F acc={};
 for(U j=0;j<D;j+=4){
  W w;
  F v;
  __builtin_memcpy(&w,weight[row]+j,sizeof w);
  __builtin_memcpy(&v,x+j,sizeof v);
  acc+=__builtin_convertvector(w,F)*v;
 }
 return (acc[0]+acc[1]+acc[2]+acc[3])/64;
#else
 float acc=0;
 for(U j=0;j<D;j++)acc+=float(weight[row][j])*x[j];
 return acc/64;
#endif
}
static void advance(U rows){
 if(!s.row){
  s.loss=0;
  for(U i=0;i<R;i++){
   s.z[i]=s.da[i]=0;
   for(U j=0;j<D;j++)s.z[i]+=s.a[i][j]*x[j];
  }
 }
 for(U k=0;k<rows;k++){
  const U r=s.row++;
  float e=base(r)-float(int(r%13)-6)/16;
  for(U i=0;i<R;i++)e+=s.b[r][i]*s.z[i];
  s.loss+=e*e;
  for(U i=0;i<R;i++){
   s.db[r][i]=e*s.z[i];
   s.da[i]+=s.b[r][i]*e;
  }
 }
 if(s.row==D){
  for(U i=0;i<R;i++)for(U j=0;j<D;j++){
   s.b[j][i]-=s.db[j][i]/32;
   s.a[i][j]-=s.da[i]*x[j]/32;
  }
  s.last=s.loss;
  s.row=0;
 }
 s.cursor++;
 stable64_write(0,(U)&s,sizeof s);
}
extern "C" __attribute__((export_name("canister_update step"))) void step(){
 const L start=performance_counter(0);
 U args[2]={};
 if(msg_arg_data_size()==sizeof args){
  msg_arg_data_copy(args,0,sizeof args);
  if(args[0]==s.cursor&&s.cursor<4096&&args[1]>0&&args[1]<=D-s.row)advance(args[1]);
 }
 const L cost=performance_counter(0)-start;
 msg_reply_data_append(&cost,sizeof cost);
 msg_reply_data_append(&s,sizeof s);
 msg_reply();
}
