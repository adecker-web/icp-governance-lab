// The SSGI economic model is a separate numerical component. It never changes
// the rollout classifier, reads a vote, issues an instruction or owns funds.
#pragma once
using I64 = long long;
struct Month {
    double opening, residual, awards, nodeXdr, demandXdr, fees, net;
};
struct Scenario {
    double growth, relativeDemand, xdrFactor, budget, attribution;
};
struct Policy { int months, settle; };
#include "inputs.hpp"

namespace economic {
constexpr int periods=20, cases=8, policiesCount=4, fields=14;
static_assert(sizeof(months)/sizeof(Month)==6 && sizeof(scenarios)/sizeof(Scenario)==cases);
static_assert(sizeof(policies)/sizeof(Policy)==policiesCount);

struct Study {
    unsigned char pins[64];
    I64 fit[11];
    I64 rows[cases][policiesCount][periods][fields];
};
static_assert(sizeof(Study)==64+8*(11+cases*policiesCount*periods*fields));
inline I64 whole(double x){ return I64(x+(x<0?-.5:.5)); }
inline double absval(double x){return x<0?-x:x;}
struct Rates {
    double residual, awardsPerIcp, nodeXdr, demandXdr, fees;
};
// Least-squares constant monthly flows. For awards, use the pooled rate
// per ICP-month. Do not project trends from six observations.
inline Rates fit(int n) {
    double opening=0, residual=0, awards=0, providers=0, burn=0, fees=0;
    for(int i=0;i<n;i++){
        const Month &m=months[i];
        opening+=m.opening; residual+=m.residual; awards+=m.awards;
        providers+=m.nodeXdr; burn+=m.demandXdr; fees+=m.fees;
    }
    return {residual/n,awards/opening,providers/n,burn/n,fees/n};
}
inline double share(const Policy &p,int month) {
    if(p.months<0)return 0; // keep the opening lock cohort in place
    if(month>=p.months)return 1;
    return double(month)/p.months;
}
inline bool simulate(const Rates &f,const Scenario &c,const Policy &p,I64 out[periods][fields]){
    const double start=initial[0],locked=initial[1],legacy=initial[2],pending=initial[3];
    const double xdr=initial[4]*c.xdrFactor;
    const double conversion=f.residual*c.attribution/legacy;
    if(!(conversion>0 && conversion<1 && xdr>0))return false;
    double supply=start,old=legacy,recent=0,earned=0,oldPaid=0,newPaid=0;
    double nodes=0,replacement=0,other=0,burn=0,fees=0,level=f.demandXdr;
    for(int y=0;y<periods;y++){
        const double previous=supply;
        double spent=0,released=0;
        for(int j=1;j<=12;j++){
            const int t=y*12+j;
            const double exit=share(p,t);
            released=locked*exit;
            // Already-earned maturity is a claim, separate from minted ICP.
            // Pending disbursements are outside the two sampled pools.
            const double payout=p.settle?old:old*conversion;
            const double legacyMint=payout+(t==1?pending:0);
            const double newMint=recent*conversion;
            const double reward=supply*f.awardsPerIcp*(1-exit);
            old-=payout; recent+=reward-newMint;
            oldPaid+=legacyMint; newPaid+=newMint; earned+=reward;
            // First payment uses the opening trailing rate. Subsequent months
            // use each experiment's constant conversion rate.
            const double provider=f.nodeXdr/(t==1?initial[5]:xdr);
            const double cost=c.budget*exit/(12*xdr);
            const double unrelated=f.residual*(1-c.attribution);
            const double demand=level*(1+(c.relativeDemand-1)*exit);
            nodes+=provider; replacement+=cost; other+=unrelated;
            spent+=demand; burn+=demand/xdr; fees+=f.fees;
            // Releasing principal never increments supply.
            supply+=legacyMint+newMint+provider+cost+unrelated-demand/xdr-f.fees;
            if(!(supply>locked-released && old>=0 && recent>=0 && supply<1e11))return false;
        }
        const double net=supply-previous;
        const double row[]={supply,oldPaid,newPaid,earned,old+recent,nodes,replacement,
                            other,burn,fees,released,net,spent,spent+net*xdr};
        for(int k=0;k<fields;k++)out[y][k]=whole(row[k]);
        level*=1+c.growth;
    }
    return true;
}

inline bool run(Study &study) {
    for(unsigned i=0;i<sizeof inputs;i++)study.pins[i]=inputs[i];
    // One-step expanding-window backtest of the issuance proxy only.
    double err=0,naive=0;
    for(int i=3;i<6;i++){
        err+=absval(fit(i).residual-months[i].residual);
        naive+=absval(months[i-1].residual-months[i].residual);
    }
    const Rates f=fit(6);
    const double stats[]={initial[0],initial[1],initial[2],initial[3],
         12*f.nodeXdr,12*f.demandXdr,12*f.fees,12*f.residual,
         12*f.awardsPerIcp*initial[0],err/3,naive/3};
    for(int k=0;k<11;k++)study.fit[k]=whole(stats[k]);
    for(int c=0;c<cases;c++)for(int p=0;p<policiesCount;p++)
        if(!simulate(f,scenarios[c],policies[p],study.rows[c][p]))return false;
    return true;
}
}
