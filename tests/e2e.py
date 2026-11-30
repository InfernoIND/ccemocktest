"""બ્રાઉઝર ટેસ્ટ (વૈકલ્પિક). જરૂર: Python + Playwright.  ચલાવો: python3 tests/e2e.py"""
import functools, json, os, re, sys, tempfile, threading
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
passed, errors = [], []

def ok(cond, name):
    if not cond: raise AssertionError(name)
    passed.append(name); print('ok -', name)

def en(text):
    return text.translate(str.maketrans('૦૧૨૩૪૫૬૭૮૯−', '0123456789-'))

def watch(page):
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('dialog', lambda d: d.accept())

def session(page):
    return page.evaluate("JSON.parse(localStorage.getItem('gep.session.v1'))")
def history(page):
    return page.evaluate("JSON.parse(localStorage.getItem('gep.history.v1')||'[]')")
def stat(page, k):
    return en(page.inner_text('#stat-' + k))
def start(page, exam='police-constable', base=URL):
    page.goto(base + '#/instructions/' + exam)
    page.wait_for_selector('#start-test')
    assert page.is_disabled('#start-test')
    page.check('#agree'); page.click('#start-test')
    page.wait_for_selector('#clock')
def pick(page, i): page.locator('.option').nth(i).click()
def correct_index(page):
    s = session(page); return 'ABCD'.index(s['questions'][s['current']]['correctAnswer'])
def submit(page):
    if page.is_visible('#btn-open-palette'): page.click('#btn-open-palette')
    page.click('#btn-submit'); page.click('dialog [data-action="true"]')
    page.wait_for_selector('#stat-score')
