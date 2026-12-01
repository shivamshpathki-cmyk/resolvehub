"""Run against a running demo. All changes take place in a fresh fictional session."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base=os.environ.get("TEST_BASE_URL","http://127.0.0.1:4173/demo")
out=Path("docs/screenshots")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),args=["--no-sandbox"])
    p=b.new_page(viewport={"width":1440,"height":950},bypass_csp=True)
    p.goto(base,wait_until="domcontentloaded",timeout=60000)
    expect(p.get_by_role("heading",name="Incident overview")).to_be_visible(timeout=60000)
    p.screenshot(path=out/"overview.png")
    findings={}
    def audit(name):
        p.add_script_tag(path="node_modules/axe-core/axe.min.js")
        findings[name]=p.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(x=>({id:x.id,nodes:x.nodes.length}))""")
    audit("overview")
    p.get_by_role("button",name="Report incident").click()
    expect(p.get_by_label("Incident title")).to_be_focused()
    audit("report dialog")
    p.keyboard.press("Escape")
    expect(p.get_by_role("dialog")).not_to_be_visible()
    p.get_by_role("button",name="Report incident").click()
    p.get_by_label("Incident title").fill("Keyboard regression in demo")
    p.get_by_label("Description",exact=True).fill("Keyboard focus stops after opening the dialog.")
    p.get_by_role("button",name="Create incident").click()
    expect(p.get_by_role("heading",name="Keyboard regression in demo")).to_be_visible(timeout=30000)
    audit("detail")
    def status(value):
        p.get_by_label("Next status").select_option(value)
        p.get_by_role("button",name="Save status").click()
    status("In progress")
    expect(p.get_by_label("Next status").locator("option",has_text="Pending verification")).to_have_count(1)
    status("Pending verification")
    expect(p.get_by_label("Next status").locator("option",has_text="Resolved")).to_have_count(1)
    status("Resolved")
    expect(p.get_by_role("alert")).to_contain_text("Pass all required checks")
    for form in p.locator(".check form").all():
        form.get_by_label("Evidence note").fill("Keyboard path verified manually.")
        form.get_by_role("button",name="Save check").click()
        expect(form.locator("..")).to_contain_text("Pass · Keyboard path verified")
    p.get_by_label("Resolution notes").fill("Verified keyboard navigation after fix")
    status("Resolved")
    expect(p.get_by_label("Next status").locator("option",has_text="Reopened")).to_have_count(1)
    p.get_by_label("Review decision").select_option("Rejected")
    p.get_by_label("Reason or revised recommendation").fill("The article lacks browser-specific evidence.")
    p.get_by_role("button",name="Record review").click()
    expect(p.get_by_text("Latest review",exact=False)).to_contain_text("Rejected")
    p.screenshot(path=out/"verification.png")
    p.get_by_role("button",name="Overview",exact=True).click()
    p.set_viewport_size({"width":390,"height":844})
    expect(p.get_by_role("heading",name="Incident overview")).to_be_visible()
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    audit("mobile overview")
    p.screenshot(path=out/"mobile.png",full_page=True)
    print(json.dumps(findings,indent=2))
    Path("docs/axe-results.json").write_text(json.dumps(findings,indent=2))
    assert not any(findings.values()),findings
    b.close()
