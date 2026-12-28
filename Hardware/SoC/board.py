"""Windows/MSYS2 Verilator build. Use --check for a bounded UART loopback."""
import os,sys,subprocess,tempfile
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
os.environ.setdefault("VERILATOR_ROOT","C:/msys64/ucrt64/share/verilator")
inc=Path(os.environ["VERILATOR_ROOT"])/"include"
exe=Path("build/board.exe")
exe.parent.mkdir(exist_ok=True)
sources=[Path(s) for s in Path("rtl.f").read_text().split()]
if not exe.exists() or max(p.stat().st_mtime for p in
        sources+[Path("rtl.f"),Path("board.cpp"),Path("board.py")])>exe.stat().st_mtime:
    with tempfile.TemporaryDirectory(dir="build") as tmp:
        obj=Path(tmp).relative_to(Path.cwd()) if Path(tmp).is_absolute() else Path(tmp)
        subprocess.run(["verilator_bin","--cc","-f","rtl.f","--top-module","C7SoC",
                        "--Mdir",obj.as_posix()],check=True)
        subprocess.run(["g++","-std=c++20","-O1","-DVL_TIME_CONTEXT","-I"+str(obj),"-I"+str(inc),
                        "-I"+str(inc/"vltstd"),"board.cpp",*obj.glob("*.cpp"),
                        inc/"verilated.cpp",inc/"verilated_threads.cpp","-o",exe],check=True)
if "--build-only" in sys.argv:
    sys.exit(0)
if not Path("boot.hex").is_file():
    sys.exit("Missing boot.hex")
subprocess.run([exe,*sys.argv[1:]],check=True)
