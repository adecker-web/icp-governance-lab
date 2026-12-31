"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/57')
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
    page.goto(url+'?scope57',wait_until='domcontentloaded',timeout=65000)
    page.wait_for_selector('#body57',timeout=35000)
    assert page.locator('#health').inner_text()=='Model and trees checked'
    assert page.locator('#scores57 tbody tr').count()==7
    assert 'barring' in page.locator('#text57').inner_text()
    assert 'allow settlement during a conflict' in page.locator('#reason57').inner_text()
    page.locator('#hard57').click()
    assert page.locator('#log57 li').count()==15
    assert page.locator('#log57 .false57').count()==1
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
    page.locator('#reset57').click()
    page.locator('#lie57').click()
    assert page.locator('#lie57').is_disabled()
    page.locator('#finish57').click()
    assert 'recovered' in page.locator('#question57').inner_text()
    page.locator('#draft57').select_option('4')
    page.locator('#sets57 button').first.click()
    assert 'All four' in page.locator('#reason57').inner_text()
    page.locator('#miss57').click()
    assert 'barring' in page.locator('#text57').inner_text() or 'differ' in page.locator('#reason57').inner_text()
    page.locator('#veto57').click()
    assert 'Require' in page.locator('#readings57').inner_text()
    page.locator('#old57').select_option('8')
    assert 'corrected' in page.locator('#note57').inner_text()
    if online:
        page.goto(url+'?trial',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Observer online').wait_for(timeout=50000)
        print('90-day trial',page.locator('#health').inner_text(),flush=True)
        page.goto(url,wait_until='domcontentloaded',timeout=65000)
        assert page.locator('a[href="/?trial"]').count()>=1
        page.locator('a[href="/?scope57"]').click()
        page.wait_for_selector('#body57',timeout=35000)
        print('Opened Phase 57 from the live homepage')
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
