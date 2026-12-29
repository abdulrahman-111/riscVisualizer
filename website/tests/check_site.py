"""Validate the riscVisualizer website (local preview, staged Pages build, anchors, assets, and benchmark consistency)."""
from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEBSITE = ROOT / "website"
DOCS = ROOT / "docs"
BENCH_README = ROOT / "benchmarks" / "comparison" / "README.md"
WINDOWS_WF = ROOT / ".github" / "workflows" / "windows.yml"


def fail(msg: str) -> None:
    print(f"FAIL: {msg}", file=sys.stderr)
    raise SystemExit(1)


def extract_ids(html: str) -> set[str]:
    return set(re.findall(r'\bid="([^"]+)"', html))


def extract_section_ids(html: str) -> set[str]:
    return set(re.findall(r'<section\s+id="([^"]+)"', html))


def check_links_and_assets(site_dir: Path, label: str, expect_staged: bool) -> None:
    index_path = site_dir / "index.html"
    data_js = (site_dir / "assets" / "data.js").read_text(encoding="utf-8")
    app_js = (site_dir / "assets" / "app.js").read_text(encoding="utf-8")
    course_js = (site_dir / "assets" / "course.js").read_text(encoding="utf-8")
    html = index_path.read_text(encoding="utf-8")

    all_ids = extract_ids(html)
    section_ids = extract_section_ids(html)
    team_ids = set(re.findall(r"id:\s*'([a-z0-9]+)'", course_js))
    valid_trace_cycles = {"5", "6", "7"}

    # 1. Check consolidated PDF URL handling
    if "../docs/riscVisualizer.pdf" in app_js or "../docs/riscVisualizer.pdf" in course_js:
        fail(f"[{label}] Hardcoded '../docs/riscVisualizer.pdf' found in app.js or course.js; use C7_DATA.RELEASE.pdfUrl")

    if expect_staged:
        for fname, content in (("index.html", html), ("assets/data.js", data_js), ("assets/app.js", app_js), ("assets/course.js", course_js)):
            if "../docs/riscVisualizer.pdf" in content:
                fail(f"[{label}] Unrewritten '../docs/riscVisualizer.pdf' remains in {fname}")
        for req in ("riscVisualizer.pdf", "signing.md"):
            if not (site_dir / req).is_file():
                fail(f"[{label}] Missing staged file: {req}")

    # 2. Check all local src and href asset references in index.html
    for attr, val in re.findall(r'\b(src|href)="([^"]+)"', html):
        if val.startswith(("http://", "https://", "mailto:", "data:")):
            continue
        if val.startswith("#"):
            target = val[1:]
            if target and target != "home" and target not in all_ids:
                fail(f"[{label}] Broken HTML anchor #{target}")
            continue
        clean = val.split("?", 1)[0].split("#", 1)[0]
        resolved = (site_dir / clean).resolve()
        if not resolved.is_file():
            fail(f"[{label}] Missing local asset referenced by {attr}=\"{val}\" -> {resolved}")

    # 3. Check local screenshot / asset paths referenced in course.js
    for img_path in re.findall(r"['\"]((?:screenshots|assets)/[^'\"]+)['\"]", course_js):
        clean = img_path.split("?", 1)[0]
        resolved = (site_dir / clean).resolve()
        if not resolved.is_file():
            fail(f"[{label}] Missing asset referenced in course.js: {img_path}")

    # 4. Check chapter / deep-link hashes in course.js
    for hash_ref in re.findall(r"['\"](#[a-zA-Z0-9/_-]+)['\"]", course_js):
        # Ignore element query selectors used with el()/querySelector()
        if hash_ref in {"#home", "#main-content", "#course", "#manualPane", "#landingHost",
                        "#mobileNavSheet", "#drawerBackdrop", "#courseSearch", "#courseClear",
                        "#sideFilterStatus", "#tree", "#codexNav", "#navGlide", "#navManualWrap",
                        "#landingScrollFill", "#heroWinImg", "#heroStageLabel", "#heroStageLink",
                        "#heroStage", "#heroPipeStages", "#heroPipeStatus", "#heroPipeCycleLbl",
                        "#heroPipePrompt", "#heroPipeExplain", "#heroPipeSvg", "#heroPipeToggle",
                        "#heroExploreLink", "#heroPipeCard", "#audSubtitle", "#audGrid",
                        "#morphCode", "#morphClocks", "#morphStalls", "#morphFill", "#morphDetail",
                        "#navHome", "#navManual", "#navBench", "#navTeam", "#manualCrumb",
                        "#sideCount", "#prevChBtn", "#nextChBtn", "#sideStudiedText",
                        "#resetStudiedBtn", "#sideProgFill", "#sideProgBar", "#readProgressFill",
                        "#backToTop", "#mobileToc", "#pipelineDemoSec", "#pipelineDemoHeading",
                        "#mobileTocBtn", "#heroWinZoom", "#openPalette", "#drawer"}:
            continue
        clean = hash_ref[1:]
        parts = clean.split("/")
        if len(parts) == 1:
            if clean not in all_ids and clean not in section_ids:
                fail(f"[{label}] Unknown hash target in course.js: {hash_ref}")
        elif parts[0] == "architecture" and len(parts) == 3 and parts[1] == "trace":
            if parts[2] not in valid_trace_cycles:
                fail(f"[{label}] Invalid trace cycle deep link: {hash_ref}")
        elif parts[0] == "people" and len(parts) == 2:
            if parts[1] not in team_ids:
                fail(f"[{label}] Invalid team member deep link: {hash_ref}")

    print(f"OK [{label}]: anchors, assets, and PDF links verified ({len(section_ids)} chapters)")


