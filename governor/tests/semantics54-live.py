"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/54')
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
    page.goto(url+'?semantics54',wait_until='domcontentloaded',timeout=65000)
    page.wait_for_selector('#body54',timeout=35000)
    assert page.locator('#health').inner_text()=='Study data checked'
    assert page.locator('#table54 tbody tr').count()==8
    assert 'totals at most' in page.locator('#text54').inner_text()
    def answers():
        return page.locator('#answers54 .tag51').all_text_contents()
    assert answers()==['Hold','Proceed','Defer','Defer']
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
    page.locator('#claim54 button').nth(1).click()
    assert answers()==['Proceed','Proceed','Defer','Proceed']
    page.locator('#trust54').uncheck()
    assert answers()[2:]==['Defer','Defer']
    page.locator('#contrast54').click()
    assert 'totals at least' in page.locator('#text54').inner_text()
    page.locator('#set54').select_option('1')
    page.locator('#form54').select_option('7')
    page.locator('#audit54').select_option('2')
    page.locator('#claim54 button').last.click()
    assert answers()==['Defer']*4
    for k in ['1','0']:
        page.locator('#rows54').select_option(k)
        page.locator('#true54').click()
        page.locator('#lie54').click()
        assert page.locator('#lie54').is_disabled()
        page.locator('#finish54').click()
        assert 'matches' in page.locator('#last54').inner_text()
    for k in range(5):
        page.locator('#split54').select_option(str(k))
        assert page.locator('#table54 tbody tr').count()==8
    if online:
        page.goto(url+'?trial',wait_until='domcontentloaded',timeout=65000)
        page.locator('#health').filter(has_text='Observer online').wait_for(timeout=50000)
        print('90-day trial',page.locator('#health').inner_text(),flush=True)
        page.goto(url,wait_until='domcontentloaded',timeout=65000)
        assert page.locator('a[href="/?trial"]').count()>=1
        page.locator('a[href="/?semantics54"]').click()
        page.wait_for_selector('#body54',timeout=35000)
        print('Opened Phase 54 from the live homepage')
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
