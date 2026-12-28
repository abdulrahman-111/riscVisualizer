"""Run RTL tests and compare the two cores on a fixed instruction stream."""
import subprocess as sp
from pathlib import Path
import argparse
import os
import re

here = Path(__file__).resolve().parent
hw = here.parent/"Hardware"
parser = argparse.ArgumentParser()
parser.add_argument("--all",action="store_true")
args = parser.parse_args()

def run(root, name, files):
    os.chdir(root)
    binfile=Path("build/rtl.vvp")
    result=sp.run(["iverilog","-g2012","-I../PipeLined_RTL/testbenches" if root.name=="SoC" else "-Itestbenches",
            "-s",name,"-o",binfile.as_posix(),*files],input=b'',capture_output=True)
    if result.returncode: raise RuntimeError(result.stderr)
    log=sp.check_output(["vvp",binfile],input="",text=True,timeout=180)
    if "PASS" not in log or re.search("FAIL|ERROR|FATAL",log):
        raise RuntimeError(log)
    print(root.name, name, next(line for line in log.splitlines() if "PASS" in line and "preemption" not in line and "register snapshot" not in line))

for design in ("Single_cycle_RTL","PipeLined_RTL","SoC"):
    root=hw/design
    (root/"build").mkdir(exist_ok=True)
    if design=="SoC":
        files=["-f","rtl.f"]
    else:
        files=sorted(x.name for x in root.glob("*.v"))
        flags=["-DPIPELINE"] if design.startswith("Pipe") else []
        run(root,"core_tb",[*flags,*files,"../../benchmarks/core_tb.v"])
    if args.all:
        for tb in sorted((root/"testbenches").glob("*_tb.v")):
            run(root,tb.stem,[*files,tb.relative_to(root).as_posix()])
