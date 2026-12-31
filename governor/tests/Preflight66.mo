import Checks "../preflight66/Checks";
import F "../preflight66/Frozen";
import S "../preflight66/Source";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Debug "mo:core/Debug";
assert Checks.run(F.caps,[0,0,0,0,0,0])==[];
assert Checks.run([0,50000,16,1000,0,20000],[])==[];
assert not S.validName(2,"release-2026-12-10/extra");
assert not S.validName(1,"rc--2026-12-10..extra");
assert S.names(1,"{\"branches\":[{\"name\":\"rc--2026-12-31_03-19\"}]}")==["rc--2026-12-31_03-19"];
assert S.names(2,"<id>tag:github.com,2008:Repository/365701873/release-2026-11-20_03-19-base</id>")==["release-2026-11-20_03-19-base"];
let fixture="pub const MAX_FUNCTIONS: usize = 50_000;\nmax_functions: MAX_FUNCTIONS,\npub(crate) const MAX_CUSTOM_SECTIONS: usize = 16;\nmax_custom_sections: MAX_CUSTOM_SECTIONS,\npub(crate) const MAX_NUMBER_EXPORTED_FUNCTIONS: usize = 1000;\nmax_number_exported_functions: MAX_NUMBER_EXPORTED_FUNCTIONS,\npub(crate) const MAX_SUM_EXPORTED_FUNCTION_NAME_LENGTHS: usize = 20000;\nmax_sum_exported_function_name_lengths: MAX_SUM_EXPORTED_FUNCTION_NAME_LENGTHS,\n";
assert Checks.parse(fixture)==F.caps;
assert Checks.parse(fixture#fixture)==[];
assert Checks.parse(fixture#"pub const MAX_NUMBER_EXPORTS: usize = 6_000;")==[];
assert Checks.parse(fixture#"pub const MAX_NUMBER_EXPORTS: usize = other;")==[];
func show(a:[Nat],b:[Nat]){
 let r=Checks.run(a,b);
 assert r.size()==54;
 Debug.print(Text.join(Array.map<Nat,Text>(r,Nat.toText).values(),","))
};
for(i in F.profiles.keys()){
 let base=F.profiles[i];
 for(a in [1,Nat.sub(base,1),base,base+1,base*2,1_000_000_000].values())
  for(b in [1,Nat.sub(base,1),base,base+1,base*2,1_000_000_000].values()){
   func change(v:Nat):[Nat]{Array.tabulate<Nat>(6,func(k){if(k==i)v else F.profiles[k]})};
   show(change(a),change(b))
  }
};
for(v in [0,1,1100,2047,2048,2049,6000,1_000_000_000].values()){
 let c=[0,50000,16,1000,v,20000];
 show(F.caps,c);show(c,F.caps)
};