def check_benchmarks_and_release(run_rtl: bool = False) -> None:
    data_js = (WEBSITE / "assets" / "data.js").read_text(encoding="utf-8")
    html = (WEBSITE / "index.html").read_text(encoding="utf-8")
    bench_md = BENCH_README.read_text(encoding="utf-8")
    win_wf = WINDOWS_WF.read_text(encoding="utf-8")

    # Parse version from data.js
    ver_m = re.search(r"const VERSION = '([^']+)'", data_js)
    if not ver_m:
        fail("Could not find VERSION in website/assets/data.js")
    version = ver_m.group(1)
    if f"/releases/download/{version}/riscVisualizer.exe" not in html:
        fail(f"index.html release link does not match data.js VERSION={version}")

    # Parse BENCHMARKS array entries from data.js
    pattern = re.compile(
        r"id:\s*'([^']+)'.*?retired:\s*(\d+).*?singleCycles:\s*(\d+).*?"
        r"pipeCycles:\s*(\d+).*?loadStalls:\s*(\d+).*?takenBranches:\s*(\d+)",
        re.S,
    )
    entries = {
        m.group(1): tuple(int(m.group(i)) for i in range(2, 7))
        for m in pattern.finditer(data_js)
    }
    expected_keys = {"independent", "dependent", "countdown", "immediate", "scheduled"}
    if set(entries.keys()) != expected_keys:
        fail(f"Unexpected benchmark keys in data.js: {sorted(entries.keys())}")

    # Cross-check against index.html table values and benchmarks/comparison/README.md
    for key, (ret, sc, pipe, stalls, br) in entries.items():
        for val in (ret, sc, pipe):
            formatted = f"{val:,}"
            if formatted not in html:
                fail(f"Benchmark counter {key}={formatted} missing from website/index.html")
            if formatted not in bench_md:
                fail(f"Benchmark counter {key}={formatted} missing from benchmarks/comparison/README.md")

    # Check Windows release workflow includes PDF manual asset
    if "riscVisualizer.pdf" not in win_wf:
        fail(".github/workflows/windows.yml does not include docs/riscVisualizer.pdf in release assets")

    # Optional live RTL verification
    if run_rtl:
        res = subprocess.run(
            [sys.executable, str(ROOT / "benchmarks" / "comparison" / "run.py")],
            cwd=ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            check=False,
        )
        if res.returncode != 0:
            fail(f"RTL benchmark comparison failed:\n{res.stdout}")
        name_map = {
            "independent": "independent",
            "chain": "dependent",
            "countdown": "countdown",
            "sum": "immediate",
            "scheduled": "scheduled",
        }
        for line in res.stdout.splitlines():
            m = re.match(
                r"^(Single_cycle_RTL|PipeLined_RTL)\s+(\w+)\s+.*cycles=(\d+)\s+retired=(\d+)\s+stalls=(\d+)\s+taken=(\d+)",
                line.strip(),
            )
            if not m:
                continue
            design, rtl_name, cyc, ret, stalls, redir = m.groups()
            key = name_map[rtl_name]
            e_ret, e_sc, e_pipe, e_stalls, e_br = entries[key]
            if int(ret) != e_ret:
                fail(f"Retired mismatch for {design} {rtl_name}: got {ret}, data.js has {e_ret}")
            if design == "Single_cycle_RTL" and int(cyc) != e_sc:
                fail(f"Single-cycle mismatch for {rtl_name}: got {cyc}, data.js has {e_sc}")
            if design == "PipeLined_RTL":
                if int(cyc) != e_pipe or int(stalls) != e_stalls or int(redir) != e_br:
                    fail(
                        f"Pipeline mismatch for {rtl_name}: got cyc={cyc} stalls={stalls} br={redir}, "
                        f"data.js has cyc={e_pipe} stalls={e_stalls} br={e_br}"
                    )
        print("OK [RTL]: live benchmarks/comparison/run.py matches website/assets/data.js")

    print(f"OK [data]: {len(entries)} benchmark workloads, version {version}, and Windows release PDF check passed")


def stage_and_check_pages() -> None:
    with tempfile.TemporaryDirectory(prefix="riscvis-pages-") as tmp:
        staged = Path(tmp) / "website"
        shutil.copytree(WEBSITE, staged)
        shutil.copy2(DOCS / "riscVisualizer.pdf", staged / "riscVisualizer.pdf")
        shutil.copy2(DOCS / "signing.md", staged / "signing.md")
        for rel in ("index.html", "assets/data.js"):
            p = staged / rel
            text = p.read_text(encoding="utf-8").replace("../docs/riscVisualizer.pdf", "riscVisualizer.pdf")
            p.write_text(text, encoding="utf-8")
        check_links_and_assets(staged, "staged-pages", expect_staged=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate riscVisualizer website")
    parser.add_argument("--run-rtl", action="store_true", help="Cross-check data.js against live Icarus Verilog simulation")
    args = parser.parse_args()

    check_links_and_assets(WEBSITE, "local-preview", expect_staged=False)
    stage_and_check_pages()
    check_benchmarks_and_release(run_rtl=args.run_rtl)
    print("ALL WEBSITE CHECKS PASSED")


if __name__ == "__main__":
    main()
