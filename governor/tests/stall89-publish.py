"""Test publication against a disposable bare Git remote without using any credentials."""
import importlib.util,json,os,sys,subprocess as sp,tempfile,hashlib
from pathlib import Path
from unittest.mock import patch

spec=importlib.util.spec_from_file_location('publish',Path('stall89/publish.py'))
pub=importlib.util.module_from_spec(spec)
spec.loader.exec_module(pub)
sample=json.loads(sp.check_output(['node','--input-type=module','-e',"""
import {preset} from './stall89/forward.mjs';
const r={id:145779,filed:1798866060,version:'a'.repeat(40),text:'GuestOS base changes.',kind:1,hash:'e'.repeat(64)};
console.log(JSON.stringify(preset(r,[6500,7400,6600])));
"""]))
with tempfile.TemporaryDirectory() as d:
    root=Path(d)
    pub.AREA=root/'job'
    pub.AREA.mkdir()
    pub.LEDGER=pub.AREA/'ledger'
    pub.REMOTE=str(root/'test.git')
    sp.run(['git','init','-q','--bare',pub.REMOTE],check=True)
    with patch.dict(os.environ,GITHUB_REPOSITORY=pub.REPO,GITHUB_REF='refs/heads/main',GITHUB_SHA='a'*40,
                    GITHUB_RUN_ID='10001',GITHUB_RUN_ATTEMPT='1'),patch.object(sys,'argv',['test','publish']):
        pub.setup()
        pub.main()
        before=pub.git('rev-parse','HEAD')
        out=pub.AREA/'out'
        out.mkdir()
        body=json.dumps(sample,separators=(',',':'))+'\n'
        (out/'145779.json').write_text(body)
        with patch.object(pub.time,'time',return_value=1798866500):
            pub.main()
            once=pub.git('rev-parse','HEAD')
            assert before!=once
            pub.main()
            assert once==pub.git('rev-parse','HEAD')
            written=pub.load(pub.LEDGER/'145779.json')
            assert written['proof']['content']==hashlib.sha256(body.encode()).hexdigest()
            assert written['forecast']==sample
        pub.LEDGER=pub.AREA/'next'
        pub.setup()
        assert pub.git('rev-parse','HEAD')==once
        later=body.replace('145779','145780')
        (out/'145780.json').write_text(later)
        with patch.object(pub.time,'time',return_value=sample['phase88']['origin']-1):
            pub.main()
            assert once==pub.git('rev-parse','HEAD')
        (out/'bad.txt.json').write_text('{}')
        try:
            pub.main()
        except ValueError:
            pass
        else:
            raise AssertionError('unexpected path allowed')
        assert pub.git('rev-parse','HEAD')==once
print('Branch initialization, append-only replay, late and malformed input checks passed')
