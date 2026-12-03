"""બ્રાઉઝર ટેસ્ટ (વૈકલ્પિક). જરૂર: Python + Playwright.  ચલાવો: python3 tests/e2e.py"""
import functools, os, tempfile, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = Path(os.environ.get('SHOTS') or tempfile.mkdtemp())
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_address[1]}/index.html'
errors = []
def ok(c, n):
    assert c, n; print('ok -', n)

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, ctx_args in [('desktop', {}), ('mobile', p.devices['Pixel 5'])]:
        ctx = b.new_context(**ctx_args); page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        page.goto(URL); page.wait_for_selector('.exam-card')
        ok(page.locator('.exam-card').count() == 4, name + ': four difficulty levels on home')
        page.screenshot(path=str(SHOTS / f'{name}-home.png'))
        for lv in ['easy', 'medium', 'hard', 'expert']:
            page.goto(URL + '#/instructions/cce-' + lv); page.wait_for_selector('#start-test')
            page.check('#agree'); page.click('#start-test'); page.wait_for_selector('.option')
            s = page.evaluate("JSON.parse(localStorage.getItem('gep.session.v1'))")
            ok(len(s['questions']) == 150 and s['durationSec'] == 7200 and s['exam']['negativeMarks'] == 0.25, f'{name}/{lv}: 150 Q, 120 min, -0.25')
            if lv == 'expert':
                # પહેલા ૧૦ પ્રશ્ન: ૬ સાચા, ૪ ખોટા → 6 - 1 = 5
                for i in range(10):
                    q = page.evaluate("JSON.parse(localStorage.getItem('gep.session.v1'))")['questions'][i]
                    right = 'ABCD'.index(q['correctAnswer']); pick = right if i < 6 else (right + 1) % 4
                    page.locator('.option').nth(pick).click()
                    page.get_by_text('સાચવો અને આગળ').first.click()
                page.screenshot(path=str(SHOTS / f'{name}-exam.png'))
                if not page.get_by_text('ટેસ્ટ સબમિટ કરો').first.is_visible(): page.click('#btn-open-palette')
                page.get_by_text('ટેસ્ટ સબમિટ કરો').first.click()
                page.get_by_role('button', name='હા, સબમિટ કરો').click()
                page.wait_for_url('**#/result/**', timeout=8000)
                h = page.evaluate("JSON.parse(localStorage.getItem('gep.history.v1')||'[]')")
                ok(len(h) == 1 and abs(h[0]['score'] - 5.0) < 1e-9, name + ': score 6*1 - 4*0.25 = 5')
                page.screenshot(path=str(SHOTS / f'{name}-result.png'))
            else:
                page.evaluate("localStorage.removeItem('gep.session.v1')")
        ctx.close()
    b.close()
ok(not errors, 'no console errors: ' + '; '.join(errors[:3]))
print('screenshots:', SHOTS)
