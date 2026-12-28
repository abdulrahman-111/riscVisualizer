"""Run the same five experiments on both standalone CPUs."""
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[2]
for design in ("Single_cycle_RTL", "PipeLined_RTL"):
    folder = root / "Hardware" / design
    (folder / "build").mkdir(exist_ok=True)
    flags = ["-DPIPELINE"] if design == "PipeLined_RTL" else []
    output = "build/comparison.vvp"
    sources = sorted(p.name for p in folder.glob("*.v"))
    subprocess.run(["iverilog", "-g2012", *flags, "-s", "comparison_tb",
                    "-o", output, *sources, "../../benchmarks/comparison/comparison_tb.v"],
                   cwd=folder, input=b"", check=True)
    for index, name in enumerate(("independent", "chain", "countdown", "sum", "scheduled")):
        run = subprocess.run(["vvp", output, "+case=" + str(index)], cwd=folder,
                             stdout=subprocess.PIPE, text=True, timeout=30)
        if run.returncode or "PASS" not in run.stdout.splitlines():
            raise SystemExit(f"{design} {name} failed\n{run.stdout}")
        print(design, name, next(line for line in run.stdout.splitlines() if "cycles=" in line))
