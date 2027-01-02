// Test scaffolding only. Real decisions and test bodies are extracted from
// digest-pinned DFINITY sources by upstream.py. No third-party code is vendored.
#![allow(dead_code)]
use std::collections::{BTreeMap,BTreeSet};
use std::fmt;
#[derive(Clone,Copy,Debug,PartialEq,Eq,PartialOrd,Ord)]
struct NaiveDate(i32,u32,u32);
impl NaiveDate {
 fn from_ymd_opt(y:i32,m:u32,d:u32)->Option<Self>{
  let last=match m {2 if y%4==0&&(y%100!=0||y%400==0)=>29,2=>28,4|6|9|11=>30,1..=12=>31,_=>0};
  (d>0&&d<=last).then_some(Self(y,m,d))
 }
}
impl fmt::Display for NaiveDate{
 fn fmt(&self,f:&mut fmt::Formatter)->fmt::Result{write!(f,"{}-{}-{}",self.0,self.1,self.2)}
}
// Hundredths suffice for these small, nonnegative fixture values. Reject loss.
#[derive(Clone,Copy,Debug,PartialEq,Eq,PartialOrd,Ord)]
struct Decimal(i64);
impl Decimal{
 const ZERO:Self=Self(0); const ONE:Self=Self(100);
 fn new(v:i64,s:u32)->Self{assert!(s<=2);Self(v*10_i64.pow(2-s))}
 fn trunc(self)->Self{Self(self.0/100*100)}
 fn to_u64(self)->Option<u64>{u64::try_from(self.0/100).ok()}
}
impl From<i64> for Decimal{fn from(n:i64)->Self{Self(n*100)}}
impl std::ops::MulAssign for Decimal{
 fn mul_assign(&mut self,other:Self){let v=self.0*other.0;assert_eq!(v%100,0);self.0=v/100;}
}
impl std::ops::AddAssign for Decimal{fn add_assign(&mut self,other:Self){self.0+=other.0;}}
impl fmt::Display for Decimal{
 fn fmt(&self,f:&mut fmt::Formatter)->fmt::Result{write!(f,"{}/100",self.0)}
}
#[derive(Clone,Copy,Debug,PartialEq,Eq,PartialOrd,Ord)]
struct PrincipalId([u8;64]);
impl PrincipalId {
 fn new_node_test_id(i:u8)->Self{Self([i;64])}
 fn from_str(value:&str)->Result<Self,()>{
  if value.len()>63 || value.is_empty() {return Err(())}
  let mut data=[0;64];data[..value.len()].copy_from_slice(value.as_bytes());Ok(Self(data))
 }
}
struct DailyNodeRewards{adjusted_rewards_xdr_permyriad:Decimal}
fn node(x:Decimal)->DailyNodeRewards{DailyNodeRewards{adjusted_rewards_xdr_permyriad:x}}
struct DailyNodeProviderRewards{
 total_base_rewards_xdr_permyriad:u64,total_adjusted_rewards_xdr_permyriad:u64,
 base_rewards:Vec<()>,type3_base_rewards:Vec<()>,daily_nodes_rewards:Vec<DailyNodeRewards>
}
type SubnetId=u32;
fn subnet_test_id(i:u32)->SubnetId{i}
struct Roster{sns_subnet_ids:Vec<SubnetId>,deployed_sns_list:Vec<()>}
fn new_wasm_canister()->Roster{Roster{sns_subnet_ids:vec![],deployed_sns_list:vec![]}}
fn push_dummy_deployments(r:&mut Roster,n:usize){r.deployed_sns_list.extend(vec![();n]);}
