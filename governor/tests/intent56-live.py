"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/56')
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
    page.goto(url+'?intent56',wait_until='domcontentloaded',timeout=65000)
    page.wait_for_selector('#body56',timeout=35000)
    assert page.locator('#health').inner_text()=='Model replay checked'
    assert page.locator('#models56 tbody tr').count()==8
    assert 'unpaid' in page.locator('#explain56').inner_text()
    assert 'do not enable' in page.locator('#phrase56').inner_text()
    def answers():
        return page.locator('#result56 strong').all_text_contents()
    assert answers()==['Allow','Block','Defer']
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
    page.locator('#presets56 button').first.click()
    assert 'Pass' in page.locator('#checks56').inner_text()
    page.locator('#presets56 button').last.click()
    assert 'Rule missing' in page.locator('#what56').inner_text()
    page.locator('#all56 summary').click()
    page.locator('#duty56-1').select_option('Allow')
    page.locator('#duty56-6').select_option('Allow')
    assert 'Issue new voting rewards' in page.locator('#what56').inner_text()
    page.locator('#reset56').click()
    assert 'Pass' in page.locator('#checks56').inner_text()
    page.locator('#verb56').select_option('0')
    assert answers()==['Allow']*3
    page.locator('#proof56').uncheck()
    assert answers()==['Allow','Allow','Defer']
    page.locator('#next56').click()
    assert 'exposes' in page.locator('#example56').inner_text()
    if online:
        page.goto(url+'?trial',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Observer online').wait_for(timeout=50000)
        print('90-day trial',page.locator('#health').inner_text(),flush=True)
        page.goto(url,wait_until='domcontentloaded',timeout=65000)
        assert page.locator('a[href="/?trial"]').count()>=1
        page.locator('a[href="/?intent56"]').click()
        page.wait_for_selector('#body56',timeout=35000)
        print('Opened Phase 56 from the live homepage')
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
