// One finite robust search on top of the Phase 24 accounting model.
#pragma once
#include "../economics/model.hpp"

namespace opt {
using economic::whole;
struct World {
    double growth, responsive, elasticity, response, retention, realization,
           capacity, loss, replacement, fx, speed;
};
#include "grid.hpp"
constexpr int W=24,P=108,H=4,F=12;
constexpr I64 one=1000000;
static_assert(sizeof(worlds)/sizeof(World)==W);
using Row=I64[F];
struct Record {
    unsigned char pins[64];
    Row rows[W][P][H];
    I64 picks[2][3][H][6]; // floor on/off, both/liquid/earner, horizon
};
static_assert(sizeof(Record)==64+8*(W*P*H*F+2*3*H*6));
struct Streams { double liquid[H],staker[H],work[H]; };
inline I64 lower(I64 a,I64 b){return a<b?a:b;}
inline double positive(double x){return x>0?x:0;}
inline bool project(const economic::Rates &f,const World &w,int p,Streams &anchor,Row (&out)[H]){
    const int stake=p/27,tariff=p/9%3,agents=p/3%3,capex=p%3;
    const double price=tariffs[tariff],rate=initial[4]*w.fx;
    double volumeFactor=1;
    for(int i=0;i<w.elasticity;i++)volumeFactor/=price;
    const double redeem=f.residual/initial[2]*w.speed;
    const double openingWork=f.demandXdr*w.responsive;
    const double unrelated=f.demandXdr-openingWork;
    double supply=initial[0],claims=initial[2],awards=0,organic=openingWork,newWork=0;
    double liquid=0,staker=0,discountFactor=1;
    int h=0;
    for(int y=1;y<=20;y++){
        const double start=supply;
        const double ad=y<=agentYears?agentBudgets[agents]:0;
        const double spend=ad+(y==1?investment[capex]:0);
        const double reduction=y==1?0:savings[capex]*w.realization;
        double work=0,increment=0,providers=0,program=0,burned=0;
        for(int m=0;m<12;m++){
            const int t=(y-1)*12+m+1;
            const double exit=stake==2?(t<24?double(t)/24:1):stake==3?1:0;
            const double cut=stake==1?.5:exit;
            // Tariff elasticity and any participation loss apply to workload.
            // Onboarding payments themselves never enter the demand numerator.
            const double response=volumeFactor*(1-w.loss*cut);
            const double q=(organic+newWork)*response;
            const double burn=(unrelated+q*price)/rate;
            const double provider=f.nodeXdr*(1-reduction)+positive(q-openingWork)*w.capacity;
            const double budget=(spend+w.replacement*exit)/12;
            const double earned=supply*(1-cut)*f.awardsPerIcp;
            const double converted=claims*redeem;
            claims+=earned-converted;
            awards+=earned;
            supply+=converted+(t==1?initial[3]:0)+provider/(t==1?initial[5]:rate)+budget/rate-burn-f.fees;
            if(!(supply>initial[1]*(1-exit)&&claims>=0&&supply<1e11&&provider>0&&q>0))return false;
            work+=q;increment+=newWork*response*price;
            providers+=provider;program+=budget;burned+=burn+f.fees;
        }
        discountFactor/=1+discount;
        const double paid=work*price;
        const double perClaim=paid/(supply+claims)*discountFactor;
        liquid+=perClaim;
        staker+=perClaim*(1+awards/initial[1]);
        if(y==horizons[h]){
            if(p==0){
                anchor.liquid[h]=liquid;anchor.staker[h]=staker;anchor.work[h]=work;
            }
            // Summing a monthly cohort can straddle a half XDR in binary.
            // Quantize this reporting field to micro-XDR before rounding to units.
            const double agentXdr=whole(increment*1e6)/1e6;
            const double v[]={supply,claims,awards,paid,agentXdr,providers,program,burned,supply-start,
                one*work/anchor.work[h],one*liquid/anchor.liquid[h],one*staker/anchor.staker[h]};
            for(int i=0;i<F;i++)out[h][i]=whole(v[i]);
            h++;
        }
        // Retain acquired cohorts for another year. New business appears with
        // a one-year lag, with a lower yield on the large onboarding program.
        newWork=newWork*w.retention+ad*w.response*agentYieldScale[agents]/12;
        organic*=1+w.growth;
    }
    return h==H;
}
inline bool include(int group,int axis){return group==0||group==axis+1;}
// All indices are positive integers in millionths of the matched control.
// Use integer rounding here to make the tie-break independent of the host.
inline I64 ratio(I64 x,I64 best){return (x*one+best/2)/best;}
inline bool optimize(Record &r){
    I64 ideal[training][H][2]={};
    for(int w=0;w<training;w++)for(int p=0;p<P;p++)for(int h=0;h<H;h++)for(int a=0;a<2;a++){
        const I64 v=r.rows[w][p][h][10+a];
        if(v<=0||v>10000000000LL)return false;
        if(v>ideal[w][h][a])ideal[w][h][a]=v;
    }
    for(int f=0;f<2;f++)for(int g=0;g<3;g++)for(int h=0;h<H;h++){
        auto &pick=r.picks[f][g][h];
        I64 best=-1,count=0;
        for(int p=0;p<P;p++){
            I64 score=one,worst=10000000000LL;
            for(int w=0;w<training;w++)for(int a=0;a<2;a++)if(include(g,a)){
                for(int t=0;t<=h;t++)worst=lower(worst,r.rows[w][p][t][10+a]);
                score=lower(score,ratio(r.rows[w][p][h][10+a],ideal[w][h][a]));
            }
            if(f==0&&worst<whole(one*floor))continue;
            ++count;
            if(score>best){best=score;pick[0]=p;pick[1]=score;pick[2]=worst;}
        }
        if(count==0)return false;
        pick[3]=count;pick[4]=10000000000LL;pick[5]=0;
        // The reserved worlds never change the winning policy.
        for(int w=training;w<W;w++){
            I64 v=10000000000LL;
            for(int a=0;a<2;a++)if(include(g,a))v=lower(v,r.rows[w][pick[0]][h][10+a]);
            pick[4]=lower(pick[4],v);
            if(v>one)pick[5]++;
        }
    }
    return true;
}
inline bool run(Record &r){
    for(int i=0;i<64;i++)r.pins[i]=sources[i];
    const auto rates=economic::fit(6);
    for(int w=0;w<W;w++){
        Streams anchor;
        for(int p=0;p<P;p++)if(!project(rates,worlds[w],p,anchor,r.rows[w][p]))return false;
    }
    return optimize(r);
}
}
