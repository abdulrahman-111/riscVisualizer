"""Launch screen and optional asynchronous Windows sound effects."""
import ctypes
import webbrowser
import os
from pathlib import Path
from time import monotonic

from lab import HOME, STAGES, mix


class Effects:
    def __init__(self, enabled):
        self.setting = Path(os.getenv("LOCALAPPDATA", Path.home()))/"C7PipelineLab"/"muted"
        self.enabled = enabled and not self.setting.exists()
        self.last = 0
        self.previous = None
        self.intro_until = 0
        try:
            self.output = ctypes.windll.winmm.PlaySoundW
            self.output.argtypes = [ctypes.c_wchar_p, ctypes.c_void_p, ctypes.c_uint]
        except (OSError, AttributeError):
            self.output = None

    def play(self, name, automatic=False):
        if not self.enabled or not self.output:
            return
        now = monotonic()
        if automatic:
            return  # Keep continuous execution silent.
        if name=="start":
            self.intro_until = now+3.35
        elif name!="gpio" and now<self.intro_until:
            return
        elif now-self.last < .075 and name==self.previous:
            return
        self.last, self.previous = now, name
        # SND_FILENAME | SND_NODEFAULT | SND_ASYNC
        self.output(str(HOME/"sounds"/(name+".wav")), None, 0x20003)

    def signal(self, frame, automatic=False):
        if frame["stall"]:
            self.play("stall", automatic)
        elif frame["redirectE"]:
            self.play("redirect", automatic)
        elif frame["fa"] or frame["fb"]:
            self.play("forward", automatic)
        elif not automatic:
            self.play("step")

    def toggle(self):
        self.enabled = not self.enabled
        if self.enabled:
            self.play("step")
        elif self.output:
            self.intro_until = 0
            self.output(None, None, 0)
        try:
            if self.enabled:
                self.setting.unlink(missing_ok=True)
            else:
                self.setting.parent.mkdir(parents=True, exist_ok=True)
                self.setting.touch()
        except OSError:
            pass


# Vector paths traced from Logos/C7_3.jpg in its original pixel coordinates.
OUTLINE = [
    [(269,131),(192,87),(111,132),(83,212),(112,294),(193,337),(272,295),
     (241,260),(193,286),(124,248),(159,136),(241,166),(269,131)],
    [(274,92),(423,92),(423,138),(332,337),(280,337),(374,138),(274,138),(274,92)]
]
FACETS = [
    [(111,132),(159,136),(192,87),(241,166),(193,139),(83,212),(159,136)],
    [(83,212),(159,293),(111,132),(193,139),(269,131)],
    [(124,248),(112,294),(193,286),(272,295)],
    [(193,337),(241,260),(193,286),(159,293),(193,337)],
    [(274,92),(374,138),(423,92),(274,138)],
    [(332,337),(374,138),(423,138),(280,337)]
]


REPOSITORY = "https://github.com/abdulrahman-111/riscVisualizer"


class Welcome:
    def start_intro(self):
        self.pause()
        self.intro = True
        self.term.place_forget()
        self.started = monotonic()
        self.effects.play("start")
        self.intro_frame()

    def intro_frame(self):
        self.intro_timer = None
        self.paint()
        if monotonic()-self.started < 1.95:
            self.intro_timer = self.root.after(20, self.intro_frame)

    def enter(self):
        if self.intro_timer:
            self.root.after_cancel(self.intro_timer)
        self.intro = False
        # Let the opening decay naturally when entering the lab.
        self.paint()

    def sound_switch(self, x, y, ink):
        self.text(x,y,"Sound on" if self.effects.enabled else "Sound off",ink,15,True,"center")
        self.regions.append((x-51,y-20,102,40,self.toggle_sound))

    def toggle_sound(self):
        self.effects.toggle()
        self.paint()

    def welcome(self):
        bg, lime, white, mint, line = "#0d2824","#c3fc57","#f6fcf7","#7ee3c0","#2c5047"
        self.c.config(bg=bg)
        self.root.config(bg=bg)
        elapsed = monotonic()-self.started
        self.sound_switch(1286,67,white)
        self.text(90,67,"C7   /   RV32I",lime,20,True,mono=True)
        self.line(90,110,1350,110,color=line)
        self.text(90,283,"COMPUTER ARCHITECTURE",mint,18,True,mono=True)
        self.text(84,381,"riscVisualizer",lime,90,True)
        self.text(91,533,"Made by C7 Team",mint,18,True)
        self.text(91,715,"Special thanks to AG and Z7",white,16)
        self.text(616,67,"Documentation  ↗",mint,17,True)
        self.regions.append((610,44,196,46,self.open_docs))
        for x, width, label, url in [
            (840, 170, "Team credits  ↗", REPOSITORY + "/blob/main/CREDITS.md"),
            (1040, 190, "Star on GitHub  ↗", REPOSITORY),
        ]:
            self.text(x,67,label,mint,17,True)
            self.regions.append((x-6,44,width,46,lambda link=url: webbrowser.open(link)))
        self.text(91,481,"RISC-V Processor & System Visualizer",white,30)
        self.box(90,598,264,66,lime,"",1)
        self.text(118,630,"Get started",bg,22,True)
        self.line(289,631,326,631,color=bg,width=2.5,arrow=True)
        self.regions.append((90,598,264,66,self.enter))
        self.text(383,630,"Press Enter",mint,16,mono=True)

        def point(x,y):
            return 786+(x-83)*1.53, 255+(y-87)*1.53

        for x in range(740,1350,30):
            for y in range(190,702,30):
                self.line(x,y,x+1,y,color=line)
        for x,y in [(740,190),(1340,190),(740,700),(1340,700)]:
            self.line(x-6,y,x+6,y,color=mint)
            self.line(x,y-6,x,y+6,color=mint)
        for paths,delay,width in [(FACETS,.21,1.8),(OUTLINE,0,3.5)]:
            for index,path in enumerate(paths):
                color = (mint if index%2==0 else "#86bcbc") if paths is FACETS else lime
                amount = max(0,min(1,(elapsed-delay-index*.04)/1.14))
                progress = amount*amount*(3-2*amount)*(len(path)-1)
                for j,(a,b) in enumerate(zip(path,path[1:])):
                    x,y = point(*a)
                    u,v = point(*b)
                    self.line(x,y,u,v,color=line)
                    k = min(1,progress-j)
                    if k>0:
                        self.line(x,y,x+(u-x)*k,y+(v-y)*k,color=color,width=width)
        for i,name in enumerate(["Fetch","Decode","Execute","Memory","Writeback"]):
            x = 90+i*254
            fade = min(1.,max(0.,(elapsed-.22-i*.23)/.51))
            fade = fade*fade*(3-2*fade)
            self.line(x,785,x+243,785,color=mix(lime,line,fade),width=3)
            self.text(x,824,STAGES[i],mix(lime,mint,fade),19,True,mono=True)
            self.text(x+63,824,name,mix(white,mint,fade),18)
