#pragma once
// A deliberately narrow research mandate. No authority over neurons.
// A caller's or proposer's claims must not be promoted to verified evidence.
// Use Independent only after the source and effective date have been checked.
namespace policy {
struct Provider {int nodes,racks,paid,optional;};
struct Tier {int n,size,total,sev,per_provider,per_country;};
#include "../data/facts.hpp"
enum Proof {Unknown,Independent,Contradicted};
enum Decision {Abstain,Reject,Support};
struct Dossier {
    Proof safe_change=Unknown;        // technical safety, rollback and remediation
    Proof available=Unknown;          // sufficient placement capacity and failover
    Proof decentralized=Unknown;      // common control, geography and DC checks
    Proof value=Unknown;              // net benefit over status quo after expenses
    Proof auditable=Unknown;          // independent reproduction of the input bundle
};
inline Decision decide(Dossier d) {
    bool missing=false;
    Proof checks[]={d.safe_change,d.available,d.decentralized,d.value,d.auditable};
    for(Proof p:checks){
        if(p==Contradicted) return Reject;
        if(p!=Independent) missing=true;
    }
    return missing?Abstain:Support;
}
struct Audit {
    int nodes=0,racks=0,mainnet=0,optional=0,largest=0,subnets=0,seats=0,eligible=0;
    bool consistent=true;
};
inline Audit audit(Provider claimed=stated) {
    Audit c;
    for(auto p:providers) {
        c.nodes+=p.nodes; c.racks+=p.racks; c.mainnet+=p.paid; c.optional+=p.optional;
        if(p.paid>c.largest)c.largest=p.paid;
        if(p.nodes!=14*p.racks||p.paid!=12*p.racks||p.optional!=2*p.racks) c.consistent=false;
    }
    for(auto t:tiers) {
        if(t.n*t.size!=t.total)c.consistent=false;
        c.subnets+=t.n; c.seats+=t.total;
        // A non-DFINITY Gen1 supplier cannot fill Gen2 SEV roles in this scenario.
        if(!t.sev)c.eligible+=t.n*t.per_provider;
    }
    c.consistent=c.consistent && c.nodes==claimed.nodes && c.racks==claimed.racks &&
       c.mainnet==claimed.paid && c.optional==claimed.optional &&
       c.subnets==target_subnets && c.seats==target_nodes;
    return c;
}
inline Dossier assess(const Audit &a) {
    Dossier d;
    // Totals are a necessary check. They cannot certify placement feasibility.
    if(!a.consistent)d.auditable=Contradicted;
    return d;
}
inline const char *name(Decision d){
    return d==Abstain?"abstain":(d==Reject?"reject":"support");
}
} // namespace policy
