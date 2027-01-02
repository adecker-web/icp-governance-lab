// Standalone Wasm readouts. A caller supplies 576 native decoder features
// and up to six vocabulary scores. The backbone is outside both modules.
#ifdef COMPACT
#include "../build/108/relative.hpp"
#else
#include "../build/108/adapter.hpp"
#endif
static float x[582];
extern "C" __attribute__((export_name("input"))) float* input(){return x;}
extern "C" __attribute__((export_name("choose"))) unsigned choose(unsigned f){
    if(f>2)return 0xffffffffu;
    unsigned count=f==2?3:6,win=0;
    float best=-1e20f,next=best;
    for(unsigned k=0;k<count;k++){
        float z=0;
#ifdef COMPACT
        if(k+1<count){
            auto& w=relative[5*f+k];
#else
        {
            auto& w=adapter[f][k];
#endif
            z=w[576];
            for(unsigned i=0;i<576;i++)z+=w[i]*x[i];
        }
        const float v=z+.08f*x[576+k];
        if(v>best){next=best;best=v;win=k;}
        else if(v>next)next=v;
    }
    const float gap=(best-next)*20.f;
    return win*256+(gap>255?255:gap>0?unsigned(gap):0);
}
