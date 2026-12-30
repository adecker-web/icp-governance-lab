#include "../src/policy.hpp"
#include <cstdio>
#include <cassert>
using namespace policy;
int main(){
    auto a=audit();
    assert(a.consistent && a.mainnet==288 && a.optional==48 && a.eligible==38 && a.largest==36);
    assert(decide(assess(a))==Abstain);
    Provider wrong=stated;wrong.paid+=wrong.optional;
    assert(decide(assess(audit(wrong)))==Reject);
    Dossier full{Independent,Independent,Independent,Independent,Independent};
    assert(decide(full)==Support);
    full.decentralized=Contradicted;
    assert(decide(full)==Reject);
    // Test all 243 evidence combinations for precedence and fail-closed behavior.
    for(int i=0;i<243;i++){
        int x=i; Proof p[5];bool bad=false,unknown=false;
        for(auto &item:p){
            item=Proof(x%3); x/=3;
            if(item==Unknown)unknown=true;
            if(item==Contradicted)bad=true;
        }
        auto result=decide({p[0],p[1],p[2],p[3],p[4]});
        assert(result==(bad?Reject:unknown?Abstain:Support));
    }
    printf("243 scenarios passed | 144944 mainnet %d optional %d | largest %d of %d non-SEV slots | %s\n",a.mainnet,a.optional,a.largest,a.eligible,name(decide(assess(a))));
}
