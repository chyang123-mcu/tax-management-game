import os, pathlib, threading, http.server, functools, csv
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':900},accept_downloads=True)
    errors=[]; page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(url); page.get_by_role('button',name='開始經營').click()
    for i in range(8):
        assert page.get_by_role('button',name='確認決策').is_disabled()
        page.locator('.choice').nth(i%3).click()
        assert page.get_by_role('button',name='確認決策').is_enabled()
        page.get_by_role('button',name='確認決策').click()
        assert '決策結算' in page.locator('h1').inner_text()
        if i==0:
            page.reload(); assert '決策結算' in page.locator('h1').inner_text()
        page.get_by_role('button',name='查看總成績' if i==7 else '進入下一關').click()
    assert '你的稅務管理成果' in page.locator('h1').inner_text()
    with page.expect_download() as d:
        page.get_by_role('button',name='下載學習成果 CSV').click()
    with open(d.value.path(),encoding='utf-8-sig',newline='') as f:
        rows=list(csv.reader(f)); assert len(rows)==9 and all(len(r)==14 for r in rows)
    page.reload(); assert '你的稅務管理成果' in page.locator('h1').inner_text()
    page.on('dialog',lambda dialog:dialog.accept())
    page.get_by_role('button',name='重新開始').click()
    assert page.get_by_role('button',name='開始經營').is_visible()
    page.set_viewport_size({'width':375,'height':812})
    page.get_by_role('button',name='開始經營').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('.choice').first.click()
    page.get_by_role('button',name='確認決策').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors,errors
    browser.close()
server.shutdown()
print('PASS — all 8 levels, selection, result, reload, CSV, reset, mobile width and no page errors')
