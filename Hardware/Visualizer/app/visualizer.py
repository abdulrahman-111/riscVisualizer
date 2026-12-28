"""riscVisualizer. Guided lessons and manual controls for the Verilated C7."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import subprocess
import ctypes
import re
import tkinter as tk
from tkinter import messagebox, filedialog, simpledialog
from lab import Lab, Engine, HOME, BASE, STAGES, COLORS, BG, PANEL, FG, LINE, MUTED, RED, MINT, mix, parse, decode
from lessons import PROGRAMS, LESSONS
from instrument import InstrumentPanel
from intro import Effects, Welcome

VIEWS=["Pipeline","Memory","GPIO","Timer","Terminal","Tasks","Source"]

class Simulator(Engine):
    def __init__(self):
        self.p=subprocess.Popen([HOME/"bin"/"c7-sim.exe"],stdin=subprocess.PIPE,stdout=subprocess.PIPE,
                               text=True,creationflags=subprocess.CREATE_NO_WINDOW)

def task(ptr):
    if ptr==0: return "Boot"
    if ptr==0x80017a20: return "Idle"
    n,rem=divmod(ptr-0x80017a58,56)
    names=["probe-a","probe-b","shell","producer","consumer","worker-a","worker-b"]
    return names[n] if not rem and 0<=n<len(names) else f"{ptr:08X}"

def result(name,f,tx):
    """Compare actual final state with the built-in lesson's expected outcome."""
    r=f["regs"]
    return {
        "Warmup":(r[1:6]==[10,20,30,40,50] and f["retired"]==5,"x1–x5 = 10, 20, 30, 40, 50"),
        "Pipeline":(r[1:3]==[1024,11440] and f["retired"]==64 and f["cycle"]==68 and not f["stalls"],"x2 = 11,440   /   0 stalls"),
        "Forwarding":(r[3:8]==[19,12,31,32,63] and not f["stalls"],"x7 = 63   /   0 stalls"),
        "Load":(r[4]==84 and f["stalls"]==1,"x4 = 84   /   1 stall"),
        "Branch":(r[6:8]==[1,0],"x6 = 1   /   x7 = 0"),
        "Memory":(f["ram"][:2]==[0x123480fe,0x80fe00fe] and r[4:8]==[0xfffffffe,254,0xffff80fe,33022],"RAM + 104h = 80FE00FE"),
        "GPIO":(f["gpio"]==165,"LEDs = A5"),
        "Timer":(r[7:9]==[1,8] and not f["irq"] and f["mcause"]==0x80000007,"x7 = 1   /   x8 = 8   /   IRQ = 0"),
        "Discussion":("01000011" in tx and r[9]==67,"C = 0x43 = 01000011"),
        "MiniOS":("C7> " in tx and f["ticks"]>0,"Shell ready   /   timer active")
    }[name]

