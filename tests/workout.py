"""Run with python tests/workout.py after installing Playwright and Chromium."""
import functools
import http.server
import pathlib
import os
import shutil
import threading
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[1]
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root / "assets"))
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=None if os.getenv("CI") else shutil.which("chromium"))
    t = b.new_page(viewport={"width":360,"height":780})
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))
    t.on("dialog",lambda d:d.accept())
    t.set_default_timeout(10000)
    t.goto(f"http://127.0.0.1:{server.server_port}/")
    js = t.evaluate

    def click(name):
        t.get_by_role("button",name=name,exact=True).first.click()

    assert js("db.plans.length===5 && library.length>=35")
    assert js("""Promise.all(library.flatMap(m=>m.images).map(src=>new Promise(resolve=>{
        const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=src
    }))).then(hits=>hits.every(Boolean))""")
    click("Set goal")
    t.select_option("#goal","3")
    click("Save goal")
    click("Day 5")
    click("＋ Add activity")
    t.fill("input[type=search]","Goblet")
    click("Add")
    t.fill("#count","2")
    click("Save to routine")
    assert js("current().at(-1).n===2")
    click("＋ Add activity")
    click("＋ Create custom activity")
    t.fill("#title","Custom move")
    click("Save to routine")
    click("Start workout")
    click("Start timer")
    click("Pause")
    click("Resume")
    click("Log time")
    t.locator('[aria-label="kg"]').first.fill("45")
    t.locator(".line button").nth(1).click()
    click("Skip")
    t.reload()
    assert js("db.active.list[1].sets[1].b===45")
    click("Finish")
    click("View history")
    click("Edit workout")
    t.fill("#notes","Test note")
    click("Save changes")
    assert js("db.history[0].note==='Test note'")
    click("Body")
    t.locator("form input").first.fill("72.5")
    click("Save measurements")
    click("Settings")
    click("Use light")
    assert js("csvText().includes('72.5')")
    click("Create encrypted backup")
    t.fill("#pw","testing-forge-1234")
    t.fill("#repeat","testing-forge-1234")
    with t.expect_download() as item:
        click("Choose destination")
    raw=item.value.path().read_text()
    assert 'Test note' not in raw
    assert js("""async raw=>{
        let blob=JSON.parse(raw)
        try{await unlock(blob,'wrong password');return false}catch{}
        blob.data=(blob.data[0]==='A'?'B':'A')+blob.data.slice(1)
        try{await unlock(blob,'testing-forge-1234');return false}catch{}
        return true
    }""",raw)
    js("raw=>{db.history=[];db.body=[];restore(raw)}",raw)
    t.fill("#pw","testing-forge-1234")
    click("Unlock")
    t.wait_for_function("db.history.length===1&&db.body.length===1&&db.goal===3")
    js("""()=>{let e=entry(plans[0][1]);e.sets.forEach(s=>{s.done=true;s.b=40})
    for(let i=0;i<2;i++)db.history.unshift({...db.history[0],list:[e]})
    db.day=0;start()}""")
    assert "42.5 kg" in t.locator("main").inner_text()
    click("Use previous loads")
    assert js("db.active.list[1].sets[0].b===40")
    for width in [320,390,600]:
        t.set_viewport_size({"width":width,"height":760})
        for page in range(5):
            js("p=>go(p)",page)
            assert js("document.documentElement.scrollWidth<=innerWidth"), (page,width)
    assert not errors,errors
    b.close()
server.shutdown()
print("All workout checks passed")
