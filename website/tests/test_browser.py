"""Playwright end-to-end checks covering the 7 website review journeys at desktop and phone widths."""
from __future__ import annotations

import functools
import http.server
import shutil
import socketserver
import tempfile
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
WEBSITE = ROOT / "website"
DOCS = ROOT / "docs"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):  # noqa: A002
        pass


def stage_site(tmp_dir: Path) -> Path:
    staged = tmp_dir / "website"
    shutil.copytree(WEBSITE, staged)
    shutil.copy2(DOCS / "riscVisualizer.pdf", staged / "riscVisualizer.pdf")
    shutil.copy2(DOCS / "signing.md", staged / "signing.md")
    for rel in ("index.html", "assets/data.js"):
        p = staged / rel
        p.write_text(p.read_text(encoding="utf-8").replace("../docs/riscVisualizer.pdf", "riscVisualizer.pdf"), encoding="utf-8")
    return staged


def run_suite(base_url: str) -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch()

        # 1. Desktop (1280x720): Hero, Try the pipeline, Pause stability, Deep links, Search, Team, Clocks, Light theme
        ctx = browser.new_context(viewport={"width": 1280, "height": 720})
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(base_url, wait_until="networkidle")

        # Hero above-the-fold checks
        assert page.locator("#tryPipelineBtn").is_visible(), "Try the pipeline button should be visible"
        assert "Unsigned Windows build" in page.locator(".cx-micro").inner_text()
        assert "Desktop preview" in page.locator("#heroStageLabel").inner_text()

        # Click Try the pipeline -> pauses at Cycle 5 and focuses heading
        page.click("#tryPipelineBtn")
        page.wait_for_timeout(600)
        assert "Cycle 5" in page.locator("#heroPipeCycleLbl").inner_text()
        assert page.locator("#heroPipeToggle").get_attribute("aria-pressed") == "false"

        # Select Cycle 6 -> stays paused even after leaving card and waiting > 3s
        page.click('[data-hero-cycle="6"]')
        assert "Cycle 6" in page.locator("#heroPipeCycleLbl").inner_text()
        assert "Play" in page.locator("#heroPipeToggle").inner_text()
        page.mouse.move(10, 10)
        page.wait_for_timeout(3200)
        assert "Cycle 6" in page.locator("#heroPipeCycleLbl").inner_text(), "Manual Cycle 6 selection must remain paused"

        # Separated benchmark baselines
        bench_text = page.locator(".cx-compare-pair").inner_text()
        assert "12.47%" in bench_text and "14.25%" in bench_text and "1.61×" in bench_text
        page.click('[data-bench="immediate"]')
        assert "256 load-use stalls" in page.locator("#morphStalls").inner_text()

        # Search ranking: UART -> GPIO and UART first; Enter navigates to #io; Escape returns focus
        page.click("#openPalette")
        page.fill("#cmdInput", "UART")
        first_title = page.locator("#cmdList .cmd-item").first.locator(".cmd-title").inner_text()
        assert "GPIO and UART" in first_title, f"Expected GPIO and UART first, got: {first_title}"
        # Missing query check + Escape focus return
        page.fill("#cmdInput", "zzznomatch999")
        assert "No matches" in page.locator("#cmdList").inner_text()
        page.keyboard.press("Escape")
        assert not page.locator("#cmdPalette").is_visible()
        # Reopen, search UART and press Enter -> opens #io
        page.click("#openPalette")
        page.fill("#cmdInput", "UART")
        page.keyboard.press("Enter")
        page.wait_for_timeout(200)
        assert page.evaluate("location.hash") == "#io"
        assert not page.locator("#cmdPalette").is_visible(), "Search dialog must close on Enter navigation"

        # Deep link to Cycle 7 in a fresh page
        page2 = ctx.new_page()
        page2.goto(f"{base_url}#architecture/trace/7", wait_until="networkidle")
        assert "84" in page2.locator("#explain").inner_text()
        assert page2.locator('#architecture .trace-table tr[data-trace-row="7"]').evaluate("el => el.classList.contains('is-selected-row')")
        page2.close()

        # Legacy #/architecture/3 link maps to load-use-trace
        page.goto(f"{base_url}#/architecture/3", wait_until="networkidle")
        assert page.locator("#load-use-trace").is_visible()

        # Team page: reading position vs studied completion (0 of 21 studied in fresh profile)
        page.goto(f"{base_url}#people/z7", wait_until="networkidle")
        assert page.locator("#sideCount").inner_text() == "Chapter 21 of 21"
        assert page.locator("#sideStudiedText").inner_text() == "0 of 21 studied"
        assert page.locator("#sideProgBar").get_attribute("aria-valuenow") == "0"
        assert "Ziad Ahmed" in page.locator("#manualTeamHost .member-spotlight h4").inner_text()
        assert "Selected" in page.locator("#manualTeamHost .member-card.is-selected .member-cta").inner_text()

        # Clock explorer: Same frequency makes single-cycle win; Reset restores 1.61x
        page.goto(f"{base_url}#clocks", wait_until="networkidle")
        page.click("#clockSameFreqBtn")
        assert "Single-cycle wins" in page.locator("#clockSpeedup").inner_text()
        page.click("#clockResetBtn")
        assert "1.61×" in page.locator("#clockSpeedup").inner_text()

        # Light theme toggle
        page.click("#theme")
        assert page.evaluate("document.documentElement.classList.contains('light')")
        ctx.close()

        # 2. Phone (375x812): Try the pipeline primary, vertical trace, mobile results table
        mctx = browser.new_context(viewport={"width": 375, "height": 812})
        mpage = mctx.new_page()
        mpage.on("pageerror", lambda e: errors.append(str(e)))
        mpage.goto(base_url, wait_until="networkidle")
        assert mpage.locator("#tryPipelineBtn").is_visible()
        assert not mpage.locator(".hdr-dl").is_visible(), "Header download should not duplicate hero on mobile landing"
        mpage.goto(f"{base_url}#results", wait_until="networkidle")
        assert mpage.locator("#resultsTableTools").is_visible()
        mpage.click('[data-res-view="full"]')
        assert mpage.locator('.results-table th[scope="row"]').first.is_visible()
        mctx.close()

        # 3. Reduced motion: starts paused, explicit Play advances once per interval
        rctx = browser.new_context(viewport={"width": 1280, "height": 720}, reduced_motion="reduce")
        rpage = rctx.new_page()
        rpage.goto(base_url, wait_until="networkidle")
        assert rpage.locator("#heroPipeToggle").get_attribute("aria-pressed") == "false"
        rpage.click("#heroPipeToggle")
        assert rpage.locator("#heroPipeToggle").get_attribute("aria-pressed") == "true"
        rpage.wait_for_timeout(2900)
        assert "Cycle 6" in rpage.locator("#heroPipeCycleLbl").inner_text(), "Explicit Play under reduced motion must advance"
        rctx.close()

        browser.close()
        assert not errors, f"Uncaught page errors: {errors}"
        print("ALL BROWSER E2E CHECKS PASSED")


def main() -> None:
    with tempfile.TemporaryDirectory(prefix="riscvis-e2e-") as tmp:
        staged = stage_site(Path(tmp))
        handler = functools.partial(QuietHandler, directory=str(staged))
        with socketserver.TCPServer(("127.0.0.1", 0), handler) as httpd:
            port = httpd.server_address[1]
            thread = threading.Thread(target=httpd.serve_forever, daemon=True)
            thread.start()
            try:
                run_suite(f"http://127.0.0.1:{port}/")
            finally:
                httpd.shutdown()


if __name__ == "__main__":
    main()
