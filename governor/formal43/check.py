"""Check pinned upstream safety models and SSGI's separate end-staking model."""
from pathlib import Path as P
import hashlib,json,os,re,subprocess as sp,shutil,sys
src=P('formal43')
out=P('build/43')
out.mkdir(exist_ok=True,parents=True)
root=P(os.environ.get('FORMAL43_WORK',out/'tools')).resolve()
root.mkdir(exist_ok=True,parents=True)
lock=json.loads((src/'sources.json').read_text())
def require(p,msg):
    if not p:raise ValueError(msg)
def sha(b):return hashlib.sha256(b).hexdigest()
def verified(url,path,digest):
    path.parent.mkdir(exist_ok=True,parents=True)
    if not path.exists():
        sp.run(['curl','-fsSL','--retry','3',url,'-o',str(path)],check=True)
    require(sha(path.read_bytes())==digest,'Unexpected artifact '+str(path))
    return path
def jar():
    return verified('https://github.com/tlaplus/tlaplus/releases/download/v'+lock['tlc']['release']+'/tla2tools.jar',
          P(os.environ.get('TLA2TOOLS_JAR',root/'tla2tools.jar')).resolve(),lock['tlc']['sha256'])
def config(sns,inv):
    counts=dict(Claim_Neuron=1,Refresh_Neuron=1,Disburse_Neuron=1,Split_Neuron=0,Change_Neuron_Fee=1,Increase_Neuron_Maturity=1)
    if sns:counts.update(Disburse_Maturity=1,Merge_Maturity=0)
    else:counts.update(Spawn_Neuron=0,Disburse_To_Neuron=0,Merge_Neurons=0)
    ids={k+'_Process_Ids':'{'+','.join(k+str(i) for i in range(n))+'}' for k,n in counts.items()}
    ids.update(Ledger_Process_Id='LedgerP',Minting_Account_Id='M',Account_Ids='{M,G,U}',Governance_Account_Ids='{G}',
      MIN_STAKE=0,TRANSACTION_FEE=1,INITIAL_MAX_BALANCE=4,NUMBER_OF_TRANSFERS_CAP=1,MAX_NEURON_FEE=2,MAX_MATURITY=2)
    if sns:ids.update(Idle_Process_Id='IdleP',Account_Ids='{M,G,H,U}',Governance_Account_Ids='{G,H}')
    for k in ('OP_TRANSFER','OP_QUERY_BALANCE','TRANSFER_OK','TRANSFER_FAIL'):ids[k]=k
    return 'SPECIFICATION Spec\nCONSTANTS\n'+''.join('  '+k+' = '+str(v)+'\n' for k,v in ids.items())+'INVARIANT '+inv+'\n'
def tlc(label,mod,path,config,expected=None,deadlocks=True):
    work=root/label
    work.mkdir(exist_ok=True)
    shutil.copyfile(path,work/(mod+'.tla'))
    (work/'Lab.cfg').write_text(config)
    cmd=['java','-Xmx512m','-XX:+UseParallelGC','-cp',str(jar()),'tlc2.TLC','-workers','1','-fp','0','-seed','43','-cleanup']
    if not deadlocks:cmd.append('-deadlock')
    p=sp.run(cmd+['-config','Lab.cfg',mod+'.tla'],cwd=work,text=True,stdout=sp.PIPE,stderr=sp.STDOUT,timeout=150)
    log=p.stdout
    (out/(label+'.log')).write_text(log)
    stats=re.search(r'([\d,]+) states generated, ([\d,]+) distinct states found, ([\d,]+) states left on queue',log)
    depth=re.search(r'depth of the complete state graph search is (\d+)',log)
    if expected:
        good=p.returncode==12 and 'Invariant '+expected+' is violated' in log and 'State 2:' in log
    else:
        good=p.returncode==0 and 'Model checking completed. No error has been found.' in log and depth and stats and stats[3]=='0'
    if not good or not stats:
        print('TLC returned',p.returncode,log[:1400],log[-900:])
        raise ValueError('Unexpected model result '+label)
    result=dict(name=label,config=sha(config.encode()),model=sha(path.read_bytes()),property=expected or 'Full_Invariant',
      distinct=int(stats[2].replace(',','')),generated=int(stats[1].replace(',','')),depth=int(depth[1]) if depth else None)
    if 'changed since its last translation' in log:result['translationWarning']=True
    print(label,result['distinct'],result['depth'],flush=True)
    return result,log
def upstream():
    results=[]
    for name,h in lock['models'].items():
        path='tla/'+name+'/Governance.tla'
        p=verified('https://raw.githubusercontent.com/dfinity/formal-models/'+lock['revision']+'/'+path,root/'upstream'/path,h)
        sns=name.startswith('sns')
        a,_=tlc(name,'Governance',p,config(sns,'Full_Invariant'),deadlocks=False)
        b,log=tlc(name+'-witness','Governance',p,config(sns,'Can_Stake_Sanity'),'Can_Stake_Sanity',False)
        results.append(dict(**a,witnessLength=len(re.findall(r'^State [0-9]+:',log,re.M)),witnessConfig=b['config']))
    return results

def exit_checks():
    rows=[]
    for i,prop in enumerate(['Full_Invariant','ExitTerms','SingleUse','Backing','Issuance','Funding','Incomplete']):
        cfg='SPECIFICATION Spec\nCONSTANT Fault = '+str(i%6)+'\nINVARIANT '+prop+'\n'
        r,log=tlc('exit-'+str(i),'Exit',src/'Exit.tla',cfg,prop if i else None)
        trace=re.findall(r'^State \d+: <([^>\n]+)>',log,re.M)
        if i:require(len(trace)>=2,'Missing action trace')
        rows.append(dict(**r,steps=[s.split(' line ')[0] for s in trace]))
    return rows

if __name__=='__main__':print(json.dumps(dict(upstream=upstream(),exit=exit_checks())))
