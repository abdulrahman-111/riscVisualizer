"""Exercise real riscVisualizer controls and all lesson endpoints in a hidden Tk window."""
from pathlib import Path
import sys
import webbrowser
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
from visualizer import *
from types import SimpleNamespace

def verify():
    root=tk.Tk()
    root.withdraw()
    lab=Visualizer(root)
    try:
        opened = []
        original = webbrowser.open
        try:
            webbrowser.open = lambda url: opened.append(url) or True
            lab.start_intro()
            lab.hit(SimpleNamespace(x=670, y=67))()
            lab.enter()
            lab.hit(SimpleNamespace(x=1100, y=92))()
            assert opened == ["https://abdulrahman-111.github.io/riscVisualizer/"] * 2
        finally:
            webbrowser.open = original
        for name,program in PROGRAMS.items():
            lab.guided=True
            lab.load(name)
            for i,(cycle,*_) in enumerate(lab.lessons):
                lab.guide(i)
                f=lab.f
                assert f["cycle"]==cycle
                body=lab.lessons[i][-1]
                for item in lab.c.find_all():
                    if lab.c.type(item)=="text" and lab.c.itemcget(item,"text")==body:
                        assert lab.c.bbox(item)[3]<375,(name,i,lab.c.bbox(item))
                if program=="Load" and cycle==5: assert f["stall"] and f["flushE"] and not f["pcWrite"]
                if program=="Forwarding" and cycle==4: assert (f["fa"],f["fb"])==(4,3)
                if program=="Timer" and cycle==40: assert f["irq"] and f["trapE"]
                if program=="Timer" and cycle==48: assert f["retE"]
                if program=="MiniOS" and cycle==223483: assert f["trapE"] and f["irq"]
                if program=="Discussion" and cycle==4448: assert f["rxFull"] and f["lastRx"]==67
                if program=="Discussion" and cycle==4462: assert f["busRead"] and f["readDataM"]==67
            if program=="Pipeline":
                assert len(lab.frames)==69 and lab.visible_row==0
                for cycle,frame in enumerate(lab.frames):
                    assert frame["retired"]==max(0,cycle-4)
                    assert frame["regs"][2]==sum(i*i for i in range(1,frame["retired"]//2+1))
                lab.set("expanded",True)
                lab.scroll_history(20)
                assert lab.visible_row==20 and lab.f["cycle"]==68
                lab.set("follow",True)
                assert lab.visible_row==53
                lab.scroll_history(-60)
                assert lab.visible_row==0 and not lab.follow
            ok,goal=result(program,lab.f,lab.tx)
            print(program,lab.f['cycle'],ok,goal,flush=True)
            assert ok,(program,lab.f['regs'],lab.f['gpio'])
            lab.guide(len(lab.lessons)-2)
            lab.guide(len(lab.lessons)-1)
            assert result(program,lab.f,lab.tx)[0]
        lab.manual()
        lab.keys="help\r"
        for _ in range(25):
            lab.batch(100000)
            if "List commands" in lab.tx and lab.tx.endswith("C7> "):break
        assert "List commands" in lab.tx and lab.tx.endswith("C7> ")
        for view in VIEWS:
            for light in [True,False]:
                lab.light=light
                lab.set("view",view)
        lab.guided=True
        lab.load("UART discussion")
        lab.guide(1)
        lab.popout()
        lab.pop.withdraw()
        lab.serial_key(SimpleNamespace(keysym="7",char="7",state=0))
        lab.pause()
        assert "00110111" in lab.tx and lab.remote.log==lab.term.log
        lab.dock()
        lab.load("custom.hex",HOME/"programs/Load.hex")
        lab.seek("Stall")
        assert lab.f["stall"] and not lab.guided
        lab.move(-1)
        lab.move(1)
        lab.ram(8)
        assert lab.f["ramIndex"]==72
        lab.load("GPIO board")
        lab.live_board()
        assert lab.board_live and lab.f["cycle"]==13 and lab.f["gpio"]==0x55
        lab.gpio(0xa5)
        root.after_cancel(lab.timer)
        lab.board_tick()
        assert lab.f["gpio"]==0xa5
        lab.live_board()
        assert not lab.running and not lab.board_live
        lab.gpio(0x1ff)
        lab.advance(120)
        assert lab.f["gpio"]>1
        lab.gpio(0x200)
        lab.advance(300)
        assert lab.f["gpio"].bit_count()==1
        print("PASS: replay, both themes, interactive UART, custom HEX, GPIO and RAM")
    finally:
        lab.close()

if __name__=="__main__": verify()

