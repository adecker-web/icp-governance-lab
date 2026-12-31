"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import json
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/65')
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
    page.goto(url+('?impact65' if online else '?impact65&archive'),wait_until='domcontentloaded',timeout=65000)
    page.locator("#body65:not([hidden]), #error:not([hidden])").first.wait_for(state="visible",timeout=60000)
    status=page.locator('#health').inner_text()
    print('Watch',status,page.locator('#watch65').inner_text(),flush=True)
    if errors or page.locator('#error').is_visible():
        print(page.locator('#error').inner_text(),errors,flush=True)
    assert status==('Lab and observer checked' if online else 'Verified opening snapshot')
    assert page.locator('#error').is_hidden()
    page.locator('#select65').select_option('144973')
    assert '1,100' in page.locator('#case65').inner_text()
    assert '30%' in page.locator('#case65').inner_text()
    assert '2,388,116' in page.locator('#simulation65').inner_text()
    page.screenshot(path=str(out/'first.png'))
    for button,suffix in [('proof65','.json'),('policy65','.csv')]+([('csv65','.csv')] if online else []):
        with page.expect_download() as request:
            page.locator('#'+button).click()
        file=request.value
        assert file.suggested_filename.endswith(suffix)
        data=Path(file.path()).read_text()
        if button=='csv65':
            assert 'certified_utc' in data
        elif button=='policy65':
            assert len(data.splitlines())==5
        else:
            assert json.loads(data)['opening']==json.loads(Path('impact65/opening.json').read_text())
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
    page.locator('#reveal65 summary').click()
    assert '#144987' in page.locator('#reveal65').inner_text()
    page.locator('#select65').select_option('144192')
    assert 'No new profile conflict' in page.locator('#case65').inner_text()
    page.locator('#lag65').fill('365')
    assert '250,000 ICP more' in page.locator('#simulation65').inner_text()
    page.locator('#share65').fill('120')
    assert page.locator('#policy65').is_disabled()
    page.locator('#reset65').click()
    assert '2,388,116' in page.locator('#simulation65').inner_text()
    if online:
        page.locator('#refresh65').click()
        page.locator('#health').filter(has_text='Lab and observer checked').wait_for(timeout=53000)
        print('Refreshed checked proposals',flush=True)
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
        page.locator('a[href="/?impact65"]').click()
        page.wait_for_selector('#body65',timeout=50000)
        print('Opened Phase 65 from the live homepage')
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
