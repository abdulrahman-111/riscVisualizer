"""Build the standalone Windows distribution without runtime caches or compiler output."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
files = [root / name for name in ("Start.cmd", "Classic.cmd", "README.md", "LICENSE.txt", "THIRD_PARTY.md")]
for folder in ("app", "sounds", "bin", "programs", "tests", "simulator", "simulator/rtl"):
    files.extend(sorted(p for p in (root / folder).iterdir() if p.is_file() and p.suffix in
                        {".wav", ".py", ".md", ".exe", ".zip", ".asm", ".hex", ".cpp", ".ps1", ".v", ".txt"}))
for required in ("bin/c7-sim.exe", "bin/engine.exe", "bin/python312.zip", "app/visualizer.py", "app/instrument.py", "app/intro.py", "sounds/start.wav", "app/lessons.py", "app/lab.py"):
    if not (root / required).is_file():
        raise SystemExit(f"Missing {required}")
output = root / "riscVisualizer.zip"
temp = output.with_suffix(".zip.tmp")
with ZipFile(temp, "w", ZIP_DEFLATED) as archive:
    for file in files:
        archive.write(file, Path(output.stem) / file.relative_to(root))
with ZipFile(temp) as archive:
    if archive.testzip():
        raise SystemExit("Archive verification failed")
temp.replace(output)
print(f"Packaged {len(files)} files in {output}")

