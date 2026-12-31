"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import json
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/67')
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    opts = {}
    if os.environ.get('CHROMIUM'):
        opts['executable_path'] = os.environ['CHROMIUM']
    proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
    if online and proxy:
        opts['proxy'] = {'server':proxy}
    browser = p.chromium.launch(**opts)
    page = browser.new_page(viewport={'width':1350,'height':1000})
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
    if not online:
        def route(r):
            name = urllib.parse.urlsplit(r.request.url).path[1:] or 'index.html'
            assert name in ('app.js','style.css','mark.svg','index.html')
            csp = (site/'_headers').read_text().splitlines()[1].split(': ',1)[1]
            r.fulfill(path=site/name,headers={'Content-Security-Policy':csp})
        page.route('**/*',route)

    url='https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/'
    page.goto(url+('?rehearse67' if online else '?rehearse67&archive'),wait_until='domcontentloaded',timeout=65000)
    page.locator("#body67:not([hidden]), #error:not([hidden])").first.wait_for(state="visible",timeout=60000)
    status=page.locator('#health').inner_text()
    print('Watch',status,page.locator('#lead67').inner_text(),flush=True)
    if errors or page.locator('#error').is_visible():
        print(page.locator('#error').inner_text(),errors,flush=True)
    assert status==('Live rehearsals checked' if online else 'Verified opening snapshot')
    assert page.locator('#error').is_hidden()
    rc='539df96322afb38c06bcb03f59ebeecb3c682884'
    page.locator('#select67').select_option(rc)
    case=page.locator('#case67').inner_text()
    assert 'Accepted' in case and 'No regression observed' in case
    page.screenshot(path=str(out/'first.png'))
    page.locator('#past67').click()
    assert 'Rejected' in page.locator('#case67 .warning67').inner_text()
    assert '#144973' in page.locator('#case67').inner_text()
    page.locator('#select67').select_option(rc)
    page.locator('#none67').click()
    assert '62 records missing' in page.locator('#answer67').inner_text()
    page.locator('#reset67').click()
    page.locator('#mode67').select_option('1')
    assert 'differs at record 129' in page.locator('#answer67').inner_text()
    if online:
        page.locator('#lab67').click()
        page.locator('#confirm67').filter(has_text='Training Lab agrees').wait_for(timeout=45000)
        print('Live verification of changed content passed',flush=True)
    page.locator('#reset67').click()
    assert 'All 190 records match' in page.locator('#answer67').inner_text()
    for button,suffix in [('proof67','.json'),('csv67','.csv'),('links67','.csv')]:
        with page.expect_download() as request:
            page.locator('#'+button).click()
        file=request.value
        assert file.suggested_filename.endswith(suffix)
        data=Path(file.path()).read_text()
        if button=='csv67':
            assert data.startswith('revision,base,source_utc,') and len(data.splitlines())>=4
        elif button=='links67':
            assert data.startswith('proposal,revision,')
        else:
            assert json.loads(data)['opening']==json.loads(Path('rehearse67/opening.json').read_text())
            if online:
                (out/'browser.json').write_text(data)
    for width in [1350,1024,940,820,760,600,390,320]:
        page.set_viewport_size({'width':width,'height':1050})
        page.evaluate('window.scrollTo(0,0)')
        page.wait_for_timeout(100)
        if width in (1350,390,320):
            page.screenshot(path=str(out/('page'+str(width)+'.png')),full_page=True)
        for expanded in [True,False]:
            page.evaluate('(on)=>document.querySelectorAll("details").forEach(d=>d.open=on)',expanded)
            overflow=page.evaluate('''[document.documentElement.scrollWidth,
              ...[...document.querySelectorAll('section,table,td,th,button,h2,div,label,span,p')].filter(
              x=>x.scrollWidth>x.clientWidth+3&&x.clientWidth>0).map(x=>x.tagName+' '+x.id+' '+x.textContent.slice(0,28))]''')
            print('layout',width,expanded,overflow[:6],flush=True)
            assert overflow==[width]
    if online:
        page.locator('#refresh67').click()
        page.locator('#health').filter(has_text='Live rehearsals checked').wait_for(timeout=53000)
        print('Refreshed source records',flush=True)
        page.goto(url+'?preflight66',wait_until='domcontentloaded',timeout=65000)
        page.locator('#body66').wait_for(state='visible',timeout=60000)
        print('Phase 66',page.locator('#health').inner_text(),flush=True)
        page.goto(url+'?impact65',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Lab and observer checked').wait_for(timeout=55000)
        print('Phase 65',page.locator('#health').inner_text(),flush=True)
        page.goto(url+'?outlook64',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Lab and ledger checked').wait_for(timeout=50000)
        print('Phase 64',page.locator('#health').inner_text(),flush=True)
        page.goto(url+'?forecast63',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Live ledger verified').wait_for(timeout=50000)
        print('Phase 63',page.locator('#health').inner_text(),flush=True)
        page.goto(url+'?trial',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Observer online').wait_for(timeout=50000)
        print('90-day trial',page.locator('#health').inner_text(),flush=True)
        page.goto(url,wait_until='domcontentloaded',timeout=65000)
        assert page.locator('a[href="/?trial"]').count()>=1
        page.locator('a[href="/?rehearse67"]').click()
        page.wait_for_selector('#body67',timeout=50000)
        print('Opened Phase 67 from the live homepage')
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
