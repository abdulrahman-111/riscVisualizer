"""Build a self-contained Windows x64 executable from the checked-in runtime."""
from hashlib import sha256
from pathlib import Path
from subprocess import run
import argparse
import os
import re
from zipfile import ZipFile, ZIP_DEFLATED

here = Path(__file__).resolve().parent
root = here.parent
out = root / "build"
out.mkdir(exist_ok=True)
parser = argparse.ArgumentParser()
parser.add_argument("--version", default="1.0.1")
version = parser.parse_args().version
if not re.fullmatch(r"(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){2}", version) or any(
        int(n) > 65534 for n in version.split(".")):
    parser.error("Expected major.minor.patch with each component in 0..65534")
metadata = out / "Version.cs"
metadata.write_text(
    f'[assembly: System.Reflection.AssemblyVersion("{version}.0")]\n'
    f'[assembly: System.Reflection.AssemblyFileVersion("{version}.0")]\n'
    f'[assembly: System.Reflection.AssemblyInformationalVersion("{version}")]\n',
    encoding="ascii",
)
payload = out / "app.zip"
exe = out / "riscVisualizer.exe"
compiler = Path(os.environ["WINDIR"]) / "Microsoft.NET/Framework64/v4.0.30319/csc.exe"

with ZipFile(payload, "w", ZIP_DEFLATED) as archive:
    with ZipFile(root / "bin/python312.zip") as runtime:
        for path in runtime.namelist():
            if not path.endswith("/"):
                archive.writestr("runtime/" + path, runtime.read(path))
    for path in ("bin/c7-sim.exe", "bin/engine.exe", "LICENSE.txt", "THIRD_PARTY.md",
                 "README.md", "simulator/Verilator-LICENSE.txt"):
        archive.write(root / path, path)
    for folder, suffixes in {"app": (".py", ".md"), "tests": (".py",),
                             "programs": (".asm", ".hex"), "sounds": (".wav",)}.items():
        for file in sorted((root / folder).iterdir()):
            if file.suffix in suffixes:
                archive.write(file, file.relative_to(root))

run([compiler, "/nologo", "/target:winexe", "/platform:x64", "/optimize+",
     "/reference:System.IO.Compression.dll", "/reference:System.IO.Compression.FileSystem.dll",
     "/reference:System.Windows.Forms.dll", "/resource:app.zip,app.zip",
     "/out:" + exe.name, here / "Launcher.cs", metadata], cwd=out, check=True)
run([exe, "--verify"], cwd=out, check=True, timeout=120)
digest = sha256(exe.read_bytes()).hexdigest()
exe.with_suffix(".exe.sha256").write_text(f"{digest}  {exe.name}\n", encoding="ascii")
print(f"Verified {exe} ({exe.stat().st_size:,} bytes) SHA-256 {digest}")
