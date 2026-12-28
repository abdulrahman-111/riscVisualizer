"""riscVisualizer Classic. The simulator owns the clock and hardware state."""
import ctypes
import json
import webbrowser
from pathlib import Path
import re
import subprocess
import tkinter as tk
from tkinter import filedialog, messagebox

HOME = Path(__file__).resolve().parents[1]
DOCS_URL = "https://abdulrahman-111.github.io/riscVisualizer/"
BASE = 0x80000000
SCENES = {"Data forwarding": "Forwarding", "Load-use stall": "Load",
          "Branch flush": "Branch", "UART discussion": "Discussion", "MiniOS": "MiniOS"}
STAGES = ["IF", "ID", "EX", "MEM", "WB"]
COLORS = ["#63c6ff", "#ba9aff", "#ffc26b", "#5ee6b2", "#fc94bd"]
BG, PANEL, LINE, MUTED, FG, MINT = "#090e16","#101824","#263548","#94a7c0","#eff5ff","#52e5bd"
RED = "#ff826f"

def parse(text):
    text = re.sub(r'/\*.*?\*/', ' ', text, flags=re.S)
    words, offset = {}, 0
    for token in re.sub(r'//.*|#.*', '', text).split():
        if not re.fullmatch(r'@?(?:0[xX])?[a-fA-F0-9]{1,8}', token):
            raise ValueError("Expected hexadecimal words. Invalid token: "+token[:32])
        if token.startswith('@'):
            offset = int(token[1:],16)
        else:
            if offset >= 32768:
                raise ValueError("Image exceeds 128 KiB RAM.")
            words[offset] = int(token,16)
            offset += 1
    if 0 not in words:
        raise ValueError("Missing reset instruction at word 0.")
    return [words.get(i,0) for i in range(max(words)+1)]

def decode(v):
    op,rd,f,a,b = v&127,v>>7&31,v>>12&7,v>>15&31,v>>20&31
    imm = (v>>20) - ((v>>31)<<12)
    if v==19: return "nop"
    if op in (51,19):
        name=["add","sll","slt","sltu","xor","srl","or","and"][f]
        if v>>30&1 and f==5: name="sra"
        if op==51:
            if v>>25==32 and not f: name="sub"
            if v>>25 not in (0,32): return f"{v:08X}"
            return f"{name} x{rd},x{a},x{b}"
        return f"{name}i x{rd},x{a},{b if f in (1,5) else imm}"
    if op in (55,23): return f"{'lui' if op==55 else 'auipc'} x{rd},0x{v>>12:X}"
    if op in (3,103):
        name="jalr" if op==103 else ["lb","lh","lw","?","lbu","lhu","?","?"][f]
        return f"{name} x{rd},{imm}(x{a})"
    if op==35: return f"{['sb','sh','sw','?'][min(f,3)]} x{b},{(imm&~31)|rd}(x{a})"
    if op==99:
        off=((imm&~31)|(rd&30)) & 2047 | (rd&1)<<11
        return f"{['beq','bne','?','?','blt','bge','bltu','bgeu'][f]} x{a},x{b},{off-(v>>31)*4096:+}"
    if op==111:
        off=(v&0xff000)|((v>>20&1)<<11)|(v>>20&2046)-(v>>31)*1048576
        return f"jal x{rd},{off:+}"
    if op==115:
        if f: return f"{['','csrrw','csrrs','csrrc','?','csrrwi','csrrsi','csrrci'][f]} x{rd},{v>>20:X},{'x' if f<4 else ''}{a}"
        return {0:"ecall",1:"ebreak",770:"mret",261:"wfi"}.get(v>>20,"system")
    if op==15: return "fence.i" if f else "fence"
    return f"{v:08X}"

