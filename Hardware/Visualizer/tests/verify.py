"""Local regression tests for the packaged engine, independent of the desktop."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
from lab import Engine, parse, HOME, BASE, decode

def check():
    engine=Engine()
    def load(name):
        data=parse((HOME/"programs"/(name+".hex")).read_text())
        return engine.call("load "+" ".join(map(str,data)))["frames"][0]
    def last(cmd):
        return engine.call(cmd)["frames"][-1]
    try:
        assert parse('00c00093 // sample\n@2 00100093')==[12583059,0,1048723]
        for bad in ("",":abcd", "@8000 0", "123456789", "zz"):
            try: parse(bad)
            except ValueError: continue
            raise AssertionError(bad)
        assert load("Forwarding")["pipe"][0][1]==BASE
        s=last("step 4")
        assert (s["fa"],s["fb"],s["aluResultE"])==(4,3,19)
        assert last("step 3")["regs"][3]==19
        load("Load")
        s=last("stall 50")
        assert s["stall"] and s["flushE"] and not s["pcWrite"] and not s["ifIdWrite"]
        t=last("step 1")
        assert s["pipe"][:2]==t["pipe"][:2] and not t["pipe"][2][0]
        assert last("step 1")["fa"]==4
        assert last("step 3")["regs"][4]==84
        load("Branch")
        s=last("redirect 50")
        t=last("step 1")
        assert s["flushD"] and s["flushE"] and t["pipe"][0][1]==s["targetE"]
        assert not t["pipe"][1][0] and not t["pipe"][2][0]
        t=last("step 50")
        assert t["regs"][6] and not t["regs"][7]
        load("Discussion")
        data=bytes(engine.call("step 20000")["tx"])
        assert b"COMPUTER ARCHITECTURE, WE ARE RISC TAKERS" in data
        assert b"01000011" in bytes(engine.call("step 10000 0 67")["tx"])
        load("MiniOS")
        data=b""
        for _ in range(50):
            data+=bytes(engine.call("step 100000")["tx"])
            if b"C7> " in data: break
        assert b"C7> " in data, data[-120:]
        print("PASS: HEX, forwarding, interlock, flush, UART and MiniOS boot")
    finally:
        engine.close()

if __name__=="__main__": check()
