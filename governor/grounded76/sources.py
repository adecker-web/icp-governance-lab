"""Read a pinned DFINITY checkout selectively. Verify each file before extracting identifiers."""
from pathlib import Path
import re,subprocess,json,hashlib,concurrent.futures
out=Path('build/76')
revision='a6ee4ba03e550b6aed63906ee095395bf2d998fc'
src='rs/nns/governance/src/'
pro=src+'proposals/'
dispatch=pro+'execute_nns_function.rs'
governance=src+'governance.rs'
registry='rs/registry/canister/src/mutations/'
proto='rs/nns/governance/proto/ic_nns_governance/pb/v1/governance.proto'
# Review scope chosen on development data. Each identifier must occur in non-comment Rust code.
fields={
 'UpdateCanisterSettings':(pro+'update_canister_settings','reserved_cycles_limit memory_allocation compute_allocation freezing_threshold wasm_memory_limit log_visibility controllers wasm_memory_threshold snapshot_visibility'),
 'UpdateNodeOperatorConfig':(registry+'do_update_node_operator_config','max_rewardable_nodes rewardable_nodes node_allowance node_provider_id set_ipv6_to_none'),
 'AssignNoid':(registry+'do_add_node_operator','node_provider_principal_id node_operator_principal_id node_allowance max_rewardable_nodes rewardable_nodes'),
 'ChangeSubnetMembership':(registry+'do_change_subnet_membership','node_ids_add node_ids_remove'),
 'UpdateConfigOfSubnet':(registry+'do_update_subnet','max_ingress_bytes_per_message max_ingress_bytes_per_block max_ingress_messages_per_block max_block_payload_size unit_delay_millis initial_notary_delay_millis dkg_interval_length dkg_dealings_per_block is_halted halt_at_cup_height chain_key_config chain_key_signing_enable chain_key_signing_disable resource_limits'),
 'SetSubnetOperationalLevel':(registry+'do_set_subnet_operational_level','operational_level recalled_replica_version_ids ssh_node_state_write_access ssh_readonly_access'),
 'RemoveNodeOperators':(registry+'do_remove_node_operators','node_operator_principals_to_remove node_operators_to_remove'),
 'ReviseElectedGuestosVersions':(registry+'do_revise_elected_replica_versions','replica_version_to_elect replica_versions_to_unelect guest_launch_measurements'),
 'ReviseElectedHostosVersions':(registry+'do_update_elected_hostos_versions','hostos_version_to_elect hostos_versions_to_unelect'),
 'DeployGuestosToAllSubnetNodes':(registry+'do_deploy_guestos_to_all_subnet_nodes','replica_version_id'),
 'DeployHostosToSomeNodes':(registry+'do_update_nodes_hostos_version','hostos_version_id'),
 'UpdateSshReadonlyAccessForAllUnassignedNodes':(registry+'do_update_ssh_readonly_access_for_all_unassigned_nodes','ssh_readonly_keys'),
 'RecoverSubnet':(registry+'do_recover_subnet','replacement_nodes state_hash registry_store_uri'),
 'SplitSubnet':(registry+'do_split_subnet','destination_canister_ranges destination_node_ids initial_dkg_subnet_id source_subnet_id'),
 'MergeSubnets':(registry+'merge_subnets','destination_subnet source_subnet'),
 'UpdateStandardEngineReplicaVersion':(pro+'update_standard_engine_replica_version','new_replica_version_id old_replica_version_id deployment_progress'),
 'SetFirewallConfig':(registry+'do_set_firewall_config','ipv4_prefixes ipv6_prefixes firewall_config'),
 'AddOrRemoveNodeProvider':(pro+'add_or_remove_node_provider','reward_account'),
 'RegisterKnownNeuron':(pro+'register_known_neuron','known_neuron_data committed_topics'),
 'InstallCode':(pro+'install_code','wasm_module canister_upgrade_options'),
 'TakeCanisterSnapshot':(pro+'take_canister_snapshot','replace_snapshot'),
 'LoadCanisterSnapshot':(pro+'load_canister_snapshot','snapshot_id')
}
def paths():
 return sorted({proto,dispatch,governance}|{p+'.rs' for p,_ in fields.values()})