class Visualizer(Welcome, InstrumentPanel, Lab):
    def __init__(self,root, welcome=False):
        self.intro=False
        self.effects=Effects(welcome)
        self.light=False
        self.root=root
        root.title("riscVisualizer — RISC-V Processor & System Visualizer")
        root.minsize(1000,650)
        root.state("zoomed")
        self.c=tk.Canvas(root,bg=self.color(BG),highlightthickness=0)
        self.c.pack(fill="both",expand=True)
        self.engine=Simulator()
        self.scale=1
        self.ox=self.oy=0
        self.regions=[]
        self.timer=None
        self.pop=None
        self.term=self.console_widget(root)
        self.full=False
        self.guided=True
        self.event="Hazard"
        self.tab=self.scroll=self.bp=self.index=self.source_top=0
        self.running=False
        self.board_live=False
        self.notice=""
        self.stage=2
        self.load(next(iter(PROGRAMS)))
        self.c.bind("<Configure>",self.resize)
        self.c.bind("<Button-1>",self.click)
        self.c.bind("<Motion>",self.motion)
        self.c.bind("<MouseWheel>",self.wheel)
        root.bind("<KeyPress>",self.key)
        root.protocol("WM_DELETE_WINDOW",self.close)
        if welcome: self.start_intro()

    def console_widget(self,master):
        t=tk.Text(master,relief="flat",wrap="char",takefocus=True,padx=14,pady=12,
                  state="disabled",cursor="xterm",insertwidth=2)
        t.bind("<KeyPress>",self.serial_key)
        t.bind("<Button-1>",lambda e:t.focus_set())
        return t

    def click(self,e):
        self.c.focus_set()
        super().click(e)

    def resize(self,e):
        self.scale=max(.1,min(e.width/1440,e.height/930))
        self.ox=(e.width-self.scale*1440)/2
        self.oy=(e.height-self.scale*930)/2
        self.paint()

    def text(self,x,y,s,color=FG,size=15,bold=False,anchor="w",mono=False,**kw):
        super().text(x,y,s,self.color(color),size,bold,anchor,mono,**kw)

    def box(self,x,y,w,h,fill=PANEL,border=LINE,r=10):
        super().box(x,y,w,h,self.color(fill),self.color(border),min(r,2))

    def line(self,*pts,color=LINE,**kw):
        super().line(*pts,color=self.color(color),**kw)

    def shift(self,fn,dy):
        """Translate both drawings and interactive regions of the classic components."""
        y=self.oy
        n=len(self.regions)
        self.oy+=dy*self.scale
        try:
            fn()
        finally:
            self.oy=y
        self.regions[n:]=[(a,b+dy,w,h,cb) for a,b,w,h,cb in self.regions[n:]]

    def load(self,name,path=None):
        self.pause()
        file=path or HOME/"programs"/(PROGRAMS[name]+".hex")
        try:
            if file.stat().st_size>4_000_000: raise ValueError("Maximum image text size is 4 MB.")
            words=parse(file.read_text(encoding="utf-8-sig"))
        except (OSError,ValueError) as e:
            messagebox.showerror("Cannot load HEX",str(e))
            return
        self.expanded=False
        self.name,self.words=name,words
        self.program=PROGRAMS[name] if not path else "Custom"
        self.lessons=LESSONS.get(self.program,[])
        self.guided=bool(self.lessons) and (self.guided or getattr(self,"custom",False))
        self.custom=path is not None
        self.source=HOME/"programs"/(("message" if self.program=="Discussion" else self.program)+".asm")
        self.source_lines=self.source.read_text().splitlines() if self.source.exists() else []
        self.speed="8 Hz" if self.program=="Pipeline" else "Turbo" if self.program in ("Discussion","MiniOS") else "8 Hz" if self.program=="GPIO" else "2 Hz"
        self.event={"Timer":"Interrupt","MiniOS":"Interrupt","Discussion":"UART","GPIO":"Write"}.get(self.program,"Hazard")
        self.bp=self.scroll=self.index=self.source_top=self.tab=0
        self.stage=0
        self.view=self.lessons[0][2] if self.lessons else "Pipeline"
        self.reset()

    def restart(self):
        self.pause()
        self.row_start=0
        self.follow=False
        self.tx=self.keys=self.notice=""
        self.engine.call("ram 64")
        self.frames=self.engine.call("load "+" ".join(map(str,self.words)))["frames"]
        self.pos=self.scroll=0

    def reset(self):
        self.restart()
        self.index=0
        if self.guided: self.focus_lesson()
        self.paint()

    def manual(self):
        if self.guided:
            self.guided=False
            self.pause()

    def mode(self,guided):
        if guided and not self.lessons:
            messagebox.showinfo("Manual image","Choose a built-in program to use its guided checkpoints.")
            return
        if guided and not self.guided:
            if self.frames[-1]["cycle"] and not messagebox.askokcancel("Replay lesson","Restore the last guided checkpoint? This resets the current manual run."): return
            self.guided=True
            self.bp=0
            self.guide(self.index,True)
        elif not guided:
            self.manual()
            self.paint()

    def focus_lesson(self):
        _,self.stage,self.view,_,_=self.lessons[self.index]
        self.tab=1 if self.index==len(self.lessons)-1 and self.view=="Pipeline" else 0
        if self.program=="Pipeline": self.tab=3
        if self.program=="Load" and self.index==2: self.tab=2

    def guide(self,target,replay=False):
        self.pause()
        target=max(0,min(target,len(self.lessons)-1))
        if replay or target<self.index or self.frames[-1]["cycle"]>self.lessons[target][0]:
            self.restart()
            self.index=0
        while self.index<target:
            self.index+=1
            if self.program=="GPIO" and self.index==4: self.update_io("gpio 165")
            if self.program=="Discussion" and self.index==2: self.keys="C"
            count=self.lessons[self.index][0]-self.frames[-1]["cycle"]
            while count:
                n=min(count,16 if self.program=="Pipeline" else 100000)
                self.batch(n)
                count-=n
        self.focus_lesson()
        self.paint()
        if self.index==len(self.lessons)-1 and result(self.program,self.f,self.tx)[0]:
            self.effects.play("complete")
        else:
            self.effects.signal(self.f)

    def batch(self,n,mode="step"):
        block=self.engine.call(f"{mode} {n} {self.bp} "+" ".join(str(ord(k)) for k in self.keys))
        self.keys=""
        data=bytes(block["tx"]).decode("ascii","replace")
        for ch in data:
            if ch=="\b": self.tx=self.tx[:-1]
            elif ch!="\r": self.tx+=ch
        if "\x1b[2J" in self.tx: self.tx=self.tx.rsplit("\x1b[2J",1)[1]
        self.tx=self.tx[-24000:]
        new=block["frames"]
        if new[0]["cycle"]!=self.frames[-1]["cycle"]+1: self.frames=[]
        self.frames=(self.frames+new)[-512:]
        self.pos=len(self.frames)-1
        if self.bp and new[-1]["pipe"][0][1]==self.bp:
            self.pause()
            self.notice="Fetch breakpoint reached"

    def advance(self,n=1,mode="step"):
        self.manual()
        self.notice=""
        self.batch(n,mode)
        self.paint()
        if not self.running or self.speed!="Turbo":
            self.effects.signal(self.f,self.running)

    def play_pipeline(self):
        """Run the measured workload at presentation speed and stop before padding retires."""
        self.pause()
        if self.f["cycle"] >= self.lessons[-1][0]:
            self.reset()
        self.effects.play("run")
        self.expanded=True
        self.follow=False
        self.running=True
        self.pipeline_tick()

    def pipeline_tick(self):
        self.timer=None
        self.batch(1)
        cycle=self.frames[-1]["cycle"]
        if cycle==self.lessons[self.index+1][0]:
            self.index+=1
            self.focus_lesson()
        if self.index==len(self.lessons)-1:
            self.pause()
            self.effects.play("complete")
        else:
            self.timer=self.root.after(125,self.pipeline_tick)
            self.effects.signal(self.frames[-1],True)
        self.paint()

    def run(self):
        self.effects.play("stop" if self.running else "run")
        if self.guided and self.running:
            self.pause()
            self.paint()
            return
        self.manual()
        super().run()

    def move(self,d):
        self.manual()
        if d<0 or self.pos<len(self.frames)-1: self.effects.play("step")
        super().move(d)

    def review(self,n):
        self.manual()
        super().review(n)

    def seek(self,mode):
        self.manual()
        self.pause()
        self.notice=""
        for _ in range(12 if mode in ("Switch","Interrupt","UART","RX") else 1):
            prev=self.frames[-1]["cycle"]
            self.batch(100000,mode.lower())
            if self.frames[-1]["cycle"]<prev+100000 or self.notice: break
        else: self.notice="Search limit reached"
        self.paint()
        self.effects.signal(self.f)

    def update_io(self,cmd):
        self.frames[-1]=self.engine.call(cmd)["frames"][0]
        self.pos=len(self.frames)-1

    def pause(self):
        self.board_live=False
        super().pause()

    def live_board(self):
        if self.board_live:
            self.pause()
            self.paint()
            return
        if self.program!="GPIO":
            self.load("GPIO board")
            self.view="GPIO"
        self.pause()
        self.manual()
        self.notice=""
        self.running=self.board_live=True
        self.board_tick()

    def board_tick(self):
        """Run the polling loop to one committed GPIO store, retaining every edge."""
        self.timer=None
        for _ in range(64):
            frame=self.frames[-1]
            store=frame["busWrite"] and frame["aluResultM"]==0x10010000
            self.batch(1)
            if store or not self.running:
                break
        else:
            self.pause()
            self.notice="No GPIO store in 64 cycles"
        if self.running:
            self.timer=self.root.after(240,self.board_tick)
        self.paint()

    def gpio(self,value):
        self.manual()
        self.update_io(f"gpio {value}")
        self.effects.play("gpio")
        self.paint()

    def ram(self,delta=None):
        self.pause()
        addr=self.f["ramIndex"]
        if delta is None:
            val=simpledialog.askstring("Inspect RAM","Hex byte address in 80000000–8001FFFF",initialvalue=f"{BASE+4*addr:08X}")
            if not val:return
            try: addr=(int(val,16)-BASE)//4
            except ValueError: addr=-1
            if not 0<=addr<32768:
                messagebox.showerror("Address outside RAM","Enter a hexadecimal RAM address.")
                return
        else: addr+=delta
        self.manual()
        self.update_io("ram "+str(min(32760,max(0,addr))))
        self.paint()

    def set(self,attr,value):
        if self.board_live and attr=="view": self.pause()
        if attr=="bp": self.manual()
        setattr(self,attr,value)
        self.paint()

    def wheel(self,e):
        if self.intro: return
        x,y=(e.x-self.ox)/self.scale,(e.y-self.oy)/self.scale
        top=122 if self.view=="Pipeline" and self.expanded else 535
        if x<1040 and top<=y<804 and self.view not in ("Terminal","Tasks","Source"):
            self.scroll_history(-3 if e.delta>0 else 3)
        elif self.view=="Source" and x<1040:
            self.set("source_top",max(0,min(max(0,len(self.source_lines or self.words)-23),self.source_top+(-3 if e.delta>0 else 3))))
        elif not self.guided and (e.x-self.ox)/self.scale>1050 and 122<(e.y-self.oy)/self.scale<391:
            self.set("scroll",max(-32768,min(32768,self.scroll+(-3 if e.delta>0 else 3))))

    def serial_key(self,e):
        if e.keysym in ("Escape","F11"): return self.key(e)
        if e.state&4 and e.keysym.lower()=="v":
            try: data=self.root.clipboard_get()[:1024].replace("\r\n","\r").replace("\n","\r")
            except tk.TclError: return "break"
        else:
            data={"Return":"\r","BackSpace":"\b","Tab":"\t","Up":"\x1b[A","Down":"\x1b[B",
                  "Right":"\x1b[C","Left":"\x1b[D","Delete":"\x1b[3~"}.get(e.keysym,e.char)
        data="".join(c for c in data if 0<ord(c)<128)
        if data:
            self.manual()
            self.keys=(self.keys+data)[:4096]
            if not self.running:
                self.speed="Turbo"
                self.run()
        return "break"

    def key(self,e):
        if self.intro:
            if e.keysym in ("Return","space","Escape"): self.enter()
            elif e.keysym=="F11": self.fullscreen()
            elif e.keysym.lower()=="m": self.toggle_sound()
            return "break"
        if e.keysym.lower()=="m" and self.view!="Terminal" and self.pop is None:
            self.toggle_sound()
            return "break"
        if e.keysym=="Escape":
            self.pause()
            if self.full: self.fullscreen()
            self.paint()
            return "break"
        if e.keysym=="F11": self.fullscreen(); return "break"
        if self.view=="Terminal" and e.widget is not self.pop:
            return self.serial_key(e)
        if e.keysym=="Return" and self.guided: self.guide(self.index+1)
        elif e.keysym in ("Right","Left","space","r"):
            {"Right":lambda:self.move(1),"Left":lambda:self.move(-1),"space":self.run,"r":self.reset}[e.keysym]()
        return "break"

    def fullscreen(self):
        self.full=not self.full
        self.root.attributes("-fullscreen",self.full)
        self.paint()

    def popout(self):
        if self.pop:
            self.pop.deiconify()
            self.pop.lift()
            self.remote.focus_set()
            return
        self.pop=tk.Toplevel(self.root)
        self.pop.title("riscVisualizer — Serial terminal")
        self.pop.geometry("900x540")
        bar=tk.Frame(self.pop,bg="#172232",pady=7)
        bar.pack(fill="x")
        self.remote_label=tk.Label(bar,bg="#172232",fg="#c8d9ed",font=("Segoe UI",11))
        self.remote_label.pack(side="left",padx=12)
        for label,fn in [(" Pause / Run ",self.run),(" Step ",lambda:self.move(1)),(" Dock ",self.dock)]:
            tk.Button(bar,text=label,command=fn,bg="#22354c",fg="white",relief="flat",takefocus=0).pack(side="right",padx=4)
        self.remote=self.console_widget(self.pop)
        self.remote.pack(fill="both",expand=True)
        self.pop.protocol("WM_DELETE_WINDOW",self.dock)
        self.remote.focus_set()
        self.paint()

    def dock(self):
        self.pop.destroy()
        self.pop=None
        self.view="Terminal"
        self.paint()

    def sync(self,t,px):
        data=re.sub(r"\x1b\[[0-9;?]*[ -/]*[@-~]","",self.tx)
        style=(self.light,px)
        if getattr(t,"style",None)!=style:
            t.style=style
            t.config(bg=self.color(BG),fg=self.color(MINT),font=("Consolas",-px),selectbackground="#416581")
        if getattr(t,"log",None)!=data:
            follow=t.yview()[1]>.98 or not data or len(data)<len(getattr(t,"log",""))
            t.log=data
            t.config(state="normal")
            t.delete("1.0","end")
            t.insert("end",data+"▌")
            if follow:t.see("end")
            t.config(state="disabled")


    def menu(self,names,action):
        self.pause()
        self.paint()
        options=tk.Menu(self.root,tearoff=False,font=("Segoe UI",11),bg=self.color(PANEL),
                        fg=self.color(FG),activebackground=self.color(MINT),activeforeground=self.color(BG))
        for i,name in enumerate(names,1):
            label=f"  {i:02}     {name}     " if names is PROGRAMS else "  "+name+"   "
            options.add_command(label=label,command=lambda n=name:action(n))
        try: options.tk_popup(*self.root.winfo_pointerxy())
        finally: options.grab_release()

    def paint(self):
        self.c.delete("all")
        if self.view!="Terminal": self.term.place_forget()
        self.regions=[]
        if self.intro:
            return self.welcome()
        self.f=f=self.frames[self.pos]
        self.p=f["pipe"]
        self.names=[decode(v) if i else "Bubble" for i,pc,v in self.p]
        self.c.config(bg=self.color(BG))
        self.root.config(bg=self.color(BG))
        self.header(VIEWS, PROGRAMS)
        self.shift(self.workspace, -74)
        self.controls()
        if self.pop:
            self.sync(self.remote,17)
            self.remote_label.config(text=f"{self.name[:25]}    •    {'Running' if self.running else 'Paused'}    /    {f['cycle']}")
        msg=self.notice or ("History preview    /    Run resumes at the live edge" if self.pos<len(self.frames)-1 else
             "Enter advances the lesson. Clock controls switch to Manual." if self.guided else
             "Select a program row to break on fetch. Scroll to browse instructions.")
        self.text(26,903,msg,MUTED if not self.notice else COLORS[2],14)
        self.text(1416,903,"Esc   Pause      •      F11   Present      •      "+("Type to send over UART" if self.view=="Terminal" else "← →   Cycle     /     Space   Run"),MUTED,14,anchor="e")

    def workspace(self):
        if self.view=="Pipeline":
            if not self.expanded: self.shift(self.diagram,45)
        else:
            self.box(24,196,1010,397 if self.view!="Source" else 682)
            getattr(self,"show_"+self.view.lower())()
        if self.view in ("Terminal","Tasks"):
            self.serial_panel()
        elif self.view!="Source":
            self.shift(self.timeline,45)
        if self.guided:
            self.lesson_panel()
        else:
            self.shift(self.listing,-368)
        self.shift(self.inspector,330)

    def inspector(self):
        f=self.f
        self.box(1050,151,366,397)
        self.line(1071,205,1395,205)
        labels=["Hazards","Registers","Logic"]
        if self.program=="Pipeline":
            labels.append("Rate")
        width=364/len(labels)
        for i,label in enumerate(labels):
            x=1051+i*width
            self.text(x+width/2,179,label,MINT if i==self.tab else MUTED,15,i==self.tab,"center")
            self.regions.append((x,152,width,55,lambda j=i:self.set("tab",j)))
            if i==self.tab:self.line(x+10,205,x+width-10,205,color=MINT,width=3)
        if self.tab==3:
            self.rate_panel()
            return
        if self.tab==0:
            self.hazard_panel()
            return
        if self.tab==1:
            for i,n in enumerate(f["regs"]):
                x=1068+i//16*176
                y=225+i%16*20
                pending=f["regWriteW"] and self.p[4][0] and i and f["rdW"]==i
                if pending:self.box(x-6,y-10,158,20,mix(MINT),"",2)
                self.text(x,y,f"x{i}",MINT if pending else MUTED,14,True,mono=True)
                self.text(x+43,y,f"{n:08X}",MINT if n else FG,15,mono=True)
            return
        op=self.p[1][2]&127
        fun=self.p[1][2]>>12&7
        both=op in (51,35,99)
        reads_a=both or op in (19,3,103) or (op==115 and fun in (1,2,3))
        rd=f["rdE"]
        a=reads_a and f["rs1D"]==rd
        b=both and f["rs2D"]==rd
        self.text(1072,232,"LOAD-USE DETECTOR",MUTED,13,True)
        checks=[("Valid EX and ID",bool(self.p[2][0] and self.p[1][0])),
                ("memReadE",f["memReadE"]),(f"rdE = x{rd}  ≠  x0",rd!=0),
                (f"rs1D = x{f['rs1D']}" if reads_a else "rs1D unused",a),
                (f"rs2D = x{f['rs2D']}" if both else "rs2D unused",b)]
        for i,(label,yes) in enumerate(checks):
            y=262+i*30
            self.text(1072,y,label,FG,15,mono=True)
            self.text(1394,y,("Match" if i>2 else "Yes") if yes else "—",MINT if yes else MUTED,15,True,"e")
        self.line(1072,406,1394,406)
        self.text(1072,428,"All three gates + either match",MUTED,15)
        self.text(1072,461,"loadUse",FG,17,True,mono=True)
        self.text(1394,461,"1   /   Stall" if f["stall"] else "0   /   Clear",RED if f["stall"] else MINT,17,True,"e")
        self.text(1072,496,"PC write     IF/ID write     Flush E",MUTED,14,mono=True)
        self.text(1072,520,f"    {f['pcWrite']}             {f['ifIdWrite']}             {f['flushE']}",FG,15,True,mono=True)

    def lesson_panel(self):
        steps=self.lessons
        i=self.index
        _,_,_,title,body=steps[i]
        self.box(1050,196,366,269)
        self.text(1070,219,f"Checkpoint  {i+1:02} / {len(steps):02}",MINT,13,True)
        w=143/len(steps)
        for j in range(len(steps)):
            x=1254+j*w
            self.box(x,217,w-4,5,MINT if j<=i else LINE,"",2)
            self.regions.append((x,208,w,24,lambda k=j:self.guide(k)))
        if self.program=="Pipeline" and self.f["cycle"]!=steps[i][0]:
            title="Filling the pipeline" if self.f["cycle"]<5 else "One result per cycle"
            body=("The first instruction reaches writeback after four clock edges." if self.f["cycle"]<5 else
                  "Each diagonal follows one instruction. Each column shows the stages working together during a single cycle.")
        self.text(1070,250,title,FG,23 if len(title)<26 else 18 if len(title)<32 else 16,True)
        self.text(1070,273,body,FG,16,anchor="nw",width=round(328*self.scale))
        final=i==len(steps)-1
        if final:
            ok,expected=result(self.program,self.f,self.tx)
            self.text(1070,385,("✓   Verified   " if ok else "Check   ")+expected,MINT if ok else RED,14,True)
        else:
            self.text(1070,385,f"Next checkpoint at cycle {steps[i+1][0]:,}",MUTED,13,True,mono=True)
        self.button(1069,405,126,"‹  Previous" if i else "Restart",lambda:self.guide(i-1) if i else self.reset())
        self.button(1206,405,191,"Explore manually" if final else "Next checkpoint   ›",
                    lambda:self.mode(False) if final else self.guide(i+1),MINT)

    def show_terminal(self):
        self.text(46,227,"Serial terminal",FG,21,True)
        self.text(221,229,"UART   /   0x10000000",MUTED,14,mono=True)
        self.text(1009,228,"Type to run & send     •     Ctrl+V  Paste",MINT,15,True,"e")
        self.term.place(x=self.ox+43*self.scale,y=self.oy+255*self.scale,
                        width=970*self.scale,height=317*self.scale)
        self.sync(self.term,max(11,round(17*self.scale)))

    def serial_panel(self):
        f=self.f
        self.box(24,609,1010,269)
        self.text(46,638,"UART activity",FG,19,True)
        self.text(1010,639,f"RX   {f['rxCount']:,} bytes      TX   {f['txCount']:,} bytes",MUTED,15,True,"e",True)
        rx,tx=f["lastRx"],f["lastTx"]
        for j,(label,n,total,color) in enumerate([("Last received",rx,f["rxCount"],COLORS[0]),("Last transmitted",tx,f["txCount"],MINT)]):
            x=46+494*j
            self.box(x,663,469,79,mix(color,t=.084),mix(color,t=.38))
            self.text(x+18,684,label,color,14,True)
            desc=repr(chr(n)) if n!=32 else "SPACE"
            self.text(x+18,717,f"{desc:<7}  {n:3}    0x{n:02X}    {n:08b}" if total else "Waiting for data",FG,18,True,mono=True)
        for i,(label,value) in enumerate([("RX full",f["rxFull"]),("TX empty",1-f["txValid"]),("Queued",len(self.keys)+f["pending"]),("x9  /  s1",f"{f['regs'][9]:08X}")]):
            self.text(47+i*242,768,label,MUTED,15,True)
            self.text(154+i*242,768,value,FG,16,True,mono=True)
        self.pipeline_strip(827)

    def pipeline_strip(self,y):
        for i,name in enumerate(self.names):
            x=46+195*i
            self.box(x,y-32,185,64,mix(COLORS[i],t=.084),mix(COLORS[i],t=.38),8)
            self.text(x+12,y-14,STAGES[i],COLORS[i],13,True)
            self.text(x+12,y+11,name,FG,14 if len(name)<19 else 12,mono=True)
            self.regions.append((x,y-32,185,64,lambda j=i:self.inspect(j)))

    def inspect(self,i):
        self.stage=i
        self.set("view","Pipeline")

    def show_memory(self):
        f=self.f
        self.text(46,227,"Data memory",FG,21,True)
        self.text(210,228,"Little-endian   /   128 KiB",MUTED,15)
        self.button(525,210,81,"‹  32 B",lambda:self.ram(-8),h=34)
        self.button(616,210,180,f"0x{BASE+4*f['ramIndex']:08X}  ▾",self.ram,h=34)
        self.button(806,210,81,"32 B  ›",lambda:self.ram(8),h=34)
        self.text(1007,227,"WRITE" if f["busWrite"] else "READ" if f["busRead"] else "IDLE",MINT,16,True,"e")
        for x,label in zip([56,249,334,419,504,605],["ADDRESS","+0","+1","+2","+3","WORD"]):
            self.text(x,270,label,MUTED,14,True)
        for i,n in enumerate(f["ram"]):
            addr=BASE+(f["ramIndex"]+i)*4
            y=303+i*36
            match=(f["busWrite"] or f["busRead"]) and f["aluResultM"]&~3==addr
            if match:self.box(42,y-16,690,32,mix(MINT),"",4)
            self.text(56,y,f"0x{addr:08X}",MINT if match else MUTED,16,mono=True)
            for j in range(4):
                self.text(249+85*j,y,f"{n>>(8*j)&255:02X}",COLORS[j] if n else MUTED,17,True,mono=True)
            self.text(605,y,f"{n:08X}",FG,17,True,mono=True)
        self.line(748,263,748,567)
        for i,(label,v) in enumerate([("Bus address",f["aluResultM"]),("Store data",f["storeDataM"]),("Read data",f["readDataM"])]+[(f"x{n}",f["regs"][n]) for n in range(3,8)]):
            self.text(768,289+36*i,label,MUTED,15)
            self.text(1004,289+36*i,f"{v:08X}",FG,17,True,"e",True)

    def show_gpio(self):
        f=self.f
        self.text(47,228,"GPIO board",FG,21,True)
        self.text(1011,228,"Input  0x10010004     /     Output  0x10010000",MUTED,15,anchor="e",mono=True)
        value=f["switches"]
        for i,key in enumerate(["Mirror","Counter","Chase"]):
            self.nav(46+i*125,258,115,key,value>>8==i,lambda j=i:self.gpio((value&255)|(j<<8)))
        if self.program!="GPIO":
            hint,action="Current program’s I/O only", "Load GPIO + run"
        elif self.board_live:
            hint,action="Live   /   One CPU store per update","Pause board"
        else:
            hint,action="First LED write at cycle 13" if f["cycle"]<13 else "Run to apply switch changes","Live board"
        self.text(815,275,hint,MUTED,15,anchor="e")
        self.button(834,256,176,action,self.live_board,MINT,h=40)
        self.text(48,353,"LEDs",MUTED,15,True)
        self.text(48,388,f"0x{f['gpio']&255:02X}",MINT,24,True,mono=True)
        self.text(48,467,"Switches",MUTED,15,True)
        self.text(48,501,f"0x{value&255:02X}",COLORS[0],24,True,mono=True)
        for i in range(8):
            bit=7-i
            x=203+108*i
            on=f["gpio"]>>bit&1
            active=value>>bit&1
            # The output latch alone drives each lens. Switches are input only.
            surround=self.color(PANEL)
            if on:
                for r in range(42,25,-2):
                    halo=mix("#97fb28",surround,((43-r)/20)**2*.78)
                    self.c.create_oval(*self.xy(x-r,369-r,x+r,369+r),fill=halo,outline="")
            for r,col in [(26,"#16332d"),(23,"#477c26" if on else "#43534f"),
                          (21,"#acfc37" if on else "#263631")]:
                self.c.create_oval(*self.xy(x-r,369-r,x+r,369+r),fill=col,outline="")
            if on:
                self.c.create_oval(*self.xy(x-15,354,x+15,384),fill="#d7ff70",outline="")
            self.c.create_oval(*self.xy(x-12,355,x+1,362),fill="#f7ffcd" if on else "#51625e",outline="")
            self.text(x,419,f"BIT {bit}",MUTED,14,True,"center",True)
            self.box(x-25,447,50,80,mix(COLORS[0]) if active else BG,COLORS[0] if active else LINE,15)
            self.box(x-18,454 if active else 489,36,31,COLORS[0] if active else MUTED,"",9)
            self.text(x,553,str(active),FG,17,True,"center",True)
            self.regions.append((x-36,440,72,117,lambda b=bit:self.gpio(value^(1<<b))))
        if self.program!="GPIO":
            self.text(46,566,"Raw I/O",MUTED,14)

    def show_timer(self):
        f=self.f
        self.text(46,227,"Machine timer",FG,21,True)
        self.text(1009,227,"●  IRQ asserted" if f["irq"] else "○  IRQ clear",RED if f["irq"] else MINT,17,True,"e")
        for i,k in enumerate(["mtime","mtimecmp"]):
            x=46+492*i
            self.box(x,260,470,84,mix(COLORS[i],t=.084),mix(COLORS[i],t=.38))
            self.text(x+18,283,k,COLORS[i],16,True,mono=True)
            self.text(x+18,316,f"{f[k]:,}",FG,22,True,mono=True)
        ratio=min(1,f["mtime"]/max(1,f["mtimecmp"]))
        self.box(47,361,958,9,LINE,"",4)
        if ratio>.001:self.box(47,361,958*ratio,9,RED if f["irq"] else MINT,"",4)
        for i,k in enumerate(["mstatus","mie","mtvec","mepc","mcause","targetE"]):
            x=49+490*(i//3)
            y=402+36*(i%3)
            self.text(x,y,k,MUTED,16,True,mono=True)
            self.text(x+132,y,f"0x{f[k]:08X}",FG,17,True,mono=True)
        self.pipeline_strip(541)

    def show_tasks(self):
        f=self.f
        self.text(46,226,"MiniOS scheduler",FG,21,True)
        self.text(1009,226,"Live kernel RAM   /   bundled build",MUTED,15,anchor="e")
        for i,(k,v) in enumerate([("Selected task",task(f["running"])),("Kernel ticks",f["ticks"]),("Changes",f["changes"]),("Stack pointer",f"{f['regs'][2]:08X}")]):
            x=46+i*245
            self.text(x,270,k,MUTED,15)
            self.text(x,300,v,MINT if not i else FG,21,True,mono=True)
        self.line(47,330,1009,330)
        self.text(47,357,"Recent task selections",FG,17,True)
        self.text(1009,357,"Cycle   /   TCB pointer   /   task",MUTED,14,anchor="e")
        for i,(cycle,ptr) in enumerate(reversed(f["history"])):
            y=389+i*25
            self.text(47,y,f"{cycle:,}",MUTED,15,mono=True)
            self.text(285,y,f"0x{ptr:08X}",COLORS[0],15,mono=True)
            self.text(568,y,task(ptr),FG,16,True,mono=True)
            if not i:self.text(1009,y,"●  Latest",MINT,14,True,"e")

    def show_source(self):
        source=self.source_lines
        self.text(46,228,self.source.name if source else "Loaded image   /   RV32I disassembly",FG,19,True)
        self.text(1009,228,"Scroll to browse" if source else "Scroll to browse   /   Click a row to break",MUTED,14,anchor="e")
        for i in range(self.source_top,min(self.source_top+23,len(source or self.words))):
            y=267+26*(i-self.source_top)
            if source:
                row=source[i]
                self.text(47,y,f"{i+1:3}",MUTED,15,mono=True)
                self.text(106,y,row[:105],MINT if row.lstrip().startswith("#") else FG,15,mono=True)
            else:
                addr=BASE+4*i
                self.text(46,y,f"0x{addr:08X}      {self.words[i]:08X}      {decode(self.words[i])}",RED if self.bp==addr else MINT if self.p[0][1]==addr else FG,16,mono=True)
                self.regions.append((46,y-12,950,25,lambda a=addr:self.set("bp",0 if self.bp==a else a)))

    def help(self):
        self.pause()
        self.paint()
        messagebox.showinfo("riscVisualizer",
          "Made by C7 Team  •  Special thanks to AG and Z7.\n\n"
          "Guided follows measured program checkpoints. Select a progress segment to jump. Previous reconstructs a checkpoint from reset. Manual continues on the current clock. Returning to Guided replays the lesson.\n\n"
          "Run, Step, Back, event searches and interactive input enter Manual. The arrow beside Next selects the event. Next UART stops after TX. Next RX stops at a CPU read of the UART data register. Back reviews snapshots. Run resumes at the live edge.\n\n"
          "Type in Terminal or its pop-out to start the clock and send bytes. Esc pauses. F11 toggles full screen. Select another workspace to use Space and arrow clock shortcuts. In Manual, click a Program row for a fetch breakpoint.\n\n"
          "Load HEX accepts up to 32,768 hexadecimal words, starting at 0x80000000. Use @ for word offsets. See README.md for details.")

if __name__=="__main__":
    ctypes.windll.user32.SetProcessDPIAware()
    root=tk.Tk()
    app=Visualizer(root, welcome=True)
    root.mainloop()


