"""Optional production browser smoke check. Run from governor/ with Playwright."""
from pathlib import Path
import os
import sys
import urllib.parse
from playwright.sync_api import sync_playwright

online = '--online' in sys.argv
site = Path('deploy/dashboard/site')
out = Path('build/49')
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
    page.goto('https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rsi49',
              wait_until='domcontentloaded',timeout=65000)
    page.wait_for_selector('#body49',timeout=20000)
    assert page.locator('#health').inner_text()=='1,536 test cases replayed'
    assert page.locator('#rank49 tr').count()==11
    page.locator('.breakdown49 summary').click()
    assert page.locator('#subset49 tr').count()==8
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
    page.locator('#stages49 button').nth(3).click()
    assert 'Rolled back' in page.locator('#why49').inner_text()
    page.locator('#lost49').click()
    assert 'Blocked after budget' in page.locator('#paths49 strong').last.inner_text()
    page.locator('#valid49').click()
    page.locator('#flip49').select_option('16')
    assert '17 reports' in page.locator('#paths49').inner_text()
    page.locator('#owners49').click()
    assert 'Ownership' in page.locator('#facts49').inner_text()
    page.locator('#sample49').select_option('1')
    assert '525' in page.locator('#rank49 .focus49').inner_text()
    page.locator('#case49').fill('1536')
    page.locator('#open49').click()
    assert '1536' in page.locator('#meta49').inner_text()
    print('Browser errors',errors,flush=True)
    assert not errors
    browser.close()