def retrieve(pair):
 p,expected=pair
 f=out/'ic'/p
 if not f.exists():
  f.parent.mkdir(parents=True,exist_ok=True)
  b=subprocess.check_output(['curl','-fsSL','--max-time','75','--retry','3',f'https://raw.githubusercontent.com/dfinity/ic/{revision}/{p}'])
 else:b=f.read_bytes()
 if hashlib.sha1(f'blob {len(b)}'.encode()+bytes([0])+b).hexdigest()!=expected:raise ValueError('Unexpected content at '+p)
 f.write_bytes(b)
 return p,b.decode().splitlines()
def build():
 files=json.loads(Path('grounded76/blobs.json').read_text())
 assert sorted(files)==paths()
 with concurrent.futures.ThreadPoolExecutor(5) as jobs:
  source=dict(jobs.map(retrieve,files.items()))
 rows={}
 for header,pattern,kind in [('enum NnsFunction {',r'  NNS_FUNCTION_([A-Z0-9_]+) = ([0-9]+)','function'),
 ('  oneof action {',r'    [A-Za-z0-9_]+ ([a-z0-9_]+) = ([0-9]+)','action')]:
  lines=source[proto]
  start=lines.index(header,0 if kind=='function' else lines.index('message Proposal {'))
  for pos in range(start+1,len(lines)):
   if lines[pos].strip()=='}':break
   match=re.match(pattern,lines[pos])
   if not match:continue
   n=match[1].lower()
   if n in ('manage_neuron','unspecified','execute_nns_function'):continue
   label=''.join(v.capitalize() for v in n.split('_'))
   assert label not in rows
   rows[label]=dict(name=label,kind=kind,tag=int(match[2]),line=pos+1,route=None,fields=[])
 # Match actual dispatch arms. No fallback from a schema name to a supposed implementation.
 lines=source[dispatch]
 first=next(i for i,line in enumerate(lines) if 'fn canister_and_function(' in line)
 stop=next(i for i,line in enumerate(lines[first:],first) if 'fn topic(' in line)
 for i in range(first,stop):
  m=re.search(r'ValidNnsFunction::(\w+) =>',lines[i])
  if not m:continue
  label=m[1]
  hit=next((j for j in range(i,i+4) if '"' in lines[j]),None)
  assert hit is not None and label in rows
  handler=re.search(r'"([a-z_0-9]+)"',lines[hit])[1]
  rows[label]['route']=[dispatch,i+1,hit+1,handler]
 for i,line in enumerate(source[governance]):
  m=re.search(r'^\s+ValidProposalAction::(\w+)\(',line)
  if not m or m[1] not in rows or rows[m[1]]['route']:continue
  assert rows[m[1]]['kind']=='action'
  rows[m[1]]['route']=[governance,i+1,i+1,m[1]]
 for label,(p,words) in fields.items():
  assert rows[label]['route'],label
  p+='.rs'
  for word in words.split():
   candidates=[]
   for i,line in enumerate(source[p],1):
    if line.startswith('#[cfg(test)]'):break
    stmt=line.split('//')[0]
    if re.search(r'\b'+word+r'\b',stmt) and '"' not in stmt:
     priority=0 if ('payload.'+word in stmt or 'let '+word in stmt or 'self.'+word in stmt) else 1
     candidates.append((priority,i))
   assert candidates,(p,word)
   rows[label]['fields'].append([p,min(candidates)[1],word])
 ops=[rows[name] for name in sorted(rows)]
 assert len(ops)>=77 and sum(bool(r['route']) for r in ops)>=55
 print('Operations',len(ops),'Rust routes',sum(bool(r['route']) for r in ops),'references',sum(len(r['fields']) for r in ops))
 return dict(revision=revision,schema=proto,blobs=files,ops=ops)
if __name__=='__main__':
 data=build()
 (out/'index.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