class Engine:
    def __init__(self):
        self.p = subprocess.Popen([HOME/"bin"/"engine.exe"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  text=True, creationflags=subprocess.CREATE_NO_WINDOW)
    def call(self,cmd):
        self.p.stdin.write(cmd+"\n")
        self.p.stdin.flush()
        return json.loads(self.p.stdout.readline())
    def close(self):
        self.p.stdin.close()
        self.p.wait(timeout=3)

def mix(a,b=PANEL,t=.18):
    return '#'+''.join(f'{round(int(a[i:i+2],16)*t+int(b[i:i+2],16)*(1-t)):02x}' for i in (1,3,5))

class Lab:
    def __init__(self,root):
        self.root=root
        root.title("riscVisualizer Classic")
        root.configure(bg=BG)
        root.minsize(980,620)
        root.state('zoomed')
        self.c=tk.Canvas(root,bg=BG,highlightthickness=0)
        self.c.pack(fill='both',expand=True)
        self.engine=Engine()
        self.scale=1
        self.ox=self.oy=0
        self.regions=[]
        self.running=False
        self.timer=None
        self.speed="2 Hz"
        self.event="Hazard"
        self.stage=2
        self.tab=0
        self.bp=0
        self.notice=""
        self.scroll=0
        self.load("Data forwarding")
        self.advance(4)
        self.c.bind('<Configure>',self.resize)
        self.c.bind('<Button-1>',self.click)
        self.c.bind('<Motion>',self.motion)
        self.c.bind('<MouseWheel>',self.wheel)
        root.bind('<KeyPress>',self.key)
        root.protocol("WM_DELETE_WINDOW",self.close)

    def close(self):
        self.pause()
        self.engine.close()
        self.root.destroy()

    def load(self,name,path=None):
        self.pause()
        file=path or HOME/"programs"/(SCENES[name]+".hex")
        try:
            if file.stat().st_size>4_000_000: raise ValueError("Maximum text file size is 4 MB.")
            self.words=parse(file.read_text(encoding='utf-8-sig'))
        except (OSError,ValueError) as e:
            messagebox.showerror("Cannot load HEX",str(e))
            return
        self.name=name
        self.bp=0
        self.tab=2 if not path and name in ("UART discussion","MiniOS") else 0
        self.speed="Turbo" if self.tab==2 else "2 Hz"
        self.reset()

    def open_docs(self):
        try:
            if webbrowser.open(DOCS_URL):
                return
        except (webbrowser.Error, OSError):
            pass
        messagebox.showinfo("Documentation", "Open this address in your browser:\n" + DOCS_URL)

    def upload(self):
        self.pause()
        path=filedialog.askopenfilename(title="Load C7 word HEX",filetypes=[("HEX image","*.hex *.mem *.txt"),("All files","*")])
        if path: self.load(Path(path).name,Path(path))

    def reset(self):
        self.pause()
        self.frames=self.engine.call("load "+" ".join(map(str,self.words)))["frames"]
        self.pos=0
        self.scroll=0
        self.notice=self.tx=self.keys=""
        self.paint()

    def pause(self):
        self.running=False
        if self.timer: self.root.after_cancel(self.timer)
        self.timer=None

    def advance(self,n=1,mode="step"):
        self.notice=""
        block=self.engine.call(f"{mode} {n} {self.bp} "+" ".join(str(ord(k)) for k in self.keys))
        self.keys=""
        for v in block["tx"]:
            if v==8: self.tx=self.tx[:-1]
            elif v in (10,9) or 32<=v<127: self.tx+=chr(v)
        self.tx=self.tx[-8192:]
        new=block["frames"]
        if new[0]["cycle"]!=self.frames[-1]["cycle"]+1: self.frames=[]
        self.frames=(self.frames+new)[-512:]
        self.pos=len(self.frames)-1
        if self.bp and new[-1]["pipe"][0][1]==self.bp:
            self.notice="Fetch breakpoint reached"
            self.pause()
        self.paint()

    def move(self,d):
        self.pause()
        if d==1 and self.pos==len(self.frames)-1: self.advance()
        else:
            self.pos=max(0,self.pos+d)
            self.paint()

    def seek(self,mode):
        self.pause()
        previous=self.frames[-1]['cycle']
        self.advance(100000,mode.lower())
        if self.frames[-1]['cycle']==previous+100000:
            self.notice="Search limit reached"
            self.paint()

    def run(self):
        if self.running:
            self.pause()
            self.paint()
        else:
            self.running=True
            self.loop()

    def loop(self):
        self.timer=None
        self.advance(20000 if self.speed=="Turbo" else 1)
        if self.running:
            self.timer=self.root.after({"1 Hz":1000,"2 Hz":500,"8 Hz":125,"Turbo":20}[self.speed],self.loop)

    def key(self,e):
        if self.tab==2 and (e.keysym in ("Return","BackSpace") or (e.char and 32<=ord(e.char[0])<127)):
            self.keys+={"Return":"\r","BackSpace":"\b"}.get(e.keysym,e.char)
            self.paint()
            return
        actions={"Right":lambda:self.move(1),"Left":lambda:self.move(-1),"space":self.run,"r":self.reset,"Escape":self.pause}
        if e.keysym in actions: actions[e.keysym](); self.paint()

    def menu(self,names,action):
        self.pause()
        self.paint()
        menu=tk.Menu(self.root,tearoff=False,font=("Segoe UI",11),bg=PANEL,fg=FG,activebackground="#29524f")
        for name in names: menu.add_command(label=name,command=lambda n=name:action(n))
        menu.tk_popup(*self.root.winfo_pointerxy())

    def resize(self,e):
        self.scale=min(e.width/1440,e.height/880)
        self.ox=(e.width-self.scale*1440)/2
        self.oy=(e.height-self.scale*880)/2
        self.paint()

    def hit(self,e):
        x,y=(e.x-self.ox)/self.scale,(e.y-self.oy)/self.scale
        return next((fn for a,b,w,h,fn in reversed(self.regions) if a<=x<a+w and b<=y<b+h),None)

    def click(self,e):
        fn=self.hit(e)
        if fn: fn()

    def motion(self,e):
        self.c.config(cursor="hand2" if self.hit(e) else "")

    def wheel(self,e):
        if (e.x-self.ox)/self.scale>1050 and (e.y-self.oy)/self.scale>560:
            self.scroll=max(-32768,min(32768,self.scroll+(-3 if e.delta>0 else 3)))
            self.paint()

    def set(self,attr,value):
        setattr(self,attr,value)
        self.paint()

    def xy(self,*pts):
        return [p*self.scale+(self.oy if i%2 else self.ox) for i,p in enumerate(pts)]

    def text(self,x,y,s,color=FG,size=15,bold=False,anchor='w',mono=False,**kw):
        self.c.create_text(*self.xy(x,y),text=s,anchor=anchor,fill=color,
            font=("Consolas" if mono else "Segoe UI",-max(8,round(size*self.scale)),"bold" if bold else "normal"),**kw)

    def line(self,*pts,color=LINE,width=1,arrow=False,**kw):
        self.c.create_line(*self.xy(*pts),fill=color,width=max(1,width*self.scale),arrow="last" if arrow else "none",**kw)

    def box(self,x,y,w,h,fill=PANEL,border=LINE,r=10):
        coords=self.xy(x+r,y,x+w-r,y,x+w,y,x+w,y+r,x+w,y+h-r,x+w,y+h,x+w-r,y+h,x+r,y+h,x,y+h,x,y+h-r,x,y+r,x,y)
        self.c.create_polygon(*coords,fill=fill,outline=border,smooth=True,splinesteps=10)

    def button(self,x,y,w,s,fn,accent=None,h=39):
        self.box(x,y,w,h,accent or "#172232",accent or "#324154",7)
        self.text(x+w/2,y+h/2,s,BG if accent else FG,15,True,'center')
        self.regions.append((x,y,w,h,fn))


    def paint(self):
        self.c.delete("all")
        self.regions=[]
        f=self.frames[self.pos]
        self.f=f
        self.p=f["pipe"]
        self.names=[decode(v) if i else "Bubble" for i,pc,v in self.p]
        # Clock trace mark and toolbar
        self.box(24,16,44,44,MINT,MINT,12)
        self.line(30,39,37,39,41,26,48,50,53,34,57,39,62,39,color=BG,width=3)
        self.text(82,36,"riscVisualizer",MINT,25,True)
        self.text(270,36,"Classic",FG,19,True)
        self.text(375,39,"RV32I   /   5-STAGE SoC",MUTED,14,True,mono=True)
        self.button(600,17,188,"Documentation  ↗",self.open_docs)
        self.text(821,37,"PROGRAM",MUTED,13,True)
        self.button(900,17,271,self.name[:24]+"     ▾",lambda:self.menu(SCENES,self.load))
        self.button(1183,17,175,"↑   Load HEX",self.upload)
        self.button(1370,17,46,"?",self.help)
        self.line(24,74,1416,74)
        self.button(24,90,82,"↺  Reset",self.reset)
        self.button(116,90,72,"◀  Back",lambda:self.move(-1))
        self.button(198,90,111,"Ⅱ   Pause" if self.running else "▶   Run",self.run,MINT)
        self.button(319,90,94,"Step  ▸│",lambda:self.move(1))
        self.button(423,90,94,self.speed+"   ▾",lambda:self.menu(["1 Hz","2 Hz","8 Hz","Turbo"],lambda n:self.set("speed",n)))
        self.button(533,90,150,"Next "+self.event.lower(),lambda:self.seek(self.event))
        self.button(686,90,38,"▾",lambda:self.menu(["Hazard","Forward","Stall","Redirect","Retire","UART"],lambda n:self.set("event",n)))
        for i,(label,val) in enumerate([("CYCLE",f["cycle"]),("RETIRED",f["retired"]),("CPI",f"{f['cycle']/f['retired']:.2f}" if f['retired'] else "—"),("STALLS",f['stalls']),("REDIRECTS",f['redirects'])]):
            x=778+i*131
            self.line(x-18,92,x-18,129)
            self.text(x,95,label,MUTED,12,True)
            self.text(x,119,val,MINT if i==0 else FG,21,True,mono=True)
        self.diagram()
        self.inspector()
        self.timeline()
        self.listing()
        self.text(26,858,self.notice or ("History preview  /  Run resumes from the live edge" if self.pos<len(self.frames)-1 else "C7  •  Verilated RTL     /     128 KiB RAM     /     Local simulation"),MINT if self.notice else MUTED,14)
        self.text(1415,858,"← →   Cycle      •      Esc   Pause      •      "+("Type directly into UART" if self.tab==2 else "Space   Run / pause"),MUTED,14,anchor="e")

    def diagram(self):
        f=self.f
        self.box(24,151,1010,397)
        self.text(47,180,"Live datapath",FG,20,True)
        state="History" if self.pos<len(self.frames)-1 else "Running" if self.running else "Paused"
        color=MINT if self.running else COLORS[2]
        self.box(205,167,94,28,mix(color),mix(color),14)
        self.text(252,180,"●  "+state,color,13,True,"center")
        self.text(1010,180,"Select a stage to inspect its signals",MUTED,14,anchor="e")
        self.line(25,207,1033,207)
        xs=[129,329,529,729,929]
        for i,x in enumerate(xs):
            color=COLORS[i]
            if i==self.stage: self.box(x-95,216,190,249,mix(color,t=.05),mix(color,t=.45))
            self.regions.append((x-97,213,194,258,lambda j=i:self.set("stage",j)))
            if i<4:
                self.line(x+100,224,x+100,457,color=LINE,dash=(3,5))
            self.text(x,238,STAGES[i]+"   "+["Fetch","Decode","Execute","Memory","Writeback"][i],color,17,True,"center")
            self.text(x,265,self.names[i],FG if self.p[i][0] else MUTED,15 if len(self.names[i])<=18 else 13,True,"center",True)
            self.text(x,286,f"0x{self.p[i][1]:08X}" if self.p[i][0] else "—",MUTED,13,False,"center",True)
        # Feedback buses are drawn behind the components.
        for i in range(4):
            x=xs[i]
            self.line(x+53,360,x+144,360,color=COLORS[i] if self.p[i][0] else LINE,width=2,arrow=True)
            self.box(x+95,332,10,56,"#26394f","#49617d",3)
        for j,(src,dest) in enumerate([(3,550),(4,507)]):
            active=src in (f["fa"],f["fb"])
            col=COLORS[src] if active else "#344559"
            y=418+j*27
            x=xs[src]
            self.line(x,394,x,y,dest,y,dest,389,color=col,width=2 if active else 1,arrow=True)
            if active:
                self.box(x-141,y-11,121,22,mix(col,t=.13),mix(col,t=.55),6)
                self.text(x-80,y,STAGES[src]+" → EX  "+("A" if f["fa"]==src else "")+("B" if f["fb"]==src else ""),col,13,True,"center",True)
        for i,x in enumerate(xs):
            c=COLORS[i] if self.p[i][0] else MUTED
            fill=mix(c,t=.12)
            if i==2:
                self.c.create_polygon(*self.xy(473,313,584,339,584,381,473,407,473,373,490,360,473,347),fill=fill,outline=c,width=2)
                self.text(x+2,359,"ALU",c,21,True,"center",True)
            else:
                self.box(x-57,321,114,78,fill,c,8)
                for dx in (-35,-21,-7,7,21,35):
                    self.line(x+dx,315,x+dx,321,color=c)
                    self.line(x+dx,399,x+dx,405,color=c)
                self.text(x,348,["PC + 4","REG FILE","","RAM / IO","RESULT"][i],c,17,True,"center",True)
                v=self.p[i][2]
                sub=["I-MEM",f"x{v>>15&31}   x{v>>20&31}","",
                     "READ" if f["busRead"] else "WRITE" if f["busWrite"] else "PASS",
                     f"x{f['rdW']} ←" if f["regWriteW"] and f["rdW"] else "NO WRITE"][i]
                self.text(x,375,sub if self.p[i][0] else "—",FG,14,False,"center",True)
        col=RED if f["stall"] or f["redirectE"] else "#526982"
        self.line(329,405,329,431,129,431,129,405,color=col,width=2,arrow=True)
        self.box(155,418,148,27,PANEL,col,5)
        self.text(229,431,"HOLD PC" if f["stall"] else "REDIRECT" if f["redirectE"] else "HAZARD UNIT",RED if col==RED else MUTED,13,True,"center",True)
        self.line(25,476,1033,476)
        i=self.stage
        self.text(46,498,["Instruction fetch","Register decode","ALU inputs & result","Memory access","Register writeback"][i],COLORS[i],16,True)
        self.text(46,522,["Read the word at PC","Read operands and immediate","Compute or compare","Access the bus or pass through","Commit on the next edge"][i],MUTED,14)
        values=[["PC","Instruction","PC + 4"],["Read A","Read B","Immediate"],["ALU A","ALU B","ALU result"],["Address / ALU","Read data","Store data"],["Destination","Write enable","Result"]][i]
        pc=self.p[0][1]
        nums=[[pc,self.p[0][2],(pc+4)&0xffffffff],[f['data1D'],f['data2D'],f['immD']],[f['srcAE'],f['srcBE'],f['aluResultE']],[f['aluResultM'],f['readDataM'],f['storeDataM']],[f['rdW'],int(f['regWriteW'] and f['rdW']!=0),f['resultW']]][i]
        for j,n in enumerate(nums):
            x=393+210*j
            self.text(x,498,values[j],MUTED,14)
            value=f"0x{n:08X}" if i!=4 or j==2 else ("x" if j==0 else "")+str(n)
            self.text(x,522,value if self.p[i][0] else "—",FG,17,True,mono=True)

    def inspector(self):
        f=self.f
        self.box(1050,151,366,397)
        for i,label in enumerate(["Hazards","Registers","UART"]):
            x=1051+i*121
            self.text(x+61,179,label,MINT if i==self.tab else MUTED,16,True,"center")
            self.regions.append((x,152,121,55,lambda j=i:self.set("tab",j)))
            if i==self.tab: self.line(x+10,206,x+111,206,color=MINT,width=3)
        if self.tab==1:
            for i,n in enumerate(f["regs"]):
                x=1068+i//16*176
                y=225+i%16*20
                pending=f["regWriteW"] and self.p[4][0] and i and f['rdW']==i
                self.text(x,y,f"x{i}",COLORS[4] if pending else MUTED,14,True,mono=True)
                self.text(x+43,y,f"{n:08X}",MINT if n else FG,15,mono=True)
            return
        if self.tab==2:
            import textwrap
            lines=[]
            for row in self.tx.split('\n'):
                lines+=textwrap.wrap(row,width=42,replace_whitespace=False,drop_whitespace=False) or [""]
            for i,line in enumerate(lines[-15:]): self.text(1067,228+i*18,line,MINT,13,mono=True)
            self.text(1067,519,"Run, then type here  •  "+str(len(self.keys))+" queued",MUTED,14)
            return
        if f['redirectE']:
            title="Trap redirect" if f['trapE'] else "Control redirect"
            msg=f"Flush IF and ID. Fetch resumes at\n0x{f['targetE']:08X} on the next edge."
            col=COLORS[1]
        elif f["stall"]:
            rd=self.p[2][2]>>7&31
            title="Load-use stall"
            port="rs1" if (self.p[1][2]>>15&31)==rd else "rs2"
            msg=f"EX loads x{rd}. ID reads x{rd} on {port}.\nHold PC and IF/ID. Insert a bubble in EX."
            col=RED
        elif f["fa"] or f["fb"]:
            title="Data forwarding"
            msg="\n".join(f"{STAGES[f['f'+s]]} → EX {s.upper()}     x{self.p[2][2]>>shift&31} = {f['operand'+s.upper()+'E']:08X}" for s,shift in [('a',15),('b',20)] if f["f"+s])
            msg+= "\nNo stall required." if "\n" not in msg else ""
            col=MINT
        else:
            title="Clear pipeline"
            msg="No active stall, redirect or EX bypass.\nThe clock can advance normally."
            col=COLORS[0]
        self.box(1067,225,332,103,mix(col,t=.084),mix(col,t=.38))
        self.text(1083,250,"●  "+title,col,19,True)
        self.text(1083,291,msg,FG,14)
        self.text(1071,354,"CONTROL SIGNALS",MUTED,13,True)
        self.text(1395,354,"loadUse  "+str(f["stall"]),RED if f["stall"] else MUTED,14,True,"e",True)
        for i,k in enumerate(["pcWrite","ifIdWrite","flushD","flushE","redirectE"]):
            y=384+i*34
            self.text(1072,y,k,FG,15,mono=True)
            self.box(1357,y-12,39,24,mix(MINT) if f[k] else LINE,"",5)
            self.text(1376,y,str(f[k]),MINT if f[k] else MUTED,15,True,"center",True)


    def timeline(self):
        self.box(24,564,1010,269)
        self.text(46,592,"Pipeline timeline",FG,19,True)
        frames=self.frames[max(0,self.pos-10):self.pos+1]
        self.text(1010,592,"Held stage  Ⅱ      /      Select a cycle to review it",MUTED,14,anchor="e")
        start=max(0,self.f['cycle']-10)
        rows={}
        for frame in frames:
            for j,(uid,pc,v) in enumerate(frame["pipe"]):
                if uid: rows.setdefault(uid,(v,{}))[1][frame["cycle"]]=j
        self.text(46,628,"INSTRUCTION",MUTED,13,True)
        for j in range(11):
            x=297+j*68
            n=start+j
            if n==self.f['cycle']: self.box(x-30,614,60,209,mix(MINT,t=.055),mix(MINT,t=.4),7)
            self.text(x,628,str(n),MINT if n==self.f["cycle"] else MUTED,14 if n<1000000 else 11,True,'center',True)
            if frames[0]["cycle"]<=n<=self.f["cycle"]:
                self.regions.append((x-31,614,62,210,lambda k=n:self.review(k)))
        for r,(uid,(word,cells)) in enumerate(sorted(rows.items())[-6:]):
            y=659+29*r
            self.text(46,y,decode(word),FG,15,mono=True)
            for j in range(11):
                n=start+j
                x=297+j*68
                if n not in cells:
                    self.line(x-2,y,x+2,y,color="#34455d",width=2)
                    continue
                i=cells[n]
                held=cells.get(n-1)==i
                color=RED if held else COLORS[i]
                self.box(x-27,y-12,54,24,mix(color,t=.19),"",5)
                self.text(x,y,STAGES[i]+(" Ⅱ" if held else ""),color,14,True,"center",True)

    def review(self,n):
        self.pause()
        self.set("pos",n-self.frames[0]["cycle"])

    def listing(self):
        self.box(1050,564,366,269)
        self.text(1070,592,"Program",FG,19,True)
        self.button(1242,577,156,"Clear breakpoint" if self.bp else "Follow fetch",lambda:self.set("bp",0) if self.bp else self.set("scroll",0),h=31)
        pc=self.p[0][1]
        idx=(pc-BASE)//4
        first=max(0,min(len(self.words)-7,idx-2+self.scroll))
        for j,v in enumerate(self.words[first:first+7]):
            addr=BASE+4*(first+j)
            y=634+28*j
            if addr==pc: self.box(1062,y-13,342,26,mix(COLORS[0]),"",5)
            if addr==self.bp: self.text(1064,y,"●",RED,12)
            self.text(1079,y,f"{addr:08X}",COLORS[0] if addr==pc else MUTED,14,True,mono=True)
            self.text(1175,y,decode(v),FG,15,mono=True)
            self.regions.append((1062,y-13,342,26,lambda a=addr:self.set("bp",0 if self.bp==a else a)))

    def help(self):
        self.pause()
        self.paint()
        messagebox.showinfo("riscVisualizer Classic",
          "Start with Reset to watch the pipeline fill from cycle 0. Step advances one edge. "
          "Select a stage to see its live signals.\n\n"
          "The arrow beside Next hazard selects a stop event. Click a program row to break on fetch. "
          "Scroll over Program to browse the original image. Red timeline cells indicate a held stage.\n\n"
          "Back reviews recorded cycles. Run resumes from the latest live state. Turbo keeps the last 16 cycles per batch. "
          "UART shows the live log. Select UART and run to type directly into the CPU.\n\n"
          "Load HEX accepts Verilog words starting at 0x80000000, with @ word offsets. "
          "See README.md for the file format and presentation guide.")

if __name__=="__main__":
    ctypes.windll.user32.SetProcessDPIAware()
    root=tk.Tk()
    app=Lab(root)
    root.mainloop()