def no_overflow(page):
    return page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, accept_downloads=True)
    page = ctx.new_page(); watch(page)
    page.goto(URL); page.wait_for_selector('.exam-card')
    ok(page.locator('.exam-card').count() == 8 and page.locator('.badge.custom').count() == 8, '8 exams, all labelled custom')
    page.screenshot(path=SHOTS / 'home.png', full_page=True)
    start(page)
    page.screenshot(path=SHOTS / 'exam-start.png')
    s = session(page)
    ok(len(s['questions']) == 25 and s['durationSec'] == 1500, 'paper matches config')

    # Q1 correct (after changing), Q2 wrong, Q3 marked+correct, Q4 marked only, Q5 cleared
    c = correct_index(page); pick(page, (c + 1) % 4); pick(page, c)
    ok(session(page)['answers'][s['questions'][0]['id']] == c, 'changing an answer saves the latest one')
    page.click('#btn-savenext')
    c2 = correct_index(page); pick(page, (c2 + 2) % 4); page.click('#btn-next')
    pick(page, correct_index(page)); page.click('#btn-mark')
    page.click('#btn-mark')
    pick(page, 0); page.click('#btn-clear')
    ok(page.locator('.option input:checked').count() == 0, 'clear response')
    page.click('#btn-next')
    for key, n in [('answered', 2), ('answeredMarked', 1), ('marked', 1), ('notAnswered', 2), ('notVisited', 19)]:
        ok(en(page.inner_text(f'.legend [data-count="{key}"]')) == str(n), f'palette count {key}={n}')
    page.click('.grid [data-q="0"]')
    ok(page.locator('.option input').nth(c).is_checked(), 'answer kept after palette navigation')
    ok(page.is_disabled('#btn-prev'), 'previous disabled on first')
    page.click('#btn-next'); page.click('#btn-prev')
    ok(page.locator('.option input').nth(c).is_checked(), 'answer kept after previous/next')
    page.screenshot(path=SHOTS / 'exam-states.png')
    page.click('.grid [data-q="24"]')
    ok(page.is_disabled('#btn-next'), 'next disabled on last')
    page.click('.tab >> nth=1')
    ok(session(page)['questions'][session(page)['current']]['subject'] == s['questions'][5]['subject'], 'subject tab jumps')

    # refresh
    before = session(page); page.wait_for_timeout(1200); page.reload(); page.wait_for_selector('#clock')
    after = session(page)
    ok(after['attemptId'] == before['attemptId'] and after['answers'] == before['answers'] and after['current'] == before['current'], 'refresh resumes same test')
    ok(after['startedAt'] == before['startedAt'] and after['elapsedSec'] >= 1, 'timer keeps running over refresh')
    # leaving is blocked
    page.evaluate("location.hash='#/questions'"); page.wait_for_timeout(200)
    ok(page.url.endswith('#/exam') and page.is_visible('#clock'), 'navigation away is blocked')
    page.go_back(); page.wait_for_timeout(300)
    ok(page.is_visible('#clock'), 'back button keeps the test')
    ok(page.evaluate("(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented})()"), 'close/refresh warning armed')

    # second tab
    other = ctx.new_page(); watch(other); other.goto(URL)
    other.wait_for_selector('#takeover'); ok(True, 'second tab asks before taking over')
    other.click('#takeover'); other.wait_for_selector('#clock'); page.wait_for_selector('#takeover')
    ok(not page.is_visible('#clock'), 'first tab is locked after takeover')
    other.close(); page.wait_for_timeout(200); page.click('#takeover'); page.wait_for_selector('#clock')
    ok(session(page)['answers'] == before['answers'], 'answers intact after tab switch')

    # submit dialog
    page.click('#btn-submit'); page.keyboard.press('Escape')
    ok(page.locator('dialog').count() == 0 and page.is_visible('#clock'), 'escape cancels submission')
    page.click('#btn-submit'); page.screenshot(path=SHOTS / 'confirm.png'); page.click('dialog [data-action="false"]')
    ok(not history(page), 'cancel does not submit')
    page.click('#btn-submit')
    page.evaluate("(()=>{const b=document.querySelector('dialog [data-action=\"true\"]');b.click();b.click()})()")
    page.wait_for_selector('#stat-score')
    ok([stat(page, k) for k in ['score', 'total', 'correct', 'incorrect', 'unattempted', 'accuracy']]
       == ['1.75', '25', '2', '1', '22', '66.67%'], 'score 2 - 0.25 = 1.75 and statistics')
    ok(len(history(page)) == 1 and session(page) is None, 'double click submits once; session cleared')
    ok(page.locator('.review').count() == 25, 'review lists all questions')
    page.click('[data-filter="incorrect"]'); ok(page.locator('.review').count() == 1, 'review filter')
    page.click('[data-filter="all"]')
    page.screenshot(path=SHOTS / 'result.png', full_page=True)
    page.reload(); page.wait_for_selector('#stat-score')
    ok(stat(page, 'score') == '1.75', 'result persists after reload')
    page.go_back(); page.wait_for_timeout(300)
    ok(session(page) is None and len(history(page)) == 1, 'back after submit does not restart or resubmit')

    # empty submission
    start(page, 'junior-clerk'); submit(page)
    ok([stat(page, k) for k in ['score', 'correct', 'incorrect', 'unattempted', 'accuracy']] == ['0', '0', '0', '20', '—'], 'empty submission')
    page.goto(URL + '#/history'); page.wait_for_selector('table.data')
    ok(page.locator('table.data tbody tr').count() == 2, 'history lists attempts')
    page.screenshot(path=SHOTS / 'history.png', full_page=True)
    page.locator('table.data .btn.danger').first.click(); page.click('dialog [data-action="true"]'); page.wait_for_timeout(200)
    ok(len(history(page)) == 1, 'delete one attempt')

    # auto submit with fake clock + changed config (no JS change)
    c2ctx = browser.new_context(); c2ctx.clock.install()
    tp = c2ctx.new_page(); watch(tp)
    cfg = json.loads((ROOT / 'data/exams/ssc.json').read_text(encoding='utf-8'))
    cfg.update(totalQuestions=10, durationMinutes=2, totalMarks=20, positiveMarks=2, negativeMarks=0.5)
    tp.route('**/data/exams/ssc.json', lambda r: r.fulfill(json=cfg))
    start(tp, 'ssc')
    ok(len(session(tp)['questions']) == 10 and session(tp)['durationSec'] == 120, 'JSON config changes count and duration')
    pick(tp, correct_index(tp)); tp.click('#btn-next'); pick(tp, (correct_index(tp) + 1) % 4)
    tp.clock.run_for(61000)
    ok(en(tp.inner_text('#clock')) in ('00:00:59', '00:00:58'), 'countdown accurate')
    tp.click('#btn-submit'); tp.clock.run_for(61000); tp.wait_for_selector('#stat-score')
    ok(stat(tp, 'score') == '1.5' and tp.locator('dialog').count() == 0, 'auto submit at zero, even with dialog open; custom marking')
    tp.clock.run_for(30000)
    ok(len(history(tp)) == 1 and session(tp) is None, 'timer stops after submission')
    # expiry while page closed
    start(tp, 'ssc'); pick(tp, correct_index(tp))
    tp.goto('about:blank'); tp.clock.fast_forward(600000); tp.goto(URL); tp.wait_for_selector('#stat-score')
    ok(stat(tp, 'correct') == '1' and history(tp)[0]['reason'] == 'timeout' and history(tp)[0]['timeTakenSec'] == 120, 'expired while closed: submitted with saved answers')
    ok(len(history(tp)) == 2, 'no duplicate after expiry')
    c2ctx.close()

    # question manager
    page.goto(URL + '#/questions'); page.wait_for_selector('#qm-count')
    ok('54' in en(page.inner_text('#qm-count')), 'bank shows 54')
    page.screenshot(path=SHOTS / 'bank.png')
    page.click('#add-question'); page.click('#save-question')
    ok(page.is_visible('.editor .errors'), 'editor validates')
    xss = '<img src=x onerror="window.pwned=1"> પરીક્ષણ'
    page.fill('#f-id', 'my-001'); page.fill('#f-question', xss); page.select_option('#f-subject', 'gk')
    page.fill('#f-topic', 'મારો ટૉપિક')
    for i, t in enumerate(['એક', 'બે', 'ત્રણ', 'ચાર']): page.fill(f'#f-option{i}', t)
    page.locator('input[name="correct"]').nth(2).check(); page.screenshot(path=SHOTS / 'editor.png', full_page=True)
    page.click('#save-question'); page.wait_for_selector('#qm-count')
    ok('55' in en(page.inner_text('#qm-count')), 'add question')
    page.fill('#filter-search', 'my-001')
    ok(page.locator('.q-row').count() == 1 and page.inner_text('.q-row .q-text') == xss and not page.evaluate('window.pwned'), 'search; HTML shown as text')
    page.click('.q-row .edit'); page.locator('input[name="correct"]').nth(3).check(); page.click('#save-question')
    page.wait_for_selector('.q-row'); ok('D' in page.inner_text('.q-row'), 'edit question')
    page.reload(); page.wait_for_selector('#qm-count'); ok('55' in en(page.inner_text('#qm-count')), 'bank changes persist')
    page.fill('#filter-search', 'demo-maths-001'); page.click('.q-row .delete'); page.click('dialog [data-action="true"]')
    page.wait_for_timeout(200); ok('54' in en(page.inner_text('#qm-count')), 'delete base question')
    page.fill('#filter-search', ''); page.select_option('#filter-subject', 'gk')
    ok(page.locator('.q-row').count() == 7, 'subject filter')
    page.select_option('#filter-topic', 'મારો ટૉપિક'); ok(page.locator('.q-row').count() == 1, 'topic filter')
    page.select_option('#filter-topic', ''); page.select_option('#filter-subject', '')
    with page.expect_download() as d: page.click('#export-all')
    exported = json.loads(Path(d.value.path()).read_text(encoding='utf-8'))
    ok(len(exported['questions']) == 54 and any(q['id'] == 'my-001' and q['question'] == xss for q in exported['questions']), 'export JSON')
    page.click('#reset-bank'); page.click('dialog [data-action="true"]'); page.wait_for_timeout(200)
    ok('54' in en(page.inner_text('#qm-count')) and page.locator('#reset-bank').count() == 0, 'reset to base')
    tmp = Path(tempfile.mkdtemp())
    (tmp / 'in.json').write_text(json.dumps(exported, ensure_ascii=False), encoding='utf-8')
    page.set_input_files('#import-file', str(tmp / 'in.json')); page.wait_for_selector('#import-report')
    page.click('dialog [data-action="new"]'); page.wait_for_timeout(200)
    ok(en(page.inner_text('#qm-count')).endswith('55 / 55'), 'export then import adds only the new question')
    changed = dict(exported['questions'][0], question='બદલાયેલો પ્રશ્ન')
    (tmp / 'rep.json').write_text(json.dumps([changed, {'id': 'bad'}], ensure_ascii=False), encoding='utf-8')
    page.set_input_files('#import-file', str(tmp / 'rep.json')); page.wait_for_selector('#import-report')
    page.screenshot(path=SHOTS / 'import.png')
    page.click('dialog [data-action="replace"]'); page.fill('#filter-search', 'બદલાયેલો')
    ok(page.locator('.q-row').count() == 1, 'import with replace; invalid skipped')
    (tmp / 'broken.json').write_text('{oops', encoding='utf-8')
    page.set_input_files('#import-file', str(tmp / 'broken.json')); page.wait_for_selector('dialog')
    ok('JSON' in page.inner_text('dialog h2'), 'broken JSON rejected'); page.click('dialog button')

    # mobile
    for name, w, h in [('mobile', 360, 740), ('narrow', 320, 640), ('landscape', 740, 360)]:
        m = browser.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True, device_scale_factor=1)
        mp = m.new_page(); watch(mp)
        for route in ['#/', '#/instructions/psi', '#/questions', '#/history']:
            mp.goto(URL + route); mp.wait_for_selector('h1')
            ok(no_overflow(mp), f'{name} {route} no horizontal overflow')
        mp.goto(URL); mp.wait_for_selector('.exam-card'); mp.screenshot(path=SHOTS / f'{name}-home.png')
        start(mp, 'gsssb-cce'); pick(mp, 0)
        ok(no_overflow(mp), f'{name} exam no overflow')
        mp.screenshot(path=SHOTS / f'{name}-exam.png')
        ok(not mp.is_visible('#palette'), f'{name} palette hidden by default')
        mp.click('#btn-open-palette'); mp.wait_for_selector('#palette', state='visible'); mp.screenshot(path=SHOTS / f'{name}-palette.png')
        ok(mp.locator('#btn-submit').bounding_box()['y'] + 30 <= h, f'{name} submit button reachable')
        mp.click('.grid [data-q="3"]'); mp.wait_for_selector('#palette', state='hidden')
        ok(session(mp)['current'] == 3, f'{name} palette navigation')
        mp.locator('#btn-savenext').click(); ok(session(mp)['current'] == 4, f'{name} action bar works')
        submit(mp); ok(no_overflow(mp), f'{name} result no overflow')
        mp.screenshot(path=SHOTS / f'{name}-result.png')
        m.close()

    # file://
    f = browser.new_context(); fp = f.new_page(); watch(fp)
    furl = (ROOT / 'index.html').as_uri()
    fp.goto(furl); fp.wait_for_selector('.exam-card'); start(fp, 'talati', furl); pick(fp, correct_index(fp))
    fp.reload(); fp.wait_for_selector('#clock'); submit(fp)
    ok(stat(fp, 'score') == '1', 'works when opened directly as a file')
    f.close()
    browser.close()

server.shutdown()
ok(not errors, 'no JavaScript errors ' + str(errors[:5]))
print(f'\n{len(passed)} checks passed. Screenshots: {SHOTS}')
