"""Run against vite preview --base=/Chem-ai-crush-8.0/ --port 4195 with Playwright and Chromium."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.route('https://**/*',lambda route:route.abort())
    page.goto('http://127.0.0.1:4195/Chem-ai-crush-8.0/')
    page.get_by_text('CHEMI · 9.0',exact=False).first.click()
    for width in [320,375,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':850})
        page.locator('.chem9 article').wait_for()
        assert page.evaluate('document.documentElement.scrollWidth')<=width,width
        print(width,'ok')
    for grade,answer in enumerate(['9','3','85','2,5','120'],7):
        page.locator('.chem9 button').filter(has_text=str(grade)+' ·').first.click()
        page.locator('.chem9 input').fill(answer)
        page.get_by_text('Тексеру',exact=True).click()
        assert '1/1' in page.locator('.chem9 [role=status]').inner_text()
    page.get_by_text('Русский',exact=True).click()
    assert 'Проверить' in page.locator('.chem9').inner_text()
    page.goto('http://127.0.0.1:4195/Chem-ai-crush-8.0/?live=123456')
    page.get_by_text('Жеке кабинетке кіріп',exact=False).wait_for()
    assert not errors,errors
    print('PISA: 5/5, locale ok')
    browser.close()
