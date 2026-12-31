"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/60')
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
    page.goto(url+'?repair60',wait_until='domcontentloaded',timeout=65000)
    page.wait_for_selector('#body60',timeout=35000)
    assert page.locator('#health').inner_text()=='Model and scores checked'
    assert page.locator('#models60 tbody tr').count()==7
    assert 'absence of evidence' in page.locator('#text60').inner_text()
    assert 'recovered a valid' in page.locator('#reason60').inner_text()
    page.screenshot(path=str(out/'opening.png'))
    page.locator('#lie60').click()
    page.locator('#lie60').click()
    assert page.locator('#lie60').is_disabled()
    page.locator('#finish60').click()
    assert page.locator('#question60').inner_text()=='Grant confirmed'
    for mode,limit in [(1,20),(0,12)]:
        page.locator('#mode60 button').nth(mode).click()
        page.locator('#long60').click()
        assert page.locator('#log60 li').count()==limit
        assert page.locator('#log60 .false57').count()==2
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
    page.locator('#reset60').click()
    page.locator('#sets60 button').nth(2).click()
    assert 'Fresh test' in page.locator('#reason60').inner_text()
    page.locator('#bad60').click()
    assert 'incorrectly' in page.locator('#reason60').inner_text()
    page.locator('#finish60').click()
    assert page.locator('#question60').inner_text()=='Grant refused'
    page.locator('#miss60').click()
    assert 'missed a valid' in page.locator('#reason60').inner_text()
    page.locator('#finish60').click()
    assert page.locator('#question60').inner_text()=='Grant confirmed'
    page.locator('#patterns60 summary').click()
    page.locator('#examples60 button').first.click()
    assert 'repeal a binding order' in page.locator('#text60').inner_text()
    assert 'incorrectly' in page.locator('#reason60').inner_text()
    page.locator('#draft60').select_option('13')
    page.locator('#world60').select_option('2')
    page.locator('summary').filter(has_text='three replies').click()
    page.locator('#third60').click()
    assert 'Incorrect grant' in page.locator('#question60').inner_text()
    assert page.locator('#log60 .false57').count()==3
    if online:
        page.goto(url+'?trial',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Observer online').wait_for(timeout=50000)
        print('90-day trial',page.locator('#health').inner_text(),flush=True)
        page.goto(url,wait_until='domcontentloaded',timeout=65000)
        assert page.locator('a[href="/?trial"]').count()>=1
        page.locator('a[href="/?repair60"]').click()
        page.wait_for_selector('#body60',timeout=35000)
        print('Opened Phase 60 from the live homepage')
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
