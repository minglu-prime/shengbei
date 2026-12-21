"""Run after npm run build:h5 with Python Playwright and Edge installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        if args and str(args[1]) != "200":
            super().log_message(fmt, *args)


def check(browser, url, mode):
    failures = []
    page = browser.new_page(is_mobile=True, has_touch=True, color_scheme=mode)
    for route in ("index", "jiao", "qiuqian", "daily", "huangli", "history", "incense", "result"):
        query = "?deity=mazu&no=12&topic=study" if route == "result" else ""
        page.goto(f"{url}?test={route}#/pages/{route}/{route}{query}")
        page.locator(".page").first.wait_for()
        page.evaluate("document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).forEach(a => a.finish())")
        for width in (320, 375, 390, 430, 768, 1366):
            page.set_viewport_size({"width": width, "height": 844})
            page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))")
            measured = page.evaluate("""() => {
              const root = document.documentElement
              const limit = root.clientWidth
              const outside = [...document.querySelectorAll('.hero-god, .hero-god .img, .hero-god-name, .bubble')]
                .some(el => {
                  const box = el.getBoundingClientRect()
                  return box.left < -0.5 || box.right > limit + 0.5
                })
              window.scrollTo(9999, 0)
              const result = [limit, root.scrollWidth, window.scrollX, outside]
              window.scrollTo(0, 0)
              return result
            }""")
            if measured != [width, width, 0, False]:
                failures.append((route, width, measured))
    page.close()
    print(mode, failures or "all widths fit", flush=True)
    return failures


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory="dist/build/h5")) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        issues = []
        for theme in ("light", "dark"):
            issues.extend(check(browser, f"http://127.0.0.1:{server.server_port}/", theme))
        browser.close()
    server.shutdown()
    assert not issues, "Horizontal overflow detected"
