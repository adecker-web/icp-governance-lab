"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/62')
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
    page.goto(url+'?predict62',wait_until='domcontentloaded',timeout=65000)
    page.wait_for_selector('#body62',timeout=35000)
    assert page.locator('#health').inner_text()=='Model and scores checked'
    def decisions():
        return page.locator('#outcomes62 b').all_inner_texts()
    assert decisions()==['Approve','Withhold','Withhold']
    assert 'authority to demand' in page.locator('#quote62').inner_text()
    assert '49.8%' in page.locator('#metrics62').inner_text()
    page.screenshot(path=str(out/'opening.png'))
    page.locator('#initial62').click()
    assert decisions()==['Approve']*3
    page.locator('#next62').click()
    page.locator('#next62').click()
    assert decisions()==['Approve','Withhold','Withhold']
    page.locator('#second62').click()
    assert 'Edit 8' in page.locator('#progress62').inner_text()
    page.locator('#wrong62').click()
    assert decisions()==['Approve','Approve','Withhold']
    assert 'false that' in page.locator('#quote62').inner_text()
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
    page.locator('#breach62').click()
    assert page.locator('#evidence62 tbody tr td:first-of-type').all_inner_texts()==['Approve','Withhold','Withhold']
    page.locator('#term62').select_option(index=1)
    page.locator('#bank62').select_option(index=1)
    page.locator('#program62').select_option(index=999)
    page.locator('#world62').select_option(index=3)
    assert 'Both readings match' in page.locator('#note62').inner_text()
    page.locator('#scores62 button').nth(1).click()
    assert '100.0%' in page.locator('#metrics62').inner_text()
    page.locator('#first62').click()
    assert decisions()==['Approve','Withhold','Withhold']
    if online:
        page.goto(url+'?trial',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Observer online').wait_for(timeout=50000)
        print('90-day trial',page.locator('#health').inner_text(),flush=True)
        page.goto(url,wait_until='domcontentloaded',timeout=65000)
        assert page.locator('a[href="/?trial"]').count()>=1
        page.locator('a[href="/?predict62"]').click()
        page.wait_for_selector('#body62',timeout=35000)
        print('Opened Phase 62 from the live homepage')
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
