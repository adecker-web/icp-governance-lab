"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/51')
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
    page.goto('https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?gen51',
              wait_until='domcontentloaded',timeout=65000)
    page.wait_for_selector('#body51',timeout=20000)
    assert page.locator('#health').inner_text()=='190 reviews checked'
    assert page.locator('#scores51 tbody tr').count()==8
    assert page.locator('#case51 option:checked').inner_text()=='N36 · Principal'
    page.locator('details').nth(1).locator('summary').click()
    for width in [1350,940,820,760,390,320]:
        page.set_viewport_size({'width':width,'height':1050})
        page.evaluate('window.scrollTo(0,0)')
        page.wait_for_timeout(80)
        if width in (1350,390,320):
            page.screenshot(path=str(out/('page'+str(width)+'.png')),full_page=True)
        overflow = page.evaluate("""[document.documentElement.scrollWidth,
          ...[...document.querySelectorAll('section,table,td,th,button,h2,div,label,span,p')].filter(
          x=>x.scrollWidth>x.clientWidth+3&&x.clientWidth>0).map(x=>x.tagName+' '+x.id+' '+x.textContent.slice(0,28))]""")
        print('layout',width,overflow[:6],flush=True)
        assert overflow==[width]
        for i in ['0','1','2']:
            page.locator('#set51').select_option(i)
            assert page.locator('#scores51 tbody tr').count()==(8 if i=='2' else 6)
            assert page.evaluate('document.documentElement.scrollWidth')==width
    page.locator('#case51').select_option('26')
    assert 'A B C B A' in page.locator('#claim51').inner_text()
    page.locator('#other51').click()
    assert 'A B C B A' not in page.locator('#claim51').inner_text()
    page.locator('#type51').select_option('1')
    assert 'Protected' in page.locator('#path51').inner_text()
    page.locator('#rounds51 button').first.click()
    assert '216 new' in page.locator('#round51').inner_text()
    if online:
        page.locator('#live51').click()
        page.wait_for_function("document.getElementById('live51').disabled===false",timeout=35000)
        note=page.locator('#status51').inner_text()
        print('Journal',note)
        assert 'certified rollout' in note
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
